-- Applied to the connected project on 2026-12-11. Do not reapply.
create table public.event_file_editors (
 event_id uuid not null references public.events(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 granted_by uuid not null default auth.uid(),
 granted_at timestamptz not null default now(),
 primary key(event_id,user_id)
);
alter table public.event_file_editors enable row level security;
revoke all on public.event_file_editors from public,anon,authenticated;
grant select,delete on public.event_file_editors to authenticated;
grant insert(event_id,user_id) on public.event_file_editors to authenticated;
create policy event_file_editors_read on public.event_file_editors for select to authenticated using (
 (select public.is_member()) and (user_id=(select auth.uid()) or exists(select 1 from public.events e where e.id=event_id and e.created_by=(select auth.uid())))
);
create policy event_file_editors_grant on public.event_file_editors for insert to authenticated with check (
 (select public.is_editor()) and granted_by=(select auth.uid()) and user_id<>(select auth.uid()) and
 exists(select 1 from public.events e where e.id=event_id and e.created_by=(select auth.uid()) and e.status not in ('completed','canceled')) and
 exists(select 1 from public.profiles p where p.id=user_id and p.active and p.role in ('admin','manager','dcs','ceremonial'))
);
create policy event_file_editors_revoke on public.event_file_editors for delete to authenticated using (
 (select public.is_editor()) and exists(select 1 from public.events e where e.id=event_id and e.created_by=(select auth.uid()))
);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('dcs-event-files','dcs-event-files',false,20971520,array['application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/pdf','text/plain','text/csv']);
create policy dcs_event_files_read on storage.objects for select to authenticated using (bucket_id='dcs-event-files' and name ~ '^[0-9a-f-]{36}/(script|roteiro|nominatas|prismas|outros)/[A-Za-z0-9][A-Za-z0-9_. -]{0,179}\.(docx?|pptx?|xlsx?|pdf|csv|txt)$' and (select public.is_member()) and exists(select 1 from public.events e where e.id::text=split_part(name,'/',1)));
create policy dcs_event_files_insert on storage.objects for insert to authenticated with check (bucket_id='dcs-event-files' and name ~ '^[0-9a-f-]{36}/(script|roteiro|nominatas|prismas|outros)/[A-Za-z0-9][A-Za-z0-9_. -]{0,179}\.(docx?|pptx?|xlsx?|pdf|csv|txt)$' and (select public.is_editor()) and exists(select 1 from public.events e where e.id::text=split_part(name,'/',1) and e.status not in ('completed','canceled') and (e.created_by=(select auth.uid()) or exists(select 1 from public.event_file_editors f where f.event_id=e.id and f.user_id=(select auth.uid())))));
create policy dcs_event_files_update on storage.objects for update to authenticated using (bucket_id='dcs-event-files' and name ~ '^[0-9a-f-]{36}/(script|roteiro|nominatas|prismas|outros)/[A-Za-z0-9][A-Za-z0-9_. -]{0,179}\.(docx?|pptx?|xlsx?|pdf|csv|txt)$' and (select public.is_editor()) and exists(select 1 from public.events e where e.id::text=split_part(name,'/',1) and e.status not in ('completed','canceled') and (e.created_by=(select auth.uid()) or exists(select 1 from public.event_file_editors f where f.event_id=e.id and f.user_id=(select auth.uid()))))) with check (bucket_id='dcs-event-files' and name ~ '^[0-9a-f-]{36}/(script|roteiro|nominatas|prismas|outros)/[A-Za-z0-9][A-Za-z0-9_. -]{0,179}\.(docx?|pptx?|xlsx?|pdf|csv|txt)$' and (select public.is_editor()) and exists(select 1 from public.events e where e.id::text=split_part(name,'/',1) and e.status not in ('completed','canceled') and (e.created_by=(select auth.uid()) or exists(select 1 from public.event_file_editors f where f.event_id=e.id and f.user_id=(select auth.uid())))));
create policy dcs_event_files_delete on storage.objects for delete to authenticated using (bucket_id='dcs-event-files' and name ~ '^[0-9a-f-]{36}/(script|roteiro|nominatas|prismas|outros)/[A-Za-z0-9][A-Za-z0-9_. -]{0,179}\.(docx?|pptx?|xlsx?|pdf|csv|txt)$' and (select public.is_editor()) and exists(select 1 from public.events e where e.id::text=split_part(name,'/',1) and e.status not in ('completed','canceled') and (e.created_by=(select auth.uid()) or exists(select 1 from public.event_file_editors f where f.event_id=e.id and f.user_id=(select auth.uid())))));
