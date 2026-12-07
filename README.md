# Trailers

Swipe door trailers van films en series die in België te streamen zijn. Eén pagina (`index.html`), geen server, geen account.
Live: https://bert69420.github.io/trailers/
Plan naar de App Store: zie `ROADMAP.md`.

Wat er per versie veranderde: zie `CHANGELOG.md`. Bij elke nieuwe versie komt daar een regel bij.

## Hoe het werkt
- `index.html`: de hele app (opmaak, logica). Wat de gebruiker kiest (diensten, smaak, matches) blijft in de browser (`localStorage`).
- `films-be.json` en `films-nl.json`: de lijsten met titels, trailers en streamingdiensten per land (België, Nederland). Gemaakt door `update-films.mjs` uit TMDB (`REGION=NL node update-films.mjs` voor Nederland).
- `search-be.json` en `search-nl.json`: de volledige zoeklijst (alles op streaming in dat land, ± 57.000 titels, zonder trailer of limiet), gemaakt door `update-search.mjs`. De app laadt ze pas als je de tab Zoeken opent.
- `details/00.json` … `39.json`: plot (Nederlands), tagline en cast per titel, gemaakt door `update-details.mjs` (enkel nieuwe titels worden opgehaald). De app laadt één klein bestand als iemand op "Info" tikt.
- `directors.json`: regisseur (film) of maker (serie) van elke titel in de zoeklijst, gemaakt door `update-directors.mjs` (enkel nieuwe titels worden opgehaald). De app laadt het bestand de eerste keer dat Zoeken opent, voor het zoeken op regisseur.
- `trailer-cache.json`: onthoudt gevonden vervangtrailers (YouTube-zoekopdrachten kosten quota). `logos/`: eigen streaminglogo's (GoPlay).
- `.github/workflows/update-films.yml`: bouwt beide lijsten elke maandag opnieuw en pusht het (verlengt ook de vervaldatum met 14 dagen).
- Statistieken: GoatCounter (`trailers.goatcounter.com`), anoniem, zonder cookies. Alleen aantallen: `like`, `nope`, `match`, `trailer-open`.
- Trailers: YouTube (`youtube-nocookie.com`). Reclame kan YouTube zelf tonen.

## De lijst vernieuwen
Automatisch: elke maandag (tabblad Actions, "Lijst vernieuwen"). Handmatig starten: Actions > Lijst vernieuwen > Run workflow.
Eenmalig nodig: GitHub secret `TMDB_TOKEN` (Settings > Secrets and variables > Actions) met je TMDB "API Read Access Token".

Lokaal:
```bash
TMDB_TOKEN=<token> node update-films.mjs
```
Dit duurt ongeveer 10 minuten. Het token staat nooit in een bestand.

## Als er iets misgaat
| Probleem | Wat te doen |
| --- | --- |
| App vraagt om een TMDB-sleutel | De lijst van je land is verlopen. Start de workflow handmatig, of bouw lokaal. |
| Workflow faalt | Kijk in Actions naar de fout. Meestal een ongeldig of verlopen token: vervang de secret `TMDB_TOKEN`. De oude lijst blijft staan tot hij verloopt. |
| Een trailer speelt niet af | Normaal: sommige video's zijn in België geblokkeerd. Met de optionele secret `YOUTUBE_API_KEY` controleert de update elke trailer en zoekt een vervanger. |
| Geen cijfers in GoatCounter | Een adblocker blokkeert het script, of de pagina draait op localhost (die telt niet mee). |

## Waar je op moet letten
- Het TMDB-token vernieuw je op themoviedb.org (Settings > API). Werk daarna de GitHub secret bij.
- TMDB is gratis voor niet-commercieel gebruik. Verdien je ooit geld met de app (reclame, abonnement), regel dan eerst de TMDB-voorwaarden.
- Streaminggegevens komen uit TMDB / JustWatch. Dat moet in de app vermeld blijven.
