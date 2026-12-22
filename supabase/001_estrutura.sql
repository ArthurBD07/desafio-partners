-- Aplicar uma única vez em um projeto novo. Não remove tabelas ou dados existentes.
begin;
create schema if not exists privado;
revoke all on schema privado from public;
create table public.secretarias (id uuid primary key default gen_random_uuid(), nome text not null unique);
create table public.perfis (
 id uuid primary key references auth.users(id), nome text not null,
 papel text not null check (papel in ('secretaria','editor','jornalista','gestor')),
 secretaria_id uuid references public.secretarias(id),
 check ((papel='secretaria') = (secretaria_id is not null))
);
create table public.calendarios (
 id uuid primary key default gen_random_uuid(), versao text not null unique,
 ano_inicial integer not null, ano_final integer not null,
 preparado_em timestamptz, bloqueado_em timestamptz,
 check (ano_inicial between 2026 and 2100 and ano_final between ano_inicial and 2100),
 check (bloqueado_em is null or preparado_em is not null)
);
create table public.feriados (
 calendario_id uuid references public.calendarios(id) not null, data date not null, nome text not null,
 primary key (calendario_id,data)
);
create table public.pautas (
 id uuid primary key default gen_random_uuid(), secretaria_id uuid not null references public.secretarias(id),
 autor_id uuid not null references public.perfis(id), calendario_id uuid not null references public.calendarios(id),
 titulo text not null, descricao text not null, porta_voz text not null, telefone text not null,
 tipo text not null check(tipo in ('evento','informacao')), data_evento date, local_evento text, justificativa text,
 canal text not null check(canal in ('sistema','telefone','whatsapp')),
 status text not null check(status in ('enviada','devolvida','em_producao','publicada','arquivada')),
 jornalista_id uuid references public.perfis(id), link_publicacao text,
 enviada_em timestamptz not null, primeira_resposta_vence_em date not null,
 primeira_resposta_em timestamptz, primeira_resposta_tipo text, primeira_resposta_no_prazo boolean,
 periodo_secom_iniciado_em timestamptz, fila_vence_em date,
 aprovada_em timestamptz, arquivada_em timestamptz, publicada_em timestamptz,
 decisao_encerrada_em timestamptz, dias_decisao integer check(dias_decisao>=0), revisao integer not null default 1,
 check(tipo <> 'evento' or (data_evento is not null and length(trim(local_evento))>0)),
 check(status not in ('em_producao','publicada') or jornalista_id is not null),
 check(status <> 'publicada' or (link_publicacao is not null and publicada_em is not null))
);
create table public.eventos_pauta (
 id uuid primary key default gen_random_uuid(), pauta_id uuid not null references public.pautas(id),
 autor_id uuid not null references public.perfis(id), autor_nome text not null,
 tipo text not null check(tipo in ('envio','devolucao','reenvio','aprovacao','arquivamento','publicacao')),
 texto text, ocorrido_em timestamptz not null, status_anterior text, status_novo text not null,
 detalhes jsonb not null default '{}'::jsonb
);
create index pautas_fila on public.pautas(status,fila_vence_em);
create index pautas_secretaria on public.pautas(secretaria_id,enviada_em);
create index pautas_jornalista on public.pautas(jornalista_id);
create index eventos_pauta_ordem on public.eventos_pauta(pauta_id,ocorrido_em);

-- Helpers de autorização leem o papel no cadastro protegido, nunca em metadados do usuário.
create function privado.papel() returns text language sql stable security definer set search_path='' as $$
 select papel from public.perfis where id=auth.uid()
$$;
create function privado.pode_ler(s uuid,j uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.perfis p where p.id=auth.uid() and
 (p.papel in ('editor','gestor') or (p.papel='secretaria' and p.secretaria_id=s) or (p.papel='jornalista' and p.id=j)))
$$;
grant usage on schema privado to authenticated;
revoke all on function privado.papel(), privado.pode_ler(uuid,uuid) from public;
grant execute on function privado.papel(), privado.pode_ler(uuid,uuid) to authenticated;

alter table public.secretarias enable row level security;
alter table public.perfis enable row level security;
alter table public.calendarios enable row level security;
alter table public.feriados enable row level security;
alter table public.pautas enable row level security;
alter table public.eventos_pauta enable row level security;
revoke all on public.secretarias,public.perfis,public.calendarios,public.feriados,public.pautas,public.eventos_pauta from anon,authenticated;
grant select on public.secretarias,public.perfis,public.calendarios,public.feriados,public.pautas,public.eventos_pauta to authenticated;
create policy secretarias_leitura on public.secretarias for select to authenticated using(auth.uid() is not null);
create policy perfis_leitura on public.perfis for select to authenticated using(id=auth.uid() or (privado.papel()='editor' and papel='jornalista'));
create policy calendarios_leitura on public.calendarios for select to authenticated using(preparado_em is not null and bloqueado_em is not null);
create policy feriados_leitura on public.feriados for select to authenticated using(exists(select 1 from public.calendarios c where c.id=calendario_id));
create policy pautas_leitura on public.pautas for select to authenticated using(privado.pode_ler(secretaria_id,jornalista_id));
create policy eventos_leitura on public.eventos_pauta for select to authenticated using(exists(select 1 from public.pautas p where p.id=pauta_id));

