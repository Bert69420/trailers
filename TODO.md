# Trailers – to-do

Link: https://bert69420.github.io/trailers/ · Handleiding en storingen: zie `README.md`.
Roadmap naar de go live: `ROADMAP.md` (deze lijst bevat de losse taken).

## Voor het eerst echte gebruikers (volgorde)
- [x] Secret `TMDB_TOKEN` toegevoegd (de 32-tekens API Key; de scripts accepteren beide soorten). Eerste volledige bouw (v63) gelukt; de workflow pusht nu met rebase. Controleren dat de wekelijkse run op maandag groen blijft.
- [ ] Controleren op een echte iPhone en Android: afspelen, geluid na de eerste tik, hervatten na het scherm sluiten, filters, uitleg bij het eerste bezoek.
- [ ] Secret `YOUTUBE_API_KEY` toevoegen in GitHub (optioneel, maar nodig voor trailercontrole en zoeken in de wekelijkse update). De sleutel die in de chat stond: beperken tot YouTube Data API v3 en liefst vervangen.
- [ ] **Terugkeer meten** (event `terug` als iemand opent die al geswipet heeft), zodat je terugkomers ziet. Dit is de poort voor de Store-kosten, zie `ROADMAP.md` ("Poort: is het de moeite waard?").
- [ ] Feedbackknop in Instellingen (WhatsApp, mail of formulier).
- [x] Privacybeleid op `privacy.html` met link onderaan Instellingen (v63). Contact staat nog op GitHub-issues: vervangen door een e-mailadres (zie Go live).
- [x] Officieel TMDB-logo + melding onderaan Instellingen (v62). Voor de App Store eventueel prominenter plaatsen (voorwaarden: "prominently in or on Your Application").
- [ ] TMDB-token vernieuwen op themoviedb.org en daarna de GitHub secret bijwerken.
- [ ] Oude repo `Bert69420/Belbord` verwijderen (Settings > Danger zone), samen met de Routines en koude mails die erop draaien.

## Go live: repo en link afschermen (Bjarni wil dit binnen ± 2 weken, belangrijk)
Doel: testers houden een werkende link, maar niemand vindt de repo of de code. Nu is alles openbaar en de link `bert69420.github.io/trailers` toont gebruikersnaam en repo-naam. Een privé-repo met GitHub Pages kan enkel met een betaald plan (Pro, ± $4 per maand) en de link blijft dan hetzelfde. Daarom: site naar Cloudflare Pages (gratis, onbeperkt verkeer), repo privé. Alternatief: Netlify (100 GB per maand gratis). Bjarni kiest de host.
- [ ] **Host kiezen** (advies Cloudflare Pages, Bjarni heeft al een Cloudflare-account voor WebGen).
- [ ] Twee GitHub-secrets toevoegen voor het publiceren (Cloudflare API-token met Pages-rechten + account-id). Claude kan secrets niet zelf aanmaken (de proxy blokkeert het).
- [ ] Claude: stap "publiceren naar Cloudflare" toevoegen aan `.github/workflows/update-films.yml` (de site publiceert dan bij elke wijziging en elke wekelijkse run). Beide links werken zolang de repo openbaar is.
- [ ] Testers de nieuwe link geven (bv. `naam.pages.dev`; later eventueel een eigen domein, nooit zelf kopen: eerst vragen).
- [ ] Alle verwijzingen naar `bert69420.github.io` en de repo uit de app halen: `og:image`/`og:url` in `index.html`, `README.md`, `TODO.md`, en in `privacy.html` het contact (GitHub-issues) vervangen door een e-mailadres. **Bjarni geeft een mailadres** (liefst apart voor de app).
- [ ] Controleren dat de nieuwe link werkt op een echte iPhone (installeren op beginscherm, opnieuw openen, geen verwijzing meer naar GitHub).
- [ ] **Op de dag zelf: repo privé zetten** (GitHub > Settings > onderaan "Change visibility"). Daarna werkt de oude github.io-link niet meer en vindt niemand de code. Eerst controleren dat Pages en Actions nog werken (privé-repo: 2000 gratis Actions-minuten per maand; één wekelijkse run van ± 30 min past ruim).
- [ ] Oude Pages-link nog even laten verwijzen naar de nieuwe, als testers die nog gebruiken (kan enkel zolang de repo openbaar is).
- [ ] Aandachtspunt: de bestanden van de site (zoeklijsten, details, regisseurs) blijven te downloaden door wie de link kent, want de app laadt ze. Alleen een echte server (Cloudflare Workers + D1, zie App Store) lost dat volledig op, en lost ook de TMDB-regel over opslag en afgeleide producten op.
- [ ] Oude git-geschiedenis met oude lijsten: een privé-repo verbergt ze; bij een publieke herpublicatie opnieuw beginnen zonder geschiedenis.

## Feedback van testers (7 dec)
- [ ] Klikken op een logo opent een zoekopdracht op de dienst (Netflix, Prime Video, VRT MAX, GoPlay) of de TMDB-pagina; echt "toevoegen aan mijn lijst" kan niet (geen publieke API). Op een echte iPhone testen of de app opent.
- [ ] Prijs: één tester zou er niet voor betalen. Bepaalt of betaald of gratis met een tip-pot in de App Store past.

