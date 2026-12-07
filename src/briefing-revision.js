/* DCS HUB 0.22 — protocolo de revisão das respostas do gabinete.
 * No Supabase, a decisão de gravar ou recusar a atualização é atômica no RPC.
 */
export const REVISION_CONFLICT_CODE='DCS_BRIEFING_CONFLICT';
export const BRIEFING_MIGRATION_PENDING_CODE='DCS_BRIEFING_MIGRATION_PENDING';

export function assertBriefingRevision(expected,serverRecord){
 const before=String(expected??'').trim();
 const current=String(serverRecord?.updated_at??'').trim();
 if(before===current)return;
 const error=new Error('Esta resposta foi modificada por outro integrante depois que você abriu a ficha. Copie seu rascunho e use “Atualizar dados” para conferir a versão mais recente antes de salvar.');
 error.code=REVISION_CONFLICT_CODE;
 throw error;
}

export function mapBriefingRpcError(error){
 const message=String(error?.message||'');
 if(message.includes(REVISION_CONFLICT_CODE)){
  const conflict=new Error('Esta resposta foi modificada por outro integrante depois que você abriu a ficha. Copie seu rascunho, confira as informações atualizadas e depois tente novamente.');
  conflict.code=REVISION_CONFLICT_CODE;
  return conflict;
 }
 if(error?.code==='PGRST202'||
    /Could not find the function public\.dcs_save_event_briefing_atomic/i.test(message)){
  const pending=new Error('O banco de homologação ainda não recebeu a migração de proteção de concorrência (versão 0.22). O envio foi bloqueado para evitar sobrescrever respostas de outros servidores.');
  pending.code=BRIEFING_MIGRATION_PENDING_CODE;
  return pending;
 }
 const e=new Error(message||'Falha ao salvar resposta no banco');
 e.code=String(error?.code||'DCS_BRIEFING_SAVE_FAILED');
 return e;
}
