import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const extract=s=>s.slice(s.indexOf('function personalTasks('),s.indexOf('function feed()'));
test('personal tasks: scope, closed records and urgency',()=>{
 const ctx={S:{tw:'all',tg:'DCS',focusTask:'old',onlyOverdue:true},location:{}};
 runInNewContext(extract(source),ctx);
 const rows=[{id:1,m:true,s:'Pendente',acceptedAt:'yes'},{id:2,m:true,s:'Pendente',late:true},{id:3,m:false,s:'Pendente',late:true},{id:4,m:true,s:'Concluído',late:true},{id:5,m:true,s:'Pendente',soon:true},{id:6,m:true,s:'Pendente'}];
 assert.equal(ctx.personalTasks(rows,t=>t.m,t=>t.s,t=>t.late,t=>t.soon).map(t=>t.id).join(','),'2,5,6,1');
 assert.equal(rows[0].id,1);
 ctx.openPersonalTasks('open');assert.equal(ctx.S.tw,'my');assert.equal(ctx.S.tg,'all');assert.equal(ctx.S.focusTask,null);assert.equal(ctx.S.onlyOpen,true);assert.equal(ctx.S.onlyOverdue,false);assert.equal(ctx.location.hash,'tarefas');
 ctx.openPersonalTasks('overdue');assert.equal(ctx.S.onlyOverdue,true);assert.equal(ctx.S.onlyOpen,false);
});
test('portable copy and separate actions',()=>{
 assert.equal(extract(source),extract(offline));
 for(const html of [source,offline]){
 assert.match(html,/id="personal-stats"/);
 assert.match(html,/class="personal-task-link" data-notif-task=/);
 assert.match(html,/class="personal-task-check" role="checkbox"/);
 }
});
