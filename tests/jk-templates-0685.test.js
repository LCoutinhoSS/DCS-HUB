import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const c={};runInNewContext(source.slice(source.indexOf('const jkAreas='),source.indexOf('function jkRender(')),c);
function fixture(){
 const p={counts:{MS:0,MI:0,TH:0},active:{MS:[],MI:[],TH:[]},seats:{},presidency:{MS:'',MI:''},drafts:{'jk-draft-a':{id:'jk-draft-a',full_name:'Pessoa A',role_title:'Cargo'}},overrides:{},excluded:['excluded'],undo:[],redo:[]};
 c.jkResize(p,'MI',9);p.seats={'MI-01':'one','MI-09':'jk-draft-a'};p.presidency.MI='MI-09';return p;
}
test('template keeps compatible seats and releases overflow without deleting a person',()=>{
 const p=fixture();assert.equal(c.jkTemplatePreview(p,{counts:{MS:0,MI:5,TH:0}}).released.length,1);
 assert.ok(c.jkApplyTemplate(p,'compacta'));assert.equal(p.seats['MI-01'],'one');assert.equal(p.seats['MI-09'],undefined);
 assert.ok(p.drafts['jk-draft-a']);assert.ok(p.excluded.includes('excluded'));assert.equal(p.presidency.MI,'');
 assert.ok(c.jkValidateLayout(JSON.parse(c.jkSnapshot(p))));assert.ok(!c.jkApplyTemplate(p,'compacta'));
 c.jkRestore(p,'undo','redo');assert.equal(p.seats['MI-09'],'jk-draft-a');assert.equal(p.presidency.MI,'MI-09');
});
test('complete model includes 17 tribute seats without moving existing seats',()=>{
 const p=fixture();assert.ok(c.jkApplyTemplate(p,'completa'));assert.equal(p.active.TH.length,17);assert.equal(p.seats['MI-09'],'jk-draft-a');assert.ok(offline.includes(source));
});