## iOS-app bouwen zonder Mac (onderzocht 7 dec, nog niets gebouwd; Bjarni wacht)
Bjarni koopt geen Mac. Xcode draait enkel op macOS, dus de iOS-build gebeurt op een gehuurde Mac in de cloud (CI). Alleen de iPhone zelf is nodig om te testen (TestFlight-app).
- [ ] **Eerst de gratis controles uit `ROADMAP.md` fase 4a** (fout 153 uitzoeken, PWA-proef op een echte iPhone, proefproject klaar, besluiten genomen, Codemagic gekoppeld). Pas daarna: **Apple Developer-account (€99 per jaar) via de Apple Developer-app op de iPhone** (geen Mac nodig; iPhone met Face ID/Touch ID of toegangscode, Apple-account met tweestapsverificatie, identiteitskaart). Particulier: je echte naam staat als verkoper in de Store. Bedrijf (bv. WebGen): D-U-N-S-nummer, officiële website en bedrijfsmail nodig. Inschrijving in de app kan enkel in bepaalde regio's: controleren of België erbij zit.
- [ ] **Build-dienst kiezen** (Bjarni beslist, met minstens één alternatief):
  - Codemagic, gratis laag voor particulieren: 500 macOS-minuten per maand (daarna ± $0,095 per minuut), 1 build tegelijk, max 120 min. Kan automatisch ondertekenen en naar TestFlight sturen. Nog te controleren: precies hoe het met een App Store Connect API-sleutel werkt en de Capacitor-handleiding (de pagina gaf een 404).
  - GitHub Actions macOS-runner: $0,062 per minuut; gratis tegoed $12 per maand op een gratis account (± 190 minuten, deelt het tegoed met de wekelijkse workflow). Voor een privé-repo telt het mee. Fastlane-ondersteuning nog te controleren.
  - Nog niet onderzocht: Bitrise, een Mac per uur huren (MacinCloud), Xcode Cloud (Apple, vraagt waarschijnlijk wel Xcode-project), Ionic Appflow (status onbekend).
- [ ] Capacitor-project opzetten (kan zonder Mac; enkel het bouwen en ondertekenen gebeurt in de cloud). Xcode 27 of nieuwer is nodig voor Capacitor 9, dus de build-dienst moet een recente Xcode-image hebben.
- [ ] Test via TestFlight op de eigen iPhone: elke wijziging vraagt een cloud-build (± 10 tot 20 minuten van de 500 gratis). Daarom eerst zoveel mogelijk testen met WebKit in de cloud (al ingesteld in deze omgeving) en pas dan een build maken.
- [ ] **YouTube in de app (fout 153):** niet geverifieerd waar de oorzaak en de oplossing staan. Eerst uitzoeken in de YouTube-documentatie en Capacitor `server`-instellingen, en daarna op een echt toestel testen. Dit is het grootste technische risico.
- [ ] Native extra's voor richtlijn 4.2 (deelknop, trilling bij een match), opslag van matches in native opslag (iOS kan webopslag wissen).
- [ ] Alternatief als het te omslachtig wordt: enkel de PWA houden (toevoegen aan beginscherm), geen App Store. Of een Android-versie via Capacitor eerst, want die kan wel zonder Mac gebouwd en getest worden.

## App Store (iOS)
- [ ] Beslissen: native verpakking (Capacitor) of eerst enkel PWA. Een kale webpagina in een scherm wordt vaak geweigerd (richtlijn 4.2); er moet iets bijkomen dat de website niet kan (meldingen, deelknop, widget).
- [ ] Apple Developer-account (€99 per jaar) en een Mac met Xcode (of een build-dienst).
- [x] Privacybeleid op een eigen pagina (v63). Nog: de privacyantwoorden in App Store Connect.
- [ ] Eigen naam en icoon vrij van merkrechten (nu "Trailers", waarschijnlijk bezet in de Store). Bjarni kiest later; geen Nederlandse naam, want de app moet buiten België werken. Voorstellen (7 dec, vrij in de US- en BE-App Store, .com en .app lijken vrij): Reelswipe (favoriet), Trailerroll, Previewpick; Swipeflick en Trailerpick hebben een bezet .com. Bezet: FlickPick, ReelMatch, ReelPick, WatchWise, SneakPeek, ScreenPick, NextReels, Cinematch, Trailr, TrailerSwiper, Zapt. Vermijd "flix" en "tube". Eerst merkenregister (EU/VS) controleren voor betalen; nooit zelf een domein kopen.
- [ ] TMDB-voorwaarden (7 dec nagelezen): gratis niet-commercieel gebruik met vermelding is toegestaan; betaalde app, in-app aankopen of advertenties vragen een apart contract (sales@themoviedb.org); gegevens maximaal 6 maanden bewaren en geen afgeleide producten. Grijs gebied: de openbare repo met de volledige lijst en oude versies in de git-geschiedenis, een server lost dat op. Nog uit te zoeken: YouTube-voorwaarden voor embeds in een app, en gebruik van streaminglogo's (merken).
- [x] Eigen TMDB-sleutel uit de app gehaald (v63).
- [ ] Testaccount of uitleg voor de reviewers; schermafbeeldingen voor iPhone en iPad.

## Review 7 dec (getest met een browser, zie ook chat)
Bugs en zwakke plekken, op volgorde van belang:
- [ ] **Lijst verloopt op 18 dec.** Zonder GitHub-secret `TMDB_TOKEN` krijgt dan iedereen het scherm "Plak je eigen TMDB-sleutel".

Voorstellen voor features (waarde / werk):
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
- [x] v54: infovenster per titel (plot, cast, regie, waar kijken, trailer) via knop "Info" op de kaart en bij matches en zoeken; saga toont de lijst met films.
- [x] v53: terugknop sluit eerst het bovenste venster (trailer, filters, match) of gaat terug naar Ontdek; toetsenbord (pijlen, Z, Escape); melding "draai je toestel" op een liggende telefoon.
- [x] v52: gewone melding "Geen verbinding" met opnieuw proberen i.p.v. het TMDB-sleutelscherm; verlopen lijst blijft bruikbaar (tot 60 dagen); land wisselen controleert eerst de verbinding; opgeslagen gegevens worden bij het laden gecontroleerd.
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
