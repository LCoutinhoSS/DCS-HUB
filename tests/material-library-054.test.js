import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/event-materials.js',import.meta.url),'utf8');
test('miniaturas distinguem modelos e escapam texto',()=>{const render=new Function('esc','kinds',s.slice(s.indexOf('function materialThumbnail'),s.indexOf('function cards(ev)'))+';return materialThumbnail')(x=>String(x).replace(/</g,'&lt;'),{roteiro:'Roteiro'});assert.match(render('roteiro',[{text:'<Teste>'}]),/&lt;Teste>/);assert.match(render('prismas',[]),/prism-face/);assert.match(s,/rec&&s.key==='approved'&&!local/);});
