/* DCS HUB v0.18 — central operacional de pendências de calendário.
 * Exibe somente dados já cadastrados no HUB. Não consulta calendários Microsoft.
 */
(function(){
'use strict';
const B=()=>window.DCS_BRIDGE;
const manual=()=>window.DCS_CALENDAR_MANUAL;
const live=()=>!!window.DCS_BACKEND?.enabled;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const config={
 unrecorded:{title:'Sem registro',sub:'Importação não declarada',icon:'○',css:'pending'},
 outdated:{title:'Atualização necessária',sub:'Mudou após a importação',icon:'!',css:'warning'},
 cancelled:{title:'Conferir cancelamento',sub:'Retirar do Outlook manualmente',icon:'×',css:'danger'},
 recorded:{title:'Conferidos',sub:'Declaração atualizada',icon:'✓',css:'ok'},
 waiting:{title:'Aguardando aprovação',sub:'Ainda não exportáveis',icon:'…',css:'muted'}
};
const filterDefs=[
 ['attention','Precisam de atenção'],
 ['unrecorded','Sem registro'],
 ['outdated','Desatualizados'],
 ['cancelled','Cancelados'],
 ['recorded','Conferidos'],
 ['waiting','Aguardando'],
 ['all','Todos os eventos']
];
let filter='attention',period='all',query='',busy=false,error='',initialized=false;
const eligible=e=>['Confirmado','Concluído'].includes(e?.st);
function classify(ev){
 if(ev.st==='Cancelado')return manual()?.statusOf(ev)==='cancelled'?'cancelled':null;
 if(eligible(ev)){
  const code=manual()?.statusOf(ev)||'unrecorded';
  return ['recorded','outdated'].includes(code)?code:'unrecorded';
 }
 if(['Pendente','Aguardando aprovação'].includes(ev.st))return 'waiting';
 return null;
}
function summarize(events){
 const result=Object.fromEntries(Object.keys(config).map(k=>[k,0]));
 for(const e of events||[]){const code=classify(e);if(code)result[code]++;}
 result.attention=result.unrecorded+result.outdated+result.cancelled;
 result.all=Object.keys(config).reduce((n,k)=>n+result[k],0);
 return result;
}
function dateOf(ev){
 const d=ev?.d instanceof Date?ev.d:new Date(ev?.d);
 return Number.isFinite(d.getTime())?d:new Date(8640000000000000);
}
function withinPeriod(ev,now=new Date()){
 if(period==='all')return true;
 const date=dateOf(ev),start=new Date(now.getTime()-86400000);
 const end=new Date(now.getTime()+30*86400000);
 return date>=start&&date<=end;
}
function searchHit(ev){
 if(!query.trim())return true;
 return norm([ev.t,ev.loc,ev.requester_name,ev.team].join(' ')).includes(norm(query.trim()));
}
function rows(){
 const all=(B()?.E||[]).filter(ev=>classify(ev)&&withinPeriod(ev)&&searchHit(ev));
 const selected=all.filter(ev=>filter==='all'||(filter==='attention'?['unrecorded','outdated','cancelled'].includes(classify(ev)):classify(ev)===filter));
 const rank={cancelled:0,outdated:1,unrecorded:2,waiting:3,recorded:4};
 return selected.sort((a,b)=>rank[classify(a)]-rank[classify(b)]||dateOf(a)-dateOf(b)||String(a.t).localeCompare(String(b.t),'pt-BR'));
}
const stamp=d=>{
 try{return new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(dateOf({d}));}
 catch(_){return 'Horário a conferir';}
};
const statusBadge=code=>'<span class="agenda-control-status agenda-control-'+config[code].css+'">'+esc(config[code].title)+'</span>';
function row(ev){
 const code=classify(ev),rec=manual()?.getRecord?.(ev.id);
 return '<article class="agenda-control-row"><div class="agenda-control-icon agenda-control-'+config[code].css+'" aria-hidden="true">'+esc(config[code].icon)+'</div>'+
 '<div class="agenda-control-rowbody"><div class="agenda-control-rowheading"><strong>'+esc(ev.t)+'</strong>'+statusBadge(code)+'</div>'+
 '<div class="agenda-control-metadata"><span>'+esc(stamp(ev.d))+'</span><span>'+esc(ev.loc||'A definir')+'</span><span>'+esc(ev.st)+'</span></div>'+
 '<p>'+esc(code==='outdated'?'O compromisso foi alterado no HUB; corrija a versão importada no Outlook.':
  code==='cancelled'?'Confira se o compromisso foi excluído do calendário externo.':
  code==='unrecorded'?'Baixe o .ics, importe manualmente e registre a confirmação na ficha.':
  code==='waiting'?'Aguarde a confirmação do gestor antes de exportar.':
  'A equipe declarou a importação. Não é uma confirmação automática do Outlook.')+'</p>'+
 (rec?'<small>Última declaração: '+esc(rec.actor_label||'Equipe')+(rec.calendar_label?' · '+esc(rec.calendar_label):'')+'</small>':'')+
 '</div><button class="btn agenda-control-open" type="button" data-control-open="'+esc(ev.id)+'">Abrir evento</button></article>';
}
function drawRows(){
 const box=document.querySelector('#agenda-control-list');if(!box)return;
 const current=rows(),txt=document.querySelector('#agenda-control-current');
 if(txt)txt.textContent=current.length+' evento(s) neste filtro';
 box.innerHTML=current.length?current.map(row).join(''):
 '<div class="agenda-control-empty"><strong>Nenhum evento neste filtro</strong><p>Altere os filtros ou consulte todos os eventos. O HUB não inventa registros de agenda.</p></div>';
 document.querySelectorAll('[data-control-filter]').forEach(b=>{
  const on=b.dataset.controlFilter===filter;
  b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));
 });
 document.querySelectorAll('[data-control-period]').forEach(b=>{
  const on=b.dataset.controlPeriod===period;
  b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));
 });
}
function tile(code,n){
 const selected=filter===code||(filter==='attention'&&code==='attention');
 const conf=config[code]||{title:'Precisam de atenção',sub:'Pendências operacionais',icon:'!',css:'attention'};
 return '<button type="button" class="agenda-control-tile agenda-control-'+conf.css+(selected?' selected':'')+'" data-control-filter="'+code+'" aria-pressed="'+String(selected)+'">'+
 '<span class="agenda-control-tile-icon" aria-hidden="true">'+esc(conf.icon)+'</span>'+
 '<strong>'+n+'</strong><span>'+esc(conf.title)+'</span><small>'+esc(conf.sub)+'</small></button>';
}
let operationalScope='mine';
const mineLabel=name=>!!name&&(name==='Você'||(!live()&&!!window.DCS_DEMO_NOTIFY?.isMine(name)));
const scopeMatches=(team,mine)=>operationalScope==='all'||(operationalScope==='mine'?mine:team===operationalScope);
const eventTeam=e=>e.team||(e.c==='cer'?'Cerimonial':'DCS');
const eventMine=e=>(e.who||[]).some(mineLabel);
function operationalRows(events,tasks){
 const active=(events||[]).filter(e=>!['Cancelado','Concluído'].includes(e.st));
 const overdue=(tasks||[]).filter(t=>scopeMatches(window.DCS_TEAMS?.groupForTask(t)||t.team,live()?!!t.assigneeId&&t.assigneeId===window.DCS_BACKEND.currentUserId():mineLabel(t.w))&&!t.done&&!['Cancelado','Concluído'].includes(t.s)&&window.DCS_TASKS?.isOverdue(t));
 return [
 {label:'Tarefas atrasadas',items:overdue.map(t=>({title:t.t,detail:t.w||'Sem responsável'})),route:'tarefas'},
 {label:'Checklists pendentes',items:active.flatMap(e=>(e.chk||[]).filter(c=>!c.d&&c.applicable!==false&&scopeMatches(c.team||eventTeam(e),mineLabel(c.assignee_label))).map(c=>({title:e.t+' — '+c.x,detail:c.assignee_label||'Sem responsável',id:e.id}))),route:'eventos'},
 {label:'Aguardando confirmação',items:active.filter(e=>scopeMatches(eventTeam(e),eventMine(e))&&['Pendente','Aguardando aprovação'].includes(e.st)).map(e=>({title:e.t,detail:e.loc||'Local a definir',id:e.id})),route:'eventos'},
 {label:'Pendências no Outlook',items:(events||[]).filter(e=>scopeMatches(eventTeam(e),eventMine(e))&&['unrecorded','outdated','cancelled'].includes(classify(e))).map(e=>({title:e.t,detail:config[classify(e)].title})),route:'controle-agenda'}
 ];
}

