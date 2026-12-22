-- Opcional, somente em projeto de avaliação com dados fictícios.
-- Primeiro crie os cinco usuários no painel Auth, com e-mails confirmados.
begin;
do $$
declare item record; u uuid; s uuid;
begin
 for item in select * from (values
 ('editor@demo.lagoaserena.test','Editor Demo','editor',null::text),
 ('jornalista@demo.lagoaserena.test','Jornalista Demo','jornalista',null),
 ('gestor@demo.lagoaserena.test','Gestor Demo','gestor',null),
 ('saude@demo.lagoaserena.test','Assessoria da Saúde','secretaria','Saúde'),
 ('obras@demo.lagoaserena.test','Assessoria de Obras','secretaria','Obras')
 ) as x(email,nome,papel,secretaria) loop
  select id into u from auth.users where lower(email)=item.email;
  if u is null then raise exception 'Crie antes o usuário % no Supabase Auth.',item.email; end if;
  select id into s from public.secretarias where nome=item.secretaria;
  -- Não substituir um perfil existente: ele pode ter sido configurado pelo responsável.
  if exists(select 1 from public.perfis where id=u and (papel<>item.papel or secretaria_id is distinct from s)) then raise exception 'Perfil existente de % diverge do demo. Revise manualmente.',item.email; end if;
  insert into public.perfis(id,nome,papel,secretaria_id) values(u,item.nome,item.papel,s) on conflict(id) do nothing;
 end loop;
end $$;
commit;
