import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/event-overview.js',import.meta.url),'utf8');
const stages=new Function(s.slice(s.indexOf('function preparationStages'),s.indexOf('function preparationTimeline'))+';return preparationStages')();
test('linha do tempo não confunde cadastro com confirmação e respeita cancelamento',()=>{const state={questions:[],done:0,people:[],checks:[],checksDone:0};const p=stages({st:'Pendente',d:new Date(),loc:'JK'},state);assert.equal(p.find(x=>x.label==='Confirmação').state,'pending');assert.equal(p.find(x=>x.label==='Materiais').state,'review');assert.ok(stages({st:'Cancelado'},state).every(x=>x.state==='cancelled'));});
