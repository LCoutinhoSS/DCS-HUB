/* DCS HUB 0.19: Central de pendências por evento.
 * Somente leitura. Não considera ausências de documentos facultativos como falta obrigatória.
 */
(function(){
'use strict';
const B=()=>window.DCS_BRIDGE;
const G=()=>window.DCS_GABINETE;
const M=()=>window.DCS_MATERIALS;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const active=new Map();
const inflight=new Map();
const labels={roteiro:'Roteiro do evento',resumo_reuniao:'Resumo da reunião',nominata:'Nominata',prismas:'Prismas'};
const ended=s=>['Concluído','Cancelado'].includes(s);
function cleanDrafts(){active.clear();inflight.clear();}
function problems(ev,briefing,docs,tasks,now=new Date()){
 const answered=briefing?.answers||[], people=(briefing?.participants||[]).filter(x=>x.active!==false);
 const questions=G()?.questions?.(ev.kind||'reuniao')||[];
 const byKey=new Map(answered.map(x=>[x.question_key,x]));
 const pendingAnswers=questions.filter(q=>!['confirmed','not_applicable'].includes(byKey.get(q.key)?.status)).map(q=>{
  const a=byKey.get(q.key),raw=a?.status;
  return {title:q.title||q.key,detail:(raw==='to_confirm'?'A confirmar':a?.answer?'Aguardando confirmação':'Não informado')+(a?.answer?' · '+String(a.answer).slice(0,140):''),target:'gabinete'};
 });
 const pendingPeople=people.filter(p=>p.invitation_status!=='declined').flatMap(p=>{
  const reasons=[];
  if(p.invitation_status!=='confirmed')reasons.push(p.invitation_status==='invited'?'Convite registrado sem confirmação de presença':'Presença a confirmar');
  if(p.participation==='mesa'){
   if(!p.role_title?.trim())reasons.push('Cargo pendente');
   if(!p.honorific?.trim())reasons.push('Tratamento pendente');
   if(!Number(p.protocol_order))reasons.push('Ordem de mesa pendente');
  }
  return reasons.length?[{title:p.full_name||'Participante sem nome',detail:reasons.join(' · '),target:'participantes'}]:[];
 });
 const overdue=(tasks||[]).filter(t=>t.eid===ev.id&&!['Concluído','Cancelado'].includes(t.s)&&
   (window.DCS_TASKS?.isOverdue?window.DCS_TASKS.isOverdue(t):!!(t.dueAt&&String(t.dueAt)<now.toISOString().slice(0,10))))
  .map(t=>({title:t.t||'Tarefa',detail:'Prazo: '+(t.due||t.dueAt||'A confirmar')+' · '+(t.w||'Sem responsável'),target:'tarefas',taskId:t.id}));
 const pendingChecklist=(ev.chk||[]).filter(x=>x.applicable!==false&&!x.d)
  .map(x=>({title:x.x||'Etapa',detail:(x.assignee_label&&x.assignee_label!=='Equipe'?'Responsável: '+x.assignee_label:'Responsável a definir')+
    (x.due_at?' · Prazo: '+x.due_at:''),target:'chk'}));
 const materialIssues=(docs||[]).flatMap(rec=>{
  if(!labels[rec.kind])return [];
  const s=M()?.status?.(rec,ev)||{key:'draft',text:'Rascunho aguardando revisão'};
  return ['draft','stale'].includes(s.key)?
   [{title:labels[rec.kind],detail:s.text||'Documento a revisar',target:'materiais'}]:[];
 });
 return {
  briefing:pendingAnswers,
  people:pendingPeople,
  tasks:overdue,
  checklist:pendingChecklist,
  materials:materialIssues,
  pendingTasks:(tasks||[]).filter(t=>t.eid===ev.id&&!['Concluído','Cancelado'].includes(t.s)).length,
  participantsTotal:people.length,
  materialsTotal:(docs||[]).filter(d=>labels[d.kind]).length
 };
}
const groups=[
 ['briefing','Respostas do gabinete','Informações que precisam ser confirmadas','gabinete','Ver ficha do gabinete'],
 ['people','Pessoas e autoridades','Convites, cargos, tratamento e composição da mesa','participantes','Ver pessoas e mesa'],
 ['tasks','Tarefas atrasadas','Providências com prazo vencido','tar','Ver tarefas do evento'],
 ['checklist','Checklist aberto','Etapas aplicáveis ainda não concluídas','chk','Abrir checklist'],
 ['materials','Materiais para revisar','Somente documentos existentes sem revisão válida','materiais','Abrir materiais']
];
const counter=data=>groups.reduce((sum,[id])=>sum+(data?.[id]?.length||0),0);
function box(id,title,subtitle,tab,cta,items,extra=''){
 const count=items.length,limit=6;
 const entries=items.slice(0,limit).map(i=>
  '<div class="pendencias-item"><span class="pendencias-dot" aria-hidden="true"></span><div><b>'+esc(i.title)+'</b>'+
  '<p>'+esc(i.detail||'Conferência necessária')+'</p></div></div>').join('');
 return '<details class="pendencias-group" data-detail-key="pendencias-'+esc(id)+'" open>'+
  '<summary><span><strong>'+esc(title)+'</strong><small>'+esc(subtitle)+'</small></span>'+
  '<span class="pendencias-count'+(count?' has-items':'')+'">'+count+'</span></summary>'+
  '<div class="pendencias-group-body">'+
  (count?'<div class="pendencias-items">'+entries+'</div>'+
    (count>limit?'<p class="pendencias-more">Mais '+(count-limit)+' item(ns) nesta categoria.</p>':''):
    '<p class="pendencias-empty">Nenhuma pendência registrada nesta categoria.</p>')+
  extra+'<button type="button" class="btn'+(count?' pri':'')+'" data-pendencia-tab="'+esc(tab)+'">'+esc(cta)+'</button></div></details>';
}
function render(ev){
 if(!ev)return '<p class="mu">Evento indisponível.</p>';
 const entry=active.get(ev.id);
 if(!entry&&!inflight.has(ev.id))queueMicrotask(()=>refresh(ev.id));
 const loading=!entry&&!active.has(ev.id);
 const freshBrief=G()?.getData?.(ev.id);
 const data=entry?.data?problems(ev,freshBrief||entry.brief,entry.docs||[],B()?.T||[]):null;
 if(entry&&data)entry.data=data;
 const total=counter(data);
 const panels=(data?groups.map(([id,title,subtitle,tab,cta])=>{
  const extra=id==='materials'&&!data.materialsTotal?
   '<p class="pendencias-note">Nenhum documento preparado. Não presumimos que todos os modelos sejam obrigatórios para este evento.</p>':'';
  return box(id,title,subtitle,tab,cta,data[id],extra);
 }).join(''):'');
 return '<div class="pendencias-shell"><header class="pendencias-head"><div><span class="hub-kicker">DCS / Cerimonial · Central operacional</span>'+
 '<h2>Pendências do evento</h2><p>Informações e providências reunidas em um lugar. Os dados são derivados das fichas, tarefas, checklist e materiais do HUB.</p></div>'+
 '<button type="button" class="btn" data-pendencia-refresh="'+esc(ev.id)+'"'+(inflight.has(ev.id)?' disabled':'')+'>Atualizar pendências</button></header>'+
 '<div class="pendencias-overview">'+
 '<div><small>Itens que exigem atenção</small><strong>'+(loading?'…':total)+'</strong></div>'+
 '<div><small>Respostas a confirmar</small><strong>'+(loading?'…':data.briefing.length)+'</strong></div>'+
 '<div><small>Pessoas a conferir</small><strong>'+(loading?'…':data.people.length)+'</strong></div>'+
 '<div><small>Tarefas atrasadas</small><strong>'+(loading?'…':data.tasks.length)+'</strong></div>'+
 '<div><small>Etapas abertas</small><strong>'+(loading?'…':data.checklist.length)+'</strong></div>'+
 '<div><small>Materiais a revisar</small><strong>'+(loading?'…':data.materials.length)+'</strong></div></div>'+
 (entry?.error?'<div class="hub-note" role="alert">Consulta incompleta: '+esc(entry.error)+'. Atualize para tentar novamente.</div>':'')+
 (loading?'<div class="pendencias-loading" role="status">Consultando ficha do gabinete e materiais do evento…</div>':
 '<p class="pendencias-hint">'+(total?'Selecione a categoria e abra a área responsável para resolver os itens.':'Nenhuma pendência identificada nos registros consultados. Isso não significa confirmação externa.')+
 (ended(ev.st)?' · Evento '+esc(ev.st.toLowerCase())+': informações apenas para consulta.':'')+'</p>'+
 '<div class="pendencias-groups">'+panels+'</div>')+
 '<footer class="pendencias-foot">A ausência de uma pessoa cadastrada ou de um documento ainda não iniciado não equivale automaticamente a uma pendência obrigatória. A equipe deve validar o escopo e confirmar informações com as fontes responsáveis.</footer></div>';
}
async function refresh(id,force=false){
 if(inflight.has(id))return inflight.get(id);
 const ev=B()?.E?.find(e=>e.id===id);
 if(!ev)return;
 const pending=Promise.allSettled([
  G()?.ensure?.(id,force)||Promise.resolve({answers:[],participants:[]}),
  M()?.load?.(id,force)||Promise.resolve([])
 ]).then(([a,d])=>{
  const errors=[];
  if(a.status==='rejected')errors.push('Ficha do gabinete: '+(a.reason?.message||'Falha de consulta'));
  if(d.status==='rejected')errors.push('Materiais: '+(d.reason?.message||'Falha de consulta'));
  const brief=a.status==='fulfilled'?a.value:{answers:[],participants:[]};
  const docs=d.status==='fulfilled'?d.value:[];
  if(!errors.length){
   active.set(id,{brief,docs,data:problems(ev,brief,docs,B()?.T||[]),error:''});
  }else active.set(id,{brief,docs,data:problems(ev,brief,docs,B()?.T||[]),error:errors.join(' · ')});
  return active.get(id);
 }).finally(()=>{
  inflight.delete(id);
  if(B()?.S?.route==='eventos'&&B()?.S?.tb==='pendencias'&&B()?.S?.ev===id)B().rr();
 });
 inflight.set(id,pending);
 return pending;
}
function tabSwitch(tab){
 const state=B()?.S;
 if(!state||state.route!=='eventos'||!state.ev)return;
 state.tb=tab;
 B().rr();
}
document.addEventListener('click',e=>{
 const tab=e.target.closest?.('[data-pendencia-tab]');
 if(tab){tabSwitch(tab.dataset.pendenciaTab);return;}
 const go=e.target.closest?.('[data-pendencia-open]');
 if(go){tabSwitch('pendencias');return;}
 const refreshBtn=e.target.closest?.('[data-pendencia-refresh]');
 if(refreshBtn){
  if(refreshBtn.disabled)return;
  refreshBtn.disabled=true;
  refresh(refreshBtn.dataset.pendenciaRefresh,true)
   .catch(err=>B()?.toast?.('Falha ao atualizar pendências: '+err.message))
   .finally(()=>{if(refreshBtn.isConnected)refreshBtn.disabled=false;});
 }
});
window.DCS_PENDENCIAS=Object.freeze({problems,counter,render,refresh,reset:cleanDrafts});
if(B()?.S?.route==='eventos'&&B()?.S?.tb==='pendencias'&&B()?.S?.ev)queueMicrotask(()=>B().rr());
})();
