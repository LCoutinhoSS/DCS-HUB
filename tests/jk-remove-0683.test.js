import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const c={};runInNewContext(source.slice(source.indexOf('const jkAreas='),source.indexOf('function jkRender(')),c);
function fixture(){const p={counts:{MS:0,MI:0,TH:0},active:{MS:[],MI:[],TH:[]},seats:{},presidency:{MS:'',MI:''},drafts:{},overrides:{},undo:[],redo:[]};c.jkResize(p,'MI',3);p.seats['MI-01']='a';return p;}
const people=[{id:'a',full_name:'Pessoa A',role_title:'Cargo A',active:true}];
test('unseat returns a draft to waiting; deletion removes it; undo restores it',()=>{
 const p=fixture();assert.ok(c.jkQuickSave(p,people,'MI-02','','Pessoa B','Cargo B','jk-draft-b'));
 assert.ok(c.jkUnseat(p,'MI-02'));assert.equal(c.jkPeople(p,people).length,2);
 assert.ok(c.jkRemovePerson(p,people,'jk-draft-b'));assert.equal(c.jkPeople(p,people).length,1);
 c.jkRestore(p,'undo','redo');assert.equal(c.jkPeople(p,people).length,2);
});
test('official participants are only excluded from the map and can be restored after loading',()=>{
 const p=fixture();assert.ok(c.jkRemovePerson(p,people,'a'));assert.equal(c.jkPeople(p,people).length,0);assert.equal(people[0].active,true);
 const saved=JSON.parse(c.jkSnapshot(p));assert.ok(c.jkValidateLayout(saved));c.jkApplyLayout(p,saved);assert.ok(c.jkRestorePerson(p,'a'));assert.equal(c.jkPeople(p,people).length,1);
 const legacy={...saved};delete legacy.excluded;assert.ok(c.jkValidateLayout(legacy));
});
test('occupied chairs cannot be deleted; free chairs can; portable source matches',()=>{
 const p=fixture();assert.ok(!c.jkRemoveSeat(p,'MI-01'));assert.ok(c.jkRemoveSeat(p,'MI-02'));assert.equal(p.counts.MI,2);assert.ok(offline.includes(source));
});
