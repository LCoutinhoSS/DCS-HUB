import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/colares-real.js'),sql=read('supabase/colares-0730.sql'),config=read('vite.config.js');
const ctx=vm.createContext({window:{},document:{addEventListener(){}}});
vm.runInContext(source,ctx);
const api=ctx.window.DCS_COLARES;
test('entrega, autorização e revisão são independentes',()=>{
 const rows=[{honoree:'João',period:'2026',deputy:'Maria',authorization:'autorizado',delivery:'nao_entregue'},{honoree:'Ana',period:'2025',authorization:'pendente',delivery:'a_conferir'},{honoree:'João',period:'2024',authorization:'autorizado',delivery:'entregue'}];
 assert.deepEqual({...api.counts(rows)},{total:3,pending:1,waiting:1,delivered:1,review:1});
 assert.equal(api.filter(rows,'joao maria','all','all','all').length,1);
 assert.equal(api.filter(rows,'','all','all','review').length,1);
});
test('importação preserva a origem e não aceita autoria indicada pelo arquivo',()=>{
 const row={source_key:'sheet:2',source_sheet:'sheet',source_row:2,source_raw:['original'],honoree:'Pessoa',deputy:'Deputado',updated_by:'falso'};
 const result=api.prepareImport({format:'dcs-colares-v1',records:[row]});
 assert.equal(result[0].source_key,'sheet:2');
 assert.equal(result[0].updated_by,undefined);
 assert.throws(()=>api.prepareImport({format:'dcs-colares-v1',records:[row,row]}));
});
test('SQL exige perfil ativo, auditoria transacional e não concede escrita no histórico',()=>{
 assert.match(sql,/alter table public.dcs_colares_history enable row level security/);
 assert.match(sql,/new.updated_by:=actor/);
 assert.match(sql,/insert into public.dcs_colares_history/);
 assert.match(sql,/before insert or update/);
 assert.match(sql,/after insert or update/);
 assert.doesNotMatch(sql,/grant (?:insert|update|delete) on public.dcs_colares_history/);
 assert.match(read('src/backend.js'),/eq\('revision',revision\)/);
 assert.match(config,/colares-real\.js/);
 assert.doesNotMatch(read('index.html'),/DCS_COLARES/);
});
