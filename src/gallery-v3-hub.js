import template from './gallery-v3-hub.html?raw';
// Trusted local template. No external URLs or remote code. The HUB controls
// access, the account-scoped storage key and the lifetime of the frame.
(function(){
'use strict';
const B=()=>window.DCS_BRIDGE;
const owner=()=>window.DCS_BACKEND?.enabled&&B()?.S?.in?window.DCS_BACKEND.currentUserId?.():null;
const active=()=>!!owner()&&B()?.S?.route==='mapa-assentos';
let frame=null,session=null,role=null,draft=null;
function isCurrent(source,uid){return active()&&owner()===uid&&session===uid&&role===B().S.role&&frame?.isConnected&&frame.contentWindow===source;}
function reset(){frame?.remove();frame=null;session=null;role=null;draft=null;}
function remember(source,uid,value){if(!isCurrent(source,uid))return;try{const raw=JSON.stringify(value);if(raw.length<=500000)draft=JSON.parse(raw);}catch{}}
function resize(source,uid,height){if(!isCurrent(source,uid)||!Number.isFinite(height))return;const body=frame.contentDocument?.body;const natural=body?Math.ceil(body.getBoundingClientRect().height):height;const h=Math.min(20000,Math.max(700,natural+8));if(Math.abs(frame.offsetHeight-h)>3)frame.style.height=h+'px';}
function safeJson(value){return JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');}
function render(){
 const root=document.querySelector('#view');if(!root||!active())return;
 const uid=owner(),currentRole=B().S.role;
 if(session!==uid)reset();
 if(frame?.isConnected&&session===uid&&role===currentRole&&root.contains(frame))return;
 frame?.remove();session=uid;role=currentRole;
 const events=(B().E||[]).map(e=>({id:String(e.id),label:String(e.t||'Evento').slice(0,120)}));
 const context={user:uid,role:currentRole,events,draft};
 const shell=document.createElement('section');shell.className='gallery-v3-shell';
 const note=document.createElement('p');note.className='mu';note.textContent='Plenário JK · mapa completo com galeria, térreo e cadeiras móveis. Ctrl + arrastar move o mapa; versões salvas neste navegador por conta.';
 frame=document.createElement('iframe');frame.title='Mapa 3D de Assentos — Plenário JK';frame.className='gallery-v3-frame';
 frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads allow-modals');
 frame.style.cssText='display:block;width:100%;height:1320px;border:0;border-radius:12px;background:#f1f4f7';
 // Context is escaped before insertion into a script tag. No private data in source control.
 const marker='__DCS_GALLERY_CONTEXT__';
 if(template.split(marker).length!==2)throw Error('Contexto do mapa indisponível');
 frame.srcdoc=template.replace(marker,()=>safeJson(context));
 shell.append(note,frame);root.replaceChildren(shell);
}
window.DCS_GALLERY_REAL={render,reset,isCurrent,remember,resize};
if(active())queueMicrotask(render);
})();
