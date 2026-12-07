-- Staff may create a case only for a company they belong to. RLS checks
-- company_id; column grants keep database-generated identity/timestamp fields
-- and all dashboard edit fields tightly controlled.
grant insert (company_id, namn, kontakt, ort, typ, projekt, status, anteckning)
on public.cases to authenticated;