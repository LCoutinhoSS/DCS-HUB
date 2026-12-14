import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../src/event-briefing-real.js',import.meta.url),'utf8');
const pick=(start,end)=>{
 const a=source.indexOf(start),b=source.indexOf(end,a);
 assert.ok(a>=0&&b>a,'Trecho de regressão não localizado');
 return source.slice(a,b);
};
const policy=pick('const essentialBriefingKeys=','function compactBriefing(ev)');
const formId=pick('const submittedFormId=','const esc=');
const forms=pick('// Evita submissão HTML nativa','function jkRemovalDialog');
function fixture(real=true){
 const events=[];
 const ev={id:'event-test',kind:'sessao_solene'};
 const plan={loaded:true,selected:'MI-01',personSelected:''};
 const state={route:'eventos',ev:ev.id,tb:'participantes',jkFocus:ev.id};
 const ctx={live:()=>real,document:{addEventListener(type,fn,capture){events.push({type,fn,capture});}},console,
  B:()=>({E:[ev],S:state,rr(){ctx.redraws++;},closeOv(){ctx.closes++;},toast(){}}),
  FormData:class {get(k){return {event_id:ev.id,seat:'MI-01',id:'',name:'Pessoa de teste',role:'Cargo fictício'}[k];}},
  jkPlans:new Map([[ev.id,plan]]),jkCanEdit:()=>true,current:()=>({participants:[]}),jkNewId:()=>'jk-draft-test',
  jkQuickSave(...args){ctx.saved=args;return true;},redraws:0,closes:0};
 vm.createContext(ctx);
 vm.runInContext(formId+forms,ctx);
 return {ctx,events,state,plan};
}
test('nome id do campo não desvia o envio HTML da mesa real',()=>{
 const {ctx,events,state,plan}=fixture();
 const form={id:{value:''},getAttribute:k=>k==='id'?'jk-quick-form':null};
 let prevented=0;
 const event={target:form,preventDefault(){prevented++;}};
 for(const x of events.filter(x=>x.type==='submit'))x.fn(event);
 assert.ok(prevented>=1);
 assert.equal(ctx.saved[4],'Pessoa de teste');
 assert.equal(ctx.saved[5],'Cargo fictício');
 assert.equal(ctx.redraws,1);
 assert.equal(ctx.closes,1);
 assert.equal(state.ev,'event-test');
 assert.equal(state.tb,'participantes');
 assert.equal(state.jkFocus,'event-test');
 assert.equal(plan.selected,'');
});
test('formulário de cadastro oficial também reconhece o atributo id',()=>{
 const {ctx,events}=fixture();
 const form={id:{value:'uuid'},getAttribute:()=> 'gab-person-form'};
 let prevented=false;
 events.find(x=>x.capture).fn({target:form,preventDefault(){prevented=true;}});
 assert.equal(prevented,true);
 assert.equal(vm.runInContext('submittedFormId',ctx)(form),'gab-person-form');
 assert.match(source,/submittedFormId\(frm\)==='gab-person-form'\?savePerson\(frm\):saveAnswer\(frm\)/);
});
test('checklist principal real: 12 pontos no JK, 10 nos demais; demo inalterada',()=>{
 const keys=['mesa','autoridades','script','convite_oficial','documentos_homenageados','comunicacao_visual','reserva_espacos','disposicao_mesa','tribuna_honra','cerimonial_mestre','falas_extras','hino','homenageados','biografias','honrarias','apresentacoes','publico','mobiliario','assentos','buffet','copa','estacionamento','receptivo','acessibilidade','sinalizacao'];
 const all=keys.map(key=>({key}));
 const ev={kind:'sessao_solene'};
 for(const real of [true,false]){
  const ctx=vm.createContext({live:()=>real});
  vm.runInContext(policy,ctx);
  const compact=vm.runInContext('compactQuestions',ctx);
  const jk=compact(ev,all),outro=compact(ev,all.filter(q=>!['disposicao_mesa','tribuna_honra'].includes(q.key)));
  assert.equal(jk.length,real?12:25);
  assert.equal(outro.length,real?10:23);
  assert.equal(all.length,25);
  if(real)assert.ok(!jk.some(q=>['documentos_homenageados','estacionamento'].includes(q.key)));
 }
 assert.match(source,/Informações complementares/);
});

