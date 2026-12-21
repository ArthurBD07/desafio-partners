begin;
-- O núcleo privado recebe instante apenas para seed administrativo e testes determinísticos.
-- Nenhum usuário da API pode executá-lo. Os wrappers públicos usam o relógio do banco.
create function privado.executar(acao text,p_id uuid,p_revisao integer,dados jsonb,instante timestamptz) returns uuid
language plpgsql security definer set search_path='' as $$
declare u public.perfis; p public.pautas; antes public.pautas; b jsonb; detalhes jsonb:='{}';
 hoje date; prazo date; total integer; n integer;
 c record; resultado boolean; aval jsonb; anterior text; chave text; alteracoes jsonb:='{}'; texto text;
begin
 select * into u from public.perfis where id=auth.uid();
 if not found then raise exception 'Sessão sem perfil autorizado.'; end if;
 if acao='envio' then
  instante:=coalesce(instante,clock_timestamp());
  hoje:=(instante at time zone 'America/Sao_Paulo')::date;
 end if;
 if acao='envio' then
  if u.papel not in ('secretaria','editor') then raise exception 'Sem permissão para enviar pauta.'; end if;
  perform privado.validar_briefing(dados);
  p.id:=gen_random_uuid(); p.autor_id:=u.id; p.status:='enviada'; p.revisao:=1;
  p.secretaria_id:=case when u.papel='secretaria' then u.secretaria_id else (dados->>'secretaria_id')::uuid end;
  p.canal:=case when u.papel='secretaria' then 'sistema' else dados->>'canal' end;
  p.enviada_em:=instante; p.periodo_secom_iniciado_em:=instante;
  -- Seleciona a mais recente que consegue concluir todos os cálculos deste envio.
  for c in select id from public.calendarios where preparado_em is not null and bloqueado_em is not null order by bloqueado_em desc,id desc loop
   begin
    prazo:=public.prazo_vencimento(c.id,hoje,2);
    if dados->>'tipo'='evento' then n:=public.prazo_antecedencia(c.id,hoje,(dados->>'data_evento')::date); end if;
    p.calendario_id:=c.id; exit;
   exception when raise_exception then null;
   end;
  end loop;
  if p.calendario_id is null then raise exception 'Não há calendário preparado e bloqueado com cobertura para este envio.'; end if;
  p.primeira_resposta_vence_em:=prazo; p.fila_vence_em:=prazo;
 else
  select * into p from public.pautas where id=p_id for update;
  -- O relógio da API é lido depois da espera pelo bloqueio, inclusive na virada do dia.
  instante:=coalesce(instante,clock_timestamp()); hoje:=(instante at time zone 'America/Sao_Paulo')::date;
  if not found or not privado.pode_ler(p.secretaria_id,p.jornalista_id) then raise exception 'Pauta indisponível para este perfil.'; end if;
  if p_revisao is null or p.revisao<>p_revisao then raise exception 'A pauta já foi atualizada. Recarregue e revise antes de confirmar.'; end if;
  if p.status in ('publicada','arquivada') then raise exception 'Pauta encerrada; não permite alterações.'; end if;
  antes:=p; anterior:=p.status; p.revisao:=p.revisao+1;
  if acao='reenvio' then
   if u.papel<>'secretaria' or u.secretaria_id<>p.secretaria_id or p.status<>'devolvida' then raise exception 'Somente a Secretaria pode responder uma pauta devolvida.'; end if;
   texto:=trim(dados->>'resposta'); perform privado.validar_texto(texto,1,2000);
   b:=dados || jsonb_build_object('tipo',p.tipo); perform privado.validar_briefing(b);
   total:=public.prazo_acumulado(p.calendario_id,privado.periodos(p.id));
   p.fila_vence_em:=public.prazo_vencimento(p.calendario_id,hoje,greatest(1,2-total));
   p.periodo_secom_iniciado_em:=instante; p.status:='enviada';
  elsif acao in ('devolucao','aprovacao','arquivamento') then
   if u.papel<>'editor' then raise exception 'Somente o Editor pode tomar esta decisão.'; end if;
   if acao<>'arquivamento' and p.status<>'enviada' then raise exception 'Esta ação exige pauta enviada.'; end if;
   if acao in ('devolucao','arquivamento') then texto:=trim(dados->>'texto'); perform privado.validar_texto(texto,1,2000); end if;
   if p.status='enviada' then
    detalhes:=jsonb_build_object('periodo',jsonb_build_object('inicio',(p.periodo_secom_iniciado_em at time zone 'America/Sao_Paulo')::date,'fim',hoje,'vencimento',p.fila_vence_em,'atrasado',hoje>p.fila_vence_em));
    total:=public.prazo_acumulado(p.calendario_id,privado.periodos(p.id) || jsonb_build_array(detalhes->'periodo'));
   elsif p.status='devolvida' then total:=public.prazo_acumulado(p.calendario_id,privado.periodos(p.id));
   else total:=p.dias_decisao; end if;
   if p.primeira_resposta_em is null then p.primeira_resposta_em:=instante; p.primeira_resposta_tipo:=acao; p.primeira_resposta_no_prazo:=hoje<=p.primeira_resposta_vence_em; end if;
   if acao='devolucao' then p.status:='devolvida';
   elsif acao='aprovacao' then
    p.jornalista_id:=(dados->>'jornalista_id')::uuid;
    if not exists(select 1 from public.perfis where id=p.jornalista_id and papel='jornalista') then raise exception 'Escolha um jornalista válido.'; end if;
    p.status:='em_producao'; p.aprovada_em:=instante;
    detalhes:=detalhes || jsonb_build_object('jornalista_id',p.jornalista_id,'jornalista_nome',(select nome from public.perfis where id=p.jornalista_id));
   else p.status:='arquivada'; p.arquivada_em:=instante; end if;
   if acao<>'devolucao' and p.decisao_encerrada_em is null then p.decisao_encerrada_em:=instante; p.dias_decisao:=total; end if;
   p.fila_vence_em:=null; p.periodo_secom_iniciado_em:=null;
  elsif acao='publicacao' then
   if u.papel<>'jornalista' or p.jornalista_id<>u.id or p.status<>'em_producao' then raise exception 'Somente o jornalista atribuído pode publicar a pauta em produção.'; end if;
   texto:=trim(dados->>'link');
   if texto is null or length(texto)>2000 or texto !~ '^https?://[A-Za-z0-9][A-Za-z0-9.-]*(:[0-9]+)?([/?#][^[:space:]<>]*)?$' or texto ~ '^https?://[^/]*@' or texto ~ '\[[^]]+\]' then raise exception 'Informe um link http ou https válido, sem credenciais.'; end if;
   p.link_publicacao:=texto; p.publicada_em:=instante; p.status:='publicada';
  else raise exception 'Ação inválida.'; end if;
 end if;
 if acao in ('envio','reenvio') then
  p.titulo:=trim(dados->>'titulo'); p.descricao:=trim(dados->>'descricao'); p.porta_voz:=trim(dados->>'porta_voz'); p.telefone:=trim(dados->>'telefone');
  if acao='envio' then p.tipo:=dados->>'tipo'; end if;
  p.data_evento:=case when p.tipo='evento' then (dados->>'data_evento')::date else null end;
  p.local_evento:=case when p.tipo='evento' then trim(dados->>'local_evento') else null end;
  p.justificativa:=nullif(trim(dados->>'justificativa'),'');
  if p.tipo='evento' and (acao='envio' or p.data_evento is distinct from antes.data_evento) then
   n:=public.prazo_antecedencia(p.calendario_id,hoje,p.data_evento);
   resultado:=n>=5;
   if not resultado then
    if coalesce(length(trim(p.justificativa)),0)=0 then raise exception 'Evento sem antecedência de 5 dias úteis. Informe a justificativa para enviar.'; end if;
    perform privado.validar_texto(p.justificativa,1,2000);
   end if;
   aval:=jsonb_build_object('dias',n,'no_prazo',resultado,'envio',hoje,'evento',p.data_evento,'calendario_id',p.calendario_id);
   detalhes:=detalhes || jsonb_build_object('avaliacao',aval);
  end if;
  if acao='envio' then detalhes:=detalhes || jsonb_build_object('briefing',to_jsonb(p),'vencimento',p.fila_vence_em);
  else
   foreach chave in array array['titulo','descricao','porta_voz','telefone','data_evento','local_evento','justificativa'] loop
    if to_jsonb(antes)->chave is distinct from to_jsonb(p)->chave then alteracoes:=alteracoes || jsonb_build_object(chave,jsonb_build_object('anterior',to_jsonb(antes)->chave,'novo',to_jsonb(p)->chave)); end if;
   end loop;
   detalhes:=detalhes || jsonb_build_object('alteracoes',alteracoes,'vencimento',p.fila_vence_em);
  end if;
 end if;
 if acao='envio' then insert into public.pautas select (p).*;
 else
  update public.pautas set titulo=p.titulo,descricao=p.descricao,porta_voz=p.porta_voz,telefone=p.telefone,data_evento=p.data_evento,local_evento=p.local_evento,justificativa=p.justificativa,
   status=p.status,jornalista_id=p.jornalista_id,link_publicacao=p.link_publicacao,primeira_resposta_em=p.primeira_resposta_em,primeira_resposta_tipo=p.primeira_resposta_tipo,primeira_resposta_no_prazo=p.primeira_resposta_no_prazo,
   periodo_secom_iniciado_em=p.periodo_secom_iniciado_em,fila_vence_em=p.fila_vence_em,aprovada_em=p.aprovada_em,arquivada_em=p.arquivada_em,publicada_em=p.publicada_em,decisao_encerrada_em=p.decisao_encerrada_em,dias_decisao=p.dias_decisao,revisao=p.revisao where id=p.id;
 end if;
 insert into public.eventos_pauta(pauta_id,autor_id,autor_nome,tipo,texto,ocorrido_em,status_anterior,status_novo,detalhes)
 values(p.id,u.id,u.nome,acao,texto,instante,anterior,p.status,detalhes);
 return p.id;
