/* Controle de Colares — somente ambiente autenticado. */
(function(){
'use strict';
const B=()=>window.DCS_BRIDGE,api=()=>window.DCS_BACKEND,$=q=>document.querySelector(q);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const auth={pendente:'Aguardando autorização',autorizado:'Autorizado',indeferido:'Indeferido',cancelado:'Cancelado',a_conferir:'A conferir'};
const delivery={nao_entregue:'Não entregue',agendado:'Agendado',retirado:'Retirado',entregue:'Entregue',a_conferir:'A conferir'};
const fields={period:'Período / aba',year:'Ano de referência',request_date:'Data da solicitação',deputy:'Deputado(a)',honoree:'Homenageado(a)',process_number:'Processo',authorization:'Autorização',delivery:'Entrega',delivery_date:'Data da entrega / retirada',recipient:'Recebido por',delivery_method:'Modalidade / local',notes:'Observações',change_reason:'Motivo da alteração'};
const originFields=['source_key','source_sheet','source_row','source_raw','phase_original','status_original'];
const owner=()=>api()?.enabled&&B()?.S?.in?api().currentUserId?.():null;
const canEdit=()=>!!owner()&&['Administrador','Gestor','Servidor DCS','Servidor Cerimonial'].includes(B().S.role);
const canImport=()=>canEdit()&&['Administrador','Gestor'].includes(B().S.role);
let rows=[],session=null,query='',period='all',aFilter='all',dFilter='all',page=1,req=0;
const size=25;
function counts(list){return {total:list.length,pending:list.filter(x=>x.authorization==='pendente').length,waiting:list.filter(x=>x.authorization==='autorizado'&&x.delivery==='nao_entregue').length,delivered:list.filter(x=>x.delivery==='entregue').length,review:list.filter(x=>x.authorization==='a_conferir'||x.delivery==='a_conferir').length};}
function filter(list,q,p,a,d){const tokens=fold(q).split(/\s+/).filter(Boolean);return list.filter(x=>(p==='all'||x.period===p)&&(a==='all'||x.authorization===a)&&(d==='all'||(d==='review'?(x.authorization==='a_conferir'||x.delivery==='a_conferir'):x.delivery===d))&&tokens.every(t=>fold([x.deputy,x.honoree,x.process_number,x.notes,x.period].join(' ')).includes(t))).sort((a,b)=>String(b.period).localeCompare(String(a.period),'pt-BR')||String(b.request_date||'').localeCompare(String(a.request_date||''))||String(a.honoree).localeCompare(String(b.honoree),'pt-BR'));}
const options=(obj,val,all)=> (all?'<option value="all">Todos</option>':'')+Object.entries(obj).map(([k,v])=>'<option value="'+esc(k)+'" '+(k===val?'selected':'')+'>'+esc(v)+'</option>').join('');
const date=v=>v?String(v).slice(0,10).split('-').reverse().join('/'):'Não informada';
const stamp=v=>v?new Date(v).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'}):'—';
const show=(field,v)=>field==='authorization'?(auth[v]||v):field==='delivery'?(delivery[v]||v):v==null||v===''?'—':String(v);
function reset(){rows=[];session=null;query='';period=aFilter=dFilter='all';page=1;req++;}
function active(){return owner()&&session===owner()&&B().S.route==='colares';}
function listHtml(){
 const list=filter(rows,query,period,aFilter,dFilter),max=Math.max(1,Math.ceil(list.length/size));page=Math.max(1,Math.min(max,page));
 return '<p class="mu">'+list.length+' registros neste filtro · Página '+page+' de '+max+'</p>'+
 (list.length?list.slice((page-1)*size,page*size).map(x=>'<article class="colar-row"><div><small>'+esc(x.period)+' · Processo '+esc(x.process_number||'não informado')+' · '+esc(date(x.request_date))+'</small><h3>'+esc(x.honoree)+'</h3><p>'+esc(x.deputy)+'</p><small>'+esc(x.notes||'')+'</small></div><div class="colar-states"><span class="pill">'+esc(auth[x.authorization]||x.authorization)+'</span><span class="pill" data-delivery="'+esc(x.delivery)+'">'+esc(delivery[x.delivery]||x.delivery)+'</span></div><div class="hub-actions"><button class="btn" data-colar-history="'+esc(x.id)+'">Histórico</button>'+(canEdit()?'<button class="btn" data-colar-edit="'+esc(x.id)+'">Editar</button>'+(x.delivery!=='entregue'?'<button class="btn pri" data-colar-deliver="'+esc(x.id)+'">Registrar entrega</button>':''):'')+'</div></article>').join(''):'<p class="mu">Nenhum registro neste filtro.</p>')+
 '<div class="hub-actions"><button class="btn" data-colar-page="-1" '+(page<=1?'disabled':'')+'>Anterior</button><button class="btn" data-colar-page="1" '+(page>=max?'disabled':'')+'>Próxima</button></div>';
}
function redraw(){const el=$('#colar-results');if(active()&&el)el.innerHTML=listHtml();}
function paint(){
 if(!active())return;const c=counts(rows),periods=[...new Set(rows.map(x=>x.period))].sort().reverse();
 $('#view').innerHTML='<section class="card p colares-real"><div class="hd"><div><h1>Controle de Colares</h1><p class="mu">Colar de Honra ao Mérito Legislativo · solicitações, autorização e entrega</p></div><div class="hub-actions"><button class="btn" data-colar-refresh>Atualizar</button>'+(canImport()?'<button class="btn" data-colar-import>Importar acervo</button>':'')+(canEdit()?'<button class="btn pri" data-colar-add>+ Novo registro</button>':'')+'</div></div>'+
 '<div class="colar-metrics">'+[['Registros',c.total],['Aguardando autorização',c.pending],['Autorizados não entregues',c.waiting],['Entregues',c.delivered],['A conferir',c.review]].map(([l,n])=>'<div><b>'+n+'</b><small>'+l+'</small></div>').join('')+'</div><p class="mu">Contagens de registros, não de unidades físicas em estoque. Situações históricas precisam de conferência.</p>'+
 '<div class="colar-filters"><label>Buscar<input type="search" class="fi" data-colar-query value="'+esc(query)+'" placeholder="Homenageado, deputado, processo"></label><label>Período<select class="fi" data-colar-period><option value="all">Todos</option>'+periods.map(p=>'<option '+(period===p?'selected':'')+' value="'+esc(p)+'">'+esc(p)+'</option>').join('')+'</select></label><label>Autorização<select class="fi" data-colar-auth>'+options(auth,aFilter,true)+'</select></label><label>Entrega<select class="fi" data-colar-status>'+options({...delivery,review:'Qualquer situação a conferir'},dFilter,true)+'</select></label></div><div id="colar-results">'+listHtml()+'</div></section>';
}
async function render(){
 const id=owner();if(!id)return; if(session!==id){reset();session=id;}const seq=++req;
 $('#view').innerHTML='<section class="card p">Consultando controle de colares…</section>';
 try{const data=await api().listColares();if(!active()||seq!==req)return;rows=data;paint();}
 catch(e){if(active()&&seq===req)$('#view').innerHTML='<section class="card p"><h2>Controle de Colares</h2><p>Não foi possível consultar o banco. Verifique se a migração do módulo foi aplicada e tente novamente.</p><button class="btn" data-colar-refresh>Atualizar</button></section>';}
}
function modal(html){const root=$('#ov');root.innerHTML='<div class="bk" data-close></div><div class="card md colar-modal" role="dialog" aria-modal="true" aria-label="Controle de Colares">'+html+'</div>';root.querySelector('input:not([type=hidden]),button')?.focus();}
function form(x,mark){
 if(!canEdit())return;const item=x||{},year=new Date().getFullYear();
 modal('<h2>'+(x?'Editar registro':'Novo colar')+'</h2><p class="mu">O histórico registra automaticamente sua conta e as alterações.</p><form id="colar-form"><input type="hidden" name="id" value="'+esc(item.id||'')+'"><input type="hidden" name="revision" value="'+esc(item.revision||'')+'">'+
 [['period','Período de referência','text',item.period||year],['year','Ano (se conhecido)','number',item.year??(x?'':year)],['request_date','Data da solicitação','date',item.request_date],['deputy','Deputado(a)','text',item.deputy],['honoree','Homenageado(a)','text',item.honoree],['process_number','Processo','text',item.process_number]].map(([k,l,t,v])=>'<label>'+l+'<input class="fi" name="'+k+'" type="'+t+'" value="'+esc(v)+'" '+(['period','deputy','honoree'].includes(k)?'required':'')+'></label>').join('')+
 '<label>Autorização<select class="fi" name="authorization">'+options(auth,item.authorization||'pendente')+'</select></label><label>Entrega<select class="fi" name="delivery">'+options(delivery,mark?'entregue':item.delivery||'nao_entregue')+'</select></label>'+
 '<label>Data da entrega / retirada<input class="fi" name="delivery_date" type="date" value="'+esc(item.delivery_date||'')+'"></label><label>Recebido por<input class="fi" name="recipient" value="'+esc(item.recipient||'')+'"></label><label>Modalidade / local<input class="fi" name="delivery_method" placeholder="Sessão solene, retirada, outorga externa…" value="'+esc(item.delivery_method||'')+'"></label><label>Observações<textarea class="fi" name="notes" rows="4">'+esc(item.notes||'')+'</textarea></label><label>Motivo da alteração<textarea class="fi" name="change_reason" rows="2" '+(x?'required':'')+'></textarea></label>'+
 (item.source_sheet?'<details><summary>Origem na planilha</summary><p>'+esc(item.source_sheet)+' · linha '+esc(item.source_row)+'</p><p>Fase original: '+esc(item.phase_original||'—')+' · Status original: '+esc(item.status_original||'—')+'</p></details>':'')+
 '<div class="hub-actions"><button class="btn" type="button" data-close>Cancelar</button><button class="btn pri" type="submit">Salvar registro</button></div></form>');
}
async function history(x){
 const who=owner();modal('<h2>Histórico</h2><p>'+esc(x.honoree)+'</p><div id="colar-history-list">Consultando…</div><button class="btn" data-close>Fechar</button>');
 const root=$('#colar-history-list');
 try{const h=await api().listColarHistory(x.id);if(!root?.isConnected||owner()!==who)return;
 root.innerHTML=h.length?h.map(item=>{const before=item.before_data||{},after=item.after_data||{},changes=Object.entries(fields).filter(([k])=>JSON.stringify(before[k]??null)!==JSON.stringify(after[k]??null));return '<article class="colar-audit"><b>'+esc(item.actor_name)+'</b><small>'+esc(stamp(item.occurred_at))+' · '+esc(item.action)+' · revisão '+esc(item.revision)+'</small>'+changes.map(([k,l])=>'<p><strong>'+esc(l)+':</strong> '+esc(show(k,before[k]))+' → '+esc(show(k,after[k]))+'</p>').join('')+'</article>';}).join(''):'<p>Nenhuma alteração registrada.</p>';
 }catch(e){if(root?.isConnected&&owner()===who)root.textContent='Histórico indisponível.';}
}
function importForm(){if(!canImport())return;modal('<h2>Importar acervo histórico</h2><p>Escolha o JSON preparado para o DCS HUB. A origem de cada linha será mantida; registros já importados não serão sobrescritos. O arquivo não é enviado ao GitHub.</p><form id="colar-import-form"><label>Arquivo de importação<input class="fi" type="file" name="file" accept=".json,application/json" required></label><label><input type="checkbox" required> Conferi o arquivo e autorizo a importação dos registros históricos.</label><div class="hub-actions"><button type="button" class="btn" data-close>Cancelar</button><button class="btn pri" type="submit">Importar registros</button></div></form>');}
function prepareImport(obj){
 if(obj?.format!=='dcs-colares-v1'||!Array.isArray(obj.records)||!obj.records.length||obj.records.length>1000)throw Error('Formato de importação inválido');
 const seen=new Set();return obj.records.map(x=>{if(!x.source_key||seen.has(x.source_key)||!x.source_sheet||!Number.isInteger(x.source_row)||!Array.isArray(x.source_raw)||!x.deputy||!x.honoree)throw Error('Linha inválida ou origem repetida');seen.add(x.source_key);return Object.fromEntries([...Object.keys(fields),...originFields].filter(k=>Object.hasOwn(x,k)).map(k=>[k,x[k]]));});
}
document.addEventListener('click',e=>{
 const el=e.target.closest?.('[data-colar-refresh],[data-colar-add],[data-colar-edit],[data-colar-deliver],[data-colar-history],[data-colar-page],[data-colar-import]');if(!el||!active())return;
 if(el.hasAttribute('data-colar-refresh'))return render();
 if(el.hasAttribute('data-colar-add'))return form(null,false);
 if(el.hasAttribute('data-colar-import'))return importForm();
 if(el.hasAttribute('data-colar-page')){page+=Number(el.dataset.colarPage);redraw();return;}
 const x=rows.find(x=>x.id===(el.dataset.colarEdit||el.dataset.colarDeliver||el.dataset.colarHistory));if(!x)return;
 if(el.dataset.colarHistory)history(x);else form(x,!!el.dataset.colarDeliver);
});
document.addEventListener('input',e=>{if(active()&&e.target.matches?.('[data-colar-query]')){query=e.target.value;page=1;redraw();}});
document.addEventListener('change',e=>{if(!active())return;const el=e.target;if(el.matches?.('[data-colar-period]'))period=el.value;else if(el.matches?.('[data-colar-auth]'))aFilter=el.value;else if(el.matches?.('[data-colar-status]'))dFilter=el.value;else return;page=1;redraw();});
document.addEventListener('submit',async e=>{
 const f=e.target,id=f.getAttribute?.('id');if(!['colar-form','colar-import-form'].includes(id))return;e.preventDefault();
 if(!active()||!canEdit()||f.dataset.saving==='true')return;const who=owner(),d=new FormData(f),btn=f.querySelector('[type=submit]');f.dataset.saving='true';btn.disabled=true;
 try{
  if(id==='colar-import-form'){if(!canImport())throw Error('Sem permissão');const file=d.get('file');if(!file||file.size>3000000)throw Error('Arquivo inválido ou maior que 3 MB');const records=prepareImport(JSON.parse(await file.text()));if(owner()!==who||!f.isConnected)return;const n=await api().importColares(records);if(owner()!==who)return;B().toast(n+' registros novos importados · '+(records.length-n)+' já existentes');}
  else{const key=String(d.get('id')||''),old=rows.find(x=>x.id===key),payload=Object.fromEntries(Object.keys(fields).map(k=>[k,String(d.get(k)||'').trim()]));payload.year=payload.year?Number(payload.year):null;for(const k of ['request_date','delivery_date'])payload[k]=payload[k]||null;if(key&&!old)throw Error('Registro indisponível');if(!payload.period||!payload.honoree||!payload.deputy||!auth[payload.authorization]||!delivery[payload.delivery])throw Error('Preencha os campos obrigatórios');if(key&&!payload.change_reason)throw Error('Informe o motivo da alteração');if(['retirado','entregue'].includes(payload.delivery)&&payload.delivery!==old?.delivery&&!payload.delivery_date)throw Error('Informe a data da entrega ou retirada');if(owner()!==who)return;await api().saveColar(key,Number(d.get('revision')),payload);if(owner()!==who)return;B().toast('Registro salvo com histórico');}
  if(f.isConnected)B().closeOv();if(active())await render();
 }catch(err){if(owner()===who)B().toast('Erro: '+err.message);}finally{delete f.dataset.saving;if(btn.isConnected)btn.disabled=false;}
});
window.DCS_COLARES={render,reset,counts,filter,prepareImport};
if(owner()&&B()?.S?.route==='colares')queueMicrotask(render);
})();
