import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
function fixture(){
 const events=[
  {id:'e1',t:'Evento fictício de homologação',st:'Pendente'},
  {id:'e2',t:'Outro evento fictício',st:'Confirmado'}
 ];
 const callbacks={};
 const select={focused:false,focus(){this.focused=true;}};
 const view={innerHTML:'',scrollTop:40};
 const location={hash:'#piloto'};
 const bridge={S:{route:'piloto',role:'Servidor DCS',ev:null,tb:'geral',in:1},
  E:events,T:[],rr(){},toast(){}};
 const win={DCS_BRIDGE:bridge,DCS_BACKEND:{enabled:true},
  addEventListener(){},confirm:()=>true};
 const document={
  addEventListener(n,cb){callbacks[n]=cb;},
  querySelector(sel){if(sel==='#view')return view;if(sel==='#pilot-event')return select;return null;}
 };
 vm.runInNewContext(read('../src/pilot-guide.js'),{document,window:win,location,console});
 const target=(attr,value)=>({closest:selector=>selector==='['+attr+']'?{
  dataset:{pilotGo:value,pilotDone:value,pilotEvent:value}
 }:null,matches:selector=>selector==='['+attr+']',value});
 return {api:win.DCS_PILOT_GUIDE,view,select,location,bridge,callbacks,target,events};
}
test('na homologação, botão de evento sem escolha mantém o guia aberto e direciona foco ao seletor',()=>{
 const x=fixture(),before=JSON.stringify(x.events);
 x.api.paint();
 x.callbacks.click({target:x.target('data-pilot-go','gabinete')});
 assert.equal(x.location.hash,'#piloto');
 assert.equal(x.bridge.S.ev,null);
 assert.ok(x.select.focused,'o seletor recebe o foco');
 assert.match(x.view.innerHTML,/role="alert"/);
 assert.match(x.view.innerHTML,/Escolha um evento fictício autorizado/);
 assert.equal(JSON.stringify(x.events),before);
});
test('seleção expressa limpa o aviso e permite abrir a ficha do evento escolhido',()=>{
 const x=fixture();x.api.paint();
 x.callbacks.click({target:x.target('data-pilot-go','gabinete')});
 x.callbacks.change({target:x.target('data-pilot-event','e2')});
 assert.doesNotMatch(x.view.innerHTML,/pilot-picker-warning/);
 x.callbacks.click({target:x.target('data-pilot-go','gabinete')});
 assert.equal(x.location.hash,'eventos');
 assert.equal(x.bridge.S.ev,'e2');
 assert.equal(x.bridge.S.tb,'gabinete');
});
test('observação local digitada antes do primeiro render não é descartada',()=>{
 const x=fixture();
 x.callbacks.input({target:x.target('data-pilot-note','Dificuldade fictícia para o teste')});
 assert.match(x.api.buildReport(),/Dificuldade fictícia para o teste/);
 x.api.reset();
 assert.doesNotMatch(x.api.buildReport(),/Dificuldade fictícia para o teste/);
});
test('reset offline descarta dados persistidos apenas mediante confirmação explícita',()=>{
 const demo=read('../src/demo-auth.js');
 const portable=read('../offline/index.html');
 const reset=demo.slice(demo.indexOf('function reset(){'),demo.indexOf('function fillAccount(){'));
 assert.match(reset,/window\.confirm\(/);
 assert.ok(reset.indexOf('window.confirm(')<reset.indexOf("localStorage.removeItem('dcs-hub-preview-data-v1')"));
 assert.match(reset,/window\.DCS_OFFLINE_STORAGE\?\.clear\(\)/);
 assert.match(portable,/function wipe\(\)[\s\S]*?localStorage\.removeItem\(key\)/);
 assert.match(portable,/DCS_OFFLINE_STORAGE=Object\.freeze\(\{save,clear:wipe/);
 assert.match(portable,/window\.DCS_OFFLINE_STORAGE\?\.clear\(\)/);
});
test('modo offline mantém os módulos recém-publicados idênticos ao código compartilhado',()=>{
 const html=read('../offline/index.html');
 for(const p of ['src/demo-auth.js','src/pilot-guide.js']){
  const original=read('../'+p);
  assert.ok(html.includes('<script data-inline-source="'+p+'">\n'+original+'\n</script>'),p);
 }
 const css=read('../src/pilot-guide.css');
 assert.ok(html.includes('<style data-inline-source="src/pilot-guide.css">\n'+css+'\n</style>'));
});