// Agenda diária: o dia escolhido é uma data civil; compromissos são exibidos em Brasília.
const dayKey=d=>{const x=new Date(d);return Number.isFinite(+x)?x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'):'';};
const brDate=v=>{if(v==null||v==='')return '';const d=new Date(v);return Number.isFinite(+d)?new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(d):'';};
const brTime=v=>new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(v));
function dayEvents(events,key){
 return (events||[]).filter(e=>{const start=brDate(e.d),end=new Date(e.de||e.d),finish=brDate(+end>+new Date(e.d)?new Date(+end-1):e.d);return start&&finish&&key>=start&&key<=finish;}).sort((a,b)=>+new Date(a.d)-+new Date(b.d)||String(a.t).localeCompare(String(b.t),'pt-BR'));
}
function dayTime(e,key){
 const start=brDate(e.d),end=brDate(e.de),valid=e.de&&+new Date(e.de)>+new Date(e.d);
 const from=start===key?brTime(e.d):'Em curso';
 return valid?from+' · '+((end===key||brDate(new Date(+new Date(e.de)-1))===key)?'até '+brTime(e.de):'continua') : from;
}
function dailyAgenda(events,anchor){
 const key=dayKey(anchor),items=dayEvents(events,key);
 return '<section class="agenda-real-day"><div class="agenda-real-day-head"><h3>Programação do dia</h3><span>'+items.length+' atividade(s) · Horário de Brasília</span></div>'+
 (items.length?items.map(e=>'<button class="agenda-real-event" type="button" data-ev="'+esc(e.id)+'" data-team="'+esc(e.team||'')+'"><span class="agenda-real-time">'+esc(dayTime(e,key))+'</span><span class="agenda-real-main"><b>'+esc(e.t)+'</b><small>'+esc(e.loc||'Local a definir')+'</small><small>'+esc((e.who||[]).join(', ')||'Responsável a definir')+'</small></span><span class="agenda-real-meta"><small>'+esc(e.team||'Equipe a definir')+'</small><span class="pill">'+esc(e.st)+'</span></span></button>').join(''):'<p class="mu">Nenhuma atividade nesta data e nos filtros selecionados.</p>')+'</section>';
}
function shiftAgendaDay(anchor,action,now=new Date()){
 const key=action==='today'?brDate(now):dayKey(anchor||now);
 const date=new Date(key+'T12:00:00');
 if(!Number.isFinite(+date))return null;
 if(action==='prev')date.setDate(date.getDate()-1);
 else if(action==='next')date.setDate(date.getDate()+1);
 else if(action!=='today')return null;
 return date;
}
function agendaQuick(state){
 const key=state.vw==='dia'?dayKey(state.agAnchor||new Date()):'';
 return '<div class="agenda-real-quick"><div class="agenda-real-daynav" role="group" aria-label="Navegar por dia"><button class="btn" type="button" data-real-ag-day="prev" aria-label="Dia anterior">‹</button><button class="btn" type="button" data-real-ag-day="today">Hoje</button><button class="btn" type="button" data-real-ag-day="next" aria-label="Próximo dia">›</button></div><div role="group" aria-label="Equipe da agenda">'+[['all','Todas'],['DCS','DCS'],['Cerimonial','Cerimonial']].map(([id,label])=>'<button class="btn'+((state.agTeam||'all')===id?' pri':'')+'" type="button" data-real-ag-team="'+id+'" aria-pressed="'+((state.agTeam||'all')===id)+'">'+label+'</button>').join('')+'</div><label>Ir para data <input class="fi" type="date" data-real-ag-date value="'+esc(key)+'"></label><button class="btn" type="button" data-real-ag-reset>Limpar filtros</button></div>';
}
document.addEventListener('click',e=>{
 const state=B()?.S;if(state?.route!=='agenda')return;
 const team=e.target.closest?.('[data-real-ag-team]'),reset=e.target.closest?.('[data-real-ag-reset]'),nav=e.target.closest?.('[data-real-ag-day]');
 if(nav){const action=nav.dataset.realAgDay,date=shiftAgendaDay(state.agAnchor,action);if(date){Object.assign(state,{vw:'dia',agAnchor:date,agLayoutChosen:true});B().rr();document.querySelector('[data-real-ag-day="'+action+'"]')?.focus({preventScroll:true});}return;}
 if(team&&['all','DCS','Cerimonial'].includes(team.dataset.realAgTeam)){state.agTeam=team.dataset.realAgTeam;B().rr();}
 else if(reset){Object.assign(state,{agTeam:'all',fc:'all',fs:'all',fw:'all',agVenue:'all'});B().rr();}
});
document.addEventListener('change',e=>{
 const state=B()?.S,el=e.target;
 if(state?.route!=='agenda'||!el.matches?.('[data-real-ag-date]')||!/^\d{4}-\d{2}-\d{2}$/.test(el.value))return;
 const date=new Date(el.value+'T12:00:00');if(dayKey(date)!==el.value)return;
 Object.assign(state,{vw:'dia',agAnchor:date,agLayoutChosen:true});B().rr();
});
function dashboardUpcoming(events,now=new Date(),team='all'){
 const today=brDate(now),end=new Date(today+'T12:00:00Z');end.setUTCDate(end.getUTCDate()+6);
 const last=brDate(end);
 return (events||[]).filter(e=>!['Cancelado','Concluído'].includes(e.st)&&(team==='all'||e.team===team)&&brDate(e.d)>today&&brDate(e.d)<=last).sort((a,b)=>+new Date(a.d)-+new Date(b.d)||String(a.t).localeCompare(String(b.t),'pt-BR'));
}
function dashboardTeam(state){
 return '<div class="dashboard-real-teams" role="group" aria-label="Equipe da agenda">'+[['all','Todas'],['DCS','DCS'],['Cerimonial','Cerimonial']].map(([id,label])=>'<button type="button" class="btn'+((state.dashTeam||'all')===id?' pri':'')+'" data-dash-team="'+id+'" aria-pressed="'+((state.dashTeam||'all')===id)+'">'+label+'</button>').join('')+'</div>';
}
function dashboardNext(events,state){
 const list=dashboardUpcoming(events,new Date(),state.dashTeam||'all');
 return '<section class="dashboard-real-next"><div class="hd"><h3>Próximos compromissos</h3><button type="button" class="btn" data-dashboard-kpi="week">Ver semana</button></div>'+
 (list.length?list.slice(0,3).map(e=>'<button type="button" class="dashboard-next-row" data-ev="'+esc(e.id)+'"><span><b>'+esc(e.t)+'</b><small>'+esc(e.loc||'Local a definir')+' · '+esc(e.team||'Equipe a definir')+'</small></span><small>'+esc(brDate(e.d).slice(5).split('-').reverse().join('/')+' · '+brTime(e.d))+'</small></button>').join(''):'<p class="mu">Sem novos compromissos nos próximos seis dias.</p>')+'</section>';
}
document.addEventListener('click',e=>{
 const state=B()?.S,btn=e.target.closest?.('[data-dash-team]');
 if(state?.route!=='dashboard'||!btn||!['all','DCS','Cerimonial'].includes(btn.dataset.dashTeam))return;
 state.dashTeam=btn.dataset.dashTeam;B().refresh();
 document.querySelector('[data-dash-team="'+state.dashTeam+'"]')?.focus({preventScroll:true});
});
window.DCS_AGENDA_REAL={dailyAgenda,agendaQuick,dayEvents,dayTime,shiftAgendaDay,dashboardUpcoming,dashboardTeam,dashboardNext};

