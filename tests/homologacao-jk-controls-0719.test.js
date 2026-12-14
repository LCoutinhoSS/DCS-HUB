import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/event-briefing-real.js');
const a=source.indexOf('function jkFirstFreeSeat('),b=source.indexOf('function jkRender(',a);
assert.ok(a>=0&&b>a);
const ctx=vm.createContext({jkVisibleAreas:p=>p.tribute?[['MS'],['MI'],['TH']]:[['MI']],jkSeatOrder:(p,k)=>p.view==='mesa'?[...p.active[k]].reverse():p.active[k]});
vm.runInContext(source.slice(a,b),ctx);
const first=vm.runInContext('jkFirstFreeSeat',ctx);
test('atalho encontra lugar livre somente em áreas disponíveis',()=>{
 const p={tribute:true,view:'publico',active:{MS:['MS-01','MS-02'],MI:['MI-01','MI-02'],TH:['TH-01']},seats:{'MS-01':'a','MI-01':'b'}};
 assert.equal(first(p),'MS-02');
 p.tribute=false;assert.equal(first(p),'MI-02');
 p.seats['MI-02']='c';assert.equal(first(p),'');
 p.tribute=true;p.seats['MS-02']='d';assert.equal(first(p),'TH-01');
});
test('controles essenciais precedem o mapa e edição avançada continua disponível',()=>{
 const render=source.slice(b,source.indexOf('function jkContext(',b));
 assert.ok(render.indexOf('class="jk-metrics"')<render.indexOf('class="jk-map-viewport"'));
 assert.ok(render.indexOf('data-jk-action="undo"')<render.indexOf('class="jk-map-viewport"'));
 assert.match(render,/data-jk-next-free/);
 assert.match(render,/data-detail-key="jk-advanced-actions"/);
 assert.match(render,/data-jk-action="president"/);
 assert.match(source,/if\(free\)jkOpenQuick\(ctx,free,''\)/);
 assert.doesNotMatch(read('src/event-briefing.js'),/jkFirstFreeSeat/);
});
