import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/avatar-profile.js',import.meta.url),'utf8');
const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const offline=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
const ctx={};runInNewContext(source.slice(source.indexOf('function profileKey('),source.indexOf('const key=')),ctx);
const a='12345678-1234-1234-1234-123456789abc',b='12345678-1234-1234-1234-123456789abd';
test('avatar identity is scoped to authenticated user and does not fall back to demo',()=>{
 assert.equal(ctx.profileKey(false,true,true,a,'demo@example.invalid'),null);
 assert.equal(ctx.profileKey(true,true,true,a,'demo@example.invalid'),'real:'+a);
 assert.notEqual(ctx.profileKey(true,true,true,a,null),ctx.profileKey(true,true,true,b,null));
 assert.equal(ctx.profileKey(true,true,true,null,'demo@example.invalid'),null);
 assert.equal(ctx.profileKey(true,false,true,null,'demo@example.invalid'),null);
 assert.equal(ctx.profileKey(true,false,false,null,'demo@example.invalid'),'demo@example.invalid');
 assert.equal(ctx.profileKey(true,true,true,'invalid',null),null);
});
test('avatar source is synchronized with offline and mobile overrides hiding the profile',()=>{
 const marker='<script data-inline-source="src/avatar-profile.js">';
 const start=offline.indexOf(marker)+marker.length;
 assert.equal(offline.slice(start,offline.indexOf('</script>',start)).trim(),source.trim());
 for(const html of [index,offline]){
 assert.match(html,/\.top \.me #av\[data-avatar-edit\]\{display:grid;width:44px/);
 assert.match(html,/0\.\d+(?:\.\d+)? ·/);
 }
});
