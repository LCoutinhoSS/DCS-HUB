/* DCS HUB 0.11 — Ficha do gabinete / participantes separados das tarefas.
 * Perguntas selecionadas dos checklists ALESP (não guardar CPF, RG, placas ou segurança).
 */
(function(){
'use strict';
const B=()=>window.DCS_BRIDGE,$=q=>document.querySelector(q);
const live=()=>!!window.DCS_BACKEND?.enabled;
// Um input name="id" pode ocultar HTMLFormElement.id. Leia o atributo real.
const submittedFormId=form=>live()?form?.getAttribute?.('id'):form?.id;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Q=(section,key,title,hint='')=>({section,key,title,hint});
const sets={
sessao_solene:[
 Q('Protocolo e mesa','mesa','Quem compõe a mesa?','Registre o resumo aqui e os nomes completos na aba Pessoas e mesa'),
 Q('Protocolo e mesa','autoridades','Lista de presença: autoridades, personalidades e homenageados','Nomes e cargos em Pessoas e mesa'),
 Q('Protocolo e mesa','script','Script e roteiro da sessão'),
 Q('Cerimônia e homenagens','convite_oficial','Convite oficial da Casa: orientações e disparo'),
 Q('Cerimônia e homenagens','documentos_homenageados','Documentação dos homenageados recebida com uma semana de antecedência?','Registre somente a confirmação de recebimento; não anexe nem informe RG ou CPF'),
 Q('Cerimônia e homenagens','comunicacao_visual','Comunicação visual necessária?'),
 Q('Público e infraestrutura','reserva_espacos','Reserva dos espaços de apoio confirmada?'),
 Q('Protocolo e mesa','disposicao_mesa','No Plenário JK, a mesa terá 3 lugares superiores ou 5 inferiores?'),
 Q('Protocolo e mesa','tribuna_honra','Os assentos da Tribuna de Honra serão utilizados?'),
 Q('Protocolo e mesa','cerimonial_mestre','Quem será o mestre de cerimônias?'),
 Q('Protocolo e mesa','falas_extras','Haverá falas de pessoas que não fazem parte da mesa?'),
 Q('Cerimônia e homenagens','hino','Haverá execução do hino por corpo musical?'),
 Q('Cerimônia e homenagens','homenageados','Quais homenageados foram confirmados?','Registre nome e cargo na aba Pessoas e mesa; não informe RG ou CPF aqui'),
 Q('Cerimônia e homenagens','biografias','As biografias e os currículos foram encaminhados?','Somente confirmação; arquivos devem ficar no SharePoint autorizado'),
 Q('Cerimônia e homenagens','honrarias','Haverá entrega de honraria ou homenagem? Qual?'),
 Q('Cerimônia e homenagens','apresentacoes','Haverá vídeos, apresentações musicais ou institucionais?'),
 Q('Público e infraestrutura','publico','Qual é a expectativa de público?'),
 Q('Público e infraestrutura','mobiliario','Será necessário mobiliário adicional?'),
 Q('Público e infraestrutura','assentos','Haverá reserva de assentos? Para quem?'),
 Q('Público e infraestrutura','buffet','Haverá buffet? Antes ou depois? Em qual local?'),
 Q('Público e infraestrutura','copa','Será necessário serviço de copa para mesa e convidados?'),
 Q('Público e infraestrutura','estacionamento','Será necessário acesso de veículos ou estacionamento especial?','Não registre placas, RG ou CPF aqui'),
 Q('Público e infraestrutura','receptivo','O gabinete disponibilizará equipe de receptivo?'),
 Q('Público e infraestrutura','acessibilidade','Há alguma necessidade de acessibilidade a preparar?','Descreva apenas adaptações do espaço, não condições médicas de pessoas'),
 Q('Público e infraestrutura','sinalizacao','Haverá necessidade de sinalização? Em quais locais?')
],
audiencia_publica:[
 Q('Mesa e participantes','mesa','Quem compõe a mesa? Nome e cargo?','Mantenha nomes na aba Pessoas e mesa'),
 Q('Mesa e participantes','autoridades','Quais autoridades e personalidades estão convidadas?','Registre cada pessoa na aba Pessoas e mesa'),
 Q('Mesa e participantes','grupos','Haverá grupos favoráveis e contrários? Quantos, tempo e alternância?'),
 Q('Mesa e participantes','falas','Como será distribuído o tempo de fala entre mesa, deputados e inscritos?'),
 Q('Inscrições','inscricoes','Como será organizada a lista de inscrições?'),
 Q('Inscrições','horario_inscricao','Qual será o horário de abertura das inscrições?'),
 Q('Infraestrutura','publico','Qual é a expectativa de público?'),
 Q('Infraestrutura','apresentacoes','Haverá vídeos ou apresentação de slides?'),
 Q('Infraestrutura','assentos','Serão reservados assentos para inscritos?'),
 Q('Infraestrutura','copa','Será solicitado serviço de copa?'),
 Q('Infraestrutura','estacionamento','Há necessidade de acesso ou estacionamento institucional?','Não registrar placas ou documentos pessoais'),
 Q('Infraestrutura','sinalizacao','Será necessária sinalização? Onde?'),
 Q('Infraestrutura','buffet','Haverá buffet? Antes ou depois? Local e mobiliário?')
],
cursos_palestras:[
 Q('Programação','mesa','Quem compõe a mesa? Nome completo e cargo?','Registre nomes na aba Pessoas e mesa'),
 Q('Programação','palestrantes','Quais palestrantes foram convidados e quem confirmou?','Registre nomes e situação na aba Pessoas e mesa'),
 Q('Programação','curriculos','Os currículos resumidos dos palestrantes foram recebidos?'),
 Q('Programação','falas','Qual será a duração de fala de cada participante?'),
 Q('Programação','publico','Qual é o público esperado?'),
 Q('Programação','apresentacoes','Haverá vídeos ou apresentações em PowerPoint?'),
 Q('Infraestrutura','receptivo','O gabinete disponibilizará apoio de receptivo?'),
 Q('Infraestrutura','assentos','Haverá reserva de assentos?'),
 Q('Infraestrutura','copa','Haverá necessidade de água e café?'),
 Q('Infraestrutura','estacionamento','Há demanda de estacionamento de convidados?','Sem placa, RG ou CPF neste campo'),
 Q('Infraestrutura','sinalizacao','É necessária sinalização? Locais?'),
 Q('Infraestrutura','buffet','Haverá buffet? Local, horário e mobiliário?')
],
recepcao_autoridades:[
 Q('Comitiva e protocolo','origem','Qual órgão, país ou instituição será representado?'),
 Q('Comitiva e protocolo','visitantes','Quem integra a comitiva e quais são os cargos?','Registre os nomes na aba Pessoas e mesa'),
 Q('Comitiva e protocolo','idioma','Qual idioma será utilizado? É necessário intérprete ou Libras?'),
 Q('Comitiva e protocolo','protocolo','Há exigências de protocolo comunicadas pela assessoria?','Não registrar itinerários ou dados sensíveis de segurança'),
 Q('Comitiva e protocolo','biografia','A assessoria encaminhou biografias e informações públicas?'),
 Q('Comitiva e protocolo','recepcao','Qual local de recepção deverá ser utilizado?'),
 Q('Comitiva e protocolo','percurso','Quais espaços institucionais serão visitados?','Evite horários de deslocamento sensíveis'),
 Q('Cerimônia','livro_honra','Haverá assinatura no livro de honra?'),
 Q('Cerimônia','presente','Haverá entrega de lembrança institucional ou Brecheret?'),
 Q('Infraestrutura','copa','Será necessário serviço de copa?'),
 Q('Infraestrutura','fotografia','A cobertura fotográfica foi solicitada?'),
 Q('Infraestrutura','sinalizacao','Será necessário preparar bandeiras, púlpito ou prismas?')
],
velorio:[
 Q('Organização','familia','Quem é o contato institucional autorizado para alinhamentos com a família?','Não inclua telefone pessoal ou documentos aqui'),
 Q('Organização','funeraria','Há funerária responsável definida?','Somente informação institucional necessária'),
 Q('Organização','publico','O velório será aberto ao público?'),
 Q('Organização','autoridades','Há previsão de recepção de autoridades ou personalidades?','Registre apenas informação confirmada e apropriada'),
 Q('Organização','imprensa','Será necessário espaço para imprensa?'),
 Q('Infraestrutura','coroas','Haverá coroas de flores ou livro de condolências?'),
 Q('Infraestrutura','isolamento','Qual isolamento e fluxo de público são necessários?','Não divulgar medidas detalhadas de segurança'),
 Q('Infraestrutura','copa','Haverá serviço de água/café e sala de descanso?'),
 Q('Infraestrutura','acessibilidade','Quais ajustes de acessibilidade e mobiliário serão necessários?')
],
reuniao:[
 Q('Reunião','pauta','Qual é o objetivo da reunião e quais assuntos devem ser decididos?'),
 Q('Reunião','participantes','Quais setores ou pessoas devem participar?'),
 Q('Reunião','recursos','Quais recursos de sala e audiovisual serão necessários?')
],
exposicao:[
 Q('Exposição','objetivo','Qual é o tema e o objetivo da exposição?'),
 Q('Exposição','montagem','Quais são as necessidades de montagem e desmontagem?'),
 Q('Exposição','responsavel','Quem será o contato responsável pelo material e autorização?')
],
visita_guiada:[
 Q('Visita','grupo','Qual é o grupo e o número estimado de visitantes?'),
 Q('Visita','roteiro','Qual roteiro foi solicitado?'),
 Q('Visita','acessibilidade','Quais recursos de acessibilidade são necessários ao grupo?')
],
comunicacao_visual:[
 Q('Demanda','material','Qual material precisa ser produzido e para qual uso?'),
 Q('Demanda','referencias','Quais referências e especificações foram aprovadas?'),
 Q('Demanda','aprovacao','Quem aprovará a peça e qual é o prazo?')
]};
const statusLabel={pending:'Pendente',to_confirm:'A confirmar',confirmed:'Confirmado',not_applicable:'Não se aplica'};
const presenceLabel={to_confirm:'A confirmar',invited:'Convidado',confirmed:'Confirmado',declined:'Não comparecerá'};
const roles={mesa:'Composição da mesa',fala:'Uso da palavra',homenageado:'Homenageado',palestrante:'Palestrante',convidado:'Convidado',comitiva:'Comitiva',outro:'Outro'};
const data=new Map(), pending=new Map();let directory=null,onlyPending=false;
const invitationDrafts=new Map();
const answerDrafts=new Map();
function questionVisible(pendingOnly,status,hasDraft){return !pendingOnly||hasDraft||!['confirmed','not_applicable'].includes(status);}
function draftConflict(draft,answer){return !!draft&&String(draft.expected||'')!==String(answer?.updated_at||'');}
const draftKey=(ev,key)=>JSON.stringify([ev,key]);
function rememberAnswer(form){const d=new FormData(form),id=draftKey(String(d.get('event_id')),String(d.get('question_key')));const entry=answerDrafts.get(id);answerDrafts.set(id,{answer:String(d.get('answer')||''),status:String(d.get('status')),expected:entry?.expected??String(d.get('expected_updated_at')||'')});const note=form.querySelector('[data-answer-draft-note]');if(note)note.hidden=false;}

function reset(){if(B()?.S)B().S.jkFocus=null;jkPlans.clear();answerDrafts.clear();invitationDrafts.clear();data.clear();pending.clear();directory=null;jkDirectoryRequest=null;onlyPending=false;guestFilter='all';}
function questions(kind){return sets[kind]||sets.reuniao;}
function questionsForEvent(ev){
 const kind=ev.kind||((ev.c==='cer'&&/sessão solene/i.test(ev.t||''))?'sessao_solene':'reuniao');
 const profile=jkVenueProfile(ev);
 return questions(kind).filter(q=>!['disposicao_mesa','tribuna_honra'].includes(q.key)||profile?.tribute);
}
const shortBriefingLabels={mesa:'Composição da mesa',autoridades:'Lista de presença',script:'Script / roteiro',convite_oficial:'Convite oficial',documentos_homenageados:'Documentação recebida (antecedência de 7 dias)',comunicacao_visual:'Comunicação visual',reserva_espacos:'Reserva de espaços',disposicao_mesa:'Disposição das mesas do JK',tribuna_honra:'Tribuna de Honra',cerimonial_mestre:'Mestre de cerimônias',falas_extras:'Falas fora da mesa',hino:'Hino / corpo musical',homenageados:'Homenageados',biografias:'Biografia',honrarias:'Honraria / homenagem',apresentacoes:'Áudio, vídeos e apresentações',publico:'Expectativa de público',mobiliario:'Mobiliário',assentos:'Reserva de assentos',buffet:'Buffet · antes/depois',copa:'Copa · água e café',estacionamento:'Estacionamento / acesso',receptivo:'Receptivo',acessibilidade:'Acessibilidade',sinalizacao:'Sinalização'};
function briefingProgress(qs,answers){const by=new Map(answers.map(a=>[a.question_key,a]));return {total:qs.length,resolved:qs.filter(q=>['confirmed','not_applicable'].includes(by.get(q.key)?.status)).length};}
// Resumo da homologação: pontos essenciais; a ficha completa mantém as chaves antigas.
const essentialBriefingKeys={
 sessao_solene:['mesa','disposicao_mesa','tribuna_honra','cerimonial_mestre','falas_extras','hino','honrarias','apresentacoes','publico','buffet','copa','receptivo'],
 audiencia_publica:['mesa','grupos','falas','inscricoes','publico','apresentacoes','buffet','copa'],
 cursos_palestras:['mesa','palestrantes','falas','publico','apresentacoes','buffet','copa'],
 recepcao_autoridades:['origem','visitantes','idioma','recepcao','presente','copa','fotografia'],
 velorio:['familia','publico','autoridades','coroas','copa','acessibilidade']
};
function compactQuestions(ev,all){
 if(!live())return all;
 const kind=ev.kind||((ev.c==='cer'&&/sessão solene/i.test(ev.t||''))?'sessao_solene':'reuniao');
 const keys=essentialBriefingKeys[kind];return keys?all.filter(q=>keys.includes(q.key)):all;
}
// Resumo copiável: somente registros essenciais, sem presumir confirmações.
function essentialBriefingText(ev,qs,answers){
 const by=new Map(answers.map(a=>[a.question_key,a]));
 const date=d=>{if(!d||!Number.isFinite(+new Date(d)))return 'A definir';return new Date(d).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'});};
 return [ev.t||'Evento','Data e horário: '+date(ev.d),'Local: '+(ev.loc||'A definir'),'Solicitante: '+(ev.requester_name||'A definir'),'Situação: '+(ev.st||'A definir'),'',
 ...qs.map(q=>{const a=by.get(q.key),status=statusLabel[a?.status]||'Pendente';return (shortBriefingLabels[q.key]||q.title)+': '+(a?.answer?.trim()||'—')+' ('+status+')';})].join('\n');
}
function essentialBriefingTools(ev,stats){
 const map=jkVenueProfile(ev);
 return '<div class="brief-real-tools"><div class="brief-real-counts" aria-label="Andamento das informações essenciais"><span><b>'+stats.resolved+'</b> resolvidas</span><span><b>'+(stats.total-stats.resolved)+'</b> a definir</span></div><div class="brief-real-shortcuts">'+(map?'<button class="btn pri" type="button" data-brief-open-map="'+esc(ev.id)+'">Abrir '+esc(map.tribute?'Plenário JK':'mapa do auditório')+'</button>':'')+'<button class="btn" type="button" data-gab-jump="docs">Arquivos</button><button class="btn" type="button" data-brief-copy="'+esc(ev.id)+'">Copiar ficha</button></div></div>';
}
function compactBriefing(ev){
 const wait=info(ev.id);if(wait)return wait;
 const all=questionsForEvent(ev),qs=compactQuestions(ev,all),answers=current(ev.id).answers||[],by=new Map(answers.map(a=>[a.question_key,a])),stats=briefingProgress(qs,answers),canEdit=!!B()?.S?.role&&editable(ev);
 const groups=[...new Set(qs.map(q=>q.section))];
 const rows=groups.map(group=>{
  const groupQs=qs.filter(q=>q.section===group),n=briefingProgress(groupQs,answers),visible=groupQs.filter(q=>questionVisible(onlyPending,by.get(q.key)?.status,answerDrafts.has(draftKey(ev.id,q.key))));
  if(!visible.length)return '';
  return '<section class="brief-compact-group"><h3>'+esc(group)+' <small>'+n.resolved+'/'+n.total+'</small></h3>'+visible.map(q=>{
   const ans=by.get(q.key),st=ans?.status||'pending',draft=answerDrafts.get(draftKey(ev.id,q.key)),label=shortBriefingLabels[q.key]||q.title,linked=['mesa','autoridades','homenageados','disposicao_mesa','tribuna_honra'].includes(q.key);
   const status=st==='confirmed'?'✓':st==='not_applicable'?'—':'○';
   return '<details class="brief-compact-row" data-detail-key="brief-'+esc(q.key)+'" '+(draft?'open':'')+'><summary><span class="brief-check" data-state="'+esc(st)+'" aria-label="'+esc(statusLabel[st]||st)+'">'+status+'</span><span class="brief-value"><b>'+esc(label)+'</b><small>'+esc(ans?.answer||'A preencher')+'</small></span><span class="brief-status">'+esc(statusLabel[st]||st)+'</span></summary><div class="brief-edit">'+(linked?'<button class="btn" data-gab-jump="participantes">Abrir pessoas e mesa</button>':'')+(q.hint&&!live()?'<small class="mu">'+esc(q.hint)+'</small>':'')+(canEdit?'<form class="gab-answer-form" data-gab-form><input type="hidden" name="event_id" value="'+esc(ev.id)+'"><input type="hidden" name="question_key" value="'+esc(q.key)+'"><input type="hidden" name="expected_updated_at" value="'+esc(draft?.expected??ans?.updated_at??'')+'"><small class="mu" data-answer-draft-note '+(draft?'':'hidden')+'>Rascunho não salvo</small>'+(draftConflict(draft,ans)?'<p role="alert" class="hub-note">Resposta alterada em outra sessão. Versão atual: '+esc(ans?.answer||'Sem resposta')+'</p>':'')+'<textarea class="fi" name="answer" rows="2" maxlength="3000" aria-label="'+esc(label)+'" placeholder="Informação breve">'+esc(draft?.answer??ans?.answer??'')+'</textarea><div class="gab-answer-bottom"><select class="fi" name="status" aria-label="Situação">'+Object.entries(statusLabel).map(([k,v])=>'<option value="'+k+'" '+((draft?.status||st)===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select><button type="submit" class="btn pri">Salvar</button></div></form>':'<p class="gab-read-answer">'+esc(ans?.answer||'Não informado')+'</p>')+'</div></details>';
  }).join('')+'</section>';
 }).join('');
 return '<section class="brief-compact"><div class="brief-compact-head"><div><h2>Checklist de preparação</h2>'+(live()?'':'<small>'+stats.resolved+' de '+stats.total+' informações resolvidas</small>')+'</div><button class="btn" data-gab-only-pending aria-pressed="'+onlyPending+'">'+(onlyPending?'Mostrar tudo':'Somente pendências')+'</button></div>'+(live()?essentialBriefingTools(ev,stats):'')+'<progress max="'+Math.max(1,stats.total)+'" value="'+stats.resolved+'" aria-label="Informações resolvidas"></progress>'+ (rows||'<p class="mu">Nenhuma pendência neste filtro.</p>')+(live()&&all.length>qs.length?'<button class="btn" type="button" data-gab-jump="gabinete">Informações complementares ('+(all.length-qs.length)+')</button>':'')+'</section>';
}
function current(id){return data.get(id)||{answers:[],participants:[]};}
function editable(ev){return B()?.S?.role!=='Leitor'&&!['Concluído','Cancelado'].includes(ev.st);}
function refreshView(id){
 const state=B()?.S;
 if(state?.route==='eventos'&&state.ev===id&&['geral','gabinete','participantes','detalhes'].includes(state.tb))B().rr();
}
async function ensure(id,force=false){
 if(!live()){
  if(!data.has(id)){
   const ev=B()?.E?.find(e=>e.id===id);
   const demo=(ev?.kind==='sessao_solene'||(!ev?.kind&&ev?.c==='cer'&&String(ev?.t||'').includes('Sessão Solene')));
   if(demo){
    const prepared=[
     ['mesa','Deputado proponente e convidados institucionais: nomes ainda em confirmação','to_confirm'],
     ['publico','Previsão inicial de 150 pessoas, distribuídas entre plenário e galeria','confirmed'],
     ['hino','Execução do Hino Nacional: apresentação solicitada, aguardando retorno','to_confirm'],
     ['receptivo','Equipe do Cerimonial com apoio do gabinete','confirmed'],
     ['apresentacoes','Vídeo institucional curto, aguardando envio para avaliação','to_confirm'],
     ['honrarias','Entrega de homenagem institucional; detalhes a confirmar','to_confirm'],
     ['buffet','Recepção com café; local e horário a confirmar','pending']
    ];
    const answers=prepared.map(([question_key,answer,status])=>({event_id:id,question_key,answer,status,
      updated_by:'demo-cer',updated_at:new Date(Date.now()-3600000).toISOString()}));
    const participants=[
     {id:'demo-mesa-'+id,event_id:id,full_name:'Convidada Exemplo',role_title:'Representante institucional',
      organization:'Organização fictícia',participation:'mesa',invitation_status:'to_confirm',notes:'',
      active:true,authority_id:null},
     {id:'demo-homen-'+id,event_id:id,full_name:'Homenageado Exemplo',role_title:'Homenageado',
      organization:'Demonstração',participation:'homenageado',invitation_status:'confirmed',notes:'',
      active:true,authority_id:null}
    ];
    data.set(id,{answers,participants});
   }else data.set(id,{answers:[],participants:[]});
  }
  return current(id);
 }
 if(data.has(id)&&!force)return current(id);
 if(pending.has(id))return pending.get(id);
 const job=window.DCS_BACKEND.getEventBriefingData(id).then(rows=>{
   data.set(id,rows);refreshView(id);return rows;
 }).finally(()=>pending.delete(id));
 pending.set(id,job);return job;
}
const info=(id)=>{
 if(!data.has(id)&&!pending.has(id))ensure(id).catch(e=>{data.set(id,{answers:[],participants:[],error:e.message});refreshView(id);});
 if(!data.has(id))return '<div class="gab-loading">Carregando informações compartilhadas…</div>';
 if(current(id).error)return '<div class="hub-note">Erro ao consultar: '+esc(current(id).error)+' <button class="btn" data-gab-refresh="'+esc(id)+'">Tentar novamente</button></div>';
 return null;
};
function renderBriefing(ev){
 const waiting=info(ev.id);if(waiting)return waiting;
 const rows=current(ev.id).answers||[],byKey=new Map(rows.map(x=>[x.question_key,x]));
 const qs=questionsForEvent(ev);
 const answered=qs.filter(q=>byKey.get(q.key)?.status==='confirmed').length;
 const resolved=qs.filter(q=>['confirmed','not_applicable'].includes(byKey.get(q.key)?.status)).length;
 const unresolved=qs.filter(q=>!['confirmed','not_applicable'].includes(byKey.get(q.key)?.status)).length;
 const groups=[...new Set(qs.map(q=>q.section))];
 return '<div class="gab-shell"><div class="gab-head"><div><div class="hub-kicker">Informações coletadas com o gabinete</div><h2>Ficha do Gabinete</h2>'+
 '<p>Informações compartilhadas com a equipe autorizada.</p></div>'+
 '<div class="hub-actions"><button class="btn" data-gab-refresh="'+esc(ev.id)+'">Atualizar dados</button>'+
 '<button class="btn'+(onlyPending?' pri':'')+'" data-gab-only-pending>'+ (onlyPending?'Mostrar todas':'Somente pendências')+'</button></div></div>'+
 '<div class="gab-stat-row"><div><b>'+answered+'</b><small>Confirmadas</small></div><div><b>'+unresolved+'</b><small>Pendentes</small></div><div><b>'+qs.length+'</b><small>Perguntas do modelo</small></div></div>'+
 '<div class="gab-progress"><span style="width:'+(qs.length?Math.round(100*resolved/qs.length):0)+'%"></span></div><p class="mu">'+resolved+' de '+qs.length+' perguntas resolvidas (confirmadas ou não aplicáveis).</p>'+
 (live()?'':'<div class="hub-note">**Solicitante** é quem pediu o evento. Pessoas convidadas, autoridades e integrantes da mesa devem ser registradas na aba <button class="btn" data-gab-jump="participantes">Pessoas e mesa</button>. Não inclua RG, CPF, placas ou dados sensíveis nesta ficha.</div>')+
 groups.map((section,i)=>{
   const all=qs.filter(q=>q.section===section);
   const visible=all.filter(q=>questionVisible(onlyPending,byKey.get(q.key)?.status,editable(ev)&&answerDrafts.has(draftKey(ev.id,q.key))));
   if(!visible.length)return '';
   const done=all.filter(q=>['confirmed','not_applicable'].includes(byKey.get(q.key)?.status)).length;
   return '<details class="gab-group" data-gab-section="'+esc(section)+'"'+(i===0||onlyPending?' open':'')+'><summary><span>'+esc(section)+'</span><span class="gab-phase-summary"><small>'+done+'/'+all.length+' resolvidas</small><progress max="'+all.length+'" value="'+done+'" aria-label="Perguntas resolvidas na seção"></progress></span></summary><div class="gab-questions">'+visible.map(q=>{
     const ans=byKey.get(q.key),st=ans?.status||'pending',textValue=ans?.answer||'';
     const draft=answerDrafts.get(draftKey(ev.id,q.key)),draftStatus=draft?.status||st,conflict=draftConflict(draft,ans);
     const author=ans?.updated_by?(window.DCS_BACKEND?.profileLabel?.(ans.updated_by)||'Equipe'):'';
     return '<div class="gab-question"><div class="gab-question-title"><b>'+esc(q.title)+'</b><span class="gab-status gab-status-'+esc(st)+'">'+esc(statusLabel[st]||st)+'</span></div>'+
      (q.hint&&(!live()||!/\b(?:RG|CPF|placas?|documentos pessoais)\b/i.test(q.hint))?'<p class="gab-hint">'+esc(q.hint)+'</p>':'')+
      (editable(ev)?'<form class="gab-answer-form" data-gab-form><input type="hidden" name="event_id" value="'+esc(ev.id)+'"><input type="hidden" name="question_key" value="'+esc(q.key)+'"><input type="hidden" name="expected_updated_at" value="'+esc(draft?.expected??ans?.updated_at??'')+'">'+
       '<p class="hub-note" data-answer-draft-note'+(draft?'':' hidden')+'>Rascunho local não salvo. A versão original da resposta será conferida ao salvar.</p>'+
       (conflict?'<div class="hub-note" role="alert"><b>Resposta alterada por outra sessão.</b><p>Confira a versão atualmente salva antes de decidir o que fazer com seu rascunho.</p><p>Situação salva: '+esc(statusLabel[st]||st)+'</p><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(textValue||'Sem resposta')+'</p></div>':'')+
       '<textarea class="fi" name="answer" aria-label="'+esc(q.title)+'" rows="2" maxlength="3000" placeholder="Anote a resposta que o gabinete informou…">'+esc(draft?.answer??textValue)+'</textarea>'+
       '<div class="gab-answer-bottom"><select class="fi" name="status" aria-label="Situação da resposta">'+Object.entries(statusLabel).map(([code,label])=>'<option value="'+code+'"'+(code===draftStatus?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select>'+
       '<small>'+esc(ans?.updated_at?new Date(ans.updated_at).toLocaleString('pt-BR')+' · '+author:'Ainda não preenchido')+'</small><button type="submit" class="btn pri">Salvar resposta</button></div></form>':
       '<p class="gab-read-answer">'+esc(textValue||'Não informado pelo gabinete')+'</p>'+
       (ans?.updated_at?'<small class="mu">Atualizado em '+esc(new Date(ans.updated_at).toLocaleString('pt-BR'))+' · '+esc(author)+'</small>':''))+
       '</div>';
   }).join('')+'</div></details>';
 }).join('')+'</div>';
}
let guestFilter='all';
function invitationDraft(ev,kind){
 const date=new Date(ev.d);
 const valid=!!ev.d&&Number.isFinite(date.getTime());
 const format=opts=>valid?new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',...opts}).format(date):'A confirmar';
 const title=String(ev.t||'Evento institucional');
 const facts=['Evento: '+title,'Data: '+format({day:'2-digit',month:'2-digit',year:'numeric'}),'Horário: '+format({hour:'2-digit',minute:'2-digit'}),'Local: '+(ev.loc||'A confirmar')];
 if(ev.requester_name)facts.push('Solicitante: '+ev.requester_name);
 const messages={
 convite:['Convite — '+title,'Temos a satisfação de convidá-lo(a) para participar do evento abaixo:','Contamos com sua presença.'],
 confirmacao:['Confirmação de presença — '+title,'Solicitamos, por gentileza, a confirmação de sua presença no evento abaixo:','Em caso de representação, solicitamos a indicação do nome e cargo do representante.'],
 lembrete:['Lembrete — '+title,'Reiteramos as informações referentes ao evento abaixo:','Agradecemos a atenção.']
 };
 const [subject,intro,closing]=messages[kind]||messages.convite;
 return {subject,body:['Prezados(as),','',intro,'',...facts,'',closing,'','Atenciosamente,','Cerimonial – Assembleia Legislativa do Estado de São Paulo'].join('\n')};
}
function invitationPanel(ev){
 if(!editable(ev))return '';
 return '<section class="gab-protocol-panel"><h3>Convites institucionais</h3><p class="gab-hint">Prepare uma minuta editável com os dados do evento. Revise antes de copiar para o Outlook.</p>'+
 (ev.st!=='Confirmado'?'<p class="hub-note">O evento não consta como confirmado. Utilize apenas como minuta de trabalho; confira a autorização e o espaço antes de enviar.</p>':'<p class="gab-hint">A confirmação no HUB não substitui a autorização de uso do espaço.</p>')+
 '<label>Modelo<select class="fi" id="invitation-kind"><option value="convite">Convite institucional</option><option value="confirmacao">Solicitação de confirmação de presença</option><option value="lembrete">Lembrete do evento</option></select></label>'+
 '<button type="button" class="btn" data-invitation-generate="'+esc(ev.id)+'">Gerar minuta</button><div id="invitation-result" data-invitation-event="'+esc(ev.id)+'" aria-live="polite">'+(invitationDrafts.has(ev.id)?invitationFields(invitationDrafts.get(ev.id)):'')+'</div>'+
 '<p class="gab-hint">Utilize o gerador de mailing acima para obter os destinatários. Nenhuma mensagem é enviada pelo HUB.</p></section>';
}
function fillInvitation(ev){
 const host=$('#invitation-result'),kind=$('#invitation-kind')?.value;if(!host||!ev||!editable(ev))return;
 if(host.querySelector('textarea')&&!window.confirm('Substituir a minuta em edição?'))return;
 const draft=invitationDraft(ev,kind);
 invitationDrafts.set(ev.id,draft);host.innerHTML=invitationFields(draft);
}
function invitationFields(draft){
 return '<label>Assunto<input class="fi" id="invitation-subject" value="'+esc(draft.subject)+'"></label><button type="button" class="btn" data-invitation-copy="subject">Copiar assunto</button>'+
 '<label>Mensagem<textarea class="fi" id="invitation-body" rows="13">'+esc(draft.body)+'</textarea></label><button type="button" class="btn pri" data-invitation-copy="body">Copiar mensagem</button><p class="gab-hint">Minuta temporária nesta sessão. Copie antes de fechar ou recarregar a página.</p>';
}
function guestMailPanel(ev,people){
 const counts=Object.entries(presenceLabel).map(([key,label])=>'<button type="button" class="btn'+(guestFilter===key?' pri':'')+'" data-guest-filter="'+esc(key)+'" aria-pressed="'+(guestFilter===key)+'">'+esc(label)+' · '+people.filter(p=>p.invitation_status===key).length+'</button>').join('');
 return '<section class="gab-protocol-panel"><h3>Controle de convidados</h3><p class="gab-hint">'+people.length+' participante(s) ativo(s). Filtre pela situação do convite.</p><div class="hub-actions" style="flex-wrap:wrap"><button type="button" class="btn'+(guestFilter==='all'?' pri':'')+'" data-guest-filter="all" aria-pressed="'+(guestFilter==='all')+'">Todos</button>'+counts+'</div>'+
 (live()&&editable(ev)?'<div style="margin-top:12px"><button class="btn" type="button" data-guest-mail="'+esc(ev.id)+'">Gerar lista de e-mails do filtro</button><div id="guest-mail-result" aria-live="polite"></div><p class="gab-hint">Somente contatos retornados pelo Diretório autorizado. Não envia convites automaticamente. Confira os destinatários no Outlook.</p></div>':'<p class="gab-hint">A lista de e-mails está disponível na homologação para perfis que podem editar o evento.</p>')+'</section>';
}
async function guestMail(eventId,button){
 const ev=B()?.E?.find(x=>x.id===eventId);if(!ev||!live()||!editable(ev))return;
 const host=$('#guest-mail-result');if(!host)return;
 const selectedFilter=guestFilter;
 const people=(current(eventId).participants||[]).filter(p=>p.active!==false&&p.invitation_status!=='declined'&&(selectedFilter==='all'||p.invitation_status===selectedFilter));
 button.disabled=true;host.textContent='Consultando contatos do Diretório…';
 try{
  const rows=await window.DCS_BACKEND.listAuthorities();
  if(!host.isConnected||B()?.S?.ev!==eventId||B()?.S?.tb!=='participantes'||!live()||!editable(ev)||guestFilter!==selectedFilter)return;
  const byId=new Map(rows.map(x=>[String(x.id),x]));
  const emails=new Map(),missing=[];
  for(const p of people){
   const email=String(byId.get(String(p.authority_id))?.email||'').trim();
   if(!/^[^\s@;,<>]+@[^\s@;,<>]+\.[^\s@;,<>]+$/.test(email)){missing.push(p.full_name);continue;}
   emails.set(email.toLowerCase(),email);
  }
  const text=[...emails.values()].join('; ')+(emails.size?';':'');
  host.innerHTML='<p>'+emails.size+' endereço(s) único(s) · '+missing.length+' participante(s) sem endereço utilizável. Recusas excluídas.</p>'+
   '<textarea class="fi" id="guest-mail-text" readonly rows="4" aria-label="Lista de e-mails para Outlook">'+esc(text)+'</textarea>'+
   (emails.size?'<button class="btn pri" type="button" data-guest-copy>Copiar para Outlook</button>':'')+
   (missing.length?'<p class="gab-hint">Conferir contatos de: '+esc(missing.join(', '))+'</p>':'')+'<p class="gab-hint">E-mails cadastrados não são necessariamente verificados. Para convites coletivos, confira o uso de Cco conforme o procedimento institucional.</p>';
 }catch(e){if(host.isConnected)host.textContent='Não foi possível consultar os contatos: '+e.message;}
 finally{if(button.isConnected)button.disabled=false;}
}
function inviteLog(p){
 return String(p.notes||'').split('\n').filter(line=>/^\[Convite manual\] /.test(line));
}
function inviteFollowup(p){
 const entries=inviteLog(p),last=entries.at(-1);
 return '<div style="margin-top:8px"><small>'+esc(last||'Nenhum envio manual registrado')+'</small>'+
 (entries.length?'<small>'+entries.length+' registro(s) de envio/reenvio</small>':'')+'</div>';
}
function openInviteLog(eventId,personId){
 const ev=B()?.E?.find(e=>e.id===eventId),p=current(eventId).participants.find(x=>x.id===personId&&x.active!==false);
 if(!ev||!p||!editable(ev))return;
 const operator=$('.me b')?.textContent?.trim()||'';
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 $('#ov').innerHTML='<div class="bk" data-close></div><form class="card md" id="invite-log-form" role="dialog" aria-modal="true" aria-label="Registrar envio manual"><h2>Registrar envio manual</h2><p>'+esc(p.full_name)+'</p>'+
 '<input type="hidden" name="event_id" value="'+esc(eventId)+'"><input type="hidden" name="person_id" value="'+esc(personId)+'">'+
 '<label>Tipo<select class="fi" name="kind"><option value="Envio">Envio inicial</option><option value="Reenvio">Reenvio</option><option value="Lembrete">Lembrete</option></select></label>'+
 '<label>Data do envio<input class="fi" type="date" name="date" value="'+esc(today)+'" max="'+esc(today)+'" required></label>'+
 '<label>Responsável declarado<input class="fi" name="operator" maxlength="100" required value="'+esc(operator)+'"></label>'+
 '<label><input type="checkbox" name="ack" required> Confirmo que o envio foi realizado fora do HUB.</label>'+
 '<p class="gab-hint">O registro é acrescentado às observações compartilhadas do participante. Não altera a situação de presença e não comprova entrega.</p><div class="hub-actions"><button class="btn" type="button" data-close>Cancelar</button><button class="btn pri" type="submit">Registrar</button></div></form>';
}
async function saveInviteLog(form){
 const f=new FormData(form),eventId=String(f.get('event_id')),personId=String(f.get('person_id'));
 const ev=B()?.E?.find(e=>e.id===eventId);
 if(!ev||!editable(ev)||!f.has('ack'))throw Error('Confirme o envio e verifique a permissão');
 const date=String(f.get('date')||''),kind=String(f.get('kind')),operator=String(f.get('operator')||'').trim().replace(/\s+/g,' ');
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||date>today||!['Envio','Reenvio','Lembrete'].includes(kind)||!operator||operator.length>100)throw Error('Confira os dados do envio');
 if(live())await ensure(eventId,true);
 const p=current(eventId).participants.find(x=>x.id===personId&&x.active!==false);
 if(!p)throw Error('Participante indisponível');
 const line='[Convite manual] '+date.split('-').reverse().join('/')+' · '+kind+' · '+operator;
 const notes=[String(p.notes||'').trim(),line].filter(Boolean).join('\n');
 if(notes.length>1000)throw Error('Limite de observações atingido. Preserve o histórico antes de editar; nenhum registro foi gravado.');
 if(live()){await window.DCS_BACKEND.updateEventParticipant(personId,{notes});await ensure(eventId,true);}
 else p.notes=notes;
 B().closeOv();B().rr();B().toast('Envio manual registrado');
}
function arrival(p){
 const lines=String(p.notes||'').split('\n').filter(x=>x.startsWith('[Chegada manual] '));
 return lines.at(-1)||'';
}
function dayOperation(ev,people){
 const sorted=[...people].sort((a,b)=>Number(!arrival(a))-Number(!arrival(b))||a.full_name.localeCompare(b.full_name,'pt-BR'));
 const checks=(ev.chk||[]).filter(c=>c.applicable!==false&&!c.d);
 return '<details class="gab-protocol-panel" style="margin-bottom:12px"><summary style="cursor:pointer;font-weight:700">Operação no dia do evento</summary><p><b>'+esc(ev.t)+'</b> · '+esc(ev.loc||'Local a definir')+' · '+esc(new Date(ev.d).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'}))+'</p><p class="gab-hint">Chegadas declaradas: '+people.filter(p=>arrival(p)&&!arrival(p).includes(' · Cancelada · ')).length+' · Providências abertas: '+checks.length+'. Chegada não altera confirmação do convite.</p><div class="hub-actions" style="flex-wrap:wrap"><button type="button" class="btn" data-gab-jump="docs">Arquivos do evento</button><button type="button" class="btn" data-gab-jump="chk">Checklist final</button></div><div style="margin-top:12px">'+sorted.map(p=>{
 const last=arrival(p),present=last&&!last.includes(' · Cancelada · ');
 return '<div class="gab-protocol-row" style="flex-wrap:wrap"><div style="min-width:0;flex:1"><b>'+esc(p.full_name)+'</b><small>'+esc([p.role_title,p.represented_for?'Representa: '+p.represented_for:'',p.participation==='mesa'?'Mesa: '+(p.protocol_order||'a definir'):''].filter(Boolean).join(' · '))+'</small><small>'+esc(present?last:'Sem chegada registrada')+'</small></div>'+
 (editable(ev)?'<button class="btn'+(present?'':' pri')+'" type="button" data-day-arrival="'+esc(p.id)+'" data-day-event="'+esc(ev.id)+'">'+(present?'Desfazer chegada':'Registrar chegada')+'</button>':'')+'</div>';
 }).join('')+(people.length?'':'<p class="gab-hint">Nenhum participante cadastrado.</p>')+'</div><p class="gab-hint">Registros operacionais nas observações compartilhadas. Confira a composição da mesa com o Cerimonial.</p></details>';
}
async function recordArrival(eventId,personId,btn){
 const ev=B()?.E?.find(e=>e.id===eventId);if(!ev||!editable(ev))return;
 const original=current(eventId).participants.find(x=>x.id===personId&&x.active!==false);if(!original)return;
 const old=arrival(original),undo=!!old&&!old.includes(' · Cancelada · ');
 if(!window.confirm((undo?'Desfazer registro de chegada de ':'Registrar chegada de ')+original.full_name+'?'))return;
 btn.disabled=true;
 try{
  if(live())await ensure(eventId,true);
  const p=current(eventId).participants.find(x=>x.id===personId&&x.active!==false);
  if(!p||arrival(p)!==old)throw Error('Registro alterado. Atualize a ficha e tente novamente.');
  const operator=($('.me b')?.textContent?.trim()||'Operador').replace(/\s+/g,' ').slice(0,100);
  const timestamp=new Date().toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'});
  const line='[Chegada manual] '+timestamp+' · '+(undo?'Cancelada':'Registrada')+' · '+operator;
  const notes=[String(p.notes||'').trim(),line].filter(Boolean).join('\n');
  if(notes.length>1000)throw Error('Limite de observações atingido; nenhuma alteração gravada.');
  if(live()){await window.DCS_BACKEND.updateEventParticipant(personId,{notes});await ensure(eventId,true);}else p.notes=notes;
  if(B()?.S?.ev===eventId&&B()?.S?.tb==='participantes')B().rr();
  B().toast(undo?'Chegada desfeita':'Chegada registrada');
 }catch(e){B().toast(e.message);}finally{if(btn.isConnected)btn.disabled=false;}
}

// Plenário Virtual: planejamento local, sem gravar uma segunda composição no banco.
const jkPlans=new Map();
let jkOwner=null;
function jkSessionKey(signedIn,real,userId,demoEmail){
 if(!signedIn)return null;
 if(real)return userId?'real:'+userId:null;
 return demoEmail?'demo:'+demoEmail:null;
}
function jkSession(){
 const owner=jkSessionKey(!!B()?.S?.in,live(),window.DCS_BACKEND?.currentUserId?.(),window.DCS_DEMO_AUTH?.currentEmail?.());
 if(owner!==jkOwner){jkPlans.clear();jkOwner=owner;}
 return owner;
}
function jkCanEdit(ev){return !!jkSession()&&!!B()?.S?.role&&editable(ev);}
function jkFindPerson(person,query){
 const fold=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const q=fold(query);
 return !q||fold([person.full_name,person.role_title,person.organization].filter(Boolean).join(' ')).includes(q);
}
const jkAreas=[['MS','Mesa superior'],['MI','Mesa inferior'],['TH','Tribuna de honra']];
const venueVisuals=[
 ['jk','juscelino kubitschek','Plenário Virtual JK'],
 ['bonifacio','jose bonifacio','Plenário José Bonifácio'],
 ['tiradentes','tiradentes','Plenário Tiradentes'],
 ['dom-pedro','dom pedro i','Plenário Dom Pedro I'],
 ['teotonio','teotonio vilela','Auditório Teotônio Vilela'],
 ['montoro','franco montoro','Auditório Franco Montoro'],
 ['kobayashi','paulo kobayashi','Auditório Paulo Kobayashi']
];
function jkVenueProfile(ev){
 const raw=String(ev?.loc||'').trim(),name=raw.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
 const found=venueVisuals.find(([id,term])=>name===term||name==='plenario '+term||name==='auditorio '+term||(id==='jk'&&['jk','plenario jk','plenario juscelino'].includes(name)));
 if(found)return {id:found[0],title:found[2],tribute:found[0]==='jk'};
 if(/^(auditorio|plenario)(\s|$)/.test(name))return {id:'standard',title:raw,tribute:false};
 return null;
}
function jkHasTribune(p){return p?.profile?.tribute!==false;}
function jkVisibleAreas(p){return jkHasTribune(p)?jkAreas:[['MI','Mesa principal']];}
function jkNormalizeVenue(p,profile){
 if(!profile)return false;
 const changed=p.profile&&p.profile.id!==profile.id;
 p.profile=profile;
 if(changed){p.undo=[];p.redo=[];p.selected='';p.personSelected='';}
 if(profile.tribute)return false;
 const removed=Object.keys(p.seats).filter(k=>/^(MS|TH)-/.test(k));
 const had=p.active.MS.length>0||p.active.TH.length>0||removed.length>0||!!p.presidency.MS;
 if(had){for(const area of ['MS','TH']){p.active[area]=[];p.counts[area]=0;}for(const k of removed)delete p.seats[k];p.presidency.MS='';p.undo=[];p.redo=[];p.selected='';p.personSelected='';p.venueNotice=removed.length;}
 return had;
}
function jkAvailableTemplates(p){return jkHasTribune(p)?jkTemplates:[...jkTemplates.filter(m=>m.id==='compacta'||m.id==='ampliada'),{id:'estendida',label:'Mesa estendida',counts:{MS:0,MI:15,TH:0}}];}
const jkCode=(area,i)=>area+'-'+String(i+1).padStart(2,'0');
function jkResize(plan,area,count){
 if(!jkVisibleAreas(plan).some(([a])=>a===area))return;
 const max=area==='TH'?17:30;const n=Math.max(0,Math.min(max,Math.trunc(Number(count)||0)));
 plan.counts[area]=n;
 plan.active[area]=Array.from({length:n},(_,i)=>jkCode(area,i));
 for(const key of Object.keys(plan.seats))if(key.startsWith(area+'-')&&!plan.active[area].includes(key))delete plan.seats[key];
}
const jkTemplates=[
 {id:'compacta',label:'Mesa compacta',counts:{MS:0,MI:5,TH:0}},
 {id:'ampliada',label:'Mesa ampliada',counts:{MS:0,MI:9,TH:0}},
 {id:'dupla',label:'Duas mesas',counts:{MS:5,MI:9,TH:0}},
 {id:'completa',label:'Com tribuna',counts:{MS:5,MI:9,TH:17}}
];
function jkTemplatePreview(p,model){
 const active=Object.fromEntries(jkAreas.map(([a])=>[a,Array.from({length:model.counts[a]},(_,i)=>jkCode(a,i))])),keys=Object.values(active).flat();
 const kept=Object.entries(p.seats).filter(([k])=>keys.includes(k)),released=Object.entries(p.seats).filter(([k])=>!keys.includes(k));
 return {active,kept,released,total:keys.length,identical:jkAreas.every(([a])=>p.active[a].length===active[a].length&&p.active[a].every(k=>active[a].includes(k)))};
}
function jkApplyTemplate(p,id){
 const model=jkAvailableTemplates(p).find(x=>x.id===id);if(!model)return false;
 const next=jkTemplatePreview(p,model);if(next.identical)return false;
 jkChange(p,()=>{p.active=next.active;p.counts={...model.counts};p.seats=Object.fromEntries(next.kept);
 for(const a of ['MS','MI'])if(!p.active[a].includes(p.presidency[a]))p.presidency[a]='';
 p.selected='';p.personSelected='';});
 return true;
}
function jkTemplateCards(p){
 return '<div class="jk-template-grid">'+jkAvailableTemplates(p).map(m=>{
 const x=jkTemplatePreview(p,m),mini=jkVisibleAreas(p).map(([a])=>'<div class="jk-template-mini-row" data-area="'+a+'">'+(m.counts[a]?Array.from({length:m.counts[a]},()=>'<i></i>').join(''):'<span>—</span>')+'</div>').join('');
 return '<button type="button" class="jk-template-card" data-jk-template="'+m.id+'" '+(x.identical?'disabled':'')+'><div class="jk-template-mini" aria-hidden="true">'+mini+'</div><b>'+m.label+'</b><small>'+(jkHasTribune(p)?m.counts.MS+' superior · '+m.counts.MI+' inferior · '+m.counts.TH+' tribuna':m.counts.MI+' lugares na mesa')+'</small><span>'+ (x.identical?'Configuração atual':x.total+' lugares'+(x.released.length?' · '+x.released.length+' voltarão à lista':''))+'</span></button>';}).join('')+'</div>';
}
function jkMove(plan,person,seat){
 if(!jkVisibleAreas(plan).some(([a])=>plan.active[a].includes(seat))||!person)return false;
 const old=Object.keys(plan.seats).find(k=>plan.seats[k]===person),other=plan.seats[seat];
 if(old===seat)return true;
 if(old){if(other)plan.seats[old]=other;else delete plan.seats[old];}
 plan.seats[seat]=person;return true;
}
function jkPlan(ev,people){
 jkSession();
 if(!jkPlans.has(ev.id)){
  const p={profile:jkVenueProfile(ev),counts:{MS:0,MI:0,TH:0},active:{MS:[],MI:[],TH:[]},seats:{},selected:'',personSelected:'',view:'publico',query:'',expanded:false,zoom:100,revision:0,loaded:!live(),loading:false,saving:false,loadError:'',savedSnapshot:null,drafts:{},overrides:{},excluded:[],presidency:{MS:'',MI:''},undo:[],redo:[]};
  const mesa=people.filter(x=>x.active!==false&&x.participation==='mesa'&&x.invitation_status!=='declined');
  jkResize(p,'MI',Math.min(30,mesa.length));mesa.slice(0,30).forEach((x,i)=>p.seats[jkCode('MI',i)]=x.id);jkPlans.set(ev.id,p);p.savedSnapshot=jkSnapshot(p);if(live())Promise.resolve().then(()=>jkLoad(ev,p));
 }
 const p=jkPlans.get(ev.id);jkNormalizeVenue(p,jkVenueProfile(ev));return p;
}
function jkSnapshot(p){return JSON.stringify({counts:p.counts,active:p.active,seats:p.seats,presidency:p.presidency,drafts:p.drafts,overrides:p.overrides,excluded:p.excluded||[]});}
function jkChange(p,fn){p.undo.push(jkSnapshot(p));if(p.undo.length>50)p.undo.shift();p.redo=[];fn();}
function jkRestore(p,from,to){if(!p[from].length)return;p[to].push(jkSnapshot(p));Object.assign(p,JSON.parse(p[from].pop()));p.selected='';p.personSelected='';}
function jkValidateLayout(x){
 if(!x||typeof x!=='object'||!x.active||!x.seats||!x.presidency||!x.drafts||!x.overrides)return false;
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
 if(![x.active,x.seats,x.presidency,x.drafts,x.overrides].every(obj))return false;
 const keys=[];
 for(const [area] of jkAreas){const list=x.active[area],max=area==='TH'?17:30;if(!Array.isArray(list)||list.length>max||new Set(list).size!==list.length||list.some(k=>!Array.from({length:max},(_,i)=>jkCode(area,i)).includes(k)))return false;keys.push(...list);}
 const ids=Object.values(x.seats);
 if(Object.keys(x.seats).some(k=>!keys.includes(k))||ids.some(id=>typeof id!=='string'||!id||id.length>150)||new Set(ids).size!==ids.length)return false;
 for(const a of ['MS','MI'])if(x.presidency[a]&&(!x.active[a].includes(x.presidency[a])))return false;
 if(x.excluded!==undefined&&(!Array.isArray(x.excluded)||x.excluded.length>500||new Set(x.excluded).size!==x.excluded.length||x.excluded.some(id=>typeof id!=='string'||!id||id.length>150||ids.includes(id))))return false;
 const validName=p=>obj(p)&&typeof p.full_name==='string'&&p.full_name.trim().length>=2&&p.full_name.length<=200&&typeof p.role_title==='string'&&p.role_title.length<=180;
 if(Object.keys(x.drafts).length>200||Object.keys(x.overrides).length>200||Object.entries(x.drafts).some(([id,p])=>!/^jk-draft-[a-zA-Z0-9-]+$/.test(id)||p.id!==id||!validName(p))||Object.entries(x.overrides).some(([id,p])=>!validName(p)))return false;
 return true;
}
function jkApplyLayout(p,x){
 if(!jkValidateLayout(x))throw Error('Composição salva inválida');
 const clean=JSON.parse(JSON.stringify(x));
 p.active=Object.fromEntries(jkAreas.map(([a])=>[a,clean.active[a]]));p.counts=Object.fromEntries(jkAreas.map(([a])=>[a,p.active[a].length]));
 p.seats=Object.fromEntries(Object.entries(clean.seats));p.presidency={MS:clean.presidency.MS||'',MI:clean.presidency.MI||''};
 p.drafts=Object.fromEntries(Object.entries(clean.drafts).map(([id,v])=>[id,{id,full_name:v.full_name,role_title:v.role_title,active:true,invitation_status:'to_confirm',participation:'mesa',localDraft:true}]));
 p.overrides=Object.fromEntries(Object.entries(clean.overrides).map(([id,v])=>[id,{full_name:v.full_name,role_title:v.role_title}]));
 p.excluded=clean.excluded||[];p.undo=[];p.redo=[];p.selected='';p.personSelected='';
}
function jkCurrent(ev,p,owner){return jkSession()===owner&&jkPlans.get(ev.id)===p;}
async function jkLoad(ev,p,force=false){
 if(!live()||p.loading||p.saving)return;
 const owner=jkSession();if(!owner)return;
 if(force&&p.loaded&&jkSnapshot(p)!==p.savedSnapshot&&!confirm('Descartar as alterações locais e carregar a composição salva?'))return;
 p.loading=true;p.loadError='';
 try{
  const row=await window.DCS_BACKEND.getJkPlan(ev.id);
  if(!jkCurrent(ev,p,owner))return;
  if(row){jkApplyLayout(p,row.layout);p.revision=row.revision;}
  else if(force&&p.revision){throw Error('Composição não encontrada; recarregue a página.');}
  p.loaded=true;p.savedSnapshot=jkSnapshot(p);jkNormalizeVenue(p,jkVenueProfile(ev));
 }catch(err){if(jkCurrent(ev,p,owner)){p.loadError=String(err.message||err);B().toast('Não foi possível carregar a composição.');}}
 finally{if(jkCurrent(ev,p,owner)){p.loading=false;refreshView(ev.id);}}
}
async function jkSave(ev,p){
 if(!jkCanEdit(ev)||p.loading||p.saving||!p.loaded)return;
 const profile=jkVenueProfile(ev);if(!profile)return;jkNormalizeVenue(p,profile);const snapshot=jkSnapshot(p),layout=JSON.parse(snapshot);if(!jkValidateLayout(layout)||(!profile.tribute&&(layout.active.TH.length||layout.active.MS.length||layout.presidency.MS))){B().toast('Confira os dados do mapa antes de salvar.');return;}
 if(!live()){p.savedSnapshot=snapshot;B().toast('Composição mantida nesta sessão demonstrativa');refreshView(ev.id);return;}
 const owner=jkSession();p.saving=true;refreshView(ev.id);
 try{
  const row=await window.DCS_BACKEND.saveJkPlan(ev.id,layout,p.revision);
  if(!jkCurrent(ev,p,owner))return;
  p.revision=row.revision;p.savedSnapshot=snapshot;p.venueNotice=0;B().toast('Composição salva no evento');
 }catch(err){if(jkCurrent(ev,p,owner))B().toast('Não foi possível salvar: '+err.message);}
 finally{if(jkCurrent(ev,p,owner)){p.saving=false;refreshView(ev.id);}}
}
function jkPrintData(ev,p,people,isSaved,generatedAt=new Date()){
 const eligible=jkPeople(p,people),byId=new Map(eligible.map(x=>[x.id,x])),assigned=new Set();
 const areas=jkVisibleAreas(p).map(([area,label])=>({area,label,seats:jkSeatOrder(p,area).map(code=>{
  const active=p.active[area].includes(code),person=active?byId.get(p.seats[code]):null;
  if(person)assigned.add(person.id);
  return {code,active,person:person?{name:person.full_name,role:person.role_title||'',status:person.invitation_status==='confirmed'?'Confirmada':'A confirmar'}:null,president:active&&p.presidency[area]===code};
 })}));
 const active=areas.flatMap(a=>a.seats).filter(x=>x.active),occupied=active.filter(x=>x.person).length;
 const date=v=>{if(!v)return '';const d=new Date(v);return Number.isFinite(d.getTime())?d.toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}):'';};
 return {title:ev.t||'Evento',venue:ev.loc||'Plenário JK',visualTitle:p.profile?.title||'Plenário Virtual JK',tribute:jkHasTribune(p),requester:ev.requester_name||'',start:date(ev.d),end:date(ev.de),generated:date(generatedAt),isSaved:!!isSaved,revision:isSaved?p.revision:0,view:p.view==='mesa'?'mesa':p.view==='superior'?'superior':'publico',areas,active:active.length,occupied,free:active.length-occupied,waiting:eligible.filter(x=>!assigned.has(x.id)).map(x=>({name:x.full_name,role:x.role_title||'',status:x.invitation_status==='confirmed'?'Confirmada':'A confirmar'}))};
}
function jkPrintHtml(d){
 const orientation=d.view==='mesa'?'Vista da mesa':d.view==='superior'?'Vista superior':'Vista do público';
 const row=(area)=>'<section class="map-zone map-'+area.area+'"><h2>'+esc(area.label)+'</h2><div class="map-cells" style="--n:'+Math.max(1,area.area==='TH'?3:area.seats.length)+'">'+(area.seats.length?area.seats.map(s=>'<div class="map-seat '+(!s.active?'off':s.person?s.person.status==='Confirmada'?'confirmed':'pending':'free')+(s.president?' president':'')+'"><b>'+esc(s.code)+'</b>'+(s.president?'<i>★</i>':'')+'</div>').join(''):'<span class="none">Sem lugares</span>')+'</div></section>';
 const ordered=d.tribute?(d.view==='mesa'?['MI','MS']:['MS','MI']):['MI'];
 const main='<div class="print-mesas">'+ordered.map(a=>row(d.areas.find(x=>x.area===a))).join('')+'</div>';
 const tribune=d.tribute?row(d.areas.find(a=>a.area==='TH')):'';
 const table=(area)=>{const rows=area.seats.filter(s=>s.active);return '<section class="roster-zone"><h3>'+esc(area.label)+' · '+rows.length+' lugares</h3>'+(rows.length?'<table><thead><tr><th>Assento</th><th>Nome completo</th><th>Cargo / função</th><th>Situação</th></tr></thead><tbody>'+rows.map(s=>'<tr><td><b>'+esc(s.code)+'</b>'+(s.president?'<small>Presidência</small>':'')+'</td><td>'+esc(s.person?.name||'— Livre —')+'</td><td>'+esc(s.person?.role||'')+'</td><td>'+esc(s.person?.status||'Livre')+'</td></tr>').join('')+'</tbody></table>':'<p>Sem lugares configurados.</p>')+'</section>';};
 const waiting=d.waiting.length?'<section class="roster-zone"><h3>Sem assento · '+d.waiting.length+'</h3><table><thead><tr><th>Nome completo</th><th>Cargo / função</th><th>Situação</th></tr></thead><tbody>'+d.waiting.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.role)+'</td><td>'+esc(x.status)+'</td></tr>').join('')+'</tbody></table></section>':'';
 const status=d.isSaved?'Composição salva · Revisão '+d.revision:'Rascunho não salvo';
 const metadata='<div class="meta"><span><b>Local</b> '+esc(d.venue)+'</span><span><b>Início</b> '+esc(d.start||'A definir')+'</span><span><b>Término</b> '+esc(d.end||'A definir')+'</span>'+(d.requester?'<span><b>Solicitante</b> '+esc(d.requester)+'</span>':'')+'</div>';
 return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mapa — '+esc(d.title)+'</title><style>'+jkPrintCss()+'</style></head><body data-mode="both"><div class="print-toolbar"><label for="print-mode">Imprimir</label><select id="print-mode"><option value="both">Mapa e relação</option><option value="map">Somente mapa</option><option value="roster">Somente relação</option></select><button id="print">Imprimir / salvar PDF</button></div><main><header><div class="eyebrow">DCS HUB · CERIMONIAL</div><h1>'+esc(d.title)+'</h1><p class="subtitle">'+esc(d.visualTitle)+' — Composição de lugares</p>'+metadata+'<div class="status">'+esc(status)+' · Gerado em '+esc(d.generated)+'</div></header><section class="map-page"><div class="summary"><b>'+d.occupied+' ocupados</b><b>'+d.free+' livres</b><b>'+d.waiting.length+' sem assento</b><span>'+esc(orientation)+'</span></div><div class="print-scene '+esc(d.view)+(d.tribute?'':' no-tribute')+'"><div class="stage">TELÃO / FUNDO DO PLENÁRIO</div><div class="print-layout">'+(d.view==='mesa'?tribune+main:main+tribune)+'</div><div class="audience">ÁREA DO PÚBLICO</div></div><div class="legend"><span class="confirmed">Confirmada</span><span class="pending">A confirmar</span><span class="free">Livre</span><span class="off">Desativado</span><span class="president">★ Presidência</span></div><p class="note">Mapa conceitual, sem escala física. Consulte a relação de assentos e confira a precedência e a montagem oficial.</p></section><section class="roster-page"><h2>Relação de autoridades e lugares</h2><p class="subtitle">'+esc(d.title)+' · '+esc(orientation)+' · '+esc(status)+'</p>'+d.areas.map(table).join('')+waiting+'<p class="note">Uso operacional do Cerimonial. Não substitui a nominata oficial.</p></section></main></body></html>';
}
function jkPrintCss(){return `*{box-sizing:border-box}body{font:12px Arial,sans-serif;color:#203647;margin:0;background:#eef0f2}main{max-width:1120px;margin:18px auto;padding:24px;background:white}header{border-top:5px solid #234b73;border-bottom:1px solid #9ba7b1;padding:12px 0}.eyebrow{font-size:10px;letter-spacing:1.4px;font-weight:bold;color:#234b73}h1{font-size:21px;margin:7px 0;overflow-wrap:anywhere}.subtitle{font-size:12px;color:#4e6070;margin:5px 0 10px;overflow-wrap:anywhere}.meta{display:flex;flex-wrap:wrap;gap:5px 18px;margin:9px 0}.meta span{overflow-wrap:anywhere}.status{font-size:11px;font-weight:bold;color:#344b5c}.print-toolbar{display:flex;gap:8px;align-items:center;justify-content:flex-end;padding:12px;position:sticky;top:0;background:#eef0f2;border-bottom:1px solid #bbc2c9}button,select{font:inherit;padding:9px;border:1px solid #9ba7b1;border-radius:5px}button{background:#234b73;color:white;cursor:pointer}.summary{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin:10px 0}.summary span{margin-left:auto}.print-scene{border:1px solid #b5b8b3;padding:8px;background:#f2f1ec;border-radius:6px;display:flex;flex-direction:column;gap:6px}.stage,.audience{background:#dee3e5;text-align:center;font-size:10px;font-weight:bold;letter-spacing:1px;padding:7px;border:1px solid #b4c0c7}.print-layout{display:grid;grid-template-columns:minmax(0,1fr) 21%;gap:8px;align-items:start}.print-scene.mesa .print-layout{grid-template-columns:21% minmax(0,1fr)}.print-scene.no-tribute .print-layout{grid-template-columns:minmax(0,1fr)}.print-scene.mesa .stage{order:3}.print-scene.mesa .audience{order:-1}.print-mesas{display:grid;gap:8px}.map-zone{padding:5px;border:1px solid #aab4b7;background:white;border-radius:4px;min-width:0}.map-zone h2{font-size:10px;text-align:center;margin:3px 0 6px}.map-cells{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:3px}.map-seat{border:1px solid #9ca9a7;border-bottom:3px solid #999;border-radius:3px;text-align:center;padding:5px 0;min-height:28px;display:flex;flex-direction:column;justify-content:center;font-size:clamp(6px,.8vw,10px)}.map-seat.confirmed,.legend .confirmed{border-bottom-color:#27875d;background:#e5f2eb}.map-seat.pending,.legend .pending{border-bottom-color:#bc8b29;background:#fdf2da}.map-seat.free,.legend .free{background:#fff}.map-seat.off,.legend .off{background:#e1e1df;border-style:dashed;color:#58636b}.map-seat.president,.legend .president{outline:1px solid #b59454;background:#fbf4e4}.map-seat i{font-style:normal;color:#8a692c}.none{text-align:center;color:#60717c;padding:6px}.legend{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0;font-size:10px}.legend span{border:1px solid #aab4b7;border-bottom:3px solid #999;padding:4px 7px}.note{font-size:10px;color:#4e6070;margin:10px 0}.roster-page{margin-top:22px}.roster-page h2{font-size:16px;margin:8px 0}.roster-zone h3{font-size:13px;margin:12px 0 5px;break-after:avoid}.roster-zone p{font-size:11px}table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:11px}th,td{padding:6px 8px;border:1px solid #bec7cb;text-align:left;overflow-wrap:anywhere;vertical-align:top}th{background:#e6edf1;font-weight:bold}th:first-child{width:18%}th:last-child{width:19%}td small{display:block;font-size:10px;color:#8a692c}tr{break-inside:avoid}thead{display:table-header-group}body[data-mode=map] .roster-page,body[data-mode=roster] .map-page{display:none}@page{size:A4 landscape;margin:10mm}@media print{body{background:white;-webkit-print-color-adjust:exact;print-color-adjust:exact}main{padding:0;margin:0;max-width:none}.print-toolbar{display:none}.print-scene,.legend,.summary{break-inside:avoid}.map-seat{font-size:7px}.roster-page{margin:0;break-before:page}body[data-mode=roster] .roster-page{break-before:auto}header{break-inside:avoid}}@media screen and (max-width:650px){main{margin:0;padding:12px}.print-toolbar{justify-content:center}.map-seat{font-size:6px}.print-scene{min-width:650px}.map-page{overflow:auto}}`;}
function jkPrint(ev,p){
 if(!p.loaded)return;
 const d=jkPrintData(ev,p,current(ev.id).participants,live()&&p.revision&&jkSnapshot(p)===p.savedSnapshot);
 const win=window.open('','_blank');if(!win){B().toast('Permita a abertura de janelas para imprimir.');return;}win.opener=null;
 win.document.open();win.document.write(jkPrintHtml(d));win.document.close();
 win.document.getElementById('print-mode')?.addEventListener('change',e=>{win.document.body.dataset.mode=e.target.value;});
 win.document.getElementById('print')?.addEventListener('click',()=>win.print());
}
function jkSeatOrder(p,area){
 const keys=area==='TH'?Array.from({length:17},(_,i)=>jkCode(area,i)):[...p.active[area]].sort();
 return p.view==='mesa'?keys.reverse():keys;
}
function jkSetPresident(p,seat){
 const area=String(seat||'').split('-')[0];
 if(!['MS','MI'].includes(area)||!jkVisibleAreas(p).some(([a])=>a===area)||!p.active[area].includes(seat))return false;
 p.presidency[area]=p.presidency[area]===seat?'':seat;return true;
}
function jkPeople(p,people){
 return [...people.filter(x=>x.active!==false&&x.invitation_status!=='declined'&&!(p.excluded||[]).includes(x.id)).map(x=>({...x,...(p.overrides?.[x.id]||{})})),...Object.values(p.drafts||{})];
}
function jkUnseat(p,seat){
 if(!Object.values(p.active).flat().includes(seat)||!p.seats[seat])return false;
 jkChange(p,()=>{delete p.seats[seat];p.selected='';p.personSelected='';});
 return true;
}
function jkRemovePerson(p,people,id){
 if(!jkPeople(p,people).some(x=>x.id===id))return false;
 if(!Object.hasOwn(p.drafts,id)&&(p.excluded||[]).length>=500)return false;
 jkChange(p,()=>{
  for(const k of Object.keys(p.seats))if(p.seats[k]===id)delete p.seats[k];
  if(Object.hasOwn(p.drafts,id))delete p.drafts[id];
  else{p.excluded=[...new Set([...(p.excluded||[]),id])];delete p.overrides[id];}
  p.selected='';p.personSelected='';
 });return true;
}
function jkRestorePerson(p,id){
 if(!(p.excluded||[]).includes(id))return false;
 jkChange(p,()=>{p.excluded=p.excluded.filter(v=>v!==id);});return true;
}
function jkRemoveSeat(p,seat){
 const area=String(seat||'').split('-')[0];
 if(!jkAreas.some(([a])=>a===area)||!p.active[area].includes(seat)||p.seats[seat])return false;
 jkChange(p,()=>{p.active[area]=p.active[area].filter(k=>k!==seat);p.counts[area]=p.active[area].length;if(p.presidency[area]===seat)p.presidency[area]='';p.selected='';p.personSelected='';});return true;
}
function jkQuickSave(p,people,seat,id,name,role,newId){
 name=String(name||'').trim();role=String(role||'').trim();
 if(name.length<2||name.length>200||role.length>180)return false;
 if(seat&&!jkVisibleAreas(p).some(([a])=>p.active[a].includes(seat)))return false;
 if(id&&!jkPeople(p,people).some(x=>x.id===id))return false;
 if(seat&&id&&p.seats[seat]!==id)return false;
 if(!id&&seat&&p.seats[seat]&&jkPeople(p,people).some(x=>x.id===p.seats[seat]))return false;
 jkChange(p,()=>{
  if(id){if(p.drafts[id])Object.assign(p.drafts[id],{full_name:name,role_title:role});else p.overrides[id]={full_name:name,role_title:role};}
  else{p.drafts[newId]={id:newId,full_name:name,role_title:role,active:true,invitation_status:'to_confirm',participation:'mesa',localDraft:true};if(seat)jkMove(p,newId,seat);}
 });
 return true;
}
function jkBatchParse(text){
 const rows=[],errors=[],fold=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const lines=String(text||'').split(/\r?\n/);
 if(lines.length>300||String(text||'').length>60000)return {rows,errors:['Limite: 300 linhas ou 60 mil caracteres.']};
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim();if(!line)continue;
  const sep=line.includes('\t')?'\t':line.includes(';')?';':line.includes('|')?'|':null;
  const parts=sep?line.split(sep):[line],name=parts.shift().trim(),role=parts.join(sep||'').trim();
  if(!rows.length&&['nome','nome completo','autoridade'].includes(fold(name))&&['cargo','cargo / funcao','cargo ou funcao','funcao','cargo/funcao'].includes(fold(role)))continue;
  if(name.length<2||name.length>200||role.length>180){errors.push('Linha '+(i+1)+': confira nome e cargo.');continue;}
  rows.push({name,role,line:i+1});
 }
 return {rows,errors};
}
function jkBatchPreview(p,people,text,area){
 const parsed=jkBatchParse(text),norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLowerCase(),key=(n,r)=>JSON.stringify([norm(n),norm(r)]);
 const existing=new Set(jkPeople(p,people).map(x=>key(x.full_name,x.role_title))),accepted=[],duplicates=[];
 for(const row of parsed.rows){const k=key(row.name,row.role);if(existing.has(k)){duplicates.push(row);continue;}existing.add(k);accepted.push(row);}
 const cap=Math.max(0,200-Object.keys(p.drafts||{}).length);
 if(accepted.length>cap)parsed.errors.push('O mapa suporta até 200 pessoas incluídas manualmente. Restam '+cap+' vagas para cadastro.');
 const free=jkVisibleAreas(p).some(([a])=>a===area)?p.active[area].filter(k=>!p.seats[k]).sort():[];
 return {...parsed,accepted,duplicates,free,seated:Math.min(free.length,accepted.length)};
}
function jkBatchApply(p,people,text,area,newId){
 const result=jkBatchPreview(p,people,text,area);
 if(result.errors.length||!result.accepted.length)return {ok:false,...result};
 const ids=result.accepted.map(()=>newId());
 if(new Set(ids).size!==ids.length||ids.some(id=>!/^jk-draft-[a-zA-Z0-9-]+$/.test(id)||Object.hasOwn(p.drafts,id)||people.some(x=>x.id===id)))return {ok:false,...result,errors:['Não foi possível gerar identificadores únicos.']};
 jkChange(p,()=>{result.accepted.forEach((row,i)=>{
  const id=ids[i];p.drafts[id]={id,full_name:row.name,role_title:row.role,active:true,invitation_status:'to_confirm',participation:'mesa',localDraft:true};
  if(result.free[i])p.seats[result.free[i]]=id;
 });p.selected='';p.personSelected='';p.query='';});
 return {ok:true,...result};
}
function jkZoom(value){const n=Number(value);return Number.isFinite(n)?Math.max(60,Math.min(180,Math.round(n/10)*10)):100;}
function jkFocused(ev){const state=B()?.S;return state?.route==='eventos'&&state.ev===ev.id&&state.tb==='participantes'&&state.jkFocus===ev.id;}
function jkExitFocus(){const state=B()?.S;if(!state?.jkFocus)return false;state.jkFocus=null;B().rr();requestAnimationFrame(()=>document.querySelector('[data-jk-full]')?.focus({preventScroll:true}));return true;}
function renderJkFocus(ev){const waiting=info(ev.id);return waiting||jkRender(ev,current(ev.id).participants);}
function jkSceneGeometry(p){
 const zoom=jkZoom(p.zoom||100),scale=zoom/100;
 const seatWidth=Math.round(128*scale),tributeWidth=Math.round(82*scale),gap=8;
 const maxSeats=Math.max(1,jkHasTribune(p)?p.active.MS.length:0,p.active.MI.length);
 const mesaWidth=Math.max(220,maxSeats*(seatWidth+gap)+24);
 const tribuneWidth=3*(tributeWidth+gap)+24;
 return {seatWidth,tributeWidth,mesaWidth,tribuneWidth,minWidth:mesaWidth+(jkHasTribune(p)?tribuneWidth:0)+42,view:['publico','mesa','superior'].includes(p.view)?p.view:'publico'};
}
function jkFirstFreeSeat(p){
 for(const [area] of jkVisibleAreas(p)){
  const seat=jkSeatOrder(p,area).find(k=>p.active[area].includes(k)&&!p.seats[k]);
  if(seat)return seat;
 }
 return '';
}
function jkMobileSeats(p,people,allowed){
 const byId=new Map(people.map(x=>[x.id,x]));
 const groups=jkVisibleAreas(p).map(([area,label])=>{
  const keys=jkSeatOrder(p,area).filter(k=>p.active[area].includes(k));
  if(!keys.length)return '';
  return '<section class="jk-mobile-seat-group"><h4>'+esc(label)+'</h4>'+keys.map(k=>{
   const person=byId.get(p.seats[k]),state=person?(person.invitation_status==='confirmed'?'Confirmada':'A confirmar'):'Livre';
   return '<article class="jk-mobile-seat" data-state="'+(person?'occupied':'empty')+'"><div><small>'+esc(k)+' · '+esc(state)+'</small><b>'+esc(person?.full_name||'Lugar livre')+'</b>'+(person?.role_title?'<small>'+esc(person.role_title)+'</small>':'')+'</div>'+
   (allowed?'<div class="jk-mobile-seat-actions"><button type="button" class="btn" data-jk-edit-seat="'+esc(k)+'">'+(person?'Editar':'+ Preencher')+'</button>'+(person?'<button type="button" class="btn" data-jk-move-person="'+esc(person.id)+'">Mover</button><button type="button" class="btn" data-jk-remove-menu="'+esc(k)+'">Retirar</button>':'')+'</div>':'')+'</article>';
  }).join('')+'</section>';
 }).join('');
 return '<details class="jk-mobile-list" data-detail-key="jk-mobile-list"><summary>Lista de lugares · edição por toque</summary><p class="mu">Os mesmos lugares do mapa. Não é necessário arrastar.</p>'+(groups||'<p class="mu">Configure os lugares antes de preencher.</p>')+'</details>';
}
function jkRender(ev,people){
 const profile=jkVenueProfile(ev);if(!profile)return '';
 const p=jkPlan(ev,people),allowed=jkCanEdit(ev)&&p.loaded&&!p.loading&&!p.saving,eligible=jkPeople(p,people),byId=new Map(eligible.map(x=>[x.id,x]));
 const active=Object.values(p.active).flat(),occupied=active.map(k=>p.seats[k]).filter(id=>byId.has(id)),view=p.view||'publico',focused=jkFocused(ev),zoom=jkZoom(p.zoom||100),geometry=jkSceneGeometry(p);
 const chosenPerson=byId.get(p.personSelected),chosenSeat=active.includes(p.selected)?p.selected:'',waiting=eligible.filter(x=>!occupied.includes(x.id)),excluded=people.filter(x=>x.active!==false&&x.invitation_status!=='declined'&&(p.excluded||[]).includes(x.id));
 const seat=(key)=>{const person=byId.get(p.seats[key]),on=active.includes(key),chosen=p.selected===key,president=Object.values(p.presidency||{}).includes(key);
  return '<div class="jk-seat-wrap"><button type="button" class="jk-seat" data-jk-seat="'+esc(key)+'" data-president="'+president+'" draggable="'+(allowed&&on&&!!person)+'" aria-pressed="'+chosen+'" '+(!allowed||!on?'disabled':'')+' data-state="'+(!on?'off':person?(person.invitation_status==='confirmed'?'confirmed':'pending'):'empty')+'" title="'+esc(person?person.full_name+' · '+(person.role_title||''):key)+'"><span class="jk-chair">'+(person?'<i class="jk-head"></i><i class="jk-body"></i>':'')+'</span><span class="jk-prism">'+esc(person?person.full_name:'Disponível')+'</span>'+(person?.role_title?'<span class="jk-role">'+esc(person.role_title)+'</span>':'')+''+(president?'<span class="jk-president-label">Presidência</span>':'')+'<small>'+esc(key)+(person?' · '+(person.invitation_status==='confirmed'?'Confirmada':'A confirmar'):on?' · Livre':' · Desativado')+'</small></button>'+(allowed&&on?'<div class="jk-seat-actions"><button type="button" class="jk-quick-edit" data-jk-edit-seat="'+esc(key)+'" aria-label="'+esc(person?'Editar '+person.full_name:'Adicionar nome e cargo em '+key)+'">'+(person?'✎ Editar':'+ Nome e cargo')+'</button>'+(person?'<button type="button" class="jk-quick-edit jk-move-control" data-jk-move-person="'+esc(person.id)+'" aria-label="'+esc('Mover '+person.full_name)+'">↔ Mover</button>':'')+(person?'<button type="button" class="jk-remove-control" data-jk-remove-menu="'+esc(key)+'" aria-label="'+esc('Retirar '+person.full_name)+'">− Retirar</button>':'<button type="button" class="jk-remove-control" data-jk-remove-seat="'+esc(key)+'" aria-label="'+esc('Remover lugar '+key)+'">− Lugar</button>')+'</div>':'')+'</div>';
 };
 const row=(a,label)=>'<section class="jk-row" data-jk-area="'+a+'"><h4><span>'+label+'</span><small>'+p.active[a].length+' lugares ativos</small> '+(allowed&&p.active[a].length<(a==='TH'?17:30)?'<button type="button" class="jk-add-seat" data-jk-add-seat="'+a+'" aria-label="Adicionar lugar em '+label+'">+ Lugar</button>':'')+'</h4><div class="jk-seats">'+(a!=='TH'&&!p.active[a].length?'<div class="jk-empty-zone">Sem lugares configurados</div>':jkSeatOrder(p,a).map(seat).join(''))+'</div></section>';
 return '<section class="gab-protocol-panel jk-panel'+(focused?' jk-focus-mode':'')+'" data-jk-event="'+esc(ev.id)+'" data-venue-visual="'+profile.id+'"><div class="jk-topbar"><div class="gab-protocol-head"><div><h3>'+esc(profile.title)+'</h3><p>'+esc(ev.t)+'</p></div><span class="pill">'+(p.loading?'Carregando…':p.saving?'Salvando…':p.loadError?'Consulta indisponível':live()&&p.revision&&jkSnapshot(p)===p.savedSnapshot?'Salvo no evento':'Rascunho da sessão')+'</span></div><details class="ui-help"><summary>Sobre o mapa</summary><p>Use Salvar composição para manter o mapa no evento na homologação. Alterações não salvas são descartadas ao sair; demonstração mantém apenas a sessão. Não alteram a precedência nem os materiais oficiais. Confira a montagem física.</p></details>'+
 '<div class="jk-savebar">'+(allowed?'<button type="button" class="btn pri" data-jk-save '+(live()&&p.revision&&jkSnapshot(p)===p.savedSnapshot?'disabled':'')+'>Salvar composição</button>':'')+(live()&&!p.loading&&!p.saving?'<button type="button" class="btn" data-jk-load>'+ (p.loadError?'Tentar carregar':'Carregar salva')+'</button>':'')+(p.loaded?'<button type="button" class="btn" data-jk-print>Imprimir / PDF</button>':'')+'<button type="button" class="btn" data-jk-full aria-pressed="'+!!focused+'">'+(focused?'⤢ Sair da tela cheia':'⤢ Tela cheia')+'</button>'+'</div>'+(p.loadError?'<p class="mu" role="alert">'+esc(p.loadError)+'</p>':'')+(p.venueNotice?'<p class="mu" role="status">'+p.venueNotice+' pessoa(s) voltaram à lista sem assento após adaptar a composição ao espaço. Salve para confirmar.</p>':'')+'</div>'+
 (allowed?'<details class="jk-template-picker" data-detail-key="jk-templates" '+(!active.length?'open':'')+'><summary>Modelos rápidos</summary>'+jkTemplateCards(p)+'<small class="mu">Sugestões editáveis, não capacidades oficiais.</small></details>':'')+
 '<details class="jk-config" '+(active.length?'':'open')+'><summary>Configurar lugares</summary><div class="jk-controls">'+jkVisibleAreas(p).map(([a,label])=>'<label>'+label+'<input class="fi" type="number" min="0" max="'+(a==='TH'?17:30)+'" data-jk-count="'+a+'" value="'+p.active[a].length+'" '+(!allowed?'disabled':'')+'></label>').join('')+'</div><p class="mu">'+(profile.tribute?'Mesas:':'Mesa:')+' limite de interface de 30 (não é capacidade física validada).'+(profile.tribute?' Tribuna: 17.':'')+'</p>'+
 (profile.tribute?'<details class="ui-help"><summary>Configurar os 17 assentos da tribuna</summary><div class="jk-toggle">'+Array.from({length:17},(_,i)=>{const k=jkCode('TH',i);return '<label><input type="checkbox" data-jk-toggle="'+k+'" '+(active.includes(k)?'checked':'')+' '+(!allowed?'disabled':'')+'>'+k+'</label>';}).join('')+'</div></details>':'')+'</details>'+
 '<div class="jk-metrics"><div><b>'+occupied.length+'</b><small>Acomodados</small></div><div><b>'+Math.max(0,active.length-occupied.length)+'</b><small>Lugares livres</small></div><div><b>'+eligible.filter(x=>!occupied.includes(x.id)).length+'</b><small>Sem assento</small></div></div>'+
 (allowed?'<div class="jk-quick-tools"><button type="button" class="btn pri" data-jk-next-free '+(!jkFirstFreeSeat(p)?'disabled':'')+'>+ Preencher lugar livre</button><button type="button" class="btn" data-jk-new-person>+ Pessoa sem assento</button><button type="button" class="btn" data-jk-batch>+ Colar lista</button><button type="button" class="btn" data-jk-action="undo" '+(!p.undo.length?'disabled':'')+'>↶ Desfazer</button><button type="button" class="btn" data-jk-action="redo" '+(!p.redo.length?'disabled':'')+'>↷ Refazer</button></div>':'')+
 jkMobileSeats(p,eligible,allowed)+
 '<div class="jk-viewbar" role="group" aria-label="Perspectiva do plenário">'+[['publico','Vista do público'],['mesa','Vista da mesa'],['superior','Vista superior']].map(([k,l])=>'<button type="button" class="btn" data-jk-view="'+k+'" aria-pressed="'+(view===k)+'">'+l+'</button>').join('')+'</div><div class="jk-zoom-bar" role="group" aria-label="Zoom do mapa"><button class="btn" type="button" data-jk-zoom="-10" aria-label="Diminuir zoom" '+(zoom<=60?'disabled':'')+'>−</button><output aria-live="polite">'+zoom+'%</output><button class="btn" type="button" data-jk-zoom="10" aria-label="Aumentar zoom" '+(zoom>=180?'disabled':'')+'>+</button><button class="btn" type="button" data-jk-zoom="reset">100%</button></div><div class="jk-orientation">'+(view==='mesa'?'Esquerda da presidência ← · → Direita da presidência':'Direita da presidência ← · → Esquerda da presidência')+'</div><div class="jk-map-viewport"><div class="jk-scene" style="--jk-scale:'+(zoom/100)+';--jk-map-width:'+Math.max(100,zoom)+'%;--jk-seat-width:'+geometry.seatWidth+'px;--jk-tribute-width:'+geometry.tributeWidth+'px;--jk-mesa-width:'+geometry.mesaWidth+'px;--jk-tribune-width:'+geometry.tribuneWidth+'px;--jk-min-width:'+geometry.minWidth+'px" data-jk-perspective="'+geometry.view+'"><div class="jk-back">'+(profile.tribute?'<span class="jk-cross">✝</span><span class="jk-emblem left" aria-hidden="true">SP</span>':'')+'<div class="jk-screen"><span>'+esc(profile.tribute?'PLENÁRIO JK':profile.title.toUpperCase())+'</span></div>'+(profile.tribute?'<span class="jk-emblem right" aria-hidden="true">SP</span><span class="jk-flag left">🇧🇷</span><span class="jk-flag right" aria-label="Bandeira paulista"></span>':'')+'</div><div class="jk-layout"><div class="jk-mesa-block">'+jkVisibleAreas(p).filter(([a])=>a!=='TH').map(([a,label])=>row(a,label)).join('')+'</div>'+(profile.tribute?'<div class="jk-tribune">'+row('TH','Tribuna de honra')+'</div>':'')+'</div><div class="jk-audience"><span>ÁREA DO PÚBLICO</span></div></div></div>'+
 '<div class="jk-legend" aria-label="Legenda"><span><i data-legend="confirmed"></i>Confirmada</span><span><i data-legend="pending"></i>A confirmar</span><span><i data-legend="empty"></i>Livre</span><span><i data-legend="off"></i>Desativado</span><span><i data-legend="president"></i>Presidência</span><small>Mapa conceitual · sem escala física</small></div>'+ 
 '<div class="jk-selection" role="status">'+(chosenPerson?'Selecionado: '+esc(chosenPerson.full_name)+' · escolha uma cadeira':chosenSeat?'Assento selecionado: '+esc(chosenSeat):'Selecione um participante ou assento')+(allowed&&(chosenPerson||chosenSeat)?' <button type="button" class="btn" data-jk-action="clear">Limpar</button>':'')+'</div><details class="jk-actions" data-detail-key="jk-advanced-actions"><summary>Mais opções de posicionamento e presidência</summary><details class="ui-help"><summary>Como movimentar autoridades</summary><p>Arraste uma autoridade entre cadeiras ou selecione duas cadeiras para trocar ou mover. Para incluir alguém, escolha uma cadeira e um participante abaixo.</p></details><label>Participante<select class="fi" data-jk-person '+(!allowed?'disabled':'')+'><option value="">Selecione</option>'+eligible.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.full_name)+' · '+esc(x.role_title||'Cargo a confirmar')+'</option>').join('')+'</select></label><div class="hub-actions"><button class="btn" data-jk-action="assign" '+(!allowed?'disabled':'')+'>Posicionar no assento selecionado</button><button class="btn" data-jk-action="remove" '+(!allowed?'disabled':'')+'>Retirar do assento</button><button class="btn" data-jk-action="president" '+(!allowed?'disabled':'')+'>Definir / retirar presidência</button></div></details>'+
 '<section class="jk-waiting"><div class="jk-waiting-head"><h4>Sem assento <span class="pill">'+waiting.length+'</span></h4><label class="jk-search-label"><span class="mu">Buscar pessoa</span><input type="search" class="fi" data-jk-search placeholder="Nome ou cargo" value="'+esc(p.query||'')+'"></label></div><div class="jk-waiting-grid">'+waiting.map(x=>'<div class="jk-waiting-person" '+(!jkFindPerson(x,p.query)?'hidden':'')+'><button type="button" class="jk-person-card" data-jk-pick="'+esc(x.id)+'" draggable="'+allowed+'" aria-pressed="'+(p.personSelected===x.id)+'" '+(!jkFindPerson(x,p.query)?'hidden ':'')+(!allowed?'disabled':'')+'><b>'+esc(x.full_name)+'</b><small>'+esc(x.role_title||'Cargo a confirmar')+'</small></button>'+(allowed?'<div class="jk-waiting-actions"><button type="button" class="jk-quick-edit" data-jk-edit-person="'+esc(x.id)+'">✎ Editar</button><button type="button" class="jk-quick-edit jk-move-control" data-jk-move-person="'+esc(x.id)+'">↔ Posicionar</button><button type="button" class="jk-remove-control" data-jk-delete-person="'+esc(x.id)+'">− Retirar do mapa</button></div>':'')+'</div>').join('')+'</div><p class="mu jk-no-results" '+(waiting.some(x=>jkFindPerson(x,p.query))?'hidden':'')+'>'+(waiting.length?'Nenhum resultado':'Nenhum participante sem assento')+'</p><div class="jk-return-zone" data-jk-unseat-zone>↩ Arraste aqui para desocupar uma cadeira</div></section>'+(excluded.length?'<details class="jk-excluded"><summary>Fora do mapa · '+excluded.length+'</summary>'+excluded.map(x=>'<div class="jk-excluded-row"><span>'+esc(x.full_name)+'</span>'+(allowed?'<button class="btn" type="button" data-jk-restore-person="'+esc(x.id)+'">Recolocar</button>':'')+'</div>').join('')+'</details>':'')+'</section>';
}
function jkContext(el){const host=el.closest('[data-jk-event]'),ev=B()?.E?.find(x=>x.id===host?.dataset.jkEvent);if(!ev||!jkVenueProfile(ev)||!jkCanEdit(ev))return null;const p=jkPlans.get(ev.id);if(!p?.loaded||p.loading||p.saving)return null;return {host,ev,p};}
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-jk-template]');if(!el||el.disabled)return;const ctx=jkContext(el);if(!ctx)return;const model=jkAvailableTemplates(ctx.p).find(x=>x.id===el.dataset.jkTemplate);if(!model)return;const preview=jkTemplatePreview(ctx.p,model);if(preview.released.length&&!confirm('Aplicar '+model.label+'? '+preview.released.length+' pessoa(s) voltarão para Sem assento. Nenhuma será excluída.'))return;if(jkApplyTemplate(ctx.p,model.id)){B().rr();B().toast('Modelo aplicado · Desfazer disponível');}});
document.addEventListener('change',e=>{const el=e.target;if(!el.matches?.('[data-jk-count],[data-jk-toggle]'))return;const ctx=jkContext(el);if(!ctx?.p)return;const p=ctx.p;if(el.dataset.jkCount&&!jkVisibleAreas(p).some(([a])=>a===el.dataset.jkCount)||el.dataset.jkToggle&&!jkHasTribune(p))return;jkChange(p,()=>{if(el.dataset.jkCount)jkResize(p,el.dataset.jkCount,el.value);else{const k=el.dataset.jkToggle;if(el.checked&&!p.active.TH.includes(k))p.active.TH.push(k);if(!el.checked){p.active.TH=p.active.TH.filter(x=>x!==k);delete p.seats[k];}p.counts.TH=p.active.TH.length;}for(const a of ['MS','MI'])if(!p.active[a].includes(p.presidency[a]))p.presidency[a]='';if(!Object.values(p.active).flat().includes(p.selected))p.selected='';});B().rr();});
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-jk-seat],[data-jk-action]');if(!el)return;const ctx=jkContext(el);if(!ctx?.p)return;const p=ctx.p,k=el.dataset.jkSeat,a=el.dataset.jkAction;if(k){if(p.personSelected){const id=p.personSelected;const person=jkPeople(p,current(ctx.ev.id).participants).find(x=>x.id===id);if(person)jkChange(p,()=>jkMove(p,id,k));p.personSelected='';p.selected='';}else if(p.selected&&p.selected!==k&&p.seats[p.selected]){jkChange(p,()=>jkMove(p,p.seats[p.selected],k));p.selected='';}else p.selected=k===p.selected?'':k;}else if(a==='clear'){p.selected='';p.personSelected='';}else if(a==='president'&&p.selected){if(!/^(MS|MI)-/.test(p.selected))B().toast('Selecione um assento ativo de uma das mesas');else jkChange(p,()=>jkSetPresident(p,p.selected));}else if(a==='undo')jkRestore(p,'undo','redo');else if(a==='redo')jkRestore(p,'redo','undo');else if(a==='remove'&&p.selected)jkUnseat(p,p.selected);else if(a==='assign'&&p.selected){const id=ctx.host.querySelector('[data-jk-person]').value;const person=jkPeople(p,current(ctx.ev.id).participants).find(x=>x.id===id);if(person)jkChange(p,()=>jkMove(p,id,p.selected));}B().rr();});

