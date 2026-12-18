import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/meetings-real.js');
const ctx=vm.createContext({window:{DCS_TASKS:{isOverdue:t=>!!t.late}},document:{addEventListener(){}}});
vm.runInContext(source,ctx);
const api=ctx.window.DCS_MEETINGS;
test('indicadores não incluem tarefas de outras reuniões ou canceladas',()=>{
 const items=[{id:'a',status:'agendada'},{id:'b',status:'realizada'},{id:'c',status:'cancelada'}];
 const tasks=[{meeting_id:'a',s:'Pendente',late:true},{meeting_id:'b',s:'Pendente'},{meeting_id:'a',s:'Concluído'},{meeting_id:'a',s:'Cancelado'},{meeting_id:'c',s:'Pendente'},{meeting_id:'other',s:'Pendente'}];
 assert.deepEqual({...api.meetingSummary(items,tasks)},{scheduled:1,held:1,open:2,late:1});
});
test('reunião com campo id usa atributo HTML e encaminhamento depende de salvamento',()=>{
 assert.match(source,/getAttribute\?\.\('id'\)!=='meeting-form'/);
 assert.match(source,/data-meeting-save-task/);
 assert.match(source,/if\(createTask&&savedId&&data.status!=='cancelada'/);
 assert.match(source,/B\(\).openNt\(eventId,savedId\)/);
 assert.match(source,/data-meeting-decisions/);
 assert.match(source,/dataset.saving==='true'/);
 assert.doesNotMatch(read('src/meetings.js'),/meetingSummary/);
 assert.match(read('vite.config.js'),/view-stability','meetings'/);
});