function operationalMarkup(){
 const groups=operationalRows(B()?.E,B()?.T);
 return '<section class="card" style="padding:16px;margin:12px 0"><h2 style="margin:0 0 6px">Central de pendências operacionais</h2><p class="mu">Acompanhe os registros disponíveis no HUB. O Outlook permanece manual.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">'+[['all','Todas'],['mine','Minhas pendências'],['Cerimonial','Cerimonial'],['DCS','DCS']].map(([key,label])=>'<button type="button" class="btn'+(operationalScope===key?' pri':'')+'" data-operational-scope="'+key+'" aria-pressed="'+String(operationalScope===key)+'">'+label+'</button>').join('')+'</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:12px">'+groups.map(g=>'<section class="card" style="padding:12px;min-width:0"><h3 style="margin:0 0 8px">'+esc(g.label)+' · '+g.items.length+'</h3>'+g.items.slice(0,3).map(x=>'<div style="margin:8px 0;overflow-wrap:anywhere">'+(x.id?'<button type="button" class="btn" data-wk="'+esc(x.id)+'" style="white-space:normal;text-align:left">'+esc(x.title)+'</button>':'<strong>'+esc(x.title)+'</strong>')+'<small class="mu" style="display:block">'+esc(x.detail)+'</small></div>').join('')+(g.items.length?'':'<p class="mu">Nenhuma pendência identificada.</p>')+'<button class="btn" type="button" data-go="'+g.route+'">Abrir área</button></section>').join('')+'</div></section>';
}
let reportFrom='',reportTo='',reportOpen=false;
function reportDate(v){
 if(!v)return '';
 const d=new Date(v);if(!Number.isFinite(d.getTime()))return '';
 return new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
}
function reportInside(date){return !!date&&(!reportFrom||date>=reportFrom)&&(!reportTo||date<=reportTo);}
function reportRows(){
 const events=(B()?.E||[]).filter(e=>reportInside(reportDate(e.d)));
 const tasks=(B()?.T||[]).filter(t=>reportFrom||reportTo?reportInside(t.dueAt||''):true);
 const rows=[];
 const add=(category,items,key,done)=>{
  const groups=new Map();
  for(const item of items){const label=key(item)||'Não informado';const g=groups.get(label)||[0,0];g[0]++;if(done(item))g[1]++;groups.set(label,g);}
  for(const [label,[total,closed]] of [...groups].sort((a,b)=>b[1][0]-a[1][0]||String(a[0]).localeCompare(String(b[0]),'pt-BR')))rows.push([category,label,total,closed]);
 };
 const complete=e=>e.st==='Concluído';
 add('Eventos por mês',events,e=>reportDate(e.d).slice(0,7),complete);
 add('Eventos por solicitante',events,e=>e.requester_name,complete);
 add('Eventos por espaço',events,e=>e.loc,complete);
 add('Eventos por situação',events,e=>e.st,complete);
 add('Tarefas por responsável',tasks,t=>t.w, t=>!!t.done||t.s==='Concluído');
 return {rows,events,tasks};
}
function reportBody(){
 if(reportFrom&&reportTo&&reportFrom>reportTo)return '<p role="alert">A data inicial deve ser anterior ou igual à final.</p>';
 const {rows,events,tasks}=reportRows();
 const done=events.filter(e=>e.st==='Concluído').length,closed=tasks.filter(t=>t.done||t.s==='Concluído').length;
 const pct=(n,d)=>d?Math.round(n/d*100)+'%':'—';
 return '<p><strong>'+events.length+'</strong> eventos · <strong>'+done+'</strong> concluídos ('+pct(done,events.length)+') · <strong>'+tasks.length+'</strong> tarefas · <strong>'+closed+'</strong> concluídas ('+pct(closed,tasks.length)+')</p>'+
 '<div style="overflow-x:auto"><table style="width:100%;text-align:left;border-collapse:collapse"><thead><tr><th>Indicador</th><th>Grupo</th><th>Total</th><th>Concluídos</th></tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td style="padding:6px;border-bottom:1px solid #d1d5db">'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+
 (!rows.length?'<p class="mu">Nenhum registro neste período.</p>':'')+'<button class="btn" type="button" data-report-export>Exportar relatório CSV</button>';
}
function reportMarkup(){
 return '<details class="card" data-report-panel style="padding:16px;margin:12px 0"'+(reportOpen?' open':'')+'><summary style="cursor:pointer;font-weight:600;font-size:18px">Relatórios gerenciais</summary><p class="mu">Eventos pela data de início e tarefas pelo prazo. Sem filtro, todas as tarefas são incluídas; com filtro, tarefas sem prazo cadastrado são excluídas. Os totais incluem cancelamentos. Dados disponíveis ao usuário conectado.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><label>Data inicial<input class="fi" type="date" data-report-from value="'+esc(reportFrom)+'"></label><label>Data final<input class="fi" type="date" data-report-to value="'+esc(reportTo)+'"></label><button class="btn" type="button" data-report-clear>Limpar período</button></div><div data-report-body aria-live="polite">'+(reportOpen?reportBody():'')+'</div></details>';
}
function refreshReport(){
 const el=document.querySelector('[data-report-body]');if(el)el.innerHTML=reportBody();
}
function exportReport(){
 if(reportFrom&&reportTo&&reportFrom>reportTo)return;
 const quote=v=>{let x=String(v??'');if(typeof v==='string'&&/^[\s]*[=+@-]|^[\t\r]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"';};
 const lines=[['Indicador','Grupo','Total','Concluídos'],...reportRows().rows].map(row=>row.map(quote).join(';')).join('\r\n');
 const url=URL.createObjectURL(new Blob(['\uFEFF',lines],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='dcs-hub-relatorio-'+(reportFrom||'inicio')+'_'+(reportTo||'fim')+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
let auditOpen=false,auditQuery='';
function auditRows(){
 return (B()?.E||[]).flatMap(ev=>Array.isArray(ev.audit)?ev.audit.map(h=>({...h,event:ev.t,eventId:ev.id})):
 (ev.hist||[]).map(description=>({description,event:ev.t,eventId:ev.id,at:null,actor:null})))
 .filter(h=>norm([h.event,h.description,h.actor].join(' ')).includes(norm(auditQuery)))
 .sort((a,b)=>(Date.parse(b.at)||0)-(Date.parse(a.at)||0));
}
function auditBody(){
 const rows=auditRows();
 return '<p class="mu">'+rows.length+' registro(s) no filtro. Exibindo até 100.</p>'+
 '<div style="overflow-x:auto"><table style="width:100%;text-align:left;border-collapse:collapse"><thead><tr><th>Data e hora</th><th>Evento</th><th>Ação</th><th>Responsável</th></tr></thead><tbody>'+
 rows.slice(0,100).map(h=>'<tr>'+[h.at?new Date(h.at).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'}):'Não registrada',h.event,h.description,h.actor||'Não identificado'].map(v=>'<td style="padding:8px;border-bottom:1px solid #d1d5db">'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+
 (!rows.length?'<p class="mu">Nenhum registro disponível neste filtro.</p>':'');
}
function auditMarkup(){
 return '<details class="card" data-audit-panel style="padding:16px;margin:12px 0"'+(auditOpen?' open':'')+'><summary style="cursor:pointer;font-weight:600;font-size:18px">Histórico de atividades</summary>'+
 '<p class="mu">'+(live()?'Histórico operacional disponível ao usuário: até os 500 registros mais recentes consultados pelo HUB. Não é uma auditoria completa de todas as operações.':'Demonstração: registros fictícios sem autoria ou horário verificável.')+'</p>'+
 '<label>Buscar evento, ação ou responsável<input class="fi" type="search" data-audit-search value="'+esc(auditQuery)+'"></label><div data-audit-body aria-live="polite">'+(auditOpen?auditBody():'')+'</div></details>';
}
function refreshAudit(){const el=document.querySelector('[data-audit-body]');if(el)el.innerHTML=auditBody();}
function renderPulse(selector){
 const host=document.querySelector(selector);if(!host)return;
 if(!initialized)queueMicrotask(()=>ensure());
 const cnt=summarize(B()?.E||[]),ready=manual()?.hasLoaded?.()||!live();
 host.innerHTML='<details class="card p" data-detail-key="dash-operational"'+(host.querySelector('[data-detail-key="dash-operational"]')?.open?' open':'')+'><summary>Gestão e pendências da equipe</summary>'+operationalMarkup()+'<section class="agenda-pulse"><div><span class="hub-kicker">Agenda da equipe · Controle manual</span>'+
 '<h2>'+(!ready?'Consultando pendências…':cnt.attention+' ponto(s) de atenção')+'</h2>'+
 '<p>Eventos sem registro, alterações e cancelamentos que exigem conferência no Outlook.</p></div>'+
 '<div class="agenda-pulse-summary"><span><strong>'+cnt.unrecorded+'</strong> sem registro</span>'+
 '<span><strong>'+cnt.outdated+'</strong> alterados</span>'+
 '<span><strong>'+cnt.cancelled+'</strong> cancelados</span></div>'+
 '<button class="btn pri" type="button" data-go="controle-agenda">Abrir controle da agenda</button></section>'+reportMarkup()+auditMarkup()+'</details>';

}
async function ensure(){
 if(initialized||busy||!manual())return;
 initialized=true;busy=true;error='';
 try{await manual().refresh();}
 catch(e){error=e.message||'Consulta indisponível';}
 finally{
  busy=false;
  if(B()?.S?.route==='controle-agenda')render();
  else if(B()?.S?.route==='dashboard')renderPulse('#agenda-pulse');
 }
}
function render(){
 const b=B(),v=document.querySelector('#view');if(!v||b?.S?.route!=='controle-agenda')return;
 if(!initialized)queueMicrotask(()=>ensure());
 const data=(b.E||[]).filter(e=>classify(e)&&withinPeriod(e)&&searchHit(e)),c=summarize(data);
 const done=manual()?.hasLoaded?.()||!live();
 const paint=()=>{v.innerHTML='<div class="agenda-control-page">'+
 '<header class="agenda-control-hero"><div><span class="hub-kicker">DCS / Cerimonial · Acompanhamento operacional</span>'+
 '<h1>Controle da agenda</h1><p>Veja o que ainda precisa de providências antes de apresentar ou conferir os compromissos da equipe.</p></div>'+
 '<div class="agenda-control-hero-actions"><button class="btn" type="button" data-control-refresh'+(busy?' disabled':'')+'>Atualizar registros</button>'+
 '<button class="btn pri" type="button" data-go="agenda">Ver agenda geral</button></div></header>'+
 '<div class="agenda-control-disclaimer">Este painel acompanha <b>declarações manuais feitas no HUB</b>. Não consulta o Outlook, não cria reuniões no Teams e não comprova sincronização.</div>'+
 (error?'<div class="hub-note" role="status">Não foi possível consultar os registros compartilhados: '+esc(error)+'</div>':'')+
 (!done?'<p class="mu">Carregando situação dos eventos…</p>':'')+
 '<div class="agenda-control-stats">'+tile('attention',c.attention)+tile('unrecorded',c.unrecorded)+tile('outdated',c.outdated)+tile('cancelled',c.cancelled)+tile('recorded',c.recorded)+'</div>'+
 '<div class="agenda-control-toolbar"><div><h2>Fila de acompanhamento</h2><p id="agenda-control-current" class="mu">Consulte os filtros abaixo</p></div>'+
 '<label class="agenda-control-search"><span>Buscar evento</span><input class="fi" data-control-search type="search" placeholder="Título, equipe ou local…" value="'+esc(query)+'"></label></div>'+
 '<div class="agenda-control-filters">'+filterDefs.map(([code,label])=>
 '<button type="button" class="agenda-control-chip'+(filter===code?' selected':'')+'" data-control-filter="'+code+'" aria-pressed="'+String(filter===code)+'">'+esc(label)+'</button>').join('')+'</div>'+
 '<div class="agenda-control-period"><span class="mu">Período:</span>'+
 '<button type="button" data-control-period="all" class="'+(period==='all'?'selected':'')+'">Todos</button>'+
 '<button type="button" data-control-period="next" class="'+(period==='next'?'selected':'')+'">Próximos 30 dias</button></div>'+
 '<div id="agenda-control-list" class="agenda-control-list" aria-live="polite"></div>'+
 '<div class="agenda-control-footer"><strong>Como resolver uma pendência?</strong> Abra o evento → Outlook / Teams → baixe o arquivo .ics quando permitido, atualize o Outlook manualmente e registre a confirmação após conferir.</div></div>';
 drawRows();};
 const stability=window.DCS_VIEW_STABILITY;
 if(stability)stability.render(v,stability.key(b.S),paint);
 else{const scroll=v.scrollTop;paint();v.scrollTop=scroll;}
}
document.addEventListener('click',e=>{
 if(e.target.closest?.('[data-report-export]')){exportReport();return;}
 if(e.target.closest?.('[data-report-clear]')){
  reportFrom='';reportTo='';
  for(const el of document.querySelectorAll('[data-report-from],[data-report-to]'))el.value='';
  refreshReport();return;
 }
 const doc=e.target.closest?.('[data-document-event]');
 if(doc){
  B().S.ev=doc.dataset.documentEvent;B().S.tb='materiais';
  if(B().S.route==='eventos')B().rr();else window.location.hash='eventos';
  return;
 }
 const scope=e.target.closest?.('[data-operational-scope]');
 if(scope&&['all','mine','Cerimonial','DCS'].includes(scope.dataset.operationalScope)){
  operationalScope=scope.dataset.operationalScope;
  renderPulse('#agenda-pulse');
  document.querySelector('[data-operational-scope="'+operationalScope+'"]')?.focus({preventScroll:true});
  return;
 }
 const f=e.target.closest?.('[data-control-filter]');
 if(f){filter=f.dataset.controlFilter;drawRows();return;}
 const p=e.target.closest?.('[data-control-period]');
 if(p){period=p.dataset.controlPeriod;render();return;}
 const op=e.target.closest?.('[data-control-open]');
 if(op){
  B().S.ev=op.dataset.controlOpen;
  B().S.tb='cal';
  if(B().S.route==='eventos')B().rr();
  else window.location.hash='eventos';
  return;
 }
 const reload=e.target.closest?.('[data-control-refresh]');
 if(reload){
  if(busy)return;
  busy=true;reload.disabled=true;
  Promise.resolve().then(async()=>{
   if(live())await window.DCS_BACKEND.reload();
   await manual().refresh();error='';
  }).catch(err=>{error=err.message||'Consulta indisponível';B()?.toast?.('Não foi possível atualizar: '+error);})
  .finally(()=>{busy=false;if(B()?.S?.route==='controle-agenda')render();});
 }
});
document.addEventListener('toggle',e=>{
 if(e.target.matches?.('[data-audit-panel]')){auditOpen=e.target.open;if(auditOpen)refreshAudit();}
 if(e.target.matches?.('[data-report-panel]')){reportOpen=e.target.open;if(reportOpen)refreshReport();}
},true);
document.addEventListener('change',e=>{
 if(e.target.matches?.('[data-report-from]')){reportFrom=e.target.value;refreshReport();}
 if(e.target.matches?.('[data-report-to]')){reportTo=e.target.value;refreshReport();}
});
document.addEventListener('input',e=>{
 if(e.target.matches?.('[data-audit-search]')){auditQuery=e.target.value;refreshAudit();}
 if(e.target.matches?.('[data-control-search]')){
  query=e.target.value;
  drawRows();
 }
});
window.DCS_AGENDA_CONTROL=Object.freeze({classify,summarize,rows,render,renderPulse});
if(B()?.S?.in&&B()?.S?.route==='controle-agenda')queueMicrotask(()=>render());
if(B()?.S?.in&&B()?.S?.route==='dashboard')queueMicrotask(()=>renderPulse('#agenda-pulse'));
})();