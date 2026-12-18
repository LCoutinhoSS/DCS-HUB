/* DCS HUB v0.9 — Reuniões preparatórias vinculadas ao evento.
 * Dados reais via RLS no Supabase; demonstração usa memória nesta aba.
 */
(function(){
'use strict';
let meetings=[],selected=null,filter='all',query='';
const B=()=>window.DCS_BRIDGE;
const $=q=>document.querySelector(q);
const real=()=>!!window.DCS_BACKEND?.enabled;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={agendada:'Agendada',realizada:'Realizada',cancelada:'Cancelada'};
function setData(items){if(real())meetings=items||[];}
function reset(){meetings=[];selected=null;filter='all';query='';}
function get(id){return meetings.find(x=>x.id===id);}
function eventMeetings(eventId){return meetings.filter(m=>m.event_id===eventId).sort((a,b)=>new Date(b.starts_at)-new Date(a.starts_at));}
function formatDate(value){try{return new Date(value).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});}catch(_){return 'A definir';}}
function toInputDate(value){
 const date=value?new Date(value):new Date(Date.now()+3600000);
 const pad=n=>String(n).padStart(2,'0');
 return date.getFullYear()+'-'+pad(date.getMonth()+1)+'-'+pad(date.getDate())+'T'+pad(date.getHours())+':'+pad(date.getMinutes());
}
function meetingRows(items,events,filter,query){
 const byId=new Map(events.map(e=>[e.id,e])),fold=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),q=fold(query);
 return items.filter(m=>byId.has(m.event_id)&&(filter==='all'||m.status===filter)&&(!q||fold([m.title,byId.get(m.event_id).t,m.attendees].join(' ')).includes(q))).sort((a,b)=>{
 const rank=m=>m.status==='agendada'?0:m.status==='realizada'?1:2;
 return rank(a)-rank(b)||(rank(a)===0?new Date(a.starts_at)-new Date(b.starts_at):new Date(b.starts_at)-new Date(a.starts_at));
 });
}
function meetingTaskCounts(tasks){const active=tasks.filter(t=>t.s!=='Cancelado');return {total:active.length,done:active.filter(t=>t.s==='Concluído'||t.done).length};}
function meetingSummary(items,tasks){
 const ids=new Set(items.filter(m=>m.status!=='cancelada').map(m=>m.id));
 const active=tasks.filter(t=>ids.has(t.meeting_id)&&!t.done&&!['Concluído','Cancelado'].includes(t.s));
 return {scheduled:items.filter(m=>m.status==='agendada').length,held:items.filter(m=>m.status==='realizada').length,open:active.length,late:active.filter(t=>window.DCS_TASKS?.isOverdue(t)).length};
}
function summaryHtml(items){
 const n=meetingSummary(items,B()?.T||[]);
 return '<div class="meeting-real-summary">'+[[n.scheduled,'Agendadas'],[n.held,'Realizadas'],[n.open,'Encaminhamentos abertos'],[n.late,'Atrasados']].map(([v,l])=>'<div><b>'+v+'</b><small>'+l+'</small></div>').join('')+'</div>';
}
const canEdit=ev=>!!ev&&!!B()?.S?.role&&B().S.role!=='Leitor'&&!['Concluído','Cancelado'].includes(ev.st);
function cards(list,central=false){
 if(!list.length)return '<div class="meeting-empty"><b>Nenhuma reunião encontrada</b></div>';
 return '<div class="meeting-cards">'+list.map(m=>{
 const ev=(B()?.E||[]).find(e=>e.id===m.event_id),tasks=(B()?.T||[]).filter(t=>t.meeting_id===m.id),count=meetingTaskCounts(tasks),expanded=selected===m.id,editable=canEdit(ev);
 const dt=new Date(m.starts_at),valid=Number.isFinite(+dt),day=valid?dt.toLocaleDateString('pt-BR',{day:'2-digit',timeZone:'America/Sao_Paulo'}):'—',month=valid?dt.toLocaleDateString('pt-BR',{month:'short',timeZone:'America/Sao_Paulo'}):'—',hour=valid?dt.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'}):'A definir';
 return '<article class="meeting-item" data-meeting-card="'+esc(m.id)+'" data-status="'+esc(m.status)+'"><div class="meeting-summary"><div class="meeting-date"><b>'+esc(day)+'</b><small>'+esc(month)+'</small></div><div class="meeting-main"><div class="meeting-meta"><span>'+esc(hour)+' · '+esc(({presencial:'Presencial',hibrida:'Híbrida',virtual:'Virtual'})[m.format]||'A definir')+'</span><span class="meeting-status" data-status="'+esc(m.status)+'">'+esc(labels[m.status]||m.status)+'</span></div><h3>'+esc(m.title)+'</h3>'+(central?'<small class="mu">'+esc(ev?.t||'Evento indisponível')+'</small>':'')+'<div class="meeting-progress"><span>'+count.done+'/'+count.total+' tarefas concluídas</span>'+(count.total?'<progress max="'+count.total+'" value="'+count.done+'" aria-label="Tarefas concluídas"></progress>':'')+'</div></div></div>'+
 '<div class="meeting-card-actions"><button type="button" class="btn" data-meeting-toggle="'+esc(m.id)+'" aria-expanded="'+expanded+'">'+(expanded?'Recolher':'Pauta e ata')+'</button>'+(editable?'<button class="btn" type="button" data-meeting-edit="'+esc(m.id)+'">Editar</button>':'')+(editable&&m.status!=='cancelada'?'<button class="btn" type="button" data-meeting-decisions="'+esc(m.id)+'">Registrar decisões</button>':'')+(editable&&m.status!=='cancelada'?'<button class="btn pri" type="button" data-meeting-task="'+esc(m.id)+'">+ Encaminhamento</button>':'')+(central?'<button class="btn" type="button" data-meeting-event="'+esc(m.id)+'">Evento</button>':'')+'</div>'+
 (expanded?'<div class="meeting-detail">'+[['Participantes',m.attendees],['Pauta',m.agenda],['Ata / registro',m.minutes],['Decisões e encaminhamentos',m.decisions]].map(([label,value])=>'<div class="meeting-kv"><b>'+label+'</b><p>'+esc(value||'A definir')+'</p></div>').join('')+'<h4>Tarefas vinculadas</h4>'+
 (tasks.length?(window.DCS_TASKS?.sortTasks?.(tasks)||tasks).map(t=>'<button type="button" class="meeting-task" data-late="'+!!window.DCS_TASKS?.isOverdue(t)+'" data-notif-task="'+esc(t.id)+'"><b>'+esc(t.t)+'</b><small>'+esc(t.w||'Sem responsável')+' · '+esc(t.due||'Sem prazo')+' · '+esc(t.s||'Pendente')+' · '+esc(t.pri||'Sem prioridade')+' ›</small></button>').join(''):'<p class="mu">Sem tarefas vinculadas.</p>')+
 (editable&&m.status!=='cancelada'?'<button class="btn pri" data-meeting-task="'+esc(m.id)+'">+ Criar tarefa de encaminhamento</button>':'')+'</div>':'')+'</article>';
 }).join('')+'</div>';
}
function renderEvent(ev){const list=meetingRows(eventMeetings(ev.id),[ev],'all','');return '<div class="meeting-hub"><div class="meeting-header"><h2>Reuniões preparatórias <span class="pill">'+list.length+'</span></h2><div class="hub-actions"><button class="btn" data-go="reunioes">Todas</button>'+(canEdit(ev)?'<button class="btn pri" data-meeting-add="'+esc(ev.id)+'">+ Agendar reunião</button>':'')+'</div></div>'+summaryHtml(list)+cards(list)+'</div>';}
function renderCenter(){
 const events=B()?.E||[],all=meetingRows(meetings,events,'all',''),list=meetingRows(meetings,events,filter,query);
 return '<div class="meeting-hub meeting-center"><div class="meeting-header"><h1>Reuniões preparatórias</h1>'+(events.some(canEdit)?'<button class="btn pri" data-meeting-new>+ Agendar reunião</button>':'')+'</div>'+summaryHtml(all)+'<div class="meeting-filters" role="group" aria-label="Filtrar reuniões">'+[['all','Todas'],['agendada','Agendadas'],['realizada','Realizadas'],['cancelada','Canceladas']].map(([k,l])=>'<button class="meeting-filter" type="button" data-meeting-filter="'+k+'" aria-pressed="'+(filter===k)+'"><b>'+(k==='all'?all.length:all.filter(m=>m.status===k).length)+'</b><span>'+l+'</span></button>').join('')+'</div><form id="meeting-search" class="meeting-search"><input type="search" class="fi" aria-label="Pesquisar reuniões" name="query" placeholder="Reunião, evento ou participante" maxlength="150" value="'+esc(query)+'"><button class="btn" type="submit">Buscar</button></form>'+cards(list,true)+'</div>';
}
function chooseEvent(){
 const events=(B()?.E||[]).filter(canEdit);if(!events.length)return B()?.toast('Nenhum evento ativo disponível');
 $('#ov').innerHTML='<div class="bk" data-close></div><form class="card md" id="meeting-event-picker" role="dialog" aria-modal="true" aria-label="Escolher evento"><h2>Vincular a um evento</h2><label>Evento<select class="fi" name="event_id" required><option value="">Selecione</option>'+events.map(e=>'<option value="'+esc(e.id)+'">'+esc(e.t)+'</option>').join('')+'</select></label><div class="hub-actions"><button type="button" class="btn" data-close>Cancelar</button><button class="btn pri" type="submit">Continuar</button></div></form>';$('#meeting-event-picker select')?.focus();
}
function openLinked(id){const m=get(id);if(!m||!(B()?.E||[]).some(e=>e.id===m.event_id))return;selected=id;B().S.ev=m.event_id;B().S.tb='preps';if(B().S.route==='eventos')B().rr();else location.hash='eventos';}
function showForm(eventId,meetingId){
 if(B()?.S.role==='Leitor')return;
 const event=B()?.E?.find(e=>e.id===eventId),m=meetingId?get(meetingId):null;
 if(!canEdit(event)||meetingId&&(!m||m.event_id!==eventId)){B()?.toast('Evento indisponível para edição');return;}
 const option=(v,l)=>'<option value="'+v+'"'+((m?.[v]||m?.format||'presencial')===v?' selected':'')+'>'+l+'</option>';
 const st=(v,l)=>'<option value="'+v+'"'+((m?.status||'agendada')===v?' selected':'')+'>'+l+'</option>';
 $('#ov').innerHTML='<div class="bk" data-close></div><form class="card md meeting-form" id="meeting-form" role="dialog" aria-modal="true" aria-label="Reunião preparatória">'+
 '<h2>'+(m?'Editar reunião':'Agendar reunião')+'</h2><p class="mu">'+esc(event.t)+'</p>'+
 '<input type="hidden" name="id" value="'+esc(m?.id||'')+'"><input type="hidden" name="event_id" value="'+esc(eventId)+'">'+
 '<label>Título da reunião<input class="fi" name="title" required maxlength="160" value="'+esc(m?.title||'Reunião preparatória')+'"></label>'+
 '<div class="flow-grid"><label>Data e hora<input class="fi" type="datetime-local" name="starts_at" required value="'+esc(toInputDate(m?.starts_at))+'"></label>'+
 '<label>Duração estimada (minutos)<input class="fi" type="number" name="duration_minutes" min="15" max="720" step="15" required value="'+Number(m?.duration_minutes||60)+'"></label></div>'+
 '<div class="flow-grid"><label>Modalidade<select class="fi" name="format">'+[['presencial','Presencial'],['hibrida','Híbrida'],['virtual','Virtual']].map(([v,l])=>'<option value="'+v+'"'+((m?.format||'presencial')===v?' selected':'')+'>'+l+'</option>').join('')+'</select></label>'+
 '<label>Situação<select class="fi" name="status">'+[['agendada','Agendada'],['realizada','Realizada'],['cancelada','Cancelada']].map(([v,l])=>st(v,l)).join('')+'</select></label></div>'+
 '<label>Participantes / setores<textarea class="fi" name="attendees" maxlength="2500" rows="2" placeholder="Equipes e convidados">'+esc(m?.attendees||'')+'</textarea></label>'+
 '<label>Pauta<textarea class="fi" name="agenda" maxlength="5000" rows="4" placeholder="Assuntos que precisam de decisão">'+esc(m?.agenda||'')+'</textarea></label>'+
 '<label>Ata / registro<textarea class="fi" name="minutes" maxlength="8000" rows="4" placeholder="O que foi discutido">'+esc(m?.minutes||'')+'</textarea></label>'+
 '<label>Decisões e encaminhamentos<textarea class="fi" name="decisions" maxlength="8000" rows="4" placeholder="O que foi decidido, próximos passos e pendências">'+esc(m?.decisions||'')+'</textarea></label>'+
 '<p class="hub-note">Para atribuir um encaminhamento a alguém, salve a reunião e use "Criar tarefa de encaminhamento". A tarefa ficará associada à reunião e notificará o responsável dentro do HUB.</p>'+
 '<div class="hub-actions" style="justify-content:flex-end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn pri" type="submit" >Salvar reunião</button><button class="btn" type="submit" data-meeting-save-task>Salvar e criar encaminhamento</button></div></form>';
}
async function saveMeeting(form,createTask=false){
 const owner=window.DCS_BACKEND?.currentUserId?.();
 const f=new FormData(form),id=String(f.get('id')||''),eventId=String(f.get('event_id')||'');
 if(!canEdit(B()?.E?.find(e=>e.id===eventId))||id&&get(id)?.event_id!==eventId)throw Error('Evento indisponível para edição');const value=String(f.get('starts_at')||'');const d=new Date(value);if(!Number.isFinite(+d))throw Error('Data inválida');let savedId=id;
 const data={title:String(f.get('title')||'').trim(),starts_at:d.toISOString(),
   duration_minutes:Number(f.get('duration_minutes')),format:String(f.get('format')),
   status:String(f.get('status')),attendees:String(f.get('attendees')||''),
   agenda:String(f.get('agenda')||''),minutes:String(f.get('minutes')||''),decisions:String(f.get('decisions')||'')};
 if(data.title.length<3||!Number.isFinite(d.getTime())||data.duration_minutes<15||data.duration_minutes>720)throw Error('Preencha título, data e duração');
 if(real()){
  if(id)savedId=await window.DCS_BACKEND.updateMeeting(id,data);
  else savedId=await window.DCS_BACKEND.createMeeting({...data,event_id:eventId});
 }else if(id)Object.assign(get(id),data,{updated_at:new Date().toISOString()});
 else meetings.unshift({...data,id:'demo-meet-'+Date.now(),event_id:eventId,created_at:new Date().toISOString(),created_by:'demo-me'});
 if(real()&&(!owner||owner!==window.DCS_BACKEND?.currentUserId?.()||!form.isConnected))return;
 selected=savedId||meetings.find(x=>x.event_id===eventId&&x.title===data.title)?.id||null;
 if(B().S.route==='reunioes'){filter='all';query='';B().rr();}
 B().closeOv();
 if(B().S.route==='eventos'){B().S.ev=eventId;B().S.tb='preps';B().rr();}
 B().toast('Reunião salva'+(real()?' no banco':' na demonstração'));
 if(createTask&&savedId&&data.status!=='cancelada'&&canEdit(B()?.E?.find(e=>e.id===eventId)))B().openNt(eventId,savedId);
}
document.addEventListener('click',e=>{
 const f=e.target.closest('[data-meeting-filter]');if(f&&['all','agendada','realizada','cancelada'].includes(f.dataset.meetingFilter)){filter=f.dataset.meetingFilter;B().rr();document.querySelector('[data-meeting-filter="'+filter+'"]')?.focus();return;}
 if(e.target.closest('[data-meeting-new]')){chooseEvent();return;}const linked=e.target.closest('[data-meeting-event]');if(linked){openLinked(linked.dataset.meetingEvent);return;}
 const add=e.target.closest('[data-meeting-add]');
 if(add){showForm(add.dataset.meetingAdd,null);return;}
 const decisions=e.target.closest('[data-meeting-decisions]');
 if(decisions){const m=get(decisions.dataset.meetingDecisions);if(m&&m.status!=='cancelada'){showForm(m.event_id,m.id);$('#meeting-form [name=decisions]')?.focus();}return;}
 const edit=e.target.closest('[data-meeting-edit]');
 if(edit){showForm(get(edit.dataset.meetingEdit)?.event_id,edit.dataset.meetingEdit);return;}
 const toggle=e.target.closest('[data-meeting-toggle]');
 if(toggle){selected=selected===toggle.dataset.meetingToggle?null:toggle.dataset.meetingToggle;B().rr();return;}
 const task=e.target.closest('[data-meeting-task]');
 if(task){const m=get(task.dataset.meetingTask);if(!m||m.status==='cancelada'||!canEdit(B()?.E?.find(e=>e.id===m.event_id)))return;B().openNt(m.event_id,m.id);}
});
document.addEventListener('submit',e=>{
 if(e.target.id==='meeting-search'){e.preventDefault();query=String(new FormData(e.target).get('query')||'').slice(0,150);B().rr();return;}if(e.target.id==='meeting-event-picker'){e.preventDefault();showForm(String(new FormData(e.target).get('event_id')||''),null);return;}
 if(e.target.getAttribute?.('id')!=='meeting-form')return;
 e.preventDefault();if(e.target.dataset.saving==='true')return;e.target.dataset.saving='true';const buttons=[...e.target.querySelectorAll('button[type=submit]')];buttons.forEach(b=>b.disabled=true);
 saveMeeting(e.target,!!e.submitter?.hasAttribute('data-meeting-save-task')).catch(err=>B()?.toast('Erro ao salvar reunião: '+err.message))
  .finally(()=>{delete e.target.dataset.saving;buttons.forEach(b=>{if(b.isConnected)b.disabled=false;});});
});
window.DCS_MEETINGS={renderEvent,renderCenter,openLinked,setData,eventMeetings,get,reset,meetingSummary};
// Recupera as reuniões se a sessão autenticada iniciou antes do módulo.
if(real()&&B()?.S?.in)window.DCS_BACKEND.refreshMeetings().then(()=>{if(['eventos','reunioes'].includes(B().S.route))B().rr();}).catch(e=>console.warn('[DCS HUB] Reuniões:',e));
})();