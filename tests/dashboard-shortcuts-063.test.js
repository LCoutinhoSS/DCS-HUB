import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const extract=s=>s.slice(s.indexOf('function dashboardMetrics('),s.indexOf('function kpis(){'));
function setup(){
 const S={eventQuery:'anterior',eventTeam:'DCS',tg:'Cerimonial',tw:'my',focusTask:'old',onlyOverdue:true};
 const location={};
 const live=e=>!['Cancelado','Concluído'].includes(e.st);
 const dailyDateKey=d=>d||'';
 const dailyIncludes=(e,d)=>e.d<=d&&(e.de||e.d)>=d;
 const ctx={S,location,live,dailyDateKey,dailyIncludes};
 runInNewContext(extract(source),ctx);
 return ctx;
}
const today='2026-12-10',weekEnd='2026-12-16';
const events=[
 {st:'Confirmado',d:'2026-12-09',de:'2026-12-11'},
 {st:'Cancelado',d:today},
 {st:'Concluído',d:today},
 {st:'Pendente',d:weekEnd},
 {st:'Aguardando aprovação',d:'2026-12-17'},
 {st:'Confirmado',d:'2026-12-08'},
];
test('dashboard event filters match the corresponding indicators',()=>{
 const c=setup();
 const counts=c.dashboardMetrics(events,[],today,weekEnd,()=>false,t=>t.s);
 for(const [i,key] of ['today','week','approval'].entries()){
  assert.equal(events.filter(e=>c.dashboardEventFilter(e,key,today,weekEnd)).length,counts[i]);
 }
 assert.equal(counts[0],1);
 assert.equal(counts[1],2);
 assert.equal(counts[2],2);
 assert.equal(events.filter(e=>c.dashboardEventFilter(e,'Cancelado',today,weekEnd)).length,1);
});
test('dashboard shortcuts reset previous filters without modifying data',()=>{
 const {S,location,openDashboardKpi}=setup();
 openDashboardKpi('approval');
 assert.equal(location.hash,'eventos');
 assert.equal(S.eventState,'approval');
 assert.equal(S.eventQuery,'');
 assert.equal(S.eventTeam,'all');
 assert.equal(S.ev,null);
 openDashboardKpi('open');
 assert.equal(location.hash,'tarefas');
 assert.equal(S.onlyOpen,true);
 assert.equal(S.onlyOverdue,false);
 assert.equal(S.tw,'all');
 assert.equal(S.tg,'all');
 assert.equal(S.focusTask,null);
 openDashboardKpi('overdue');
 assert.equal(S.onlyOpen,false);
 assert.equal(S.onlyOverdue,true);
 openDashboardKpi('unknown');
 assert.equal(location.hash,'tarefas');
});
test('offline dashboard uses the same filter logic and controls',()=>{
 assert.equal(extract(offline),extract(source));
 for(const html of [source,offline]){
  assert.match(html,/data-dashboard-kpi=/);
  assert.match(html,/data-task-open aria-pressed=/);
  assert.match(html,/0\.\d+(?:\.\d+)? ·/);
 }
});
