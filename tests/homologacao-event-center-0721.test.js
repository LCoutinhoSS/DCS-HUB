import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ctx=vm.createContext({window:{DCS_TASKS:{isOverdue:t=>!!t.late},DCS_GABINETE:{hasVenueVisualizer:e=>e.loc==='JK'}}});
vm.runInContext(read('src/event-center-real.js'),ctx);
const api=ctx.window.DCS_EVENT_CENTER_REAL;
const ev={id:'one',loc:'JK',st:'Confirmado',chk:[{d:true},{d:false},{d:false,applicable:false}]};
const tasks=[{id:'1',eid:'one',t:'Preparar sala',s:'Pendente',late:true},{id:'2',eid:'one',t:'Conferir roteiro',s:'Concluído',done:true},{id:'3',eid:'one',t:'Cancelar',s:'Cancelado'},{id:'4',eid:'two',t:'Outro evento',s:'Pendente'}];
test('indicadores consideram somente tarefas do evento e etapas aplicáveis',()=>{
 const counts=api.eventCounts(ev,tasks);
 assert.deepEqual({...counts},{checks:2,done:1,tasks:3,open:1,late:1});
});
test('central encaminha ao mapa correto e não cria modelos de documentos',()=>{
 const h=api.summaryActions(ev,tasks,()=> '');
 assert.match(h,/data-brief-open-map="one"/);
 assert.match(h,/data-tb="docs"/);
 assert.match(h,/1 de 2 concluídas/);
 assert.doesNotMatch(api.summaryActions({...ev,loc:'Outro'},tasks,()=> ''),/data-brief-open-map/);
 assert.doesNotMatch(h,/Gerar documento/);
});
test('lista apresenta apenas tarefas vinculadas e respeita perfil leitor',()=>{
 const h=api.taskPanel(ev,tasks,'Servidor');
 assert.match(h,/data-notif-task="1"/);
 assert.match(h,/data-nt="one"/);
 assert.doesNotMatch(h,/Outro evento/);
 assert.doesNotMatch(api.taskPanel(ev,tasks,'Leitor'),/data-nt=/);
 assert.doesNotMatch(api.taskPanel({...ev,st:'Concluído'},tasks,'Servidor'),/data-nt=/);
 assert.doesNotMatch(read('index.html'),/DCS_EVENT_CENTER_REAL/);
 assert.match(read('vite.config.js'),/event-center-real\.js/);
});
