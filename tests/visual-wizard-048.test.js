import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const flow=readFileSync(new URL('../src/eventflow.js',import.meta.url),'utf8');
test('wizard possui resumo, progresso e atualização por alteração sem substituir validação',()=>{for(const x of ['flow-live-summary','flow-stage-meter','function flowSummary','flowSummary();','if(!validate(0))','if(!validate(1))'])assert.ok(flow.includes(x),x);});