document.addEventListener('click',e=>{
 const pick=e.target.closest?.('[data-jk-pick]');if(!pick||pick.disabled)return;const ctx=jkContext(pick);if(!ctx?.p)return;
 const id=pick.dataset.jkPick;if(!jkPeople(ctx.p,current(ctx.ev.id).participants).some(x=>x.id===id))return;
 if(ctx.p.selected&&Object.values(ctx.p.active).flat().includes(ctx.p.selected)){const seat=ctx.p.selected;jkChange(ctx.p,()=>jkMove(ctx.p,id,seat));ctx.p.selected='';ctx.p.personSelected='';B().rr();B().toast('Posicionado no rascunho');return;}
 ctx.p.personSelected=ctx.p.personSelected===id?'':id;ctx.p.selected='';B().rr();document.querySelector('.jk-selection')?.scrollIntoView({block:'nearest'});
});
document.addEventListener('click',e=>{
 const el=e.target.closest?.('[data-jk-view],[data-jk-full],[data-jk-zoom]');if(!el)return;const host=el.closest('[data-jk-event]'),p=jkPlans.get(host?.dataset.jkEvent),ev=B()?.E?.find(x=>x.id===host?.dataset.jkEvent);if(!p||!ev||!jkSession())return;
 if(el.hasAttribute('data-jk-zoom')){const key=el.dataset.jkZoom;p.zoom=jkZoom(key==='reset'?100:(p.zoom||100)+Number(key));B().rr();document.querySelector('[data-jk-zoom="'+key+'"]')?.focus({preventScroll:true});return;}
 if(el.dataset.jkView&&['publico','mesa','superior'].includes(el.dataset.jkView)){p.view=el.dataset.jkView;B().rr();document.querySelector('[data-jk-view="'+p.view+'"]')?.focus();return;}
 if(jkFocused(ev)){jkExitFocus();return;}B().S.jkFocus=ev.id;B().rr();requestAnimationFrame(()=>document.querySelector('[data-jk-full]')?.focus({preventScroll:true}));
});
document.addEventListener('input',e=>{const el=e.target;if(!el.matches?.('[data-jk-search]')||!jkSession())return;const host=el.closest('[data-jk-event]'),p=jkPlans.get(host?.dataset.jkEvent);if(!p)return;p.query=String(el.value||'').slice(0,150);const people=jkPeople(p,current(host.dataset.jkEvent).participants);let n=0;host.querySelectorAll('[data-jk-pick]').forEach(b=>{const person=people.find(x=>x.id===b.dataset.jkPick);b.hidden=!person||!jkFindPerson(person,p.query);const wrap=b.closest('.jk-waiting-person');if(wrap)wrap.hidden=b.hidden;if(!b.hidden)n++;});const empty=host.querySelector('.jk-no-results');if(empty){empty.hidden=!!n;empty.textContent=host.querySelector('[data-jk-pick]')?'Nenhum resultado':'Nenhum participante sem assento';}});
const jkApp=document.querySelector?.('#app');if(jkApp&&typeof MutationObserver!=='undefined')new MutationObserver(()=>{if(jkApp.hidden){jkPlans.clear();jkOwner=null;}}).observe(jkApp,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-jk-save],[data-jk-load],[data-jk-print]');if(!el)return;const host=el.closest('[data-jk-event]'),ev=B()?.E?.find(x=>x.id===host?.dataset.jkEvent),p=ev&&jkPlans.get(ev.id);if(!p||!jkSession())return;if(el.hasAttribute('data-jk-load'))jkLoad(ev,p,true);else if(el.hasAttribute('data-jk-save'))jkSave(ev,p);else if(p.loaded)jkPrint(ev,p);});
let jkDrag=null,jkDraftSeq=0;
function jkNewId(){return 'jk-draft-'+Date.now()+'-'+(++jkDraftSeq)+'-'+(globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2));}
function jkBatchForm(ctx){
 B().closeOv();$('#ov').innerHTML='<div class="bk" data-close></div><form class="card md jk-batch-form" id="jk-batch-form" role="dialog" aria-modal="true" aria-label="Colar lista de autoridades"><h2>Colar lista de autoridades</h2><input type="hidden" name="event_id" value="'+esc(ctx.ev.id)+'"><label>Nome e cargo (um por linha)<textarea class="fi" name="list" rows="7" maxlength="60000" required placeholder="Nome completo; Cargo&#10;Outra pessoa; Cargo"></textarea></label><small class="mu">Cole duas colunas do Excel ou use ponto e vírgula. Cabeçalho Nome/Cargo opcional.</small><label>Destino<select class="fi" name="area"><option value="">Sem assento</option>'+jkVisibleAreas(ctx.p).map(([a,label])=>'<option value="'+a+'">'+label+' · lugares livres</option>').join('')+'</select></label><div data-jk-batch-preview aria-live="polite"></div><div class="hub-actions"><button type="button" class="btn" data-close>Cancelar</button><button type="submit" class="btn pri" disabled>Adicionar</button></div></form>';
 const form=$('#jk-batch-form');jkPaintBatch(form);form.elements.list.focus();
}
function jkBatchContext(form){
 const ev=B()?.E?.find(x=>x.id===form.elements.event_id.value),p=ev&&jkPlans.get(ev.id);
 if(!ev||!jkCanEdit(ev)||!p?.loaded||p.loading||p.saving)return null;
 return {ev,p,people:current(ev.id).participants};
}
function jkPaintBatch(form){
 const ctx=jkBatchContext(form);if(!ctx)return;
 const result=jkBatchPreview(ctx.p,ctx.people,form.elements.list.value,form.elements.area.value),n=result.accepted.length;
 form.querySelector('[data-jk-batch-preview]').innerHTML='<div class="jk-batch-stats"><b>'+n+' novos</b><span>'+result.seated+' em lugares livres</span><span>'+(n-result.seated)+' sem assento</span><span>'+result.duplicates.length+' repetidos ignorados</span></div>'+(result.errors.length?'<div role="alert" class="jk-batch-error">'+result.errors.slice(0,5).map(esc).join('<br>')+'</div>':'')+(n?'<div class="jk-batch-list">'+result.accepted.slice(0,8).map(x=>'<div><b>'+esc(x.name)+'</b><small>'+esc(x.role||'Cargo a confirmar')+'</small></div>').join('')+(n>8?'<small>Mais '+(n-8)+' pessoa(s)</small>':'')+'</div>':'');
 const btn=form.querySelector('[type=submit]');btn.disabled=!n||!!result.errors.length;btn.textContent=n?'Adicionar '+n:'Adicionar';
}
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-jk-batch]');if(!el)return;const ctx=jkContext(el);if(ctx)jkBatchForm(ctx);});
document.addEventListener('input',e=>{const form=e.target.closest?.('#jk-batch-form');if(form)jkPaintBatch(form);});
document.addEventListener('change',e=>{const form=e.target.closest?.('#jk-batch-form');if(form)jkPaintBatch(form);});
document.addEventListener('submit',e=>{
 if(submittedFormId(e.target)!=='jk-batch-form')return;e.preventDefault();const form=e.target,ctx=jkBatchContext(form);if(!ctx)return;
 const result=jkBatchApply(ctx.p,ctx.people,form.elements.list.value,form.elements.area.value,jkNewId);
 if(!result.ok){jkPaintBatch(form);B().toast('Confira a lista antes de adicionar');return;}
 B().closeOv();B().rr();B().toast(result.accepted.length+' pessoa(s) adicionada(s) · Salve a composição');
});
// Próximo lugar livre da mesma área, seguindo a ordem da perspectiva atual.
function jkNextFreeSeat(p,seat){
 const area=String(seat||'').split('-')[0];
 if(!jkVisibleAreas(p).some(([a])=>a===area)||!p.active[area]?.includes(seat))return '';
 const ordered=jkSeatOrder(p,area).filter(k=>p.active[area].includes(k));
 const i=ordered.indexOf(seat);
 if(i<0)return '';
 return [...ordered.slice(i+1),...ordered.slice(0,i)].find(k=>!p.seats[k])||'';
}
function jkAuthorityMatches(rows,query,limit=12){
 const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const q=norm(query),tokens=q.split(/\s+/).filter(Boolean);
 if(q.length<2)return [];
 return (rows||[]).filter(x=>x.name&&tokens.every(t=>norm([x.name,x.role,x.kind,x.city,x.org].join(' ')).includes(t)))
 .sort((a,b)=>Number(norm(b.name).startsWith(q))-Number(norm(a.name).startsWith(q))||String(a.name).localeCompare(String(b.name),'pt-BR')).slice(0,limit);
}
let jkDirectoryRequest=null;
async function jkDirectory(){
 const user=window.DCS_BACKEND?.currentUserId?.();
 if(!live()||!user)return [];
 if(jkDirectoryRequest?.user===user)return jkDirectoryRequest.promise;
 const req={user,promise:null};
 req.promise=window.DCS_BACKEND.listAuthorities().then(rows=>(rows||[]).filter(x=>x.name).map(x=>({id:x.id,name:x.name,role:x.role,kind:x.kind,city:x.city,org:x.org}))).catch(err=>{if(jkDirectoryRequest===req)jkDirectoryRequest=null;throw err;});
 jkDirectoryRequest=req;return req.promise;
}
function jkAuthorityPicker(){
 return '<details class="jk-authority-picker"><summary>Buscar no Autoridades SP</summary><label>Nome, cargo ou cidade<input class="fi" type="search" data-jk-authority-query maxlength="150" placeholder="Ex.: deputado, nome ou município" autocomplete="off"></label><div data-jk-authority-results aria-live="polite"><p class="mu">Digite pelo menos 2 caracteres. O preenchimento manual continua disponível.</p></div></details>';
}
const jkAuthorityResults=new WeakMap();
document.addEventListener('input',async e=>{
 const field=e.target;if(!field.matches?.('[data-jk-authority-query]'))return;
 const form=field.closest('#jk-quick-form'),host=form?.querySelector('[data-jk-authority-results]'),query=field.value.trim(),owner=jkSession();
 if(!host||!owner)return;
 jkAuthorityResults.delete(form);
 if(query.length<2){host.innerHTML='<p class="mu">Digite pelo menos 2 caracteres.</p>';return;}
 host.textContent='Consultando diretório…';
 try{
  const rows=await jkDirectory();
  if(!form.isConnected||field.value.trim()!==query||jkSession()!==owner)return;
  const found=jkAuthorityMatches(rows,query);
  jkAuthorityResults.set(form,found);
  host.innerHTML=found.length?found.map((x,i)=>'<button class="jk-authority-result" type="button" data-jk-authority-pick="'+i+'"><b>'+esc(x.name)+'</b><small>'+esc([x.role||x.kind,x.city].filter(Boolean).join(' · '))+'</small></button>').join(''):'<p class="mu">Nenhum resultado. Preencha nome e cargo manualmente.</p>';
 }catch(err){if(form.isConnected&&field.value.trim()===query&&jkSession()===owner)host.textContent='Diretório indisponível. Digite novamente para tentar ou preencha manualmente.';}
});
document.addEventListener('click',e=>{
 const btn=e.target.closest?.('[data-jk-authority-pick]'),form=btn?.closest('#jk-quick-form');
 if(!form||!live()||!jkSession())return;
 const x=jkAuthorityResults.get(form)?.[Number(btn.dataset.jkAuthorityPick)];
 if(!x)return;
 const ev=B()?.E?.find(v=>v.id===form.querySelector('[name=event_id]')?.value);
 if(!ev||!jkCanEdit(ev))return;
 form.querySelector('[name=name]').value=String(x.name).slice(0,200);
 form.querySelector('[name=role]').value=String(x.role||String(x.kind||'').replace(/_/g,' ')).slice(0,180);
 form.querySelector('.jk-authority-picker').open=false;
 form.querySelector('[name=role]')?.focus();
 B().toast('Nome e cargo preenchidos · confira antes de salvar');
});
function jkOpenQuick(ctx,seat,id){
 const p=ctx.p,people=jkPeople(p,current(ctx.ev.id).participants),person=people.find(x=>x.id===id);
 if(seat&&!Object.values(p.active).flat().includes(seat))return;
 const next=jkNextFreeSeat(p,seat);
 B().closeOv();$('#ov').innerHTML='<div class="bk" data-close></div><form class="card md" id="jk-quick-form" role="dialog" aria-modal="true" aria-label="Nome e cargo no mapa"><h2>'+(person?'Editar nome e cargo':'Adicionar pessoa')+'</h2><p class="mu">Rascunho do mapa'+(seat?' · '+esc(seat):'')+'</p><input type="hidden" name="event_id" value="'+esc(ctx.ev.id)+'"><input type="hidden" name="seat" value="'+esc(seat||'')+'"><input type="hidden" name="id" value="'+esc(person?.id||'')+'">'+(live()&&!person?jkAuthorityPicker():'')+'<label>Nome completo<input class="fi" name="name" required minlength="2" maxlength="200" value="'+esc(person?.full_name||'')+'"></label><label>Cargo / função<input class="fi" name="role" maxlength="180" value="'+esc(person?.role_title||'')+'"></label><div class="hub-actions" style="margin-top:14px"><button type="button" class="btn" data-close>Cancelar</button><button type="submit" class="btn pri">Salvar no mapa</button>'+(next?'<button type="submit" class="btn" data-jk-next-seat>Salvar e próximo → '+esc(next)+'</button>':'')+'</div></form>';$('#jk-quick-form [name=name]')?.focus();
}
document.addEventListener('click',e=>{
 const el=e.target.closest?.('[data-jk-edit-seat],[data-jk-edit-person],[data-jk-new-person],[data-jk-add-seat],[data-jk-next-free]');if(!el)return;const ctx=jkContext(el);if(!ctx?.p)return;
 if(el.dataset.jkAddSeat){const a=el.dataset.jkAddSeat,p=ctx.p;if(!jkVisibleAreas(p).some(x=>x[0]===a))return;const max=a==='TH'?17:30;const next=Array.from({length:max},(_,i)=>jkCode(a,i)).find(k=>!p.active[a].includes(k));if(next)jkChange(p,()=>{p.active[a].push(next);p.counts[a]=p.active[a].length;});B().rr();return;}
 if(el.hasAttribute('data-jk-next-free')){const free=jkFirstFreeSeat(ctx.p);if(free)jkOpenQuick(ctx,free,'');else B().toast('Nenhum lugar livre. Configure mais lugares ou inclua uma pessoa sem assento.');return;}
 const seat=el.dataset.jkEditSeat||'',id=el.dataset.jkEditPerson||(seat?ctx.p.seats[seat]:'');jkOpenQuick(ctx,seat,id);
});
// Evita submissão HTML nativa dos formulários do mapa e da ficha real.
document.addEventListener('submit',e=>{
 if(live()&&['jk-quick-form','jk-batch-form','gab-person-form'].includes(submittedFormId(e.target)))e.preventDefault();
},true);
document.addEventListener('submit',e=>{
 if(submittedFormId(e.target)!=='jk-quick-form')return;e.preventDefault();const f=new FormData(e.target),ev=B()?.E?.find(x=>x.id===String(f.get('event_id')));if(!ev||!jkCanEdit(ev))return;
 const p=jkPlans.get(ev.id);if(!p?.loaded||p.loading||p.saving||!jkQuickSave(p,current(ev.id).participants,String(f.get('seat')||''),String(f.get('id')||''),f.get('name'),f.get('role'),jkNewId())){B().toast('Confira o nome e o assento selecionado.');return;}
 p.selected='';p.personSelected='';
 if(live()){
  try{
   const next=e.submitter?.hasAttribute?.('data-jk-next-seat')?jkNextFreeSeat(p,String(f.get('seat')||'')):'';
   B().rr();
   if(next){jkOpenQuick({ev,p},next,'');B().toast('Pessoa adicionada · Próximo lugar: '+next);}
   else{B().closeOv();B().toast('Nome e cargo atualizados no mapa · Salve a composição');}
  }
  catch(err){console.error('[DCS HUB] Atualização do mapa',err);B().closeOv();B().toast('Nome registrado no rascunho. Não foi possível atualizar a tela; confira o mapa.');}
  return;
 }
 B().closeOv();B().rr();B().toast('Nome e cargo atualizados no mapa');
});
// Alternativa ao arrastar: escolha explícita do destino, sem deslocar terceiros por engano.
function jkMoveDestinations(p,id){
 const origin=Object.keys(p.seats).find(k=>p.seats[k]===id)||'';
 return jkVisibleAreas(p).map(([area,label])=>({area,label,targets:jkSeatOrder(p,area)
  .filter(k=>p.active[area].includes(k)&&k!==origin&&(origin||!p.seats[k]))
  .map(k=>({seat:k,occupant:p.seats[k]||''}))})).filter(g=>g.targets.length);
}
function jkOpenMove(ctx,id){
 const people=jkPeople(ctx.p,current(ctx.ev.id).participants),person=people.find(x=>x.id===id);
 if(!person)return;
 const groups=jkMoveDestinations(ctx.p,id),byId=new Map(people.map(x=>[x.id,x]));
 const origin=Object.keys(ctx.p.seats).find(k=>ctx.p.seats[k]===id)||'';
 if(!groups.length){B().toast('Nenhum destino disponível. Adicione lugares livres.');return;}
 B().closeOv();
 $('#ov').innerHTML='<div class="bk" data-close></div><div class="card md jk-move-dialog" role="dialog" aria-modal="true" aria-label="Mover autoridade"><h2>Mover autoridade</h2><p><b>'+esc(person.full_name)+'</b><br><small class="mu">'+esc(person.role_title||'')+' · '+esc(origin||'Sem assento')+'</small></p><label>Destino<select class="fi" data-jk-move-destination><option value="">Escolha um lugar</option>'+groups.map(g=>'<optgroup label="'+esc(g.label)+'">'+g.targets.map(t=>'<option value="'+esc(t.seat)+'" data-occupant="'+esc(t.occupant)+'">'+esc(t.seat+' · '+(t.occupant?'Trocar com '+(byId.get(t.occupant)?.full_name||'ocupante'):'Livre'))+'</option>').join('')+'</optgroup>').join('')+'</select></label><p class="mu" data-jk-move-preview role="status">Escolha a cadeira de destino.</p><div class="hub-actions"><button type="button" class="btn" data-close>Cancelar</button><button type="button" class="btn pri" data-jk-confirm-move data-event="'+esc(ctx.ev.id)+'" data-person="'+esc(id)+'" data-origin="'+esc(origin)+'" disabled>Confirmar</button></div></div>';
 $('#ov [data-jk-move-destination]')?.focus({preventScroll:true});
}
document.addEventListener('change',e=>{
 if(!e.target.matches?.('[data-jk-move-destination]'))return;
 const dialog=e.target.closest('.jk-move-dialog'),option=e.target.selectedOptions[0],occupied=!!option?.dataset.occupant;
 const confirmButton=dialog.querySelector('[data-jk-confirm-move]');
 confirmButton.disabled=!e.target.value;
 confirmButton.textContent=occupied?'Trocar lugares':'Mover para o lugar';
 dialog.querySelector('[data-jk-move-preview]').textContent=occupied?'As duas autoridades trocarão de cadeira.':e.target.value?'Destino livre: '+e.target.value:'Escolha a cadeira de destino.';
});
document.addEventListener('click',e=>{
 const confirmButton=e.target.closest?.('[data-jk-confirm-move]');
 if(confirmButton){
  if(confirmButton.disabled)return;
  const ev=B()?.E?.find(x=>x.id===confirmButton.dataset.event),p=ev&&jkPlans.get(ev.id),id=confirmButton.dataset.person;
  if(!ev||!jkCanEdit(ev)||!p?.loaded||p.loading||p.saving||B().S.ev!==ev.id)return;
  const origin=Object.keys(p.seats).find(k=>p.seats[k]===id)||'',select=confirmButton.closest('.jk-move-dialog').querySelector('[data-jk-move-destination]');
  const target=jkMoveDestinations(p,id).flatMap(g=>g.targets).find(t=>t.seat===select.value);
  if(!jkPeople(p,current(ev.id).participants).some(x=>x.id===id)||origin!==confirmButton.dataset.origin||!target||target.occupant!==(select.selectedOptions[0]?.dataset.occupant||'')){
   B().toast('O mapa mudou. Confira novamente o destino.');jkOpenMove({ev,p},id);return;
  }
  jkChange(p,()=>jkMove(p,id,target.seat));p.selected='';p.personSelected='';
  B().rr();B().closeOv();B().toast(target.occupant?'Lugares trocados · Desfazer disponível':'Autoridade posicionada · Desfazer disponível');return;
 }
 const btn=e.target.closest?.('[data-jk-move-person]');if(!btn)return;const ctx=jkContext(btn);if(ctx)jkOpenMove(ctx,btn.dataset.jkMovePerson);
});
function jkRemovalDialog(ctx,seat){
 const person=jkPeople(ctx.p,current(ctx.ev.id).participants).find(x=>x.id===ctx.p.seats[seat]);if(!person)return;
 const host=$('#ov');B().closeOv();
 host.innerHTML='<div class="bk" data-close></div><div class="card md" role="dialog" aria-modal="true" aria-label="Retirar pessoa"><h2>Retirar '+esc(person.full_name)+'</h2><p class="mu">'+esc(seat)+'</p><div class="jk-removal-options"><button type="button" class="btn" data-jk-remove-choice="unseat" data-event="'+esc(ctx.ev.id)+'" data-seat="'+esc(seat)+'" data-person="'+esc(person.id)+'">Desocupar cadeira <small>Volta para a lista sem assento</small></button><button type="button" class="btn jk-remove-control" data-jk-remove-choice="delete" data-event="'+esc(ctx.ev.id)+'" data-seat="'+esc(seat)+'" data-person="'+esc(person.id)+'">Retirar do mapa <small>'+(person.localDraft?'Exclui a pessoa adicionada ao mapa':'Oculta no mapa; mantém o cadastro oficial')+'</small></button><button class="btn" type="button" data-close>Cancelar</button></div></div>';
 host.querySelector('[data-jk-remove-choice]')?.focus();
}
document.addEventListener('click',e=>{
 const choice=e.target.closest?.('[data-jk-remove-choice]');
 if(choice){const ev=B()?.E?.find(x=>x.id===choice.dataset.event),p=ev&&jkPlans.get(ev.id),seat=choice.dataset.seat,id=choice.dataset.person;if(!ev||!jkCanEdit(ev)||!p?.loaded||p.loading||p.saving||p.seats[seat]!==id)return;const ok=choice.dataset.jkRemoveChoice==='unseat'?jkUnseat(p,seat):jkRemovePerson(p,current(ev.id).participants,id);if(ok){B().closeOv();B().rr();B().toast('Retirada realizada · Desfazer disponível');}return;}
 const el=e.target.closest?.('[data-jk-remove-menu],[data-jk-remove-seat],[data-jk-delete-person],[data-jk-restore-person]');if(!el)return;const ctx=jkContext(el);if(!ctx?.p)return;
 if(el.dataset.jkRemoveMenu){jkRemovalDialog(ctx,el.dataset.jkRemoveMenu);return;}
 const ok=el.dataset.jkRemoveSeat?jkRemoveSeat(ctx.p,el.dataset.jkRemoveSeat):el.dataset.jkDeletePerson?jkRemovePerson(ctx.p,current(ctx.ev.id).participants,el.dataset.jkDeletePerson):jkRestorePerson(ctx.p,el.dataset.jkRestorePerson);
 if(ok){B().rr();B().toast('Mapa atualizado · Desfazer disponível');}
});
function jkClearDrag(){document.querySelectorAll('.jk-drop-target,.jk-dragging').forEach(x=>x.classList.remove('jk-drop-target','jk-dragging'));jkDrag=null;}
document.addEventListener('dragstart',e=>{
 const el=e.target.closest?.('[data-jk-seat],[data-jk-pick]');if(!el)return;const ctx=jkContext(el),id=el.dataset.jkPick||ctx?.p?.seats[el.dataset.jkSeat];if(!ctx?.p||!id||!e.dataTransfer||el.disabled||!jkPeople(ctx.p,current(ctx.ev.id).participants).some(x=>x.id===id)){e.preventDefault();return;}
 jkClearDrag();jkDrag={event:ctx.ev.id,id};e.dataTransfer.setData('text/plain',JSON.stringify(jkDrag));e.dataTransfer.effectAllowed='move';el.classList.add('jk-dragging');
});
document.addEventListener('dragover',e=>{const el=e.target.closest?.('[data-jk-seat],[data-jk-unseat-zone]');if(!el||el.disabled||!jkDrag)return;const ctx=jkContext(el);if(!ctx||ctx.ev.id!==jkDrag.event)return;e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='move';document.querySelectorAll('.jk-drop-target').forEach(x=>{if(x!==el)x.classList.remove('jk-drop-target')});el.classList.add('jk-drop-target');});
document.addEventListener('dragleave',e=>{const el=e.target.closest?.('[data-jk-seat],[data-jk-unseat-zone]');if(el&&!el.contains(e.relatedTarget))el.classList.remove('jk-drop-target');});
document.addEventListener('dragend',jkClearDrag);
document.addEventListener('drop',e=>{
 const el=e.target.closest?.('[data-jk-seat],[data-jk-unseat-zone]');if(!el||el.disabled||!jkDrag)return;const ctx=jkContext(el);if(!ctx?.p||ctx.ev.id!==jkDrag.event)return;e.preventDefault();const id=jkDrag.id;jkClearDrag();if(el.hasAttribute('data-jk-unseat-zone')){const seat=Object.keys(ctx.p.seats).find(k=>ctx.p.seats[k]===id);if(seat&&jkUnseat(ctx.p,seat)){B().rr();B().toast('Cadeira desocupada');}return;}
 if(!jkPeople(ctx.p,current(ctx.ev.id).participants).some(x=>x.id===id)||!Object.values(ctx.p.active).flat().includes(el.dataset.jkSeat))return;
 if(ctx.p.seats[el.dataset.jkSeat]!==id){jkChange(ctx.p,()=>jkMove(ctx.p,id,el.dataset.jkSeat));ctx.p.selected='';ctx.p.personSelected='';B().rr();B().toast('Lugar atualizado');}
});


