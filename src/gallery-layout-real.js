// Geometry uses planning units, not architectural measurements.
// Gallery only: 11 depth bands × 2 blocks × 12 seats.
export const layout=Object.freeze({columns:11,blocks:2,rows:12,seatPitch:.82,depthPitch:1.12,aisle:1.65,rise:.16});
export const statuses=Object.freeze({available:'Disponível',reserved:'Reservado',occupied:'Ocupado',blocked:'Bloqueado',accessible:'Acessível (PCD)'});
export function makeSeats(p=layout){
 const out=[];
 for(let c=1;c<=p.columns;c++)for(let b=1;b<=p.blocks;b++)for(let n=1;n<=p.rows;n++){
  const side=b===1?'A':'B',x=(b===1?-1:1)*(p.aisle/2+(b===1?p.rows-n+.5:n-.5)*p.seatPitch),z=(c-(p.columns+1)/2)*p.depthPitch;
  out.push({id:'G-C'+String(c).padStart(2,'0')+'-'+side+String(n).padStart(2,'0'),column:c,block:side,row:n,number:n,x,z,y:(c-1)*p.rise});
 }
 return out;
}
export const seats=makeSeats();
const ids=new Set(seats.map(s=>s.id));
export function emptyPlan(){return {groups:[],assignments:{},statuses:{}};}
export function validatePlan(plan){
 if(!plan||!Array.isArray(plan.groups)||plan.groups.length>264||!plan.assignments||!plan.statuses)throw Error('Divisão inválida');
 const groupIds=new Set();
 const groups=plan.groups.map(g=>{if(typeof g.id!=='string'||!/^g-[a-z0-9-]{1,80}$/.test(g.id)||groupIds.has(g.id)||typeof g.name!=='string'||!g.name.trim()||g.name.length>80||!/^#[0-9a-f]{6}$/i.test(g.color))throw Error('Grupo inválido');groupIds.add(g.id);return {id:g.id,name:g.name.trim(),color:g.color};});
 const assignments={},statusesOut={};
 for(const [id,g] of Object.entries(plan.assignments)){if(!ids.has(id)||!groupIds.has(g))throw Error('Assento ou grupo inválido');assignments[id]=g;}
 for(const [id,status] of Object.entries(plan.statuses)){if(!ids.has(id)||!Object.hasOwn(statuses,status))throw Error('Status inválido');if(status!=='available')statusesOut[id]=status;}
 return {groups,assignments,statuses:statusesOut};
}
export function scopeIds(seat,scope){
 if(!seat&&scope!=='all')return [];
 return seats.filter(s=>scope==='all'||(scope==='column'&&s.column===seat.column)||(scope==='row'&&s.block===seat.block&&s.row===seat.row)||(scope==='block'&&s.block===seat.block)).map(s=>s.id);
}
export function groupCounts(plan){const out=Object.fromEntries(plan.groups.map(g=>[g.id,0]));for(const id of Object.values(plan.assignments))if(Object.hasOwn(out,id))out[id]++;return out;}
export function assign(plan,selected,group){const next=validatePlan(plan);if(group&&!next.groups.some(g=>g.id===group))throw Error('Grupo inexistente');for(const id of selected){if(!ids.has(id))continue;if(group)next.assignments[id]=group;else delete next.assignments[id];}return next;}
export function setStatus(plan,selected,status){if(!Object.hasOwn(statuses,status))throw Error('Status inválido');const next=validatePlan(plan);for(const id of selected)if(ids.has(id)){if(status==='available')delete next.statuses[id];else next.statuses[id]=status;}return next;}
export function csvCell(v){let s=String(v??'');if(/^[\s]*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
export function csv(plan){const g=new Map(plan.groups.map(g=>[g.id,g.name]));return '\uFEFF'+[['Assento','Setor','Coluna','Bloco','Fileira','Grupo','Status'],...seats.map(s=>[s.id,'Galeria',s.column,s.block,s.row,g.get(plan.assignments[s.id])||'',statuses[plan.statuses[s.id]||'available']])].map(r=>r.map(csvCell).join(';')).join('\r\n');}
