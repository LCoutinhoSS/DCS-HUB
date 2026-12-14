/* Ambiente real: arquivos enviados pela equipe; sem criação ou edição de documentos. */
(function(){
'use strict';
const B=()=>window.DCS_BRIDGE;
function render(ev){
 return window.DCS_KNOWLEDGE?.eventFilePanel?.(ev)||'<p class="mu">Carregando arquivos do evento…</p>';
}
function start(eventId){
 const bridge=B();
 if(bridge?.S?.route==='eventos'&&bridge.S.ev===eventId){bridge.S.tb='docs';bridge.rr();}
}
window.DCS_MATERIALS={render,start,reset(){}};
})();
