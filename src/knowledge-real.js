/* DCS HUB 0.5 — Central de Documentos e Conhecimento
 * Modo demo: somente exemplos em memória. Supabase: apenas com credenciais reais.
 * Nenhum arquivo externo é copiado; não contém integrações Microsoft Graph.
 */
(function(){
'use strict';
const KINDS=[['roteiro','Roteiro'],['nominata','Nominata'],['modelo','Modelo'],['convite','Convite'],['briefing','Briefing'],['referencia','Referência']];
const CATEGORIES=[['geral','Geral'],['cerimonial','Cerimonial'],['exposicoes','Exposições'],['visitas','Visitas guiadas'],['comunicacao','Comunicação visual']];
const LABEL_KIND=Object.fromEntries(KINDS);
const LABEL_CATEGORY=Object.fromEntries(CATEGORIES);
const LABEL_PROVIDER={sharepoint:'SharePoint',onedrive:'OneDrive'};
const state={mode:null,loaded:false,loading:null,docs:[],articles:[],revisions:{},q:'',kind:'all',provider:'all',category:'all',status:'all',error:null,busy:false,seq:10};
const $=(s,r=document)=>r.querySelector(s);
const bridge=()=>window.DCS_BRIDGE;
const isLive=()=>!!(window.DCS_BACKEND&&window.DCS_BACKEND.enabled);
const isEditor=()=>bridge().S.role!=='Leitor';
const isManager=()=>['Gestor','Administrador'].includes(bridge().S.role);
const me=()=>isLive()?window.DCS_BACKEND.currentUserId():'demo-me';
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const now=()=>new Date().toISOString();
const tagList=v=>String(v||'').split(',').map(s=>s.trim()).filter(Boolean).slice(0,8).map(x=>x.slice(0,40));
const label=(map,x)=>map[x]||x||'Outro';
const humanDate=x=>x?new Date(x).toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'}):'—';
const isOwn=x=>x&&(x.created_by===me()||x.author_id===me());
const canManage=x=>isEditor()&&(isManager()||isOwn(x));
const opts=(arr,val,empty)=> (empty?'<option value="">'+esc(empty)+'</option>':'')+arr.map(([v,l])=>'<option value="'+esc(v)+'"'+(v===val?' selected':'')+'>'+esc(l)+'</option>').join('');
const empty=txt=>'<div class="hub-empty"><strong>Nada por aqui ainda</strong><span>'+esc(txt)+'</span></div>';
const tags=x=>(x||[]).map(t=>'<span class="hub-tag">'+esc(t)+'</span>').join('');
const pill=x=>'<span class="hub-tag">'+esc(x)+'</span>';
const docTitle=x=>'<b class="hub-item-title">'+esc(x.title)+'</b>';
function cloudProvider(value){
 try{const url=new URL(String(value));if(url.protocol!=='https:'||url.username||url.password||url.port)return null;
 const host=url.hostname.toLowerCase();
 if(host==='1drv.ms'||host==='onedrive.live.com'||host.endsWith('.onedrive.com'))return 'onedrive';
 if(host.endsWith('.sharepoint.com'))return 'sharepoint';
 }catch(_){}
 return null;
}
function safeReference(value){
  try{
    const url=new URL(String(value));
    if(url.protocol!=='https:'||url.username||url.password)return null;
    const host=url.hostname.toLowerCase();
    // Links institucionais do SharePoint e do OneDrive; nenhum encurtador genérico.
    if(cloudProvider(url.toString()))return url.toString();
  }catch(_){}
  return null;
}
// Conteúdo editorial: sem HTML livre para impedir scripts injetados.
function mediaSource(m){
 const s=String(m?.src||m?.url||'');
 if(/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(s)&&s.length<4500000&&!isLive())return s;
 try{const u=new URL(s);if(u.protocol==='https:'&&!u.username&&!u.password)return u.toString();}catch(_){}
 return '';
}
function articleMedia(a){return Array.isArray(a?.media)?a.media.slice(0,6):[];}
function editorialFig(m){
 const src=mediaSource(m);if(!src)return '';
 return '<figure class="editorial-media"><img loading="lazy" src="'+esc(src)+'" alt="'+esc(m.caption||'Fotografia ilustrativa do artigo')+'"><figcaption>'+
 esc(m.caption||'')+(m.credit?' · Foto: '+esc(m.credit):'')+'</figcaption></figure>';
}
function editorialText(body){
 const lines=String(body||'').split(/\n/);let p=[],out=[];
 const flush=()=>{if(p.length){out.push('<p>'+p.join(' ')+'</p>');p=[];}};
 for(const line of lines){
  const t=line.trim();
  if(!t){flush();continue;}
  if(t.startsWith('## ')){flush();out.push('<h2>'+esc(t.slice(3))+'</h2>');continue;}
  if(t.startsWith('### ')){flush();out.push('<h3>'+esc(t.slice(4))+'</h3>');continue;}
  p.push(esc(t).replace(/\*\*(.{1,120}?)\*\*/g,'<strong>$1</strong>'));
 }
 flush();return out.join('');
}
function fileAsImageData(file){
 return new Promise((resolve,reject)=>{
  if(!['image/png','image/jpeg','image/webp'].includes(file?.type)||file.size>2*1024*1024){
   reject(new Error('Na demonstração, cada foto deve ser PNG/JPG/WebP de até 2 MB'));return;
  }
  const reader=new FileReader();
  reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error('Falha ao ler a imagem'));
  reader.readAsDataURL(file);
 });
}
function photoInputs(a){
 const existing=articleMedia(a);
 const existingHtml=existing.length?'<p class="editorial-form-hint">Fotos atuais: desmarque as que deseja retirar desta matéria.</p><div class="editorial-image-preview">'+existing.map((m,i)=>{
  const src=mediaSource(m);
  return '<label class="editorial-preview-tile">'+(src?'<img src="'+esc(src)+'" alt="'+esc(m.caption||'Foto atual')+'">':'')+
   '<small><input type="checkbox" name="keep_image" value="'+i+'" checked> Manter foto '+(i+1)+'</small></label>';
 }).join('')+'</div>':'';
 const rows=[0,1,2].map(i=>'<div class="editorial-photo-row"><div class="wide"><b class="editorial-label">Nova imagem '+(i+1)+'</b></div>'+
 '<label class="wide">Arquivo local (JPG, PNG ou WebP)<input type="file" class="fi" name="image_file_'+i+'" accept="image/jpeg,image/png,image/webp"></label>'+
 '<label class="wide">Ou URL HTTPS pública da imagem<input class="fi" type="url" name="image_url_'+i+'" placeholder="https://...imagem.jpg" maxlength="1800"></label>'+
 '<label>Legenda<input class="fi" name="image_caption_'+i+'" maxlength="220" placeholder="Descreva a fotografia"></label>'+
 '<label>Crédito da foto<input class="fi" name="image_credit_'+i+'" maxlength="120" placeholder="Nome do fotógrafo ou setor"></label></div>').join('');
 return '<div class="editorial-image-editor"><b>Fotografias da matéria</b><p>A primeira imagem aparece como capa; as demais formam uma galeria abaixo do texto. Cada foto pode ter legenda e crédito. Máximo de seis imagens por matéria.</p>'+
 existingHtml+'<div class="editorial-photo-rows">'+rows+'</div><p class="editorial-form-hint">'+
 (isLive()?'Os arquivos serão guardados em armazenamento privado do Supabase, após configurar a migração 005.':
 'Fotos locais aparecem somente nesta sessão de demonstração. Não envie fotos reais de servidores ou eventos internos ao site público.')+'</p></div>';
}
function selectedEventName(id){
  if(!id)return 'Sem evento vinculado';
  return bridge().E.find(x=>x.id===id)?.t||'Evento indisponível';
}
function selectedTaskName(id){
  if(!id)return '';
  return bridge().T.find(x=>x.id===id)?.t||'Tarefa indisponível';
}
function demoSeed(){
 const e=bridge().E;
 const event=e.find(x=>x.c==='cer')?.id||null;
 const expo=e.find(x=>x.c==='exp')?.id||null;
 const date=now();
 const d=[
 ['Roteiro de sessão solene — demonstração','roteiro','sharepoint','Estrutura fictícia de roteiro para revisão futura.',event,['EXEMPLO','Cerimonial']],
 ['Nominata de autoridades — demonstração','nominata','onedrive','Documento ilustrativo, sem nomes ou autoridades reais.',event,['EXEMPLO','Protocolo']],
 ['Modelo de convite institucional — demonstração','modelo','sharepoint','Referência fictícia de modelo para convites.',event,['EXEMPLO','Comunicação visual']],
 ['Checklist de exposição — demonstração','modelo','sharepoint','Apenas metadados fictícios, nenhum arquivo anexado.',expo,['EXEMPLO','Exposições']],
 ['Briefing de visita guiada — demonstração','briefing','onedrive','Referência de teste, sem acesso a arquivos externos.',null,['EXEMPLO','Visitas']]
 ];
 state.docs=d.map((x,i)=>({id:'demo-doc-'+i,title:x[0],kind:x[1],provider:x[2],reference_url:null,description:x[3],event_id:x[4],task_id:null,tags:x[5],created_by:'demo-other',created_at:date,updated_at:date}));
 const articleData=[
 ['Primeiros passos na DCS — EXEMPLO','geral','Apresentação ilustrativa do fluxo de trabalho do HUB.','Este conteúdo é demonstrativo.\n\n1. Cadastre uma atividade e vincule o responsável.\n2. O gestor confirma a atividade quando estiver validada.\n3. Registre as tarefas, documentos e etapas.\n\nAntes de usar institucionalmente, substitua este texto por um procedimento oficial aprovado.',['EXEMPLO','Integração']],
 ['Como estruturar um roteiro cerimonial — EXEMPLO','cerimonial','Modelo inicial para uma revisão pela equipe de Cerimonial.','DOCUMENTO DEMONSTRATIVO — NÃO É NORMA DE CERIMONIAL.\n\nDefina o objetivo da atividade, horário, local, autoridades previstas e equipe designada.\n\nPrepare o roteiro, envie para revisão do gestor e arquive o material final no SharePoint, vinculando sua referência ao evento.',['EXEMPLO','Roteiros']],
 ['Fluxo ilustrativo de exposição — EXEMPLO','exposicoes','Etapas de recebimento, montagem e encerramento.','MATERIAL ILUSTRATIVO.\n\nRegistre o período completo de início e término da exposição. A agenda do HUB deve exibir cada dia do intervalo.\n\nAtribua responsáveis pela montagem, atendimento e desmontagem.',['EXEMPLO','Exposições']],
 ['Orientação em revisão — EXEMPLO','visitas','Rascunho fictício que não aparece para leitores.','RASCUNHO DE TREINAMENTO.\n\nEste texto foi criado para simular um artigo ainda não publicado.',['EXEMPLO','Rascunho']]
 ];
 state.articles=articleData.map((x,i)=>({id:'demo-art-'+i,title:x[0],category:x[1],summary:x[2],body:x[3],tags:x[4],status:i===3?'draft':'published',event_id:null,author_id:'demo-other',version:1,media:i===0?[{url:'https://www3.al.sp.gov.br/repositorio/noticia/N-07-2026/fg366742.jpg',caption:'Sede da Assembleia Legislativa do Estado de São Paulo — fotografia pública de referência.',credit:'Agência ALESP (imagem de referência)'}]:[],created_at:date,updated_at:date}));
 state.revisions={};
 state.articles.forEach(x=>{state.revisions[x.id]=[{id:'rev-'+x.id,article_id:x.id,version:1,title:x.title,body:x.body,summary:x.summary,status:x.status,category:x.category,created_at:date}]});
}
function reset(){fileCache.clear();fileOwnerKey=null;state.loaded=false;state.loading=null;state.mode=null;state.docs=[];state.articles=[];state.revisions={};state.error=null;state.q='';state.kind='all';state.provider='all';state.category='all';state.status='all';}
async function ensureData(){
 const mode=isLive()?'live':'demo';
 if(state.mode!==mode){state.loaded=false;state.loading=null;state.docs=[];state.articles=[];state.revisions={};state.error=null;state.mode=mode;}
 if(state.loaded)return;
 if(state.loading)return state.loading;
 state.loading=(async()=>{
  if(mode==='live'){
   const data=await Promise.all([window.DCS_BACKEND.listDocuments(),window.DCS_BACKEND.listArticles()]);
   state.docs=data[0];state.articles=data[1];
  }else demoSeed();
  state.loaded=true;state.error=null;
 })();
 try{await state.loading;}catch(err){state.error=err.message||'Não foi possível carregar dados';throw err;}
 finally{state.loading=null;}
}
function note(){
 return isLive()
 ?'Índice de referências: os arquivos continuam no SharePoint ou OneDrive e respeitam as permissões Microsoft. Nenhum arquivo foi copiado.'
 :'Prévia pública com exemplos inteiramente fictícios. Não cole links de arquivos internos ou dados pessoais nesta demonstração. As alterações somem ao recarregar.';
}
function stats(arr){return arr.map(([t,v])=>'<div class="card hub-stat"><small>'+esc(t)+'</small><b>'+esc(v)+'</b></div>').join('');}
function hero(what){
 const docs=what==='documents';
 return '<section class="hub-hero"><div class="hub-head"><div><div class="hub-kicker">Acervo institucional · Fase 3</div><h1>'+(docs?'Central de Documentos':'Wiki DCS · Conhecimento')+'</h1><p>'+(docs?'Cada documento no contexto certo: evento, tarefa, categoria e acesso original na Microsoft.':'Procedimentos consultáveis, artigos versionados e memória de trabalho para a Divisão.')+'</p></div>'+
 '<div class="hub-actions"><button class="btn" data-k-nav="'+(docs?'conhecimento':'documentos')+'">'+(docs?'Abrir Wiki DCS':'Ver documentos')+'</button>'+
 (isEditor()?'<button class="btn pri" data-k-add="'+(docs?'doc':'article')+'">+ '+(docs?'Nova referência':'Novo artigo')+'</button>':'')+'</div></div></section>';
}
function cardDoc(d,compact=false){
 const link=safeReference(d.reference_url);
 const typ=label(LABEL_KIND,d.kind);
 const name=label(LABEL_PROVIDER,d.provider);
 const foot='<div class="hub-item-foot"><small>'+(link?'Arquivo externo':'Exemplo sem arquivo')+'</small><div class="hub-actions">'+
 (canManage(d)?'<button class="btn" data-k-edit-doc="'+esc(d.id)+'">Editar</button>':'')+
 (link?'<button class="btn pri" data-k-open-doc="'+esc(d.id)+'">Abrir</button>':'')+
 '</div></div>';
 if(compact)return '<div class="hub-event-item"><div><div class="hub-item-title">'+esc(d.title)+'</div><small>'+esc(typ)+' · '+esc(name)+'</small></div><div class="hub-actions">'+
 (canManage(d)?'<button class="btn" data-k-edit-doc="'+esc(d.id)+'">Editar</button>':'')+
 (link?'<button class="btn pri" data-k-open-doc="'+esc(d.id)+'">Abrir</button>':'')+
 '</div></div>';
 return '<article class="hub-item"><div style="display:flex;justify-content:space-between;gap:9px"><div class="hub-icon">'+(d.kind==='nominata'?'N':d.kind==='roteiro'?'R':d.kind==='modelo'?'M':'F')+'</div>'+pill(name)+'</div><div>'+docTitle(d)+'<p>'+esc(d.description||'Sem descrição')+'</p></div>'+
 '<div class="hub-tags">'+pill(typ)+tags(d.tags)+'</div>'+
 '<small class="mu">'+esc(selectedEventName(d.event_id))+(d.task_id?' · '+esc(selectedTaskName(d.task_id)):'')+'</small>'+foot+'</article>';
}
function cardArticle(a){
 const media=articleMedia(a),source=media.length?mediaSource(media[0]):'';
 const badge=a.status==='published'?'Publicada':'Rascunho';
 return '<article class="hub-item editorial-card">'+
 '<div class="editorial-cover-thumb">'+(source?'<img loading="lazy" src="'+esc(source)+'" alt="'+esc(media[0].caption||'Fotografia de capa')+'">':'<span class="editorial-placeholder">DCS · Revista Interna</span>')+'</div>'+
 '<div class="editorial-card-body"><div class="editorial-meta"><span class="editorial-category">'+esc(label(LABEL_CATEGORY,a.category))+'</span><span>·</span><span>'+esc(humanDate(a.updated_at))+'</span><span>·</span><span>'+esc(badge)+'</span></div>'+
 '<h3>'+esc(a.title)+'</h3><p>'+esc(a.summary||'Clique para ler a matéria completa.')+'</p>'+
 '<div class="editorial-card-footer"><small class="mu">Edição '+Number(a.version||1)+' · '+wikiReadingMinutes(a.body)+' min de leitura</small><button class="btn pri" data-k-read="'+esc(a.id)+'">Ler matéria</button></div></div></article>';
}
function visibleArticles(){
 return state.articles.filter(a=>a.status==='published'||isManager()||(isEditor()&&isOwn(a)));
}
function filteredDocs(){
 let q=normalize(state.q);
 return state.docs.filter(d=>(state.kind==='all'||d.kind===state.kind)&&(state.provider==='all'||d.provider===state.provider)&&
 (!q||normalize([d.title,d.description,d.kind,d.provider,selectedEventName(d.event_id),...(d.tags||[])].join(' ')).includes(q)));
}
function wikiReadingMinutes(body){
 const words=String(body||'').trim().split(/\s+/).filter(Boolean).length;
 return Math.max(1,Math.ceil(words/200));
}
function wikiFilter(articles,query,category,status){
 const tokens=normalize(query).trim().split(/\s+/).filter(Boolean);
 return articles.filter(a=>(category==='all'||a.category===category)&&(status==='all'||a.status===status)&&tokens.every(t=>normalize([a.title,a.summary,a.body,a.category,label(LABEL_CATEGORY,a.category),...(a.tags||[])].join(' ')).includes(t))).sort((a,b)=>(Date.parse(b.updated_at)||0)-(Date.parse(a.updated_at)||0)||String(a.title).localeCompare(String(b.title),'pt-BR'));
}
function filteredArticles(){return wikiFilter(visibleArticles(),state.q,state.category,state.status);}
function wikiCategories(articles){
 return '<section class="wiki-real-categories" aria-label="Áreas de conhecimento">'+[['all','Todas as áreas'],...CATEGORIES].map(([k,t])=>'<button type="button" class="wiki-real-category" data-wiki-category="'+esc(k)+'" aria-pressed="'+(state.category===k)+'"><b>'+esc(t)+'</b><small>'+articles.filter(a=>a.status==='published'&&(k==='all'||a.category===k)).length+' publicados</small></button>').join('')+'</section>';
}
function wikiOnboarding(){
 return '<section class="card hub-panel wiki-real-onboarding"><h2>Comece por aqui</h2><p class="mu">Guias de utilização do HUB, não normas institucionais.</p><div class="hub-actions"><button type="button" class="btn" data-k-nav="primeiros-passos">Primeiros passos</button><button type="button" class="btn" data-k-nav="piloto">Guia do piloto</button></div></section>';
}
function optionsFilter(list,selected,defaultLabel){
 return '<option value="all"'+(selected==='all'?' selected':'')+'>'+esc(defaultLabel)+'</option>'+list.map(([k,t])=>'<option value="'+esc(k)+'"'+(selected===k?' selected':'')+'>'+esc(t)+'</option>').join('');
}
function side(what){
 return '<aside class="hub-aside"><section class="card hub-panel"><h2>Organização do acervo</h2><div class="hub-guide">'+
 '<p><strong>Documentos:</strong> armazene referências a Word, Excel, PowerPoint e PDFs no SharePoint ou OneDrive.</p>'+
 '<p><strong>Contexto:</strong> vincule o item a um evento ou tarefa. Uma mesma atividade mantém tudo reunido.</p>'+
 '<p><strong>Permissões:</strong> o acesso real ao arquivo continua sendo controlado pela Microsoft.</p></div></section>'+
 '<section class="card hub-panel"><h2>Conexões</h2><div class="it"><span>SharePoint / OneDrive</span><span class="s0">Por link</span></div>'+
 '<div class="it"><span>Microsoft Graph</span><span class="s1">Não conectado</span></div>'+
 '<div class="it"><span>Arquivos no HUB</span><span class="s1">Upload futuro</span></div>'+
 '<p class="hub-note">'+esc(note())+'</p></section></aside>';
}
function paintDocs(){
 const a=filteredDocs();
 $('#view').innerHTML='<div class="admin-shell">'+hero('documents')+
 '<div class="hub-stats">'+stats([['Referências',state.docs.length],['Modelos',state.docs.filter(d=>d.kind==='modelo').length],['Vinculadas a eventos',state.docs.filter(d=>d.event_id).length],['Links disponíveis',state.docs.filter(d=>safeReference(d.reference_url)).length]])+'</div>'+
 '<div class="hub-workspace"><section class="card hub-panel"><div class="hd"><div><h2>Biblioteca indexada</h2><p class="mu" style="margin:5px 0 0">Busque documentos e abra o original na Microsoft.</p></div><span class="pill">'+a.length+' itens</span></div>'+
 '<div class="hub-filters"><input class="hub-filter hub-query" id="k-query" type="search" placeholder="Buscar por documento, tag ou evento…" value="'+esc(state.q)+'" aria-label="Pesquisar documentos">'+
 '<select class="hub-filter" id="k-kind" aria-label="Filtrar tipo">'+optionsFilter(KINDS,state.kind,'Todos os tipos')+'</select>'+
 '<select class="hub-filter" id="k-provider" aria-label="Filtrar origem">'+optionsFilter([['sharepoint','SharePoint'],['onedrive','OneDrive']],state.provider,'Todas as origens')+'</select></div>'+
 '<div class="hub-list" id="k-results">'+(a.length?a.map(d=>cardDoc(d)).join(''):empty('Busque outra categoria ou crie uma nova referência.'))+'</div></section>'+side('documents')+'</div></div>';
}
function paintWiki(){
 const articles=visibleArticles();
 const a=filteredArticles();
 $('#view').innerHTML='<div class="admin-shell">'+hero('conhecimento')+wikiOnboarding()+wikiCategories(articles)+
 '<div class="hub-stats">'+stats([['Artigos visíveis',articles.length],['Publicados',articles.filter(x=>x.status==='published').length],['Rascunhos acessíveis',articles.filter(x=>x.status==='draft').length],['Categorias',new Set(articles.map(x=>x.category)).size]])+'</div>'+
 '<div class="hub-workspace wiki-real-workspace"><section class="card hub-panel"><div class="hd"><div><h2>Base de conhecimento</h2><p class="mu" style="margin:5px 0 0">Procedimentos e modelos de orientação com versões.</p></div><span class="pill" id="wiki-result-count">'+a.length+' artigos</span></div>'+
 '<div class="hub-filters"><input class="hub-filter hub-query" id="k-query" type="search" placeholder="Pesquisar nos artigos…" value="'+esc(state.q)+'" aria-label="Pesquisar artigos">'+
 '<select class="hub-filter" id="k-category" aria-label="Filtrar categoria">'+optionsFilter(CATEGORIES,state.category,'Todas as áreas')+'</select>'+
 '<select class="hub-filter" id="k-status" aria-label="Filtrar publicação">'+optionsFilter([['published','Publicados'],['draft','Rascunhos']],state.status,'Todos os estados')+'</select></div>'+
 '<div class="hub-list wiki-real-grid" id="k-results">'+(a.length?a.map(cardArticle).join(''):empty('Não há artigos para este filtro.'))+'</div></section></div></div>';
}
function loadingPage(){return '<section class="card p"><h2>Carregando acervo…</h2><p class="mu">Consultando os registros autorizados.</p></section>';}
async function render(route){
 $('#view').innerHTML=loadingPage();
 try{await ensureData();}
 catch(e){$('#view').innerHTML='<section class="card st"><h2>Acervo indisponível</h2><p>'+esc(state.error||e.message)+'</p><button class="btn pri" data-k-refresh>Tentar novamente</button></section>';return;}
 if(bridge().S.route!==route)return;
 if(route==='documentos')paintDocs();else paintWiki();
}
const EVENT_FILE_TYPES={doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',pdf:'application/pdf',csv:'text/csv',txt:'text/plain'};
const EVENT_FILE_CATS=[['script','Script'],['roteiro','Roteiro'],['nominatas','Nominatas'],['prismas','Prismas'],['outros','Outros arquivos']];
const fileCache=new Map();let fileOwnerKey=null;
function eventFileName(name){
 const raw=String(name||''),ext=raw.split('.').pop().toLowerCase();
 if(!Object.hasOwn(EVENT_FILE_TYPES,ext)||!raw.includes('.'))throw Error('Formato não permitido');
 const base=raw.slice(0,-ext.length-1).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_. -]/g,'-').replace(/^[^a-zA-Z0-9]+/,'').trim().slice(0,170)||'arquivo';
 return base+'.'+ext;
}
function eventFileSession(){
 const id=bridge()?.S?.in?(isLive()?window.DCS_BACKEND.currentUserId():window.DCS_DEMO_AUTH?.currentEmail?.()||bridge()?.S?.role):null;
 const key=id?(isLive()?'real:':'demo:')+id:null;if(fileOwnerKey!==key){fileCache.clear();fileOwnerKey=key;}return key;
}
function eventFileRights(ev,delegates,role,user,real){
 const editor=!!role&&role!=='Leitor',open=!['Concluído','Cancelado'].includes(ev.st);
 const owner=real?!!user&&ev.createdBy===user:editor&&(!ev.createdBy||ev.createdBy===user);
 return {owner,write:editor&&open&&(owner||delegates.some(x=>x.user_id===user)),manage:editor&&owner&&open};
}
function fileRights(ev,c){return eventFileRights(ev,c.delegates||[],bridge()?.S?.role,isLive()?me():window.DCS_DEMO_AUTH?.currentEmail?.(),isLive());}
function redrawFiles(id){const s=bridge()?.S;if(s?.route==='eventos'&&s.ev===id&&['docs','materiais'].includes(s.tb))bridge().rr();}
async function loadEventFiles(ev,force=false){
 const owner=eventFileSession();if(!owner)return;
 const prior=fileCache.get(ev.id);if(prior?.loading||prior?.loaded&&!force)return;
 if(!isLive()){fileCache.set(ev.id,prior||{loaded:true,files:[],delegates:[],team:[]});return;}
 const entry={loading:true,files:prior?.files||[],delegates:prior?.delegates||[],team:prior?.team||[]};fileCache.set(ev.id,entry);
 try{
  const api=window.DCS_BACKEND,[parts,delegates]=await Promise.all([Promise.all(EVENT_FILE_CATS.map(async ([category])=>(await api.listEventFiles(ev.id,category)).map(f=>({...f,category})))),api.listEventFileEditors(ev.id)]);
  if(eventFileSession()!==owner||fileCache.get(ev.id)!==entry)return;
  entry.files=parts.flat();entry.delegates=delegates;
  if(fileRights(ev,entry).manage)entry.team=(await api.listTeamProfiles()).filter(p=>p.id!==me()&&['admin','manager','dcs','ceremonial'].includes(p.role));
  if(eventFileSession()!==owner||fileCache.get(ev.id)!==entry)return;
  entry.loaded=true;
 }catch(err){if(eventFileSession()===owner&&fileCache.get(ev.id)===entry)entry.error=err.message;}
 finally{if(eventFileSession()===owner&&fileCache.get(ev.id)===entry){entry.loading=false;redrawFiles(ev.id);}}
}
function eventFilePanel(ev){
 eventFileSession();if(!fileCache.has(ev.id))loadEventFiles(ev);const c=fileCache.get(ev.id);if(!c||c.loading)return '<p class="mu">Carregando arquivos…</p>';
 if(c.error)return '<p class="hub-note">Não foi possível consultar os arquivos: '+esc(c.error)+'</p><button class="btn" data-event-file-refresh="'+esc(ev.id)+'">Tentar novamente</button>';
 const rights=fileRights(ev,c);
 const slots=EVENT_FILE_CATS.map(([cat,label])=>{
  const files=c.files.filter(f=>f.category===cat);
  return '<section class="event-file-slot" data-file-category="'+cat+'"><div class="event-file-slot-head"><div><h3>'+label+'</h3><small>'+files.length+' arquivo(s)</small></div>'+(rights.write?'<button type="button" class="btn" data-event-file-add="'+cat+'">+ Anexar</button>':'')+'</div>'+(files.length?files.map(f=>'<div class="event-file-row"><div><b>'+esc(f.name)+'</b><small>'+esc(String(f.name).split('.').pop().toUpperCase())+' · '+esc(f.updated_at?humanDate(f.updated_at):'')+'</small></div><button type="button" class="btn" data-event-file-download="'+esc(cat+'/'+f.name)+'">Baixar</button>'+(String(f.name).toLowerCase().endsWith('.pdf')?'<button type="button" class="btn pri" data-event-file-print="'+esc(cat+'/'+f.name)+'">Abrir / imprimir</button>':'')+(rights.write?'<button type="button" class="btn" data-event-file-replace="'+esc(cat+'/'+f.name)+'">Substituir</button><button type="button" class="btn" data-event-file-remove="'+esc(cat+'/'+f.name)+'">Remover</button>':'')+'</div>').join(''):'<p class="mu">Nenhum arquivo anexado</p>')+'</section>';
 }).join('');
 return '<div class="event-files" data-event-files="'+esc(ev.id)+'"><div class="hd"><div><h2>Arquivos do evento</h2><small class="mu">'+(isLive()?'Acesso restrito aos membros ativos do HUB.':'Demonstração: anexos fictícios somente nesta sessão.')+'</small></div><button class="btn" data-event-file-refresh="'+esc(ev.id)+'">Atualizar</button></div>'+slots+(rights.manage&&isLive()?'<details class="event-file-permissions"><summary>Colaboradores autorizados</summary><p class="mu">O criador define quem pode enviar, substituir ou remover arquivos.</p><form id="event-file-grant" data-event="'+esc(ev.id)+'"><select class="fi" name="user" required><option value="">Selecionar colaborador</option>'+c.team.filter(x=>!c.delegates.some(d=>d.user_id===x.id)).map(x=>'<option value="'+esc(x.id)+'">'+esc(x.full_name)+' · '+esc(x.department||'')+'</option>').join('')+'</select><button class="btn pri" type="submit">Autorizar</button></form>'+c.delegates.map(d=>'<div class="event-file-row"><b>'+esc(c.team.find(x=>x.id===d.user_id)?.full_name||'Colaborador')+'</b><button class="btn" data-event-file-revoke="'+esc(d.user_id)+'">Revogar</button></div>').join('')+'</details>':'')+'<small class="mu">DOC/DOCX, PPT/PPTX, XLS/XLSX, PDF, CSV e TXT · até 20 MB por arquivo. PDFs abrem para impressão; arquivos Office devem ser baixados e impressos no aplicativo correspondente.</small></div>';
}
function eventFileContext(node){
 if(!eventFileSession())return null;const host=node.closest?.('[data-event-files]'),id=host?.dataset.eventFiles||node.dataset.event;const ev=bridge()?.E?.find(x=>x.id===id),c=ev&&fileCache.get(ev.id);if(!ev||!c?.loaded)return null;return {ev,c,rights:fileRights(ev,c)};
}
function fileUploadDialog(ev,category,replacement){
 modal('Anexar arquivo','<h2>'+(replacement?'Substituir arquivo':'Anexar arquivo')+'</h2><p class="mu">'+esc(EVENT_FILE_CATS.find(x=>x[0]===category)?.[1]||category)+(replacement?' · '+esc(replacement):'')+'</p><form id="event-file-upload" data-event="'+esc(ev.id)+'"><input type="hidden" name="category" value="'+esc(category)+'"><input type="hidden" name="replacement" value="'+esc(replacement||'')+'"><label>Selecionar arquivo<input class="fi" type="file" name="file" accept=".doc,.docx,.ppt,.pptx,.xls,.xlsx,.pdf,.csv,.txt" required></label><div class="hub-actions"><button type="button" class="btn" data-close>Cancelar</button><button type="submit" class="btn pri">Salvar arquivo</button></div></form>');
}
function saveDownload(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
// Abre o PDF original em uma aba privada do navegador, sem enviar a terceiros.
function openPdfTab(blob,tab){
 const url=URL.createObjectURL(new Blob([blob],{type:'application/pdf'}));
 try{tab.location.replace(url);}catch(err){URL.revokeObjectURL(url);throw err;}
 // Mantém a URL durante a leitura; libera após fechar a aba ou após 1 hora.
 const started=Date.now(),timer=setInterval(()=>{if(tab.closed||Date.now()-started>3600000){URL.revokeObjectURL(url);clearInterval(timer);}},30000);
}
document.addEventListener('click',async e=>{
 const node=e.target.closest?.('[data-event-file-print],[data-event-file-add],[data-event-file-replace],[data-event-file-download],[data-event-file-remove],[data-event-file-revoke],[data-event-file-refresh]');if(!node)return;
 if(node.dataset.eventFileRefresh){const ev=bridge()?.E?.find(x=>x.id===node.dataset.eventFileRefresh);if(ev){if(!isLive())redrawFiles(ev.id);else{await loadEventFiles(ev,true);}}return;}
 const ctx=eventFileContext(node);if(!ctx)return;const {ev,c,rights}=ctx;
 const raw=node.dataset.eventFilePrint||node.dataset.eventFileDownload||node.dataset.eventFileRemove||node.dataset.eventFileReplace||'',slash=raw.indexOf('/'),category=raw.slice(0,slash),name=raw.slice(slash+1),file=c.files.find(f=>f.category===category&&f.name===name);
 if(node.dataset.eventFileAdd&&rights.write){fileUploadDialog(ev,node.dataset.eventFileAdd,'');return;}
 if(node.dataset.eventFileReplace&&rights.write&&file){fileUploadDialog(ev,category,name);return;}
 const owner=eventFileSession();node.disabled=true;
 let pdfTab=null;
 try{
  if(node.dataset.eventFilePrint&&file){
   if(!name.toLowerCase().endsWith('.pdf'))throw Error('Baixe este arquivo e imprima no aplicativo correspondente');
   pdfTab=window.open('about:blank','_blank');
   if(!pdfTab)throw Error('Permita abrir uma nova aba ou use Baixar');
   pdfTab.opener=null;
   pdfTab.document.title='Abrindo PDF';
   pdfTab.document.body.textContent='Carregando o arquivo…';
   const blob=isLive()?await window.DCS_BACKEND.downloadEventFile(ev.id,category,name):file.blob;
   if(eventFileSession()!==owner||!blob){pdfTab.close();return;}
   openPdfTab(blob,pdfTab);return;
  }
  if(node.dataset.eventFileDownload&&file){const blob=isLive()?await window.DCS_BACKEND.downloadEventFile(ev.id,category,name):file.blob;if(eventFileSession()===owner&&blob)saveDownload(blob,name);return;}
  if(node.dataset.eventFileRemove&&rights.write&&file&&confirm('Remover '+name+' deste evento?')){if(isLive())await window.DCS_BACKEND.removeEventFile(ev.id,category,name);else c.files=c.files.filter(x=>x!==file);if(eventFileSession()===owner){await loadEventFiles(ev,true);redrawFiles(ev.id);bridge().toast('Arquivo removido');}}
  if(node.dataset.eventFileRevoke&&rights.manage&&isLive()&&confirm('Revogar permissão deste colaborador?')){await window.DCS_BACKEND.revokeEventFileEditor(ev.id,node.dataset.eventFileRevoke);if(eventFileSession()===owner){await loadEventFiles(ev,true);bridge().toast('Permissão revogada');}}
 }catch(err){if(pdfTab&&!pdfTab.closed)pdfTab.close();if(eventFileSession()===owner)bridge().toast('Erro: '+err.message);}finally{if(node.isConnected)node.disabled=false;}
});
document.addEventListener('submit',async e=>{
 const form=e.target;if(!['event-file-upload','event-file-grant'].includes(form.id))return;e.preventDefault();
 const ctx=eventFileContext(form);if(!ctx)return;const {ev,c,rights}=ctx,owner=eventFileSession(),d=new FormData(form),btn=form.querySelector('[type=submit]');btn.disabled=true;
 try{
  if(form.id==='event-file-grant'){if(!rights.manage||!isLive())throw Error('Sem permissão');await window.DCS_BACKEND.grantEventFileEditor(ev.id,String(d.get('user')));}
  else{
   if(!rights.write)throw Error('Sem permissão');const file=d.get('file'),category=String(d.get('category')),replacement=String(d.get('replacement')||'');
   if(!EVENT_FILE_CATS.some(x=>x[0]===category)||!file?.size||file.size>20*1024*1024)throw Error('Selecione um arquivo de até 20 MB');
   let name=eventFileName(file.name);if(replacement){if(!c.files.some(x=>x.category===category&&x.name===replacement))throw Error('Arquivo original indisponível');if(name.split('.').pop()!==replacement.split('.').pop())throw Error('Para substituir, use a mesma extensão');name=replacement;}
   const existing=c.files.find(x=>x.category===category&&x.name===name);if(existing&&!confirm('Substituir o arquivo '+name+'?'))return;
   const mime=EVENT_FILE_TYPES[name.split('.').pop()];
   if(isLive())await window.DCS_BACKEND.uploadEventFile(ev.id,category,name,file,mime,!!existing);
   else{c.files=c.files.filter(x=>x!==existing);c.files.push({category,name,blob:file,updated_at:new Date().toISOString()});}
   if(eventFileSession()===owner)close();
  }
  if(eventFileSession()===owner){await loadEventFiles(ev,true);redrawFiles(ev.id);bridge().toast('Salvo com sucesso');}
 }catch(err){if(eventFileSession()===owner)bridge().toast('Erro: '+err.message);}finally{if(btn.isConnected)btn.disabled=false;}
});
function eventDocsHtml(ev){return '<div class="cloud-event-docs">'+legacyEventDocsHtml(ev)+'<details class="event-file-references" data-detail-key="local-event-files"><summary>Arquivos anexados ao HUB</summary>'+eventFilePanel(ev)+'</details></div>';}
function cloudDocType(d){
 const special=(d.tags||[]).find(x=>['script','prismas','pasta-evento'].includes(x));
 return special||(['roteiro','nominata'].includes(d.kind)?d.kind:'referencia');
}
function cloudSlots(docs){
 return ['pasta-evento','script','roteiro','nominata','prismas','referencia'].map(type=>({type,label:cloudTypes.find(x=>x[0]===type)[1],docs:docs.filter(d=>cloudDocType(d)===type)}));
}
function cloudSlotHtml(ev,slot){
 return '<section class="cloud-slot"><div class="cloud-slot-head"><h3>'+esc(slot.label)+'</h3>'+(isEditor()?'<button class="btn" type="button" data-k-add-event-doc="'+esc(ev.id)+'" data-cloud-type="'+esc(slot.type)+'">+ Vincular</button>':'')+'</div>'+(slot.docs.length?slot.docs.map(cloudDocRow).join(''):'<small class="mu">Sem link vinculado</small>')+'</section>';
}
function cloudDocRow(d){
 const url=safeReference(d.reference_url),folder=(d.tags||[]).includes('pasta-evento');
 const kind=folder?'Pasta':(d.tags||[]).includes('script')?'Script':(d.tags||[]).includes('prismas')?'Prismas':label(LABEL_KIND,d.kind);
 return '<div class="hub-event-item cloud-doc-row"><div><b class="hub-item-title">'+esc(d.title)+'</b><small>'+esc(kind)+' · '+esc(label(LABEL_PROVIDER,d.provider))+'</small></div><div class="hub-actions">'+
 (url?'<a class="btn pri" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+(folder?'Abrir pasta':'Abrir online')+' ↗</a>':'<small class="mu">Link indisponível</small>')+
 (canManage(d)?'<button class="btn" data-k-edit-doc="'+esc(d.id)+'">Editar link</button>':'')+'</div></div>';
}
function legacyEventDocsHtml(ev){
 if(state.error)return '<p class="mu">Não foi possível carregar os documentos.</p><button class="btn" data-k-refresh>Recarregar</button>';
 if(!state.loaded){
  if(!state.loading)ensureData().then(()=>{if(bridge().S.route==='eventos'&&['docs','materiais'].includes(bridge().S.tb))bridge().rr();}).catch(()=>{if(bridge().S.route==='eventos'&&['docs','materiais'].includes(bridge().S.tb))bridge().rr();});
  return '<p class="mu">Carregando documentos do evento…</p>';
 }
 const docs=state.docs.filter(x=>x.event_id===ev.id);
 const articles=visibleArticles().filter(x=>x.event_id===ev.id);
 return '<div class="hd" style="align-items:center;margin:12px 0"><div><h2>Documentos na nuvem</h2><p class="mu" style="margin:4px 0 0">Abra os arquivos e pastas originais do SharePoint ou OneDrive.</p></div>'+
 (isEditor()?'<button class="btn pri" data-k-add-event-doc="'+esc(ev.id)+'">+ Vincular arquivo ou pasta</button>':'')+'</div>'+
 '<div class="cloud-slot-grid">'+cloudSlots(docs).map(slot=>cloudSlotHtml(ev,slot)).join('')+'</div>'+
 (articles.length?'<details class="event-file-references"><summary>Artigos relacionados</summary>'+articles.map(a=>'<div class="hub-event-item"><span><b>'+esc(a.title)+'</b><small style="display:block">'+esc(label(LABEL_CATEGORY,a.category))+'</small></span><button class="btn" data-k-read="'+esc(a.id)+'">Ler artigo</button></div>').join('')+'</details>':'')+
 '<p class="hub-note" style="margin-top:13px">'+esc(note())+'</p>';
}
function modal(title,body){
 $('#ov').innerHTML='<div class="bk" data-close></div><div class="card md hub-drawer" role="dialog" aria-modal="true" aria-label="'+esc(title)+'" style="width:min(590px,94vw)">'+body+'</div>';
 const f=$('#ov input,#ov button');if(f)f.focus();
}
function close(){bridge().closeOv();}
function eventOptions(selected){
 return '<option value="">Sem evento</option>'+bridge().E.map(e=>'<option value="'+esc(e.id)+'"'+(e.id===selected?' selected':'')+'>'+esc(e.t)+'</option>').join('');
}
function taskOptions(selected){
 return '<option value="">Sem tarefa</option>'+bridge().T.map(t=>'<option value="'+esc(t.id)+'"'+(t.id===selected?' selected':'')+'>'+esc(t.t)+'</option>').join('');
}
const cloudTypes=[['script','Script'],['roteiro','Roteiro'],['nominata','Nominata'],['prismas','Prismas'],['pasta-evento','Pasta do evento'],['referencia','Outro documento']];
function cloudKind(type){return ['script','prismas','pasta-evento'].includes(type)?'referencia':type;}
function openCloudForm(d,eventId,preset){
 const selected=(d?.tags||[]).find(x=>['script','prismas','pasta-evento'].includes(x))||d?.kind||(cloudTypes.some(x=>x[0]===preset)?preset:'roteiro');
 const types=cloudTypes.some(x=>x[0]===selected)?cloudTypes:[...cloudTypes,[selected,label(LABEL_KIND,selected)]];
 modal('Vincular arquivo ou pasta','<h2>'+(d?'Editar link':'Vincular arquivo ou pasta')+'</h2><p class="mu">Cole o link copiado no SharePoint ou OneDrive. As permissões permanecem na Microsoft.</p><form id="k-cloud-form" class="hub-form" data-event="'+esc(eventId)+'"><input type="hidden" name="id" value="'+esc(d?.id||'')+'"><label>Tipo<select class="fi" name="cloud_type">'+opts(types,selected)+'</select></label><label>Nome<input class="fi" name="title" required maxlength="200" placeholder="Ex.: Script da sessão" value="'+esc(d?.title||(preset?cloudTypes.find(x=>x[0]===selected)?.[1]:'')||'')+'"></label><label>Link de compartilhamento<input class="fi" name="reference_url" type="url" required maxlength="2000" placeholder="https://..." value="'+esc(d?.reference_url||'')+'"></label><div class="hub-actions">'+(d?'<button type="button" class="btn" data-k-delete-doc="'+esc(d.id)+'">Remover vínculo</button>':'')+'<button type="button" class="btn" data-close>Cancelar</button><button type="submit" class="btn pri">Salvar link</button></div></form>');
}
function saveCloudDocument(form){
 if(!isEditor()||!bridge()?.S?.in||!isLive())return;
 const data=new FormData(form),id=String(data.get('id')||''),old=state.docs.find(x=>x.id===id),eventId=form.dataset.event;
 if(!bridge().E.some(x=>x.id===eventId)||id&&(!old||!canManage(old)||old.event_id!==eventId))return;
 const title=String(data.get('title')||'').trim(),url=safeReference(data.get('reference_url')),type=String(data.get('cloud_type')||''),kind=cloudKind(type),provider=cloudProvider(url);
 if(!title||title.length>200||!url||!provider||!Object.hasOwn(LABEL_KIND,kind)){bridge().toast('Informe o nome e um link válido do SharePoint ou OneDrive');return;}
 if(state.docs.some(x=>x.id!==id&&x.event_id===eventId&&safeReference(x.reference_url)===url&&cloudDocType(x)===type)){bridge().toast('Este link já está vinculado nesta categoria.');return;}
 const tags=(old?.tags||[]).filter(x=>!['script','prismas','pasta-evento'].includes(x));
 if(['script','prismas','pasta-evento'].includes(type))tags.unshift(type);
 const payload={title,kind,provider,reference_url:url,storage_path:null,description:old?.description||'',event_id:eventId,task_id:old?.task_id||null,tags:tags.slice(0,8)};
 act(async()=>{if(id)await window.DCS_BACKEND.updateDocument(id,payload);else await window.DCS_BACKEND.createDocument(payload);});
}
function openDocForm(id,eventId,preset){
 if(!isEditor()){bridge().toast('Perfil Leitor: acesso somente para consulta');return;}
 const d=state.docs.find(x=>x.id===id);
 if(d&&!canManage(d)){bridge().toast('Sem permissão para modificar esta referência');return;}
 if(eventId||d?.event_id){openCloudForm(d,eventId||d.event_id,preset);return;}
 const body='<div class="hub-head"><div><div class="hub-kicker">Referência de arquivo</div><h2 style="font-size:23px">'+(d?'Editar documento':'Nova referência')+'</h2></div><button class="ib" data-close aria-label="Fechar">×</button></div>'+
 '<p class="mu">Os arquivos permanecem na Microsoft. Registre somente links já autorizados para a equipe.</p>'+
 '<form id="k-doc-form" class="hub-form"><input type="hidden" name="id" value="'+esc(d?.id||'')+'">'+
 '<label>Título<input class="fi" name="title" maxlength="200" required value="'+esc(d?.title||'')+'"></label>'+
 '<div class="hub-fields"><label>Tipo<select class="fi" name="kind">'+opts(KINDS,d?.kind||'roteiro')+'</select></label>'+
 '<label>Origem<select class="fi" name="provider">'+opts([['sharepoint','SharePoint'],['onedrive','OneDrive']],d?.provider||'sharepoint')+'</select></label></div>'+
 '<label>Link do arquivo no SharePoint ou OneDrive<input class="fi" name="reference_url" type="url" maxlength="2000" placeholder="https://...sharepoint.com/..." required value="'+esc(d?.reference_url||'')+'"></label>'+
 '<label>Descrição<textarea class="fi" name="description" maxlength="600">'+esc(d?.description||'')+'</textarea></label>'+
 '<div class="hub-fields"><label>Evento vinculado<select class="fi" name="event_id">'+eventOptions(d?.event_id||eventId)+'</select></label>'+
 '<label>Tarefa vinculada<select class="fi" name="task_id">'+taskOptions(d?.task_id)+'</select></label></div>'+
 '<label>Tags (separadas por vírgula)<input class="fi" name="tags" maxlength="320" value="'+esc((d?.tags||[]).join(', '))+'"></label>'+
 '<p class="hub-note">O HUB indexa o link, mas não transfere arquivos nem altera permissões do SharePoint/OneDrive. Use apenas links Microsoft confiáveis.</p>'+
 '<div class="hub-actions" style="justify-content:flex-end;margin-top:15px">'+
 (d?'<button type="button" class="btn" data-k-delete-doc="'+esc(d.id)+'">Excluir referência</button>':'')+
 '<button type="button" class="btn" data-close>Cancelar</button><button class="btn pri" type="submit">Salvar referência</button></div></form>';
 modal('Referência de documento',body);
}
function openArticleForm(id,eventId){
 if(!isEditor()){bridge().toast('Perfil Leitor: somente consulta');return;}
 const a=state.articles.find(x=>x.id===id);
 if(a&&!canManage(a)){bridge().toast('Sem permissão para editar este artigo');return;}
 modal('Editor de artigos','<div class="hub-head"><div><div class="hub-kicker">Base de conhecimento</div><h2 style="font-size:23px">'+(a?'Editar artigo':'Novo artigo')+'</h2></div><button class="ib" data-close aria-label="Fechar">×</button></div>'+
 '<form id="k-article-form" class="hub-form"><input type="hidden" name="id" value="'+esc(a?.id||'')+'">'+
 '<label>Título<input class="fi" name="title" required minlength="3" maxlength="160" value="'+esc(a?.title||'')+'"></label>'+
 '<label>Resumo<input class="fi" name="summary" maxlength="350" value="'+esc(a?.summary||'')+'"></label>'+
 '<div class="hub-fields"><label>Área<select class="fi" name="category">'+opts(CATEGORIES,a?.category||'geral')+'</select></label>'+
 '<label>Situação<select class="fi" name="status">'+opts([['draft','Rascunho'],['published','Publicado']],a?.status||'draft')+'</select></label></div>'+
 '<label>Corpo da matéria (use ## Título de seção e **negrito**)<textarea class="fi hub-long editorial-long" name="body" required minlength="10" maxlength="30000" placeholder="Escreva o texto jornalístico em parágrafos. Use ## para intertítulos.">'+esc(a?.body||'')+'</textarea></label>'+photoInputs(a)+
 '<div class="hub-fields"><label>Vincular evento<select class="fi" name="event_id">'+eventOptions(a?.event_id||eventId)+'</select></label>'+
 '<label>Tags<input class="fi" name="tags" maxlength="320" value="'+esc((a?.tags||[]).join(', '))+'"></label></div>'+
 '<p class="hub-note">Use rascunho enquanto aguarda revisão. A publicação permite a leitura pelos demais servidores autorizados. Alterações criam versões.</p>'+
 '<div class="hub-actions" style="justify-content:flex-end;margin-top:15px">'+(a?'<button type="button" class="btn" data-k-delete-article="'+esc(a.id)+'">Excluir artigo</button>':'')+
 '<button type="button" class="btn" data-close>Cancelar</button><button class="btn pri" type="submit">Salvar artigo</button></div></form>');
}
function showArticle(id){
 location.hash='materia/'+encodeURIComponent(id);
}
async function renderArticlePage(id){
 const root=$('#view');if(!root)return;
 root.innerHTML='<section class="card p">Abrindo matéria…</section>';
 try{await ensureData();}
 catch(e){root.innerHTML='<section class="card p"><h2>Erro na matéria</h2><p>'+esc(e.message)+'</p></section>';return;}
 if(decodeURIComponent(location.hash.slice(8))!==id)return;
 const a=state.articles.find(x=>x.id===id);
 if(!a||!visibleArticles().some(x=>x.id===id)){
  root.innerHTML='<section class="card p"><button class="btn" data-k-back>← Voltar</button><h2>Matéria indisponível</h2><p>Conteúdo removido ou acesso negado.</p></section>';return;
 }
 const media=articleMedia(a),cover=media[0],src=mediaSource(cover);
 const related=visibleArticles().filter(x=>x.id!==id&&x.category===a.category).slice(0,4);
 const hero='<div class="article-page-hero">'+(src?'<img src="'+esc(src)+'" alt="'+esc(cover.caption||'Foto de capa')+'">':'<div class="article-page-hero-fallback">DCS · Jornal Interno</div>')+'</div>'+
 ((cover?.caption||cover?.credit)?'<div class="article-page-figure-caption">'+esc(cover.caption||'')+(cover.credit?' · Foto: '+esc(cover.credit):'')+'</div>':'');
 root.innerHTML='<div class="article-page-wrap"><div class="article-page-actions"><button class="btn" data-k-back>← Voltar à Wiki DCS</button>'+
 '<div class="hub-actions">'+(canManage(a)?'<button class="btn" data-k-revisions="'+esc(id)+'">Versões</button><button class="btn pri" data-k-edit-article="'+esc(id)+'">Editar matéria</button>':'')+'</div></div>'+
 '<div class="article-layout"><article class="card article-standalone">'+hero+
 '<div class="article-standalone-body"><div class="article-page-kicker">'+esc(label(LABEL_CATEGORY,a.category))+' · '+esc(a.status==='published'?'Publicada':'Rascunho')+'</div>'+
 '<h1>'+esc(a.title)+'</h1><p class="article-page-deck">'+esc(a.summary||'')+'</p>'+
 '<div class="article-page-byline">Wiki DCS · '+esc(humanDate(a.updated_at))+' · Versão '+Number(a.version||1)+' · '+wikiReadingMinutes(a.body)+' min de leitura</div>'+
 '<div class="article-page-copy">'+editorialText(a.body)+'</div>'+
 '<div class="editorial-media-grid" style="margin:26px 0">'+media.slice(1).map(editorialFig).join('')+'</div>'+
 '<div class="hub-tags" style="margin-top:25px">'+tags(a.tags)+'</div></div></article>'+
 '<aside class="card article-page-aside"><h3>Leia também</h3><p class="mu">Conteúdo da mesma editoria</p><div class="article-page-related">'+
 (related.length?related.map(x=>'<button data-k-read="'+esc(x.id)+'"><b>'+esc(x.title)+'</b><small>'+esc(humanDate(x.updated_at))+'</small></button>').join(''):'<p class="mu">Sem outras matérias.</p>')+
 '</div><p class="hub-note" style="margin-top:18px">Consulte a versão atual e confirme os procedimentos com a equipe responsável.</p></aside></div></div>';
}
async function showRevisions(id){
 const a=state.articles.find(x=>x.id===id);if(!a||!canManage(a))return;
 let list;
 if(isLive())list=await window.DCS_BACKEND.listArticleRevisions(id);
 else list=state.revisions[id]||[];
 const body=list.slice().sort((x,y)=>y.version-x.version).map(v=>'<button class="hub-revision" data-k-show-revision="'+esc(id)+':'+v.version+'"><b>Versão '+Number(v.version)+'</b> · '+esc(v.status==='published'?'Publicado':'Rascunho')+'<small class="mu" style="display:block">'+humanDate(v.created_at)+'</small></button>').join('');
 state.lastRevisions=list;
 modal('Histórico de versões','<h2>Versões do artigo</h2><p class="mu">'+esc(a.title)+'</p><div class="hub-revisions" style="margin-top:12px">'+(body||empty('Nenhuma versão anterior.'))+'</div><div style="text-align:right;margin-top:13px"><button class="btn" data-close>Fechar</button></div>');
}
function showRevision(key){
 const [id,v]=key.split(':');const row=(state.lastRevisions||[]).find(x=>x.article_id===id&&String(x.version)===v);
 if(!row)return;
 modal('Conteúdo da versão','<div class="hub-kicker">Versão '+Number(row.version)+' · '+esc(row.status)+'</div><h2>'+esc(row.title)+'</h2>'+
 '<div class="hub-article-body" style="margin:15px 0">'+esc(row.body)+'</div><div style="text-align:right"><button class="btn pri" data-close>Fechar</button></div>');
}
function confirmRemove(type,id){
 const entry=(type==='doc'?state.docs:state.articles).find(x=>x.id===id);
 if(!entry||!canManage(entry))return;
 modal('Confirmar exclusão','<h2>Excluir '+(type==='doc'?'referência':'artigo')+'?</h2><p>Este item será removido do índice do DCS HUB: <b>'+esc(entry.title)+'</b>.</p>'+
 '<p class="hub-note">'+(type==='doc'?'O arquivo original continuará no SharePoint ou OneDrive.':'O artigo e o histórico de versões serão excluídos do HUB.')+'</p>'+
 '<div class="hub-actions" style="justify-content:flex-end;margin-top:15px"><button class="btn" data-close>Cancelar</button><button class="btn pri" data-k-confirm-remove="'+type+':'+esc(id)+'">Confirmar exclusão</button></div>');
}
async function act(task){
 if(state.busy)return;
 state.busy=true;
 try{await task();close();if(isLive()){state.loaded=false;await ensureData();}bridge().toast('Alteração salva'+(isLive()?' no banco':' na demonstração'));refreshView();}
 catch(err){bridge().toast('Erro: '+(err?.message||'ação indisponível'));}
 finally{state.busy=false;}
}
function refreshView(){
 const s=bridge().S;
 if(s.route==='documentos')paintDocs();
 else if(s.route==='conhecimento')paintWiki();
 else if(s.route==='eventos')bridge().rr();
}
function saveDocument(form){
 if(!isEditor())return;
 const d=new FormData(form),id=String(d.get('id')||''),title=String(d.get('title')||'').trim();
 const url=safeReference(d.get('reference_url'));
 if(!url){bridge().toast('Use link HTTPS direto do SharePoint ou OneDrive');return;}
 if(!title||title.length>200){bridge().toast('Informe o título (até 200 caracteres)');return;}
 const provider=String(d.get('provider'));if(!LABEL_PROVIDER[provider])return;
 const kind=String(d.get('kind'));if(!LABEL_KIND[kind])return;
 const tagsArr=tagList(d.get('tags'));
 const payload={title,kind,provider,reference_url:url,storage_path:null,description:String(d.get('description')||'').slice(0,600),
 event_id:d.get('event_id')||null,task_id:d.get('task_id')||null,tags:tagsArr};
 const old=state.docs.find(x=>x.id===id);if(old&&!canManage(old))return;
 act(async()=>{
  if(isLive()){
   if(id)await window.DCS_BACKEND.updateDocument(id,payload);
   else await window.DCS_BACKEND.createDocument(payload);
  }else if(old){Object.assign(old,payload,{updated_at:now()});}
  else state.docs.unshift({...payload,id:'demo-doc-new-'+(++state.seq),created_by:'demo-me',created_at:now(),updated_at:now()});
 });
}
function saveArticle(form){
 if(!isEditor())return;
 const d=new FormData(form),id=String(d.get('id')||'');
 const title=String(d.get('title')||'').trim(),body=String(d.get('body')||'').trim();
 if(title.length<3||title.length>160||body.length<10||body.length>30000){
  bridge().toast('Preencha título e texto nos limites indicados');return;
 }
 const category=String(d.get('category')),status=String(d.get('status'));
 if(!LABEL_CATEGORY[category]||!['draft','published'].includes(status))return;
 const old=state.articles.find(x=>x.id===id);
 if(old&&!canManage(old))return;
 const existing=articleMedia(old).filter((m,i)=>d.getAll('keep_image').includes(String(i)))
  .map(m=>({...(m.path?{path:m.path}:{}),...(m.url?{url:m.url}:{}),caption:m.caption||'',credit:m.credit||''}));
 const remote=[],uploads=[];
 for(let i=0;i<3;i++){
  const imageUrl=String(d.get('image_url_'+i)||'').trim();
  const file=d.get('image_file_'+i);
  const caption=String(d.get('image_caption_'+i)||'').trim().slice(0,220);
  const credit=String(d.get('image_credit_'+i)||'').trim().slice(0,120);
  if(file&&file.size>0&&imageUrl){bridge().toast('Escolha arquivo OU URL para cada fotografia');return;}
  if(imageUrl){
   let url;
   try{url=new URL(imageUrl);if(url.protocol!=='https:'||url.username||url.password)throw Error();}
   catch(e){bridge().toast('Use URL HTTPS pública válida para a fotografia '+(i+1));return;}
   remote.push({url:url.toString(),caption,credit});
  }
  if(file&&file.size>0){
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>(isLive()?5:2)*1024*1024){
    bridge().toast('Foto '+(i+1)+': JPG, PNG ou WebP de até '+(isLive()?'5':'2')+' MB');return;
   }
   uploads.push({file,caption,credit});
  }
 }
 if(existing.length+remote.length+uploads.length>6){bridge().toast('Máximo de seis imagens por matéria');return;}
 const payload={title,body,category,status,summary:String(d.get('summary')||'').slice(0,350),
 event_id:d.get('event_id')||null,tags:tagList(d.get('tags'))};
 act(async()=>{
  if(isLive()){
   let articleId=id;
   const initialMedia=[...existing,...remote];
   if(articleId){
    await window.DCS_BACKEND.updateArticle(articleId,{...payload,media:initialMedia});
   }else{
    const created=await window.DCS_BACKEND.createArticle({...payload,media:initialMedia});
    articleId=created.id;
   }
   if(uploads.length){
    const files=[];
    for(const item of uploads){
     const saved=await window.DCS_BACKEND.uploadArticlePhoto(articleId,item.file);
     files.push({path:saved.path,caption:item.caption,credit:item.credit});
    }
    await window.DCS_BACKEND.updateArticle(articleId,{media:[...initialMedia,...files]});
   }
  }else{
   const files=[];
   for(const item of uploads){
    files.push({url:await fileAsImageData(item.file),caption:item.caption,credit:item.credit});
   }
   const media=[...existing,...remote,...files];
   let next=old;
   if(!next){
    next={...payload,media,id:'demo-art-new-'+(++state.seq),author_id:'demo-me',version:1,created_at:now(),updated_at:now()};
    state.articles.unshift(next);
   }else Object.assign(next,payload,{media,version:next.version+1,updated_at:now()});
   (state.revisions[next.id]||(state.revisions[next.id]=[])).push({...next,article_id:next.id,created_at:now()});
  }
 });
}
async function remove(type,id){
 const collection=type==='doc'?state.docs:state.articles;
 const entry=collection.find(x=>x.id===id);
 if(!entry||!canManage(entry))return;
 await act(async()=>{
  if(isLive()){
   if(type==='doc')await window.DCS_BACKEND.deleteDocument(id);
   else await window.DCS_BACKEND.deleteArticle(id);
  }else{
   const at=collection.findIndex(x=>x.id===id);
   if(at>=0)collection.splice(at,1);
  }
 });
}
document.addEventListener('click',e=>{
 const node=e.target.closest('[data-wiki-category],[data-k-back],[data-k-nav],[data-k-add],[data-k-add-event-doc],[data-k-edit-doc],[data-k-edit-article],[data-k-open-doc],[data-k-read],[data-k-revisions],[data-k-show-revision],[data-k-delete-doc],[data-k-delete-article],[data-k-confirm-remove],[data-k-refresh]');
 if(!node||!bridge()?.S?.in)return;
 if(node.hasAttribute('data-wiki-category')){const k=node.dataset.wikiCategory;if(bridge().S.route==='conhecimento'&&(k==='all'||Object.hasOwn(LABEL_CATEGORY,k))){state.category=k;paintWiki();document.querySelector('[data-wiki-category="'+k+'"]')?.focus({preventScroll:true});}return;}
 if(node.hasAttribute('data-k-back')){location.hash='conhecimento';return;}
 if(node.dataset.kNav){location.hash=node.dataset.kNav;return;}
 if(node.dataset.kRefresh){state.loaded=false;state.error=null;if(bridge().S.route==='eventos'){ensureData().then(()=>bridge().rr()).catch(err=>bridge().toast('Erro: '+err.message));}else render(bridge().S.route);return;}
 if(node.dataset.kAdd){if(node.dataset.kAdd==='doc')openDocForm(null,null);else openArticleForm(null,null);return;}
 if(node.dataset.kAddEventDoc){openDocForm(null,node.dataset.kAddEventDoc,node.dataset.cloudType);return;}
 if(node.dataset.kEditDoc){openDocForm(node.dataset.kEditDoc,null);return;}
 if(node.dataset.kEditArticle){openArticleForm(node.dataset.kEditArticle,null);return;}
 if(node.dataset.kOpenDoc){
  const d=state.docs.find(x=>x.id===node.dataset.kOpenDoc);const url=d&&safeReference(d.reference_url);
  if(url)window.open(url,'_blank','noopener,noreferrer');
  else bridge().toast('Esta referência não possui link válido');
  return;
 }
 if(node.dataset.kRead){showArticle(node.dataset.kRead);return;}
 if(node.dataset.kRevisions){showRevisions(node.dataset.kRevisions).catch(err=>bridge().toast('Erro: '+err.message));return;}
 if(node.dataset.kShowRevision){showRevision(node.dataset.kShowRevision);return;}
 if(node.dataset.kDeleteDoc){confirmRemove('doc',node.dataset.kDeleteDoc);return;}
 if(node.dataset.kDeleteArticle){confirmRemove('article',node.dataset.kDeleteArticle);return;}
 if(node.dataset.kConfirmRemove){const [t,id]=node.dataset.kConfirmRemove.split(':');remove(t,id);}
});
document.addEventListener('input',e=>{
 if(e.target.id!=='k-query')return;
 state.q=e.target.value;
 const list=$('#k-results');if(!list)return;
 const route=bridge().S.route,found=route==='documentos'?filteredDocs():filteredArticles();
 list.innerHTML=found.length?found.map(route==='documentos'?d=>cardDoc(d):cardArticle).join(''):empty('Nenhum resultado para esta pesquisa.');
 const count=$('#wiki-result-count');if(count)count.textContent=found.length+' artigos';
});
document.addEventListener('change',e=>{
 const key={'k-kind':'kind','k-provider':'provider','k-category':'category','k-status':'status'}[e.target.id];
 if(!key)return;
 state[key]=e.target.value;
 const route=bridge().S.route;
 if(route==='documentos')paintDocs();
 else if(route==='conhecimento')paintWiki();
});
document.addEventListener('submit',e=>{
 if(e.target.getAttribute?.('id')==='k-cloud-form'){e.preventDefault();saveCloudDocument(e.target);return;}
 if(e.target.getAttribute?.('id')==='k-doc-form'){e.preventDefault();saveDocument(e.target);}
 if(e.target.getAttribute?.('id')==='k-article-form'){e.preventDefault();saveArticle(e.target);}
});
function searchEntries(){
 if(!bridge()?.S?.in||!state.loaded)return [];
 return [...state.docs.map(d=>({t:d.title,k:'Documento',i:'folder',doc:d.id,sub:[label(LABEL_KIND,d.kind),selectedEventName(d.event_id)].filter(Boolean).join(' · '),search:[d.description,...(d.tags||[])]})),...visibleArticles().map(a=>({t:a.title,k:'Artigo',i:'book',article:a.id,sub:a.status==='published'?'Wiki DCS':'Rascunho',search:[a.summary,a.category,...(a.tags||[])]}))];
}
function openSearchDoc(id){
 const d=state.docs.find(x=>x.id===id);if(!bridge()?.S?.in||!d)return;
 state.q='';state.kind='all';state.provider='all';
 const root=$('#ov');bridge().closeOv();root.innerHTML='<div class="bk" data-close></div><div class="card md" role="dialog" aria-modal="true" aria-label="Documento"><h2>'+esc(d.title)+'</h2>'+cardDoc(d)+'<div class="hub-actions"><button class="btn" data-close>Fechar</button></div></div>';root.querySelector('button')?.focus();
}
window.DCS_KNOWLEDGE={render,renderArticlePage,eventDocsHtml,eventFilePanel,ensureData,reset,searchEntries,openSearchDoc,wikiFilter,wikiReadingMinutes};
})();
