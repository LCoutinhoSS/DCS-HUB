import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const online=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
function extract(s,name,next){const a=s.indexOf('function '+name+'('),b=s.indexOf('function '+next+'(',a);assert.ok(a>=0&&b>a);return s.slice(a,b)}
test('novas rotas e relatórios estão sincronizados no portátil',()=>{for(const name of ['dia','produtividade','relatorios']){assert.ok(online.includes("r==='"+name+"'"));assert.ok(offline.includes("r==='"+name+"'"))}assert.equal(extract(online,'reportRows','productivityPage'),extract(offline,'reportRows','productivityPage'));});
test('relatório filtra equipe, período e etapas aplicáveis',()=>{const E=[{d:new Date('2026-12-07T01:00:00Z'),t:'Fora',team:'DCS',chk:[]},{d:new Date('2026-12-07T15:00:00Z'),t:'Dentro',team:'DCS',chk:[{d:true},{d:true,applicable:false},{d:false}]},{d:new Date('2026-12-07T15:00:00Z'),t:'Outra equipe',team:'Cerimonial',chk:[]}];const run=new Function('E','S',extract(online,'reportRows','reportPage')+';return reportRows()');const rows=run(E,{reportTeam:'DCS',reportStart:'2026-12-07',reportEnd:'2026-12-07'});assert.equal(rows.length,1);assert.equal(rows[0][1],'Dentro');assert.deepEqual(rows[0].slice(-2),[1,2]);});
test('rota com escape inválido não derruba navegação',()=>{const fn=new Function(extract(online,'safeArticleId','route')+';return safeArticleId');assert.equal(fn()('%XX'),null);assert.equal(fn()('a%20b'),'a b');});
