-- Allow signed-in company staff and platform owners to edit only the
-- fields exposed by the current dashboard. RLS still enforces tenant scope.
grant update (status, anteckning) on public.cases to authenticated;