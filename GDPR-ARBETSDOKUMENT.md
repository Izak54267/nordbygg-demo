# GDPR-arbetsunderlag för Nordbygg
**Status: arbetsmaterial – inte en färdig integritetspolicy eller juridiskt utlåtande**  
Senast uppdaterat: 7 december 2026

Detta dokument är en implementeringslista och faktainsamling för att kunna ta fram korrekta integritetsupplysningar, personuppgiftsbiträdesavtal och rutiner. Saknade fakta är markerade som **[MÅSTE FASTSTÄLLAS]**. Publicera inte som färdig policy och ta inte emot verkliga personuppgifter innan punkterna som påverkar den aktuella behandlingen har verifierats.

## 1. Kända uppgifter om den aktuella testmiljön

- Webbplats: GitHub Pages under `izak54267.github.io/nordbygg-demo`.
- Databas/auth: Supabase-projektet Nordbygg, region Stockholm (EU).
- Testformulärets Edge Function kör enligt befintlig statusinformation i Frankfurt (EU).
- Publika demoärenden kan sparas i webbläsarens localStorage.
- Molntestet är avsett för fiktiva testföretag och fiktiva testvärden.
- Ingen riktig AI, analys-/annonsmätning eller betalningsintegration används i den redovisade testversionen.
- Detta är inte i sig bevis på GDPR-efterlevnad. Leverantörsvillkor, underleverantörer, loggar, säkerhetskopior, åtkomst, retention och återställning måste kontrolleras för den faktiska konfigurationen.

## 2. Företagsidentitet och ansvar

Fyll i och verifiera innan policy tas i bruk:

- Tjänsteleverantörens juridiska namn: **[MÅSTE FASTSTÄLLAS]**
- Organisationsnummer och registrerat säte: **[MÅSTE FASTSTÄLLAS]**
- Postadress: **[MÅSTE FASTSTÄLLAS]**
- Integritetskontakt/e-post och alternativ kontaktväg: **[MÅSTE FASTSTÄLLAS]**
- Dataskyddsombud: **[ange kontakt eller dokumentera varför inget ombud utsetts]**
- Tillsynsmyndighet: IMY i Sverige; bekräfta kontaktväg och beskriva rätten att lämna klagomål.
- Version, giltighetsdatum, ansvarig för ändringar och datum för nästa granskning: **[MÅSTE FASTSTÄLLAS]**

### Preliminär rollfördelning (måste bekräftas per ändamål)

1. Byggföretaget bestämmer normalt varför och hur kundens offertärende används och är då personuppgiftsansvarigt för lead- och kundärendet.
2. Nordbygg kan vara personuppgiftsbiträde när tjänsten lagrar eller hanterar ärendet enbart enligt byggföretagets instruktioner. Det kräver ett avtal enligt artikel 28 och fungerande instruktioner/underbiträdeslista.
3. Nordbygg kan vara självständigt personuppgiftsansvarigt för egna företagskonton, fakturering, tjänstesäkerhet och support där Nordbygg själv bestämmer ändamål och medel.
4. Den faktiska rollen avgörs av den faktiska behandlingen, inte bara av en avtalsrubrik. Dokumentera roll och rättslig grund separat för varje ändamål.

## 3. Behandlingsregister att färdigställa

| Ändamål | Uppgifter | Registrerade | Rättslig grund | Mottagare | Lagring/gallring |
|---|---|---|---|---|---|
| Ta emot och besvara offertförfrågan | Namn, kontaktuppgift, ort, projekttyp, fri projektbeskrivning | Potentiell kund | **[byggföretaget fastställer och dokumenterar]** | Tilldelat byggföretag, driftleverantörer enligt avtal | **[fastställ konkret tid och automatisk gallring]** |
| Företagskonto och personalinloggning | E-post/användar-ID, företagstillhörighet, roll, autentiseringsmetadata | Företagskundens personal | **[fastställ]** | Supabase och andra verifierade leverantörer | **[fastställ, inklusive efter avslutat konto]** |
| Kundservice och felsökning | Ärende-/kontouppgifter, supportkommunikation, relevanta loggar | Kontaktpersoner | **[fastställ]** | Behörig support och verifierade leverantörer | **[fastställ]** |
| Säkerhet och missbruksförebyggande | Säkerhetsloggar, tekniska identifierare, begränsade förfrågningsmetadata | Besökare/användare | **[fastställ ändamål och grund]** | Drift- och säkerhetsleverantörer | **[fastställ kort, motiverad period]** |
| Fakturering/abonnemang | Kontakt-, företags- och betalningsreferenser | Företagskundens kontaktperson | **[avtal/rättslig skyldighet där tillämpligt]** | Betalnings-/bokföringsleverantörer när sådana införts | **[fastställ enligt tillämpliga krav]** |

