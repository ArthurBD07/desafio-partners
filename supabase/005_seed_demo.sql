-- Opcional: 60 pautas fictícias com histórico coerente. Executar após 004.
-- Datas relativas ao relógio do banco. Não muda funções, não apaga dados e não aceita execução duplicada.
begin;
do $$
declare editor uuid; jornalista uuid; secretaria uuid; autor uuid; pauta_demo uuid;
 i integer; rev integer; inicio timestamptz; agora timestamptz:=clock_timestamp(); b jsonb; categoria integer;
begin
 select id into editor from public.perfis where id=(select id from auth.users where email='editor@demo.lagoaserena.test') and papel='editor';
 select id into jornalista from public.perfis where id=(select id from auth.users where email='jornalista@demo.lagoaserena.test') and papel='jornalista';
 if editor is null or jornalista is null or (select count(*) from public.perfis where id in (select id from auth.users where email in ('saude@demo.lagoaserena.test','obras@demo.lagoaserena.test')))<>2 then raise exception 'Prepare os usuários e execute 004_perfis_demo.sql antes do seed.'; end if;
 if exists(select 1 from public.pautas where titulo like 'DEMO • %') then raise exception 'Seed demo já executado. Nenhum dado foi apagado ou duplicado.'; end if;
 for i in 1..60 loop
  select id into secretaria from public.secretarias order by nome offset ((i-1)%12) limit 1;
  if i<=48 and i%6=2 then select id into secretaria from public.secretarias where nome=case when i%12=2 then 'Saúde' else 'Obras' end; end if;
  select id into autor from public.perfis where papel='secretaria' and secretaria_id=secretaria limit 1;
  -- Para secretarias sem usuário demo, o editor registra em nome delas.
  autor:=coalesce(autor,editor); inicio:=agora-make_interval(days=>8+((i*7)%40)); categoria:=i%6; rev:=1;
  if i%12=0 then inicio:=agora; end if;
  b:=jsonb_build_object('titulo','DEMO • '||(array['Campanha de vacinação','Manutenção de vias','Oficina cultural','Atendimento à população','Ação no parque','Serviço municipal'])[1+(i%6)]||' '||i,
   'descricao','Pauta fictícia de avaliação. A equipe informa os dados da ação municipal, público atendido e orientações de participação. Não representa uma ação real.',
   'porta_voz','Responsável fictício '||i,'telefone','11999991234','tipo',case when i%2=0 then 'evento' else 'informacao' end,
   'data_evento',((inicio at time zone 'America/Sao_Paulo')::date+case when i%4=0 then 2 else 12 end)::text,
   'local_evento','Centro Municipal — espaço fictício','justificativa','Demanda urgente fictícia comunicada após confirmação da equipe.','secretaria_id',secretaria,'canal',case when i%2=0 then 'telefone' else 'whatsapp' end);
  perform set_config('request.jwt.claim.sub',autor::text,true);
  pauta_demo:=privado.executar('envio',null,null,b,inicio);
  if categoria in (1,2) then
   perform set_config('request.jwt.claim.sub',editor::text,true);
   perform privado.executar('devolucao',pauta_demo,rev,jsonb_build_object('texto','Confirme o telefone e os detalhes do atendimento.'),inicio+interval '1 day'); rev:=rev+1;
   if categoria=2 then
    -- Nos cadastros por editor, somente secretaria com perfil pode responder; escolher fluxo direto se não houver.
    if autor<>editor then
     perform set_config('request.jwt.claim.sub',autor::text,true);
     perform privado.executar('reenvio',pauta_demo,rev,b||jsonb_build_object('resposta','Informações confirmadas pela secretaria.'),inicio+interval '3 days'); rev:=rev+1;
    else
     perform privado.executar('arquivamento',pauta_demo,rev,jsonb_build_object('texto','Ação cancelada antes da confirmação.'),inicio+interval '4 days');
    end if;
   end if;
  elsif categoria in (3,5) then
   perform set_config('request.jwt.claim.sub',editor::text,true);
   perform privado.executar('aprovacao',pauta_demo,rev,jsonb_build_object('jornalista_id',jornalista),inicio+make_interval(days=>1+(i%4)));rev:=rev+1;
   if categoria=3 then
    perform set_config('request.jwt.claim.sub',jornalista::text,true);
    perform privado.executar('publicacao',pauta_demo,rev,jsonb_build_object('link','https://example.org/noticias/demo-'||i),inicio+interval '6 days');
   elsif i%12=11 then
    perform privado.executar('arquivamento',pauta_demo,rev,jsonb_build_object('texto','Evento cancelado durante a produção. Aprovação preservada.'),inicio+interval '6 days');
   end if;
  elsif categoria=4 then
   perform set_config('request.jwt.claim.sub',editor::text,true);
   perform privado.executar('arquivamento',pauta_demo,rev,jsonb_build_object('texto','Informação sem interesse público suficiente para esta edição.'),inicio+interval '2 days');
  end if;
 end loop;
 perform set_config('request.jwt.claim.sub','',true);
end $$;
commit;
