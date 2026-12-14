/* Notificações da homologação: caixa de entrada e alertas calculados separados. */
(function(){
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function noticeGroups(alerts,team='all'){
 const visible=(alerts||[]).filter(a=>team==='all'||a.team===team);
 return [
 {key:'late',label:'Prazos vencidos',items:visible.filter(a=>a.task&&a.priority===0)},
 {key:'soon',label:'Hoje ou amanhã',items:visible.filter(a=>a.task&&a.priority===1)},
 {key:'accept',label:'Aguardando aceite',items:visible.filter(a=>a.task&&a.priority!==0&&a.priority!==1)},
 {key:'events',label:'Eventos aguardando confirmação',items:visible.filter(a=>a.event&&!a.task)}
 ];
}
function noticeInbox(notices,filter,tasks){
 const ids=new Set((tasks||[]).map(t=>t.id));
 return (notices||[]).filter(n=>filter!=='unread'||n.u).map(n=>({...n,taskAvailable:!!n.task_id&&ids.has(n.task_id)}));
}
function inboxRow(n){
 return '<article class="notice-real-row" data-unread="'+!!n.u+'"><div><b>'+esc(n.t)+'</b><small>'+esc(n.w)+(n.u?' · Não lida':'')+'</small></div>'+
 (n.taskAvailable?'<button class="btn" type="button" data-notif-task="'+esc(n.task_id)+'">Ver tarefa</button>':n.task_id?'<small>Tarefa indisponível</small>':'')+'</article>';
}
function alertRow(a){
 return '<article class="notice-real-row" data-priority="'+esc(a.priority)+'"><div><b>'+esc(a.title)+'</b><small>'+esc(a.detail)+'</small><small>'+esc(a.team||'Equipe não identificada')+'</small></div>'+
 (a.task?'<button class="btn" type="button" data-notif-task="'+esc(a.task)+'">Abrir tarefa</button>':a.event?'<button class="btn" type="button" data-wk="'+esc(a.event)+'">Abrir evento</button>':'')+'</article>';
}
function render({notices,alerts,filter,team,tasks}){
 const unread=notices.filter(n=>n.u).length,groups=noticeGroups(alerts,team),inbox=noticeInbox(notices,filter,tasks);
 const tabs=[['all','Recebidas',notices.length],['unread','Não lidas',unread],['alerts','Alertas',alerts.length]];
 return '<div class="bk" style="background:none;backdrop-filter:none" data-close></div><div class="card dd notice-real" role="dialog" aria-label="Central de notificações"><header class="hd"><h2>Notificações</h2><button class="btn" type="button" data-close>Fechar</button></header>'+
 '<div class="notice-real-tabs" role="group" aria-label="Visualização">'+tabs.map(([key,label,n])=>'<button class="btn'+(filter===key?' pri':'')+'" type="button" data-notice-filter="'+key+'" aria-pressed="'+(filter===key)+'">'+label+' · '+n+'</button>').join('')+'</div>'+
 (filter==='alerts'?'<p class="mu">Alertas calculados com os registros atuais. Não são mensagens recebidas.</p><label>Equipe <select class="fi" data-notice-team aria-label="Equipe dos alertas">'+[['all','Todas'],['DCS','DCS'],['Cerimonial','Cerimonial']].map(([key,label])=>'<option value="'+key+'"'+(team===key?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
 (groups.some(g=>g.items.length)?groups.filter(g=>g.items.length).map(g=>'<section class="notice-real-group"><h3>'+esc(g.label)+' <small>'+g.items.length+'</small></h3>'+g.items.map(alertRow).join('')+'</section>').join(''):'<p class="mu">Nenhum alerta identificado neste filtro.</p>'):
 '<div class="notice-real-actions"><small class="mu">Até 100 mensagens recentes</small><button class="btn" type="button" data-readall'+(unread?'':' disabled')+'>Marcar todas como lidas</button></div>'+
 (inbox.length?inbox.map(inboxRow).join(''):'<p class="mu">Nenhuma mensagem neste filtro.</p>'))+
 '<footer class="mu">Avisos internos do HUB. Sem envio pelo Outlook.</footer></div>';
}
window.DCS_NOTICE_REAL={render,noticeGroups,noticeInbox};
})();
