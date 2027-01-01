begin;
create table public.starwalt_wa_inbox (
 id uuid primary key default gen_random_uuid(),
 message_id text not null unique check(char_length(message_id) between 1 and 250),
 source text not null check(source in ('whatsapp','test')),
 phone text check(phone is null or phone ~ '^[0-9]{7,15}$'),
 received_at timestamptz not null,
 created_at timestamptz not null default now(),
 body text not null check(char_length(body) between 1 and 3000),
 language text not null check(language in ('en','ta')),
 service text not null check(service in ('Website','Marketing','AI automation','Training','Support','General','Opt out')),
 draft text not null check(char_length(draft)<=3000),
 quote_inr numeric(12,2) check(quote_inr > 0 and quote_inr <= 10000000),
 quote_scope text check(char_length(quote_scope)<=1000),
 status text not null default 'pending' check(status in ('pending','approved','declined','sending','sent','delivery_unknown','opted_out')),
 approved_at timestamptz,
 approved_by uuid,
 outbound_id text,
 check ((source='test' and phone is null) or (source='whatsapp' and phone is not null))
);
create index starwalt_wa_inbox_created_idx on public.starwalt_wa_inbox(created_at desc);
create index starwalt_wa_inbox_phone_idx on public.starwalt_wa_inbox(phone, received_at desc) where phone is not null;
alter table public.starwalt_wa_inbox enable row level security;
revoke all on public.starwalt_wa_inbox from public, anon, authenticated;
grant select on public.starwalt_wa_inbox to authenticated;
grant select,insert,update,delete on public.starwalt_wa_inbox to service_role;
create policy starwalt_wa_owner_read on public.starwalt_wa_inbox for select to authenticated
using (exists(select 1 from public.starwalt_owner_members m where m.user_id=(select auth.uid())));
commit;