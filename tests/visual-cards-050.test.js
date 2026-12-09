import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/eventflow.js',import.meta.url),'utf8');
test('cartões usam catálogo, seleção e preservação de rascunhos por tipo',()=>{const render=new Function('esc',s.slice(s.indexOf('function kindIcon'),s.indexOf('function venueCards'))+';return kindCards')(x=>String(x).replace(/</g,'&lt;'));const html=render([['reuniao','Reunião'],['outro','<Teste>']],'reuniao');assert.match(html,/data-flow-kind-card="reuniao" aria-pressed="true"/);assert.match(html,/&lt;Teste>/);assert.match(s,/kindDrafts.set\(lastKind,captureKindDraft\(form\)\)/);assert.match(s,/restoreKindDraft\(form,draft\)/);});
