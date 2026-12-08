import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const extract=s=>s.slice(s.indexOf('function dailyDateKey('),s.indexOf('function dailyPage('));
const online=extract(source('index.html')),offline=extract(source('offline/index.html'));
const f=new Function(online+'return {dailyDates,dailyIncludes,dailyEventTime}')();
test('horário de Brasília e paridade portátil',()=>{assert.equal(online,offline);assert.deepEqual(f.dailyDates(new Date('2026-12-08T01:00:00Z')),['2026-12-07','2026-12-08']);assert.deepEqual(f.dailyDates(new Date('2026-12-31T23:00:00Z')),['2026-12-31','2027-01-01']);assert.equal(f.dailyIncludes({d:'2026-12-08T01:00:00Z'},'2026-12-07'),true);assert.equal(f.dailyIncludes({d:'2026-12-08T01:00:00Z'},'2026-12-08'),false);assert.equal(f.dailyIncludes({d:'2026-12-07T22:00:00Z',de:'2026-12-08T04:00:00Z'},'2026-12-08'),true);assert.equal(f.dailyIncludes({d:null},'2026-12-07'),false);assert.match(f.dailyEventTime({d:'2026-12-08T01:00:00Z'}),/22:00/);});
