import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
test('rascunho conserva a revisão original durante a navegação',()=>{const code=source.slice(source.indexOf('const answerDrafts='),source.indexOf('function reset()'));const run=new Function('FormData',code+';return {rememberAnswer,answerDrafts,draftKey}');const api=run(class {constructor(f){this.f=f}get(k){return this.f[k]}});const f={event_id:'e1',question_key:'mesa',answer:'A',status:'pending',expected_updated_at:'old',querySelector:()=>null};api.rememberAnswer(f);api.rememberAnswer({...f,answer:'B',expected_updated_at:'new'});assert.deepEqual(api.answerDrafts.get(api.draftKey('e1','mesa')),{answer:'B',status:'pending',expected:'old'});assert.equal(api.answerDrafts.get(api.draftKey('e2','mesa')),undefined);});
