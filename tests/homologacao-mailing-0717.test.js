import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ctx=vm.createContext({window:{},document:{addEventListener(){}}});
vm.runInContext(read('src/autoridades-integration-real.js'),ctx);
const api=ctx.window.DCS_AUTORIDADES;
const rows=[{name:'João Silva',kind:'vereador',city:'São Paulo',email:' JOAO@example.org '},{name:'Ana Costa',kind:'vereador',city:'São Paulo',email:'ana@example.org'},{name:'Beto',kind:'vereador',city:'São Paulo',email:'joao@example.org'},{name:'Carla',kind:'vereador',city:'Suzano',email:'carla@example.org'},{name:'Daniel',kind:'vereador',city:'São Paulo',email:'inválido'}];
test('filtros combinados respeitam município e aceitam busca sem acentos',()=>{
 const result=api.filterAuthorities(rows,{search:'sao paulo vereador',kind:'vereador',city:'São Paulo',onlyEmail:true});
 assert.deepEqual(Array.from(result,x=>x.name),['Ana Costa','Beto','João Silva']);
});
test('mailing elimina duplicados e informa seleção fora do filtro',()=>{
 const filtered=api.filterAuthorities(rows,{search:'',kind:'vereador',city:'São Paulo',onlyEmail:true});
 const result=api.mailingSummary(rows,filtered,new Set(['joao@example.org','carla@example.org','inválido']));
 assert.deepEqual(Array.from(result.emails),['joao@example.org','carla@example.org']);
 assert.equal(result.filtered.length,2);
 assert.equal(result.inside,1);
 assert.equal(result.outside,1);
});
test('seleção integral opera sobre todos os resultados, não apenas a página',()=>{
 const source=read('src/autoridades-integration-real.js');
 assert.match(source,/data-authority-filter-all'\)\)for\(const email of filteredEmails\(activeRows\(\)\)\)/);
 assert.match(source,/emails.join\('; '\)/);
 assert.doesNotMatch(read('src/autoridades-integration.js'),/authority-filter-all/);
 assert.match(read('vite.config.js'),/autoridades-integration/);
});