Samla inte in personnummer, känsliga personuppgifter, bilder, fritext eller andra uppgifter som inte behövs. Lägg inte in personuppgifter i testmiljön. Bygg validering och begränsning av fritext så att kunder inte uppmuntras att lämna särskilda kategorier av uppgifter.

## 4. Integritetsinformation för registrerade (GDPR artiklarna 13–14)

Den slutliga informationen ska, efter verifiering av den verkliga behandlingen, tydligt ange:

- vem som är ansvarig och hur den registrerade når ansvarig/dataskyddsombud;
- ändamål och rättslig grund, samt berättigat intresse och intresseavvägning där det används;
- vilka uppgifter som samlas in, från vem uppgifter kommer och om uppgifterna är obligatoriska;
- mottagare och kategorier av mottagare, inklusive biträden och underbiträden;
- eventuella överföringar utanför EES, tillämplig mekanism och hur information om skyddsåtgärder kan fås;
- lagringstid eller konkreta kriterier för hur tiden bestäms;
- rätt till tillgång, rättelse, radering, begränsning, dataportabilitet och invändning, i den mån respektive rätt gäller;
- rätt att återkalla samtycke när samtycke används, utan att det påverkar tidigare laglig behandling;
- rätt att klaga hos IMY;
- eventuell automatiserad beslutsfattning/profilering och begriplig information om logik och följder; om ingen sådan används ska det bekräftas;
- vid uppgifter från annan källa: källa och uppgiftskategorier;
- datum/version samt hur väsentliga ändringar meddelas.

Informationen ska visas vid rätt insamlingstillfälle, till exempel bredvid offertformuläret, inte bara finnas i en separat sidfot.

## 5. Säkerhet, åtkomst och isolering

- Upprätthåll RLS och verifiera varje tenant-bunden tabell, vy, funktion, lagrad procedur och Storage-bucket.
- Testa med två isolerade testföretag: läsa/lista, skapa, ändra, radera, filtrera och direktfrågor via REST/RPC.
- Tillåt inte klienten att själv sätta företags-ID/roll som auktoritativ behörighet; koppla användare via verifierad personal-/medlemskapsrelation.
- Administrativa nycklar får endast finnas i skyddad servermiljö. Publishable/anon-nyckel är inte en åtkomstkontroll; RLS måste alltid vara korrekt.
- Kräv MFA för plattformsadministration där det stöds; använd minsta möjliga behörighet, återkalla inaktiva konton och logga administrativ åtkomst.
- Verifiera TLS, cookie-/tokeninställningar, sessioners livslängd, skydd mot CSRF/XSS, CSP, rate limits, servervalidering och spam-skydd.
- Håll hemligheter utanför statisk klientkod, Git-historik, byggloggar och felmeddelanden.
- Dokumentera säkerhetskopiering, återställningstest, RPO/RTO, åtkomstkontroll och separat incidentkontakt.
- Utför och spara hotmodell/riskbedömning. Bedöm om konsekvensbedömning (DPIA) krävs innan ny eller högriskbehandling.

## 6. Personuppgiftsbiträdesavtal och leverantörer

Före kunddata i drift:

- Teckna avtal enligt artikel 28 mellan respektive byggföretag och Nordbygg när Nordbygg agerar biträde.
- Bilagan ska beskriva föremål/varaktighet, art/ändamål, personuppgiftstyper, registrerade, instruktioner, konfidentialitet, säkerhet, underbiträden, hjälp med rättigheter/incidenter/DPIA, revision samt återlämning/radering.
- Upprätthåll aktuell lista över leverantörer/underbiträden med funktion, plats, data, avtalsgrund, datalagring och överföringsmekanism.
- Kontrollera Supabases personuppgiftsbiträdesavtal, villkor, underbiträden, supportåtkomst, loggar, säkerhetskopior och eventuell överföring för vald tjänsteplan.
- GitHub Pages är separat webbhotell/publiceringsleverantör; kontrollera tekniska loggar, villkor och om formulärdata någonsin passerar tjänsten.
- Lägg till AI-, e-post-, analys- eller betalningsleverantörer först efter separat granskning och uppdatera register, avtal och information. Skicka inte identifierande ärendedata till AI utan rättslig grund, instruktioner, dataskyddsvillkor och riskbedömning.

