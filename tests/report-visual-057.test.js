import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const calc=new Function(s.slice(s.indexOf('function reportMetrics'),s.indexOf('function reportVisual'))+';return reportMetrics')();
test('indicadores respeitam conjunto filtrado e estados distintos',()=>{const r=calc([['','','','DCS','Pendente',1,2],['','','','Cerimonial','Concluído',3,3],['','','','DCS','Cancelado',0,0]]);assert.equal(r.total,3);assert.equal(r.pending,1);assert.equal(r.closed,1);assert.equal(r.done,4);assert.equal(r.applicable,5);assert.deepEqual(r.teams[0],['DCS',2]);assert.equal(calc([]).applicable,0);});
