import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
 mapBriefingRpcError,
 REVISION_CONFLICT_CODE,
 BRIEFING_MIGRATION_PENDING_CODE
} from '../src/briefing-revision.js';

const read=x=>fs.readFileSync(new URL(x,import.meta.url),'utf8');
const sql=read('../supabase/migrations/202612070018_briefing_atomic_revisions.sql');
const backend=read('../src/backend.js');
const ui=read('../src/event-briefing.js');

test('um conflito real do PostgreSQL vira aviso recuperável sem apagar o rascunho',()=>{
 const result=mapBriefingRpcError({
  code:'P0001',
  message:'DCS_BRIEFING_CONFLICT: Esta resposta mudou desde que a ficha foi aberta'
 });
 assert.equal(result.code,REVISION_CONFLICT_CODE);
 assert.match(result.message,/Copie seu rascunho/);
 assert.match(ui,/DCS_BRIEFING_CONFLICT/);
 assert.match(ui,/gab-concurrency-warning/);
 assert.match(ui,/role','alert/);
});
test('migração pendente impede gravação silenciosa com RPC inseguro',()=>{
 const result=mapBriefingRpcError({
  code:'PGRST202',
  message:'Could not find the function public.dcs_save_event_briefing_atomic in the schema cache'
 });
 assert.equal(result.code,BRIEFING_MIGRATION_PENDING_CODE);
 assert.match(result.message,/foi bloqueado/);
 const method=backend.slice(backend.indexOf('async saveEventBriefingAnswer('),backend.indexOf('async createEventParticipant('));
 assert.match(method,/dcs_save_event_briefing_atomic/);
 assert.doesNotMatch(method,/rpc\('dcs_save_event_briefing'/);
 assert.doesNotMatch(method,/\.select\('updated_at'\)/,'não deve depender de pré-checagem sujeita a TOCTOU');
});
test('falhas normais de rede ou permissão não são disfarçadas de conflito',()=>{
 const result=mapBriefingRpcError({code:'42501',message:'permission denied'});
 assert.equal(result.code,'42501');
 assert.equal(result.message,'permission denied');
});
test('a função faz comparação de revisão sob lock antes da gravação',()=>{
 const block=sql.slice(sql.indexOf('create or replace function'),sql.indexOf('$dcs$;',sql.indexOf('create or replace function')));
 assert.match(block,/security definer set search_path=''/);
 assert.match(block,/auth\.uid\(\)/);
 assert.match(block,/public\.is_editor\(\)/);
 assert.match(block,/select e\.status[\s\S]*?for update;/i);
 assert.match(block,/select b\.updated_at[\s\S]*?for update;/i);
 assert.match(block,/v_previous is distinct from p_expected_updated_at/);
 const compare=block.indexOf('v_previous is distinct from p_expected_updated_at');
 const update=block.indexOf('update public.event_briefing_answers');
 assert.ok(compare>0&&compare<update,'a comparação deve ocorrer antes do UPDATE');
 assert.match(block,/p_expected_updated_at is not null/,'criação simultânea também deve falhar');
 assert.match(block,/greatest\(clock_timestamp\(\),v_previous \+ interval '1 microsecond'\)/);
 assert.match(block,/raise exception[\s\S]*?DCS_BRIEFING_CONFLICT/);
 assert.match(block,/insert into public.event_history/);
});
test('função atômica fica restrita a editores; o RPC antigo perde EXECUTE',()=>{
 assert.match(sql,/revoke all on function public\.dcs_save_event_briefing_atomic\([\s\S]*?uuid,text,text,text,timestamptz\) from public,anon,authenticated;/i);
 assert.match(sql,/grant execute on function public\.dcs_save_event_briefing_atomic\([\s\S]*?uuid,text,text,text,timestamptz\) to authenticated;/i);
 assert.match(sql,/revoke all on function public\.dcs_save_event_briefing\([\s\S]*?uuid,text,text,text\) from public,anon,authenticated;/i);
 const statements=sql.split('\n').filter(x=>!x.trim().startsWith('--')).join('\n');
 assert.doesNotMatch(statements,/create\s+table|drop\s+table|alter\s+table|public\.autoridades/i);
 assert.match(sql,/notify pgrst, 'reload schema';/);
});
test('resposta envia a revisão original como timestamp, inclusive null na criação',()=>{
 const method=backend.slice(backend.indexOf('async saveEventBriefingAnswer('),backend.indexOf('async createEventParticipant('));
 assert.match(method,/p_expected_updated_at:expectedUpdatedAt\|\|null/);
 assert.match(ui,/name="expected_updated_at"/);
 assert.match(ui,/mapBriefingRpcError|DCS_BRIEFING_MIGRATION_PENDING/);
});
test('demo offline continua incorporando o mesmo formulário sem chamadas ao banco',()=>{
 const html=read('../offline/index.html');
 const embedded=[...html.matchAll(/<script data-inline-source="src\/event-briefing\.js">\n([\s\S]*?)\n<\/script>/g)];
 assert.equal(embedded.length,1);
 assert.equal(embedded[0][1],ui.replace(/<\/script/gi,'<\\/script'));
 assert.doesNotMatch(html,/<script\b[^>]*src=/);
});

test('ensaio SQL de homologação exige venue válido e garante rollback',()=>{
 const fixture=read('../tests/briefing-atomic-v022.sql');
 assert.match(fixture,/^begin;\n/mi);
 assert.match(fixture,/\nrollback;\s*$/i);
 assert.match(fixture,/select v\.id into venue_id from public\.venues v where v\.active/);
 assert.match(fixture,/v_event_id uuid;/);
 assert.match(fixture,/where a\.event_id=v_event_id/);
 assert.match(fixture,/where h\.event_id=v_event_id/);
 assert.match(fixture,/DCS_BRIEFING_CONFLICT/);
 assert.match(fixture,/raise notice 'OK: revisão CAS/);
});
