/* DCS HUB v0.12 — Visão rápida de evento, somente leitura.
 * Inspirada no Resumo de Reunião e nos modelos de Roteiro/Nominatas/Prismas ALESP.
 * Nunca supõe presença confirmada, sala reservada ou documento produzido.
 */
(function(){
'use strict';
const B=()=>window.DCS_BRIDGE;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const friendly={confirmed:'Confirmado',to_confirm:'A confirmar',pending:'Não informado',not_applicable:'Não se aplica'};
const priorities={
 sessao_solene:['mesa','publico','hino','honrarias','receptivo','apresentacoes','disposicao_mesa','buffet','cerimonial_mestre','acessibilidade'],
 audiencia_publica:['mesa','grupos','falas','inscricoes','horario_inscricao','publico','apresentacoes'],
 cursos_palestras:['palestrantes','mesa','curriculos','falas','publico','apresentacoes'],
 recepcao_autoridades:['visitantes','origem','idioma','protocolo','recepcao','percurso'],
 velorio:['familia','funeraria','publico','autoridades','imprensa','isolamento'],
 reuniao:['pauta','participantes','recursos'],
 exposicao:['objetivo','montagem','responsavel'],
 visita_guiada:['grupo','roteiro','acessibilidade'],
 comunicacao_visual:['material','referencias','aprovacao']
};
const templates=[
 ['Roteiro','Gerar, revisar com o Cerimonial e exportar o Word editável','materiais'],
 ['Resumo da reunião','Consolidar decisões e pendências em Word revisado','materiais'],
 ['Nominatas','Preparar saudações e identificações em Word revisado','materiais'],
 ['Prismas','Gerar PowerPoint editável com dois lados para dobrar','materiais']
];
const byStatus=(a,k)=>a.find(x=>x.question_key===k);
const asStatus=s=>friendly[s]||'Não informado';
const validMeeting=m=>m&&m.status!=='cancelada';
const compact=s=>String(s||'').trim().replace(/\s+/g,' ');
const fmt=(d,opts)=>{try{return new Date(d).toLocaleString('pt-BR',opts||{dateStyle:'short',timeStyle:'short'});}catch(_){return 'A confirmar';}};
const section=(title,body,actions='')=>'<section class="sum-section"><div class="sum-section-head"><h3>'+esc(title)+'</h3>'+actions+'</div>'+body+'</section>';
const button=(tab,label,variation='')=>'<button class="btn '+variation+'" data-sum-tab="'+tab+'" type="button">'+esc(label)+'</button>';
function getState(ev){
 const mod=window.DCS_GABINETE;
 let data=mod?.getData?.(ev.id);
 if(!data&&mod?.ensure)mod.ensure(ev.id).catch(e=>console.warn('[DCS HUB] Resumo:',e));
 return data||null;
}
function details(ev){
 const state=getState(ev);
 if(!state)return {loading:true,answers:[],people:[]};
 if(state.error)return {error:state.error,answers:[],people:[]};
 const answers=state.answers||[],people=(state.participants||[]).filter(p=>p.active!==false);
 const questions=window.DCS_GABINETE?.questions(ev.kind)||[];
 const keyOrder=priorities[ev.kind]||questions.map(x=>x.key);
 const relevant=keyOrder.map(k=>questions.find(q=>q.key===k)).filter(Boolean);
 const done=questions.filter(q=>['confirmed','not_applicable'].includes(byStatus(answers,q.key)?.status)).length;
 const confirmed=questions.filter(q=>byStatus(answers,q.key)?.status==='confirmed').length;
 const unresolved=questions.filter(q=>!['confirmed','not_applicable'].includes(byStatus(answers,q.key)?.status)).length;
 const open=relevant.filter(q=>!['confirmed','not_applicable'].includes(byStatus(answers,q.key)?.status));
 const decided=relevant.filter(q=>byStatus(answers,q.key)?.status==='confirmed'&&compact(byStatus(answers,q.key)?.answer));
 const alltasks=(B()?.T||[]).filter(t=>t.eid===ev.id&&t.s!=='Cancelado');
 const pendingTasks=alltasks.filter(t=>!t.done&&t.s!=='Concluído');
 const overdue=pendingTasks.filter(t=>window.DCS_TASKS?.isOverdue(t));
 const meeting=(window.DCS_MEETINGS?.eventMeetings?.(ev.id)||[]).find(validMeeting);
 const checks=(ev.chk||[]).filter(x=>x.applicable!==false);
 const checksDone=checks.filter(x=>x.d).length;
 return {answers,people,questions,relevant,done,confirmed,unresolved,open,decided,alltasks,pendingTasks,overdue,meeting,checks,checksDone};
}
function header(ev,s){
 const type=window.DCS_CHECKLISTS?.find?.(ev.kind)?.[1]||'Atividade institucional';
 const date=fmt(ev.d,{dateStyle:'full',timeStyle:'short',timeZone:'America/Sao_Paulo'});
 const progress=s.checks.length?Math.round(100*s.checksDone/s.checks.length):null;
 const result='<div class="sum-metric"><b>'+s.confirmed+'</b><small>Definições confirmadas</small></div>'+
 '<div class="sum-metric'+(s.unresolved?' sum-metric-alert':'')+'"><b>'+s.unresolved+'</b><small>Informações a definir</small></div>'+
 '<div class="sum-metric"><b>'+s.people.filter(p=>p.invitation_status==='confirmed').length+'</b><small>Presenças confirmadas</small></div>'+
 '<div class="sum-metric"><b>'+s.checksDone+'/'+s.checks.length+'</b><small>Etapas concluídas</small></div>';
 return '<div class="sum-header">'+
 '<div class="sum-head-top"><div><span class="hub-kicker">Resumo operacional · '+esc(type)+'</span><h2>O essencial para a equipe</h2>'+
 '<p>Definições e pendências registradas</p></div>'+
 '<div class="hub-actions"><button class="btn" data-sum-refresh="'+esc(ev.id)+'">Atualizar</button>'+
 '<button class="btn" data-sum-copy="'+esc(ev.id)+'">Copiar resumo</button></div></div>'+
 '<div class="sum-facts">'+
 '<div><small>Situação do evento</small><strong>'+esc(ev.st||'Não informado')+'</strong></div>'+
 '<div><small>Solicitante</small><strong>'+esc(ev.requester_name||'Não informado')+'</strong></div>'+
 '<div><small>Data e hora</small><strong>'+esc(date)+'</strong></div>'+
 '<div><small>Local informado</small><strong>'+esc(ev.loc||'A definir')+'</strong><small>Cadastro não equivale à reserva</small></div>'+
 '<div><small>Responsável / equipe</small><strong>'+esc((ev.who||[]).join(', ')||'A definir')+'</strong><small>'+esc(ev.team||'Equipe não informada')+'</small></div>'+
 '<div><small>Término previsto</small><strong>'+esc(ev.de?fmt(ev.de,{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'}):'A definir')+'</strong></div>'+
 '</div><div class="sum-metrics">'+result+'</div><div style="margin-top:14px"><strong>Preparação do checklist: '+(progress===null?'Sem itens aplicáveis':progress+'%')+'</strong>'+(progress===null?'':'<progress style="width:100%;height:12px;display:block;margin-top:6px" max="100" value="'+progress+'" aria-label="Preparação do checklist"></progress>')+'<p class="mu">O percentual mede apenas a execução do checklist, não a prontidão integral do evento.</p></div><div class="hub-actions">'+button('gabinete','Ficha do gabinete')+button('participantes','Pessoas e mesa')+button('chk','Checklist')+button('materiais','Documentos')+'</div></div>';
}
/* DCS HUB 0.23 — próximos passos da equipe: informativo e somente leitura. */
function nextActions(ev,s){
 const ended=['Concluído','Cancelado'].includes(ev.st);
 const manager=['Pendente','Aguardando aprovação'].includes(ev.st);
 const pendingAnswers=s.unresolved;
 const pendingGuests=s.people.filter(p=>p.invitation_status!=='confirmed'&&p.invitation_status!=='declined').length;
 const pendingTasks=s.pendingTasks.length;
 const pendingSteps=s.checks.length-s.checksDone;
 const noQuestions=s.questions.length===0;
 const lead=ended?'Evento encerrado: consultar histórico e preparar o relatório final':
  manager?'Solicitar a decisão do gestor para confirmar o evento':
  pendingAnswers?'Conferir as respostas que faltam na Ficha do Gabinete':
  pendingGuests?'Conferir as presenças ainda não confirmadas':
  pendingTasks||pendingSteps?'Resolver as providências internas pendentes':
  'Conferir as condições reais do evento antes da execução';
 const cards=[
  {id:'externas',name:'Aguardando confirmação',count:pendingAnswers+pendingGuests,
   detail:noQuestions?'Modelo de perguntas não disponível':
    pendingAnswers+' resposta(s) do gabinete · '+pendingGuests+' presença(s) a confirmar',
   tab:pendingAnswers||noQuestions?'gabinete':'participantes',
   action:pendingAnswers||noQuestions?'Abrir ficha do gabinete':'Conferir participantes',
   empty:'Nenhuma pendência encontrada nas respostas e pessoas cadastradas'},
  {id:'internas',name:'Ação da equipe',count:pendingTasks+pendingSteps,
   detail:pendingTasks+' tarefa(s) pendente(s) · '+pendingSteps+' etapa(s) abertas',
   tab:pendingTasks?'tar':'chk',action:pendingTasks?'Ver tarefas':'Abrir checklist',
   empty:'Sem tarefas ou etapas abertas nos dados consultados'},
  {id:'gestao',name:'Decisão da gestão',count:manager?1:0,
   detail:manager?'Evento aguardando confirmação da gestão':'Status no HUB: '+String(ev.st||'não informado'),
   action:'Ver situação do evento',event:true,
   empty:'Nenhuma aprovação pendente identificada pelo status do HUB'}
 ];
 const renderCard=c=>'<article class="sum-next-card" data-pilot-group="'+esc(c.id)+'">'+
   '<div class="sum-next-card-head"><h4>'+esc(c.name)+'</h4><span class="'+
   (c.count?'sum-next-pending':'sum-next-ok')+'">'+(c.count?c.count+' item(ns)':'Sem itens identificados')+'</span></div>'+
   '<p>'+esc(c.detail)+'</p>'+(c.count?'':'<small>'+esc(c.empty)+'</small>')+
   (c.event?'<button class="btn" type="button" data-sum-event="'+esc(ev.id)+'">'+esc(c.action)+'</button>':
    button(c.tab,c.action))+'</article>';
 return '<section class="sum-next" aria-labelledby="sum-next-heading">'+
  '<div class="sum-next-top"><div><span class="hub-kicker">Orientação operacional</span>'+
  '<h3 id="sum-next-heading">O que fazer agora?</h3><p class="sum-next-lead">'+esc(lead)+'</p></div>'+
  '<span class="sum-next-status">'+esc(ev.st||'Sem status')+'</span></div>'+
  (ended?'<p class="sum-next-note">Evento encerrado: as ações abaixo são somente para consulta.</p>':'')+
  '<div class="sum-next-grid">'+cards.map(renderCard).join('')+'</div>'+
  '<p class="sum-next-note">Sem pendências identificadas não equivale a evento pronto, reserva do espaço ou confirmação externa.</p></section>';
}
function resolvedCard(q,a){
 return '<article class="sum-answer"><span class="sum-done-marker">✓</span><div><b>'+esc(q.title)+'</b><p>'+esc(a.answer)+'</p>'+
 '<small>Confirmado '+(a.updated_at?'· '+esc(fmt(a.updated_at)):'')+'</small></div></article>';
}
function answersSection(ev,s){
 let entries=s.decided.slice(0,6).map(q=>resolvedCard(q,byStatus(s.answers,q.key)));
 if(!entries.length)entries=['<div class="sum-empty">Ainda não há respostas confirmadas pelo gabinete. As definições serão exibidas aqui assim que forem registradas.</div>'];
 const legacy=ev.briefing?.audience?'<p class="sum-subtle">Estimativa informada na criação: '+esc(ev.briefing.audience)+' pessoas (ainda não validada na ficha).</p>':'';
 return section('O que já está definido','<div class="sum-confirmed-list">'+entries.join('')+'</div>'+legacy,
 button('gabinete','Ver todas as respostas'));
}
function pendingSection(s){
 const all=s.open.slice(0,6);
 const body='<div class="sum-pending-list">'+(all.length?all.map(q=>{
  const a=byStatus(s.answers,q.key);
  const status=a?.status==='to_confirm'?'A confirmar':'Sem resposta';
  return '<div class="sum-pending-item"><span class="sum-pending-dot"></span><div><b>'+esc(q.title)+'</b>'+
   '<small>'+esc(status)+(a?.answer?' · '+esc(compact(a.answer).slice(0,125)):'')+'</small></div></div>';
 }).join(''):'<div class="sum-empty">As informações prioritárias estão confirmadas ou não se aplicam.</div>')+'</div>'+
 (s.open.length>all.length?'<p class="sum-subtle">Mais '+(s.open.length-all.length)+' perguntas prioritárias aguardam definição.</p>':'')+
 '<p class="sum-subtle">Total da ficha: '+s.unresolved+' perguntas sem confirmação definitiva.</p>';
 return section('O que falta esclarecer com o gabinete',body,button('gabinete','Resolver pendências','pri'));
}
function peopleSection(s){
 const people=s.people.filter(p=>p.participation==='mesa'||p.participation==='homenageado'||p.participation==='palestrante').slice(0,5);
 const show=people.length?people.map(p=>'<div class="sum-person"><div><b>'+esc(p.full_name)+'</b><small>'+esc([p.role_title,p.organization].filter(Boolean).join(' · ')||'Cargo a confirmar')+'</small></div>'+
 '<span class="gab-status gab-status-'+esc(p.invitation_status)+'">'+esc(({confirmed:'Confirmado',invited:'Convidado',to_confirm:'A confirmar',declined:'Não comparecerá'})[p.invitation_status]||'A confirmar')+'</span></div>').join(''):
 '<div class="sum-empty">A composição da mesa e os participantes principais ainda não foram registrados.</div>';
 const confirmed=s.people.filter(p=>p.invitation_status==='confirmed').length;
 return section('Mesa, homenageados e participantes','<div class="sum-person-list">'+show+'</div>'+
 '<p class="sum-subtle">'+s.people.length+' pessoas cadastradas · '+confirmed+' confirmadas</p>',button('participantes','Ver pessoas e mesa'));
}
function meetingSection(s){
 const m=s.meeting;
 const body=m?'<div class="sum-meeting"><b>'+esc(m.title)+'</b><small>'+esc(fmt(m.starts_at))+' · '+esc(({agendada:'Agendada',realizada:'Realizada',cancelada:'Cancelada'})[m.status]||m.status)+'</small>'+
 '<h4>O que foi decidido</h4><p>'+esc(compact(m.decisions||'Ainda não foram registradas decisões.'))+'</p>'+
 '<h4>Assuntos tratados</h4><p>'+esc(compact(m.agenda||'Pauta ainda não informada.'))+'</p></div>':
 '<div class="sum-empty">Ainda não há reunião preparatória registrada neste evento. Quando houver pauta, ata e decisões, aparecerão resumidas aqui.</div>';
 return section('Reunião preparatória mais recente',body,button('preps','Abrir reuniões'));
}
function tasksSection(s){
 const list=[...s.overdue,...s.pendingTasks.filter(x=>!s.overdue.includes(x))].slice(0,5);
 const body='<div class="sum-tasks">'+(list.length?list.map(t=>
 '<div class="sum-task"><span class="'+(s.overdue.includes(t)?'sum-task-late':'sum-task-status')+'">'+(s.overdue.includes(t)?'Atrasada':esc(t.s||'Pendente'))+'</span>'+
 '<div><b>'+esc(t.t)+'</b><small>'+esc(t.w||'Sem responsável')+' · '+esc(t.due||'Sem prazo')+'</small></div></div>').join(''):
 '<div class="sum-empty">Nenhuma tarefa pendente foi encontrada. Tarefas do modelo são distribuídas após a confirmação do evento.</div>')+'</div>';
 return section('Providências da equipe',body+
 '<p class="sum-subtle">'+s.pendingTasks.length+' tarefas pendentes · '+s.overdue.length+' atrasadas · '+s.checksDone+'/'+s.checks.length+' etapas concluídas.</p>',
 button('chk','Checklist de execução'));
}
function materialsSection(ev){
 const mod=window.DCS_MATERIALS;
 const records=materialCache.get(ev);
 const labels=['roteiro','resumo_reuniao','nominata','prismas'];
 const body='<div class="sum-material-list">'+templates.map(([name,desc,tab],i)=>
 '<div class="sum-material"><div><strong>'+esc(name)+'</strong><small>'+esc(desc)+'</small><small>'+esc(records?.error?'Consulta indisponível':Array.isArray(records)?mod.status(records.find(r=>r.kind===labels[i])||null,ev).text:'Status ainda não consultado')+'</small></div>'+button(tab,'Abrir materiais')+'</div>').join('')+'</div>'+
 '<p class="sum-subtle">Os arquivos-modelo fornecidos são referências, não cópias publicadas no HUB. Roteiro, Resumo, Nominata e Prismas podem ser preparados na aba Materiais. A ordem da mesa deve ser definida e revisada pelo Cerimonial.</p>';
 return section('Materiais de trabalho',body,'<button class="btn" type="button" data-sum-materials="'+esc(ev.id)+'">Consultar situação</button>');
}
const materialCache=new WeakMap();
const closingDrafts=new WeakMap();
function closingData(ev){
 let d=closingDrafts.get(ev);if(!d){d={audience:'',occurrences:'',followup:'',evaluation:'',author:''};closingDrafts.set(ev,d);}return d;
}
function registeredArrivals(s){
 return s.people.filter(p=>{const line=String(p.notes||'').split('\n').filter(x=>x.startsWith('[Chegada manual] ')).at(-1);return !!line&&line.includes(' · Registrada · ');});
}
function closingSection(ev,s){
 const d=closingData(ev),present=registeredArrivals(s);
 const field=(key,label)=>'<label style="display:block;margin:10px 0">'+label+'<textarea class="fi" rows="3" maxlength="2000" data-closing-field="'+key+'">'+esc(d[key])+'</textarea></label>';
 return '<details class="sum-section" style="margin-top:16px"><summary style="cursor:pointer;font-weight:600;padding:16px">Encerramento e relatório pós-evento</summary><div style="padding:16px"><p class="mu">Minuta local e temporária. Copie ou baixe o relatório antes de sair; não altera o status do evento nem grava no banco.</p><p><b>'+present.length+'</b> chegadas registradas · <b>'+s.pendingTasks.length+'</b> tarefas pendentes · <b>'+(s.checks.length-s.checksDone)+'</b> etapas abertas</p>'+
 '<label>Público efetivo (deixe em branco se desconhecido)<input class="fi" type="number" min="0" max="1000000" step="1" data-closing-field="audience" value="'+esc(d.audience)+'"></label>'+
 field('occurrences','Ocorrências durante o evento')+field('followup','Providências e encaminhamentos')+field('evaluation','Avaliação e melhorias')+
 '<label>Responsável pela minuta<input class="fi" maxlength="160" data-closing-field="author" value="'+esc(d.author)+'"></label>'+
 '<div class="hub-actions" style="margin-top:14px;flex-wrap:wrap"><button class="btn" type="button" data-closing-copy="'+esc(ev.id)+'">Copiar relatório</button><button class="btn pri" type="button" data-closing-download="'+esc(ev.id)+'">Baixar relatório TXT</button></div><p class="mu">Confirmações de convite não equivalem à presença efetiva. Revise as chegadas e os dados antes de arquivar.</p></div></details>';
}
function closingText(ev,s){
 const d=closingData(ev),present=registeredArrivals(s),n=d.audience;
 if(n!==''&&(!Number.isInteger(Number(n))||Number(n)<0||Number(n)>1000000))throw Error('Informe um público efetivo válido');
 return ['RELATÓRIO PÓS-EVENTO — MINUTA','Evento: '+ev.t,'Status no HUB: '+ev.st,'Solicitante: '+(ev.requester_name||'Não informado'),'Data e hora: '+fmt(ev.d,{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'}),'Local: '+(ev.loc||'Não informado'),'Público estimado: '+(ev.briefing?.audience||'Não informado'),'Público efetivo: '+(n===''?'Não informado':n),'Responsável declarado: '+(d.author||'Não informado'),'','CHEGADAS REGISTRADAS ('+present.length+')',...present.map(p=>'- '+p.full_name+' · '+(p.role_title||'Cargo não informado')+(p.represented_for?' · Representa: '+p.represented_for:'')),'','CHECKLIST: '+s.checksDone+'/'+s.checks.length+' concluídas',...s.checks.filter(c=>!c.d).map(c=>'- '+c.x),'','TAREFAS PENDENTES',...s.pendingTasks.map(t=>'- '+t.t+' · '+(t.w||'Sem responsável')+' · '+(t.due||'Sem prazo')),'','OCORRÊNCIAS',d.occurrences||'Não informado','','ENCAMINHAMENTOS',d.followup||'Não informado','','AVALIAÇÃO',d.evaluation||'Não informado','','Minuta gerada pelo HUB. Chegadas declaradas não constituem lista oficial de presença.'].join('\n');
}
document.addEventListener('input',e=>{
 const key=e.target.dataset?.closingField;if(!['audience','occurrences','followup','evaluation','author'].includes(key))return;
 const ev=B()?.E?.find(x=>x.id===B()?.S?.ev);if(ev)closingData(ev)[key]=e.target.value;
});
function preparationStages(ev,s){
 const cancelled=ev.st==='Cancelado',closed=ev.st==='Concluído';
 const stages=[
 ['Solicitação','geral',ev.requester_name?'done':'pending',ev.requester_name?'Solicitante informado':'A identificar'],
 ['Data e espaço','cal',ev.d&&ev.loc?'done':'pending',ev.d&&ev.loc?'Dados informados':'A definir'],
 ['Confirmação','pendencias',['Confirmado','Em andamento','Concluído'].includes(ev.st)?'done':'pending',ev.st||'A definir'],
 ['Gabinete','gabinete',s.questions.length&&s.done===s.questions.length?'done':'pending',s.done+'/'+s.questions.length+' definições'],
 ['Participantes','participantes',s.people.length?'progress':'pending',s.people.length+' cadastrados'],
 ['Execução','chk',s.checks.length&&s.checksDone===s.checks.length?'done':s.checksDone?'progress':'pending',s.checksDone+'/'+s.checks.length+' etapas'],
 ['Materiais','materiais','review','Conferir documentos'],
 ['Encerramento','his',closed?'done':'pending',closed?'Concluído':'A acompanhar']
 ];
 return stages.map(([label,tab,state,detail])=>({label,tab,state:cancelled?'cancelled':state,detail:cancelled?'Evento cancelado':detail}));
}
function preparationTimeline(ev,s){
 const labels={done:'Registrado',pending:'Pendente',progress:'Em preparação',review:'Conferir',cancelled:'Cancelado'};
 return '<section class="prep-timeline"><div class="sum-section-head"><h3>Linha do tempo de preparação</h3><small>Indicadores dos registros</small></div><div class="prep-stages">'+preparationStages(ev,s).map(x=>'<button type="button" class="prep-stage" data-state="'+x.state+'" data-sum-tab="'+x.tab+'"><span class="prep-dot" aria-hidden="true">'+(x.state==='done'?'✓':x.state==='cancelled'?'×':x.state==='progress'?'◐':'○')+'</span><strong>'+esc(x.label)+'</strong><small>'+esc(x.detail)+'</small><small class="prep-state">'+labels[x.state]+'</small></button>').join('')+'</div><p class="mu">Dados cadastrados não equivalem à reserva ou à prontidão integral do evento.</p></section>';
}
function render(ev){
 const s=details(ev);
 if(s.loading)return '<section class="sum-loading">Preparando visão rápida com as respostas compartilhadas…</section>';
 if(s.error)return '<section class="sum-loading">Não foi possível consultar a ficha: '+esc(s.error)+
 ' <button class="btn" data-sum-refresh="'+esc(ev.id)+'">Tentar novamente</button></section>';
 return '<div class="sum-shell">'+(window.DCS_BACKEND?.enabled?'':'<div class="sum-demo-note">Prévia demonstrativa · informações fictícias</div>')+
 header(ev,s)+'<details class="prep-detail"><summary>Detalhes da preparação</summary>'+preparationTimeline(ev,s)+'</details>'+nextActions(ev,s)+'<div class="sum-grid"><div class="sum-main">'+pendingSection(s)+answersSection(ev,s)+meetingSection(s)+'</div>'+
 '<div class="sum-aside">'+tasksSection(s)+peopleSection(s)+materialsSection(ev)+'</div></div>'+closingSection(ev,s)+'</div>';
}
function summaryText(ev){
 const s=details(ev);
 const lines=[
 'RESUMO OPERACIONAL — '+ev.t,
 'Status: '+ev.st,
 'Solicitante: '+(ev.requester_name||'A definir'),
 'Data: '+fmt(ev.d),
 'Local: '+(ev.loc||'A definir')+' (não equivale à reserva)',
 '',
 'INFORMAÇÕES CONFIRMADAS'
 ];
 if(s.loading||s.error)return lines.join('\n')+'\nFicha ainda não carregada.';
 lines.push(...(s.decided.length?s.decided.map(q=>'- '+q.title+': '+byStatus(s.answers,q.key).answer):['- Nenhuma informação confirmada']));
 lines.push('','PENDÊNCIAS COM O GABINETE');
 lines.push(...(s.open.length?s.open.map(q=>'- '+q.title):['- Nenhuma pendência prioritária']));
 lines.push('','PESSOAS E MESA');
 lines.push(...(s.people.length?s.people.map(p=>'- '+p.full_name+' · '+(p.role_title||'Cargo a confirmar')+' · '+p.participation+' · '+p.invitation_status):['- Ainda não cadastradas']));
 lines.push('','PROVIDÊNCIAS');
 lines.push(...(s.pendingTasks.length?s.pendingTasks.map(t=>'- '+t.t+' · '+t.w+' · '+t.due):['- Nenhuma tarefa pendente']));
 if(s.meeting)lines.push('','ÚLTIMA REUNIÃO: '+s.meeting.title,'Decisões: '+(s.meeting.decisions||'A registrar'));
 lines.push('','DCS HUB — resumo consultivo. Informações sujeitas a confirmação.');
 return lines.join('\n');
}
document.addEventListener('click',e=>{
 const exportButton=e.target.closest('[data-closing-copy],[data-closing-download]');
 if(exportButton){
  const ev=B()?.E?.find(x=>x.id===(exportButton.dataset.closingCopy||exportButton.dataset.closingDownload));if(!ev)return;
  try{const state=details(ev);if(state.loading||state.error)throw Error('Atualize a ficha antes de gerar o relatório');const report=closingText(ev,state);
   if(exportButton.hasAttribute('data-closing-copy')){if(!navigator.clipboard?.writeText)throw Error('Cópia indisponível; utilize o download');navigator.clipboard.writeText(report).then(()=>B().toast('Relatório copiado')).catch(()=>B().toast('Não foi possível copiar; utilize o download'));}
   else{const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='relatorio-pos-evento.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  }catch(err){B().toast(err.message);}return;
 }
 const materials=e.target.closest('[data-sum-materials]');
 if(materials){const id=materials.dataset.sumMaterials,ev=B()?.E?.find(x=>x.id===id);if(!ev)return;materials.disabled=true;Promise.resolve().then(()=>window.DCS_MATERIALS.load(id,true)).then(rows=>materialCache.set(ev,rows)).catch(()=>materialCache.set(ev,{error:true})).finally(()=>{if(B()?.S?.route==='eventos'&&B()?.S?.ev===id&&['geral','detalhes'].includes(B()?.S?.tb))B().rr();});return;}
 const openEvent=e.target.closest('[data-sum-event]');
 if(openEvent){B()?.openEv?.(openEvent.dataset.sumEvent);return;}
 const tab=e.target.closest('[data-sum-tab]');
 if(tab){B().S.tb=tab.dataset.sumTab;B().rr();return;}
 const refresh=e.target.closest('[data-sum-refresh]');
 if(refresh){
  const id=refresh.dataset.sumRefresh;
  refresh.disabled=true;
  Promise.all([window.DCS_GABINETE?.ensure(id,true),window.DCS_BACKEND?.enabled?window.DCS_BACKEND.refreshMeetings():Promise.resolve()])
   .then(()=>{if(B()?.S?.ev===id)B().rr();B()?.toast('Resumo atualizado')})
   .catch(err=>B()?.toast('Erro ao atualizar: '+err.message))
   .finally(()=>{if(refresh.isConnected)refresh.disabled=false;});
 }
 const copy=e.target.closest('[data-sum-copy]');
 if(copy){
  const ev=B()?.E?.find(x=>x.id===copy.dataset.sumCopy);if(!ev)return;
  if(!navigator.clipboard?.writeText){B().toast('Cópia indisponível neste navegador');return;}
  navigator.clipboard.writeText(summaryText(ev)).then(()=>B().toast('Resumo copiado'))
   .catch(()=>B().toast('Não foi possível copiar. Verifique a permissão do navegador.'));
 }
});
window.DCS_EVENT_OVERVIEW={render,summaryText};
if(B()?.S?.in&&B()?.S?.route==='eventos'&&B()?.S?.ev&&['geral','detalhes'].includes(B()?.S?.tb)){
 Promise.resolve().then(()=>B()?.rr());
}
})();