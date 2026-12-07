import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
function field(name,value,original=value,type='text'){
 const e={name,value,defaultValue:original,type,tagName:type==='select'?'SELECT':'INPUT',
  disabled:false,checked:false,defaultChecked:false,
  selectionStart:0,selectionEnd:0,
  focus(){this.doc.activeElement=this;},
  setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end;}};
 if(type==='select')e.options=[{value:original,defaultSelected:true},{value,defaultSelected:false}];
 return e;
}
function form(question,answer,original=answer,status='pending'){
 const hidden=field('event_id','ev1','ev1','hidden'),q=field('question_key',question,question,'hidden');
 const text=field('answer',answer,original,'textarea');text.tagName='TEXTAREA';
 const select=field('status',status,'pending','select');
 const f={id:'',items:[hidden,q,text,select],querySelectorAll(){return this.items;}};
 for(const e of f.items)e.closest=()=>f;
 return {form:f,text,select};
}
function setup(groups=[]){
 let forms=groups.map(x=>x.form),view;
 const events={};
 const document={
  activeElement:null,
  addEventListener(name,fn){events[name]=fn;},
  querySelector(){return view;}
 };
 view={
  scrollTop:420,scrollLeft:0,contains(e){return forms.some(f=>f.items.includes(e));},
  querySelectorAll(selector){
   if(selector==='form')return forms;
   if(selector==='details')return [];
   if(selector==='input,textarea,select')return forms.flatMap(x=>x.items);
   return [];
  }
 };
 for(const {form:f} of groups)for(const x of f.items)x.doc=document;
 const window={DCS_BRIDGE:{S:{route:'eventos',ev:'ev1',tb:'gabinete'}}};
 vm.runInNewContext(read('../src/view-stability.js'),{document,window});
 return {api:window.DCS_VIEW_STABILITY,view,events,document,
  replace(next){forms=next.map(x=>x.form);for(const {form:f} of next)for(const x of f.items)x.doc=document;view.scrollTop=0;}};
}
const route='eventos|ev1|gabinete|';
test('rascunho não salvo é preservado sem restaurar status antigo do banco',()=>{
 const old=form('mesa','Minuta não salva','Valor antigo','pending');
 const h=setup([old]);h.document.activeElement=old.text;
 h.events.input({target:old.text});
 const fresh=form('mesa','Valor atualizado no Supabase','Valor atualizado no Supabase','confirmed');
 h.api.render(h.view,route,()=>h.replace([fresh]));
 assert.equal(fresh.text.value,'Minuta não salva');
 assert.equal(fresh.select.value,'confirmed','status remoto deve permanecer atualizado');
 assert.equal(h.view.scrollTop,420);
 assert.equal(h.document.activeElement,fresh.text);
});
test('somente o texto digitado é preservado, mesmo quando outro formulário também está aberto',()=>{
 const a=form('mesa','Nota A local','Valor A'),b=form('hino','Nota B local','Valor B');
 const h=setup([a,b]);h.document.activeElement=b.text;
 h.events.input({target:a.text});h.events.input({target:b.text});
 const newA=form('mesa','Atualização remota A'),newB=form('hino','Atualização remota B');
 h.api.render(h.view,route,()=>h.replace([newB,newA]));
 assert.equal(newA.text.value,'Nota A local','identidade do formulário deve sobreviver à reordenação');
 assert.equal(newB.text.value,'Nota B local');
 assert.equal(h.document.activeElement,newB.text);
});
test('após salvar, o servidor é a fonte da verdade e respostas antigas não voltam à tela',()=>{
 const old=form('mesa','Texto enviado','Texto inicial','pending');
 const h=setup([old]);h.document.activeElement=old.text;
 h.events.input({target:old.text});
 const submitted={has:n=>['event_id','question_key','answer','status'].includes(n),
  get:n=>({event_id:'ev1',question_key:'mesa',answer:'Texto enviado',status:'pending'})[n]};
 h.api.markSaved(old.form,submitted);
 const fresh=form('mesa','Texto normalizado pelo servidor','Texto normalizado pelo servidor','confirmed');
 h.api.render(h.view,route,()=>h.replace([fresh]));
 assert.equal(fresh.text.value,'Texto normalizado pelo servidor');
 assert.equal(fresh.select.value,'confirmed');
 assert.equal(h.document.activeElement,fresh.text,'a posição do cursor continua estável');
});
test('edições feitas enquanto um salvamento está pendente continuam como rascunho',()=>{
 const old=form('mesa','Novo texto pós-envio','Texto inicial');
 const h=setup([old]);h.document.activeElement=old.text;
 h.events.input({target:old.text});
 const submitted={has:n=>['event_id','question_key','answer','status'].includes(n),
  get:n=>({event_id:'ev1',question_key:'mesa',answer:'Texto enviado antes',status:'pending'})[n]};
 h.api.markSaved(old.form,submitted);
 const fresh=form('mesa','Texto enviado antes');
 h.api.render(h.view,route,()=>h.replace([fresh]));
 assert.equal(fresh.text.value,'Novo texto pós-envio');
});
test('campos sem mudança não sobrescrevem novidades remotas',()=>{
 const old=form('mesa','Resposta antiga');
 const h=setup([old]);h.document.activeElement=old.text;
 const fresh=form('mesa','Resposta editada em outra sessão','Resposta editada em outra sessão','confirmed');
 h.api.render(h.view,route,()=>h.replace([fresh]));
 assert.equal(fresh.text.value,'Resposta editada em outra sessão');
 assert.equal(fresh.select.value,'confirmed');
});
test('não migra rascunhos entre eventos e preserva scroll por aba',()=>{
 const old=form('mesa','Rascunho A','Texto A');
 const h=setup([old]);h.document.activeElement=old.text;h.events.input({target:old.text});
 h.view.scrollTop=705;
 const different=form('mesa','Resposta evento B');
 h.api.render(h.view,'eventos|ev2|gabinete|',()=>h.replace([different]));
 assert.equal(different.text.value,'Resposta evento B');
 assert.equal(h.view.scrollTop,0);
 const back=form('mesa','Texto A');
 h.api.render(h.view,route,()=>h.replace([back]));
 assert.equal(back.text.value,'Texto A','não ressuscitar rascunho ao voltar à aba');
 assert.equal(h.view.scrollTop,705);
});
test('a ficha de gabinete sinaliza salvamento confirmado para o adaptador',()=>{
 const src=read('../src/event-briefing.js');
 assert.match(src,/DCS_VIEW_STABILITY\?\.markSaved\(form,d\)/);
 const begin=src.indexOf('async function saveAnswer(form)'),finish=src.indexOf('async function savePerson',begin);
 const part=src.slice(begin,finish);
 assert.ok(part.indexOf('saveEventBriefingAnswer(')<part.indexOf('markSaved(form,d)'));
 assert.ok(part.indexOf('markSaved(form,d)')<part.indexOf('ensure(ev,true)'));
});
