import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('iniciais e alternância visual de tarefas',()=>{const f=new Function(s.slice(s.indexOf('function taskInitials'),s.indexOf('function kbPage'))+';return taskInitials')();assert.equal(f('Ana Lúcia'),'AL');assert.equal(f(''),'E');assert.match(s,/data-task-layout="list"/);assert.match(s,/data-as=/);assert.match(s,/data-mv=/);});
