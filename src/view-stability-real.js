/* DCS HUB 0.20 — estabilidade das telas com rascunhos seguros.
 * Atualizações na mesma aba preservam apenas CAMPOS ALTERADOS;
 * dados reconsultados não são sobrescritos por valores antigos de outros campos.
 */
(function(){
'use strict';
let lastKey=null;
let changed=new WeakSet(),clean=new WeakSet();
const snapshots=new Map();
const fields='input,textarea,select';
const key=state=>{
 const s=state||{},route=s.route||'dashboard';
 return [route,route==='eventos'?(s.ev||'lista'):'',route==='eventos'?(s.tb||'geral'):'',route==='agenda'?(s.vw||'mes'):''].join('|');
};
function detailKey(node,index){
 const explicit=node.getAttribute?.('data-gab-section')||node.getAttribute?.('data-detail-key')||node.id;
 return String(node.className||'details')+'|'+(explicit||String(index));
}
function allFields(form){return Array.from(form?.querySelectorAll?.(fields)||[]);}
function formKey(form,index){
 const id=form.getAttribute?.('id')|| (typeof form.id==='string'?form.id:'');
 const tokens=allFields(form).filter(x=>x.type==='hidden'&&['event_id','question_key','id','task_id'].includes(x.name))
  .map(x=>x.name+'='+String(x.value));
 return id?'id:'+id+(tokens.length?'|'+tokens.join('|'):''):tokens.length?'hidden:'+tokens.join('|'):'position:'+index;
}
function signature(form){
 return allFields(form).map(x=>[x.tagName,x.type,x.name].join(':')).join('|');
}
// These controls immediately update application state or the server.
 // Restoring their old DOM values would show a filter different from the actual results.
 const stateControls='[data-f],[data-real-ag-date],[data-task-priority],[data-jk-count],[data-jk-toggle],[data-jk-search],[data-jk-person],[data-as],[data-mv],[data-authority-select],[data-dash-category],[data-daily-team],[data-notice-team]';
function candidateChanged(el){
 if(el.matches?.(stateControls))return false;
 if(el.disabled||el.type==='hidden'||el.type==='file'||el.type==='password')return false;
 if(changed.has(el))return true;
 if(clean.has(el))return false;
 if(el.type==='checkbox'||el.type==='radio')return !!(el.checked!==el.defaultChecked);
 if(el.tagName==='SELECT'){
  const options=Array.from(el.options||[]);
  if(options.length){
   const original=options.find(x=>x.defaultSelected)||options[0];
   return String(el.value)!==String(original?.value??'');
  }
  return false;
 }
 if(typeof el.defaultValue!=='undefined')return String(el.value)!==String(el.defaultValue);
 // Test doubles and browser controls without a defaultValue: only the active field is eligible.
 return el===document.activeElement;
}
function identity(el,index,form,formIndex){
 return {formKey:form?formKey(form,formIndex):'root',formIndex,
  sig:form?signature(form):'',fieldIndex:index,
  name:el.name||'',tag:el.tagName,type:el.type||''};
}
function captureForms(view){
 const forms=Array.from(view.querySelectorAll('form')),dirty=[],active=document.activeElement;
 let focus=null;
 function captureField(el,i,form,fi){
  const id=identity(el,i,form,fi),focused=el===active;
  if(focused){
   let start=null,end=null;
   try{if(el.tagName!=='SELECT'&&el.type!=='number'&&el.type!=='date'){
    start=el.selectionStart;end=el.selectionEnd;
   }}catch(_){}
   focus={...id,start,end};
  }
  if(candidateChanged(el))dirty.push({...id,
   value:el.value,checked:el.type==='checkbox'||el.type==='radio'?!!el.checked:null});
 }
 forms.forEach((form,fi)=>allFields(form).forEach((el,i)=>captureField(el,i,form,fi)));
 Array.from(view.querySelectorAll(fields)).filter(el=>!el.closest?.('form'))
  .forEach((el,i)=>captureField(el,i,null,-1));
 return {dirty,focus};
}
function locate(view,record){
 let elements;
 if(record.formKey==='root'){
  elements=Array.from(view.querySelectorAll(fields)).filter(el=>!el.closest?.('form'));
 }else{
  const forms=Array.from(view.querySelectorAll('form'));
  const form=forms.find((form,i)=>formKey(form,i)===record.formKey);
  if(!form||signature(form)!==record.sig)return null;
  elements=allFields(form);
 }
 const el=elements[record.fieldIndex];
 return el&&el.tagName===record.tag&&el.type===record.type&&(el.name||'')===record.name?el:null;
}
function restoreForms(view,saved){
 if(!saved)return;
 for(const entry of saved.dirty||[]){
  const field=locate(view,entry);
  if(!field||field.disabled||field.type==='file'||field.type==='hidden')continue;
  if(entry.checked!==null)field.checked=entry.checked;
  else field.value=entry.value;
  changed.add(field);clean.delete(field);
 }
 const focus=saved.focus,field=focus&&locate(view,focus);
 if(!field)return;
 try{field.focus({preventScroll:true});}catch(_){field.focus();}
 if(focus.start!==null&&focus.end!==null){
  try{field.setSelectionRange(focus.start,focus.end);}catch(_){}
 }
}
function capture(view){
 const forms=captureForms(view);
 return {scrollTop:view.scrollTop,scrollLeft:view.scrollLeft,
  details:Array.from(view.querySelectorAll('details')).map((node,i)=>[detailKey(node,i),node.open]),
  ...forms};
}
function restore(view,saved,same){
 if(!saved){view.scrollTop=0;view.scrollLeft=0;return;}
 const expanded=new Map(saved.details);
 Array.from(view.querySelectorAll('details')).forEach((node,i)=>{
  const name=detailKey(node,i);
  if(expanded.has(name))node.open=expanded.get(name);
 });
 if(same)restoreForms(view,saved);
 view.scrollTop=Math.max(0,saved.scrollTop||0);
 view.scrollLeft=Math.max(0,saved.scrollLeft||0);
}
function adopt(view,viewKey){
 if(!view||lastKey!==null)return;
 lastKey=viewKey;snapshots.set(viewKey,capture(view));
}
function render(view,viewKey,paint){
 if(typeof paint!=='function')throw Error('Renderização inválida');
 if(!view){paint();return;}
 if(lastKey!==null)snapshots.set(lastKey,capture(view));
 const existing=snapshots.get(viewKey),same=lastKey===viewKey;
 paint();restore(view,existing,same);lastKey=viewKey;
 // Rascunhos nunca atravessam uma mudança explícita de aba/rota.
 if(snapshots.size>35){const oldest=snapshots.keys().next().value;snapshots.delete(oldest);}
}
function markSaved(form,submitted){
 if(!form)return;
 for(const el of allFields(form)){
  if(!el.name||el.type==='file')continue;
  const hasSubmitted=submitted?.has?.(el.name)??false;
  const sent=hasSubmitted?submitted.get(el.name):undefined;
  const same=hasSubmitted&&(el.type==='checkbox'||el.type==='radio'?
   (!!el.checked===(String(sent??'')===String(el.value))):
   String(el.value)===String(sent??''));
  if(!hasSubmitted||!same)continue;
  changed.delete(el);clean.add(el);
 }
}
function leave(view){if(lastKey!==null&&view)snapshots.set(lastKey,capture(view));lastKey=null;}
function reset(){lastKey=null;snapshots.clear();changed=new WeakSet();clean=new WeakSet();}
document.addEventListener?.('input',e=>{if(e.target&&['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){
 changed.add(e.target);clean.delete(e.target);
}});
document.addEventListener?.('change',e=>{if(e.target&&['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){
 changed.add(e.target);clean.delete(e.target);
}});
window.DCS_VIEW_STABILITY=Object.freeze({key,render,adopt,markSaved,leave,reset});
})();