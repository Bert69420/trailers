# Trailers – to-do

Link: https://bert69420.github.io/trailers/ · Handleiding en storingen: zie `README.md`.

## Voor het eerst echte gebruikers (volgorde)
- [ ] **Secret `TMDB_TOKEN` toevoegen in GitHub**, dan de workflow "Lijst vernieuwen" één keer handmatig starten. Zonder dit verloopt de lijst op 17 december 2026.
- [ ] Controleren op een echte iPhone en Android: afspelen, geluid na de eerste tik, hervatten na het scherm sluiten, filters, uitleg bij het eerste bezoek.
- [ ] YouTube Data API-sleutel: per trailer controleren of hij in België afspeelt en een werkende kiezen (bijv. Bob's Burgers).
- [ ] Terugkeer meten (event `terug` als iemand opent die al geswipet heeft), zodat je terugkomers ziet.
- [ ] Feedbackknop in Instellingen (WhatsApp, mail of formulier).
- [ ] Korte privacyzin in de app: YouTube en TMDB zien het IP-adres; GoatCounter telt anoniem.
- [ ] Officieel TMDB-logo in de footer (TODO-regel in `index.html`, logo van https://www.themoviedb.org/about/logos-attribution).
- [ ] TMDB-token vernieuwen op themoviedb.org en daarna de GitHub secret bijwerken.
- [ ] Oude repo `Bert69420/Belbord` verwijderen (Settings > Danger zone), samen met de Routines en koude mails die erop draaien.

## Keuzes die nog open staan
- [ ] Accounts: optioneel of verplicht, en met welke dienst (bijv. Supabase)? Nu is er bewust geen account. Pas nodig als gebruikers hun lijst op meer toestellen willen of meldingen willen.
- [ ] Eigen TMDB-sleutel in de app laten staan of verwijderen (weinig nut nu de lijst automatisch vernieuwt; bewaart een sleutel onversleuteld in de browser).
- [ ] GoatCounter-script vervangen door een beeldpixel (geen externe code in de app).
- [ ] GitHub Actions in de workflow vastzetten op een commitcode in plaats van een versienummer.
- [ ] TMDB-voorwaarden controleren voordat er ooit geld wordt verdiend met de app.

## Ideeën: features
- [ ] Laatste swipe ongedaan maken.
- [ ] Matches delen of samen kiezen met iemand anders (via link, zonder account).
- [ ] Installeerbaar maken op het beginscherm (PWA).
- [ ] Korte plot bij een titel, zoeken op titel.
- [ ] Huren of kopen tonen als een titel niet op streaming staat.
- [ ] GoPlay en VTM GO ontbreken grotendeels in TMDB (tweede bron nodig, bijv. Streaming Availability API).
- [ ] "HBO Max" en "HBO Max Amazon Channel" samenvoegen in de abonnementenlijst van Instellingen.
- [ ] Taal van de app kiezen (Nederlands of Engels).

## Bekende beperkingen
- Sommige trailers spelen in België niet af (alleen Britse of geblokkeerde uploads).
- YouTube kan reclame in een trailer tonen; dat kan niet worden uitgezet.
- De eerste trailer na het openen kan een paar seconden duren (YouTube start koud).
- "Nieuw" bij films werkt pas na de eerste wekelijkse update (nulpunt is 3 december 2026).

## Gedaan
- [x] Nieuwe YouTube-speler: één vaste speler, volledig scherm voor NL/EN, venster met ondertitels voor andere talen.
- [x] Lijst van 1978 titels met sagas, klassiekers, decennia en "Nieuw"; overzichtelijk filtervenster met teller.
- [x] Streaminglogo's boven de knoppen, meerdere genres tegelijk, uitleg bij het eerste bezoek.
- [x] Snellere start en hervatten na terugkeer in de app; reserve-trailer na 4 seconden.
- [x] Statistieken (GoatCounter), `youtube-nocookie.com`, basisbeveiliging en controle van binnenkomende gegevens.
- [x] Wekelijkse automatische vernieuwing van de lijst (GitHub Action; secret nog toe te voegen).
- [x] Validatieplan voor marketing en rondvraag (doc).
- [x] Bovenbalk en matchscherm vernieuwd; opruiming van de code.
