import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/eventflow-real.js');
const demo=read('src/eventflow.js');
const config=read('vite.config.js');
function pick(a,b){const i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i);return source.slice(i,j);}
test('formulário contextual usa título e campos adequados por categoria',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(pick('const kindTitleHints=','const pad='),ctx);
 const profile=vm.runInContext('eventFormProfile',ctx);
 assert.equal(profile('reuniao').meeting,true);
 assert.equal(profile('reuniao').audience,false);
 assert.equal(profile('comunicacao_visual').audience,false);
 assert.equal(profile('sessao_solene').audience,true);
 assert.match(profile('sessao_solene').titleHint,/Sessão Solene/);
 assert.match(profile('audiencia_publica').titleHint,/Audiência Pública/);
 assert.equal(vm.runInContext('reviewBackStep(true)',ctx),1);
 assert.equal(vm.runInContext('reviewBackStep(false)',ctx),2);
});
test('atalho de revisão valida ambas as etapas e mantém checklist no payload',()=>{
 const code=pick("if(e.target.closest('[data-flow-skip]'))","const nav=e.target.closest");
 const ctx=vm.createContext({step:1,skippedChecklist:false,invalid:null,calls:[],e:{target:{closest:q=>q==='[data-flow-skip]'}},validate(n){ctx.calls.push('validate:'+n);return ctx.invalid!==n;},showStep(n){ctx.calls.push('show:'+n);},reviewBackStep:s=>s?1:2});
 vm.runInContext('(function(){'+code+'})()',ctx);
 assert.deepEqual(Array.from(ctx.calls),['validate:0','validate:1','show:3']);
 assert.equal(ctx.skippedChecklist,true);
 ctx.invalid=1;ctx.calls=[];
 vm.runInContext('(function(){'+code+'})()',ctx);
 assert.deepEqual(Array.from(ctx.calls),['validate:0','validate:1','show:1']);
 assert.match(source,/const tasks=ck\(\)\.items\(kind\)\.map/);
 assert.match(source,/applicable:!!f\.get\('inc_'\+x\.id\)/);
 assert.match(source,/end>start/);
});
test('dados de reunião não vazam para outros tipos e demo mantém fluxo antigo',()=>{
 assert.match(source,/purpose:kind==='reuniao'\?/);
 assert.match(source,/duration_min:kind==='reuniao'\?/);
 assert.match(source,/input\.disabled=!profile\.audience/);
 assert.match(source,/data-detail-key="flow-venues"/);
 assert.ok(!demo.includes('eventFormProfile'));
 assert.match(config,/\['event-briefing','eventflow'(?:,'[^']+')*\]/);
 assert.match(config,/process\.env\.VITE_DCS_MODE !== 'homologacao'/);
});
