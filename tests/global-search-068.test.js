import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const extract=s=>s.slice(s.indexOf('function globalSearchRank('),s.indexOf('function globalSearchRows()'));
const ctx={};runInNewContext(extract(source),ctx);
const rows=[{t:'João Silva',k:'Autoridade',sub:'Deputado estadual'},{t:'Sessão Solene',k:'Evento',sub:'Plenário JK'},{t:'Preparar nominata',k:'Tarefa',sub:'Sessão Solene'},{t:'Sessão',k:'Página'}];
test('search ranks exact titles first, ignores accents and matches multiple terms',()=>{
 assert.equal(ctx.globalSearchRank(rows,'sessao','all')[0].t,'Sessão');
 assert.equal(ctx.globalSearchRank(rows,'joao deputado','all')[0].t,'João Silva');
 assert.equal(ctx.globalSearchRank(rows,'jk plenário','Evento').length,1);
});
test('category, empty results and limit',()=>{
 assert.equal(ctx.globalSearchRank(rows,'sessao','Tarefa')[0].t,'Preparar nominata');
 assert.equal(ctx.globalSearchRank(rows,'inexistente','all').length,0);
 assert.equal(ctx.globalSearchRank(rows,'','all',2).length,2);
 assert.equal(extract(source),extract(offline));
});
