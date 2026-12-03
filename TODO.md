# Trailers – to-do

Link: https://bert69420.github.io/trailers/

## Nu open
- [ ] Officieel TMDB-logo in de footer zetten (TODO-regel in `index.html`, logo van https://www.themoviedb.org/about/logos-attribution).
- [ ] TMDB-token vernieuwen op themoviedb.org (Settings → API). De oude stond in de omgeving van de bouwsessie.
- [ ] Oude repo `Bert69420/Belbord` verwijderen (Settings → Danger zone), samen met de Routines en de koude mails die erop draaien.
- [ ] Controleren op een echte iPhone en Android: ondertitels, geluid na de eerste tik, play-tekens in de preview.
- [ ] Vervaldatum van `films.json`: 17 december 2026. Daarna nieuwe lijst maken met `node update-films.mjs`.

## Bekende beperkingen
- iPhone/Safari: de trailer start niet vanzelf op de kaart (alleen de poster). De knop "▶ Trailer" werkt wel, met geluid. Mogelijke oplossing later: één vaste YouTube-speler die van trailer wisselt (dan blijft geluid aan na de eerste tik).
- Sommige titels hebben alleen trailers die in België niet afspelen (bijv. Bob's Burgers: enkel Britse uploads). Oplossing: YouTube Data API-sleutel om te controleren en te vervangen.

## Accounts (in onderzoek)
- [ ] Kiezen: Supabase (aanbevolen) of andere login. Zie het voorstel in de chat. Nu is er bewust geen account.

## Ideeën: features
- [ ] GoPlay en VTM GO ontbreken grotendeels in TMDB. Tweede bron nodig (bijv. Streaming Availability API, vraagt een sleutel).
- [ ] Al geswipete films onthouden, zodat ze niet terugkomen na een filter.
- [ ] Een lijst met je "matches" (bekijk, verwijder, deel).
- [ ] Films in willekeurige volgorde in plaats van populairste eerst.
- [ ] Filter op genre en op jaar.
- [ ] "HBO Max" en "HBO Max Amazon Channel" samenvoegen in de abonnementenlijst.
- [ ] Huren of kopen tonen als een film niet op streaming staat.
- [ ] Taal van de app kiezen (Nederlands of Engels).

## Ideeën: upgrades
- [ ] Lijst automatisch elke week vernieuwen (planning of GitHub Action), zodat de link niet verloopt.
- [ ] Trailer-preview vooraf laden voor de volgende kaart, zodat swipen sneller voelt.
- [ ] Installeerbaar maken als app op het beginscherm (PWA).

## Gedaan
- [x] Ondertitels passen: de trailer staat nu volledig in beeld (instelbaar), opruiming (voorbeeldmodus weg), geen geluid achter het match-scherm.
- [x] Bovenbalk opgeruimd (ontwerp A): alleen Films | Series bovenaan, stemming en "Mijn diensten" achter de filterknop.
- [x] Films en series apart, stemmingen, smaak leren van swipes, gratis Belgische zenders, Streamz (TMDB-naam "Telenet").
- [x] Elke titel heeft een gecontroleerde trailer (YouTube-check bij het bouwen van `films.json`).
- [x] Eén bestand `index.html` met toestelrand, swipen, match en trailer-sheet.
- [x] Lijst van 300 films met trailer en streamingdiensten (`films.json` met vervaldatum).
- [x] Filter "Alles/Thuis" en "Mijn abo's".
- [x] Titel vervaagt tijdens de trailer, ondertitels aan.
- [x] Preview speelt de hele trailer, met aan/uit-knop en geluidsknop.
