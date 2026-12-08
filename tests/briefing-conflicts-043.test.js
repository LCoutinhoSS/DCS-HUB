import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
const api=new Function(s.slice(s.indexOf('function questionVisible('),s.indexOf('const draftKey='))+';return {questionVisible,draftConflict}')();
test('pendências preservam perguntas com rascunhos mesmo após confirmação externa',()=>{assert.equal(api.questionVisible(true,'confirmed',true),true);assert.equal(api.questionVisible(true,'not_applicable',true),true);assert.equal(api.questionVisible(true,'confirmed',false),false);assert.equal(api.questionVisible(false,'confirmed',false),true);});
test('conflitos distinguem revisão original de revisão compartilhada',()=>{assert.equal(api.draftConflict({expected:'old'},{updated_at:'new'}),true);assert.equal(api.draftConflict({expected:'old'},{updated_at:'old'}),false);assert.equal(api.draftConflict({expected:''},{updated_at:'new'}),true);assert.equal(api.draftConflict(null,{updated_at:'new'}),false);});
