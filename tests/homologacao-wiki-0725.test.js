import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/knowledge-real.js');
const a=source.indexOf('function wikiReadingMinutes('),b=source.indexOf('function filteredArticles()',a);
assert.ok(a>=0&&b>a);
const ctx=vm.createContext({normalize:v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),label:(m,k)=>m[k]||k,LABEL_CATEGORY:{visitas:'Visitas guiadas',cerimonial:'Cerimonial'}});
vm.runInContext(source.slice(a,b),ctx);
const filter=vm.runInContext('wikiFilter',ctx),minutes=vm.runInContext('wikiReadingMinutes',ctx);
test('Wiki busca palavras em título, corpo e área e prioriza atualização recente',()=>{
 const rows=[{title:'Recepção',category:'visitas',body:'Orientação para visitantes',status:'published',updated_at:'2026-12-01'},{title:'Recepção de grupos',category:'visitas',body:'Orientação',status:'published',updated_at:'2026-12-02'},{title:'Recepção',category:'cerimonial',status:'draft'}];
 assert.equal(filter(rows,'orientacao visitas','all','published')[0].title,'Recepção de grupos');
 assert.equal(filter(rows,'recepcao','visitas','published').length,2);
 assert.equal(filter(rows,'recepcao','all','draft').length,1);
 assert.equal(minutes('palavra '.repeat(201)),2);
});
test('Wiki preserva acesso e edição de artigos e não altera a demo',()=>{
 assert.match(source,/!visibleArticles\(\).some\(x=>x.id===id\)/);
 assert.match(source,/getAttribute\?\.\('id'\)==='k-article-form'/);
 assert.match(source,/data-wiki-category/);
 assert.doesNotMatch(read('src/knowledge.js'),/wikiReadingMinutes/);
});
