import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/task-collaboration-real.js');
const ctx=vm.createContext({window:{DCS_BACKEND:{enabled:true,currentUserId:()=> 'me'}},document:{addEventListener(){}},Intl,Date});
vm.runInContext(source,ctx);
const api=ctx.window.DCS_TASKS;
test('atrasadas e prazos não incluem concluídas ou canceladas',()=>{
 assert.equal(api.isOverdue({dueAt:'2000-01-01',s:'Pendente'}),true);
 assert.equal(api.isOverdue({dueAt:'2000-01-01',done:true,s:'Pendente'}),false);
 assert.equal(api.isOverdue({dueAt:'2000-01-01',s:'Cancelado'}),false);
});
test('ordenação prioriza atraso e prioridade, sem modificar lista original',()=>{
 const rows=[{id:'a',t:'A',pri:'Baixa',s:'Pendente',dueAt:'2099-01-01',acceptedAt:'x'},{id:'b',t:'B',pri:'Alta',s:'Pendente',dueAt:'2000-01-01'},{id:'c',t:'C',pri:'Baixa',s:'Pendente',dueAt:'2000-01-01'}];
 assert.deepEqual(Array.from(api.sortTasks(rows),t=>t.id),['b','c','a']);
 assert.deepEqual(rows.map(t=>t.id),['a','b','c']);
 assert.equal(api.taskExtraMatch(rows[1],{taskPriority:'Alta'}),true);
 assert.equal(api.taskExtraMatch(rows[0],{taskPriority:'Alta'}),false);
 assert.equal(api.taskExtraMatch(rows[1],{taskSoon:true}),false);
});
test('homologação usa filtros adicionais e atalhos de notificação limpam filtros',()=>{
 const config=read('vite.config.js');
 assert.match(config,/taskExtraMatch/);
 assert.match(config,/taskSoon=false;S.taskPriority='all';S.focusTask/);
 assert.match(config,/task-collaboration/);
 assert.doesNotMatch(read('src/task-collaboration.js'),/function taskQuick/);
 assert.doesNotMatch(read('index.html'),/taskExtraMatch/);
});
