import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const config=read('vite.config.js'),html=read('index.html');
const start=config.indexOf('        for (const name'),end=config.indexOf('        return html;',start);
const transformed=new Function('html',config.slice(start,end)+'\nreturn html;')(html);
const extract=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const nav=extract(transformed,'const NAV=','const DESC=');
const menu=extract(transformed,'const navGroups=','$(\'#nav\').innerHTML=renderNavMenu();');
const ctx=vm.createContext({esc:v=>String(v),ic:i=>'<svg></svg>'});
vm.runInContext(nav+menu,ctx);
test('menu mantém todas as rotas, sem duplicação',()=>{
 const keys=vm.runInContext('NAV.map(n=>n[0])',ctx);
 const markup=vm.runInContext('renderNavMenu()',ctx);
 const rendered=Array.from(markup.matchAll(/data-go="([^"]+)"/g),m=>m[1]);
 assert.deepEqual([...rendered].sort(),Array.from(keys).sort());
 assert.equal((markup.match(/<details class="nav-real-group">/g)||[]).length,3);
});
test('ações principais ficam fora de grupos recolhíveis',()=>{
 const markup=vm.runInContext('renderNavMenu()',ctx);
 const primary=markup.split('<details')[0];
 for(const key of ['dashboard','agenda','eventos','tarefas','reunioes','documentos','autoridades','dia'])assert.ok(primary.includes('data-go="'+key+'"'));
 assert.match(transformed,/if\(group\)group.open=true/);
 assert.match(transformed,/navAdmin.hidden=S.role!=='Administrador'/);
 assert.doesNotMatch(html,/renderNavMenu\(/);
});
