-- Aplicar depois de supabase/colares-0730.sql (somente se ainda não aplicado).
-- Nenhum dado histórico incluído. Saldo inicial deve ser contado pela equipe.
begin;
alter table public.dcs_colares add column if not exists awaiting text not null default '' check(awaiting in ('','retirada','solene'));
alter table public.dcs_colares add column if not exists stock_counted boolean not null default false;
alter table public.dcs_colares add column if not exists historical_exit boolean not null default false;
create table public.dcs_colares_stock (
 id integer primary key check(id=1), balance integer not null default 0 check(balance>=0),
 initialized_at timestamptz, updated_at timestamptz not null default now()
);
insert into public.dcs_colares_stock(id) values(1);
create table public.dcs_colares_movements (
 id bigint generated always as identity primary key,
 colar_id uuid references public.dcs_colares(id),
 kind text not null check(kind in ('inicial','entrada','ajuste','devolucao','entrega','retirada','estorno')),
 delta integer not null, balance_before integer not null check(balance_before>=0),
 balance_after integer not null check(balance_after>=0),
 reason text not null, actor_id uuid not null, actor_name text not null,
 occurred_at timestamptz not null default now(),
 check(balance_after=balance_before+delta)
);
alter table public.dcs_colares_stock enable row level security;
alter table public.dcs_colares_movements enable row level security;
revoke all on public.dcs_colares_stock,public.dcs_colares_movements from public,anon,authenticated;
grant select on public.dcs_colares_stock,public.dcs_colares_movements to authenticated;
create policy stock_read on public.dcs_colares_stock for select to authenticated using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.active));
create policy movements_read on public.dcs_colares_movements for select to authenticated using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.active));
grant insert(awaiting),update(awaiting,historical_exit) on public.dcs_colares to authenticated;
-- All balance changes lock the singleton row. Internal function is not callable by clients.
create function dcs_private.colar_move(p_kind text,p_delta integer,p_reason text,p_colar uuid default null)
returns integer language plpgsql security definer set search_path='' as $$
declare who text; actor_role text; s public.dcs_colares_stock%rowtype; next_balance integer;
begin
 select full_name,role::text into who,actor_role from public.profiles where id=auth.uid() and active;
 if who is null or actor_role not in ('admin','manager','dcs','ceremonial') then raise exception 'Sem autorização'; end if;
 if p_kind in ('inicial','entrada','ajuste','devolucao','estorno') and actor_role not in ('admin','manager') then raise exception 'Movimentação reservada a gestor/administrador'; end if;
 if p_kind is null or p_kind not in ('inicial','entrada','ajuste','devolucao','entrega','retirada','estorno') or p_delta is null or abs(p_delta::bigint)>1000000 or nullif(trim(p_reason),'') is null then raise exception 'Movimentação inválida'; end if;
 if (p_kind='inicial' and p_delta<0) or (p_kind in ('entrada','devolucao') and p_delta<=0) or (p_kind in ('entrega','retirada') and (p_delta<>-1 or p_colar is null)) or (p_kind='estorno' and (p_delta<>1 or p_colar is null)) or (p_kind='ajuste' and p_delta=0) then raise exception 'Quantidade inválida'; end if;
 select * into s from public.dcs_colares_stock where id=1 for update;
 if p_kind='inicial' then
  if s.initialized_at is not null then raise exception 'Saldo inicial já registrado'; end if;
 elsif s.initialized_at is null then raise exception 'Informe o saldo inicial antes de movimentar'; end if;
 next_balance:=s.balance+p_delta;
 if next_balance<0 then raise exception 'Estoque insuficiente'; end if;
 update public.dcs_colares_stock set balance=next_balance,initialized_at=coalesce(initialized_at,clock_timestamp()),updated_at=clock_timestamp() where id=1;
 insert into public.dcs_colares_movements(colar_id,kind,delta,balance_before,balance_after,reason,actor_id,actor_name)
 values(p_colar,p_kind,p_delta,s.balance,next_balance,trim(p_reason),auth.uid(),who);
 return next_balance;
