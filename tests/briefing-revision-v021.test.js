import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {assertBriefingRevision,REVISION_CONFLICT_CODE} from '../src/briefing-revision.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');

test('versão anterior idêntica permite envio da resposta',()=>{
 assert.doesNotThrow(()=>assertBriefingRevision('2026-12-01T14:10:02.123456+00:00',{updated_at:'2026-12-01T14:10:02.123456+00:00'}));
});
test('resposta ainda inexistente pode ser criada',()=>{
 assert.doesNotThrow(()=>assertBriefingRevision(null,null));
 assert.doesNotThrow(()=>assertBriefingRevision('',{updated_at:null}));
});
test('edição ou criação por outra sessão bloqueia envio preventivamente',()=>{
 for(const [expected,actual] of [
  ['2026-12-01T14:10:02.123456+00:00',{updated_at:'2026-12-01T14:10:03.123456+00:00'}],
  [null,{updated_at:'2026-12-01T14:10:03.123456+00:00'}],
  ['2026-12-01T14:10:03.123456+00:00',null]
 ]){
  assert.throws(()=>assertBriefingRevision(expected,actual),err=>err.code===REVISION_CONFLICT_CODE&&/Copie seu rascunho/.test(err.message));
 }
});
test('backend usa CAS atômico (0.22); formulário preserva aviso e revisão esperada',()=>{
 const backend=read('../src/backend.js'),briefing=read('../src/event-briefing.js');
 const method=backend.slice(backend.indexOf('async saveEventBriefingAnswer('),backend.indexOf('async createEventParticipant('));
 assert.match(method,/rpc\('dcs_save_event_briefing_atomic'/);
 assert.match(method,/p_expected_updated_at:expectedUpdatedAt\|\|null/);
 assert.match(method,/mapBriefingRpcError\(result.error\)/);
 assert.doesNotMatch(method,/rpc\('dcs_save_event_briefing'/);
 assert.match(briefing,/name="expected_updated_at"/);
 assert.match(briefing,/DCS_BRIEFING_CONFLICT/);
 assert.match(briefing,/role','alert/);
 assert.match(briefing,/saveEventBriefingAnswer\(ev,key,answer,status,expectedUpdatedAt\)/);
});
test('testes reais de navegador existem como job separado do build',()=>{
 const config=read('../playwright.config.js');
 const workflow=read('../.github/workflows/e2e.yml');
 const spec=read('../e2e/lifecycle.spec.js');
 const pkg=JSON.parse(read('../package.json'));
 assert.equal(pkg.scripts['test:e2e'],'playwright test');
 assert.equal(pkg.devDependencies['@playwright/test'],'1.65.2');
 assert.match(config,/chromium/);
 assert.match(workflow,/playwright install --with-deps chromium/);
 assert.match(spec,/criação, confirmação, checklist e conclusão/);
});

test('listagem de eventos prioriza atividades em andamento, deixando concluídos ao final',()=>{
 for(const page of ['../index.html','../demo.html','../offline/index.html']){
  const html=read(page);
  assert.match(html,/a\.st==='Concluído'\?1:0/);
  assert.match(html,/b\.st==='Concluído'\?1:0/);
 }
});