test('próximo lugar livre segue a perspectiva, pula ocupados e não muda de área',()=>{
 const ctx=vm.createContext({
  jkVisibleAreas:p=>p.tribute?[['MS'],['MI'],['TH']]:[['MI']],
  jkSeatOrder:(p,a)=>p.view==='mesa'?[...p.active[a]].sort().reverse():[...p.active[a]].sort()
 });
 vm.runInContext(pick('function jkNextFreeSeat','function jkAuthorityMatches'),ctx);
 const next=vm.runInContext('jkNextFreeSeat',ctx);
 const p={tribute:true,view:'publico',active:{MS:['MS-01'],MI:['MI-01','MI-02','MI-03','MI-04'],TH:[]},seats:{'MI-01':'a','MI-02':'b'}};
 assert.equal(next(p,'MI-01'),'MI-03');
 p.view='mesa';
 assert.equal(next(p,'MI-01'),'MI-04');
 assert.equal(next(p,'MI-04'),'MI-03');
 p.seats['MI-03']='c';p.seats['MI-04']='d';
 assert.equal(next(p,'MI-01'),'');
 assert.equal(next(p,''),'');
 p.tribute=false;
 assert.equal(next(p,'MS-01'),'');
});
test('salvar e próximo mantém o evento e abre outro formulário',()=>{
 const {ctx,events,state}=fixture();
 ctx.jkNextFreeSeat=()=> 'MI-03';
 ctx.jkOpenQuick=(context,seat,id)=>{ctx.next={context,seat,id};};
 const form={id:{value:''},getAttribute:()=> 'jk-quick-form'};
 const event={target:form,submitter:{hasAttribute:k=>k==='data-jk-next-seat'},preventDefault(){}};
 for(const x of events.filter(x=>x.type==='submit'))x.fn(event);
 assert.equal(ctx.next.seat,'MI-03');
 assert.equal(ctx.next.id,'');
 assert.equal(ctx.redraws,1);
 assert.equal(ctx.closes,0);
 assert.equal(state.tb,'participantes');
 assert.equal(state.jkFocus,'event-test');
 assert.match(source,/data-jk-next-seat/);
});

test('destinos para mover pessoa sentada incluem trocas; pessoa sem assento só vê livres',()=>{
 const ctx=vm.createContext({
  jkVisibleAreas:p=>p.tribute?[['MS','Superior'],['MI','Inferior'],['TH','Tribuna']]:[['MI','Mesa principal']],
  jkSeatOrder:(p,a)=>a==='TH'?['TH-01','TH-02','TH-03']:p.active[a]
 });
 vm.runInContext(pick('function jkMoveDestinations','function jkOpenMove'),ctx);
 const get=vm.runInContext('jkMoveDestinations',ctx);
 const p={tribute:true,active:{MS:['MS-01'],MI:['MI-01','MI-02','MI-03'],TH:['TH-02']},seats:{'MI-01':'a','MI-02':'b','MS-01':'c'}};
 const flat=id=>get(p,id).flatMap(g=>g.targets);
 assert.deepEqual(Array.from(flat('a'),t=>t.seat),['MS-01','MI-02','MI-03','TH-02']);
 assert.deepEqual(Array.from(flat('waiting'),t=>t.seat),['MI-03','TH-02']);
 assert.equal(flat('a').find(t=>t.seat==='MI-02').occupant,'b');
 p.tribute=false;
 assert.deepEqual(Array.from(flat('waiting'),t=>t.seat),['MI-03']);
 assert.deepEqual(Array.from(flat('a'),t=>t.seat),['MI-02','MI-03']);
});
test('movimentação utiliza histórico e valida se o ocupante mudou antes da confirmação',()=>{
 const handler=pick("const confirmButton=e.target.closest?.('[data-jk-confirm-move]');","function jkRemovalDialog");
 assert.match(handler,/target\.occupant!==/);
 assert.match(handler,/origin!==confirmButton\.dataset\.origin/);
 assert.match(handler,/jkChange\(p,\(\)=>jkMove\(p,id,target\.seat\)\)/);
 assert.match(source,/data-jk-move-person/);
});

test('ficha copiável inclui somente perguntas essenciais e distingue respostas pendentes',()=>{
 const ctx=vm.createContext({statusLabel:{confirmed:'Confirmado',pending:'Pendente',to_confirm:'A confirmar'},shortBriefingLabels:{mesa:'Composição da mesa',publico:'Público'}});
 vm.runInContext(pick('function essentialBriefingText','function essentialBriefingTools'),ctx);
 const copy=vm.runInContext('essentialBriefingText',ctx);
 const result=copy({t:'Sessão de teste',d:'2026-12-11T23:00:00Z',loc:'JK',st:'Pendente'},[{key:'mesa',title:'Mesa'},{key:'publico',title:'Público'}],[{question_key:'mesa',answer:'Nome de teste',status:'to_confirm'},{question_key:'estacionamento',answer:'Não incluir',status:'confirmed'}]);
 assert.match(result,/Composição da mesa: Nome de teste \(A confirmar\)/);
 assert.match(result,/Público: — \(Pendente\)/);
 assert.match(result,/Local: JK/);
 assert.ok(!result.includes('Não incluir'));
});
test('atalho de mapa aparece apenas em espaços compatíveis',()=>{
 const ctx=vm.createContext({jkVenueProfile:ev=>ev.map,esc:x=>String(x)});
 vm.runInContext(pick('function essentialBriefingTools','function compactBriefing(ev)'),ctx);
 const tools=vm.runInContext('essentialBriefingTools',ctx);
 const jk=tools({id:'a',map:{tribute:true}},{resolved:3,total:10});
 assert.match(jk,/Abrir Plenário JK/);
 assert.match(jk,/<b>7<\/b> a definir/);
 assert.match(jk,/Copiar ficha/);
 assert.ok(!tools({id:'b'},{resolved:0,total:3}).includes('data-brief-open-map'));
 assert.match(source,/state\.tb='participantes';state\.jkFocus=ev\.id/);
});
