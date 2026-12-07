# Nordbygg

Nordbygg utvecklas som en digital kundmottagning och ett lättviktigt kundärendesystem för svenska byggföretag.

## Aktiva sidor

- Publik information: https://izak54267.github.io/nordbygg-demo/
- Fiktiv lokal demo: https://izak54267.github.io/nordbygg-demo/demo.html
- Testformulär (endast fiktiva värden): https://izak54267.github.io/nordbygg-demo/offert-test.html
- Företagskontrollpanel: https://izak54267.github.io/nordbygg-demo/kontrollpanel.html
- CEO administration: https://izak54267.github.io/nordbygg-demo/admin.html
- Integritets- och dataskyddsstatus: https://izak54267.github.io/nordbygg-demo/integritet.html
- GDPR-arbetsdokument: https://izak54267.github.io/nordbygg-demo/GDPR-ARBETSDOKUMENT.md

## Kundägd installationsmall

En separat startmall finns i [kundpaket/](https://github.com/Izak54267/nordbygg-demo/tree/main/kundpaket). Den är tänkt att installeras på kundens egen webbplats med kundens eget Supabase-projekt. Central demo och testdatabas är fortsatt avskilda och innehåller endast fiktiva testdata. Nordbyggs supportmodell ger inte Nordbygg åtkomst till kundernas ärenden eller kundägda Supabase-projekt. Kundpaketet är en utvecklingsmall; det är inte säkerhetsgranskat eller godkänt för skarp insamling.

## Teknik

- Statisk webbpublicering via GitHub Pages.
- Supabase Auth, Postgres med Row Level Security och Edge Functions.
- Företagspersonalens behörighet kommer från `staff_members` och kontrolleras per företag av RLS.
- CEO-roll hanteras separat i `platform_members`; behörigheten ger plattformsägaren bred åtkomst till företagsärenden.
- Webbsidor använder endast Supabases publishable key. Administrativa nycklar används server-side och får aldrig läggas i klientkod.

## Test- och lanseringsgräns

Använd endast fiktiva kunduppgifter. Den lokala demon sparar testärenden i webbläsaren. Molnformuläret är låst till två fiktiva testföretag. Företagskontrollpanel och CEO-panel är tekniskt anslutna men inte godkända för skarp drift.

Det finns ännu ingen färdig kundregistrering, företagsspecifik publik mottagningsadress, notistjänst, riktig AI, abonnemang/betalning eller juridiskt granskat dataskyddspaket. Riktig AI och betalning kräver separat kostnadsgodkännande. Läs [RELEASE-STATUS.md](RELEASE-STATUS.md) och [integritets- och dataskyddsstatus](https://izak54267.github.io/nordbygg-demo/integritet.html) före vidare test.

## Databasfiler

Supabase migrationer och Edge Function-källkod ligger i `supabase/`. Deployade funktioner och RLS ska granskas mot dessa filer efter varje schemaändring.
