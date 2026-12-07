# Etapp 1 – verifiering av databaskoppling

Senast verifierad: 2026-12-07  
Miljö: GitHub Pages-demot och Supabase-projektet Nordbygg (`kjuqtkmrzoecfnzsxicw`, region `eu-north-1`). Endast fiktiva uppgifter.

## Resultat

| Kontroll | Resultat |
| --- | --- |
| GitHub-repo och gren | `Izak54267/nordbygg-demo`, standardgren `main`; anslutningen har läs- och skrivbehörighet. |
| Publicering | `molntest.html` laddas från GitHub Pages. GitHub Pages-builden för API-testknapparna slutfördes utan fel. |
| Supabase-projekt | Aktivt (`ACTIVE_HEALTHY`), Stockholm-regionen. |
| Testdata | Skapade företagen Fiktivt testföretag Alfa och Beta, två personalposter och två testärenden – ett per företag. Testkonton: `nordbygg-alfa@example.invalid` och `nordbygg-beta@example.invalid`. |
| RLS | Aktiverat för `companies`, `staff_members` och `cases`. Policies använder personalens `company_id` och `auth.uid()`. Personal kan läsa sin egen medlemsrad. `cases` har radregler för läsning, skapande, uppdatering och radering. Kolumnbehörigheter begränsar skapande till kund-/projektfält och uppdatering till status och anteckning. |
| Inloggning och datahämtning | Båda fiktiva kontona loggade in genom det publicerade molntestet i separata webbläsarflikar samtidigt. Alfa såg endast Alfas ärende; Beta såg endast Betas ärende. |
| Ärendeskapande | Molntestets autentiserade formulär skapade ett fiktivt altanärende för vardera företaget. Databasen visar ett ärende per företags-ID, båda med status `Ny`. Inga test- eller probeärenden utöver dessa två finns kvar. |
| REST-isolering | Molntestet körde faktiska HTTP-anrop som respektive autentiserat konto. I båda riktningarna nekades läsning av det andra företagets ärende (tomt resultat), skapande nekades och uppdatering gav inga rader. |
| Anonym REST-åtkomst | Testknappen skickade anrop utan användartoken. Både läsning och skapande nekades av Supabase REST API med HTTP `401`. Separat SQL-kontroll visade även att anon saknar tabellbehörigheter. |
| Utloggning | Molntestet återgick till inloggningsvyn. I kontrollen före utloggning fanns en Auth-session och en aktiv refresh-token; efter utloggning fanns noll sessioner och noll aktiva refresh-tokens för testkontot. Detta verifierar serverns sessions-/refresh-tokenradering; att en redan utfärdad access-JWT avvisas innan utgångstid testades inte. |
| Databasindex | Lade till migrationen `index_staff_members_company_id` med index på `staff_members.company_id`, som RLS- och företagsuppslag använder. |
| Säkerhetsråd | Supabase-issues rapporterar inga säkerhets- eller hälsoproblem. Prestandakontrollen visar två oanvända index: `cases_company_idx` och `staff_members_company_id_idx`. Tabellerna är små; belastning och indexnytta behöver följas upp när volymen ökar. |
| Kostnader | Inga betalda tjänster aktiverade. |

## Återstår

- Verifiera synkronisering från två fysiska enheter. Två samtidiga sessioner testades i separata flikar i samma webbläsare.
- Verifiera om en redan utfärdad access-JWT avvisas av API:t efter utloggning och före dess utgångstid.
- Den publika offertblanketten i `index.html` använder fortfarande `localStorage`; den är inte ansluten till Supabase.
- Produktionssäkerhet, GDPR-krav, gallring, export/radering, backup/återställning och juridiska avtal är inte verifierade.

Lösenorden genererades slumpmässigt och har inte lagts i repositoryt eller rapporten. Denna verifieringslogg är inte ett intyg om GDPR-efterlevnad eller produktionssäkerhet.
