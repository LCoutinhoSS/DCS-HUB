import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const c={esc:s=>String(s??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')};
runInNewContext(source.slice(source.indexOf('const jkAreas='),source.indexOf('function jkRender(')),c);
function fixture(){
 const p={counts:{MS:0,MI:0,TH:0},active:{MS:[],MI:[],TH:[]},seats:{},presidency:{MS:'',MI:''},drafts:{},overrides:{},excluded:['excluded'],undo:[],redo:[],view:'mesa',revision:3};
 c.jkResize(p,'MI',2);c.jkResize(p,'TH',1);p.seats['MI-01']='a';p.presidency.MI='MI-01';
 return p;
}
const people=[{id:'a',full_name:'João <teste>',role_title:'Deputado',invitation_status:'confirmed',active:true},{id:'b',full_name:'Ana',role_title:'Prefeita',active:true},{id:'excluded',full_name:'Ocultada',active:true}];
test('print data respects active seats, orientation, presidency, and excluded people',()=>{
 const p=fixture(),before=c.jkSnapshot(p),d=c.jkPrintData({t:'Sessão <teste>',d:'2026-12-11T20:00:00Z'},p,people,true,new Date('2026-12-11T19:00:00Z'));
 assert.equal(d.active,3);assert.equal(d.occupied,1);assert.equal(d.free,2);assert.equal(d.waiting.length,1);assert.equal(d.waiting[0].name,'Ana');
 assert.equal(d.areas[1].seats[0].code,'MI-02');assert.equal(d.areas[1].seats[1].president,true);assert.equal(d.areas[2].seats.length,17);assert.match(d.start,/17:00/);
 assert.equal(c.jkSnapshot(p),before);
});
test('print preview escapes data, labels revision or draft, and offers three modes',()=>{
 const p=fixture(),h=c.jkPrintHtml(c.jkPrintData({t:'Sessão <teste>'},p,people,true));
 assert.match(h,/Revisão 3/);assert.doesNotMatch(h,/<teste>|Ocultada/);
 assert.match(h,/Somente mapa/);assert.match(h,/Somente relação/);assert.match(h,/A4 landscape/);
 assert.match(c.jkPrintHtml(c.jkPrintData({},p,people,false)),/Rascunho não salvo/);
 assert.ok(offline.includes(source));
});
