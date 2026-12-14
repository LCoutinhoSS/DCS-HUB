import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/agenda-control-real.js');
const start=source.indexOf('const dayKey='),end=source.indexOf('function dailyAgenda(',start);
assert.ok(start>=0&&end>start);
const ctx=vm.createContext({Intl,Date});
vm.runInContext(source.slice(start,end),ctx);
const list=vm.runInContext('dayEvents',ctx),time=vm.runInContext('dayTime',ctx);
test('programação usa horário de Brasília e inclui eventos em andamento sem duplicar término à meia-noite',()=>{
 const events=[{id:'b',t:'B',d:'2026-12-14T23:00:00Z',de:'2026-12-15T03:00:00Z'},{id:'a',t:'A',d:'2026-12-14T12:00:00Z'},{id:'c',t:'C',d:'2026-12-13T23:00:00Z',de:'2026-12-14T13:00:00Z'},{id:'d',t:'D',d:'2026-12-15T04:00:00Z'},{id:'bad',d:'invalid'}];
 assert.deepEqual(Array.from(list(events,'2026-12-14'),e=>e.id),['c','a','b']);
 assert.deepEqual(Array.from(list(events,'2026-12-15'),e=>e.id),['d']);
 assert.equal(time(events[1],'2026-12-14'),'09:00');
 assert.equal(time(events[2],'2026-12-14'),'Em curso · até 10:00');
});
test('filtros e calendário preservam visualizações e demo',()=>{
 const config=read('vite.config.js'),html=read('index.html');
 assert.match(source,/data-real-ag-team/);
 assert.match(source,/agTeam:'all',fc:'all',fs:'all',fw:'all',agVenue:'all'/);
 assert.match(source,/vw:'dia',agAnchor:date,agLayoutChosen:true/);
 assert.doesNotMatch(source,/renderDocumentSummary|Documentos e aprovações/);
 assert.match(config,/agenda-control/);
 assert.match(config,/DCS_AGENDA_REAL\.dailyAgenda\(f,anchor\)/);
 assert.doesNotMatch(html,/DCS_AGENDA_REAL/);
 assert.doesNotMatch(read('src/agenda-control.js'),/function dailyAgenda\(/);
});
