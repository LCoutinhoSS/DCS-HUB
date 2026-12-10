/* DCS HUB · Autoridades SP integrado somente em leitura.
   Banco real: public.autoridades; nenhum cadastro duplicado e nenhuma escrita. */
(function(){
'use strict';
let rows=null,error=null,loading=false,search='',kind='all',onlyEmail=false,city='all',page=1,layout='cards',selected=new Set();
const $=q=>document.querySelector(q);
const B=()=>window.DCS_BRIDGE;
const real=()=>!!window.DCS_BACKEND?.enabled;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const types={deputado_estadual:'Deputados estaduais',vereador:'Vereadores',prefeito:'Prefeitos',secretario_estadual:'Secretários estaduais',secretario_municipal:'Secretários municipais'};
const kindLabel=x=>types[x]||String(x||'Outra autoridade').replace(/_/g,' ');
async function load(force=false){
 if(!real())return [];
 if(rows&&!force)return rows;
 if(loading)return [];
 loading=true;error=null;
 try{rows=await window.DCS_BACKEND.listAuthorities();return rows;}
 catch(e){error=e.message;throw e;}
 finally{loading=false;}
}
function activeRows(){
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
 return (rows||[]).filter(x=>(kind==='all'||x.kind===kind)&&(!onlyEmail||!!x.email)&&(city==='all'||x.city===city)&&
 (!search||norm([x.name,x.role,x.org,x.city,x.partido].join(' ')).includes(norm(search))));
}
const emailKey=x=>String(x.email||'').trim().toLowerCase();
function selectedEmails(list,keys){return [...new Set(list.map(emailKey).filter(x=>keys.has(x)&&/^[^\s@;,]+@[^\s@;,]+\.[^\s@;,]+$/.test(x)))];}
function initials(name){return String(name||'').trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()).join('')||'A';}
function paint(){
 const root=$('#view');if(!root||B()?.S?.route!=='autoridades')return;
 if(!real()){
  root.innerHTML='<div class="admin-shell"><section class="hub-hero"><div class="hub-kicker">Integração · Catálogo oficial</div><h1>Diretório de autoridades</h1><p>Consulta disponível com login autorizado.</p></section>'+
  '<section class="card hub-panel"><h2>Autoridades SP · acesso restrito</h2><p>O ambiente demonstrativo não consulta contatos reais.</p>'+
  '<a class="btn pri" href="homologacao/" rel="noopener">Acessar homologação com login real</a></section></div>';
  return;
 }
 if(error){
  root.innerHTML='<section class="card p"><h2>Não foi possível consultar Autoridades SP</h2><p>'+esc(error)+'</p><button class="btn" data-authorities-refresh>Tentar novamente</button></section>';
  return;
 }
 const list=activeRows(),all=rows||[],size=24,pages=Math.max(1,Math.ceil(list.length/size));page=Math.min(page,pages);
 const visible=list.slice((page-1)*size,page*size),emails=selectedEmails(all,selected);
 const categories=[...new Set(all.map(x=>x.kind))].sort(),cities=[...new Set(all.map(x=>x.city).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 const option=(v,l,current)=>'<option value="'+esc(v)+'"'+(v===current?' selected':'')+'>'+esc(l)+'</option>';
 const renderRow=x=>{const key=emailKey(x),valid=selectedEmails([x],new Set([key])).length>0;
 return '<article class="authority-card"><div class="authority-person"><span class="authority-avatar" aria-hidden="true">'+esc(initials(x.name))+'</span><div><b>'+esc(x.name)+'</b><small>'+esc(x.role||kindLabel(x.kind))+'</small></div></div><div class="authority-meta"><span>'+esc(kindLabel(x.kind))+'</span>'+(x.partido?'<span>'+esc(x.partido)+'</span>':'')+'</div><small class="mu">'+esc([x.org,x.city].filter(Boolean).join(' · ')||'Local não informado')+'</small><div class="authority-contact">'+(valid?'<label><input type="checkbox" data-authority-select="'+esc(key)+'" '+(selected.has(key)?'checked':'')+' aria-label="Selecionar e-mail de '+esc(x.name)+'"> <span>'+esc(x.email)+'</span></label><button type="button" class="btn" data-authority-copy="'+esc(key)+'">Copiar</button>':'<span class="mu">E-mail indisponível</span>')+'</div></article>';};
 root.innerHTML='<div class="admin-shell"><section class="hub-hero"><div class="hub-kicker">Autoridades SP · consulta</div><h1>Diretório de autoridades</h1><p>Banco compartilhado · somente leitura</p></section>'+
 '<div class="hub-stats"><div class="card hub-stat"><small>Catálogo</small><b>'+all.length+'</b></div><div class="card hub-stat"><small>Resultados</small><b>'+list.length+'</b></div><div class="card hub-stat"><small>Com e-mail informado</small><b>'+all.filter(x=>!!x.email).length+'</b></div></div>'+
 '<section class="card hub-panel"><div class="hub-filters"><input class="hub-filter hub-query" type="search" id="authorities-search" value="'+esc(search)+'" placeholder="Nome, partido, cargo ou cidade…" aria-label="Buscar autoridades">'+
 '<select class="hub-filter" id="authorities-kind" aria-label="Categoria">'+option('all','Todas as categorias',kind)+categories.map(k=>option(k,kindLabel(k),kind)).join('')+'</select>'+
 '<select class="hub-filter" id="authorities-city" aria-label="Município">'+option('all','Todos os municípios',city)+cities.map(k=>option(k,k,city)).join('')+'</select>'+
 '<label class="hub-filter"><input type="checkbox" id="authorities-email"'+(onlyEmail?' checked':'')+'> Com e-mail</label><button class="btn" data-authorities-refresh>Atualizar</button></div>'+
 '<div class="authority-toolbar"><div class="ch"><button type="button" class="cp" data-authority-layout="cards" aria-pressed="'+(layout==='cards')+'">Cartões</button><button type="button" class="cp" data-authority-layout="list" aria-pressed="'+(layout==='list')+'">Lista</button></div><div class="hub-actions"><button class="btn" data-authority-all>Selecionar e-mails desta página</button><button class="btn" data-authority-clear '+(!emails.length?'disabled':'')+'>Limpar seleção</button><button class="btn pri" data-authority-copy-all '+(!emails.length?'disabled':'')+'>Copiar '+emails.length+' e-mails</button></div></div>'+
 '<p class="mu">E-mails cadastrados, não necessariamente verificados. Seleção mantida entre filtros.</p>'+
 '<div class="authority-results '+(layout==='list'?'authority-list':'')+'">'+(visible.map(renderRow).join('')||'<p class="mu">Nenhuma autoridade encontrada.</p>')+'</div>'+
 '<div class="authority-pagination"><button class="btn" data-authority-page="-1" '+(page===1?'disabled':'')+'>Anterior</button><span>Página '+page+' de '+pages+'</span><button class="btn" data-authority-page="1" '+(page===pages?'disabled':'')+'>Próxima</button></div>'+
 '<details class="ui-help"><summary>Fonte e uso dos contatos</summary><p>Fonte: tabela public.autoridades do Autoridades SP. Cadastre convidados na aba Pessoas e mesa. Atualizações cadastrais são feitas no sistema de origem. Confira os destinatários antes de enviar.</p></details></section></div>';

}
async function render(){
 const root=$('#view');if(!root)return;
 if(!real()){paint();return;}
 root.innerHTML='<section class="card p"><h2>Consultando Autoridades SP…</h2></section>';
 try{await load();paint();}
 catch(e){paint();}
}
document.addEventListener('input',e=>{
 if(e.target.id!=='authorities-search')return;
 const position=e.target.selectionStart;
 search=e.target.value;page=1;paint();
 const field=$('#authorities-search');if(field){field.focus();field.setSelectionRange(position,position);}
});
document.addEventListener('change',e=>{
 if(e.target.id==='authorities-kind'){kind=e.target.value;page=1;paint();$('#authorities-kind')?.focus();}
 if(e.target.id==='authorities-city'){city=e.target.value;page=1;paint();$('#authorities-city')?.focus();}
 if(e.target.id==='authorities-email'){onlyEmail=e.target.checked;page=1;paint();$('#authorities-email')?.focus();}
 if(e.target.hasAttribute?.('data-authority-select')){const key=e.target.dataset.authoritySelect;e.target.checked?selected.add(key):selected.delete(key);paint();[...document.querySelectorAll('[data-authority-select]')].find(x=>x.dataset.authoritySelect===key)?.focus();}
});
async function copyEmails(values){
 if(!values.length)return;
 try{await navigator.clipboard.writeText(values.join('; '));B()?.toast(values.length+' e-mail(s) copiado(s)');}catch(_){B()?.toast('Não foi possível copiar. Confira a permissão da área de transferência.');}
}
document.addEventListener('click',e=>{
 if(B()?.S?.route!=='autoridades'||!real())return;
 const el=e.target.closest('[data-authority-layout],[data-authority-all],[data-authority-clear],[data-authority-copy-all],[data-authority-copy],[data-authority-page]');
 if(el){
  if(el.hasAttribute('data-authority-copy-all')){copyEmails(selectedEmails(rows||[],selected));return;}
  if(el.hasAttribute('data-authority-copy')){copyEmails(selectedEmails(rows||[],new Set([el.dataset.authorityCopy])));return;}
  if(el.hasAttribute('data-authority-all')){for(const x of activeRows().slice((page-1)*24,page*24))if(selectedEmails([x],new Set([emailKey(x)])).length)selected.add(emailKey(x));}
  if(el.hasAttribute('data-authority-clear'))selected.clear();
  if(el.dataset.authorityLayout)layout=el.dataset.authorityLayout==='list'?'list':'cards';
  if(el.dataset.authorityPage)page=Math.max(1,page+Number(el.dataset.authorityPage));
  paint();return;
 }
 if(e.target.closest('[data-authorities-refresh]')&&B()?.S?.route==='autoridades'){
  rows=null;selected.clear();page=1;render();
 }
});
function searchEntries(){
 if(!real()||!B()?.S?.in||!rows)return [];
 return rows.filter(x=>x.name).map(x=>({t:x.name,k:'Autoridade',i:'users',authority:x.name,sub:[x.role,x.city].filter(Boolean).join(' · '),search:[x.org,x.partido]}));
}
function openSearch(name){
 if(!real()||!B()?.S?.in)return;
 search=String(name||'');kind='all';city='all';onlyEmail=false;page=1;
 if(B().S.route==='autoridades')paint();else location.hash='autoridades';
}
window.DCS_AUTORIDADES={render,load,searchEntries,openSearch,reset(){rows=null;search='';kind='all';onlyEmail=false;city='all';page=1;layout='cards';selected.clear();},version:'1.0'};
})();