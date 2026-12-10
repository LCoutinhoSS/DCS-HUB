import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const c={};runInNewContext(source.slice(source.indexOf('const jkAreas='),source.indexOf('function jkRender(')),c);
function fixture(){const p={counts:{MS:0,MI:0,TH:0},active:{MS:[],MI:[],TH:[]},seats:{},presidency:{MS:'',MI:''},drafts:{},overrides:{},undo:[],redo:[]};c.jkResize(p,'MI',3);p.seats['MI-01']='a';return p;}
test('quick entry creates a local person in the selected chair and swap preserves both occupants',()=>{
 const p=fixture(),people=[{id:'a',full_name:'Pessoa A',active:true}];
 assert.ok(c.jkQuickSave(p,people,'MI-02','','Pessoa B','Deputado','b'));
 assert.equal(p.seats['MI-02'],'b');assert.ok(c.jkMove(p,'b','MI-01'));assert.equal(p.seats['MI-02'],'a');
 assert.ok(!c.jkQuickSave(p,people,'MI-01','','Outra pessoa','','c'));
});
test('local name and role edits never mutate official data; undo restores draft',()=>{
 const p=fixture(),people=[{id:'a',full_name:'Pessoa A',role_title:'Cargo A',active:true}];
 assert.ok(c.jkQuickSave(p,people,'MI-01','a','Nome novo','Cargo novo','unused'));
 assert.equal(c.jkPeople(p,people)[0].full_name,'Nome novo');assert.equal(people[0].full_name,'Pessoa A');
 c.jkRestore(p,'undo','redo');assert.equal(c.jkPeople(p,people)[0].full_name,'Pessoa A');
});
test('drag accepts seats and unseated people; portable module is synchronized',()=>{
 assert.ok(source.includes("[data-jk-seat],[data-jk-pick]"));assert.ok(source.includes('jk-drop-target'));
 assert.ok(offline.includes(source));
});
