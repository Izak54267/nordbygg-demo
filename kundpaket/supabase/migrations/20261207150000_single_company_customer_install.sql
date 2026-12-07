-- One Supabase project per building company.
-- Public quote creation happens through the server-side Edge Function only.
create schema if not exists nordbygg_private;
revoke all on schema nordbygg_private from public, anon, authenticated;
grant usage on schema nordbygg_private to authenticated;

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200)
);

create table public.staff_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  active boolean not null default true
);

create table public.cases (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  namn text not null check (char_length(namn) between 1 and 150),
  kontakt text not null check (char_length(kontakt) between 1 and 200),
  ort text not null check (char_length(ort) between 1 and 150),
  typ text not null check (typ in ('Altanbygge','Husbygge','Badrumsrenovering','Köksrenovering','Tillbyggnad','Takrenovering','Övrigt')),
  projekt text not null check (char_length(projekt) between 1 and 4000),
  status text not null default 'Ny' check (status in ('Ny','Pågående','Klar')),
  anteckning text not null default '' check (char_length(anteckning) <= 10000),
  company_id uuid not null references public.companies(id) on delete cascade
);

create index staff_members_company_id_idx on public.staff_members(company_id);
create index cases_company_created_at_idx on public.cases(company_id, created_at desc);

create or replace function nordbygg_private.is_staff_for_company(p_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.staff_members as sm
    where sm.user_id = (select auth.uid())
      and sm.company_id = p_company_id
      and sm.active = true
  );
$$;

revoke all on function nordbygg_private.is_staff_for_company(uuid) from public, anon;
grant execute on function nordbygg_private.is_staff_for_company(uuid) to authenticated;

alter table public.companies enable row level security;
alter table public.staff_members enable row level security;
alter table public.cases enable row level security;

revoke all on public.companies from public, anon, authenticated;
revoke all on public.staff_members from public, anon, authenticated;
revoke all on public.cases from public, anon, authenticated;

grant select on public.companies to authenticated;
grant select on public.staff_members to authenticated;
grant select, delete on public.cases to authenticated;
grant update (status, anteckning) on public.cases to authenticated;

create policy company_member_read
on public.companies for select to authenticated
using (nordbygg_private.is_staff_for_company(id));

create policy staff_member_self_read
on public.staff_members for select to authenticated
using (user_id = (select auth.uid()));

create policy case_member_read
on public.cases for select to authenticated
using (nordbygg_private.is_staff_for_company(company_id));

create policy case_member_update
on public.cases for update to authenticated
using (nordbygg_private.is_staff_for_company(company_id))
with check (nordbygg_private.is_staff_for_company(company_id));

create policy case_member_delete
on public.cases for delete to authenticated
using (nordbygg_private.is_staff_for_company(company_id));
