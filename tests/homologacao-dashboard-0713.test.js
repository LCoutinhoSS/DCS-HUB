import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/agenda-control-real.js');
const a=source.indexOf('const dayKey='),b=source.indexOf('function dailyAgenda(',a);
const i=source.indexOf('function dashboardUpcoming('),j=source.indexOf('function dashboardTeam(',i);
assert.ok(a>=0&&b>a&&i>=0&&j>i);
const ctx=vm.createContext({Intl,Date});
vm.runInContext(source.slice(a,b)+source.slice(i,j),ctx);
const next=vm.runInContext('dashboardUpcoming',ctx);
test('próximos compromissos excluem hoje, concluídos, cancelados e datas fora da semana',()=>{
 const rows=[{id:'today',d:'2026-12-14T12:00:00Z',team:'DCS'},{id:'a',d:'2026-12-15T12:00:00Z',team:'DCS'},{id:'b',d:'2026-12-16T12:00:00Z',team:'Cerimonial'},{id:'closed',d:'2026-12-17T12:00:00Z',st:'Concluído'},{id:'cancelled',d:'2026-12-18T12:00:00Z',st:'Cancelado'},{id:'last',d:'2026-12-20T23:00:00Z',team:'Cerimonial'},{id:'outside',d:'2026-12-21T12:00:00Z'}];
 const now=new Date('2026-12-14T15:00:00Z');
 assert.deepEqual(Array.from(next(rows,now),x=>x.id),['a','b','last']);
 assert.deepEqual(Array.from(next(rows,now,'DCS'),x=>x.id),['a']);
 assert.deepEqual(Array.from(next(rows,now,'Cerimonial'),x=>x.id),['b','last']);
});
test('dashboard mantém tarefas e controles administrativos em área recolhida sem alterar demo',()=>{
 const config=read('vite.config.js');
 assert.match(config,/dashboardNext\(E,S\)/);
 assert.match(config,/tasks\(\);feed\(\)/);
 assert.match(source,/data-detail-key="dash-operational"/);
 assert.match(source,/reportMarkup\(\)\+auditMarkup\(\)\+'<\/details>'/);
 assert.doesNotMatch(read('index.html'),/dashboardNext\(E,S\)/);
});
