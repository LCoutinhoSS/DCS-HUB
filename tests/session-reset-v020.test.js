import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');

test('sair da demonstração apaga rascunhos visuais e conteúdo renderizado',()=>{
 const src=read('../src/demo-auth.js');
 const logout=src.slice(src.indexOf('function logout(){'),src.indexOf('function reset(){'));
 assert.match(logout,/DCS_VIEW_STABILITY\?\.reset\(\)/);
 assert.match(logout,/querySelector\('#view'\)\?\.replaceChildren\(\)/);
 assert.match(logout,/sessionStorage\.removeItem\(store\)/);
});
test('encerrar sessão real limpa cache visual, event id e painel',()=>{
 const src=read('../src/backend.js');
 const logout=src.slice(src.indexOf('async logout(){'),src.indexOf('async reload(){'));
 assert.match(logout,/DCS_VIEW_STABILITY\?\.reset\(\)/);
 assert.match(logout,/bridge\(\)\.S\.ev=null/);
 assert.match(logout,/DCS_GABINETE\?\.reset\(\)/);
 const show=src.slice(src.indexOf('function showLogin(){'),src.indexOf('export const backend'));
 assert.match(show,/querySelector|replaceChildren\(\)/);
});
test('versão offline acompanha o adaptador de estabilidade e o salvamento do gabinete',()=>{
 const html=read('../offline/index.html');
 const match=[...html.matchAll(/<script data-inline-source="([^"]+)">([\s\S]*?)<\/script>/g)];
 const modules=new Map(match.map(x=>[x[1],x[2].trim()]));
 for(const path of ['src/view-stability.js','src/event-briefing.js','src/demo-auth.js']){
  const src=fs.readFileSync(new URL('../'+path,import.meta.url),'utf8').trim();
  const embedded=modules.get(path);
  assert.ok(embedded,path+' está incorporado no index offline');
  if(path==='src/demo-auth.js'){
   assert.match(embedded,/DCS_OFFLINE_STORAGE\?\.clear\(\)/);
   assert.equal(embedded,src,'modo online e offline devem usar a mesma rotina de limpeza, que só chama clear quando disponível');
  }else assert.equal(embedded,src);
  assert.doesNotThrow(()=>new vm.Script(embedded,{filename:path}));
 }
 assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+href=/i);
});
