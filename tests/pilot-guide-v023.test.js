import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const source=read('../src/event-overview.js');
function setup({status='Pendente',answers=[],people=[],tasks=[],checklist=[
 {x:'Conferir roteiro',applicable:true,d:false},{x:'Outra etapa',applicable:true,d:true}
 ],questions=[{key:'mesa',title:'Mesa'},{key:'hino',title:'Hino'}],role='Gestor'}={}){
 const clicks=[],events={},ev={id:'e1',t:'Sessão Solene teste',st:status,c:'cer',kind:'sessao_solene',
  d:new Date('2026-12-10T18:00:00Z'),loc:'Plenário fictício',requester_name:'Gabinete Exemplo',
  team:'Cerimonial',who:['Equipe'],chk:checklist};
 const B={S:{in:1,route:'eventos',tb:'geral',ev:'e1',role},E:[ev],T:tasks,openEv(id){clicks.push(['event',id]);},rr(){clicks.push(['render',this.S.tb]);},toast(){}};
 const doc={addEventListener:(kind,fn)=>{events[kind]=fn}};
 const win={DCS_BRIDGE:B,
  DCS_GABINETE:{getData:()=>({answers,participants:people}),questions:()=>questions},
  DCS_MEETINGS:{eventMeetings:()=>[]},
  DCS_CHECKLISTS:{find:()=>['sessao_solene','Sessão Solene','cer']},
  DCS_TASKS:{isOverdue:()=>false}};
 vm.runInNewContext(source,{window:win,document:doc,Promise,console,navigator:{}});
 return {html:win.DCS_EVENT_OVERVIEW.render(ev),ev,B,events,clicks};
}
test('orientação separa o que aguarda terceiros, a equipe e a gestão',()=>{
 const x=setup({
 answers:[{question_key:'hino',status:'confirmed',answer:'Confirmado'}],
 people:[{id:'p1',full_name:'Convidado exemplo',invitation_status:'invited',active:true}],
 tasks:[{id:'t1',eid:'e1',t:'Preparar roteiro',s:'Pendente',done:false,w:'Equipe'}]
 });
 assert.match(x.html,/O que fazer agora\?/);
 for(const key of ['externas','internas','gestao'])assert.match(x.html,new RegExp('data-pilot-group="'+key+'"'));
 assert.match(x.html,/1 resposta\(s\) do gabinete · 1 presença\(s\) a confirmar/);
 assert.match(x.html,/1 tarefa\(s\) pendente\(s\) · 1 etapa\(s\) abertas/);
 assert.match(x.html,/Evento aguardando confirmação da gestão/);
 assert.match(x.html,/data-sum-tab="gabinete"/);
 assert.match(x.html,/data-sum-tab="tar"/);
 assert.match(x.html,/data-sum-event="e1"/);
});
test('sem pendências na base não significa que o local foi reservado',()=>{
 const x=setup({
 status:'Confirmado',
 answers:[{question_key:'mesa',status:'confirmed',answer:'Nomes confirmados'},
  {question_key:'hino',status:'not_applicable',answer:''}],
 people:[{full_name:'Pessoa A',participation:'convidado',invitation_status:'confirmed',active:true}],
 checklist:[{x:'Feito',applicable:true,d:true}]
 });
 assert.match(x.html,/Conferir as condições reais do evento antes da execução/);
 assert.match(x.html,/sem pendências identificadas não equivale a evento pronto, reserva do espaço ou confirmação externa/i);
 assert.equal((x.html.match(/data-pilot-group=/g)||[]).length,3);
 assert.match(x.html,/Sem itens identificados/);
});
test('evento encerrado e perfil Leitor exibem orientações consultivas, sem liberar controles de edição',()=>{
 const x=setup({status:'Concluído',role:'Leitor'});
 assert.match(x.html,/Evento encerrado: consultar histórico/);
 assert.match(x.html,/somente para consulta/);
 assert.doesNotMatch(x.html,/data-gab-form|data-person-add|data-flow-save/);
});
test('atalhos preservam o contexto do evento e abrem a área correta',()=>{
 const x=setup();
 const target=which=>({closest:s=>s===which?{
  dataset:which==='[data-sum-event]'?{sumEvent:'e1'}:{sumTab:'gabinete'}
 }:null});
 x.events.click({target:target('[data-sum-tab]')});
 assert.equal(x.B.S.ev,'e1');
 assert.equal(x.B.S.tb,'gabinete');
 assert.deepEqual(x.clicks.map(z=>z[0]),['render']);
 x.events.click({target:target('[data-sum-event]')});
 assert.equal(x.clicks[1][0],'event');
 assert.equal(x.clicks[1][1],'e1');
});
test('o index offline embute CSS e JS iguais aos módulos publicados',()=>{
 const html=read('../offline/index.html');
 for(const [path,tag] of [['src/event-overview.js','script'],['src/event-overview.css','style']]){
  const escaped=path.replace(/\./g,'\\.');
  const pattern=new RegExp('<'+tag+' data-inline-source="'+escaped+'">\\n([\\s\\S]*?)\\n<\\/'+tag+'>','g');
  const blocks=[...html.matchAll(pattern)];
  assert.equal(blocks.length,1,path);
  const original=read('../'+path).replace(new RegExp('</'+tag,'gi'),'<\\/'+tag);
  assert.equal(blocks[0][1],original,path);
 }
 for(const p of ['../index.html','../demo.html']){
  assert.match(read(p),/src\/event-overview\.js/);
  assert.match(read(p),/src\/event-overview\.css/);
 }
});
