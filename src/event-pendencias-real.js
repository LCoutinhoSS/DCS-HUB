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
 const questions=G()?.essentialQuestions?.(ev)||G()?.questionsForEvent?.(ev)||[];
 const byKey=new Map(answered.map(x=>[x.question_key,x]));
 const pendingAnswers=briefing&&!briefing.error?questions.filter(q=>!['confirmed','not_applicable'].includes(byKey.get(q.key)?.status)).map(q=>{
  const a=byKey.get(q.key),raw=a?.status;
  return {title:q.title||q.key,detail:(raw==='to_confirm'?'A confirmar':a?.answer?'Aguardando confirmação':'Não informado')+(a?.answer?' · '+String(a.answer).slice(0,140):''),target:'gabinete',key:q.key};
 }):[];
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
 const overdue=(tasks||[]).filter(t=>t.eid===ev.id&&!t.done&&!['Concluído','Cancelado'].includes(t.s)&&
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
  pendingTasks:(tasks||[]).filter(t=>t.eid===ev.id&&!t.done&&!['Concluído','Cancelado'].includes(t.s)).length,
  participantsTotal:people.length,
  materialsTotal:(docs||[]).filter(d=>labels[d.kind]).length,
  briefKnown:!!briefing&&!briefing.error,materialsKnown:Array.isArray(docs)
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
// Exibe somente os grupos que precisam de atenção; consultas indisponíveis não valem zero.
function preparationCards(data){
 return [
  {id:'briefing',title:'Ficha essencial',tab:'geral',cta:'Preencher ficha',count:data?.briefKnown?data.briefing.length:null},
  {id:'people',title:'Pessoas e mesa',tab:'participantes',cta:'Conferir pessoas',count:data?.briefKnown?data.people.length:null},
  {id:'tasks',title:'Tarefas atrasadas',tab:'tar',cta:'Ver tarefas',count:data?data.tasks.length:null},
  {id:'checklist',title:'Execução',tab:'chk',cta:'Abrir checklist',count:data?data.checklist.length:null},
  {id:'materials',title:'Materiais a revisar',tab:'materiais',cta:'Abrir materiais',count:data?.materialsKnown?data.materials.length:null}
 ];
}
function render(ev){
 if(!ev)return '<p class="mu">Evento indisponível.</p>';
 const entry=active.get(ev.id);
 if(!entry&&!inflight.has(ev.id))queueMicrotask(()=>refresh(ev.id));
 const freshBrief=G()?.getData?.(ev.id);
 const data=entry?problems(ev,freshBrief&&!freshBrief.error?freshBrief:entry.brief,entry.docs,B()?.T||[]):null;
 if(entry&&data)entry.data=data;
 const cards=preparationCards(data),attention=cards.filter(x=>x.count>0),unknown=cards.some(x=>x.count===null);
 const panels=data?groups.filter(([id])=>data[id]?.length).sort((a,b)=>['tasks','briefing','people','checklist','materials'].indexOf(a[0])-['tasks','briefing','people','checklist','materials'].indexOf(b[0])).map(([id,title,subtitle,tab,cta])=>box(id,id==='briefing'?'Ficha essencial':title,'',id==='briefing'?'geral':tab,id==='briefing'?'Preencher ficha':cta,data[id])).join(''):'';
 return '<div class="pendencias-shell prep-real"><header class="pendencias-head"><div><span class="hub-kicker">DCS / Cerimonial</span><h2>Central de preparação</h2><p>'+esc(ev.t||'Evento')+'</p></div><button type="button" class="btn" data-pendencia-refresh="'+esc(ev.id)+'"'+(inflight.has(ev.id)?' disabled':'')+'>Atualizar</button></header>'+
 '<div class="prep-real-grid">'+cards.map(x=>'<button type="button" class="prep-real-card" data-pendencia-tab="'+esc(x.tab)+'" data-state="'+(x.count===null?'unknown':x.count>0?'pending':'clear')+'"><small>'+esc(x.title)+'</small><strong>'+(x.count===null?'—':x.count)+'</strong><span>'+esc(x.cta)+' →</span></button>').join('')+'</div>'+
 (data?'<div class="prep-real-links"><button type="button" class="btn" data-pendencia-tab="tar">Tarefas abertas: '+data.pendingTasks+'</button><button type="button" class="btn" data-pendencia-tab="geral">Resumo do evento</button></div>':'')+
 (entry?.error?'<p class="hub-note" role="alert">Consulta incompleta: '+esc(entry.error)+'</p>':'')+
 (!data?'<p class="mu" role="status">Consultando informações do evento…</p>':attention.length?'<h3>O que precisa de atenção</h3><div class="pendencias-groups">'+panels+'</div>':unknown?'<p class="mu">Algumas informações ainda não foram consultadas.</p>':'<p class="mu">Nenhuma pendência identificada nos registros consultados.</p>')+
 (ended(ev.st)?'<p class="mu">Evento '+esc(ev.st.toLowerCase())+' · consulta de registros.</p>':'')+'</div>';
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
  const brief=a.status==='fulfilled'?a.value:null;
  const docs=d.status==='fulfilled'?d.value:null;
  if(brief?.error)errors.push('Ficha do gabinete: '+brief.error);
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
