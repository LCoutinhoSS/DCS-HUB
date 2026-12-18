import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/colares-real.js'),sql=read('supabase/colares-0731-estoque.sql');
const ctx=vm.createContext({window:{},document:{addEventListener(){}}});
vm.runInContext(source,ctx);
const api=ctx.window.DCS_COLARES;
test('situações administrativas e saídas são distintas',()=>{
 assert.equal(api.situation({authorization:'autorizado',awaiting:'retirada',delivery:'nao_entregue'}),'retirada');
 assert.equal(api.situation({authorization:'autorizado',awaiting:'solene',delivery:'nao_entregue'}),'solene');
 assert.equal(api.situation({authorization:'autorizado',delivery:'a_conferir'}),'a_conferir');
 assert.equal(api.situation({authorization:'autorizado',delivery:'entregue'}),'entregue');
 assert.equal(api.committed({authorization:'autorizado',delivery:'nao_entregue'}),true);
 assert.equal(api.committed({authorization:'autorizado',delivery:'retirado'}),false);
});
test('duplicidades são alertadas e CSV não executa fórmulas',()=>{
 assert.equal(api.duplicates([{process_number:'123/2026'},{process_number:'123-2026'}]).get('1232026'),2);
 assert.equal(api.csvCell('=1+1'),'"\'=1+1"');
});
test('contrato SQL protege estoque e histórico',()=>{
 assert.match(sql,/where id=1 for update/);
 assert.match(sql,/Estoque insuficiente/);
 assert.match(sql,/Saldo inicial já registrado/);
 assert.match(sql,/if not old_exit and new_exit/);
 assert.match(sql,/if old.stock_counted then perform dcs_private.colar_move\('estorno',1/);
 assert.match(sql,/new.stock_counted:=false; new.historical_exit:=new.source_key is not null and new_exit/);
 assert.match(sql,/alter table public.dcs_colares_movements enable row level security/);
 assert.match(sql,/revoke all on public.dcs_colares_stock,public.dcs_colares_movements/);
 assert.match(sql,/grant execute on function public.dcs_colares_stock_move/);
 assert.match(source,/data-colar-tab/);
 assert.match(source,/data-colar-export/);
 assert.match(read('vite.config.js'),/Controle de Colares','medal'/);
 assert.doesNotMatch(read('index.html'),/DCS_COLARES/);
});
