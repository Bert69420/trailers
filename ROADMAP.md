# Roadmap naar de go live

Opgesteld op 7 december 2026. Dit is het plan; `TODO.md` blijft de lijst met losse taken, `CHANGELOG.md` wat er al veranderde.
Tijden zijn schattingen in weken vanaf nu en hangen vooral af van Apple en van wanneer Bjarni beslist.

**Wat "go live" hier betekent (te bevestigen):** de app staat in de Apple App Store, voor gebruikers in België, Nederland en later
andere landen. Gratis, zonder account, zonder advertenties. Tot dan blijven de testers de website gebruiken.

---

## 0. Waar we nu staan (7 dec)

**Werkt en staat online (v63)**
- Swipen door ± 9.000 films en series per land (BE en NL), met trailer, streamingdiensten, filters, smaak, matches, ongedaan maken.
- Zoeken in alle ± 57.000 titels op streaming, op titel én op regisseur/maker (66.000 titels), tolerant voor punten, apostrofs en streepjes.
- Info per titel (plot, cast), "al gezien", klikbare dienstlogo's met uitleg, saga's als één kaart.
- Terugknop, toetsenbord, foutschermen bij geen verbinding, herstel van kapotte opgeslagen gegevens.
- Officieel TMDB-logo en melding, privacybeleid (`privacy.html`), geen eigen-sleutelscherm meer.
- Wekelijkse automatische vernieuwing (GitHub Actions, maandag 04:17 UTC). Eerste volledige bouw met de TMDB-sleutel lukte; de nieuwe run (v63) loopt nog.
- Getest in Chromium en WebKit (de Safari-motor) met iPhone-formaten. Niet getest: echte YouTube-weergave, echte vinger-swipes, geluid.

**Wat niet goed is voor een go live**
- Alles is openbaar: de repo, alle lijsten en de link (toont gebruikersnaam en repo-naam).
- De naam "Trailers" is te algemeen en waarschijnlijk niet te gebruiken in de Store.
- Contact in het privacybeleid is een GitHub-pagina.
- Geen Apple-account, geen build-dienst, geen native verpakking, geen echte iPhone-test.
- De volledige TMDB-gegevens staan als bestand online (TMDB wil maximaal 6 maanden opslag en geen afgeleide producten; een server is veiliger).

---

## Overzicht

| Fase | Doel | Duur (schatting) | Hangt af van |
|---|---|---|---|
| 1 | Fundament stevig en veilig | nu tot week 1 | niets |
| 2 | Link en code afschermen | week 1 tot 2 | Bjarni: host, secrets, e-mailadres |
| 3 | Besluiten die alles bepalen | week 1 tot 2 (tegelijk) | Bjarni |
| 4 | Gratis controles, dan Apple-account en eerste test in de app | week 2 tot 4 | fase 3; betaling €99 pas na de poort |
| 5 | Server voor de gegevens | week 3 tot 6 | fase 3 |
| 6 | App-functies voor de Store | week 4 tot 8 | fase 4 |
| 7 | Store voorbereiden en TestFlight | week 7 tot 10 | fase 5 en 6 |
| 8 | Indienen, review, lancering | week 10 tot 12 | Apple (review duurt meestal 1 tot 3 dagen, een afwijzing kost een week) |
| 9 | Na de lancering | doorlopend | |

Het **kritieke pad** is: besluiten (3) → Apple-account en YouTube-test in de app (4) → server (5) → indienen (8). Fase 2 moet binnen 2 weken
klaar, zoals Bjarni vroeg, en loopt los van de rest.

---

## Poort: is het de moeite waard? (beslis voor je €99 uitgeeft)

De app kan op zijn best weinig opleveren (zie hieronder). Daarom gaan we pas verder naar de Store als de cijfers het zeggen. Zo blijft de inzet laag.

**Wat we meten (fase 1):** terugkeer (komt iemand binnen 7 en 14 dagen terug), aantal swipes en matches per bezoeker, en hoeveel testers de app echt blijven gebruiken. Daarvoor komt er een event `terug` in GoatCounter, en een korte vraag aan de testers na twee weken: "Zou je hem blijven gebruiken? Waarvoor?"