create function privado.congelar() returns trigger language plpgsql security definer set search_path='' as $$
declare c public.calendarios;
begin
 if tg_table_name='calendarios' then
  if old.bloqueado_em is not null then raise exception 'Calendário bloqueado é imutável, inclusive sua cobertura.'; end if;
  if tg_op='DELETE' then return old; end if;
  return new;
 end if;
 -- O bloqueio de linha impede inserir um feriado simultaneamente ao congelamento.
 select * into c from public.calendarios where id=case when tg_op='DELETE' then old.calendario_id else new.calendario_id end for update;
 if c.bloqueado_em is not null then raise exception 'Feriados do calendário bloqueado são imutáveis.'; end if;
 if tg_op='UPDATE' and old.calendario_id<>new.calendario_id then
  if exists(select 1 from public.calendarios where id=old.calendario_id and bloqueado_em is not null) then raise exception 'Calendário de origem bloqueado.'; end if;
 end if;
 if tg_op='DELETE' then return old; end if;
 if extract(year from new.data) not between c.ano_inicial and c.ano_final then raise exception 'Feriado fora da cobertura.'; end if;
 return new;
end $$;
create trigger calendario_imutavel before update or delete on public.calendarios for each row execute function privado.congelar();
create trigger feriado_imutavel before insert or update or delete on public.feriados for each row execute function privado.congelar();

-- Datas civis evitam que o fuso da conexão altere a regra da prefeitura.
create function public.prazo_util(c uuid,d date) returns boolean language plpgsql stable set search_path='' as $$
declare a public.calendarios;
begin
 select * into a from public.calendarios where id=c and preparado_em is not null and bloqueado_em is not null;
 if not found or d is null or extract(year from d) not between a.ano_inicial and a.ano_final then raise exception 'Calendário sem cobertura para a data %.',d; end if;
 return extract(isodow from d)<6 and not exists(select 1 from public.feriados f where f.calendario_id=c and f.data=d);
end $$;
create function public.prazo_vencimento(c uuid,inicio date,dias integer) returns date language plpgsql stable set search_path='' as $$
declare d date:=inicio; n integer:=dias;
begin
 perform public.prazo_util(c,inicio);
 if n is null or n<1 then raise exception 'Prazo inválido.'; end if;
 while n>0 loop d:=d+1; if public.prazo_util(c,d) then n:=n-1; end if; end loop;
 return d;
end $$;
create function public.prazo_antecedencia(c uuid,inicio date,fim date) returns integer language plpgsql stable set search_path='' as $$
declare d date:=inicio+1; n integer:=0;
begin
 perform public.prazo_util(c,inicio); perform public.prazo_util(c,fim);
 while d<fim loop if public.prazo_util(c,d) then n:=n+1; end if; d:=d+1; end loop;
 return n;
end $$;
create function public.prazo_acumulado(c uuid,periodos jsonb) returns integer language plpgsql stable set search_path='' as $$
declare p jsonb; d date; fim date; datas date[]:='{}';
begin
 for p in select * from jsonb_array_elements(periodos) loop
  d:=(p->>'inicio')::date; fim:=(p->>'fim')::date;
  perform public.prazo_util(c,d); perform public.prazo_util(c,fim);
  if fim<d then raise exception 'Período inválido.'; end if;
  d:=d+1;
  while d<=fim loop
   if public.prazo_util(c,d) and not d=any(datas) then datas:=array_append(datas,d); end if;
   d:=d+1;
  end loop;
 end loop;
 return cardinality(datas);
end $$;
create function privado.periodos(p uuid) returns jsonb language sql stable set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('inicio',detalhes->'periodo'->>'inicio','fim',detalhes->'periodo'->>'fim')),'[]'::jsonb)
 from public.eventos_pauta where pauta_id=p and detalhes ? 'periodo'
$$;
create function privado.validar_texto(v text,minimo int,maximo int) returns void language plpgsql immutable set search_path='' as $$
begin
 if v is null or length(trim(v))<minimo or length(v)>maximo or v ~ '\[[^]]+\]' then raise exception 'Preencha os campos, respeite o limite e substitua marcadores entre colchetes.'; end if;
end $$;
create function privado.validar_briefing(b jsonb) returns void language plpgsql immutable set search_path='' as $$
begin
 perform privado.validar_texto(b->>'titulo',1,160); perform privado.validar_texto(b->>'descricao',1,10000);
 perform privado.validar_texto(b->>'porta_voz',1,160); perform privado.validar_texto(b->>'telefone',1,30);
 if (b->>'telefone') !~ '^(\+?55)?\s*\(?[1-9][0-9]\)?[ .-]*(9[ .-]*)?[0-9]{4}[ .-]*[0-9]{4}$' then raise exception 'Informe DDD e telefone válido.'; end if;
 if b->>'tipo' is null or b->>'tipo' not in ('evento','informacao') then raise exception 'Tipo de pauta inválido.'; end if;
 perform privado.validar_texto(coalesce(b->>'justificativa',''),0,2000);
 perform privado.validar_texto(coalesce(b->>'local_evento',''),0,300);
 if b->>'tipo'='evento' then
  perform privado.validar_texto(b->>'local_evento',1,300);
  if coalesce(b->>'data_evento','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then raise exception 'Informe a data do evento.'; end if;
  perform (b->>'data_evento')::date;
 end if;
end $$;
revoke all on all functions in schema privado from public,anon,authenticated;
grant execute on function privado.papel(), privado.pode_ler(uuid,uuid) to authenticated;
revoke all on function public.prazo_util(uuid,date),public.prazo_vencimento(uuid,date,integer),public.prazo_antecedencia(uuid,date,date),public.prazo_acumulado(uuid,jsonb) from public,anon;
grant execute on function public.prazo_util(uuid,date),public.prazo_vencimento(uuid,date,integer),public.prazo_antecedencia(uuid,date,date),public.prazo_acumulado(uuid,jsonb) to authenticated;
commit;
