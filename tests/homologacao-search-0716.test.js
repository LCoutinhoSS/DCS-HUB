import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ctx=vm.createContext({window:{}});
vm.runInContext(read('src/search-real.js'),ctx);
const api=ctx.window.DCS_SEARCH_REAL;
test('busca ignora acentos e encontra cargo, local ou assunto',()=>{
 const rows=[{t:'Sessão Solene',k:'Evento',sub:'Plenário JK'},{t:'João Silva',k:'Autoridade',sub:'Deputado estadual',search:['São Paulo']},{t:'Roteiro',k:'Documento',search:['Sessão solene']}];
 assert.equal(api.search(rows,'sessao plen ario'.replace('plen ario','plenario')).rows[0].k,'Evento');
 assert.equal(api.search(rows,'joao deputado sao paulo').rows[0].t,'João Silva');
 assert.equal(api.search(rows,'sessao','Documento').rows[0].t,'Roteiro');
});
test('catálogo grande não exclui outras categorias e total permanece correto',()=>{
 const rows=[...Array.from({length:50},(_,i)=>({t:'São Paulo '+i,k:'Autoridade'})),{t:'São Paulo',k:'Evento'},{t:'São Paulo',k:'Tarefa'}];
 const result=api.search(rows,'sao paulo','all',30);
 assert.equal(result.rows.length,30);
 assert.equal(result.total,52);
 assert.ok(result.rows.some(x=>x.k==='Evento'));
 assert.ok(result.rows.some(x=>x.k==='Tarefa'));
});
test('busca vazia mostra atalhos e HTML preserva seleção e escapa texto',()=>{
 const rows=[{t:'Agenda',k:'Página',i:'cal'},{t:'<script>',k:'Documento',i:'folder'}];
 assert.equal(api.search(rows,'').rows.length,1);
 const html=api.renderRows(rows,1,()=> '');
 assert.match(html,/&lt;script&gt;/);
 assert.match(html,/id="pal-result-1" role="option" aria-selected="true"/);
 assert.doesNotMatch(read('index.html'),/DCS_SEARCH_REAL/);
 assert.match(read('vite.config.js'),/search-real\.js/);
});
