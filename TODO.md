# Trailers – to-do

Link: https://bert69420.github.io/trailers/ · Handleiding en storingen: zie `README.md`.

## Voor het eerst echte gebruikers (volgorde)
- [ ] **Secret `TMDB_TOKEN` toevoegen in GitHub**, dan de workflow "Lijst vernieuwen" één keer handmatig starten. Zonder dit verloopt de lijst op 17 december 2026.
- [ ] Controleren op een echte iPhone en Android: afspelen, geluid na de eerste tik, hervatten na het scherm sluiten, filters, uitleg bij het eerste bezoek.
- [ ] Secret `YOUTUBE_API_KEY` toevoegen in GitHub (optioneel, maar nodig voor trailercontrole en zoeken in de wekelijkse update). De sleutel die in de chat stond: beperken tot YouTube Data API v3 en liefst vervangen.
- [ ] Terugkeer meten (event `terug` als iemand opent die al geswipet heeft), zodat je terugkomers ziet.
- [ ] Feedbackknop in Instellingen (WhatsApp, mail of formulier).
- [ ] Korte privacyzin in de app: YouTube en TMDB zien het IP-adres; GoatCounter telt anoniem.
- [ ] Officieel TMDB-logo in de footer (TODO-regel in `index.html`, logo van https://www.themoviedb.org/about/logos-attribution).
- [ ] TMDB-token vernieuwen op themoviedb.org en daarna de GitHub secret bijwerken.
- [ ] Oude repo `Bert69420/Belbord` verwijderen (Settings > Danger zone), samen met de Routines en koude mails die erop draaien.

## Feedback van testers (7 dec)
- [ ] Klikken op een logo opent een zoekopdracht op de dienst (Netflix, Prime Video, VRT MAX, GoPlay) of de TMDB-pagina; echt "toevoegen aan mijn lijst" kan niet (geen publieke API). Op een echte iPhone testen of de app opent.
- [ ] Prijs: één tester zou er niet voor betalen. Bepaalt of betaald of gratis met een tip-pot in de App Store past.

## App Store (iOS)
- [ ] Beslissen: native verpakking (Capacitor) of eerst enkel PWA. Een kale webpagina in een scherm wordt vaak geweigerd (richtlijn 4.2); er moet iets bijkomen dat de website niet kan (meldingen, deelknop, widget).
- [ ] Apple Developer-account (€99 per jaar) en een Mac met Xcode (of een build-dienst).
- [ ] Privacybeleid op een eigen pagina, plus privacyantwoorden in App Store Connect.
- [ ] Eigen naam en icoon vrij van merkrechten (nu "Trailers", waarschijnlijk bezet in de Store).
- [ ] TMDB-voorwaarden voor commercieel gebruik, YouTube-voorwaarden voor embeds in een app, en gebruik van streaminglogo's (merken).
- [ ] Eigen TMDB-sleutel in de app weghalen; de lijst is vast ingebouwd of wordt van de site geladen.
- [ ] Testaccount of uitleg voor de reviewers; schermafbeeldingen voor iPhone en iPad.

## Review 7 dec (getest met een browser, zie ook chat)
Bugs en zwakke plekken, op volgorde van belang:
- [ ] **Lijst verloopt op 18 dec.** Zonder GitHub-secret `TMDB_TOKEN` krijgt dan iedereen het scherm "Plak je eigen TMDB-sleutel".
- [ ] Elke laadfout (offline, lijst kapot, lijst verlopen) toont dat TMDB-sleutelscherm. Vervangen door een gewone melding met knop "Opnieuw proberen"; een verlopen lijst liever tonen met een waarschuwing dan blokkeren.
- [ ] Land wisselen zonder internet geeft de foutpagina van de browser (de app herlaadt zichzelf).
- [ ] Opgeslagen gegevens met verkeerde vorm (kapotte `localStorage`) maken de app leeg; ook een `null` in de matches. Gegevens bij het laden controleren.
- [ ] Telefoon liggend: tekst valt over de bovenbalk. Vergrendelen of een melding "draai je toestel".
- [ ] Terugknop van de browser of telefoon verlaat de app; trailervenster en filters sluiten er niet mee.
- [ ] Pijltjestoetsen op desktop doen niets (links = nope, rechts = like, backspace = undo).

Voorstellen voor features (waarde / werk):
- [ ] Detailvenster per titel: korte plot, cast, duur, waar te kijken (hoog / klein; TMDB heeft dit).
- [ ] Installeerbaar met offline cache (service worker): sneller starten, werkt zonder internet (hoog / klein).
- [ ] Samen kiezen met je partner via een link, zonder account: jullie gedeelde matches (hoog / middel; past bij "partner").
- [ ] Matches delen als link of afbeelding (middel / klein).
- [ ] Startvraag "kies 5 films die je leuk vindt" zodat de smaak meteen werkt (middel / klein).
- [ ] Huren of kopen tonen als een titel niet op een abonnement staat (middel / middel).
- [ ] Melding als een match bij jouw dienst komt (hoog / groot; vraagt server en echte app).
- [ ] Zoektab: filter op "mijn diensten", en een link naar YouTube als er geen trailer is (klein / klein).

## Keuzes die nog open staan
- [ ] Accounts: optioneel of verplicht, en met welke dienst (bijv. Supabase)? Nu is er bewust geen account. Pas nodig als gebruikers hun lijst op meer toestellen willen of meldingen willen.
- [ ] Eigen TMDB-sleutel in de app laten staan of verwijderen (weinig nut nu de lijst automatisch vernieuwt; bewaart een sleutel onversleuteld in de browser).
- [ ] GoatCounter-script vervangen door een beeldpixel (geen externe code in de app).
- [ ] GitHub Actions in de workflow vastzetten op een commitcode in plaats van een versienummer.
- [ ] TMDB-voorwaarden controleren voordat er ooit geld wordt verdiend met de app.

## Ideeën: features
- [ ] Matches delen of samen kiezen met iemand anders (via link, zonder account).
- [ ] Korte plot bij een titel.
- [ ] Huren of kopen tonen als een titel niet op streaming staat.
- [ ] VTM GO ontbreekt grotendeels in TMDB (GoPlay is opgelost via play.tv).
- [ ] "HBO Max" en "HBO Max Amazon Channel" samenvoegen in de abonnementenlijst van Instellingen.
- [ ] Taal van de app kiezen (Nederlands of Engels).

## Bekende beperkingen
- Sommige trailers spelen in België niet af (alleen Britse of geblokkeerde uploads).
- YouTube kan reclame in een trailer tonen; dat kan niet worden uitgezet.
- De eerste trailer na het openen kan een paar seconden duren (YouTube start koud).
- "Nieuw" bij films werkt pas na de eerste wekelijkse update (nulpunt is 3 december 2026).

## Gedaan
- [x] v50: zoeken in alle ± 57.000 titels op streaming (search-be/nl.json, ook Nederlandse titels), niet enkel de swipelijst.
- [x] Feedback 7 dec (v49): zoektab op titel, knop "al gezien" (kaart, matches, zoeken), klikbare streaminglogo's, "partner" i.p.v. "vriendin".
- [x] Undo-knop, zoeken op regisseur, GoPlay (via play.tv) met logo, trailers echt controleren en vervangen via YouTube API (`trailer-cache.json`).
- [x] Installeerbaar op het beginscherm (manifest en iconen).
- [x] Nieuwe YouTube-speler: één vaste speler, volledig scherm voor NL/EN, venster met ondertitels voor andere talen.
- [x] Lijst van 1978 titels met sagas, klassiekers, decennia en "Nieuw"; overzichtelijk filtervenster met teller.
- [x] Streaminglogo's boven de knoppen, meerdere genres tegelijk, uitleg bij het eerste bezoek.
- [x] Snellere start en hervatten na terugkeer in de app; reserve-trailer na 4 seconden.
- [x] Statistieken (GoatCounter), `youtube-nocookie.com`, basisbeveiliging en controle van binnenkomende gegevens.
- [x] Wekelijkse automatische vernieuwing van de lijst (GitHub Action; secret nog toe te voegen).
- [x] Validatieplan voor marketing en rondvraag (doc).
- [x] Bovenbalk en matchscherm vernieuwd; opruiming van de code.

## Ideeën zoeken
- [ ] Bij titels zonder trailer een link "Zoek trailer op YouTube" tonen.
- [ ] Zoeklijst verkleinen als het laden op een trage verbinding te lang duurt (nu 2,8 MB gecomprimeerd, enkel bij openen van de tab).
