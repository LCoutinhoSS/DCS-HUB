-- Controle de Colares do DCS HUB. Não contém dados da planilha.
-- Aplicar exclusivamente ao banco que contém os perfis do DCS HUB.
begin;
create schema if not exists dcs_private;
revoke all on schema dcs_private from public, anon, authenticated;

create table public.dcs_colares (
 id uuid primary key default gen_random_uuid(),
 period text not null check (length(period) between 1 and 40),
 year integer check (year between 1900 and 2200),
 request_date date,
 deputy text not null check (length(trim(deputy)) between 1 and 500),
 honoree text not null check (length(trim(honoree)) between 1 and 1000),
 process_number text not null default '' check (length(process_number)<=200),
 "authorization" text not null default 'pendente' check ("authorization" in ('pendente','autorizado','indeferido','cancelado','a_conferir')),
 delivery text not null default 'nao_entregue' check (delivery in ('nao_entregue','agendado','retirado','entregue','a_conferir')),
 delivery_date date,
 recipient text not null default '' check (length(recipient)<=500),
 delivery_method text not null default '' check (length(delivery_method)<=200),
 notes text not null default '' check (length(notes)<=20000),
 change_reason text not null default '' check (length(change_reason)<=2000),
 source_key text unique,
 source_sheet text,
 source_row integer,
 source_raw jsonb,
 phase_original text,
 status_original text,
 created_by uuid not null,
 created_at timestamptz not null default now(),
 updated_by uuid not null,
 updated_at timestamptz not null default now(),
 revision bigint not null default 1,
 check ((source_key is null and source_sheet is null and source_row is null and source_raw is null) or
 (source_key is not null and source_sheet is not null and source_row>0 and jsonb_typeof(source_raw)='array'))
);
create table public.dcs_colares_history (
 id bigint generated always as identity primary key,
 colar_id uuid not null references public.dcs_colares(id),
 actor_id uuid not null,
 actor_name text not null,
 occurred_at timestamptz not null default now(),
 action text not null check (action in ('importado','cadastrado','alterado','entrega')),
 revision bigint not null,
 before_data jsonb,
 after_data jsonb not null
);
create index dcs_colares_period_idx on public.dcs_colares(period);
create index dcs_colares_history_idx on public.dcs_colares_history(colar_id,revision desc);
alter table public.dcs_colares enable row level security;
alter table public.dcs_colares_history enable row level security;
revoke all on public.dcs_colares, public.dcs_colares_history from public, anon, authenticated;
grant select on public.dcs_colares, public.dcs_colares_history to authenticated;
grant insert(period,year,request_date,deputy,honoree,process_number,"authorization",delivery,delivery_date,recipient,delivery_method,notes,change_reason,source_key,source_sheet,source_row,source_raw,phase_original,status_original) on public.dcs_colares to authenticated;
grant update(period,year,request_date,deputy,honoree,process_number,"authorization",delivery,delivery_date,recipient,delivery_method,notes,change_reason) on public.dcs_colares to authenticated;

create policy colares_read on public.dcs_colares for select to authenticated
 using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.active));
create policy colares_insert on public.dcs_colares for insert to authenticated
 with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.active and p.role::text in ('admin','manager','dcs','ceremonial')));
create policy colares_update on public.dcs_colares for update to authenticated
 using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.active and p.role::text in ('admin','manager','dcs','ceremonial')))
 with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.active and p.role::text in ('admin','manager','dcs','ceremonial')));
create policy colares_history_read on public.dcs_colares_history for select to authenticated
 using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.active));

create function dcs_private.colares_stamp() returns trigger
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); actor_role text;
begin
 select p.role::text into actor_role from public.profiles p where p.id=actor and p.active;
 if actor is null or actor_role is null or actor_role not in ('admin','manager','dcs','ceremonial') then
  raise exception 'Perfil sem autorização para editar colares';
 end if;
 if tg_op='INSERT' then
  if new.source_key is not null and actor_role not in ('admin','manager') then raise exception 'Importação reservada a gestores e administradores'; end if;
  new.created_by:=actor; new.created_at:=clock_timestamp(); new.revision:=1;
 else
  new.created_by:=old.created_by; new.created_at:=old.created_at; new.revision:=old.revision+1;
  if new.source_key is distinct from old.source_key or new.source_raw is distinct from old.source_raw then raise exception 'Origem histórica imutável'; end if;
 end if;
 new.updated_by:=actor; new.updated_at:=clock_timestamp();
 return new;
end; $$;
create function dcs_private.colares_audit() returns trigger
language plpgsql security definer set search_path='' as $$
declare who text; act text; previous jsonb;
begin
 select p.full_name into who from public.profiles p where p.id=auth.uid() and p.active;
 if who is null then raise exception 'Não foi possível identificar o autor'; end if;
 if tg_op='INSERT' then act:=case when new.source_key is not null then 'importado' else 'cadastrado' end;
 else previous:=to_jsonb(old); act:=case when old.delivery is distinct from new.delivery or old.delivery_date is distinct from new.delivery_date or old.recipient is distinct from new.recipient or old.delivery_method is distinct from new.delivery_method then 'entrega' else 'alterado' end;
 end if;
 insert into public.dcs_colares_history(colar_id,actor_id,actor_name,action,revision,before_data,after_data)
 values(new.id,auth.uid(),who,act,new.revision,previous,to_jsonb(new));
 return new;
end; $$;
revoke all on function dcs_private.colares_stamp(), dcs_private.colares_audit() from public, anon, authenticated;
create trigger colares_stamp before insert or update on public.dcs_colares for each row execute function dcs_private.colares_stamp();
create trigger colares_audit after insert or update on public.dcs_colares for each row execute function dcs_private.colares_audit();
commit;
