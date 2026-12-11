import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const c={};runInNewContext(source.slice(source.indexOf('const jkAreas='),source.indexOf('function jkRender(')),c);
test('saved layouts reject duplicate occupants and invalid chair codes',()=>{
 const p={counts:{MS:0,MI:0,TH:0},active:{MS:[],MI:[],TH:[]},seats:{},presidency:{MS:'',MI:''},drafts:{},overrides:{},undo:[],redo:[]};
 c.jkResize(p,'MI',2);const x=JSON.parse(c.jkSnapshot(p));
 assert.ok(c.jkValidateLayout(x));
 assert.ok(!c.jkValidateLayout({...x,seats:{'MI-01':'a','MI-02':'a'}}));
 assert.ok(!c.jkValidateLayout({...x,active:{...x.active,MI:['MI-31']}}));
 c.jkApplyLayout(p,x);assert.equal(p.counts.MI,2);
});
test('portable map contains the updated editor',()=>assert.ok(offline.includes(source)));
