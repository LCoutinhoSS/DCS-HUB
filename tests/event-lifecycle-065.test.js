import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const extract=s=>s.slice(s.indexOf('function eventLifecycle('),s.indexOf('function evWork(e)'));
const ctx={};runInNewContext(extract(source),ctx);
test('lifecycle uses recorded status and applicable checklist, not scheduled time',()=>{
 const stages=ctx.eventLifecycle({st:'Pendente',chk:[]});
 assert.equal(stages.length,5);assert.equal(stages[1].state,'pending');assert.equal(stages[2].detail,'Sem checklist');
 const confirmed=ctx.eventLifecycle({st:'Confirmado',chk:[{d:true},{d:false},{d:false,applicable:false}]});
 assert.equal(confirmed[1].state,'done');assert.equal(confirmed[2].state,'progress');assert.equal(confirmed[2].detail,'1/2 etapas');assert.equal(confirmed[3].state,'pending');
 assert.equal(ctx.eventLifecycle({st:'Em andamento',chk:[{d:true}]})[3].state,'progress');
 const closed=ctx.eventLifecycle({st:'Concluído',chk:[{d:false}]});
 assert.equal(closed[4].state,'done');assert.equal(closed[2].state,'pending');
 assert.ok(ctx.eventLifecycle({st:'Cancelado',chk:[{d:true}]}).every(x=>x.state==='cancelled'));
});
test('portable timeline matches source and each tab has a navigation target',()=>{
 assert.equal(extract(source),extract(offline));
 for(const html of [source,offline]){
  assert.match(html,/data-life-tab=/);
  assert.match(html,/lifecycle-target/);
  assert.match(html,/\$\{lifecycleHtml\(e,tb\)\}/);
 }
});