end; $$;
revoke all on function dcs_private.colar_move(text,integer,text,uuid) from public,anon,authenticated;
-- Narrow RPC for stock-only operations. Explicit role check also in the internal function.
create function public.dcs_colares_stock_move(p_kind text,p_delta integer,p_reason text)
returns integer language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or p_kind is null or p_kind not in ('inicial','entrada','ajuste','devolucao') then raise exception 'Operação inválida'; end if;
 return dcs_private.colar_move(p_kind,p_delta,p_reason,null);
end; $$;
revoke all on function public.dcs_colares_stock_move(text,integer,text) from public,anon,authenticated;
grant execute on function public.dcs_colares_stock_move(text,integer,text) to authenticated;
-- Trigger runs before the existing stamp (alphabetical order); transaction includes audit.
create function dcs_private.colares_physical() returns trigger language plpgsql security definer set search_path='' as $$
declare actor_role text; old_exit boolean; new_exit boolean; baseline timestamptz;
begin
 select p.role::text into actor_role from public.profiles p where p.id=auth.uid() and p.active;
 if actor_role is null or actor_role not in ('admin','manager','dcs','ceremonial') then raise exception 'Sem autorização'; end if;
 new_exit:=new.delivery in ('retirado','entregue');
 if tg_op='INSERT' then
  new.stock_counted:=false; new.historical_exit:=new.source_key is not null and new_exit;
  if new.source_key is null then
   if trim(new.process_number)='' or new.request_date is null then raise exception 'Informe processo e data de recebimento'; end if;
   if new_exit then raise exception 'Cadastre o processo antes da saída'; end if;
   if new.awaiting<>'' and new."authorization"<>'autorizado' then raise exception 'Aguardando saída exige aprovação'; end if;
  elsif actor_role not in ('admin','manager') then raise exception 'Importação restrita'; end if;
  return new;
 end if;
 new.stock_counted:=old.stock_counted;
 if nullif(trim(new.change_reason),'') is null then raise exception 'Informe o motivo da alteração'; end if;
 old_exit:=old.delivery in ('retirado','entregue');
 if not old_exit and new_exit then
  if new."authorization"<>'autorizado' or new.delivery_date is null or (new.delivery='retirado' and trim(new.recipient)='') then raise exception 'Aprovação, data e identificação de quem retirou são obrigatórias'; end if;
  if new.historical_exit then
   select initialized_at into baseline from public.dcs_colares_stock where id=1 for update;
   if actor_role not in ('admin','manager') or old.source_key is null or (baseline is not null and new.delivery_date>(baseline at time zone 'America/Sao_Paulo')::date) then raise exception 'Conferência histórica exige registro importado, gestor e data anterior ou igual à contagem inicial'; end if;
   new.stock_counted:=false;
  else
   perform dcs_private.colar_move(case when new.delivery='retirado' then 'retirada' else 'entrega' end,-1,new.change_reason,old.id);
   new.stock_counted:=true;
  end if; new.awaiting:='';
 elsif old_exit and not new_exit then
  if actor_role not in ('admin','manager') then raise exception 'Estorno reservado a gestores e administradores'; end if;
  if old.stock_counted then perform dcs_private.colar_move('estorno',1,new.change_reason,old.id); end if;
  new.stock_counted:=false; new.historical_exit:=false;
 elsif old_exit and new_exit then
  new.historical_exit:=old.historical_exit;
  if (new.delivery,new.delivery_date,new.recipient,new.delivery_method) is distinct from (old.delivery,old.delivery_date,old.recipient,old.delivery_method) and actor_role not in ('admin','manager') then raise exception 'Correção de saída reservada a gestores e administradores'; end if;
  if old.stock_counted and (new."authorization"<>'autorizado' or new.delivery_date is null or (new.delivery='retirado' and trim(new.recipient)='')) then raise exception 'Dados de saída inválidos'; end if;
 end if;
 if not new_exit then new.historical_exit:=false; end if;
 if new.awaiting<>'' and (new."authorization"<>'autorizado' or new_exit) then raise exception 'Aguardando saída exige aprovação'; end if;
 return new;
end; $$;
revoke all on function dcs_private.colares_physical() from public,anon,authenticated;
create trigger colares_physical before insert or update on public.dcs_colares for each row execute function dcs_private.colares_physical();
commit;
