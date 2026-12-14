import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/knowledge-real.js');
function pick(a,b){const i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i);return source.slice(i,j);}
test('links Microsoft HTTPS preservam o destino de compartilhamento e rejeitam origens externas',()=>{
 const ctx=vm.createContext({URL});
 vm.runInContext(pick('function cloudProvider(','// Conteúdo editorial:'),ctx);
 const safe=vm.runInContext('safeReference',ctx),provider=vm.runInContext('cloudProvider',ctx);
 const link='https://alesp.sharepoint.com/:w:/r/sites/cerimonial/Script.docx?web=1&e=abc';
 assert.equal(safe(link),link);
 assert.equal(provider(link),'sharepoint');
 assert.equal(provider('https://1drv.ms/w/s!abc'),'onedrive');
 for(const bad of ['http://alesp.sharepoint.com/a','https://alesp.sharepoint.com.evil.example/a','https://evil.example/a','https://x:y@alesp.sharepoint.com/a','https://alesp.sharepoint.com:444/a','javascript:alert(1)'])assert.equal(safe(bad),null);
});
test('cadastro simplificado usa categorias existentes e preserva pastas e anexos',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(pick('const cloudTypes=','function openCloudForm('),ctx);
 const kind=vm.runInContext('cloudKind',ctx);
 assert.equal(kind('script'),'referencia');
 assert.equal(kind('prismas'),'referencia');
 assert.equal(kind('pasta-evento'),'referencia');
 assert.equal(kind('roteiro'),'roteiro');
 assert.match(source,/target="_blank" rel="noopener noreferrer"/);
 assert.match(source,/eventFilePanel\(ev\)\+'<\/details>/);
 assert.match(source,/getAttribute\?\.\('id'\)==='k-cloud-form'/);
 assert.match(source,/event_id:eventId/);
 assert.doesNotMatch(read('src/knowledge.js'),/function cloudProvider/);
});

test('categorias fixas mantêm todos os vínculos existentes e priorizam a pasta',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(pick('const cloudTypes=','function openCloudForm(')+pick('function cloudDocType(','function cloudSlotHtml('),ctx);
 const slots=vm.runInContext('cloudSlots',ctx)([{id:'a',kind:'referencia',tags:['pasta-evento']},{id:'b',kind:'referencia',tags:['script']},{id:'c',kind:'roteiro',tags:[]},{id:'d',kind:'convite',tags:[]},{id:'e',kind:'referencia',tags:['prismas']}]);
 assert.equal(slots[0].type,'pasta-evento');
 assert.equal(slots[0].docs[0].id,'a');
 assert.equal(slots.find(x=>x.type==='script').docs[0].id,'b');
 assert.equal(slots.find(x=>x.type==='referencia').docs[0].id,'d');
 assert.equal(slots.reduce((n,x)=>n+x.docs.length,0),5);
 assert.match(source,/node\.dataset\.cloudType/);
 assert.match(source,/Este link já está vinculado nesta categoria/);
});
