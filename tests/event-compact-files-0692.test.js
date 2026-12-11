import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=x=>readFileSync(new URL(x,import.meta.url),'utf8');
const k=read('../src/knowledge.js'),s=read('../src/event-briefing.js'),main=read('../index.html'),offline=read('../offline/index.html'),sql=read('../supabase/migrations/20261211213730_dcs_event_files_private.sql');
const f=new Function(k.slice(k.indexOf('const EVENT_FILE_TYPES='),k.indexOf('const fileCache='))+k.slice(k.indexOf('function eventFileName('),k.indexOf('function eventFileSession('))+k.slice(k.indexOf('function eventFileRights('),k.indexOf('function fileRights('))+'return {eventFileName,eventFileRights}')();
test('file ownership and delegated permission do not grant write to readers or closed events',()=>{
 const ev={createdBy:'a',st:'Confirmado'};
 assert.ok(f.eventFileRights(ev,[],'Servidor DCS','a',true).manage);
 assert.equal(f.eventFileRights(ev,[],'Administrador','b',true).write,false);
 assert.equal(f.eventFileRights(ev,[{user_id:'b'}],'Servidor DCS','b',true).write,true);
 assert.equal(f.eventFileRights(ev,[{user_id:'b'}],'Servidor DCS','b',true).manage,false);
 assert.equal(f.eventFileRights(ev,[{user_id:'b'}],'Leitor','b',true).write,false);
 assert.equal(f.eventFileRights({...ev,st:'Concluído'},[],'Servidor DCS','a',true).write,false);
 assert.equal(f.eventFileName('Roteiro São Paulo.DOCX'),'Roteiro Sao Paulo.docx');
 assert.throws(()=>f.eventFileName('teste.exe'));
});
test('event questions adapt to JK and count only relevant answers',()=>{
 const q=new Function(s.slice(s.indexOf('const Q='),s.indexOf('const statusLabel='))+s.slice(s.indexOf('function questions(kind)'),s.indexOf('function compactBriefing('))+s.slice(s.indexOf('const venueVisuals='),s.indexOf('function jkHasTribune('))+'return {questionsForEvent,briefingProgress}')();
 const jk=q.questionsForEvent({kind:'sessao_solene',loc:'Plenário JK'}),other=q.questionsForEvent({kind:'sessao_solene',loc:'Auditório Franco Montoro'});
 assert.equal(jk.length,25);assert.equal(other.length,23);
 assert.equal(other.some(x=>x.key==='tribuna_honra'||x.key==='disposicao_mesa'),false);
 assert.equal(q.briefingProgress(other,[{question_key:'hino',status:'confirmed'},{question_key:'buffet',status:'not_applicable'},{question_key:'tribuna_honra',status:'confirmed'}]).resolved,2);
});
test('private storage policies and compact event editor exist with portable parity',()=>{
 assert.match(sql,/dcs-event-files','dcs-event-files',false,20971520/);
 assert.match(sql,/alter table public.event_file_editors enable row level security/);
 assert.match(sql,/e.created_by=\(select auth.uid\(\)\)/);
 assert.match(sql,/dcs_event_files_update/);
 assert.match(main,/compactBriefing\(e\)/);assert.ok(offline.includes(k));assert.ok(offline.includes(s));
});
