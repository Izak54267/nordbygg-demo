# Etapp 1 – verifiering av databaskoppling

Senast verifierad: 2026-12-07  
Miljö: GitHub Pages-demot och Supabase-projektet Nordbygg (`kjuqtkmrzoecfnzsxicw`, region `eu-north-1`). Endast fiktiva uppgifter.

## Resultat

| Kontroll | Resultat |
| --- | --- |
| GitHub-repo och gren | `Izak54267/nordbygg-demo`, standardgren `main`; anslutningen har läs- och skrivbehörighet. |
| Publicering | `molntest.html` laddas från GitHub Pages. GitHub Pages-builden för API-testknapparna slutfördes utan fel. |
| Supabase-projekt | Aktivt (`ACTIVE_HEALTHY`), Stockholm-regionen. |
| Testdata | Skapade företagen Fiktivt testföretag Alfa och Beta, två personalposter och fem fiktiva testärenden (tre för Alfa, två för Beta). Testkonton: `nordbygg-alfa@example.invalid` och `nordbygg-beta@example.invalid`. |
| RLS | Aktiverat för `companies`, `staff_members` och `cases`. Policies använder personalens `company_id` och `auth.uid()`. Personal kan läsa sin egen medlemsrad. `cases` har radregler för läsning, skapande, uppdatering och radering. Kolumnbehörigheter begränsar skapande till kund-/projektfält och uppdatering till status och anteckning. |
| Inloggning och datahämtning | Båda fiktiva kontona loggade in genom det publicerade molntestet i separata webbläsarflikar samtidigt. Alfa såg endast Alfas ärende; Beta såg endast Betas ärende. |
| Ärendeskapande | Molntestets autentiserade formulär skapade ett fiktivt altanärende per företag. Test av den nya serverfunktionen skapade ytterligare tre fiktiva ärenden (två hos Alfa, ett hos Beta). Databasen visar tre ärenden hos Alfa och två hos Beta, samtliga med status `Ny`. |
| REST-isolering | Molntestet körde faktiska HTTP-anrop som respektive autentiserat konto. I båda riktningarna nekades läsning av det andra företagets ärende (tomt resultat), skapande nekades och uppdatering gav inga rader. |
| Anonym REST-åtkomst | Testknappen skickade anrop utan användartoken. Både läsning och skapande nekades av Supabase REST API med HTTP `401`. Separat SQL-kontroll visade även att anon saknar tabellbehörigheter. |
| Utloggning | Molntestet återgick till inloggningsvyn. I kontrollen före utloggning fanns en Auth-session och en aktiv refresh-token; efter utloggning fanns noll sessioner och noll aktiva refresh-tokens för testkontot. Dessutom provades den gamla access-tokenen direkt mot Auth-endpointen efter utloggning; den avvisades med HTTP `403`. |
| Databasindex | Lade till migrationen `index_staff_members_company_id` med index på `staff_members.company_id`, som RLS- och företagsuppslag använder. |
| Säkerhetsråd | Supabase säkerhetsråd rapporterar en varning: skydd mot läckta lösenord är avstängt. Den inställningen behöver aktiveras och verifieras före produktionslansering. En tidigare prestandakontroll visade två oanvända index (`cases_company_idx` och `staff_members_company_id_idx`); följ upp indexnyttan när datavolymen ökar. |
| Testformulär och Edge Function | Publicerad Edge Function `submit-test-quote` (`ACTIVE`, version 2). Godkänt fiktivt anrop gav HTTP `201`; fel Origin gav `403`; ogiltiga/icke-fiktiva uppgifter, okänt företags-ID och ifyllt honeypot gav `400`. Funktionen använder en servernyckel från Supabase-miljön; inga administrativa nycklar finns i GitHub-filerna. | 
| Regional körning | Standardanrop kördes först i `us-east-2`. Formulärets Edge-anrop har därefter låsts till Frankfurt (`eu-central-1`) med `forceFunctionRegion`; ett fiktivt POST-anrop gav HTTP `201` och svarshuvudet `x-sb-edge-region: eu-central-1`. Det är EU-region, men inte bevis på GDPR-efterlevnad. | 
| Kostnader | Inga betalda AI-, betalnings- eller abonnemangstjänster aktiverade. Edge Functionen använder Supabases projektresurser och kvoter. |

## Återtest efter RLS- och privilegieändring (7 december 2026)

- Konsoliderade de parallella personal-/owner-reglerna till en regel per tabell/åtgärd. Supabase-varningen om flera permissive policies försvann.
- Lade till minsta nödvändiga SQL-privilegier: personal kan skapa ärenden endast med tillåtna kund-/projektkolumner och uppdatera endast `status` och `anteckning`. `id`, `created_at` och ändring av `company_id` är spärrade för personalrollen. Ärendena skyddas fortfarande av RLS.
- RLS-kontroller kördes i transaktioner med rollback och endast fiktiva värden: Beta såg 2 egna ärenden och Alfa såg 3 egna ärenden; Beta kunde inte se Alfas rader. CEO-ägarkontot såg båda företagen enligt tidigare uttryckligt behörighetsbeslut.
- Beta kunde skapa, uppdatera och radera inom sitt företag i transaktionella prov som rullades tillbaka. Försök att skapa i Alfa blockerades av RLS. Uppdateringsförsök mot Alfa påverkade 0 rader och raderingsförsök gav 0 rader. Slutlig beständig datamängd var oförändrad: Alfa 3, Beta 2.
- Post-testets Supabase-kontroll har inte längre varningar om dubbla permissive policies. Kvar finns läckta-lösenordsskydd (säkerhetsvarning; kräver Pro enligt aktuell Supabase-dokumentation) och ett oanvänt index (informationsnivå).

## Återstår

- Verifiera synkronisering från två fysiska enheter. Två samtidiga sessioner testades i separata flikar i samma webbläsare.
- Den befintliga offertblanketten i `index.html` använder fortfarande `localStorage`; den är inte ansluten till Supabase. Den separata `offert-test.html` är ett fiktivt testflöde, inte en produktionsblankett.
- GitHub Pages-builden för testformulärets commit (`3c2aa10`) slutfördes med resultat `success`. Den manuella webbläsarkontrollen fick 404 innan builden hann bli klar; formulärets livevisning öppnades inte på nytt efter framgångsrik build och är därför inte manuellt bekräftad.
- Test-Edge Function är publik (`verify_jwt=false`) eftersom formulärinskick inte kräver användarinloggning. Den är hårdkodad till de två fiktiva testföretagen och validerar endast fiktiva testvärden. Ett anrop utan `apikey` accepterades i testet; detta är dokumenterat och ska inte användas som produktionsskydd.
- Testfunktionens hastighetsgräns är minnesbaserad per Edge-instans (5 anrop/minut), vilket är ett grundskydd och inte en tillräcklig produktionslösning mot distribuerad spam.
- Produktionssäkerhet, GDPR-krav, gallring, export/radering, backup/återställning och juridiska avtal är inte verifierade.

Lösenorden genererades slumpmässigt och har inte lagts i repositoryt eller rapporten. Denna verifieringslogg är inte ett intyg om GDPR-efterlevnad eller produktionssäkerhet.
