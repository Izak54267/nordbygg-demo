# Nordbygg – aktiv release

Senast uppdaterad: 2026-12-07. Alla testdata ska vara fiktiva.

## I den publicerade releasen

- Svensk publik landningssida med länkar till demonstration, företagsinloggning och dataskyddsstatus.
- Lokal demo med simulerad chat och webbläsarlagring, tydligt avskild från molnflödena.
- Supabase-kopplad företagskontrollpanel för Auth-anslutna testkonton. Den har sök, status-/projekttypfilter, kundhistorik, interna anteckningar, CSV-export, statusuppdatering och radering.
- CEO-administration med egen plattformsroll, listning över företag/ärenden/medlemmar och hantering av medarbetarkonton.
- Avgränsat fiktivt offerttest via Edge Function för testföretag Alfa och Beta.
- Integritets- och dataskyddsstatus sida som uttryckligen inte utger sig för att vara en färdig policy.

## Verifierat

- GitHub-repo `Izak54267/nordbygg-demo`, gren `main`; webb- och dokumentationsändringarna är sammanhängande på huvudgrenen.
- Huvudsida, kontrollpanel och integritetsstatus öppnades live från GitHub Pages efter publicering.
- Supabase-projektet är `ACTIVE_HEALTHY` i regionen `eu-north-1` (Stockholm).
- RLS är aktivt för företagsdata och plattformsmedlemmar. De parallella policyvarningarna har konsoliderats. Personalens SQL-behörigheter begränsas till ärendeskapande inom egen tenant samt uppdatering av status och interna anteckningar; företags-ID kan inte ändras.
- RLS/privilegier återtestades med fiktiva Alfa/Beta-konton i rollback-transaktioner: eget företags läsning/skrivning fungerade, korsföretagsinsättning blockerades, korsföretagsändring/radering påverkade 0 rader. Persistenta antal förblev Alfa 3, Beta 2. CEO-ägaren kan se båda företagen enligt tidigare behörighetsbeslut.
- Tidigare Etapp 1-rapport beskriver fiktiv Alfa/Beta-isolering, autentiserade offerter och anonymt nekade REST-anrop: [ETAPP-1-VERIFIERING.md](ETAPP-1-VERIFIERING.md).
- Senaste Supabase security check har en kvarstående varning: leaked password protection är avstängt.

## Kvar före produktionsdrift

1. SQL-rolltesterna för CRUD är klara efter privilegieändringen. Bekräfta fortfarande hela kontrollpanelens UI-flöde mot live Auth och en andra fysisk enhet.
2. Skydd mot läckta lösenord är avstängt. Supabases aktuella dokumentation anger att funktionen kräver Pro-plan eller högre ([lösenordssäkerhet](https://supabase.com/docs/guides/auth/password-security)). Pro börjar på 25 USD/månad och projektets beräkningsresurser kan påverka totalsumman ([prissida](https://supabase.com/pricing)). Projektet är avsett att ligga kvar på Free, så jag har inte uppgraderat eller skapat en kostnad. CEO-beslut krävs om planen ska uppgraderas för att aktivera funktionen; varningen kvarstår tills dess.
3. Bygg onboarding med separat företagspersonal och företagsspecifika profiler/mottagningsidentifierare. Nuvarande testform kan inte ta emot från godtyckliga företag.
4. Ersätt test-endpointen med en produktionslösning med robust spam-/rate-limit-skydd, servervalidering och rätt routing innan den tar emot personuppgifter.
5. Besluta om notiser; kostnadsbelagda leverantörer behöver CEO-godkännande.
6. Fastställ juridisk person, kontaktväg, personuppgiftsroller, rättslig grund, lagring/gallring, biträdesavtal, leverantörslista och incidentprocess och granska juridiskt.
7. Dokumentera backup/återställning och testa dataexport/radering i fullständigt kontoärendeflöde.
8. Riktig AI väntar på uttryckligt godkännande av kostnad och leverantör. Ingen AI används nu.
9. Abonnemang/betalning väntar på separat affärsbeslut och kostnadsgodkännande.
10. Fyra äldre migrationsposter i Supabase (grundschema, tenant-isolering, insert-regel och index) saknar motsvarande SQL-filer i GitHub. De tre senaste RLS-/privilegiemigreringarna finns nu i repot med versionsnummer som matchar databasen; en verifierad baslinje behövs innan en ny miljö kan återskapas från repo.

## Kundägd installationsmodell

- Ägaren har bekräftat att kunderna ska driva sin egen webbplats och databas; Nordbygg säljer webbplats/kod. En separat mall finns i [kundpaket/](kundpaket/), med kundkonfiguration, egen Supabase-baslinje och serverfunktion.
- Ägaren har fastslagit att Nordbygg inte ska ha åtkomst till kundärenden, inte heller vid support. Kundens hosting, Supabase, administrativa konton och nycklar stannar under kundens kontroll. Supportflödet är dokumenterat i [SUPPORTMODELL.md](kundpaket/SUPPORTMODELL.md).
- Mallen använder endast kundens eget Supabase-projekt efter att kunden konfigurerat det. Den är ännu inte installerad eller integrationstestad mot en separat kundmiljö och ska inte användas för riktiga personuppgifter innan rate-limit/anti-spam, gallring, export/radering, backup/återställning och säkerhetsgranskning är klara.
- Rollfördelningen bestäms av den faktiska behandlingen. Om Nordbygg inte tar emot eller får åtkomst till kundärenden kan kundföretaget vara ansvarigt för sin egen kundhantering; supportåtkomst eller central drift kräver en ny bedömning och eventuellt biträdesavtal.

## Domän och GDPR-uppdatering

- GitHub Pages använder fortsatt den kostnadsfria adressen https://izak54267.github.io/nordbygg-demo/. Ingen egen domän finns tillgänglig att koppla. En GitHub Pages custom domain kräver en domän som användaren äger och kan konfigurera DNS för; ingen domän har köpts eller ändrats.
- GDPR-arbetsdokumentet samlar behandlingsregister, rollfördelning, integritetsinformation enligt artiklarna 13–14, biträdesavtal, leverantörer/överföringar, säkerhet och operativa rutiner. Det innehåller öppna fält och är inte en färdig policy.
- Dataskyddsstatussidan länkar nu arbetsdokumentet och fortsätter varna mot riktiga personuppgifter.
- GitHub Pages build/deployment för ändringen slutfördes med resultatet success (senaste körning: 47831391520).

## Kostnader och status

Inga nya betaltjänster, AI-tjänster, betalningsintegrationer eller abonnemang har aktiverats i den här releasen. Tjänsten är inte säkerhetsattesterad, juridiskt godkänd eller produktionsklar.
