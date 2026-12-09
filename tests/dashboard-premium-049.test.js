import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const fn=s.slice(s.indexOf('function dashboardMetrics('),s.indexOf('function kpis()'));
const calc=new Function('dailyDateKey','dailyIncludes',fn+';return dashboardMetrics')(x=>x,(e,k)=>e.d<=k&&(e.de||e.d)>=k);
test('indicadores contam somente eventos ativos e tarefas abertas, incluindo pendentes de aprovação',()=>{assert.deepEqual(calc([{d:'2026-12-09',st:'Pendente'},{d:'2026-12-10',st:'Confirmado'},{d:'2026-12-09',st:'Cancelado'}],[{s:'Pendente',late:true},{s:'Concluído',late:true}],'2026-12-09','2026-12-15',t=>t.late,t=>t.s),[1,2,1,1,1]);});
