import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const extract=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b));
const ctx={};runInNewContext(extract('function jkSessionKey(','function jkSession()')+extract('function jkFindPerson(','const jkAreas='),ctx);
test('JK draft identity is session scoped, never falls back to demo in real mode',()=>{
 assert.equal(ctx.jkSessionKey(false,true,'a','demo'),null);
 assert.equal(ctx.jkSessionKey(true,true,'a','demo'),'real:a');
 assert.equal(ctx.jkSessionKey(true,true,null,'demo'),null);
 assert.equal(ctx.jkSessionKey(true,false,null,'demo'),'demo:demo');
 assert.notEqual(ctx.jkSessionKey(true,true,'a',null),ctx.jkSessionKey(true,true,'b',null));
});
test('JK search ignores case and accents and searches names and positions',()=>{
 assert.ok(ctx.jkFindPerson({full_name:'João da Silva',role_title:'Deputado'},'JOAO'));
 assert.ok(ctx.jkFindPerson({role_title:'Cônsul'},'consul'));
 assert.ok(ctx.jkFindPerson({organization:'Assembleia'},'assembleia'));
 assert.ok(!ctx.jkFindPerson({role_title:'Cônsul'},'vereador'));
});
test('JK source matches portable and labels temporary draft',()=>{
 assert.ok(offline.includes(source));
 assert.match(source,/data-jk-search/);
 assert.match(source,/Rascunho da sessão/);
 assert.match(source,/allowed=jkCanEdit\(ev\)/);
 assert.match(source,/jkPlans.clear\(\);jkOwner=null/);
});
