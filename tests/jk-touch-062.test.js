import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/event-briefing.js',import.meta.url),'utf8');
test('JK oferece seleção por toque e conserva checagem de edição',()=>{assert.match(s,/data-jk-pick/);assert.match(s,/if\(!ctx\?\.p\)return/);assert.match(s,/jkMove\(p,id,k\)/);assert.match(s,/active\.map\(k=>p\.seats\[k\]\)/);});
