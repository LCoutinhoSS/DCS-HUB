import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/event-briefing-real.js');
const a=source.indexOf('function jkAuthorityMatches('),b=source.indexOf('let jkDirectoryRequest=',a);
assert.ok(a>=0&&b>a);
const ctx=vm.createContext({});
vm.runInContext(source.slice(a,b),ctx);
const match=vm.runInContext('jkAuthorityMatches',ctx);
test('busca de autoridades por nome, cargo e município sem acentos',()=>{
 const rows=[{name:'João Silva',role:'Deputado estadual',city:'São Paulo'},{name:'Ana João',role:'Vereadora',city:'Suzano'},{name:'João Costa',role:'Prefeito',city:'Suzano'}];
 assert.equal(match(rows,'j').length,0);
 assert.deepEqual(Array.from(match(rows,'joao deputado sao paulo'),x=>x.name),['João Silva']);
 assert.equal(match(rows,'joao')[0].name,'João Costa');
 assert.equal(match(rows,'suzano',1).length,1);
});
test('consulta opcional preenche apenas nome e cargo e preserva salvamento manual',()=>{
 assert.match(source,/live\(\)&&!person\?jkAuthorityPicker\(\)/);
 assert.match(source,/form\.querySelector\('\[name=name\]'\)\.value=/);
 assert.match(source,/form\.querySelector\('\[name=role\]'\)\.value=/);
 assert.match(source,/field\.value\.trim\(\)!==query\|\|jkSession\(\)!==owner/);
 assert.match(source,/data-jk-next-seat/);
 assert.doesNotMatch(read('src/event-briefing.js'),/jkAuthorityPicker/);
});
