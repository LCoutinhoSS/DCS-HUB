/* Central de trabalho da homologação: atalhos e tarefas por evento. */
(function(){
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const open=t=>!t.done&&!['Concluído','Cancelado'].includes(t.s);
function eventCounts(ev,tasks){
 const linked=(tasks||[]).filter(t=>t.eid===ev.id),active=linked.filter(open);
 const checks=(ev.chk||[]).filter(c=>c.applicable!==false);
 return {checks:checks.length,done:checks.filter(c=>c.d).length,tasks:linked.length,open:active.length,late:active.filter(t=>window.DCS_TASKS?.isOverdue(t)).length};
}
function summaryActions(ev,tasks,icon){
 const c=eventCounts(ev,tasks),map=window.DCS_GABINETE?.hasVenueVisualizer?.(ev);
 const cards=[
  [map?'Composição da mesa':'Participantes','Nome, cargo e lugares', 'users',map?'data-brief-open-map="'+esc(ev.id)+'"':'data-tb="participantes"'],
  ['Arquivos do evento','Scripts, roteiros e outros arquivos','folder','data-tb="docs"'],
  ['Checklist de execução',c.checks?c.done+' de '+c.checks+' concluídas':'Sem etapas aplicáveis','check','data-tb="chk"'],
  ['Tarefas da equipe',c.open+' abertas'+(c.late?' · '+c.late+' atrasadas':''),'clock','data-tb="tar"']
 ];
 return '<section class="event-real-work"><h2>Área de trabalho</h2><div class="event-real-actions">'+cards.map(([title,sub,i,attr])=>'<button type="button" '+attr+'>'+icon(i)+'<span><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></span><span aria-hidden="true">›</span></button>').join('')+'</div><div class="hub-actions"><button class="btn" type="button" data-sum-tab="detalhes">Resumo detalhado</button><button class="btn" type="button" data-sum-tab="pendencias">Ver pendências</button></div></section>';
}
function taskPanel(ev,tasks,role){
 const linked=(tasks||[]).filter(t=>t.eid===ev.id),counts=eventCounts(ev,linked);
 const list=window.DCS_TASKS?.sortTasks?.(linked)||linked;
 return '<section class="event-real-tasks"><div class="hd"><div><h2>Tarefas deste evento</h2><p class="mu">'+counts.open+' abertas · '+counts.late+' atrasadas · '+counts.tasks+' no total</p></div>'+
 (role!=='Leitor'&&!['Concluído','Cancelado'].includes(ev.st)?'<button type="button" class="btn pri" data-nt="'+esc(ev.id)+'">+ Nova tarefa</button>':'')+'</div>'+
 (list.length?list.map(t=>'<article class="event-real-task" data-late="'+(open(t)&&!!window.DCS_TASKS?.isOverdue(t))+'"><div><b>'+esc(t.t)+'</b><small>'+esc(t.w||'Equipe')+' · '+esc(t.due||'Sem prazo')+' · '+esc(t.pri||'Sem prioridade')+'</small></div><span class="pill">'+esc(t.s||'Pendente')+'</span><button type="button" class="btn" data-notif-task="'+esc(t.id)+'">Abrir tarefa</button></article>').join(''):'<p class="mu">Nenhuma tarefa vinculada a este evento.</p>')+'</section>';
}
window.DCS_EVENT_CENTER_REAL={eventCounts,summaryActions,taskPanel};
})();
