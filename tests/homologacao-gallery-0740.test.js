import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {layout,seats,makeSeats,emptyPlan,validatePlan,scopeIds,groupCounts,assign,setStatus,csv} from '../src/gallery-layout-real.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('264 assentos fixos e únicos, em dois blocos de 132',()=>{
 assert.equal(seats.length,264);assert.equal(new Set(seats.map(x=>x.id)).size,264);
 assert.equal(seats.filter(x=>x.block==='A').length,132);
 assert.equal(seats.filter(x=>x.block==='B').length,132);
 assert.equal(scopeIds(seats[0],'column').length,24);
 assert.equal(scopeIds(seats[0],'row').length,11);
 assert.equal(scopeIds(seats[0],'block').length,132);
 assert.equal(scopeIds(null,'all').length,264);
 assert.deepEqual(makeSeats({...layout,seatPitch:1}).map(x=>x.id),seats.map(x=>x.id));
});
test('grupos exclusivos, remoção, status e cinco cores independentes',()=>{
 let p=emptyPlan();p.groups=Array.from({length:5},(_,i)=>({id:'g-'+i,name:'Grupo '+i,color:'#'+String(i+1).repeat(6)}));
 for(let i=0;i<5;i++)p=assign(p,seats.slice(i*24,i*24+24).map(x=>x.id),'g-'+i);
 assert.deepEqual(Object.values(groupCounts(p)),[24,24,24,24,24]);
 p=assign(p,[seats[0].id],'g-4');assert.deepEqual(Object.values(groupCounts(p)),[23,24,24,24,25]);
 p=setStatus(p,[seats[0].id],'accessible');assert.equal(p.statuses[seats[0].id],'accessible');
 p=assign(p,[seats[0].id],null);assert.equal(p.assignments[seats[0].id],undefined);
 assert.equal(p.statuses[seats[0].id],'accessible');
 assert.deepEqual(validatePlan(JSON.parse(JSON.stringify(p))),p);
 assert.equal(csv(p).split('\r\n').length,265);
 assert.throws(()=>validatePlan({...p,assignments:{unknown:'g-0'}}));
});
test('rota real e exportação isoladas da demo',()=>{
 assert.match(read('vite.config.js'),/mapa-assentos/);
 assert.doesNotMatch(read('index.html'),/DCS_GALLERY_REAL/);
 const s=read('src/gallery-real.js');
 for(const key of ['pointerdown','pointermove','data-gallery-scope','localStorage','data-gallery-action="pdf"','data-gallery-action="json"'])assert.ok(s.includes(key));
});