**Voorstel voor de drempels** (Bjarni past aan):
- Na 4 weken: minstens ± 50 echte bezoekers (geen Bjarni of Claude) en minstens 20% die binnen twee weken terugkomt, en testers zeggen dat ze hem blijven gebruiken. Dan doorgaan met fase 4a.
- Zit je ruim onder die cijfers, dan blijft het een PWA (gratis, geen Store) en stoppen we de Store-kosten. Dat is een geldige uitkomst: het blijft een uithangbord voor WebGen.
- Twijfel je: één verbetering testen (bv. "kies 5 films" of partner-modus) en opnieuw meten, in plaats van meteen te betalen.

**Waarom voorzichtig:** de markt is vol (JustWatch, Moviebase, Letterboxd, veel swipe-apps), mensen komen zelden vaak terug, België en Nederland zijn samen ± 17 miljoen mensen, en geld vragen of reclame tonen vraagt een apart TMDB-contract. De waarde zit vooral in een afgewerkt product voor WebGen, leerervaring en eventueel verkeer. Inkomsten zijn bijzaak.

**Mogelijke inkomsten (later te onderzoeken, niet nu):** affiliate-programma's bij streamingdiensten (niet nagegaan), een tip-pot, of een betaalde versie met TMDB-contract.

---

## Fase 1 – Fundament (nu tot week 1)

Doel: zeker zijn dat wat we hebben blijft draaien en klopt.

| Taak | Wie | Klaar als |
|---|---|---|
| Update-run (v63) laten eindigen en groen zien | Claude | run geslaagd, lijsten vernieuwd, vervaldatum verlengd |
| Maandag 14 dec: eerste automatische run controleren | Claude | groen zonder ingrijpen |
| De lijst verloopt op 18 dec: controleren dat de vervaldatum nu 14 dagen verder staat | Claude | `expiresAt` in `films-xx.json` ligt na 18 dec |
| TMDB-sleutel: later een nieuwe aanmaken en het GitHub-secret vervangen (de huidige stond in de chat) | Bjarni | oude sleutel ingetrokken |
| `YOUTUBE_API_KEY`-secret (optioneel): trailers worden dan wekelijks gecontroleerd en vervangen. Sleutel beperken tot YouTube Data API v3 | Bjarni | secret aanwezig |
| **Terugkeer meten** (event `terug`) en een feedbackknop in Instellingen; na twee weken een korte vraag aan de testers (zie de poort hierboven) | Claude | knop werkt, cijfers in GoatCounter |
| GitHub Actions vastzetten op een commitcode; GoatCounter-script door een beeldpixel vervangen | Claude | geen externe code meer in de app |
| Oude repo `Bert69420/Belbord` en bijhorende routines/koude mails opruimen (staat in de TODO) | Bjarni | repo weg |
| Feedback van de testers verzamelen en per week in de TODO zetten | samen | |

**Beslispunt:** Blijft de nieuwe feedback klein (kleine fixes) of komen er grote wensen? Grote wensen gaan in fase 6.

---

## Fase 2 – Link en code afschermen (week 1 tot 2, binnen 2 weken klaar)

Doel: testers houden een werkende link; niemand vindt de repo of de code. Dit is voor Bjarni de belangrijkste stap.

Keuze van de host (Bjarni beslist, zie `TODO.md`): **Cloudflare Pages** (gratis, onbeperkt verkeer, 500 builds per maand),
alternatief Netlify (100 GB per maand gratis), of GitHub Pages met een betaald plan (± $4 per maand, link blijft hetzelfde).

Volgorde:
1. Bjarni kiest de host en geeft een **e-mailadres** voor het privacybeleid (liefst apart voor de app).
2. Bjarni voegt twee GitHub-secrets toe (Cloudflare API-token met Pages-rechten, account-id). Claude kan geen secrets aanmaken.
3. Claude voegt "publiceren naar de host" toe aan de wekelijkse workflow en aan elke wijziging. Beide links werken nog.
4. Claude haalt alle verwijzingen naar `bert69420.github.io` en de repo uit de app (deel-afbeelding, README, privacybeleid).
5. Testers krijgen de nieuwe link. Bjarni controleert hem op een iPhone (installeren op het beginscherm, opnieuw openen).
6. Op de afgesproken dag zet Bjarni de repo op **privé**. Daarna werkt de oude link niet meer.
7. Controle: de workflow draait nog in de privé-repo (gratis Actions-tegoed: $12 per maand, genoeg voor één Linux-run per week; niet voor veel Mac-builds).

**Wat blijft openbaar:** de bestanden die de app zelf laadt (lijsten, details, regisseurs) zijn te downloaden door wie de link kent.
Dat lost fase 5 op.