## 7. Operativa rutiner som måste finnas

1. **Begäran från registrerad:** verifiera identitet proportionerligt, dirigera till rätt ansvarig, svara inom lagstadgad tidsfrist och dokumentera utfallet. Byggföretaget ska kunna söka/exportera/radera sina egna poster.
2. **Gallring:** definiera datumsatta retentionstider per posttyp, automatisk gallring, säker hantering av säkerhetskopior och spårbar raderingskörning.
3. **Incident:** intern rapporteringsväg och jourkontakt, triage, dokumentation, riskbedömning, stöd till ansvarig kund samt process för 72-timmarsanmälan där kraven gäller.
4. **Radering och export:** autentiserad export och radering med bekräftelse; kontrollera även kopior, loggar och säkerhetskopior enligt dokumenterad policy.
5. **Ändringshantering:** säkerhetsgranskning och uppdatering av policy/biträdesbilaga när nya uppgifter, ändamål, länder, AI eller leverantörer tillkommer.
6. **Personal:** sekretessåtaganden, rollbaserad utbildning, minsta behörighet, introduktion/avslut och periodisk åtkomstgranskning.

## 8. AI, kakor och webbspårning

- Riktig AI är ännu inte redovisad som aktiv. Innan aktivering: dokumentera modell-/leverantör, ändamål, datafält, instruktioner, retention, träningsanvändning, region/överföring, åtkomst, mänsklig kontroll och riskbedömning.
- AI:n får inte ge obekräftade priser eller bindande löften. Överför endast minimerade uppgifter och ge tydlig information om AI-behandling.
- Inventera cookies/localStorage och andra identifierare. Nödvändiga tekniker ska beskrivas; icke-nödvändig lagring/åtkomst kräver rättslig bedömning och eventuell förhandssamtyckeshantering.
- Bekräfta om GitHub Pages eller andra resurser samlar in logg-/identifieringsdata och vad som faktiskt kan kontrolleras av Nordbygg.

## 9. Lanseringsgrind

Markera inte produkten som produktionsklar eller GDPR-kompatibel förrän allt tillämpligt är verifierat och dokumenterat:

- [ ] juridisk identitet och integritetskontakt är fastställda;
- [ ] behandlingsregister, roller, rättsliga grunder och retention är godkända;
- [ ] integritetstext finns vid varje insamling och är juridiskt granskad;
- [ ] biträdesavtal, underbiträden och överföringar är granskade;
- [ ] RLS/behörighets- och obehöriga API-anropstest är godkända;
- [ ] säkerhetskopiering och återställning har praktiskt testats;
- [ ] export, rättelse, radering och gallring har verifierats;
- [ ] incident-, åtkomst- och ändringsrutiner är bemannade;
- [ ] riskbedömning och eventuell DPIA är klara;
- [ ] AI, kakor, e-post och övriga integrationer är inventerade och godkända;
- [ ] produktionssecrets, miljöer och övervakning är separat från test.

## Officiella utgångspunkter

- GDPR (förordning (EU) 2016/679), särskilt artiklarna 5–6, 12–14, 17–20, 25, 28, 30, 32–36.
- IMY: [Vad ska en integritetspolicy innehålla?](https://www.imy.se/vanliga-fragor-och-svar/vad-ska-en-integritetspolicy-innehalla/)
- IMY: [Personuppgiftsansvariga och personuppgiftsbiträden – biträdesavtal](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/personuppgiftsansvariga-och-personuppgiftsbitraden/personuppgiftsbitradesavtal)
- IMY: [De registrerades rättigheter](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/de-registrerades-rattigheter/)

Detta underlag hjälper till att samla fakta och göra en teknisk lanseringsgrind. Det ersätter inte en bedömning av svensk jurist/dataskyddsexpert av Nordbyggs faktiska verksamhet och avtal.
