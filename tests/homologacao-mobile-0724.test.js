import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const agenda=read('src/agenda-control-real.js'),jk=read('src/event-briefing-real.js');
const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i);return s.slice(i,j);};
test('navegação diária atravessa mês e hoje usa data de Brasília',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(part(agenda,'const dayKey=','function dayEvents')+part(agenda,'function shiftAgendaDay','function agendaQuick'),ctx);
 const result=vm.runInContext("({next:dayKey(shiftAgendaDay(new Date('2026-12-31T12:00:00'),'next')),prev:dayKey(shiftAgendaDay(new Date('2026-12-01T12:00:00'),'prev')),today:dayKey(shiftAgendaDay(null,'today',new Date('2026-12-19T01:00:00Z')))})",ctx);
 assert.deepEqual({...result},{next:'2027-01-01',prev:'2026-11-30',today:'2026-12-18'});
});
test('lista de assentos respeita áreas visíveis e permissões',()=>{
 const ctx=vm.createContext({esc:v=>String(v),jkVisibleAreas:p=>p.tribute?[['MS','Superior'],['MI','Inferior'],['TH','Tribuna']]:[['MI','Mesa principal']],jkSeatOrder:(p,a)=>p.active[a]});
 vm.runInContext(part(jk,'function jkMobileSeats','function jkRender'),ctx);
 const render=vm.runInContext('jkMobileSeats',ctx);
 const p={tribute:false,active:{MS:['MS-01'],MI:['MI-01','MI-02'],TH:['TH-01']},seats:{'MI-01':'a'}};
 const html=render(p,[{id:'a',full_name:'Autoridade A',role_title:'Cargo',invitation_status:'confirmed'}],true);
 assert.match(html,/data-jk-edit-seat="MI-02"/);
 assert.match(html,/data-jk-move-person="a"/);
 assert.doesNotMatch(html,/TH-01|MS-01/);
 assert.doesNotMatch(render(p,[],false),/data-jk-edit-seat/);
 p.tribute=true;assert.match(render(p,[],true),/TH-01/);
});
test('ajustes exclusivos do ambiente real',()=>{
 assert.doesNotMatch(read('src/event-briefing.js'),/jkMobileSeats/);
 assert.doesNotMatch(read('src/agenda-control.js'),/shiftAgendaDay/);
 assert.match(read('src/homologacao-plenario.css'),/flow-sheet \.flow-bottom\{position:sticky/);
 assert.match(read('vite.config.js'),/0\.\d+\.\d+ · Homologação/);
});
