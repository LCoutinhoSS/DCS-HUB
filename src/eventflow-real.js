/* DCS HUB 0.8 · Criação de eventos orientada por fluxo, com tarefas por pessoa */
(function(){
'use strict';
const $=q=>document.querySelector(q),B=()=>window.DCS_BRIDGE;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kinds=()=>window.DCS_CHECKLISTS?.TYPES||[];
const ck=()=>window.DCS_CHECKLISTS;
const live=()=>!!window.DCS_BACKEND?.enabled;
let step=0,busy=false,checklistFilter='pending',lastKind='',kindDrafts=new Map(),skippedChecklist=false;
const steps=['Dados básicos','Data e local','Tarefas (opcional)','Revisão'];
const kindTitleHints={sessao_solene:'Ex.: Sessão Solene em homenagem a…',audiencia_publica:'Ex.: Audiência Pública sobre…',reuniao:'Ex.: Reunião de alinhamento…',exposicao:'Ex.: Exposição…',visita_guiada:'Ex.: Visita guiada de…',recepcao_autoridades:'Ex.: Recepção de…',cursos_palestras:'Ex.: Palestra sobre…',comunicacao_visual:'Ex.: Produção de…',velorio:'Ex.: Velório de…'};
function eventFormProfile(kind){return {titleHint:kindTitleHints[kind]||'Nome da atividade',audience:!['reuniao','comunicacao_visual'].includes(kind),meeting:kind==='reuniao'};}
function reviewBackStep(skipped){return skipped?1:2;}
const pad=n=>String(n).padStart(2,'0');
function isoDate(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function meetingFields(){
 return '<section class="flow-meeting" id="flow-meeting"><div class="flow-subheading"><b>Ficha detalhada da reunião</b><small>Para que ninguém dependa de mensagens soltas</small></div>'+
 '<div class="flow-grid"><label>Modalidade<select class="fi" name="meeting_format"><option>Presencial</option><option>Híbrida</option><option>Virtual</option></select></label>'+
 '<label>Duração prevista (minutos)<input class="fi" type="number" name="duration_min" min="15" max="720" step="15" value="60"></label></div>'+
 '<label>Objetivo da reunião<textarea class="fi" name="purpose" maxlength="2000" placeholder="Que decisão ou alinhamento deve sair desta reunião?"></textarea></label>'+
 '<label>Pauta (um assunto por linha)<textarea class="fi" name="agenda_text" maxlength="5000" placeholder="1. Alinhamento de responsabilidades&#10;2. Prazos&#10;3. Próximos passos"></textarea></label>'+
 '<label>Participantes e áreas envolvidas<textarea class="fi" name="attendees" maxlength="2500" placeholder="Deputados, assessorias, convidados e equipes"></textarea></label>'+
 '<div class="flow-grid"><label>Quem lavrará a ata?<input class="fi" name="minutes_owner" maxlength="160" placeholder="Servidor designado"></label>'+
 '<label>Recursos e estrutura<input class="fi" name="resources" maxlength="350" placeholder="Projetor, áudio, acessibilidade…"></label></div>'+
 '<label>Decisões e encaminhamentos (preencher após a reunião)<textarea class="fi" name="decisions" maxlength="4000" placeholder="O que ficou decidido? Quem fará o quê?"></textarea></label></section>';
}
function checklistRows(kind){
 const tasks=ck().items(kind);
 const sections=[...new Set(tasks.map(t=>t.section))];
 const defaultTeam=$('#event-wizard-form')?.elements?.namedItem('team')?.value||window.DCS_TEAMS?.defaultTeam()||'DCS';
 return '<div class="flow-assign-header"><b>'+tasks.length+' itens do modelo</b><span>Abra uma etapa e atribua somente os itens necessários</span></div>'+
 sections.map((section,sectionIndex)=>{
  const sectionTasks=tasks.filter(t=>t.section===section);
  return '<details class="flow-checklist-group"'+(sectionIndex===0?' open':'')+'><summary><b>'+esc(section)+'</b><small>'+sectionTasks.length+' itens · expandir/recolher</small></summary>'+
  sectionTasks.map(item=>{
   const id=esc(item.id);
   const people=window.DCS_TEAMS?.membersOptions(defaultTeam)||'<option value="Equipe">Equipe (sem pessoa)</option>';
   const teamOptions=window.DCS_TEAMS?.groupOptions(defaultTeam)||'<option value="DCS">DCS</option><option value="Cerimonial">Cerimonial</option>';
   return '<div class="flow-checklist-item" data-flow-row="'+id+'"><label class="flow-item-title">'+
     '<input type="checkbox" name="inc_'+id+'"'+(item.optional?'':' checked')+'><span>'+esc(item.title)+
     (item.optional?'<small class="flow-optional">Condicional · selecione apenas se necessário</small>':'')+'</span></label>'+
     '<div class="flow-row-controls">'+
     '<select class="fi" name="team_'+id+'" data-flow-item-team aria-label="Equipe: '+esc(item.title)+'">'+teamOptions+'</select>'+
     '<select class="fi" name="who_'+id+'" data-flow-person aria-label="Responsável: '+esc(item.title)+'">'+people+'</select>'+
     '<input class="fi" name="due_'+id+'" type="date" aria-label="Prazo: '+esc(item.title)+'"></div></div>';
  }).join('')+'</details>';
 }).join('');
}
function kindIcon(id){
 return ({sessao_solene:'🏛',audiencia_publica:'🎙',reuniao:'◉',exposicao:'▧',visita_guiada:'↗',recepcao_autoridades:'◇',cursos_palestras:'▤',comunicacao_visual:'✦',velorio:'✿'})[id]||'▣';
}
function kindCards(types,selected){
 return '<div class="flow-kind-grid" role="group" aria-label="Escolher tipo de atividade">'+types.map(([id,label])=>'<button type="button" class="flow-kind-card" data-flow-kind-card="'+esc(id)+'" aria-pressed="'+(id===selected)+'"><span aria-hidden="true">'+kindIcon(id)+'</span><b>'+esc(label)+'</b></button>').join('')+'</div>';
}
function venueCards(){
 const items=(window.DCS_VENUES?.list()||[]).filter(v=>v.active);
 return '<div class="flow-venue-grid" role="group" aria-label="Espaços cadastrados">'+items.map(v=>'<button type="button" class="flow-venue-card" data-flow-venue-card="'+esc(v.id)+'" aria-pressed="false"><span aria-hidden="true">'+(/plen.rio/i.test(v.kind)?'🏛':/audit.rio/i.test(v.kind)?'▥':'▣')+'</span><b>'+esc(v.name)+'</b><small>'+esc(v.kind||'Espaço')+'</small></button>').join('')+'</div>';
}
function syncCards(){
 const kind=$('#flow-kind')?.value,venue=$('#venue-select')?.value;
 document.querySelectorAll('[data-flow-kind-card]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.flowKindCard===kind)));
 document.querySelectorAll('[data-flow-venue-card]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.flowVenueCard===venue)));
}
function captureKindDraft(form){
 const fields={};for(const el of form.elements)if(/^(inc|team|who|due)_/.test(el.name))fields[el.name]=el.type==='checkbox'?el.checked:el.value;
 return {team:form.elements.namedItem('team')?.value,fields};
}
function restoreKindDraft(form,draft){
 if(!draft)return;
 for(const [name,value] of Object.entries(draft.fields)){
  const el=form.elements.namedItem(name);if(!el)continue;
  if(el.type==='checkbox')el.checked=value;
  else if(name.startsWith('team_')){el.value=value;const row=el.closest('[data-flow-row]'),who=row?.querySelector('[data-flow-person]');if(who)who.innerHTML=window.DCS_TEAMS?.membersOptions(value,'Equipe')||'<option value="Equipe">Equipe</option>';}
  else if([...el.options||[]].some(x=>x.value===value)||el.type==='date')el.value=value;
 }
}
function createMarkup(date){
 const d=date instanceof Date?date:new Date(Date.now()+86400000);
 const ty=kinds(),defaultKind='sessao_solene',startHour=d.getHours()||10,startTime=pad(startHour)+':'+pad(d.getMinutes()),endDate=new Date(d);endDate.setHours(startHour+1,d.getMinutes(),0,0);
 return '<div class="bk" data-close></div><div class="card flow-sheet" role="dialog" aria-modal="true" aria-label="Criar atividade" id="flow-sheet">'+
 '<div class="flow-top"><div><span class="hub-kicker">Nova atividade · Planejamento guiado</span><h2>Nova atividade</h2></div><button class="ib" data-close type="button" aria-label="Fechar">×</button></div>'+
 '<div class="flow-progress">'+steps.map((s,i)=>'<button type="button" data-flow-step="'+i+'" class="flow-step'+(i===0?' active':'')+'"><span>'+(i+1)+'</span>'+esc(s)+'</button>').join('')+'</div>'+
 '<div class="flow-live-summary" id="flow-live-summary" aria-live="polite"></div><progress class="flow-stage-meter" id="flow-stage-meter" max="4" value="1" aria-label="Progresso da criação"></progress><form id="event-wizard-form" class="flow-form">'+
 '<section class="flow-pane" data-pane="0"><div class="flow-section-title">01 / Informações essenciais</div>'+
 '<label>Tipo de evento *<select class="fi flow-native-select" name="kind" id="flow-kind" required>'+ty.map(([id,label])=>'<option value="'+id+'">'+esc(label)+'</option>').join('')+'</select></label>'+kindCards(ty,defaultKind)+
 '<label>Título do evento *<input class="fi" name="t" maxlength="160" required placeholder="Ex.: Audiência pública sobre mobilidade no Alto Tietê"></label>'+
 (window.DCS_REQUESTERS?.picker()||'<p>Carregando solicitantes…</p>')+
 '<label>Equipe organizadora<select class="fi" name="team">'+(window.DCS_TEAMS?.groupOptions('DCS')||'<option>DCS</option>')+'</select></label>'+
 '<details class="ui-help"><summary>Informações adicionais (opcional)</summary><label>Contato de trabalho<input class="fi" name="contact" maxlength="180"></label><label>Contexto do pedido<textarea class="fi" name="description" maxlength="2000" placeholder="O que foi solicitado?"></textarea></label></details></section>'+
 '<section class="flow-pane" data-pane="1" hidden><div class="flow-section-title">02 / Agenda e preparação</div>'+
 '<div class="flow-grid"><label>Data de início<input class="fi" name="d" type="date" required value="'+isoDate(d)+'"></label>'+
 '<label>Horário de início<input class="fi" name="h" type="time" required value="'+startTime+'"></label>'+
 '<label>Data de término<input class="fi" name="e" type="date" value="'+isoDate(endDate)+'"></label>'+
 '<label>Horário de término<input class="fi" name="end_h" type="time" value="'+pad(endDate.getHours())+':'+pad(endDate.getMinutes())+'"></label></div>'+
 (window.DCS_VENUES?.selectMarkup()||'<p>Carregando espaços…</p>')+'<details class="ui-help" data-detail-key="flow-venues"><summary>Escolher espaço por cartões</summary>'+venueCards()+'</details>'+
 '<div id="flow-venue-warning" aria-live="polite"></div>'+
 '<label id="flow-audience">Público estimado (opcional)<input class="fi" name="audience" type="number" min="0" max="100000" placeholder="Ex.: 120"></label>'+ 
 meetingFields()+
 '<details class="ui-help"><summary>Observações adicionais (opcional)</summary><label>Observações operacionais<textarea class="fi" name="notes" maxlength="2000" placeholder="Acessibilidade, montagem, necessidades técnicas, providências…"></textarea></label></details></section>'+
 '<section class="flow-pane" data-pane="2" hidden><div class="flow-section-title">03 / Tarefas e responsáveis</div>'+
 '<details class="ui-help"><summary>Como configurar o checklist</summary><p>Desmarque itens não aplicáveis. Responsáveis e prazos são opcionais nesta etapa.</p></details>'+
 '<div id="flow-task-list">'+checklistRows(defaultKind)+'</div>'+
 '<div class="hub-note">No banco real, o gestor confirma o evento antes de disparar as tarefas geradas e seus avisos. Tarefas manuais criadas na área do evento são atribuídas imediatamente.</div></section>'+
 '<section class="flow-pane" data-pane="3" hidden><div class="flow-section-title">04 / Conferir antes de salvar</div><div id="flow-review"></div>'+
 '<label class="flow-review-consent"><input type="checkbox" name="ack" required> Conferi os dados. A reserva do espaço segue o procedimento institucional.</label></section>'+
 '<div class="flow-bottom"><button class="btn" type="button" data-flow-prev>Voltar</button><span class="flow-current">Etapa 1 de 4</span><button class="btn" type="button" data-flow-skip hidden>Ir direto à revisão</button><button class="btn pri" type="button" data-flow-next>Continuar</button><button class="btn pri" type="submit" data-flow-save hidden>Criar evento</button></div></form></div>';
}
function flowSummary(){
 const form=$('#event-wizard-form'),host=$('#flow-live-summary');if(!form||!host)return;
 const f=new FormData(form),kind=ck().find(String(f.get('kind'))),venue=window.DCS_VENUES?.get(f.get('venue_id'));
 const fmt=x=>/^\d{4}-\d{2}-\d{2}$/.test(String(x))?String(x).split('-').reverse().join('/'): 'A definir';
 const title=String(f.get('t')||'').trim()||'Nova atividade';
 const values=[['Tipo',kind?.[1]||'A definir'],['Quando',fmt(f.get('d'))+' · '+(f.get('h')||'—')],['Local',venue?.name||'A definir'],['Equipe',f.get('team')||'A definir']];
 host.innerHTML='<strong class="flow-summary-title">'+esc(title)+'</strong><div class="flow-summary-grid">'+values.map(([k,v])=>'<div><small>'+esc(k)+'</small><b>'+esc(v)+'</b></div>').join('')+'</div>';
}
function showStep(next){
 step=Math.max(0,Math.min(3,next));
 document.querySelectorAll('#flow-sheet [data-pane]').forEach(x=>{x.hidden=Number(x.dataset.pane)!==step;});
 document.querySelectorAll('#flow-sheet [data-flow-step]').forEach(x=>{const n=Number(x.dataset.flowStep);x.classList.toggle('active',n===step);x.classList.toggle('done',n<step);if(n===step)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current');});
 $('[data-flow-prev]').hidden=step===0;
 $('[data-flow-next]').hidden=step===3;
 $('[data-flow-save]').hidden=step!==3;
 $('[data-flow-skip]').hidden=step!==1&&step!==2;
 $('[data-flow-next]').textContent=step===1?'Configurar tarefas':step===2?'Revisar':'Continuar';
 $('.flow-current').textContent='Etapa '+(step+1)+' de 4';
 const meter=$('#flow-stage-meter');if(meter)meter.value=step+1;flowSummary();
 if(step===1)showVenueWarning();
 if(step===3)review();
 const panel=$('#flow-sheet');panel.scrollTop=0;
}
function updateKind(){
 const kind=$('#flow-kind')?.value||'sessao_solene';
 const form=$('#event-wizard-form');if(lastKind&&lastKind!==kind&&form)kindDrafts.set(lastKind,captureKindDraft(form));
 if(lastKind===kind){syncCards();return;}
 const profile=eventFormProfile(kind);
 const meeting=$('#flow-meeting');if(meeting)meeting.hidden=!profile.meeting;
 const audience=$('#flow-audience');if(audience){audience.hidden=!profile.audience;const input=audience.querySelector('input');if(input)input.disabled=!profile.audience;}
 const title=form?.elements.namedItem('t');if(title)title.placeholder=profile.titleHint;
 const teamSelect=$('#event-wizard-form')?.elements?.namedItem('team');
 if(teamSelect)teamSelect.value=['sessao_solene','audiencia_publica','cursos_palestras','recepcao_autoridades','velorio'].includes(kind)?'Cerimonial':'DCS';
 const draft=kindDrafts.get(kind);if(teamSelect&&draft?.team)teamSelect.value=draft.team;
 const container=$('#flow-task-list');if(container)container.innerHTML=checklistRows(kind);
 if(form)restoreKindDraft(form,draft);lastKind=kind;syncCards();
}
function showVenueWarning(){
 const form=$('#event-wizard-form'),host=$('#flow-venue-warning');if(!form||!host)return;
 const f=new FormData(form);
 const start=new Date(f.get('d')+'T'+f.get('h')),end=new Date(f.get('e')+'T'+f.get('end_h'));
 if(!f.get('venue_id')||!(end>start)){host.textContent='';return;}
 const matches=window.DCS_VENUES?.conflicts?.(f.get('venue_id'),start,end)||[];
 host.innerHTML=matches.length?'<div class="hub-note" role="status"><strong>Atenção: '+matches.length+' possível(is) conflito(s) neste espaço.</strong><ul>'+matches.map(ev=>'<li>'+esc(ev.t)+' · '+esc(ev.st)+' · '+esc(new Date(ev.d).toLocaleString('pt-BR'))+'</li>').join('')+'</ul>Confira com o setor responsável antes de confirmar.</div>':'<p class="mu">Nenhum conflito detectado nos eventos visíveis com horários completos. Isso não garante reserva ou disponibilidade oficial.</p>';
}
function validate(stepNumber){
 const frm=$('#event-wizard-form');
 if(stepNumber===0){
  for(const name of ['kind','t','requester_id']){const field=frm.elements.namedItem(name);if(!String(field?.value||'').trim()){field?.focus();B().toast('Preencha tipo, título e solicitante');return false;}}
 }
 if(stepNumber===1){
  for(const name of ['d','h','e','end_h','venue_id']){
   const field=frm.elements.namedItem(name);if(!field?.value){field?.focus();B().toast('Informe data, horário e espaço da ALESP');return false;}
  }
  const f=new FormData(frm);
  const start=new Date(f.get('d')+'T'+f.get('h')),end=new Date(f.get('e')+'T'+f.get('end_h'));
  if(!(end>start)){B().toast('O término precisa ser posterior ao início');return false;}
  if(f.get('kind')==='reuniao'&&!String(f.get('purpose')||'').trim()){B().toast('Explique o objetivo da reunião');return false;}
 }
 return true;
}
function collect(){
 const frm=$('#event-wizard-form'),f=new FormData(frm);
 const kind=String(f.get('kind')),info=ck().find(kind);
 const req=window.DCS_REQUESTERS?.get(f.get('requester_id'));
 const venue=window.DCS_VENUES?.get(f.get('venue_id'));
 if(!req?.active||!venue?.active)throw new Error('Escolha solicitante e espaço ativos');
 const team=String(f.get('team'))==='Cerimonial'?'Cerimonial':'DCS';
 const tasks=ck().items(kind).map(x=>{
  const label=String(f.get('who_'+x.id)||'Equipe');
  const normalized=window.DCS_TEAMS?.normalizeAssignee(label)||label;
  const itemTeam=f.get('team_'+x.id)==='Cerimonial'?'Cerimonial':'DCS';
  const resolved=window.DCS_TEAMS?.list().find(p=>p.label===normalized&&p.active&&p.department===itemTeam);
  if(normalized!=='Equipe'&&!resolved)throw new Error('Responsável incompatível com a equipe na etapa: '+x.title);
  return {title:x.title,section:x.section,position:Number(x.id.split('-').pop()),applicable:!!f.get('inc_'+x.id),
   assignee_label:resolved?.label||'Equipe',team:itemTeam,due_at:f.get('due_'+x.id)||null,priority:'medium'};
 });
 const briefing={
  contact:String(f.get('contact')||''),description:String(f.get('description')||''),
  audience:Number(f.get('audience')||0),guests:String(f.get('guests')||''),notes:String(f.get('notes')||''),
  meeting_format:kind==='reuniao'?String(f.get('meeting_format')||''):'',duration_min:kind==='reuniao'?Number(f.get('duration_min')||0):0,
  purpose:kind==='reuniao'?String(f.get('purpose')||''):'',agenda_text:kind==='reuniao'?String(f.get('agenda_text')||''):'',
  attendees:kind==='reuniao'?String(f.get('attendees')||''):'',minutes_owner:kind==='reuniao'?String(f.get('minutes_owner')||''):'',
  resources:kind==='reuniao'?String(f.get('resources')||''):'',decisions:kind==='reuniao'?String(f.get('decisions')||''):''
 };
 return {title:String(f.get('t')||'').trim(),kind,category:info[2],
  requester_id:req.id,requester_name:req.name,venue_id:venue.id,venue_name:venue.name,team,
  start_date:String(f.get('d')),start_time:String(f.get('h')),
  end_date:String(f.get('e')),end_time:String(f.get('end_h')),
  briefing,tasks};
}
function review(){
 const box=$('#flow-review');if(!box)return;
 try{
  const data=collect(),app=data.tasks.filter(x=>x.applicable);
  const people=app.filter(x=>x.assignee_label!=='Equipe');
  box.innerHTML='<div class="flow-review-grid">'+[
   ['Atividade',data.title],['Tipo',ck().find(data.kind)[1]],['Solicitante',data.requester_name],
   ['Local',data.venue_name],['Início',data.start_date+' '+data.start_time],['Término',data.end_date+' '+data.end_time],
   ['Equipe',data.team],['Itens aplicáveis',app.length+' de '+data.tasks.length],
   ['Itens com responsável',people.length+' de '+app.length],['Itens sem responsável',app.length-people.length]
  ].map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v||'Não informado')+'</strong></div>').join('')+'</div>'+
  '<div class="hub-note">A criação deixa o evento PENDENTE. Após confirmação do gestor, o banco gera tarefas sem duplicar, com os responsáveis definidos. Essa confirmação não é reserva de espaço.</div>';
 }catch(e){box.textContent=e.message;}
}
async function save(){
 if(busy)return;const form=$('#event-wizard-form');
 if(!form.elements.namedItem('ack')?.checked){B().toast('Confirme os dados do evento');return;}
 const data=collect();busy=true;
 const button=$('[data-flow-save]');button.disabled=true;
 try{
  if(live())await window.DCS_BACKEND.createFlowEvent(data);
  else B().createFlowDemo(data);
  B().closeOv();window.location.hash='eventos';B().toast('Evento registrado com o modelo de checklist');
 }catch(e){B().toast('Não foi possível criar: '+e.message);}
 finally{busy=false;if(button?.isConnected)button.disabled=false;}
}
async function openCreate(date){
 if(B().S.role==='Leitor'){B().toast('Leitor: somente consulta');return;}
 await Promise.all([window.DCS_REQUESTERS.load(),window.DCS_VENUES.load(),window.DCS_TEAMS.load()]);
 lastKind='';kindDrafts=new Map();skippedChecklist=false;document.querySelector('#ov').innerHTML=createMarkup(date);
 updateKind();showStep(0);
}
function extraHtml(ev){
 const b=ev.briefing||{};
 const row=(a,v)=>'<div class="flow-detail"><small>'+esc(a)+'</small><b>'+esc(v||'Não informado')+'</b></div>';
 return '<div class="flow-event-info"><div class="flow-detail-grid">'+row('Solicitante',ev.requester_name)+
 row('Tipo de atividade',ck().find(ev.kind||ck().byCategory[ev.c])[1])+
 row('Equipe de execução',ev.team||'Não informada')+
 row('Contatos de planejamento',b.contact)+
 row('Público previsto',b.audience)+row('Participantes principais',b.guests)+
 '</div>'+(b.description?'<h3>Contexto da solicitação</h3><p>'+esc(b.description)+'</p>':'')+
 (b.notes?'<h3>Informações operacionais</h3><p>'+esc(b.notes)+'</p>':'')+'</div>';
}
function meetingHtml(ev){
 const b=ev.briefing||{};
 const row=(a,v)=>'<div class="flow-detail"><small>'+esc(a)+'</small><p>'+esc(v||'A definir')+'</p></div>';
 return '<div class="flow-event-info"><h2>Pauta e registro de reunião</h2>'+
 '<div class="flow-detail-grid">'+row('Objetivo',b.purpose)+row('Modalidade',b.meeting_format)+
 row('Duração estimada',b.duration_min?b.duration_min+' minutos':'A definir')+
 row('Responsável pela ata',b.minutes_owner)+
 row('Participantes',b.attendees)+row('Recursos',b.resources)+'</div>'+
 '<h3>Pauta</h3><p class="flow-pre">'+esc(b.agenda_text||'Pauta não preenchida')+'</p>'+
 '<h3>Decisões e encaminhamentos</h3><p class="flow-pre">'+esc(b.decisions||'A registrar após a reunião')+'</p>'+
 '<div class="hub-actions">'+(B().S.role==='Leitor'?'':'<button class="btn" data-flow-meeting-edit="'+esc(ev.id)+'">Editar pauta e decisões</button><button class="btn pri" data-nt="'+esc(ev.id)+'">+ Tarefa para encaminhamento</button>')+'</div></div>';
}
function checklistHtml(ev){
 const all=ev.chk||[],applicable=all.filter(x=>x.applicable!==false);
 const done=applicable.filter(x=>x.d).length;
 const sections=[...new Set(all.map(x=>x.section||'Etapas'))];
 const pct=applicable.length?Math.round(100*done/applicable.length):0;
 const filters=[['pending','Pendentes'],['all','Todos'],['done','Concluídos']];
 const row=(x,i)=>'<div class="gab-check-row'+(x.applicable===false?' gab-check-row-disabled':'')+'">'+
 (B().S.role==='Leitor'||x.applicable===false?
  '<span class="tk'+(x.d?' dn':'')+'"><span class="cb">'+(x.d?'✓':'')+'</span><b>'+esc(x.x)+'</b></span>':
  '<button class="tk'+(x.d?' dn':'')+'" data-ck="'+esc(ev.id)+':'+i+'" role="checkbox" aria-checked="'+!!x.d+'"><span class="cb">'+(x.d?'✓':'')+'</span><b>'+esc(x.x)+'</b></button>')+
 '<small>'+esc(x.applicable===false?'Não aplicável':x.d?'Concluído':x.assignee_label||'Sem responsável')+
 (x.d?'':' · '+esc(x.due_at||'Sem prazo'))+'</small>'+
 (B().S.role==='Leitor'||x.applicable===false?'':'<button class="btn" data-flow-delegate="'+esc(ev.id)+':'+i+'">Delegar</button>')+
 '</div>';
 const groups=sections.map((section,idx)=>{
  const members=all.map((x,i)=>({x,i})).filter(z=>(z.x.section||'Etapas')===section);
  const visible=members.filter(({x})=>checklistFilter==='all'||(checklistFilter==='pending'&&x.applicable!==false&&!x.d)||(checklistFilter==='done'&&x.d));
  if(!visible.length)return '';
  const applicableMembers=members.filter(({x})=>x.applicable!==false);
  const completed=applicableMembers.filter(({x})=>x.d).length;
  return '<details class="gab-group"'+(idx===0?' open':'')+'>'+
  '<summary><span>'+esc(section)+'</span><span class="gab-phase-summary"><small>'+completed+' / '+applicableMembers.length+' etapas aplicáveis</small>'+(applicableMembers.length?'<progress max="'+applicableMembers.length+'" value="'+completed+'" aria-label="Etapas concluídas na fase"></progress>':'')+'</span></summary>'+
  '<div style="padding:0 14px">'+visible.map(({x,i})=>row(x,i)).join('')+'</div></details>';
 }).filter(Boolean);
 return '<div class="gab-shell"><div class="gab-head"><div><div class="hub-kicker">Operação · equipes DCS e Cerimonial</div><h2>Checklist de execução</h2>'+
 '<p>Providências por fase</p></div>'+
 '<button class="btn" data-gab-jump="gabinete">Ver respostas do gabinete</button></div>'+
 '<div class="gab-check-summary"><strong>'+done+' de '+applicable.length+' concluídas</strong>'+
 '<span class="mu">'+pct+'% da execução</span><div class="hub-actions" style="margin-left:auto">'+filters.map(([v,label])=>'<button class="btn'+(v===checklistFilter?' pri':'')+'" data-flow-filter="'+v+'">'+label+'</button>').join('')+'</div></div>'+
 '<div class="gab-progress"><span style="width:'+pct+'%"></span></div>'+
 (groups.length?groups.join(''):'<div class="gab-empty">Não há itens com esse filtro. Selecione "Todos" para consultar o checklist completo.</div>')+
 '</div>';
}
function delegationModal(eventId,index){
 const ev=B().E.find(e=>e.id===eventId),item=ev?.chk[index];
 if(!ev||!item||B().S.role==='Leitor')return;
 const team=item.team||ev.team||'DCS';
 document.querySelector('#ov').innerHTML='<div class="bk" data-close></div><form class="card md" id="flow-assign-form" role="dialog" aria-modal="true" aria-label="Delegar etapa">'+
 '<h2>Delegar uma etapa</h2><p class="mu">'+esc(item.x)+'</p>'+
 '<input type="hidden" name="event" value="'+esc(eventId)+'"><input type="hidden" name="idx" value="'+index+'">'+
 '<label>Equipe<select class="fi" name="team" id="flow-delegation-team">'+(window.DCS_TEAMS?.groupOptions(team)||'<option>DCS</option>')+'</select></label>'+
 '<label>Responsável<select class="fi" name="assignee" id="flow-delegation-person">'+(window.DCS_TEAMS?.membersOptions(team,item.assignee_label||'Equipe')||'<option>Equipe</option>')+'</select></label>'+
 '<label>Prazo<input class="fi" type="date" name="due" value="'+esc(item.due_at||'')+'"></label>'+
 '<p class="hub-note">Se o evento estiver confirmado, atribuir uma pessoa cria/atualiza sua tarefa e, com Supabase ativo, gera o aviso interno. Sem pessoa definida, permanece apenas no checklist.</p>'+
 '<div class="hub-actions" style="justify-content:flex-end"><button class="btn" type="button" data-close>Cancelar</button><button class="btn pri">Salvar atribuição</button></div></form>';
}
async function submitDelegation(form){
 const data=new FormData(form),id=String(data.get('event')),index=Number(data.get('idx'));
 const ev=B().E.find(x=>x.id===id),item=ev?.chk[index];
 if(!item)throw new Error('Etapa indisponível');
 const team=String(data.get('team')),raw=String(data.get('assignee'));
 if(!['DCS','Cerimonial'].includes(team))throw new Error('Equipe inválida');
 const label=window.DCS_TEAMS?.normalizeAssignee(raw)||raw;
 if(label!=='Equipe'){
  const person=window.DCS_TEAMS?.list().find(x=>x.label===label&&x.active&&x.department===team&&x.role!=='reader');
  if(!person)throw new Error('Selecione servidor ativo da equipe');
 }
 if(live())await window.DCS_BACKEND.delegateChecklistItem(id,index,label,team,data.get('due'));
 else{
  item.assignee_label=label;item.team=team;item.due_at=data.get('due')||null;item.applicable=true;
  if(ev.st==='Confirmado'){
   const found=B().T.find(t=>t.k===ev.id+':'+index);
   if(found){const previous=found.w;found.w=label;found.team=team;found.due=String(data.get('due')||'').split('-').reverse().join('/')||found.due;if(previous!==label&&label!=='Equipe')window.DCS_DEMO_NOTIFY?.assigned(found,label);}
   else B().generateDemoTasks(ev);
  }
  B().rr();
 }
 B().closeOv();B().toast('Etapa delegada'+(live()?' no banco':' na demonstração'));
}
function meetingModal(id){
 const ev=B().E.find(e=>e.id===id);if(!ev||B().S.role==='Leitor')return;
 const b=ev.briefing||{};
 const field=(label,name,value,rows=3)=>'<label>'+label+'<textarea class="fi" name="'+name+'" rows="'+rows+'" maxlength="5000">'+esc(value||'')+'</textarea></label>';
 document.querySelector('#ov').innerHTML='<div class="bk" data-close></div><form class="card md" id="flow-meeting-form" role="dialog" aria-modal="true" aria-label="Editar pauta e decisões">'+
 '<h2>Atualizar pauta e decisões</h2><p class="mu">'+esc(ev.t)+'</p><input type="hidden" name="event" value="'+esc(id)+'">'+
 field('Objetivo','purpose',b.purpose,2)+field('Pauta','agenda_text',b.agenda_text,4)+
 field('Participantes','attendees',b.attendees,3)+field('Decisões e encaminhamentos','decisions',b.decisions,5)+
 '<div class="hub-actions" style="justify-content:flex-end"><button class="btn" data-close type="button">Cancelar</button><button class="btn pri">Salvar alterações</button></div></form>';
}
async function submitMeeting(form){
 const fd=new FormData(form),id=String(fd.get('event'));
 const patch={purpose:String(fd.get('purpose')||'').slice(0,2000),agenda_text:String(fd.get('agenda_text')||'').slice(0,5000),
 attendees:String(fd.get('attendees')||'').slice(0,2500),decisions:String(fd.get('decisions')||'').slice(0,4000)};
 if(live())await window.DCS_BACKEND.updateMeetingBriefing(id,patch);
 else{
  const ev=B().E.find(e=>e.id===id);if(!ev)throw Error('Reunião não encontrada');
  ev.briefing={...ev.briefing,...patch};ev.hist.unshift('Pauta e encaminhamentos atualizados');
  B().rr();
 }
 B().closeOv();B().toast('Informações da reunião atualizadas');
}
document.addEventListener('click',e=>{
 const filter=e.target.closest('[data-flow-filter]');if(filter){checklistFilter=filter.dataset.flowFilter;B().rr();return;}
 const delegate=e.target.closest('[data-flow-delegate]');if(delegate){const [id,i]=delegate.dataset.flowDelegate.split(':');delegationModal(id,Number(i));return;}
 const meeting=e.target.closest('[data-flow-meeting-edit]');if(meeting){meetingModal(meeting.dataset.flowMeetingEdit);return;}
 if(!e.target.closest('#flow-sheet'))return;
 const kindCard=e.target.closest('[data-flow-kind-card]'),venueCard=e.target.closest('[data-flow-venue-card]');
 if(kindCard||venueCard){const sel=$(kindCard?'#flow-kind':'#venue-select'),value=kindCard?kindCard.dataset.flowKindCard:venueCard.dataset.flowVenueCard;if(sel&&[...sel.options].some(o=>o.value===value)&&sel.value!==value){sel.value=value;sel.dispatchEvent(new Event('change',{bubbles:true}));}return;}
 if(e.target.closest('[data-flow-skip]')){if(!validate(0)){showStep(0);return;}if(!validate(1)){showStep(1);return;}skippedChecklist=step===1;showStep(3);return;}
 if(e.target.closest('[data-flow-next]')){if(validate(step)){if(step===1)skippedChecklist=false;showStep(step+1);}return;}
 if(e.target.closest('[data-flow-prev]')){showStep(step===3?reviewBackStep(skippedChecklist):step-1);return;}
 const nav=e.target.closest('[data-flow-step]');
 if(nav&&Number(nav.dataset.flowStep)<step)showStep(Number(nav.dataset.flowStep));
});
document.addEventListener('input',e=>{if(e.target.closest?.('#event-wizard-form')&&['t','d','h'].includes(e.target.name))flowSummary();});
document.addEventListener('change',e=>{
 if(e.target.closest('#event-wizard-form')&&['d','h','e','end_h','venue_id'].includes(e.target.name))showVenueWarning();
 if(e.target.id==='flow-kind')updateKind();
 if(e.target.closest('#event-wizard-form')){syncCards();flowSummary();}
 if(e.target.id==='flow-delegation-team'){const sel=$('#flow-delegation-person');if(sel)sel.innerHTML=window.DCS_TEAMS?.membersOptions(e.target.value,'Equipe')||'<option>Equipe</option>';}
 if(e.target.hasAttribute('data-flow-item-team')){
  const row=e.target.closest('[data-flow-row]'),responsible=row?.querySelector('[data-flow-person]');
  if(responsible)responsible.innerHTML=window.DCS_TEAMS?.membersOptions(e.target.value,'Equipe')||'<option value="Equipe">Equipe</option>';
 }
 // Alterar a equipe organizadora não descarta as atribuições já preenchidas.
 if(e.target.id==='requester-select'){} // Seleção padronizada validada em salvar.
});
document.addEventListener('submit',e=>{
 if(e.target.id==='flow-assign-form'){e.preventDefault();const btn=e.target.querySelector('[type=submit]');btn.disabled=true;submitDelegation(e.target).catch(x=>B().toast('Erro: '+x.message)).finally(()=>{if(btn.isConnected)btn.disabled=false;});return;}
 if(e.target.id==='flow-meeting-form'){e.preventDefault();const btn=e.target.querySelector('[type=submit]');btn.disabled=true;submitMeeting(e.target).catch(x=>B().toast('Erro: '+x.message)).finally(()=>{if(btn.isConnected)btn.disabled=false;});return;}
 if(e.target.id!=='event-wizard-form')return;
 e.preventDefault();if(step!==3){if(validate(step)){if(step===1)skippedChecklist=false;showStep(step+1);}return;}
 if(!validate(0)){showStep(0);return;}if(!validate(1)){showStep(1);return;}save().catch(x=>B().toast('Não foi possível criar: '+x.message));
});
window.DCS_EVENTFLOW={openCreate,extraHtml,meetingHtml,checklistHtml,collect};
// Na recuperação de uma sessão demo, o login pode iniciar antes dos módulos defer.
if(B()?.S?.in&&location.hash)queueMicrotask(()=>B().route());
})();