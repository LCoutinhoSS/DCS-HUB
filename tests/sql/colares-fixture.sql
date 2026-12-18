-- ONLY run against the disposable CI database. Never run on production.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth to authenticated,anon;
grant execute on function auth.uid() to authenticated,anon;
create table public.profiles(id uuid primary key,full_name text not null,role text not null,active boolean not null);
insert into public.profiles values
('00000000-0000-0000-0000-000000000001','Gestor Teste','manager',true),
('00000000-0000-0000-0000-000000000002','Servidor Teste','ceremonial',true),
('00000000-0000-0000-0000-000000000003','Leitor Teste','reader',true),
('00000000-0000-0000-0000-000000000004','Inativo Teste','manager',false);
grant select on public.profiles to authenticated;
