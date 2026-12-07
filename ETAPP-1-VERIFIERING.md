# Etapp 1 – verifiering av databaskoppling

Senast verifierad: 2026-12-07  
Miljö: GitHub Pages-demot och Supabase-projektet Nordbygg (`kjuqtkmrzoecfnzsxicw`, region `eu-north-1`). Endast fiktiva uppgifter.

## Resultat

| Kontroll | Resultat |
| --- | --- |
| GitHub-repo och gren | `Izak54267/nordbygg-demo`, standardgren `main`; anslutningen har läs- och skrivbehörighet. |
| Publicering | `molntest.html` laddas från GitHub Pages och visar inloggningsformuläret. |
| Supabase-projekt | Aktivt (`ACTIVE_HEALTHY`), Stockholm-regionen. |
| Databasschema | `companies`, `staff_members` och `cases) finns. RLS är aktiverat för samtliga. |
| Data | Alla tre tabeller rapporterar noll rader. Inga testföretag, personalposter eller testärenden har skapats. |
| Anonym åtkomst | Inga tabellbehörigheter för rollen `anon` eller `public` hittades i `information_schema.role_table_grants`. Policies gäller `authenticated`. Detta är en kontroll av databasmetadata; ett HTTP-anrop mot REST API har ännu inte provats. |
| Personalåtkomst | Policies begränsar företag och ärenden via `staff_members.company_id` och `auth.uid()`. Personal kan läsa sin egen medlemsrad. `cases` har radregler för läsning, skapande, uppdatering och radering. Kolumnbehörigheter begränsar skapande till kund-/projektfält och uppdatering till status och anteckning. |
| Säkerhetsråd | Supabase-issues rapporterar inga säkerhets- eller hälsoproblem. Två informationsnivå-varningar gäller prestanda: saknat index på `staff_members.company_id` och oanvänt index på `cases.company_id`. |
| Kostnader | Inga betalda tjänster aktiverade. |

## Blockerat / ej verifierat

GitHub- ja Supabase-anslutningarna ger åtkomst till repository och databasschemat, men de tillgängliga Supabase-verktygen exponerar ingen hantering av Auth-användare. Därför har inga lösenord eller användarkonton skapats. Utan två Auth-användare och deras `staff_members`-kopplingar går det inte att verifiera inloggning, utloggning, ärendeskrivning, synkronisering mellan enheter eller isolering mellan två företag genom faktiska användar-API-anrop.

Molntestets inloggningsgränssnitt finns publicerat, men detta bekräftar inte att Auth eller RLS fungerar i verkliga API-anrop. Den publika offertblanketten i `index.html` använder fortfarande `localStorage`; den är inte ansluten till Supabase.

## Nästa steg

1. Skapa två Auth-användare för fiktiva företag via ett säkert Auth-administrationsflöde och koppla varje användare till sitt företag.
2. Kör autentiserade och anonyma API-tester: läsa, skapa, uppdatera och radera inom samma företag; neka åtkomst mellan företag och från anon.
3. Verifiera samma ärenden från två separata sessioner/enheter och testa utloggning.
4. Anslut offertflödet först när rätt företagstilldelning, serversidevalidering och skydd mot spam är implementerade.

Det här dokumentet är en verifieringslogg, inte ett intyg om GDPR-efterlevnad eller produktionssäkerhet.
