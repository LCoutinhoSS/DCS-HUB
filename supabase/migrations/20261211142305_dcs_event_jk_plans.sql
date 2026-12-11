-- Already applied to the connected project on 2026-12-11 as 20261211142305.
create table public.event_jk_plans (
 event_id uuid primary key references public.events(id) on delete cascade,
 layout jsonb not null check (jsonb_typeof(layout)='object' and octet_length(layout::text)<=100000 and layout ?& array['active','seats','counts','presidency','drafts','overrides']),
 revision integer not null default 1 check (revision>0),
 updated_at timestamptz not null default now(),
 updated_by uuid not null default auth.uid()
);
alter table public.event_jk_plans enable row level security;
revoke all on public.event_jk_plans from public, anon, authenticated;
grant select on public.event_jk_plans to authenticated;
grant insert(event_id,layout) on public.event_jk_plans to authenticated;
grant update(layout) on public.event_jk_plans to authenticated;
create policy jk_read on public.event_jk_plans for select to authenticated using ((select public.is_member()) and exists(select 1 from public.events e where e.id=event_id));
create policy jk_insert on public.event_jk_plans for insert to authenticated with check ((select public.is_editor()) and updated_by=(select auth.uid()) and exists(select 1 from public.events e where e.id=event_id and e.status not in ('completed','canceled')));
create policy jk_update on public.event_jk_plans for update to authenticated using ((select public.is_editor()) and exists(select 1 from public.events e where e.id=event_id and e.status not in ('completed','canceled'))) with check ((select public.is_editor()) and updated_by=(select auth.uid()) and exists(select 1 from public.events e where e.id=event_id and e.status not in ('completed','canceled')));
create function public.dcs_jk_revision() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 new.revision=old.revision+1;
 new.updated_at=now();
 new.updated_by=auth.uid();
 return new;
end;
$$;
revoke execute on function public.dcs_jk_revision() from public, anon, authenticated;
create trigger jk_revision before update on public.event_jk_plans for each row execute function public.dcs_jk_revision();
