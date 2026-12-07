/* DCS HUB v0.21 — comparação explícita de revisões de respostas do gabinete.
 * Verificação preventiva: sem bloqueio transacional, ainda há janela de concorrência.
 */
export const REVISION_CONFLICT_CODE='DCS_BRIEFING_CONFLICT';
export function assertBriefingRevision(expected,serverRecord){
  const before=String(expected??'').trim();
  const current=String(serverRecord?.updated_at??'').trim();
  if(before===current)return;
  const error=new Error('Esta resposta foi modificada por outro integrante depois que você abriu a ficha. Copie seu rascunho e use “Atualizar dados” para conferir a versão mais recente antes de salvar.');
  error.code=REVISION_CONFLICT_CODE;
  throw error;
}
