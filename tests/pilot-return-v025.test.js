import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');

function setup({role='Servidor Cerimonial',connected=false}={}){
 const handlers={},windowHandlers={},events=[
  {id:'a',t:'Sessão Solene demonstrativa',st:'Confirmado',chk:[]},
  {id:'b',t:'Evento pendente',st:'Pendente',chk:[]}
 ];
 const view={innerHTML:'',scrollTop:18};
 const trail={innerHTML:'',hidden:true};
 const bridge={S:{route:'piloto',role,ev:null,tb:'geral',in:1},E:events,T:[],rr(){},toast(){}};
 const win={DCS_BRIDGE:bridge,DCS_BACKEND:{enabled:connected},addEventListener(n,fn){windowHandlers[n]=fn;},confirm(){return true;}};
 const doc={addEventListener(n,fn){handlers[n]=fn;},querySelector(s){return s==='#pilot-trail'?trail:s==='#view'?view:null;}};
 const location={hash:'#piloto'};
 vm.runInNewContext(read('../src/pilot-guide.js'),{window:win,document:doc,location,console});
 const target=(attr,id)=>({closest(s){return s==='['+attr+']'?{dataset:{pilotGo:id,pilotDone:id}}:null;}});
 const navigate=()=>{bridge.S.route=location.hash.slice(1);windowHandlers.hashchange?.();};
 return {guide:win.DCS_PILOT_GUIDE,trail,view,bridge,events,location,handlers,windowHandlers,target,navigate};
}
test('ao abrir a área pelo roteiro, faixa de retorno aparece sem marcar a tarefa',()=>{
 const x=setup(),before=JSON.stringify(x.events);
 x.guide.render();
 x.handlers.click({target:x.target('data-pilot-go','pendencias')});
 assert.equal(x.location.hash,'eventos');
 assert.equal(x.bridge.S.ev,'a');
 assert.equal(x.bridge.S.tb,'pendencias');
 x.navigate();
 assert.equal(x.trail.hidden,false);
 assert.match(x.trail.innerHTML,/Teste em andamento: Localizar pendências do evento/);
 assert.match(x.trail.innerHTML,/data-pilot-return/);
 assert.match(x.trail.innerHTML,/data-pilot-complete/);
 assert.match(x.guide.buildReport(),/Passos marcados: 0\/6/);
 assert.equal(JSON.stringify(x.events),before);
});
test('marcar como testado e voltar exige clique explícito e não modifica eventos',()=>{
 const x=setup(),before=JSON.stringify(x.events);
 x.guide.render();
 x.handlers.click({target:x.target('data-pilot-go','gabinete')});
 x.navigate();
 x.handlers.click({target:x.target('data-pilot-complete')});
 assert.equal(x.location.hash,'piloto');
 x.navigate();
 assert.equal(x.trail.hidden,true);
 assert.match(x.guide.buildReport(),/\[TESTADO\] Conferir a Ficha do Gabinete/);
 assert.match(x.guide.buildReport(),/Passos marcados: 1\/6/);
 assert.equal(JSON.stringify(x.events),before);
});
test('voltar sem concluir não acrescenta marcação',()=>{
 const x=setup();
 x.guide.render();
 x.handlers.click({target:x.target('data-pilot-go','agenda')});
 x.navigate();
 x.handlers.click({target:x.target('data-pilot-return')});
 x.navigate();
 assert.equal(x.trail.hidden,true);
 assert.match(x.guide.buildReport(),/Passos marcados: 0\/6/);
});
test('o guia e a faixa desaparecem ao trocar de perfil ou encerrar a sessão',()=>{
 const x=setup();
 x.guide.render();
 x.handlers.click({target:x.target('data-pilot-go','evento')});
 x.navigate();
 assert.equal(x.trail.hidden,false);
 x.bridge.S.role='Leitor';
 x.guide.render(); // o próprio fluxo de autenticação e o guia limpam estado anterior
 x.guide.syncTrail();
 assert.equal(x.trail.hidden,true);
 x.guide.reset();
 assert.match(x.guide.buildReport(),/Passos marcados: 0\/5/);
});
test('arquivos HTML mantêm a faixa no mesmo ponto e versão offline sincronizada',()=>{
 const js=read('../src/pilot-guide.js'),css=read('../src/pilot-guide.css');
 for(const file of ['../index.html','../demo.html','../offline/index.html']){
  const html=read(file);
  assert.equal((html.match(/id="pilot-trail"/g)||[]).length,1);
  assert.match(html,/<div id="pilot-trail" class="pilot-trail" role="status" aria-live="polite" hidden><\/div>/);
  assert.match(html,/id="pilot-trail"[^]*?id="view"/);
 }
 const portable=read('../offline/index.html');
 assert.ok(portable.includes('<script data-inline-source="src/pilot-guide.js">\n'+js+'\n</script>'));
 assert.ok(portable.includes('<style data-inline-source="src/pilot-guide.css">\n'+css+'\n</style>'));
 assert.doesNotMatch(js,/\.rpc\(|\.insert\(|\.upsert\(|\.update\(|localStorage\.setItem|sessionStorage\.setItem/);
});
