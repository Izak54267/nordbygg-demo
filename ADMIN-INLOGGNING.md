# Nordbygg Admin – inloggning och behörighet

Senast verifierad: 2026-12-07. Endast fiktiva kundärenden har använts.

## Upplägg

- Administratörssidan ligger i `admin.html`; ingen självregistrering finns.
- Inloggning använder användarnamn och lösenord. Internt översätts användarnamnet till en icke-levererbar Auth-identitet under `@accounts.nordbygg.invalid`. Ingen e-post skickas.
- `public.platform_members` skiljer Nordbyggs plattformsroller från byggföretagens `staff_members`. Tillåtna roller är `owner` och `employee`; användaren kan inte tilldela sig själv en roll.
- En aktiv `owner` kan via RLS läsa alla företagsnamn, personalposter och kundärenden. Ändringar i kundärenden är fortfarande begränsade av befintliga kolumnbehörigheter.
- Anställda får individuella Auth-konton med rollen `employee`. Den rollen ger inte automatiskt åtkomst till byggföretagens kundregister.
- Edge Function `manage-platform-user` kräver giltig JWT och kontrollerar CEO-rollen mot databasen. Bara en aktiv owner kan skapa eller återställa medarbetarkonton. Slumpade tillfälliga lösenord returneras en gång; ingen e-post används.
- Användarnamn, roller och behörigheter lagras inte i JWT-metadata. Sessionsuppgifter sparas endast i sidans minne.

## Databas och säkerhet

- RLS är aktiverat på `platform_members`.
- Den första owner-raden kan inte skapas från webbläsaren. Tabellen saknar klientskrivbehörighet; seedning görs separat efter att Auth-kontot har skapats.
- Owner-kontrollen finns i schemat `nordbygg_private`, som inte är exponerat i Data API. Funktionen använder `auth.uid()`, tom `search_path` och har inte EXECUTE-behörighet för `anon`.
- De ursprungliga byggföretagens RLS-regler är kvar. Test med Betas Auth-ID gav 1 företag, 2 egna ärenden och 0 plattformsmedlemsrader.
- Oautentiserat anrop till `manage-platform-user` nekades med HTTP 401. Supabas säkerhetsråd visar fortsatt en varning: skydd mot läckta lösenord är avstängt.

## Begränsningar och återstår

- CEO Auth-konto och owner-rad är skapade. Supabase visar kontot som bekräftat. Ett RLS-simulerat owner-anrop såg 2 företag, 2 personalposter, 5 testärenden och 1 plattformsmedlem. En simulerad Beta-session såg 1 företag, 1 personalpost, 2 ärenden och 0 plattformsmedlemmar. Kontot har ännu ingen registrerad första inloggning i Auth, så webbläsarinloggningen är inte verifierad; lösenordet hanteras endast av CEO.
- CEO-inloggningen använder ett internt alias, inte en riktig e-postadress. Därför finns ingen e-postbaserad lösenordsåterställning; CEO kan byta sitt lösenord efter inloggning och återställa medarbetares lösenord.
- Medarbetarkonton kan logga in men får ingen särskild arbetsyta utöver konto- och lösenordshantering än. Självregistrering är avstängd.
- CEO får bred åtkomst till företags- och kunduppgifter. Den åtkomsten ska ingå i Nordbyggs dokumenterade personuppgifts- och behörighetsmodell innan kunddrift.
- Detta är inte ett intyg om produktionssäkerhet eller GDPR-efterlevnad.