end $$;
revoke all on function privado.executar(text,uuid,integer,jsonb,timestamptz) from public,anon,authenticated;

create function public.enviar_pauta(dados jsonb) returns uuid language sql security definer set search_path='' as $$ select privado.executar('envio',null,null,dados,null) $$;
create function public.responder_pauta(p_id uuid,p_revisao integer,dados jsonb) returns uuid language sql security definer set search_path='' as $$ select privado.executar('reenvio',p_id,p_revisao,dados,null) $$;
create function public.decidir_pauta(p_id uuid,p_revisao integer,acao text,dados jsonb) returns uuid language plpgsql security definer set search_path='' as $$
begin
 if acao is null or acao not in ('aprovacao','devolucao','arquivamento') then raise exception 'Decisão inválida.'; end if;
 return privado.executar(acao,p_id,p_revisao,dados,null);
end $$;
create function public.publicar_pauta(p_id uuid,p_revisao integer,link text) returns uuid language sql security definer set search_path='' as $$ select privado.executar('publicacao',p_id,p_revisao,jsonb_build_object('link',link),null) $$;
revoke all on function public.enviar_pauta(jsonb),public.responder_pauta(uuid,integer,jsonb),public.decidir_pauta(uuid,integer,text,jsonb),public.publicar_pauta(uuid,integer,text) from public,anon;
grant execute on function public.enviar_pauta(jsonb),public.responder_pauta(uuid,integer,jsonb),public.decidir_pauta(uuid,integer,text,jsonb),public.publicar_pauta(uuid,integer,text) to authenticated;
commit;
