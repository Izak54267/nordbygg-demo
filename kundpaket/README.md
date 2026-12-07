# Nordbygg – kundägd installation (startpaket)

**Status: utvecklingsmall. Inte säkerhetsgranskad eller godkänd för skarp insamling av personuppgifter.**

Målet med detta paket är att varje byggföretag får en egen kopia av webbplatskoden, hostingen, domänen och Supabase-projektet. Kundens kundärenden ska lagras i kundens eget Supabase-projekt, inte i Nordbyggs testprojekt. Nordbyggs centrala demodatabas används inte av detta paket.

## Ansvar och dataplats

Byggföretaget konfigurerar och driver sin installation och bestämmer själv hur kundförfrågningar används. Den faktiska GDPR-rollen avgörs dock av vem som i praktiken bestämmer ändamål och medel. Om Nordbygg får åtkomst till kundärenden genom support, drift eller annan tjänst måste rollerna bedömas igen. Se IMY:s vägledning om [personuppgiftsansvariga och personuppgiftsbiträden](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/personuppgiftsansvariga-och-personuppgiftsbitraden/).

## Paketets delar

- `public/widget.html` och `public/widget.js`: offertwidget som kunden hostar på sin egen webbplats.
- `public/kontrollpanel.html`: personalpanel konfigurerad för kundens Supabase-projekt.
- `public/integritet.html`: tydligt markerad policystrukturmall som kunden måste färdigställa och granska.
- `public/config.example.js`: mall för publika projektinställningar. Kopiera till `config.js`.
- `supabase/migrations/20261207150000_single_company_customer_install.sql`: starttabeller, RLS och minsta behörigheter för en företagsinstallation.
- `supabase/functions/submit-quote/index.ts`: serverfunktion för validerad inskickning.

## Installationsordning

1. Kunden skapar ett eget GitHub-repo eller väljer egen webbhost och eget domännamn. Kunden kontrollerar publicering, TLS och DNS.
2. Kunden skapar ett eget Supabase-projekt i sitt eget konto och väljer region, plan och avtal själv.
3. Kör SQL-migrationen i kundens projekt. Den skapar ett enda byggföretag per installation, personalposter, ärendetabell och RLS.
4. Skapa en företagsrad via kundens Supabase SQL Editor och spara ID:t som visas:
   ```sql
   insert into public.companies (name) values ('Kundens byggföretag') returning id;
   ```
5. Skapa personalens Auth-konton i kundens Supabase Auth. Lägg varje Auth-ID i `staff_members` med företagets ID:
   ```sql
   insert into public.staff_members (user_id, company_id) values ('AUTH_USER_UUID', 'COMPANY_UUID');
   ```
   Spara aldrig lösenord i koden.
6. Kopiera `config.example.js` till `public/config.js` och fyll i kundens Supabase URL, publishable key, företagets UUID och den egna integritetssidan.
7. Ändra CSP-raden i HTML-filerna så `connect-src` innehåller endast kundens exakta Supabase-värd.
8. Deploya Edge Functionen till kundens Supabase. Sätt serverhemligheterna `ALLOWED_ORIGINS` (exakta HTTPS-origins, kommaseparerade) och `NORD_BYGG_COMPANY_ID`. Konfigurationen `supabase/config.toml` anger `verify_jwt=false` endast för den publika offertfunktionen. Supabase injicerar servernycklar; använd dem endast i funktionen.
9. Host widgeten på kundens domän. Kunden kan lägga till den på sin webbplats med:
   
   ```html
   <iframe src="https://KUNDENS-DOMÄN/widget.html" title="Skicka en offertförfrågan" loading="lazy" referrerpolicy="no-referrer" style="width:100%;max-width:440px;height:760px;border:0;border-radius:18px"></iframe>
   ```

10. Testa först med fiktiva uppgifter: anonym REST-läsning ska nekas, personal ska bara se kundens projekt, export/radering och gallring ska provas. Publicera inte formuläret för riktiga kunder innan punkterna i avsnittet nedan är klara.

## Säkerhetsgränser innan skarp drift

Den här mallen saknar ännu uthålligt anti-spam/rate-limit-skydd, automatiserad gallring, incidentflöde, backuptest, fullständig export/raderingsprocess, juridisk granskning och kundspecifik integritetspolicy. CORS/Origin-kontroll är inte autentisering och kan förfalskas av en icke-webbläsarklient. Kunden måste komplettera skydd mot automatiserade inskick och granska sin konfiguration innan offentlig lansering.

Använd aldrig Supabase secret/service-role-nyckeln i `config.js`, webbsidans JavaScript eller Git. Denna nyckel kringgår RLS. Endast Supabase publishable key får finnas i webbläsarkod, tillsammans med korrekt RLS och minsta behörighet. Lägg hemligheter i Supabase Edge Function secrets.

## Support utan åtkomst till kundärenden

Nordbygg får aldrig åtkomst till kundens ärenden eller databas vid support. Kunden äger hosting, Supabase-konto och nycklar. Felsökning sker med fiktiva testdata och sanerade felkoder; Nordbygg levererar instruktioner eller kodändringar som kunden själv tillämpar. Se [SUPPORTMODELL.md](SUPPORTMODELL.md). Skicka aldrig kundregister, loggar med ärendetext, autentiseringstoken eller nycklar till Nordbygg.

## GDPR och avtal

Kunden behöver sin egen integritetsinformation, rättslig grund, lagringstid/gallring, rutiner för registrerades rättigheter, incidenthantering och leverantörsgranskning. Nordbygg ska inte publicera en färdig policy för kundens räkning i detta paket. Om Nordbygg senare får åtkomst till kunddata, tar emot loggar eller driftar backend måste rollfördelning och avtal utredas innan det sker.

## Driftmodell

Varje kund äger och betalar för sin egen webbhosting/domän och sitt eget Supabase-projekt. Nordbyggs centrala Supabase-projekt används bara för fiktiva utvecklingstester. Paketet har ingen AI, betalningsintegration eller extern analys. Kostnad/planval görs av kunden direkt hos sina valda leverantörer.

Det här är en teknisk startmall, inte ett juridiskt utlåtande eller en garanti om GDPR-efterlevnad.
