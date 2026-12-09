import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const slots=new Function(s.slice(s.indexOf('function agendaSlots'),s.indexOf('function agendaGrid'))+';return agendaSlots')();
test('agenda separa horários simultâneos e reaproveita colunas',()=>{const date=h=>new Date(2026,11,9,h);const r=slots([{d:date(9),de:date(11)},{d:date(10),de:date(12)},{d:date(12),de:date(13)}],date(0));assert.equal(r.lanes,2);assert.equal(r.items[2].lane,0);});