---

## Fase 3 – Besluiten (week 1 tot 2)

Deze beslissingen bepalen de rest. Voor elk geef ik een advies; Bjarni kiest.

| Besluit | Opties | Advies |
|---|---|---|
| Doel van de app | gratis zonder advertenties · gratis met tip-pot · betaald · advertenties | **Gratis, geen advertenties.** Zodra er geld bij komt, heeft TMDB een apart contract nodig (onbekende prijs) en Apple houdt 15 tot 30% in. Eerst bewijzen dat mensen het gebruiken |
| Wie staat als verkoper in de Store | Bjarni persoonlijk · bedrijf (bv. WebGen) | Persoonlijk is het snelst (jouw echte naam is zichtbaar). Bedrijf vraagt een D-U-N-S-nummer en een officiële website, dat duurt weken |
| Naam | Reelswipe (favoriet) · Trailerroll · Previewpick | Pas kiezen als de merkcontrole klaar is. Geen Nederlandse naam |
| Landen bij de lancering | BE + NL · meer landen | **BE + NL**, zoals nu. Meer landen kosten per land een bouw van de lijsten en nieuwe diensten/logo's. Taal van de app (Nederlands en Engels) komt eerst |
| Accounts | geen · optioneel | **Geen** bij de lancering. Pas nodig voor meldingen of een lijst op meer toestellen |
| iOS en Android | enkel iOS · ook Android | **iOS eerst.** Android is daarna een kleine stap met dezelfde code |
| Build-dienst | Codemagic (gratis laag) · GitHub Actions macOS | **Codemagic** (500 gratis Mac-minuten per maand) |

---

## Fase 4 – Apple-account en de eerste test in de app (week 2 tot 4)

Doel: weten of de app echt werkt als iPhone-app, **zonder €99 te betalen vóór de grootste onzekerheid weggenomen is**.
Het grootste technische risico is YouTube in de app (mogelijk fout 153: YouTube weigert dan te spelen omdat de app geen echte webadres-oorsprong heeft).
Daarom gaat het werk in twee stappen: eerst gratis controles, daarna pas betalen.

**Stap 4a – Gratis controles (week 2 tot 3), niets betalen**

| # | Controle | Wie | Resultaat |
|---|---|---|---|
| 1 | Uitzoeken wat fout 153 veroorzaakt en welke oplossingen bestaan (YouTube-documentatie, Capacitor-instellingen voor de oorsprong van de app, bv. een eigen `https`-schema). Ook alternatieven: de app laat de bestanden van de site laden, of een andere afspeler | Claude | geschreven advies met een plan A en B |
| 2 | **Proef op de echte iPhone met de PWA** (website op het beginscherm): spelen de trailers, werkt geluid na een tik, hervat de speler na het scherm sluiten? Dit is niet hetzelfde als de app, maar een goede aanwijzing voor gedrag van YouTube en autoplay op iOS. Geen account nodig | Bjarni (of een tester met een iPhone) | lijst met wat werkt en wat niet |
| 3 | Eventueel een echte iPhone huren voor een uur: BrowserStack of LambdaTest hebben een proefperiode (opgeven kan zonder kaart, nakijken per dienst) | Bjarni | alternatief als er geen iPhone is |
| 4 | De vaste proefversie van de app voorbereiden: Capacitor-project met enkel een scherm dat één YouTube-trailer toont (met dezelfde instellingen als de echte app). Zo is de eerste build klein en snel (weinig build-minuten) | Claude | project klaar, nog niet gebouwd |
| 5 | Besluiten uit fase 3 genomen: privé of bedrijf, gratis zonder reclame, naam-shortlist met merkcontrole gedaan | Bjarni | beslissingen genoteerd |
| 6 | Codemagic-account aangemaakt (gratis laag) en gekoppeld aan de privé-repo | Bjarni + Claude | build-dienst klaar |

**Poort (beslispunt vóór betalen):** pas als controle 1, 2, 4, 5 en 6 klaar zijn en controle 2 geen blokkade toont, vraagt Bjarni het Apple Developer-account aan. Staat er toch een blokkade (trailers spelen niet op iOS), dan beslissen we eerst: oplossen, PWA houden of stoppen. Er is dan nog niets betaald.

**Stap 4b – Account en eerste build (week 3 tot 4), hier komt de €99**

