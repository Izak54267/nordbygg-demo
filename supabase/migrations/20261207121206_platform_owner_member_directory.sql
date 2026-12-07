create policy platform_owner_read_all_members
on public.platform_members
for select
to authenticated
using (nordbygg_private.is_platform_owner());