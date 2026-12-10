import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/meetings.js',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const ctx={};runInNewContext(source.slice(source.indexOf('function meetingRows('),source.indexOf('const canEdit=')),ctx);
test('meeting search and filters respect visible events, accents and scheduled order',()=>{
 const items=[{id:1,event_id:'a',status:'agendada',title:'João',starts_at:'2026-12-15'},{id:2,event_id:'a',status:'agendada',title:'Pauta',starts_at:'2026-12-12'},{id:3,event_id:'a',status:'realizada',starts_at:'2026-12-09'},{id:4,event_id:'b',status:'agendada'}],events=[{id:'a',t:'Sessão Solene'}];
 assert.equal(ctx.meetingRows(items,events,'all','').map(m=>m.id).join(','),'2,1,3');
 assert.equal(ctx.meetingRows(items,events,'agendada','joao').length,1);
 assert.equal(ctx.meetingRows(items,events,'all','sessao').length,3);
});
test('cancelled tasks do not count as progress',()=>{
 const c=ctx.meetingTaskCounts([{s:'Cancelado'},{s:'Concluído'},{s:'Pendente'}]);assert.equal(c.total,2);assert.equal(c.done,1);
});
test('portable meeting module retains its storage adapter',()=>{
 assert.ok(offline.includes(source.replace('if(real())meetings=items||[];','if(real()||window.DCS_OFFLINE_STORAGE)meetings=items||[];')));
});