1. Bjarni schrijft zich in als Apple Developer (privé: via de Apple Developer-app op de iPhone met Face ID of toegangscode, identiteitskaart, tweestapsverificatie; controle of dit in België in de app kan, anders via de website). Goedkeuring kan dagen duren, bij een bedrijf weken.
2. Bjarni maakt een App Store Connect-API-sleutel en geeft die aan Codemagic (zodat het automatisch ondertekent en naar TestFlight stuurt). Claude begeleidt de stappen.
3. Claude bouwt de **proefversie** (één YouTube-scherm) en stuurt die naar **TestFlight**. Bjarni installeert de TestFlight-app en test: speelt de trailer, komt er geluid, hoe gedraagt het scherm zich.
4. Slaagt dat: Claude bouwt de echte app in Capacitor en stuurt ze naar TestFlight. Bjarni test swipen, opslag (blijft het bewaard?), terugknop, veilige zones, toetsenbord.

**Per cloud-build rekenen we 10 tot 20 minuten** van de 500 gratis per maand. We testen dus eerst in de Safari-motor in de cloud (WebKit) voor we een build starten.

**Beslispunt (einde fase 4):** werkt de app in TestFlight goed genoeg om door te gaan? Zo niet: plan B (alleen PWA op het beginscherm, of eerst Android).
Daarmee is het geld pas bij een goed teken uitgegeven: de kosten (€99) komen na de controles, niet ervoor.

---

## Fase 5 – Server voor de gegevens (week 3 tot 6)

Doel: de volledige TMDB-gegevens niet meer als openbaar bestand uitgeven, en de app lichter maken.
Voorstel: Cloudflare Workers + D1 (gratis laag), alternatief Supabase.

1. Gegevens uit de wekelijkse bouw in een database zetten (titels, zoekindex, details, regisseurs, trailers).
2. Een kleine API: "geef me de titels voor mijn land en filters", "zoek op titel of regisseur", "details van een titel".
3. De app vraagt enkel wat ze nodig heeft. De zoeklijst van 2,8 MB en de regisseurs-lijst van 0,7 MB verdwijnen uit de download.
4. Gegevens maximaal 6 maanden bewaren, geen oude versies publiek laten staan (TMDB-regels).
5. Beperking tegen misbruik (aantal verzoeken per minuut), en een noodplan als de server uitvalt (de app toont dan een nette melding).

**Beslispunt:** is de server haalbaar binnen de gratis laag (aantal verzoeken per dag, opslag)? Zo niet, kiezen we een goedkoper alternatief.

---

## Fase 6 – App-functies voor de Store (week 4 tot 8)

Doel: voldoen aan Apple-richtlijn 4.2 (de app moet meer zijn dan een website) en afwerken wat testers vragen.

Verplicht:
- Deelknop (matches delen) met de native deelmenu van iOS.
- Haptische trilling bij een match en bij swipen.
- Opslag van matches en smaak in native opslag (veiliger dan webopslag).
- Splash screen, app-icoon, nette melding zonder internet.
- Taal van de app: Nederlands en Engels (nodig voor landen buiten België).
- Toegankelijkheid: tekstgrootte, VoiceOver op de hoofdschermen, contrast.

Waardevol (kies per stuk):
- Startvraag "kies 5 films" (smaak werkt meteen).
- Partner-modus: samen kiezen met een link, zonder account.
- Installeerbaar met offline cache.
- Huren of kopen tonen als iets niet op een abonnement staat.
- Zoektab: filter op "mijn diensten", en een link naar YouTube als er geen trailer is.
- Kleine datakwaliteit: "HBO Max" en "HBO Max Amazon Channel" samenvoegen, VTM GO ontbreekt in TMDB.

Later (niet voor de lancering): meldingen als een match bij jouw dienst komt (vraagt server en accounts), widget.

---

## Fase 7 – Store voorbereiden en TestFlight (week 7 tot 10)

