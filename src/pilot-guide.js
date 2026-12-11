/* DCS HUB 0.26 — Guia de piloto. Checklist LOCAL e efêmero:
 * nunca grava respostas, avaliações ou perfis no Supabase.
 */
(function(){
'use strict';
const B=()=>window.DCS_BRIDGE;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roleMap={
 'Administrador':'admin','Gestor':'manager','Servidor DCS':'dcs',
 'Servidor Cerimonial':'ceremonial','Leitor':'reader'
};
const base=[
 {id:'agenda',name:'Conferir a agenda',help:'Encontre as próximas atividades e os filtros de data, categoria e responsável.',route:'agenda',label:'Abrir agenda'},
 {id:'evento',name:'Identificar o próximo passo de um evento',help:'No Resumo detalhado, confira as respostas, a equipe e o bloco “O que fazer agora?”.',route:'eventos',tab:'detalhes',label:'Abrir resumo detalhado'},
 {id:'pendencias',name:'Localizar pendências do evento',help:'Confira as questões do gabinete, convites, checklist, tarefas atrasadas e materiais já iniciados.',route:'eventos',tab:'pendencias',label:'Ver pendências'},
 {id:'gabinete',name:'Conferir a Ficha do Gabinete',help:'Identifique informações confirmadas e a confirmar. Não registre informações reais na demonstração.',route:'eventos',tab:'gabinete',label:'Abrir ficha'},
 {id:'tarefas',name:'Localizar tarefas da equipe',help:'Veja as atribuições, responsáveis e prazos. No teste, use apenas dados fictícios.',route:'tarefas',label:'Ver tarefas'}
];
const extra={
 admin:{id:'acessos',name:'Conferir solicitações de acesso',help:'Veja contas pendentes e perfis; nenhuma conta será aprovada pelo guia.',route:'admin',label:'Abrir administração'},
 manager:{id:'aprovacao',name:'Conferir a decisão sobre um evento',help:'Verifique o status e os controles visíveis para a gestão; não confirme um evento real apenas como teste.',route:'eventos',tab:'detalhes',label:'Ver situação'},
 dcs:{id:'materiais',name:'Conferir materiais em preparação',help:'Acesse os documentos existentes e seus estados de revisão.',route:'eventos',tab:'materiais',label:'Ver materiais'},
 ceremonial:{id:'participantes',name:'Conferir mesa e autoridades',help:'Localize os convidados, as confirmações e a ordem da mesa.',route:'eventos',tab:'participantes',label:'Ver pessoas e mesa'},
 reader:{id:'restricao',name:'Validar o perfil somente leitura',help:'Confira se a Ficha do Gabinete pode ser consultada sem permitir alterar uma resposta.',route:'eventos',tab:'gabinete',label:'Ver permissões'}
};
const done=new Set();
let note='',lastRole='',selectedEventId='',activeStep=null,guideError='';
function role(){
 const value=B()?.S?.role||'Leitor';
 return roleMap[value]?value:'Leitor';
}
function stepsForRole(roleName){
 const key=roleMap[roleName]||'reader';
 const steps=key==='reader'?base.filter(s=>['agenda','evento','pendencias','gabinete'].includes(s.id)):base;
 return [...steps,extra[key]];
}
function reconcileRole(){
 const current=role();
 if(lastRole!==current){done.clear();note='';selectedEventId='';activeStep=null;guideError='';lastRole=current;const bar=document.querySelector('#pilot-trail');if(bar)bar.hidden=true;}
 return current;
}
function render(){
 const current=reconcileRole(),steps=stepsForRole(current),completed=steps.filter(s=>done.has(s.id)).length;
 const online=!!window.DCS_BACKEND?.enabled;
 const candidates=(B()?.E||[]).filter(e=>e&&e.id);
 const picker=online?'<div class="pilot-event-picker"><label for="pilot-event">Evento autorizado para o teste</label>'+
  '<select id="pilot-event" class="fi" data-pilot-event><option value="">Selecione manualmente um evento de homologação</option>'+
  candidates.map(e=>'<option value="'+esc(e.id)+'"'+(selectedEventId===e.id?' selected':'')+'>'+esc(e.t||'Evento sem título')+'</option>').join('')+
  '</select><small>O guia não cria nem modifica eventos. Escolha somente um evento autorizado para testes.</small>'+  (guideError?'<p class="pilot-picker-warning" role="alert">'+esc(guideError)+'</p>':'')+'</div>':'';
 const rows=steps.map((s,i)=>{
  const checked=done.has(s.id);
  return '<article class="pilot-step" data-pilot-id="'+esc(s.id)+'">'+
   '<div class="pilot-step-num" aria-hidden="true">'+(i+1)+'</div><div class="pilot-step-body">'+
   '<div class="pilot-step-title"><h3>'+esc(s.name)+'</h3><span class="pilot-step-state">'+(checked?'Testado':'Não testado')+'</span></div>'+
   '<p>'+esc(s.help)+'</p><div class="pilot-step-actions">'+
   '<button class="btn" type="button" data-pilot-go="'+esc(s.id)+'">'+esc(s.label)+'</button>'+
   '<button class="btn'+(checked?' pilot-marked':'')+'" type="button" data-pilot-done="'+esc(s.id)+'" aria-pressed="'+checked+'">'+
   (checked?'Desmarcar':'Marcar como testado')+'</button></div></div></article>';
 }).join('');
 return '<div class="pilot-shell"><header class="pilot-hero"><span class="hub-kicker">DCS / Cerimonial · piloto operacional</span>'+
  '<h1>Guia do Piloto</h1>'+
  '<p>Aprenda onde encontrar as informações e teste as telas de acordo com suas permissões. Nenhuma atividade será criada, aprovada ou alterada por este guia.</p>'+
  '<div class="pilot-summary"><span><strong>Seu perfil:</strong> '+esc(current)+'</span>'+
  '<span><strong>Ambiente:</strong> '+(online?'Homologação conectada':'Demonstração fictícia')+'</span>'+
  '<span><strong>Passos testados:</strong> '+completed+' de '+steps.length+'</span></div>'+
  '<progress aria-label="Progresso do roteiro de teste" max="'+steps.length+'" value="'+completed+'"></progress></header>'+
  '<section class="pilot-notice" role="note"><strong>Atenção:</strong> marque cada passo somente após experimentar a tela. '+
  'Esta marcação é local e temporária, não valida permissões do banco nem produz auditoria. '+
  (online?'Em homologação, use somente eventos de teste previamente autorizados.':'Na demonstração, todos os nomes e registros são fictícios.')+
  '</section>'+picker+'<section class="pilot-steps" aria-label="Etapas para testar o DCS HUB">'+rows+'</section>'+
  '<section class="pilot-feedback"><h2>O que ficou confuso?</h2>'+
  '<p>Registre uma dificuldade, uma tela que não funcionou ou uma sugestão curta. Não inclua nomes, telefones, e-mails ou dados institucionais. A anotação fica somente nesta sessão; use o botão de exportação para guardá-la.</p>'+
  '<label for="pilot-note">Observações do teste</label>'+
  '<textarea id="pilot-note" class="fi" data-pilot-note rows="4" maxlength="800" placeholder="Ex.: Não encontrei onde verificar a ordem da mesa.">'+esc(note)+'</textarea>'+
  '<div class="pilot-step-actions"><button class="btn pri" type="button" data-pilot-export>Baixar relatório TXT</button>'+
  '<button class="btn" type="button" data-pilot-copy>Copiar relatório</button>'+
  '<button class="btn" type="button" data-pilot-reset>Limpar marcações</button></div>'+
  '<small>Relatório local, não enviado ao Supabase. Os passos não são concluídos automaticamente.</small></section></div>';
}
function paint(){
 if(B()?.S?.route!=='piloto')return;
 const view=document.querySelector('#view');if(!view)return;
 const y=view.scrollTop;
 view.innerHTML=render();view.scrollTop=y;
}
function buildReport(){
 const current=reconcileRole(),steps=stepsForRole(current),online=!!window.DCS_BACKEND?.enabled;
 return [
  'DCS HUB — REGISTRO LOCAL DE PILOTO',
  'Emissão: '+new Date().toLocaleString('pt-BR'),
  'Perfil testado: '+current,
  'Ambiente: '+(online?'Homologação conectada':'Demonstração fictícia'),
  'Passos marcados: '+steps.filter(x=>done.has(x.id)).length+'/'+steps.length,
  '',
  'ROTEIRO',
  ...steps.map((s,i)=>(i+1)+'. ['+(done.has(s.id)?'TESTADO':'NÃO TESTADO')+'] '+s.name),
  '',
  'OBSERVAÇÕES',
  note.trim()||'Nenhuma observação registrada.',
  '',
  'Relatório preenchido manualmente. Não comprova autorização, presença ou execução institucional.'
 ].join('\n');
}
function download(){
 const file=new Blob([buildReport()],{type:'text/plain;charset=utf-8'});
 const url=URL.createObjectURL(file),a=document.createElement('a');
 a.href=url;a.download='DCS_HUB_Roteiro_Piloto.txt';
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function syncTrail(){
 const bar=document.querySelector('#pilot-trail'),b=B();
 if(!bar)return;
 const step=activeStep&&stepsForRole(role()).find(s=>s.id===activeStep.id);
 const visible=!!(step&&activeStep.role===role()&&b?.S?.in!==0&&b?.S?.route!=='piloto');
 if(!visible){bar.hidden=true;bar.innerHTML='';return;}
 bar.hidden=false;
 bar.innerHTML='<div class="pilot-trail-content"><span class="pilot-trail-icon" aria-hidden="true">✓</span><div><strong>Teste em andamento: '+esc(step.name)+'</strong>'+
  '<small>Confira esta tela. Você decide quando marcar a etapa como testada.</small></div></div>'+
  '<div class="pilot-trail-actions"><button type="button" class="btn" data-pilot-return>Voltar ao guia</button>'+
  '<button type="button" class="btn pri" data-pilot-complete>Marcar como testado e voltar</button></div>';
}
function finishStep(mark){
 reconcileRole();
 if(mark&&activeStep?.role===role()&&stepsForRole(role()).some(s=>s.id===activeStep.id))done.add(activeStep.id);
 activeStep=null;
 syncTrail();
 if(B()?.S?.route==='piloto')paint();
 else location.hash='piloto';
}
function openStep(id){
 const current=reconcileRole(),item=stepsForRole(current).find(x=>x.id===id),b=B();
 if(!item||!b)return;
 if(item.route==='eventos'){
  const active=b.E?.find(ev=>ev.id===(window.DCS_BACKEND?.enabled?selectedEventId:b.S.ev));
  // No banco compartilhado, nunca escolher automaticamente um evento que
  // poderia ser institucional e não destinado a testes.
  if(window.DCS_BACKEND?.enabled&&!active){
   guideError='Escolha um evento fictício autorizado no seletor acima antes de abrir esta etapa.';
   paint();
   document.querySelector('#pilot-event')?.focus?.();
   return;
  }
  const event=active||b.E?.find(ev=>!['Concluído','Cancelado'].includes(ev.st))||b.E?.[0];
  if(!event){
   b.toast?.('Nenhuma atividade disponível. Na demonstração, crie um evento fictício para praticar.');
   location.hash='eventos';
   return;
  }
  activeStep={id:item.id,role:current};
  b.S.ev=event.id;b.S.tb=item.tab||'geral';
  if(b.S.route==='eventos')b.rr();else location.hash='eventos';
  return;
 }
 activeStep={id:item.id,role:current};
 location.hash=item.route;
}
function reset(){
 done.clear();note='';selectedEventId='';activeStep=null;guideError='';lastRole='';syncTrail();
}
document.addEventListener('click',e=>{
 if(e.target.closest?.('[data-pilot-complete]')){finishStep(true);return;}
 if(e.target.closest?.('[data-pilot-return]')){finishStep(false);return;}
 if(B()?.S?.route!=='piloto'){syncTrail();return;}
 const go=e.target.closest?.('[data-pilot-go]');
 if(go){openStep(go.dataset.pilotGo);return;}
 const mark=e.target.closest?.('[data-pilot-done]');
 if(mark){
  const current=reconcileRole();
  if(!stepsForRole(current).some(x=>x.id===mark.dataset.pilotDone))return;
  if(done.has(mark.dataset.pilotDone))done.delete(mark.dataset.pilotDone);
  else done.add(mark.dataset.pilotDone);
  paint();return;
 }
 if(e.target.closest?.('[data-pilot-export]')){download();return;}
 if(e.target.closest?.('[data-pilot-copy]')){
  if(!navigator.clipboard?.writeText){B()?.toast?.('A cópia não está disponível. Baixe o TXT.');return;}
  navigator.clipboard.writeText(buildReport())
   .then(()=>B()?.toast?.('Relatório copiado'))
   .catch(()=>B()?.toast?.('Não foi possível copiar. Baixe o TXT.'));
  return;
 }
 if(e.target.closest?.('[data-pilot-reset]')){
  if(!window.confirm('Limpar apenas as marcações e observações deste roteiro? Nenhum evento ou tarefa será alterado.'))return;
  reset();paint();
 }
});
document.addEventListener('input',e=>{
 if(B()?.S?.route==='piloto'&&e.target.matches?.('[data-pilot-note]')){reconcileRole();note=String(e.target.value).slice(0,800);}
});
document.addEventListener('change',e=>{
 if(B()?.S?.route!=='piloto'||!e.target.matches?.('[data-pilot-event]'))return;
 const id=String(e.target.value||'');
 reconcileRole();
 selectedEventId=(B()?.E||[]).some(ev=>ev.id===id)?id:'';
 guideError='';
 paint();
});
window.addEventListener?.('hashchange',syncTrail);
window.DCS_PILOT_GUIDE=Object.freeze({render,paint,reset,buildReport,stepsForRole,syncTrail});
})();
