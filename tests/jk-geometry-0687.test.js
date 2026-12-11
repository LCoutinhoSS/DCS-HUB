import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const main=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const c={};runInNewContext(source.slice(source.indexOf('function jkZoom('),source.indexOf('function jkRender(')),c);
test('conceptual map keeps a continuous table and separate tribute area at every zoom',()=>{
 const p={active:{MS:[],MI:Array(9).fill('x'),TH:Array(17).fill('x')},zoom:100,view:'publico'};
 const g=c.jkSceneGeometry(p);
 assert.equal(g.seatWidth,128);
 assert.ok(g.mesaWidth>=9*(128+8));
 assert.ok(g.tribuneWidth>=3*(82+8));
 assert.ok(g.minWidth>g.mesaWidth+g.tribuneWidth);
 assert.ok(c.jkSceneGeometry({...p,zoom:180}).minWidth>g.minWidth);
 assert.ok(c.jkSceneGeometry({...p,zoom:60}).minWidth<g.minWidth);
 assert.equal(c.jkSceneGeometry({...p,view:'mesa'}).view,'mesa');
 assert.equal(c.jkSceneGeometry({...p,view:'unknown'}).view,'publico');
 assert.equal(p.seatWidth,undefined);
});
test('visual zones and accessible legend exist, portable uses same source',()=>{
 assert.match(source,/data-jk-area=/);
 assert.match(source,/ÁREA DO PÚBLICO/);
 assert.match(source,/Mapa conceitual · sem escala física/);
 assert.match(main,/jk-mesa-block \.jk-seats\{display:flex;flex-wrap:nowrap/);
 assert.ok(offline.includes(source));
});
