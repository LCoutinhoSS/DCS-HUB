import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');

function setup(){
 const questions=[
  {key:'mesa',title:'Quais pessoas estarão na mesa?'},
  {key:'publico',title:'Qual o público estimado?'},
  {key:'hino',title:'Haverá execução do hino?'},
  {key:'buffet',title:'Haverá alimentação?'}
 ];
 const bridge={S:{route:'dashboard',ev:null,tb:'geral',role:'Gestor',in:1},E:[],T:[],rr(){},toast(){}};
 const win={
  DCS_BRIDGE:bridge,
  DCS_GABINETE:{questions:()=>questions,getData:()=>null,ensure:async()=>({answers:[],participants:[]})},
  DCS_MATERIALS:{status:(r)=>r.approved_version===r.version&&r.approved_at?{key:'approved',text:'Aprovado'}:{key:'draft',text:'Rascunho a revisar'},load:async()=>[]},
  DCS_TASKS:{isOverdue:t=>t.id==='overdue'}
 };
 const events={};
 const doc={addEventListener:(key,fn)=>events[key]=fn};
 vm.runInNewContext(read('../src/event-pendencias.js'),{window:win,document:doc,Date,queueMicrotask:fn=>fn()});
 const ev={id:'ev1',t:'Sessão Solene Exemplo',st:'Confirmado',kind:'sessao_solene',d:new Date('2026-12-10T19:00:00Z'),chk:[
  {x:'Conferir roteiro',d:false,applicable:true,assignee_label:'Equipe'},
  {x:'Confirmar som',d:true,applicable:true},
  {x:'Não se aplica',d:false,applicable:false}
 ]};
 return {api:win.DCS_PENDENCIAS,win,bridge,ev};
}
test('respostas do gabinete só deixam de ser pendentes com confirmação ou não aplicável',()=>{
 const {api,ev}=setup();
 const data={answers:[
  {question_key:'mesa',status:'to_confirm',answer:'Deputado ainda será definido'},
  {question_key:'publico',status:'confirmed',answer:'150'},
  {question_key:'buffet',status:'not_applicable',answer:''}
 ],participants:[]};
 const r=api.problems(ev,data,[],[]);
 assert.equal(r.briefing.length,2);
 assert.match(r.briefing.map(x=>x.title).join('|'),/Quais pessoas estarão na mesa/);
 assert.match(r.briefing.map(x=>x.title).join('|'),/Haverá execução do hino/);
 assert.equal(r.checklist.length,1);
});
test('pessoas a confirmar e campos de mesa incompletos aparecem uma vez cada',()=>{
 const {api,ev}=setup();
 const brief={answers:[],participants:[
  {full_name:'Convidado A',active:true,participation:'mesa',invitation_status:'invited',role_title:'',honorific:'',protocol_order:null},
  {full_name:'Convidado B',active:true,participation:'homenageado',invitation_status:'confirmed'},
  {full_name:'Convidado C',active:false,participation:'mesa',invitation_status:'to_confirm'},
  {full_name:'Convidado D',active:true,participation:'convidado',invitation_status:'declined'}
 ]};
 const r=api.problems(ev,brief,[],[]);
 assert.equal(r.people.length,1);
 assert.match(r.people[0].detail,/Cargo pendente/);
 assert.match(r.people[0].detail,/Tratamento pendente/);
 assert.match(r.people[0].detail,/Ordem de mesa pendente/);
 assert.equal(r.participantsTotal,3);
});
test('apenas tarefas atrasadas e documentos existentes sem aprovação entram na fila',()=>{
 const {api,ev}=setup();
 const tasks=[
  {id:'overdue',eid:'ev1',t:'Preparar espaço',s:'Pendente',w:'Equipe',due:'01/12/2026'},
  {id:'future',eid:'ev1',t:'Revisar fala',s:'Pendente'},
  {id:'done',eid:'ev1',t:'Revisar roteiro',s:'Concluído'},
  {id:'other',eid:'ev2',t:'Tarefa alheia',s:'Pendente'}
 ];
 const docs=[
  {kind:'roteiro',version:2,approved_version:1,approved_at:null},
  {kind:'prismas',version:1,approved_version:1,approved_at:'2026-12-01T20:00:00Z'}
 ];
 const r=api.problems(ev,{answers:[],participants:[]},docs,tasks);
 assert.equal(r.tasks.length,1);
 assert.equal(r.materials.length,1);
 assert.equal(r.materials[0].title,'Roteiro do evento');
 assert.equal(r.pendingTasks,2);
 assert.equal(r.materialsTotal,2);
});
test('documentos ainda não iniciados não são contados como obrigatórios',()=>{
 const {api,ev}=setup();
 const r=api.problems({...ev,chk:[]},{answers:[],participants:[]},[],[]);
 assert.equal(r.materials.length,0);
 assert.equal(r.materialsTotal,0);
});
test('ambas as interfaces carregam a aba, módulo, CSS e abertura rápida sem regressão de navegação',()=>{
 for(const p of ['../index.html','../demo.html']){
  const html=read(p);
  assert.match(html,/\['pendencias','Pendências'\]/);
  assert.match(html,/tb==='pendencias'/);
  assert.match(html,/DCS_PENDENCIAS\.render/);
  assert.match(html,/data-pendencia-open/);
  assert.match(html,/src\/event-pendencias\.js/);
  assert.match(html,/src\/event-pendencias\.css/);
  assert.match(html,/DCS_VIEW_STABILITY/);
 }
 const backend=read('../src/backend.js');
 assert.match(backend,/DCS_PENDENCIAS\?\.reset\(\)/);
});
test('central é consultiva e tem ligação a todas as cinco áreas',()=>{
 const js=read('../src/event-pendencias.js');
 for(const name of ['gabinete','participantes','tar','chk','materiais'])assert.ok(js.includes(name));
 assert.doesNotMatch(js,/\.insert\(|\.upsert\(|graph\.microsoft\.com|teamsForBusiness/i);
 assert.match(js,/Não presumimos que todos os modelos sejam obrigatórios/);
});
