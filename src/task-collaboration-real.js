/* DCS HUB 0.10 — aceite e comentários em tarefa, prazos sinalizados. */
(function(){
'use strict';
const B=()=>window.DCS_BRIDGE,$=q=>document.querySelector(q);
const real=()=>!!window.DCS_BACKEND?.enabled;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const commentStore=new Map();let activeThread=null;
function reset(){commentStore.clear();activeThread=null;}
function todayISO(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
function isOverdue(t){return !!(t?.dueAt&&!t.done&&t.dueAt<todayISO()&&!['Concluído','Cancelado'].includes(t.s));}
function isDueSoon(t){return !!(t?.dueAt&&!t.done&&t.dueAt>=todayISO()&&!['Concluído','Cancelado'].includes(t.s)
 &&new Date(t.dueAt+'T00:00:00').getTime()<=new Date(todayISO()+'T00:00:00').getTime()+86400000);}
function isMine(t){return real()?!!t.assigneeId&&t.assigneeId===window.DCS_BACKEND.currentUserId():
 (t.w==='Você'||!!window.DCS_DEMO_NOTIFY?.isMine(t.w));}
function canReadComments(t){
 const role=B()?.S?.role;
 if(!real())return role!=='Leitor';
 const me=window.DCS_BACKEND?.currentUserId();
 return ['Administrador','Gestor'].includes(role)||t.assigneeId===me||t.createdBy===me;
}
function canAccept(t){return !!(t&&!t.acceptedAt&&!['Concluído','Cancelado'].includes(t.s)&&B()?.S?.role!=='Leitor'&&isMine(t));}
const taskOpen=t=>!t.done&&!['Concluído','Cancelado'].includes(t.s);
function sortTasks(items){
 const rank=t=>!taskOpen(t)?4:isOverdue(t)?0:isDueSoon(t)?1:!t.acceptedAt?2:3;
 const pri={Alta:0,'Média':1,Baixa:2};
 return [...items].sort((a,b)=>rank(a)-rank(b)||(pri[a.pri]??3)-(pri[b.pri]??3)||String(a.dueAt||'9999').localeCompare(String(b.dueAt||'9999'))||String(a.t).localeCompare(String(b.t),'pt-BR'));
}
function taskMetrics(items){
 const open=items.filter(taskOpen),mine=open.filter(isMine);
 return {all:open.length,mine:mine.length,late:mine.filter(isOverdue).length,soon:mine.filter(isDueSoon).length};
}
function taskExtraMatch(t,state){
 return (state.taskPriority==null||state.taskPriority==='all'||t.pri===state.taskPriority)&&(!state.taskSoon||isDueSoon(t));
}
function taskQuick(items,state){
 const m=taskMetrics(items);
 const cards=[['mine','Minhas abertas',m.mine],['late','Minhas atrasadas',m.late],['soon','Vencem hoje ou amanhã',m.soon],['all','Abertas da equipe',m.all]];
 const on=state.taskSoon&&state.tw==='my'?'soon':state.onlyOverdue&&state.tw==='my'?'late':state.onlyOpen&&state.tw==='my'?'mine':state.onlyOpen&&state.tw==='all'?'all':'';
 return '<section class="task-real-summary"><div class="task-real-metrics">'+cards.map(([key,label,n])=>'<button type="button" class="task-real-metric" data-task-quick="'+key+'" aria-pressed="'+(on===key)+'"><strong>'+n+'</strong><small>'+label+'</small></button>').join('')+'</div><div class="task-real-filters"><label>Prioridade <select class="fi" data-task-priority>'+[['all','Todas'],['Alta','Alta'],['Média','Média'],['Baixa','Baixa']].map(([k,l])=>'<option value="'+esc(k)+'"'+((state.taskPriority||'all')===k?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label><button type="button" class="btn" data-task-clear>Limpar filtros</button></div></section>';
}
function applyTaskQuick(state,key){
 if(!['mine','late','soon','all'].includes(key))return false;
 Object.assign(state,{tw:key==='all'?'all':'my',tg:'all',onlyOpen:key!=='late',onlyOverdue:key==='late',taskSoon:key==='soon',taskPriority:'all',focusTask:null});
 return true;
}
document.addEventListener('click',e=>{
 const state=B()?.S;if(state?.route!=='tarefas')return;
 const btn=e.target.closest?.('[data-task-quick]'),clear=e.target.closest?.('[data-task-clear]');
 if(btn&&applyTaskQuick(state,btn.dataset.taskQuick)){B().rr();document.querySelector('[data-task-quick="'+btn.dataset.taskQuick+'"]')?.focus({preventScroll:true});}
 else if(clear){Object.assign(state,{tw:'all',tg:'all',onlyOpen:false,onlyOverdue:false,taskSoon:false,taskPriority:'all',focusTask:null});B().rr();}
});
document.addEventListener('change',e=>{
 const state=B()?.S,el=e.target;
 if(state?.route==='tarefas'&&el.matches?.('[data-task-priority]')&&['all','Alta','Média','Baixa'].includes(el.value)){state.taskPriority=el.value;state.focusTask=null;B().rr();}
});
function cardControls(t){
 if(!t)return '';
 const note=isOverdue(t)?'<span class="task-alert task-overdue">Atrasada</span>':
   isDueSoon(t)?'<span class="task-alert task-soon">Vence em breve</span>':'';
 const acceptance=t.acceptedAt?'<span class="task-alert task-accepted">Aceita</span>':
   (!['Concluído','Cancelado'].includes(t.s)&&(t.assigneeId||t.w&&t.w!=='Equipe'))?'<span class="task-alert task-awaiting">Aguardando aceite</span>':'';
 return '<div class="task-collaboration">'+note+acceptance+'</div><div class="task-buttons">'+
   (canAccept(t)?'<button class="btn pri" data-task-accept="'+esc(t.id)+'" type="button">Aceitar tarefa</button>':'')+
   (canReadComments(t)?'<button class="btn" data-task-comments="'+esc(t.id)+'" type="button">Comentários</button>':'')+
   '</div>';
}
function taskFor(id){return B()?.T?.find(t=>t.id===id);}
function dateLabel(date){try{return new Date(date).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});}catch(_){return '';}}
function threadMarkup(task,comments,loadError=''){
 const staff=id=>real()?window.DCS_BACKEND?.profileLabel(id)||'Integrante':'Equipe DCS';
 return '<div class="bk" data-close></div><div class="card md task-thread" role="dialog" aria-modal="true" aria-label="Conversa da tarefa">'+
   '<div class="task-thread-head"><div><div class="hub-kicker">Tarefa · '+esc(task.ev||'Avulsa')+'</div><h2>'+esc(task.t)+'</h2></div><button class="btn" data-close>Fechar</button></div>'+
   '<p class="mu">Conversa entre criador, responsável e gestores. As mensagens ficam vinculadas à tarefa.</p>'+
   '<div class="task-comment-list" aria-label="Histórico de comentários">'+
   (loadError?'<p class="mu">Não foi possível carregar: '+esc(loadError)+'</p>':
     comments.length?comments.map(c=>'<article class="task-comment"><div class="task-comment-meta"><strong>'+esc(staff(c.author_id))+'</strong><small>'+esc(dateLabel(c.created_at))+'</small></div><p>'+esc(c.body)+'</p></article>').join(''):
     '<p class="mu">Nenhum comentário. Registre uma dúvida, atualização ou orientação.</p>')+
   '</div>'+
   (canReadComments(task)?'<form id="task-comment-form"><input type="hidden" name="task_id" value="'+esc(task.id)+'">'+
   '<label>Novo comentário<textarea class="fi" name="body" maxlength="2000" rows="3" required placeholder="Escreva uma orientação ou atualização concreta…"></textarea></label>'+
   '<div class="hub-actions" style="justify-content:flex-end"><button class="btn pri" type="submit">Enviar comentário</button></div></form>':'')+
   '<p class="hub-note">Não compartilhe dados pessoais sensíveis neste campo. Os avisos são internos, não enviados por e-mail ou Teams nesta versão.</p></div>';
}
async function openThread(id){
 const task=taskFor(id);
 if(!task)return B()?.toast('Tarefa não encontrada');
 if(!canReadComments(task))return B()?.toast('Somente os envolvidos podem acessar os comentários');
 activeThread=id;
 $('#ov').innerHTML='<div class="bk" data-close></div><div class="card md task-thread" role="dialog"><h2>Carregando comentários…</h2></div>';
 try{
  const items=real()?await window.DCS_BACKEND.listTaskComments(id):commentStore.get(id)||[];
  if(activeThread!==id)return;
  $('#ov').innerHTML=threadMarkup(task,items);
 }catch(e){if(activeThread===id)$('#ov').innerHTML=threadMarkup(task,[],e.message||'Falha de consulta');}
}
async function addComment(form){
 const data=new FormData(form),id=String(data.get('task_id')),body=String(data.get('body')||'').trim();
 if(!body||body.length>2000)throw new Error('Escreva de 1 a 2.000 caracteres.');
 if(!taskFor(id))throw new Error('Tarefa não encontrada.');
 if(real())await window.DCS_BACKEND.addTaskComment(id,body);
 else{
  const old=commentStore.get(id)||[];
  old.push({id:'demo-comment-'+Date.now(),task_id:id,author_id:'demo',body,created_at:new Date().toISOString()});
  commentStore.set(id,old);
 }
 await openThread(id);
 B()?.toast(real()?'Comentário registrado no banco':'Comentário registrado apenas nesta demonstração');
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-close]'))activeThread=null;
 const accept=e.target.closest('[data-task-accept]');
 if(accept){
  const task=taskFor(accept.dataset.taskAccept);
  if(!task||!canAccept(task))return;
  accept.disabled=true;
  if(real())window.DCS_BACKEND.run(()=>window.DCS_BACKEND.acceptTask(task.id));
  else{task.acceptedAt=new Date().toISOString();B()?.rr();B()?.toast('Aceite demonstrativo registrado');}
  return;
 }
 const comment=e.target.closest('[data-task-comments]');
 if(comment){openThread(comment.dataset.taskComments);return;}
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='task-comment-form')return;
 e.preventDefault();
 const form=e.target,btn=form.querySelector('button[type=submit]');
 if(btn)btn.disabled=true;
 addComment(form).catch(err=>B()?.toast('Erro ao comentar: '+err.message))
   .finally(()=>{if(btn?.isConnected)btn.disabled=false;});
});
window.DCS_TASKS={cardControls,isOverdue,isDueSoon,canAccept,canReadComments,openThread,reset,taskQuick,taskExtraMatch,sortTasks};
})();