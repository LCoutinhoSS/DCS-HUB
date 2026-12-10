import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('rota usa seleção múltipla para atualizar menu em ambas as versões',()=>{for(const path of ['../index.html','../offline/index.html']){const s=readFileSync(new URL(path,import.meta.url),'utf8'),r=s.slice(s.indexOf('function route()'),s.indexOf('function drIn('));assert.ok(r.includes("$$('.nv[data-go]').forEach"));assert.ok(r.includes('mobileDock(r)'));}});
