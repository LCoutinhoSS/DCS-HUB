-- DCS HUB v0.22: escrita atômica da ficha do Gabinete (compare-and-swap).
-- Somente objetos do DCS HUB. Não lê nem altera public.autoridades.
-- Aplicar após publicar o cliente que usa dcs_save_event_briefing_atomic.
begin;

create or replace function public.dcs_save_event_briefing_atomic(
 p_event uuid,
 p_key text,
 p_answer text,
 p_status text,
 p_expected_updated_at timestamptz
) returns timestamptz
language plpgsql security definer set search_path='' as $dcs$
declare
 v_me uuid := auth.uid();
 v_event_status text;
 v_previous timestamptz;
 v_next timestamptz;
 v_exists boolean;
begin
 if v_me is null or not public.is_editor() then
  raise exception 'Sem permissão para alterar o briefing';
 end if;
 if p_event is null or p_key is null
   or p_key !~ '^[a-z][a-z0-9_]{2,63}$'
   or length(coalesce(p_answer,'')) > 3000
   or p_status is null
   or p_status not in ('pending','confirmed','to_confirm','not_applicable')
 then
  raise exception 'Resposta inválida';
 end if;

 -- Serializa todas as gravações desta ficha por evento, inclusive a primeira
 -- gravação de uma pergunta ainda inexistente. Também impede fechar o evento
 -- durante uma gravação.
 select e.status into v_event_status
   from public.events e where e.id=p_event for update;
 if not found then raise exception 'Evento inexistente'; end if;
 if v_event_status in ('completed','canceled') then
  raise exception 'Evento encerrado. Ficha disponível apenas para leitura';
 end if;

 -- A comparação acontece DENTRO da mesma transação e após adquirir os locks.
 -- A data/hora é transmitida sem conversão por JavaScript (timestamptz).
 select b.updated_at into v_previous
   from public.event_briefing_answers b
   where b.event_id=p_event and b.question_key=p_key
   for update;
 v_exists := found;

 if v_exists then
  if v_previous is distinct from p_expected_updated_at then
   raise exception
    'DCS_BRIEFING_CONFLICT: Esta resposta mudou desde que a ficha foi aberta'
    using errcode='P0001';
  end if;
  -- clock_timestamp() + monotonicidade impede revisões iguais em gravações
  -- sequenciais extremamente próximas (now() é fixo no início da transação).
  v_next := greatest(clock_timestamp(),v_previous + interval '1 microsecond');
  update public.event_briefing_answers b
   set answer=btrim(coalesce(p_answer,'')),
       status=p_status,
       updated_by=v_me,
       updated_at=v_next
   where b.event_id=p_event and b.question_key=p_key;
 else
  -- Uma resposta criada por outro integrante após a abertura do formulário
  -- também constitui conflito; não sobrescrever implicitamente.
  if p_expected_updated_at is not null then
   raise exception
    'DCS_BRIEFING_CONFLICT: Esta resposta mudou desde que a ficha foi aberta'
    using errcode='P0001';
  end if;
  insert into public.event_briefing_answers(
    event_id,question_key,answer,status,updated_by,updated_at
  ) values (
    p_event,p_key,btrim(coalesce(p_answer,'')),p_status,v_me,clock_timestamp()
  ) returning updated_at into v_next;
 end if;

 insert into public.event_history(event_id,actor_id,action,details)
 values(p_event,v_me,'briefing_answer_saved',
  jsonb_build_object('question_key',p_key,'status',p_status,'concurrency','atomic'));
 return v_next;
end;
$dcs$;

-- SECURITY DEFINER no schema public: não confiar no grant implícito PUBLIC.
revoke all on function public.dcs_save_event_briefing_atomic(
 uuid,text,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.dcs_save_event_briefing_atomic(
 uuid,text,text,text,timestamptz) to authenticated;

-- O RPC antigo é inseguro para concorrência; falhar explicitamente é melhor
-- que permitir gravações silenciosas por páginas antigas armazenadas em cache.
revoke all on function public.dcs_save_event_briefing(
 uuid,text,text,text) from public,anon,authenticated;

comment on function public.dcs_save_event_briefing_atomic(
 uuid,text,text,text,timestamptz) is
 'DCS HUB 0.22: salva respostas com CAS atômico por updated_at; somente editores, com lock do evento e trilha de auditoria.';

notify pgrst, 'reload schema';
commit;