function renderParticipants(ev){
 const waiting=info(ev.id);if(waiting)return waiting;
 const people=(current(ev.id).participants||[]).filter(p=>p.active!==false).sort((a,b)=>{const pa=a.participation==='mesa'?(a.protocol_order||999):1000,pb=b.participation==='mesa'?(b.protocol_order||999):1000;return pa-pb||a.full_name.localeCompare(b.full_name,'pt-BR');});
 const counters=Object.entries(roles).map(([k,v])=>[k,v,people.filter(p=>p.participation===k).length]).filter(x=>x[2]);
 const mesa=people.filter(p=>p.participation==='mesa'&&p.invitation_status!=='declined');
 const orderValues=mesa.map(p=>p.protocol_order).filter(Boolean);
 const repeated=orderValues.filter((n,i)=>orderValues.indexOf(n)!==i);
 const unresolved=mesa.filter(p=>p.invitation_status!=='confirmed'||!p.protocol_order||!p.honorific?.trim()||!p.role_title?.trim()).length+repeated.length;
 const orderHtml='<section class="gab-protocol-panel"><div class="gab-protocol-head"><div><h3>Ordem de mesa para nominatas e prismas</h3>'+
 '<details class="ui-help"><summary>Orientação de precedência</summary><p>Ordem definida e revisada pelo Cerimonial, não automaticamente pelo diretório.</p></details></div>'+
 '<span class="gab-status '+(!mesa.length||unresolved?'gab-status-to_confirm':'gab-status-confirmed')+'">'+
 (!mesa.length?'Mesa não cadastrada':unresolved?unresolved+' ajuste(s) pendente(s)':'Mesa pronta para conferência')+'</span></div>'+
 (mesa.length?'<div class="gab-protocol-list">'+mesa.map(p=>'<div class="gab-protocol-row">'+
 '<span class="gab-protocol-num">'+esc(p.protocol_order||'—')+'</span><div><b>'+esc(p.full_name)+'</b>'+
 '<small>'+esc([p.honorific,p.role_title].filter(Boolean).join(' · ')||'Tratamento/cargo a confirmar')+
 ' · '+esc(p.invitation_status==='confirmed'?'Presença confirmada':'Presença a confirmar')+'</small></div>'+
 (editable(ev)?'<button class="btn" data-person-edit="'+esc(p.id)+'" data-person-event="'+esc(ev.id)+'">Ajustar</button>':'')+
 '</div>').join('')+'</div>':'<p class="gab-hint">Nenhuma pessoa foi indicada para a mesa.</p>')+
 '</section>';

 return '<div class="gab-shell"><div class="gab-head"><div><div class="hub-kicker">Pessoas vinculadas ao evento</div><h2>Participantes e composição da mesa</h2>'+
 '</div>'+
 '<div class="hub-actions"><button class="btn" data-gab-refresh="'+esc(ev.id)+'">Atualizar dados</button>'+
 (editable(ev)?'<button class="btn pri" data-person-add="'+esc(ev.id)+'">+ Adicionar pessoa</button>':'')+'</div></div>'+
 '<details class="ui-help"><summary>Como organizar participantes</summary><p>Use o Diretório de autoridades ou cadastre manualmente. Defina participação, presença e ordem protocolar.</p></details>'+
 jkRender(ev,people)+dayOperation(ev,people)+guestMailPanel(ev,people)+invitationPanel(ev)+'<section class="gab-protocol-panel"><h3>Acompanhamento de envios</h3><p class="gab-hint">'+people.filter(p=>inviteLog(p).length).length+' com envio registrado · '+people.filter(p=>!inviteLog(p).length&&p.invitation_status!=='declined').length+' sem registro (exceto recusas) · '+people.filter(p=>p.invitation_status==='confirmed').length+' presenças confirmadas. A ausência de registro não significa que o convite não foi enviado.</p></section>'+orderHtml+'<div class="gab-participant-summary">'+(counters.length?counters.map(x=>'<span>'+esc(x[1])+': <b>'+x[2]+'</b></span>').join(''):'<span>Ainda não há participantes cadastrados.</span>')+'</div>'+
 (people.filter(p=>guestFilter==='all'||p.invitation_status===guestFilter).length?'<div class="gab-people">'+people.filter(p=>guestFilter==='all'||p.invitation_status===guestFilter).map(p=>
  '<article class="gab-person"><div><span class="gab-status gab-status-'+esc(p.invitation_status)+'">'+esc(presenceLabel[p.invitation_status]||p.invitation_status)+'</span>'+
  '<h3>'+esc(p.full_name)+'</h3><p>'+esc([p.honorific,p.role_title,p.organization].filter(Boolean).join(' · ')||'Cargo a confirmar')+'</p>'+
  '<small>'+esc(roles[p.participation]||'Participante')+(p.protocol_order?' · Ordem Cerimonial: '+p.protocol_order:' · Ordem pendente')+(p.authority_id?' · Diretório':' · Cadastro no evento')+'</small>'+ (p.represented_for?'<p class="gab-person-note">Neste ato representando: '+esc(p.represented_for)+'</p>':'')+
  (p.notes?'<p class="gab-person-note">'+esc(String(p.notes).split('\n').filter(line=>!line.startsWith('[Convite manual] ')&&!line.startsWith('[Chegada manual] ')).join('\n'))+'</p>':'')+inviteFollowup(p)+'</div>'+
  (editable(ev)?'<button class="btn" type="button" data-invite-log="'+esc(p.id)+'" data-invite-event="'+esc(ev.id)+'">Registrar envio</button>':'')+
  (editable(ev)?'<button class="btn" data-person-edit="'+esc(p.id)+'" data-person-event="'+esc(ev.id)+'">Editar</button>':'')+'</article>'
 ).join('')+'</div>':'<section class="gab-empty"><h3>Nenhum participante neste filtro</h3><p>Altere o filtro ou adicione pessoas ao evento.</p></section>')+
 '</div>';
}
async function openPersonForm(eventId,personId){
 const ev=B()?.E?.find(e=>e.id===eventId);if(!ev||!editable(ev))return;
 await ensure(eventId);
 const person=(current(eventId).participants||[]).find(x=>x.id===personId)||null;
 if(live()&&!directory){
  try{directory=await window.DCS_BACKEND.listAuthorities();}
  catch(e){console.warn('[DCS HUB] Diretório indisponível',e);directory=[];}
 }
 const options=(directory||[]).filter(x=>x.name).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
 const inp=(name,label,value,max=180)=>'<label>'+label+'<input class="fi" name="'+name+'" maxlength="'+max+'" value="'+esc(value||'')+'"></label>';
 $('#ov').innerHTML='<div class="bk" data-close></div><form class="card md gab-person-form" id="gab-person-form" role="dialog" aria-modal="true" aria-label="Participante do evento">'+
 '<h2>'+(person?'Editar participação':'Cadastrar participação')+'</h2>'+
 '<input type="hidden" name="event_id" value="'+esc(eventId)+'"><input type="hidden" name="id" value="'+esc(person?.id||'')+'">'+
 '<label>Buscar pessoa no Diretório (opcional)<select class="fi" id="gab-source-authority" name="authority_id"><option value="">Não está no Diretório / preenchimento manual</option>'+
 options.map(x=>'<option value="'+esc(x.id)+'"'+(person?.authority_id===x.id?' selected':'')+'>'+esc(x.name)+' · '+esc(x.role||x.kind)+'</option>').join('')+'</select></label>'+
 '<p class="gab-hint">Ao escolher alguém do Diretório, nome e cargo serão sugeridos. Você pode preencher manualmente, se não estiver cadastrado.</p>'+
 inp('full_name','Nome completo',person?.full_name,200)+
 '<div class="flow-grid">'+inp('role_title','Cargo ou função',person?.role_title)+inp('organization','Órgão ou instituição',person?.organization)+'</div>'+
 '<div class="flow-grid"><label>Participação<select class="fi" name="participation">'+
 Object.entries(roles).map(([k,v])=>'<option value="'+k+'"'+(person?.participation===k?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'+
 '<label>Situação do convite<select class="fi" name="invitation_status">'+
 Object.entries(presenceLabel).map(([k,v])=>'<option value="'+k+'"'+((person?.invitation_status||'to_confirm')===k?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label></div>'+
 '<div class="hub-note">A ordem protocolar é definida manualmente pelo Cerimonial. Não é calculada pela ordem de cadastro ou pelo Diretório de Autoridades.</div>'+
 '<div class="flow-grid">'+inp('honorific','Tratamento / título (ex.: Senhora Deputada, Doutor)',person?.honorific,110)+
 '<label>Ordem na mesa / nominata<input class="fi" name="protocol_order" type="number" min="1" max="99" value="'+esc(person?.protocol_order||'')+'" placeholder="1, 2, 3…"></label></div>'+
 inp('represented_for','Neste ato representando (opcional)',person?.represented_for,180)+
 '<label>Observações de trabalho (opcional)<textarea class="fi" name="notes" maxlength="1000" rows="2" placeholder="Informações públicas e operacionais">'+esc(person?.notes||'')+'</textarea></label>'+
 (live()?'':'<p class="hub-note">Não informe documentos, dados privados de contato ou detalhes de segurança nesta lista.</p>')+
 '<div class="hub-actions" style="justify-content:flex-end">'+(person?'<button type="button" class="btn" data-person-disable="'+esc(person.id)+'" data-person-event="'+esc(eventId)+'">Retirar da lista</button>':'')+
 '<button type="button" class="btn" data-close>Cancelar</button><button type="submit" class="btn pri">Salvar</button></div></form>';
}
async function saveAnswer(form){
 const d=new FormData(form),ev=String(d.get('event_id')),key=String(d.get('question_key')),
   answer=String(d.get('answer')||'').trim(),status=String(d.get('status')),
   expectedUpdatedAt=String(d.get('expected_updated_at')||'')||null;
 const event=B().E.find(x=>x.id===ev);if(!event||!B()?.S?.role||!editable(event)||!questionsForEvent(event).some(q=>q.key===key))throw Error('Pergunta desconhecida ou sem permissão');
 if(answer.length>3000)throw Error('Resposta muito longa');
 if(live())await window.DCS_BACKEND.saveEventBriefingAnswer(ev,key,answer,status,expectedUpdatedAt);
 else{
  const state=current(ev),rows=state.answers.filter(x=>x.question_key!==key);
  rows.push({event_id:ev,question_key:key,answer,status,updated_by:'demo',updated_at:new Date().toISOString()});
  data.set(ev,{...state,answers:rows});
 }
 // Apenas após a persistência confirmada: não reaplicar campos já salvos
 // por cima da resposta atualizada do backend. Edições posteriores ao envio
 // continuam como rascunho e não são descartadas.
 const draftId=draftKey(ev,key),draft=answerDrafts.get(draftId);
 if(draft&&draft.answer===String(d.get('answer')||'')&&draft.status===status)answerDrafts.delete(draftId);
 window.DCS_VIEW_STABILITY?.markSaved(form,d);
 if(live())await ensure(ev,true);
 B().rr();B().toast('Resposta salva e disponível para a equipe');
}
async function savePerson(form){
 const d=new FormData(form),ev=String(d.get('event_id')),id=String(d.get('id')),
   obj={authority_id:String(d.get('authority_id')||'')||null,
    full_name:String(d.get('full_name')||'').trim(),
    role_title:String(d.get('role_title')||'').trim(),
    organization:String(d.get('organization')||'').trim(),
    participation:String(d.get('participation')),
    invitation_status:String(d.get('invitation_status')),
    honorific:String(d.get('honorific')||'').trim(),
    protocol_order:String(d.get('protocol_order')||'').trim()?Number(d.get('protocol_order')):null,
    represented_for:String(d.get('represented_for')||'').trim(),
    notes:String(d.get('notes')||'').trim()};
 if(obj.full_name.length<2)throw Error('Informe o nome completo');
 if(obj.protocol_order!==null&&(!Number.isInteger(obj.protocol_order)||obj.protocol_order<1||obj.protocol_order>99))throw Error('A ordem deve ser um número inteiro de 1 a 99');
 if(live()){
  if(id)await window.DCS_BACKEND.updateEventParticipant(id,obj);
  else await window.DCS_BACKEND.createEventParticipant(ev,obj);
  try{await ensure(ev,true);}catch(err){
   console.error('[DCS HUB] Participante salvo; falha na atualização da ficha',err);
   if(form.isConnected)B().closeOv();
   B().toast('Participante salvo. Não foi possível atualizar a lista; use Atualizar dados.');
   return;
  }
 }else{
  const st=current(ev);
  if(id){const old=st.participants.find(p=>p.id===id);if(old)Object.assign(old,obj);}
  else st.participants.push({...obj,id:'demo-person-'+Date.now(),event_id:ev,active:true});
 }
 if(live()){
  if(form.isConnected)B().closeOv();
  B().toast('Participante salvo na ficha do evento');
  return;
 }
 B().closeOv();B().rr();B().toast('Participante salvo na ficha do evento');
}
document.addEventListener('submit',e=>{
 if(e.target.id==='invite-log-form'){e.preventDefault();const frm=e.target,btn=frm.querySelector('[type=submit]');btn.disabled=true;saveInviteLog(frm).catch(err=>B().toast('Não foi possível registrar: '+err.message)).finally(()=>{if(btn.isConnected)btn.disabled=false;});return;}
 if(!['gab-answer-form','gab-person-form'].includes(submittedFormId(e.target))&&!e.target.hasAttribute('data-gab-form'))return;
 e.preventDefault();const frm=e.target,btn=frm.querySelector('[type=submit]');if(btn)btn.disabled=true;
 (submittedFormId(frm)==='gab-person-form'?savePerson(frm):saveAnswer(frm))
 .catch(err=>{
   if(['DCS_BRIEFING_CONFLICT','DCS_BRIEFING_MIGRATION_PENDING'].includes(err.code)){
    const note=document.createElement('div');note.className='hub-note';note.setAttribute('role','alert');
    note.textContent=err.message;
    frm.querySelector('.gab-concurrency-warning')?.remove();
    note.classList.add('gab-concurrency-warning');
    frm.prepend(note);
   }
   B()?.toast('Não foi possível salvar: '+err.message);
  })
 .finally(()=>{if(btn?.isConnected)btn.disabled=false;});
});
document.addEventListener('input',e=>{
 const field=e.target;const form=field.closest?.('[data-gab-form]');if(form&&['answer','status'].includes(field.name)){rememberAnswer(form);return;}if(!['invitation-subject','invitation-body'].includes(field.id))return;
 const host=field.closest('[data-invitation-event]'),draft=invitationDrafts.get(host?.dataset.invitationEvent);
 if(draft)draft[field.id==='invitation-subject'?'subject':'body']=field.value;
});
document.addEventListener('change',e=>{
 const formDraft=e.target.closest?.('[data-gab-form]');if(formDraft&&['answer','status'].includes(e.target.name)){rememberAnswer(formDraft);return;}
 if(e.target.id!=='gab-source-authority')return;
 const a=(directory||[]).find(x=>x.id===e.target.value),form=e.target.closest('form');if(!a||!form)return;
 form.elements.namedItem('full_name').value=a.name||'';
 form.elements.namedItem('role_title').value=a.role||'';
 form.elements.namedItem('organization').value=a.org||'';
});
document.addEventListener('click',e=>{
 const ar=e.target.closest('[data-day-arrival]');if(ar){recordArrival(ar.dataset.dayEvent,ar.dataset.dayArrival,ar);return;}
 const il=e.target.closest('[data-invite-log]');if(il){openInviteLog(il.dataset.inviteEvent,il.dataset.inviteLog);return;}
 const ig=e.target.closest('[data-invitation-generate]');if(ig){fillInvitation(B()?.E?.find(x=>x.id===ig.dataset.invitationGenerate));return;}
 const ic=e.target.closest('[data-invitation-copy]');if(ic){const field=$('#invitation-'+ic.dataset.invitationCopy);if(!field)return;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(field.value).then(()=>B().toast('Texto copiado')).catch(()=>{field.select();B().toast('Use Ctrl+C para copiar');});else{field.select();B().toast('Use Ctrl+C para copiar');}return;}
 const gf=e.target.closest('[data-guest-filter]');if(gf){guestFilter=gf.dataset.guestFilter;B().rr();return;}
 const gm=e.target.closest('[data-guest-mail]');if(gm){guestMail(gm.dataset.guestMail,gm);return;}
 if(e.target.closest('[data-guest-copy]')){const box=$('#guest-mail-text');if(box&&navigator.clipboard?.writeText)navigator.clipboard.writeText(box.value).then(()=>B().toast('Lista copiada')).catch(()=>{box.select();B().toast('Use Ctrl+C para copiar');});else box?.select();return;}
 const x=e.target.closest('[data-gab-refresh]');if(x){data.delete(x.dataset.gabRefresh);ensure(x.dataset.gabRefresh,true).catch(err=>B().toast(err.message));refreshView(x.dataset.gabRefresh);return;}
 const fil=e.target.closest('[data-gab-only-pending]');if(fil){onlyPending=!onlyPending;B().rr();return;}
 const mapLink=e.target.closest('[data-brief-open-map]');
 if(mapLink){const state=B()?.S,ev=B()?.E?.find(x=>x.id===mapLink.dataset.briefOpenMap);if(!state?.in||state.route!=='eventos'||state.ev!==ev?.id||!jkVenueProfile(ev))return;state.tb='participantes';state.jkFocus=ev.id;B().rr();return;}
 const copyBrief=e.target.closest('[data-brief-copy]');
 if(copyBrief){const state=B()?.S,ev=B()?.E?.find(x=>x.id===copyBrief.dataset.briefCopy);if(!state?.in||state.ev!==ev?.id||info(ev.id))return;
  const text=essentialBriefingText(ev,compactQuestions(ev,questionsForEvent(ev)),current(ev.id).answers||[]);
  if(!navigator.clipboard?.writeText){B().toast('Cópia indisponível neste navegador.');return;}
  navigator.clipboard.writeText(text).then(()=>B().toast('Ficha essencial copiada')).catch(()=>B().toast('Não foi possível copiar a ficha.'));
  return;
 }
 const jump=e.target.closest('[data-gab-jump]');if(jump){B().S.tb=jump.dataset.gabJump;B().rr();return;}
 const add=e.target.closest('[data-person-add]');if(add){openPersonForm(add.dataset.personAdd).catch(err=>B().toast(err.message));return;}
 const edit=e.target.closest('[data-person-edit]');if(edit){openPersonForm(edit.dataset.personEvent,edit.dataset.personEdit).catch(err=>B().toast(err.message));return;}
 const off=e.target.closest('[data-person-disable]');if(off){
  if(live())window.DCS_BACKEND.updateEventParticipant(off.dataset.personDisable,{active:false})
   .then(()=>ensure(off.dataset.personEvent,true)).then(()=>{B().closeOv();B().rr();B().toast('Pessoa retirada desta lista')}).catch(err=>B().toast(err.message));
  else{
   const person=(current(off.dataset.personEvent).participants||[]).find(p=>p.id===off.dataset.personDisable);
   if(person)person.active=false;B().closeOv();B().rr();
  }
 }
});
window.addEventListener?.('beforeunload',e=>{if(answerDrafts.size){e.preventDefault();e.returnValue='';}});
window.DCS_GABINETE={renderBriefing,compactBriefing,questionsForEvent,essentialQuestions:ev=>compactQuestions(ev,questionsForEvent(ev)),renderParticipants,renderJkFocus,hasVenueVisualizer:ev=>!!jkVenueProfile(ev),exitJkFocus:jkExitFocus,questions,ensure,getData(id){if(!live()&&!data.has(id))ensure(id);return data.get(id)||null;},reset};
})();