| Onderdeel | Wie |
|---|---|
| Definitieve naam, **merkcontrole** (EU en VS) vóór de naam in de Store staat | Claude zoekt, Bjarni beslist |
| Icoon van 1024 px, schermafbeeldingen voor iPhone en iPad, korte tekst en zoekwoorden | Claude maakt, Bjarni keurt |
| Privacyantwoorden in App Store Connect (geen gegevens verzameld, behalve anonieme tellers), leeftijdsclassificatie (films kunnen volwassen inhoud tonen) | samen |
| Privacybeleid bijwerken naar de definitieve naam, contact en server | Claude |
| Uitleg voor de reviewers (geen account nodig, wat de app doet, hoe de trailers werken) | Claude |
| TMDB-vermelding duidelijk in de app (logo + melding), JustWatch-vermelding | al gedaan, nakijken |
| Voorwaarden van YouTube (embeds in een app) en van de streaminglogo's (merken van Netflix enz.) nalezen | Claude |
| Supportpagina of e-mailadres | Bjarni |
| **TestFlight-beta met 10 tot 20 testers gedurende twee weken**; feedback verwerken | samen |

**Beslispunt:** pas indienen als de beta geen blokkerende fouten toont en de crashcijfers in TestFlight rustig zijn.

---

## Fase 8 – Indienen en lancering (week 10 tot 12)

1. Indienen voor review. Meestal 1 tot 3 dagen; een afwijzing (meestal op 4.2 of op inhoud/merken) kost minstens een week extra.
2. Bij goedkeuring: lancering in België en Nederland. Aanbevolen: eerst handmatig vrijgeven, zodat de server en de lijsten verse gegevens hebben.
3. Controle van de eerste dagen: crashes, server, TMDB-gebruik, GoatCounter (of een vervanging voor de app), reacties van gebruikers.

---

## Fase 9 – Na de lancering

- Wekelijks: workflow controleren, trailers die niet meer werken vervangen, TMDB-token elk jaar vernieuwen.
- Jaarlijks: Apple Developer-lidmaatschap (€99) verlengen.
- Cijfers bekijken: terugkeer, matches per gebruiker, welke functies gebruikt worden.
- Extra landen of Android, op basis van de vraag.
- Geld verdienen (tip-pot, abonnement): eerst een contract met TMDB afsluiten (sales@themoviedb.org) en de Apple-regels voor betalingen nakijken.

---

## Kosten (schatting)

| Post | Bedrag |
|---|---|
| Apple Developer-account | €99 per jaar |
| Cloudflare Pages, Workers, D1 | gratis binnen de limieten |
| Codemagic | gratis tot 500 Mac-minuten per maand, daarna ± $0,095 per minuut |
| Domein (optioneel, voor later) | ± €10 tot €15 per jaar. Nooit zelf kopen; eerst vragen |
| TMDB | gratis zolang de app gratis is en TMDB vermeld wordt; commercieel = apart contract (prijs onbekend) |
| Merkregistratie (optioneel) | niet nodig bij de start; controle is gratis |

---

## Risico's

| Risico | Kans | Gevolg | Wat we doen |
|---|---|---|---|
| YouTube-trailers werken niet in de app | middel | grootste technische blokkade | gratis controles in fase 4a vóór de €99, proefversie in 4b |
| Afwijzing op Apple-richtlijn 4.2 (te weinig native) | middel | week vertraging | native deelknop, trilling, opslag en offline in fase 6 |
| Naam is bezet of botst met een merk | laag-middel | herdoen van assets | merkcontrole vóór de naam in de Store staat |
| TMDB verandert voorwaarden of beperkt het gebruik | laag | gegevens kwijt | server met 6 maanden bewaren, vermelding, contact met TMDB bij betaalde plannen |
| Streaminglogo's (merken) worden geweigerd | laag-middel | logo's vervangen door tekst | voorwaarden nalezen in fase 7 |
| Build-minuten op (Codemagic) | laag | wachten tot volgende maand | eerst testen met WebKit in de cloud |
| Server-limieten gratis laag | laag | kleine kost | opvolgen, alternatieven |
| Workflow faalt weer bij samenlopende pushes | laag | oude lijst blijft staan | opgelost (rebase en nieuwe poging) |
| Lijst verloopt (18 dec) | laag | gebruikers zien een oude lijst | vervaldatum wordt wekelijks verlengd; controle in fase 1 |

---

## Wat Bjarni nu moet doen (kort)

1. Host kiezen en e-mailadres geven (fase 2).
2. Cloudflare-secrets in GitHub zetten (fase 2).
3. Besluiten uit fase 3 nemen (gratis, verkoper, naam, landen).
4. Apple Developer-account pas aanvragen na de gratis controles van fase 4a (fase 4b).
5. TMDB-sleutel later vervangen, `YOUTUBE_API_KEY` toevoegen (fase 1).

Alles anders kan Claude doen en melden.
