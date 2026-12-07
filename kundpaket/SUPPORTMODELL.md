# Supportmodell – inga ärendeuppgifter till Nordbygg

**Krav för kundägd installation:** Nordbyggs support har aldrig åtkomst till kundens offertärenden, kundregister, Supabase-dashboard, auth-sessioner eller backupfiler.

## Teknisk gräns

- Kunden äger sitt GitHub/hostingkonto, Supabase-projekt, domän och alla administrativa konton.
- Varje kund kör ett separat Supabase-projekt. Nordbyggs centrala testdatabas används bara för fiktiv demo.
- Kundpaketet innehåller ingen Nordbygg-adminroll, supportanvändare, central datainsamling eller analyskod.
- Hemlig servernyckel ligger i kundens Edge Function secrets; kunden behåller kontroll över den. Nordbygg får inte nyckeln.
- Support sker genom kodinstruktioner och ändringsfiler. Kunden eller kundens IT-leverantör utför ändringen i sin miljö.
- Nordbygg begär eller använder aldrig fjärrinloggning till kundens installation.

## Underlag som får delas med support

Kunden kan beskriva:

- paketversion eller Git-commit för koden;
- webbläsare/enhet och ungefärlig tid för felet;
- felkod/HTTP-status och vilket steg som gav felet;
- resultat från ett reproduktionstest med fiktiva uppgifter.

Kunden ska först ta bort namn, telefon, adresser, projekttexter, företagshemligheter och identifierare. Skärmbilder ska inte visa kundärenden. Konfigurationsfiler, databasdumpar, loggar med request bodies, tokens och nycklar ska inte skickas.

## Säker felsökning

1. Kunden använder en separat testanvändare och fiktiva uppgifter i sitt eget projekt.
2. Kunden kör kontrollen och delar endast sanerat felmeddelande och steg för att återskapa felet.
3. Nordbygg ger instruktioner eller en kodändring; kunden applicerar och verifierar den i sin miljö.
4. Testposten raderas av kunden efter kontrollen.

Om felet inte kan diagnostiseras utan åtkomst till riktiga kunduppgifter ska felsökningen stoppas. Kundens egen administratör får undersöka problemet internt och återrapportera ett sanerat tekniskt resultat.

Detta dokument är en operativ gräns för produktens supportmodell. Det ersätter inte kundens integritetspolicy eller juridiska bedömning.
