/* DCS HUB v0.13 — Materiais editáveis com aprovação do Cerimonial e DOCX.
 * Editor integral na aba de evento, sem popup. Todo documento oficial de saída
 * depende da versão aprovada, e o servidor rejeita conteúdo desatualizado.
 */
(function(){
'use strict';
const B=()=>window.DCS_BRIDGE;
const $=q=>document.querySelector(q);
const real=()=>!!window.DCS_BACKEND?.enabled;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kinds={roteiro:'Roteiro do evento',resumo_reuniao:'Resumo da reunião',nominata:'Nominata e saudações',prismas:'Prismas da mesa (PowerPoint)'};
const blockTypes={title:'Título',subtitle:'Subtítulo',heading:'Seção',text:'Parágrafo',bullet:'Item de lista',time:'Etapa/horário',meta:'Informação',note:'Observação'};
const state=new Map(),inflight=new Map(),mapReferences=new Map();
let editor=null,busy=false;
const drafts=new Map();
const draftKey=(id,kind)=>JSON.stringify([id,kind]);
const copyBlocks=blocks=>blocks.map(b=>({...b}));
function remember(){if(editor&&editor.dirty)drafts.set(draftKey(editor.eventId,editor.kind),copyBlocks(editor.blocks));}
function markDirty(){if(!editor)return;editor.dirty=true;remember();const note=$('[data-material-unsaved]');if(note)note.hidden=false;}
const now=()=>new Date().toISOString();
function reset(){state.clear();inflight.clear();mapReferences.clear();drafts.clear();editor=null;busy=false;}
function isEditor(){return B()?.S?.role!=='Leitor';}
function canApprove(){return ['Administrador','Gestor','Servidor Cerimonial'].includes(B()?.S?.role);}
function eventFor(id){return B()?.E?.find(e=>e.id===id);}
function canOperate(ev){return isEditor()&&!!ev&&ev.st!=='Cancelado';}
const fmt=d=>{try{return new Date(d).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});}catch(_){return 'A confirmar';}};
function latestSourceTime(ev){
 const data=window.DCS_GABINETE?.getData?.(ev.id)||{answers:[],participants:[]};
 const values=[ev.updatedAt,...(data.answers||[]).map(x=>x.updated_at),
  ...(data.participants||[]).map(x=>x.updated_at),
  ...(window.DCS_MEETINGS?.eventMeetings?.(ev.id)||[]).map(x=>x.updated_at)]
  .map(x=>Date.parse(x)).filter(Number.isFinite);
 return values.length?Math.max(...values):0;
}
function stale(ev,record,when){
 const instant=Date.parse(record?.[when]);
 return Number.isFinite(instant)&&latestSourceTime(ev)>instant+500;
}
async function load(eventId,force=false){
 if(!real()){if(!state.has(eventId))state.set(eventId,[]);return state.get(eventId);}
 if(state.has(eventId)&&!force)return state.get(eventId);
 if(inflight.has(eventId))return inflight.get(eventId);
 const req=window.DCS_BACKEND.listEventMaterials(eventId).then(rows=>{
  state.set(eventId,rows);return rows;
 }).finally(()=>inflight.delete(eventId));
 inflight.set(eventId,req);
 return req;
}
function rerender(eventId){
 if(B()?.S?.route==='eventos'&&B()?.S?.ev===eventId&&B()?.S?.tb==='materiais')B()?.rr();
}
function ensure(eventId){
 if(!state.has(eventId)&&!inflight.has(eventId)){
  load(eventId).then(()=>rerender(eventId)).catch(err=>{
   state.set(eventId,[]);B()?.toast('Falha ao carregar materiais: '+err.message);rerender(eventId);
  });
 }
 return state.has(eventId);
}
function get(evId,kind){return(state.get(evId)||[]).find(x=>x.kind===kind)||null;}
function status(rec,ev){
 if(!rec)return {text:'Ainda não preparado',key:'empty'};
 if(rec.approved_version===rec.version&&rec.approved_at){
  if(stale(ev,rec,'approved_at'))return {text:'Revisão vencida após mudanças',key:'stale'};
  return {text:'Aprovado para exportação',key:'approved'};
 }
 return {text:rec.approved_version?'Nova revisão necessária':'Rascunho a revisar',key:'draft'};
}
// Fonte exclusivamente salva no banco, sem confundir posição física com precedência.
function mapRoster(ev,row,participants){
 if(!row?.layout||!Number.isInteger(row.revision)||row.revision<1)return null;
 const l=row.layout,loc=String(ev.loc||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),areas=['jk','plenario jk','plenario juscelino','juscelino kubitschek','plenario juscelino kubitschek','auditorio juscelino kubitschek'].includes(loc)?['MS','MI','TH']:['MI'];
 const byId=new Map((participants||[]).filter(p=>p.active!==false&&p.invitation_status!=='declined'&&!(l.excluded||[]).includes(p.id)).map(p=>[p.id,p]));
 const rows=[],seen=new Set();
 for(const area of areas)for(const seat of [...(l.active?.[area]||[])].sort()){
  const id=l.seats?.[seat];if(!id||seen.has(id))continue;
  const official=byId.get(id),draft=l.drafts?.[id];if(!official&&!draft)continue;
  const person=official?{...official,...l.overrides?.[id]}:draft;
  if(!person.full_name?.trim())continue;
  seen.add(id);rows.push({seat,name:person.full_name,role:person.role_title||'Cargo a confirmar',official:!!official,confirmed:!!official&&official.invitation_status==='confirmed'});
 }
 return {revision:row.revision,rows};
}
async function loadMapReference(ev,gab){
 if(!real()||!window.DCS_GABINETE?.hasVenueVisualizer?.(ev))return null;
 const row=await window.DCS_BACKEND.getJkPlan(ev.id);
 const ref=mapRoster(ev,row,gab.participants);
 mapReferences.set(ev.id,ref);return ref;
}
function mapReferenceText(ref){
 return ['COMPOSIÇÃO FÍSICA SALVA — revisão '+ref.revision,'Posições não equivalem à precedência nem à confirmação de presença.',...ref.rows.map(p=>p.seat+' · '+p.name+' — '+p.role+(p.confirmed?' [presença confirmada]':' [a confirmar]')+(!p.official?' [somente no mapa]':''))].join('\n');
}
const mapHeading='COMPOSIÇÃO FÍSICA SALVA — revisão ';
function mapBlocks(ref){
 if(!ref?.rows.length)return [];
 return [{kind:'heading',text:mapHeading+ref.revision},{kind:'note',text:'Referência de montagem. Não representa precedência ou confirmação de presença.'},...ref.rows.map(p=>({kind:'bullet',text:p.seat+' · '+p.name+' — '+p.role+(p.confirmed?' [presença confirmada]':' [a confirmar]')+(!p.official?' [somente no mapa]':'')}))];
}
async function checkMapRevision(ev,blocks){
 const markers=(blocks||[]).filter(b=>b.text?.startsWith(mapHeading));
 if(!markers.length)return;
 const row=await window.DCS_BACKEND.getJkPlan(ev.id);
 if(!row||markers.some(b=>b.text!==mapHeading+row.revision))throw Error('A composição salva mudou. Atualize a referência do mapa e revise o material.');
}
function mapReferencePanel(ev){
 if(!real()||!window.DCS_GABINETE?.hasVenueVisualizer?.(ev))return '';
 const ref=mapReferences.get(ev.id);
 return '<section class="material-map-reference"><div><b>Composição salva do plenário</b><p class="mu">'+(ref?ref.rows.length+' lugares preenchidos · revisão '+ref.revision:'Consulte os nomes e cargos registrados no mapa.')+'</p></div><div class="hub-actions"><button class="btn" type="button" data-material-map-load>Consultar mapa salvo</button><button class="btn" type="button" data-material-map-open>Abrir plenário</button>'+(ref?.rows.length?'<button class="btn" type="button" data-material-map-copy>Copiar nomes e cargos</button>':'')+(editor?.eventId===ev.id&&['roteiro','nominata'].includes(editor.kind)&&canOperate(ev)?'<button class="btn" type="button" data-material-map-insert>Inserir referência na minuta</button>':'')+'</div>'+(ref?.rows.length?'<details><summary>Ver composição</summary><div class="material-map-list">'+ref.rows.map(p=>'<div><b>'+esc(p.seat+' · '+p.name)+'</b><small>'+esc(p.role+(p.confirmed?' · Confirmada':' · A confirmar')+(!p.official?' · Somente no mapa':''))+'</small></div>').join('')+'</div></details>':'')+'<small class="mu">Prismas oficiais continuam usando autoridades confirmadas na ficha Pessoas e mesa. O mapa é referência de montagem.</small></section>';
}
function materialThumbnail(kind,blocks){
 const list=Array.isArray(blocks)?blocks:[];
 if(kind==='prismas')return '<div class="material-thumb prism-thumb" aria-hidden="true"><div class="prism-face"><b>'+esc(String(list.find(x=>x.kind==='title')?.text||'NOME DA AUTORIDADE').slice(0,70))+'</b><small>PRISMA · MODELO</small></div><div class="prism-fold"></div></div>';
 return '<div class="material-thumb" aria-hidden="true"><div class="material-mini-paper"><div class="mini-brand">DCS HUB</div><strong>'+esc(kinds[kind]||'Documento')+'</strong>'+(list.length?list.slice(0,4).map(x=>'<div class="mini-excerpt">'+esc(String(x.text||'').slice(0,90))+'</div>').join(''):'<i></i><i></i><i></i><i></i>')+'</div></div>';
}
function cards(ev){
 const items=Object.entries(kinds).map(([kind,label])=>{const rec=get(ev.id,kind),draft=drafts.get(draftKey(ev.id,kind));return {kind,label,rec,draft,s:status(rec,ev)};});
 const count=key=>items.filter(x=>x.s.key===key&&!x.draft).length;
 return '<div class="materials-library-counts"><div><b>'+items.length+'</b><small>Modelos</small></div><div><b>'+count('approved')+'</b><small>Aprovados</small></div><div><b>'+items.filter(x=>x.draft||['draft','stale'].includes(x.s.key)).length+'</b><small>Para revisar</small></div></div><div class="materials-grid">'+items.map(({kind,label,rec,draft,s})=>{
 const prism=kind==='prismas',format=prism?'PPTX':'DOCX',local=!!draft;
 return '<article class="materials-card material-library-card">'+materialThumbnail(kind,draft||rec?.blocks)+
 '<div class="materials-card-top"><span class="material-format">'+format+'</span><span class="materials-status materials-'+(local?'draft':s.key)+'">'+esc(local?'Rascunho local não salvo':s.text)+'</span></div>'+
 '<h3>'+esc(label)+'</h3>'+
 (rec?'<small>Versão '+esc(rec.version)+' · salvo '+esc(fmt(rec.saved_at))+'</small>':'<small>Sem versão salva</small>')+
 '<div class="material-library-actions">'+(rec||local||canOperate(ev)?'<button type="button" class="btn '+(rec?'':'pri')+'" data-material-open="'+esc(kind)+'">'+(local?'Continuar rascunho':rec?(canOperate(ev)?'Abrir / revisar':'Visualizar'):'Preparar documento')+'</button>':'<span class="material-version">Indisponível para consulta</span>')+
 (rec&&s.key==='approved'&&!local?'<button type="button" class="btn" data-material-export="'+esc(kind)+'">Baixar '+format+'</button>':'')+'</div></article>';
 }).join('')+'</div><details class="ui-help"><summary>Sobre os modelos e a exportação</summary><p>Roteiro: sequência do evento. Resumo: decisões e providências. Nominata: saudações e cargos. Prismas: identificação da mesa em dois lados. Revise os documentos antes de exportar.</p></details>';
}
function selectTypes(current){
 return '<select class="fi material-type-select" data-material-type>'+
 Object.entries(blockTypes).map(([k,v])=>'<option value="'+k+'"'+(current===k?' selected':'')+'>'+esc(v)+'</option>').join('')+
 '</select>';
}
function blockEditor(block,i,canEdit){
 const value=esc(block.text||'');
 if(!canEdit)return '<div class="material-read-block material-read-'+esc(block.kind)+'">'+
  (blockTypes[block.kind]==='Seção'?'<small>SEÇÃO</small>':'')+'<p>'+value+'</p></div>';
 return '<div class="material-block" data-material-row><div class="material-block-controls">'+
  selectTypes(block.kind)+
  '<button class="btn" data-material-move="'+i+':-1" type="button" title="Mover para cima">↑</button>'+
  '<button class="btn" data-material-move="'+i+':1" type="button" title="Mover para baixo">↓</button>'+
  '<button class="btn" data-material-remove="'+i+'" type="button" title="Remover trecho">×</button></div>'+
  '<textarea class="fi" data-material-text="'+i+'" maxlength="2000" rows="'+(block.text?.length>150?3:2)+'" aria-label="Texto do trecho '+(i+1)+'">'+value+'</textarea></div>';
}
function editView(ev){
 const kind=editor?.kind,rec=get(ev.id,kind);
 const allowed=canOperate(ev),isPrism=kind==='prismas';
 const approved=status(rec,ev).key==='approved';
 const warning=status(rec,ev).key==='stale';
 const visibleBlocks=editor?.blocks||[];
 return '<div class="material-doc-view"><div class="material-doc-toolbar">'+
 '<button class="btn" data-material-back type="button">← Voltar aos modelos</button>'+
 '<div class="hub-actions"><span class="materials-status materials-'+status(rec,ev).key+'">'+esc(status(rec,ev).text)+'</span>'+
  (rec?'<span class="material-version">Versão '+rec.version+'</span>':'')+'</div></div>'+
 '<div class="material-doc-title"><span class="hub-kicker">Documento editável · Conferência</span><h2>'+esc(kinds[kind])+'</h2>'+
 '<p>'+(isPrism?'Corrija tratamentos, cargos e ordens na ficha Pessoas e mesa. Regenere o documento antes de salvar. O PowerPoint exportado será editável.':'Revise a minuta com as informações do evento. O texto continua editável; nenhum arquivo é publicado automaticamente.')+'</p></div>'+
 (warning?'<div class="materials-warning">A Ficha do Gabinete, os participantes ou o evento mudaram após a aprovação. Gere ou revise e salve uma nova versão para obter outra autorização.</div>':'')+
 '<p class="materials-warning" data-material-unsaved role="status"'+(editor.dirty?'':' hidden')+'>Alterações não salvas. Mantidas somente nesta sessão; salve antes de sair ou recarregar.</p>'+
 '<div class="material-actionbar">'+
 (allowed?'<button class="btn" data-material-generate="'+esc(kind)+'" type="button">Regerar a partir do HUB</button>':'')+(isPrism?'<button class="btn" data-material-people type="button">Conferir Pessoas e mesa</button>':'')+
 (allowed?'<button class="btn pri" data-material-save="'+esc(kind)+'" type="button">Salvar rascunho</button>':'')+
 (rec&&approved?'<button class="btn pri" data-material-export="'+esc(kind)+'" type="button">'+(isPrism?'Baixar PowerPoint (.pptx)':'Baixar Word (.docx)')+'</button>':'')+
 '</div>'+
 '<div class="material-paper"><div class="material-paper-kicker">DCS HUB · MINUTA DO CERIMONIAL</div>'+
 '<div class="material-paper-note">Informações preliminares permanecem como A CONFIRMAR. O usuário revisor responde pela conferência institucional.</div>'+
 '<div class="material-edit-list">'+(visibleBlocks.length?visibleBlocks.map((x,i)=>blockEditor(x,i,allowed&&!isPrism)).join(''):'<p>Sem conteúdo. Clique em regerar.</p>')+'</div>'+
 '</div>'+
 (allowed&&!isPrism?'<div class="material-actionbar"><button class="btn" data-material-add type="button">+ Adicionar trecho</button>'+
 '<button class="btn pri" data-material-save="'+esc(kind)+'" type="button">Salvar rascunho</button></div>':'')+
 '<section class="material-review"><h3>Conferência do Cerimonial</h3>'+
 '<p>Somente Servidor Cerimonial, Gestor ou Administrador pode aprovar a versão para exportação. Se o briefing for alterado, o documento precisa passar por nova revisão.</p>'+
 (rec?'<p><b>Versão '+rec.version+'</b> · '+esc(rec.approved_at?'Aprovação anterior: '+fmt(rec.approved_at):'Ainda sem aprovação')+'</p>':'<p>Salve um rascunho para iniciar a conferência.</p>')+
 (rec&&canApprove()&&canOperate(ev)&&!approved&&!warning?
  '<label class="material-confirm"><input type="checkbox" id="material-review-check"> Conferi os dados, as pendências, a composição da mesa e autorizo a exportação desta versão como documento revisado.</label>'+
  '<button class="btn pri" data-material-approve="'+esc(kind)+'" type="button">Aprovar versão '+rec.version+'</button>':'')+
 (rec&&approved?'<p class="materials-approved-note">Esta versão está aprovada. Se editar ou regerar, a aprovação precisará ser refeita.</p>':'')+
 '</section></div>';
}
function render(ev){
 if(!ensure(ev.id))return '<section class="card p"><p>Carregando documentos do evento…</p></section>';
 return '<div class="materials-shell"><header class="materials-head"><div class="hub-kicker">Cerimonial · Documentos do evento</div>'+
 '<h2>Materiais para impressão</h2>'+
 '<p>Revise antes de exportar. Modelos originais não publicados no GitHub.</p></header>'+
 mapReferencePanel(ev)+(editor?.eventId===ev.id?editView(ev):cards(ev))+
 '</div>';
}
function captureInput(e){
 if(!editor||busy||!e.target.closest('#view [data-material-row]'))return;
 const rows=[...document.querySelectorAll('#view [data-material-row]')];
 editor.blocks=rows.map(row=>({kind:row.querySelector('[data-material-type]')?.value||'text',text:String(row.querySelector('[data-material-text]')?.value||'').slice(0,2000)}));markDirty();
}
document.addEventListener('input',captureInput);
document.addEventListener('change',captureInput);
window.addEventListener('beforeunload',e=>{if(drafts.size){e.preventDefault();e.returnValue='';}});
function collect(){
 if(!editor)return [];
 const rows=[...document.querySelectorAll('#view [data-material-row]')];
 if(rows.length){
  editor.blocks=rows.map(row=>({
   kind:row.querySelector('[data-material-type]')?.value||'text',
   text:String(row.querySelector('[data-material-text]')?.value||'').trim().slice(0,2000)
  })).filter(x=>x.text.length);
 }
 return editor.blocks.map(x=>({...x}));
}
async function start(evId,kind){
 if(!kinds[kind])return;
 const ev=eventFor(evId);if(!ev)return;
 await load(evId);
 remember();
 const rec=get(evId,kind),draft=drafts.get(draftKey(evId,kind));
 if(draft)editor={eventId:evId,kind,blocks:copyBlocks(draft),dirty:true};
 else if(rec)editor={eventId:evId,kind,blocks:rec.blocks.map(b=>({...b}))};
 else if(canOperate(ev)){
  await generate(evId,kind,true);
  return;
 }else editor={eventId:evId,kind,blocks:[]};
 rerender(evId);
}
async function generate(evId,kind,first=false){
 const ev=eventFor(evId);if(!ev||!canOperate(ev))throw Error('Sem permissão para preparar materiais');
 if(!first&&editor?.blocks?.length&&!window.confirm('Substituir o texto em edição pelos dados atuais do HUB? Alterações ainda não salvas serão perdidas.'))return;
 const gab=await window.DCS_GABINETE.ensure(evId,true);
 if(real())await window.DCS_BACKEND.refreshMeetings();
 const meetings=window.DCS_MEETINGS?.eventMeetings?.(evId)||[];
 const tasks=(B()?.T||[]).filter(t=>t.eid===evId);
 const questions=window.DCS_GABINETE.essentialQuestions?.(ev)||window.DCS_GABINETE.questions(ev.kind);
 const blocks=window.DCS_MATERIAL_BUILDER.build(kind,ev,gab,meetings,tasks,questions);
 editor={eventId:evId,kind,blocks,dirty:true};remember();
 rerender(evId);
}
async function save(evId,kind){
 const ev=eventFor(evId);
 if(!canOperate(ev))throw Error('Sem permissão para salvar rascunho');
 const blocks=kind==='prismas'?editor.blocks.map(x=>({...x})):collect();if(blocks.length<2||blocks.length>140)throw Error('O documento precisa ter de 2 a 140 trechos');
 if(blocks.some(x=>!blockTypes[x.kind]||!x.text||x.text.length>2000))throw Error('Verifique os textos e categorias dos trechos');
 if(real()){await checkMapRevision(ev,blocks);await window.DCS_BACKEND.saveEventMaterial(evId,kind,blocks);}
 else{
  const list=await load(evId),rec=get(evId,kind);
  if(rec){rec.blocks=blocks;rec.version++;rec.saved_at=now();}
  else list.push({event_id:evId,kind,blocks,version:1,approved_version:null,
    saved_at:now(),approved_at:null});
 }
 await load(evId,true);
 drafts.delete(draftKey(evId,kind));
 editor={eventId:evId,kind,blocks};
 rerender(evId);
 B().toast('Rascunho salvo · aguardando conferência');
}
async function approve(evId,kind){
 const ev=eventFor(evId),rec=get(evId,kind);
 if(!canApprove()||!canOperate(ev)||!rec)throw Error('Apenas Cerimonial ou gestão pode aprovar');
 if(stale(ev,rec,'saved_at'))throw Error('Dados do evento alterados depois do rascunho. Refaça a revisão');
 if(editor?.eventId===evId&&editor.kind===kind&&JSON.stringify(collect())!==JSON.stringify(rec.blocks))throw Error('Há alterações não salvas. Salve antes de aprovar');
 if(['nominata','prismas'].includes(kind)){
  const data=await window.DCS_GABINETE.ensure(evId,true);
  const mesa=window.DCS_MATERIAL_BUILDER.orderedMesa(data);
  const confirmed=mesa.filter(p=>p.invitation_status==='confirmed');
  if(!confirmed.length||mesa.some(p=>p.invitation_status!=='confirmed'||!p.protocol_order||!p.honorific?.trim()||!p.role_title?.trim())||
     new Set(confirmed.map(p=>p.protocol_order)).size!==confirmed.length)
   throw Error('Confirme a mesa e preencha tratamento, cargo e ordem sem duplicação em Pessoas e mesa');
 }
 if(real())await checkMapRevision(ev,rec.blocks);
 if(!$('#material-review-check')?.checked)throw Error('Confirme que revisou o conteúdo e as pendências');
 if(real())await window.DCS_BACKEND.approveEventMaterial(evId,kind,rec.version);
 else{rec.approved_version=rec.version;rec.approved_at=now();}
 await load(evId,true);rerender(evId);
 B().toast('Documento revisado e liberado para Word');
}
async function exportDoc(evId,kind){
 const ev=eventFor(evId),rec=get(evId,kind);
 if(!rec||status(rec,ev).key!=='approved')throw Error('A versão precisa estar aprovada e atualizada');
 // Não usa o rascunho local: sempre consulta a versão aprovada e atual no backend.
 const blocks=real()?await window.DCS_BACKEND.exportEventMaterial(evId,kind):rec.blocks;
 if(editor?.eventId===evId&&editor.kind===kind&&JSON.stringify(collect())!==JSON.stringify(rec.blocks))throw Error('Edições não salvas. Salve e aprove novamente');
 if(real())await checkMapRevision(ev,blocks);
 const isPptx=kind==='prismas';
 const file=isPptx?window.DCS_PRISMA_PPTX.create(blocks):window.DCS_DOCX.create(blocks,{status:'approved',version:rec.version,reviewedAt:rec.approved_at});
 const name=window.DCS_DOCX.filename(isPptx?'roteiro':kind,ev.t).replace(/^Roteiro_/,isPptx?'Prismas_':'Roteiro_');
 window.DCS_DOCX.download(file,isPptx?name.replace(/\.docx$/,'.pptx'):name);
 B().toast(isPptx?'PowerPoint editável gerado':'Word editável gerado');
}
function act(action){if(busy)return;busy=true;
 Promise.resolve().then(action).catch(e=>B()?.toast('Documento: '+e.message))
 .finally(()=>{busy=false;});
}
document.addEventListener('click',e=>{
 const mapOpen=e.target.closest('[data-material-map-open]');if(mapOpen){const ev=eventFor(B()?.S?.ev);if(ev&&window.DCS_GABINETE?.hasVenueVisualizer?.(ev)){remember();B().S.tb='participantes';B().S.jkFocus=ev.id;B().rr();}return;}
 const mapLoad=e.target.closest('[data-material-map-load]');if(mapLoad){act(async()=>{const ev=eventFor(B()?.S?.ev);if(!ev)return;const gab=await window.DCS_GABINETE.ensure(ev.id,true);const ref=await loadMapReference(ev,gab);rerender(ev.id);B().toast(ref?'Composição salva consultada':'Nenhuma composição salva neste evento');});return;}
 const mapInsert=e.target.closest('[data-material-map-insert]');if(mapInsert){act(async()=>{
  const ev=eventFor(B()?.S?.ev);if(!ev||!canOperate(ev)||editor?.eventId!==ev.id||!['roteiro','nominata'].includes(editor.kind))return;
  const gab=await window.DCS_GABINETE.ensure(ev.id,true),ref=await loadMapReference(ev,gab);
  if(!ref?.rows.length)throw Error('Nenhum nome na composição salva');
  const blocks=collect();
  if(blocks.some(b=>b.text.startsWith(mapHeading)))throw Error('Remova a referência anterior da minuta antes de inserir outra.');
  const extra=mapBlocks(ref);if(blocks.length+extra.length>140)throw Error('A composição excede o limite de 140 trechos. Use Copiar nomes e cargos.');
  editor.blocks=blocks.concat(extra);markDirty();rerender(ev.id);B().toast('Referência inserida na minuta. Revise antes de salvar.');
 });return;}
 const mapCopy=e.target.closest('[data-material-map-copy]');if(mapCopy){act(async()=>{const ev=eventFor(B()?.S?.ev);if(!ev)return;const gab=await window.DCS_GABINETE.ensure(ev.id,true),ref=await loadMapReference(ev,gab);if(!ref?.rows.length)throw Error('Nenhum nome na composição salva');if(!navigator.clipboard?.writeText)throw Error('Cópia indisponível');await navigator.clipboard.writeText(mapReferenceText(ref));B().toast('Composição copiada');rerender(ev.id);});return;}
 const goPeople=e.target.closest('[data-material-people]');if(goPeople){B().S.tb='participantes';B().rr();return;}
 const opening=e.target.closest('[data-material-open]');
 if(opening){const id=B()?.S.ev;act(()=>start(id,opening.dataset.materialOpen));return;}
 const back=e.target.closest('[data-material-back]');if(back){if(busy)return;remember();editor=null;rerender(B()?.S.ev);return;}
 const generateBtn=e.target.closest('[data-material-generate]');
 if(generateBtn){act(()=>generate(B()?.S.ev,generateBtn.dataset.materialGenerate));return;}
 const saveBtn=e.target.closest('[data-material-save]');
 if(saveBtn){act(()=>save(B()?.S.ev,saveBtn.dataset.materialSave));return;}
 const approveBtn=e.target.closest('[data-material-approve]');
 if(approveBtn){act(()=>approve(B()?.S.ev,approveBtn.dataset.materialApprove));return;}
 const exportBtn=e.target.closest('[data-material-export]');
 if(exportBtn){act(()=>exportDoc(B()?.S.ev,exportBtn.dataset.materialExport));return;}
 if(e.target.closest('[data-material-add]')){
  const blocks=collect();
  blocks.push({kind:'text',text:'Novo trecho — preencher antes de salvar'});
  editor.blocks=blocks;markDirty();rerender(editor.eventId);return;
 }
 const rem=e.target.closest('[data-material-remove]');
 if(rem){const blocks=collect();blocks.splice(Number(rem.dataset.materialRemove),1);editor.blocks=blocks;markDirty();rerender(editor.eventId);return;}
 const mv=e.target.closest('[data-material-move]');
 if(mv){
  const blocks=collect(),[a,d]=mv.dataset.materialMove.split(':').map(Number),b=a+d;
  if(b>=0&&b<blocks.length)[blocks[a],blocks[b]]=[blocks[b],blocks[a]];
  editor.blocks=blocks;markDirty();rerender(editor.eventId);
 }
});
window.DCS_MATERIALS={render,reset,load,start,status,sourceChanged:stale};
})();