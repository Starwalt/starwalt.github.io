create schema if not exists starwalt_private;
revoke all on schema starwalt_private from public, anon, authenticated;
create table starwalt_private.owner_enrollment (
  singleton boolean primary key default true check(singleton),
  email text not null,
  code_hash text not null check(length(code_hash)=64),
  expires_at timestamptz not null,
  claimed_at timestamptz
);
create table public.starwalt_owner_members (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.starwalt_owner_members enable row level security;
revoke all on public.starwalt_owner_members from public, anon, authenticated;
grant select on public.starwalt_owner_members to authenticated;
grant select,insert on public.starwalt_owner_members to service_role;
create policy owner_members_self on public.starwalt_owner_members for select to authenticated using ((select auth.uid())=user_id);
create table public.starwalt_vault (
  user_id uuid primary key references public.starwalt_owner_members(user_id) on delete cascade default auth.uid(),
  ciphertext text not null check(octet_length(ciphertext) between 100 and 20000000),
  revision bigint not null default 1 check(revision>=1),
  updated_at timestamptz not null default now()
);
alter table public.starwalt_vault enable row level security;
revoke all on public.starwalt_vault from public, anon, authenticated;
grant select,insert,update on public.starwalt_vault to authenticated;
create policy vault_select on public.starwalt_vault for select to authenticated using ((select auth.uid())=user_id and exists(select 1 from public.starwalt_owner_members m where m.user_id=(select auth.uid())));
create policy vault_insert on public.starwalt_vault for insert to authenticated with check ((select auth.uid())=user_id and exists(select 1 from public.starwalt_owner_members m where m.user_id=(select auth.uid())) and revision=1);
create policy vault_update on public.starwalt_vault for update to authenticated using ((select auth.uid())=user_id and exists(select 1 from public.starwalt_owner_members m where m.user_id=(select auth.uid()))) with check ((select auth.uid())=user_id and exists(select 1 from public.starwalt_owner_members m where m.user_id=(select auth.uid())));
create function public.starwalt_claim_owner(p_hash text) returns text language sql security invoker set search_path='' as $$
  update starwalt_private.owner_enrollment set claimed_at=now() where singleton and code_hash=p_hash and expires_at>now() and claimed_at is null returning email;
$$;
revoke all on function public.starwalt_claim_owner(text) from public,anon,authenticated;
grant usage on schema starwalt_private to service_role;
grant select,update on starwalt_private.owner_enrollment to service_role;
grant execute on function public.starwalt_claim_owner(text) to service_role;

create table public.starwalt_enquiries (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 alias text not null check(char_length(alias) between 1 and 120),
 email text not null check(char_length(email) between 3 and 180),
 request_type text not null check(request_type in ('Business website','Digital marketing','AI and automation','Training','Customer support','Other')),
 message text not null check(char_length(message) between 1 and 1500),
 consent boolean not null check(consent),
 reviewed boolean not null default false
);
alter table public.starwalt_enquiries enable row level security;
revoke all on public.starwalt_enquiries from public,anon,authenticated;
grant select,delete on public.starwalt_enquiries to authenticated;
grant update(reviewed) on public.starwalt_enquiries to authenticated;
grant select,insert on public.starwalt_enquiries to service_role;
create policy inbox_read on public.starwalt_enquiries for select to authenticated using (exists(select 1 from public.starwalt_owner_members where user_id=(select auth.uid())));
create policy inbox_review on public.starwalt_enquiries for update to authenticated using (exists(select 1 from public.starwalt_owner_members where user_id=(select auth.uid()))) with check (exists(select 1 from public.starwalt_owner_members where user_id=(select auth.uid())));
create policy inbox_delete on public.starwalt_enquiries for delete to authenticated using (exists(select 1 from public.starwalt_owner_members where user_id=(select auth.uid())));
create function public.starwalt_receive_enquiry(p_alias text,p_email text,p_type text,p_message text) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(7821941);
 if not exists(select 1 from public.starwalt_owner_members) then return false; end if;
 if (select count(*) from public.starwalt_enquiries where created_at>now()-interval '24 hours')>=200 then return false; end if;
 insert into public.starwalt_enquiries(alias,email,request_type,message,consent) values(p_alias,p_email,p_type,p_message,true);
 return true;
end;
$$;
revoke all on function public.starwalt_receive_enquiry(text,text,text,text) from public,anon,authenticated;
grant execute on function public.starwalt_receive_enquiry(text,text,text,text) to service_role;