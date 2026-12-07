-- DCS HUB: ensaio transacional da migração 018 (somente dados fictícios).
-- Executar apenas no ambiente de homologação, com o banco ativo e RPC 018 instalado.
-- Tudo ocorre em uma transação ROLLBACK: não deixa eventos, respostas ou histórico.
begin;
do $test$
declare
 editor_id uuid;
 v_event_id uuid;
 venue_id uuid;
 created_at timestamptz;
 updated_at timestamptz;
 new_question_revision timestamptz;
 count_history integer;
 status_text text;
 answer_text text;
begin
 select p.id into editor_id from public.profiles p
 where p.active and p.role in ('admin','manager','dcs','ceremonial')
 order by p.created_at limit 1;
 if editor_id is null then
  raise notice 'SKIP: nenhum editor DCS ativo para ensaio transacional';
  return;
 end if;

 perform set_config('request.jwt.claim.sub', editor_id::text, true);
 perform set_config('request.jwt.claim.role', 'authenticated', true);

 select v.id into venue_id from public.venues v where v.active order by v.name limit 1;
 if venue_id is null then
  raise exception 'REPROVADO: nenhum espaço DCS ativo para o ensaio';
 end if;

 insert into public.events(
   title,category,start_at,end_at,status,created_by,owner_id,event_kind,team,venue_id
 ) values(
   'DCS HUB - ensaio SQL reversivel', 'cer',
   now()+interval '14 days',now()+interval '14 days 1 hour',
   'pending',editor_id,editor_id,'sessao_solene','Cerimonial',venue_id
 ) returning id into v_event_id;

 -- Duas revisões sequenciais válidas.
 created_at := public.dcs_save_event_briefing_atomic(
   v_event_id,'teste_concorrencia','primeira versao','pending',null);
 updated_at := public.dcs_save_event_briefing_atomic(
   v_event_id,'teste_concorrencia','segunda versao','confirmed',created_at);
 if updated_at<=created_at then
  raise exception 'REPROVADO: a revisão não avançou';
 end if;

 -- Edição com timestamp antigo deve falhar sem sobrescrever.
 begin
  perform public.dcs_save_event_briefing_atomic(
    v_event_id,'teste_concorrencia','versao perdida','pending',created_at);
  raise exception 'REPROVADO: sobrescrita permitida com revisão antiga';
 exception when others then
  if sqlerrm not like 'DCS_BRIEFING_CONFLICT:%' then raise; end if;
 end;

 -- Criação simultânea da mesma pergunta não pode duplicar nem substituir.
 new_question_revision := public.dcs_save_event_briefing_atomic(
   v_event_id,'teste_nova_pergunta','primeiro preenchimento','pending',null);
 begin
  perform public.dcs_save_event_briefing_atomic(
    v_event_id,'teste_nova_pergunta','preenchimento concorrente','pending',null);
  raise exception 'REPROVADO: criação concorrente sobrepôs resposta';
 exception when others then
  if sqlerrm not like 'DCS_BRIEFING_CONFLICT:%' then raise; end if;
 end;

 select a.answer,a.status into answer_text,status_text
 from public.event_briefing_answers a
 where a.event_id=v_event_id and a.question_key='teste_concorrencia';
 if answer_text <> 'segunda versao' or status_text <> 'confirmed' then
  raise exception 'REPROVADO: conteúdo ou status foram sobrescritos';
 end if;

 select count(*) into count_history from public.event_history h
 where h.event_id=v_event_id and h.action='briefing_answer_saved';
 if count_history<>3 then
  raise exception 'REPROVADO: histórico: esperado 3; encontrado %',count_history;
 end if;

 -- A autorização é verificada dentro da função, não apenas no frontend.
 perform set_config('request.jwt.claim.sub','',true);
 begin
  perform public.dcs_save_event_briefing_atomic(
    v_event_id,'teste_concorrencia','tentativa sem login','confirmed',updated_at);
  raise exception 'REPROVADO: alteração sem login autorizada';
 exception when others then
  if sqlerrm not like 'Sem permissão%' then raise; end if;
 end;

 raise notice 'OK: revisão CAS, histórico, conflito e negação sem login verificados. Evento teste será revertido por ROLLBACK.';
end;
$test$;
rollback;
