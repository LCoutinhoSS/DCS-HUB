import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');

function setup({role='Servidor DCS',connected=false,events=[
 {id:'e1',t:'Evento fictício A',st:'Confirmado'},
 {id:'e2',t:'Evento fictício B',st:'Pendente'}
]}={}){
 const callbacks={},calls=[],view={innerHTML:'',scrollTop:54};
 const bridge={
  S:{route:'piloto',role,ev:null,tb:'geral'},E:events,T:[],rr(){calls.push('render')},
  toast(msg){calls.push('toast:'+msg)}
 };
 const window={
  DCS_BRIDGE:bridge,DCS_BACKEND:{enabled:connected},
  confirm:()=>true
 };
 const doc={
  addEventListener(n,fn){callbacks[n]=fn;},
  querySelector(sel){return sel==='#view'?view:null;}
 };
 const location={hash:'#piloto'};
 vm.runInNewContext(read('../src/pilot-guide.js'),{window,document:doc,location,console});
 const guide=window.DCS_PILOT_GUIDE;
 const target=(name,value)=>({closest:sel=>sel==='['+name+']'?{dataset:{
  pilotDone:value,pilotGo:value,pilotEvent:value
 }}:null,matches:sel=>sel==='['+name+']',value});
 return {guide,window,bridge,view,callbacks,calls,location,target};
}

test('roteiro por perfil não concede ou troca permissões',()=>{
 const {guide}=setup();
 const dcs=guide.stepsForRole('Servidor DCS'),cer=guide.stepsForRole('Servidor Cerimonial'),
 manager=guide.stepsForRole('Gestor'),admin=guide.stepsForRole('Administrador'),reader=guide.stepsForRole('Leitor');
 assert.ok(dcs.some(s=>s.id==='materiais'));
 assert.ok(cer.some(s=>s.id==='participantes'));
 assert.ok(manager.some(s=>s.id==='aprovacao'));
 assert.ok(admin.some(s=>s.id==='acessos'));
 assert.ok(reader.some(s=>s.id==='restricao'));
 assert.ok(!reader.some(s=>s.id==='acessos'||s.id==='aprovacao'));
 assert.equal(reader.length,5);
});
test('avaliação é marcação manual sem editar dados do evento',()=>{
 const x=setup(),before=JSON.stringify(x.bridge.E);
 x.guide.paint();
 assert.match(x.view.innerHTML,/Guia do Piloto/);
 assert.match(x.view.innerHTML,/0 de 6/);
 x.callbacks.click({target:x.target('data-pilot-done','agenda')});
 assert.match(x.view.innerHTML,/1 de 6/);
 assert.match(x.guide.buildReport(),/\[TESTADO\] Conferir a agenda/);
 assert.equal(JSON.stringify(x.bridge.E),before);
 x.callbacks.click({target:x.target('data-pilot-done','agenda')});
 assert.match(x.guide.buildReport(),/\[NÃO TESTADO\] Conferir a agenda/);
});
test('observação fica na memória da sessão e integra texto exportável',()=>{
 const x=setup();
 x.callbacks.input({target:x.target('data-pilot-note','Dúvida fictícia: não achei a mesa.')});
 assert.match(x.guide.buildReport(),/Dúvida fictícia: não achei a mesa/);
 x.guide.reset();
 assert.doesNotMatch(x.guide.buildReport(),/Dúvida fictícia/);
});
test('atalho de evento em demonstração escolhe atividade ativa sem modificá-la',()=>{
 const x=setup(),snap=JSON.stringify(x.bridge.E);
 x.callbacks.click({target:x.target('data-pilot-go','pendencias')});
 assert.equal(x.bridge.S.ev,'e1');
 assert.equal(x.bridge.S.tb,'pendencias');
 assert.equal(x.location.hash,'eventos');
 assert.equal(JSON.stringify(x.bridge.E),snap);
});
test('homologação exige escolha explícita de evento autorizado',()=>{
 const x=setup({connected:true});
 assert.match(x.guide.render(),/Selecione manualmente um evento de homologação/);
 x.callbacks.click({target:x.target('data-pilot-go','gabinete')});
 assert.equal(x.location.hash,'#piloto','sem evento selecionado, manter o usuário no roteiro');
 assert.equal(x.bridge.S.ev,null);
 assert.match(x.view.innerHTML,/role="alert"/);
 assert.match(x.view.innerHTML,/Escolha um evento fictício autorizado/);
 // A escolha expressa do evento remove o alerta e libera a navegação.
 x.callbacks.change({target:x.target('data-pilot-event','e2')});
 assert.doesNotMatch(x.view.innerHTML,/role="alert"/);
 x.callbacks.click({target:x.target('data-pilot-go','gabinete')});
 assert.equal(x.bridge.S.ev,'e2');
 assert.equal(x.bridge.S.tb,'gabinete');
});
test('alteração do perfil limpa marcações e observações',()=>{
 const x=setup();
 x.callbacks.click({target:x.target('data-pilot-done','agenda')});
 x.callbacks.input({target:x.target('data-pilot-note','Rascunho pessoal')});
 x.bridge.S.role='Leitor';
 const html=x.guide.render();
 assert.match(html,/Seu perfil:<\/strong> Leitor/);
 assert.doesNotMatch(x.guide.buildReport(),/Rascunho pessoal/);
 assert.match(x.guide.buildReport(),/Passos marcados: 0\/5/);
});
test('páginas, offline e logout usam o mesmo guia sem gravar no banco',()=>{
 const js=read('../src/pilot-guide.js'),css=read('../src/pilot-guide.css'),offline=read('../offline/index.html');
 for(const p of ['../index.html','../demo.html']){
  const html=read(p);
  assert.match(html,/data-go="piloto"/);
  assert.match(html,/src\/pilot-guide\.css/);
  assert.match(html,/src\/pilot-guide\.js/);
  assert.match(html,/DCS_PILOT_GUIDE\.render\(\)/);
 }
 assert.ok(offline.includes('<script data-inline-source="src/pilot-guide.js">\n'+js+'\n</script>'));
 assert.ok(offline.includes('<style data-inline-source="src/pilot-guide.css">\n'+css+'\n</style>'));
 assert.doesNotMatch(js,/\.rpc\(|\.insert\(|\.upsert\(|\.update\(|sessionStorage\.setItem|localStorage\.setItem/);
 assert.match(read('../src/backend.js'),/DCS_PILOT_GUIDE\?\.reset\(\)/);
 assert.match(read('../src/demo-auth.js'),/DCS_PILOT_GUIDE\?\.reset\(\)/);
});
