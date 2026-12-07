# Etapp 1 – verifiering av databaskoppling

Senast verifierad: 2026-12-07  
Miljö: GitHub Pages-demot och Supabase-projektet Nordbygg (`kjuqtkmrzoecfnzsxicw`, region `eu-north-1`). Endast fiktiva uppgifter.

## Resultat

| Kontroll | Resultat |
| --- | --- |
| GitHub-repo och gren | `Izak54267/nordbygg-demo`, standardgren `main`; anslutningen har läs- och skrivbehörighet. |
| Publicering | `molntest.html` laddas från GitHub Pages och visar inloggningsformuläret. |
| Supabase-projekt | Aktivt (`ACTIVE_HEALTHY`), Stockholm-regionen. |
| Testdata | Skapade företagen Fiktivt testföretag Alfa och Beta, två personalposter och två testärenden – ett per företag. Testkonton: `nordbygg-alfa@example.invalid` och `nordbygg-beta@example.invalid`. |
| RLS | Aktiverat för `companies`, `staff_members` och `cases`. Policies använder personalens `company_id` och `auth.uid()`. Personal kan läsa sin egen medlemsrad. `cases` har radregler för läsning, skapande, uppdatering och radering. Kolumnbehörigheter begränsar skapande till kund-/projektfält och uppdatering till status och anteckning. |
| Inloggning och datahämtning | Båda fiktiva kontona loggade in genom det publicerade molntestet i separata webbläsarflikar samtidigt. Alfa såg endast Alfas ärende; Beta såg endast Betas ärende. |
| Ärendeskapande | Molntestets autentiserade formulär skapade ett fiktivt altanärende för vardera företaget. Databasen visar ett ärende per företags-ID, båda med status `Ny`. |
| Utloggning | Molntestet återgick till inloggningsvyn och visade ”Utloggad lokalt” för båda kontona. Serverns token-revokering verifierades inte separat. |
| Nekade försök | Under transaktioner med rollen `authenticated` och respektive användar-ID returnerade riktad läsning av det andra företagets ärende 0 rader. Uppdateringsförsök returnerade inga rader. Betas försök att skapa ett ärende med Alfas företags-ID nekades med RLS-fel `42501`. |
| Anonym åtkomst | `has_table_privilege` returnerade `false` för anon-läsning av alla tre tabeller och anon-skapande av ärenden. En läsning under Postgres-rollen `anon` nekades med `42501`. Dessa direkta negativa försök kördes via SQL-rollen; motsvarande HTTP-anrop mot REST API har ännu inte provats. |
| Databasindex | Lade till migrationen `index_staff_members_company_id` med index på `staff_members.company_id`, som RLS- och företagsuppslag använder. |
| Säkerhetsråd | Supabase-issues rapporterar inga säkerhets- eller hälsoproblem. Prestandakontrollen visar två oanvända index: `cases_company_idx` och `staff_members_company_id_idx`. Tabellerna är små; belastning och indexnytta behöver följas upp när volymen ökar. |
| Kostnader | Inga betalda tjänster aktiverade. |

## Återstår

- Verifiera synkronisering från två fysiska enheter. Två samtidiga sessioner testades i separata flikar i samma webbläsare.
- Prova motsvarande otillåtna anrop direkt över HTTP mot REST API.
- Kontrollera separat att Supabase Auth återkallar token vid utloggning.
- Den publika offertblanketten i `index.html` använder fortfarande `localStorage`; den är inte ansluten till Supabase.
- Produktionssäkerhet, GDPR-krav, gallring, export/radering, backup/återställning och juridiska avtal är inte verifierade.

Lösenorden genererades slumpmässigt och har inte lagts i repositoryt eller rapporten. Denna verifieringslogg är inte ett intyg om GDPR-efterlevnad eller produktionssäkerhet.
