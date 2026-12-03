# Trailers – to-do

Link: https://bert69420.github.io/trailers/

## Nu open
- [ ] Officieel TMDB-logo in de footer zetten (TODO-regel in `index.html`, logo van https://www.themoviedb.org/about/logos-attribution).
- [ ] TMDB-token vernieuwen op themoviedb.org (Settings → API). De oude stond in de omgeving van de bouwsessie.
- [ ] Oude repo `Bert69420/Belbord` verwijderen (Settings → Danger zone), samen met de Routines en de koude mails die erop draaien.
- [ ] Controleren op een echte iPhone en Android: ondertitels, geluid na de eerste tik, play-tekens in de preview.
- [ ] Vervaldatum van `films.json`: 17 december 2026. Daarna nieuwe lijst maken met `node update-films.mjs`.

## Ideeën: features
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
- [x] Eén bestand `index.html` met toestelrand, swipen, match en trailer-sheet.
- [x] Lijst van 300 films met trailer en streamingdiensten (`films.json` met vervaldatum).
- [x] Filter "Alles/Thuis" en "Mijn abo's".
- [x] Titel vervaagt tijdens de trailer, ondertitels aan.
- [x] Preview speelt de hele trailer, met aan/uit-knop en geluidsknop.
