import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/view-stability-real.js');
const ctx=vm.createContext({window:{},document:{addEventListener(){},activeElement:null}});
vm.runInContext(source,ctx);
const api=ctx.window.DCS_VIEW_STABILITY;
function field(value,defaultValue,stateOwned=false){
 return {tagName:'INPUT',type:'text',name:'query',value,defaultValue,disabled:false,matches:()=>stateOwned,closest:()=>null,focus(){}};
}
function view(fields){
 return {scrollTop:0,scrollLeft:0,fields,querySelectorAll(q){return q==='input,textarea,select'?this.fields:[];}};
}
test('controle de filtro não restaura valor antigo após mudança de estado',()=>{
 const v=view([field('antigo','antigo',true)]);
 api.reset();api.render(v,'agenda',()=>{});
 v.fields[0].value='alterado';
 api.render(v,'agenda',()=>{v.fields=[field('novo','novo',true)];});
 assert.equal(v.fields[0].value,'novo');
});
test('rascunho não controlado permanece na mesma tela',()=>{
 const v=view([field('original','original')]);
 api.reset();api.render(v,'eventos',()=>{});
 v.fields[0].value='rascunho';
 api.render(v,'eventos',()=>{v.fields=[field('servidor','servidor')];});
 assert.equal(v.fields[0].value,'rascunho');
});
test('saída para outra rota não sobrescreve estado de rolagem da tela anterior',()=>{
 const v=view([]);
 api.reset();api.render(v,'agenda',()=>{});
 v.scrollTop=123;api.leave(v);
 v.scrollTop=999;
 api.render(v,'agenda',()=>{v.scrollTop=0;});
 assert.equal(v.scrollTop,123);
});
test('regras exclusivas da homologação e retorno à lista de eventos',()=>{
 const config=read('vite.config.js');
 assert.match(config,/view-stability/);
 assert.match(config,/S.ev=null;S.jkFocus=null;rr\(\)/);
 assert.doesNotMatch(read('src/view-stability.js'),/stateControls/);
});
