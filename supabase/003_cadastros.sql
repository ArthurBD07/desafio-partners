begin;
insert into public.secretarias(nome) values
 ('Saúde'),('Educação'),('Obras'),('Meio Ambiente'),('Assistência Social'),('Cultura'),
 ('Comunicação'),('Administração'),('Finanças'),('Esporte e Lazer'),('Mobilidade'),('Desenvolvimento Econômico');

-- Administração apenas: preparar não é uma operação exposta aos perfis da aplicação.
create function privado.preparar_calendario(c_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare c public.calendarios; ano int; d date; base date; a int; b int; cc int; dd int; e int; f int; g int; h int; i int; k int; l int; m int;
begin
 select * into c from public.calendarios where id=c_id for update;
 if not found or c.bloqueado_em is not null then raise exception 'Calendário indisponível ou já bloqueado.'; end if;
 for ano in c.ano_inicial..c.ano_final loop
  -- Cálculo gregoriano da Páscoa, para conferir a Sexta-feira Santa de cada ano.
  a:=ano%19; b:=ano/100; cc:=ano%100; dd:=b/4; e:=b%4; f:=(b+8)/25; g:=(b-f+1)/3;
  h:=(19*a+b-dd-g+15)%30; i:=cc/4; k:=cc%4; l:=(32+2*e+2*i-h-k)%7; m:=(a+11*h+22*l)/451;
  base:=make_date(ano,(h+l-7*m+114)/31,((h+l-7*m+114)%31)+1)-2;
  foreach d in array array[make_date(ano,1,1),base,make_date(ano,4,21),make_date(ano,5,1),make_date(ano,9,7),make_date(ano,9,14),make_date(ano,10,12),make_date(ano,11,2),make_date(ano,11,15),make_date(ano,11,20),make_date(ano,12,25)] loop
   if not exists(select 1 from public.feriados where calendario_id=c_id and data=d) then raise exception 'Calendário incompleto: falta o feriado %.',d; end if;
  end loop;
 end loop;
 if exists(select 1 from public.feriados where calendario_id=c_id and (length(trim(nome))=0 or extract(year from data) not between c.ano_inicial and c.ano_final)) then raise exception 'Feriado inválido.'; end if;
 update public.calendarios set preparado_em=clock_timestamp(),bloqueado_em=clock_timestamp() where id=c_id;
end $$;
revoke all on function privado.preparar_calendario(uuid) from public,anon,authenticated;

do $$
declare c uuid; y int; par text[]; entrada text;
begin
 insert into public.calendarios(versao,ano_inicial,ano_final) values('2026-2027-v1',2026,2027) returning id into c;
 for y in 2026..2027 loop
  foreach entrada in array array['01-01|Confraternização Universal','04-21|Tiradentes','05-01|Dia do Trabalho','09-07|Independência','09-14|Aniversário de Lagoa Serena','10-12|Nossa Senhora Aparecida','11-02|Finados','11-15|Proclamação da República','11-20|Consciência Negra','12-25|Natal'] loop
   par:=string_to_array(entrada,'|'); insert into public.feriados values(c,(y||'-'||par[1])::date,par[2]);
  end loop;
 end loop;
 insert into public.feriados values(c,'2026-04-03','Sexta-feira Santa'),(c,'2027-03-26','Sexta-feira Santa');
 perform privado.preparar_calendario(c);
end $$;
commit;
