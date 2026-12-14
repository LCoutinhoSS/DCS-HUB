/* Busca global da homologação: relevância, categorias e resultados acessíveis. */
(function(){
'use strict';
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={'Página':'Páginas e atalhos','Ação':'Ações','Evento':'Eventos','Tarefa':'Tarefas','Reunião':'Reuniões','Documento':'Documentos na nuvem','Artigo':'Wiki','Autoridade':'Autoridades'};
function ranked(rows,query,category){
 const q=norm(query),tokens=q.split(/\s+/).filter(Boolean);
 return rows.map((row,index)=>{
  if(category!=='all'&&row.k!==category)return null;
  const title=norm(row.t),context=norm([row.sub,...(row.search||[])].join(' '));
  if(!tokens.every(t=>(title+' '+context).includes(t)))return null;
  const score=!q?0:title===q?100:title.startsWith(q)?80:title.includes(q)?60:tokens.every(t=>title.includes(t))?40:10;
  return {row,index,score};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.index-b.index);
}
function search(rows,query,category='all',limit=30){
 const matches=ranked(rows,query,category);
 if(category!=='all')return {rows:matches.slice(0,limit).map(x=>x.row),total:matches.length};
 if(!norm(query)){const shortcuts=matches.filter(x=>['Página','Ação'].includes(x.row.k));return {rows:shortcuts.slice(0,limit).map(x=>x.row),total:shortcuts.length};}
 const groups=new Map();
 for(const match of matches){const key=match.row.k;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(match.row);}
 // Reserva espaço para cada tipo encontrado, sem permitir que um catálogo grande oculte os demais.
 const chosen=new Map([...groups.keys()].map(k=>[k,[]]));let count=0;
 for(let n=0;count<limit;n++){let added=false;for(const [k,list] of groups){if(count>=limit)break;if(list[n]){chosen.get(k).push(list[n]);count++;added=true;}}if(!added)break;}
 return {rows:[...chosen.values()].flat(),total:matches.length};
}
function renderRows(rows,selected,icon){
 let last='';
 return rows.map((x,i)=>{
  const heading=x.k!==last?'<div class="pal-real-group" role="presentation">'+esc(labels[x.k]||x.k)+'</div>':'';last=x.k;
  return heading+'<button class="pi'+(i===selected?' on':'')+'" id="pal-result-'+i+'" role="option" aria-selected="'+(i===selected)+'" data-pi="'+i+'" type="button">'+icon(x.i)+'<span class="pal-result-text"><b>'+esc(x.t)+'</b>'+(x.sub?'<small>'+esc(x.sub)+'</small>':'')+'</span><em>'+esc(x.k)+'</em></button>';
 }).join('');
}
window.DCS_SEARCH_REAL={search,renderRows};
})();
