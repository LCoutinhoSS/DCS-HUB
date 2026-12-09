import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
const api=new Function(s.slice(s.indexOf('const jkPlans='),s.indexOf('function jkPlan('))+';return {jkResize,jkMove}')();
test('tribuna limitada a 17; troca e redução não duplicam assentos',()=>{const p={counts:{},active:{MS:[],MI:[],TH:[]},seats:{}};api.jkResize(p,'TH',99);assert.equal(p.active.TH.length,17);api.jkResize(p,'MI',2);api.jkMove(p,'a','MI-01');api.jkMove(p,'b','MI-02');api.jkMove(p,'a','MI-02');assert.equal(p.seats['MI-01'],'b');assert.equal(p.seats['MI-02'],'a');api.jkResize(p,'MI',1);assert.equal(p.seats['MI-02'],undefined);});
