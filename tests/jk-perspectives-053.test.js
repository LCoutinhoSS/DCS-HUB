import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
const api=new Function(s.slice(s.indexOf('const jkAreas='),s.indexOf('function jkPlan('))+s.slice(s.indexOf('function jkSeatOrder'),s.indexOf('function jkRender'))+';return {jkResize,jkMove,jkSeatOrder,jkSetPresident}')();
test('perspectiva preserva identificação física e presidência só em mesas ativas',()=>{const p={counts:{},active:{MS:[],MI:[],TH:[]},seats:{},presidency:{MS:'',MI:''},view:'mesa'};api.jkResize(p,'MS',3);api.jkResize(p,'TH',17);assert.deepEqual(api.jkSeatOrder(p,'MS'),['MS-03','MS-02','MS-01']);assert.equal(api.jkSetPresident(p,'MS-02'),true);assert.equal(api.jkSetPresident(p,'TH-01'),false);api.jkMove(p,'A','MS-02');api.jkMove(p,'A','TH-01');assert.equal(p.seats['MS-02'],undefined);assert.equal(p.seats['TH-01'],'A');});
