import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const c={};runInNewContext(source.slice(source.indexOf('const jkAreas='),source.indexOf('function jkRender(')),c);
function fixture(){const p={counts:{MS:0,MI:0,TH:0},active:{MS:[],MI:[],TH:[]},seats:{},presidency:{MS:'',MI:''},drafts:{},overrides:{},excluded:[],undo:[],redo:[]};c.jkResize(p,'MI',2);p.seats['MI-01']='official';return p;}
const people=[{id:'official',full_name:'João Silva',role_title:'Deputado',active:true}];
const list='Nome\tCargo\r\nJOAO SILVA\tDeputado\r\nAna Lima;Prefeita\nCarlos|Secretário\nAna Lima;Prefeita';
test('paste accepts Excel tabs and delimiters, ignores headers and duplicate pairs',()=>{
 const p=fixture(),preview=c.jkBatchPreview(p,people,list,'MI');assert.equal(preview.accepted.length,2);assert.equal(preview.duplicates.length,2);assert.equal(preview.seated,1);assert.equal(c.jkBatchParse('Nome;Cargo\nPessoa;Cargo, órgão').rows[0].role,'Cargo, órgão');
});
test('batch fills only free seats, leaves overflow waiting and undoes as one action',()=>{
 const p=fixture();let n=0;const id=()=> 'jk-draft-test-'+(++n);
 assert.ok(c.jkBatchApply(p,people,list,'MI',id).ok);assert.equal(p.seats['MI-01'],'official');assert.equal(p.seats['MI-02'],'jk-draft-test-1');assert.equal(Object.keys(p.drafts).length,2);assert.ok(c.jkValidateLayout(JSON.parse(c.jkSnapshot(p))));
 assert.ok(!c.jkBatchApply(p,people,'A','MI',id).ok);c.jkRestore(p,'undo','redo');assert.equal(Object.keys(p.drafts).length,0);assert.equal(p.seats['MI-02'],undefined);
});
test('portable module matches source',()=>assert.ok(offline.includes(source)));
