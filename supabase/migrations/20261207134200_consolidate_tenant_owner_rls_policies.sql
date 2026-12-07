-- Consolidate equivalent tenant and platform-owner RLS policies.
-- Access semantics are unchanged: each former PERMISSIVE policy was OR'ed
-- with its counterpart by Postgres. This expresses the same conditions once.
create policy company_read_or_platform_owner
on public.companies
for select
to authenticated
using (
  id in (
    select sm.company_id
    from public.staff_members as sm
    where sm.user_id = (select auth.uid())
  )
  or nordbygg_private.is_platform_owner()
);

create policy staff_self_or_platform_owner_read
on public.staff_members
for select
to authenticated
using (
  user_id = (select auth.uid())
  or nordbygg_private.is_platform_owner()
);

create policy platform_member_self_or_owner_read
on public.platform_members
for select
to authenticated
using (
  user_id = (select auth.uid())
  or nordbygg_private.is_platform_owner()
);

create policy cases_staff_or_platform_owner_read
on public.cases
for select
to authenticated
using (
  company_id in (
    select sm.company_id
    from public.staff_members as sm
    where sm.user_id = (select auth.uid())
  )
  or nordbygg_private.is_platform_owner()
);

create policy cases_staff_or_platform_owner_insert
on public.cases
for insert
to authenticated
with check (
  company_id in (
    select sm.company_id
    from public.staff_members as sm
    where sm.user_id = (select auth.uid())
  )
  or nordbygg_private.is_platform_owner()
);

create policy cases_staff_or_platform_owner_update
on public.cases
for update
to authenticated
using (
  company_id in (
    select sm.company_id
    from public.staff_members as sm
    where sm.user_id = (select auth.uid())
  )
  or nordbygg_private.is_platform_owner()
)
with check (
  company_id in (
    select sm.company_id
    from public.staff_members as sm
    where sm.user_id = (select auth.uid())
  )
  or nordbygg_private.is_platform_owner()
);

create policy cases_staff_or_platform_owner_delete
on public.cases
for delete
to authenticated
using (
  company_id in (
    select sm.company_id
    from public.staff_members as sm
    where sm.user_id = (select auth.uid())
  )
  or nordbygg_private.is_platform_owner()
);

drop policy company_read on public.companies;
drop policy platform_owner_read_companies on public.companies;
drop policy staff_self on public.staff_members;
drop policy platform_owner_read_staff on public.staff_members;
drop policy platform_member_self_or_owner_read on public.platform_members;
drop policy platform_owner_read_all_members on public.platform_members;
drop policy staff_read on public.cases;
drop policy platform_owner_read_cases on public.cases;
drop policy staff_insert on public.cases;
drop policy platform_owner_insert_cases on public.cases;
drop policy staff_update on public.cases;
drop policy platform_owner_update_cases on public.cases;
drop policy staff_delete on public.cases;
drop policy platform_owner_delete_cases on public.cases;
