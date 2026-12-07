create schema if not exists nordbygg_private;
revoke all on schema nordbygg_private from public, anon, authenticated;
grant usage on schema nordbygg_private to authenticated;

create table if not exists public.platform_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  login_name text not null unique
    check (login_name = lower(login_name) and login_name ~ '^[a-z0-9][a-z0-9._-]{1,31}$'),
  role text not null default 'employee'
    check (role in ('owner', 'employee')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.platform_members enable row level security;
revoke all on table public.platform_members from public, anon, authenticated;
grant select on table public.platform_members to authenticated;
grant all on table public.platform_members to service_role;

create policy platform_member_self_or_owner_read
on public.platform_members
for select
to authenticated
using (user_id = (select auth.uid()));

create or replace function nordbygg_private.is_platform_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.platform_members as pm
    where pm.user_id = (select auth.uid())
      and pm.role = 'owner'
      and pm.active = true
  );
$$;

revoke all on function nordbygg_private.is_platform_owner() from public, anon;
grant execute on function nordbygg_private.is_platform_owner() to authenticated;

create policy platform_owner_read_companies
on public.companies
for select
to authenticated
using (nordbygg_private.is_platform_owner());

create policy platform_owner_read_staff
on public.staff_members
for select
to authenticated
using (nordbygg_private.is_platform_owner());

create policy platform_owner_read_cases
on public.cases
for select
to authenticated
using (nordbygg_private.is_platform_owner());

create policy platform_owner_insert_cases
on public.cases
for insert
to authenticated
with check (nordbygg_private.is_platform_owner());

create policy platform_owner_update_cases
on public.cases
for update
to authenticated
using (nordbygg_private.is_platform_owner())
with check (nordbygg_private.is_platform_owner());

create policy platform_owner_delete_cases
on public.cases
for delete
to authenticated
using (nordbygg_private.is_platform_owner());