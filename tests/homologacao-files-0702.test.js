import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('homologação oferece anexos e impressão PDF, sem editor de documentos',()=>{
 const real=read('src/knowledge-real.js'),demo=read('src/knowledge.js'),adapter=read('src/event-files-only.js'),config=read('vite.config.js');
 assert.match(real,/data-event-file-print/);
 assert.match(real,/downloadEventFile\(ev.id,category,name\)/);
 assert.match(real,/pdfTab.opener=null/);
 assert.match(real,/eventFileSession\(\)!==owner\|\|!blob/);
 assert.match(real,/uploadEventFile\(ev.id,category,name,file,mime,!!existing\)/);
 assert.match(real,/eventFilePanel,/);
 assert.match(adapter,/DCS_KNOWLEDGE\?\.eventFilePanel/);
 assert.doesNotMatch(adapter,/generate|approveEventMaterial|saveEventMaterial/);
 assert.match(config,/name==='event-materials'\?'src=".\/src\/event-files-only.js"'/);
 assert.doesNotMatch(demo,/data-event-file-print/);
 assert.match(real,/\['docs','materiais'\].includes\(s.tb\)/);
});
test('atalhos da preparação e resumo não solicitam geração de materiais',()=>{
 assert.match(read('src/event-pendencias-real.js'),/data-pendencia-tab="docs">Arquivos do evento/);
 assert.doesNotMatch(read('src/event-pendencias-real.js'),/M\(\)\?\.load|Materiais a revisar/);
 assert.match(read('src/event-briefing-real.js'),/data-gab-jump="docs">Arquivos/);
 assert.match(read('src/event-overview-real.js'),/button\('docs','Abrir arquivos'\)/);
});
