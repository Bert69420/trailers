// Builds films-be.json (REGION=BE) or films-nl.json (REGION=NL): a snapshot of films AND series with trailer and Belgian streaming services
// (paid and free). Usage:
//   TMDB_TOKEN=<your TMDB "API Read Access Token"> [REGION=NL] node update-films.mjs
// The token is read from the environment only. It is never written to any file.
//
// Constants
//   PAGES            pages (20 titles each) per list, per type (movie / tv)
//   CINEMA_PAGES     pages of films currently in Belgian cinemas (marked inCinema)
//   beProviders()    every Belgian service TMDB lists is fetched; BIG_PROVIDERS get more pages
//   GENRES           extra pages per genre (TMDB genre ids) for variety
//   FREE_SERVICES    services we treat as free to watch (free, or free with ads / an account).
//                    Everything else is a paid subscription, even if TMDB lists it under "free".
//   MAX_MOVIES/TV    upper limit per type in films.json (most popular first)
//   lang (per title) original language, so the app knows which trailers need subtitles
//   collection (films) the saga a film belongs to ({ id, name }); the other parts that are on a Belgian
//                    service are added too, and sagas are never cut in half by MAX_MOVIES
//   firstSeen        date this title first appeared in films.json ("new this week" in the app). The first build
//                    with this feature is the baseline: nothing is marked new then.
//   newSeason        series whose latest season (2 or higher) started within the last 60 days
//   Trailers: every title in films.json has at least one trailer that YouTube confirms exists and
//   may be embedded (trailerKey), plus a backup (trailerKeys). Titles without one are left out.
//   EXPIRES_DAYS     after this many days the app stops using films.json

import { existsSync, readFileSync, writeFileSync } from "node:fs";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMG = "https://image.tmdb.org/t/p/w780";
// Which country to build: REGION=BE (default) or REGION=NL. Output: films-be.json / films-nl.json.
const REGION = (process.env.REGION || "BE").toUpperCase();
const OUT_FILE = `films-${REGION.toLowerCase()}.json`;
const PAGES = { all: 60, free: 20, provider: 10, bigProvider: 30, genre: 12, dutch: 15 };
// Extra titles per genre so that moods such as romance or horror have enough to show.
const GENRES = {
  movie: [10749, 27, 35, 99, 10751, 16, 53, 9648, 878, 18],
  tv: [35, 18, 9648, 80, 16, 99, 10765, 10759, 10764]
};
const CINEMA_PAGES = 2;
// Every service TMDB lists for Belgium is fetched (see beProviders()); these big catalogues get more pages.
const BIG_PROVIDERS = new Set([8, 119, 337, 1899, 1857, 538, 350, 461, 312, 572, 311]); // Netflix, Prime, Disney+, HBO Max, Streamz, Plex, Apple TV, Auvio, VRT MAX, RTL Play, Be TV Go
// Rent/buy-only stores and an empty entry: they never give "flatrate / free / ads" titles.
// Dutch services get more pages too (Videoland, NPO Start, SkyShowtime, Viaplay, NLZIET, Ziggo TV, KPN, Film1).
[72, 360, 1773, 76, 472, 297, 563, 396].forEach(id => BIG_PROVIDERS.add(id));
const SKIP_PROVIDERS = new Set([2, 10, 2330]);
// TMDB calls Streamz "Telenet" (it carries the HBO catalogue and Streamz originals such as Callboys).
// "X via Amazon Channel" is the same subscription as X: merge them, so "only my services" works for both.
const PROVIDER_ALIAS = {
  "Telenet": "Streamz",
  "HBO Max Amazon Channel": "HBO Max", "Crunchyroll Amazon Channel": "Crunchyroll", "MUBI Amazon Channel": "MUBI",
  "Apple TV Amazon Channel": "Apple TV", "Hayu Amazon Channel": "Hayu", "Sky Showtime Amazon Channel": "SkyShowtime"
};
const aliased = p => ({ ...p, provider_name: PROVIDER_ALIAS[p.provider_name] || p.provider_name });
const FREE_SERVICES = new Set(["GoPlay", "NPO Start", "VRT MAX", "VTM GO", "RTBF Auvio", "RTL Play", "Plex", "JustWatch TV Beta", "Filmzie", "Pluto TV", "Tubi TV", "Rakuten TV"]);
const MAX_MOVIES = 6000;
const MAX_TV = 2500;
const MIN_SAGA = 3; // a saga with at least this many titles is kept whole
const EXPIRES_DAYS = 14;
const PARALLEL = 12;

// GoPlay (play.tv) is not a TMDB/JustWatch provider. Its public catalogue page lists every programme and film;
// we read that page once and match the titles to TMDB (exact title match only), see loadGoPlay().
const GOPLAY_URL = "https://www.play.tv/programmas";
const GOPLAY = "GoPlay";
const goplayIds = { movie: new Set(), tv: new Set() };

// TMDB gives two kinds of credentials: the long "API Read Access Token" (Bearer) or the 32-character "API Key" (query parameter).
const TOKEN = process.env.TMDB_TOKEN || "";
const IS_KEY = /^[0-9a-f]{32}$/i.test(TOKEN);
const headers = TOKEN && !IS_KEY ? { Authorization: `Bearer ${TOKEN}` } : {};

async function tmdb(path, params = {}, attempt = 1) {
  const url = new URL(TMDB_BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  if (IS_KEY) url.searchParams.set("api_key", TOKEN);
  const res = await fetch(url, { headers });
  if (res.status === 429 && attempt <= 4) {
    const wait = Number(res.headers.get("retry-after") || 2) * 1000;
    await new Promise(r => setTimeout(r, wait));
    return tmdb(path, params, attempt + 1);
  }
  if (!res.ok) throw new Error(`TMDB error ${res.status} on ${path}`);
  return res.json();
}

// Runs `worker` over `items` with at most PARALLEL calls at the same time.
async function mapLimit(items, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i]);
    }
  }
  await Promise.all(Array.from({ length: PARALLEL }, run));
  return results;
}

// Candidate trailers, best first: official trailer, trailer, official teaser, teaser.
// Fan edits, reactions and the like are left out.
const plain = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim();

// Reads the JSON list from the Next.js payload of play.tv/programmas.
async function readGoPlayCatalogue() {
  const res = await fetch(GOPLAY_URL, { headers: { "User-Agent": "Mozilla/5.0 (compatible; trailers-list-builder)" } });
  if (!res.ok) throw new Error(`GoPlay page returned ${res.status}`);
  const html = await res.text();
  const chunks = [...html.matchAll(/self\.__next_f\.push\(\[1,"(.*?)"\]\)<\/script>/gs)].map(m => JSON.parse(`"${m[1]}"`));
  const text = chunks.join("");
  const start = text.indexOf('"results":[');
  if (start < 0) throw new Error("GoPlay page has no results list");
  let i = start + '"results":'.length, depth = 0, inStr = false;
  for (let j = i; j < text.length; j++) {
    const c = text[j];
    if (inStr) { if (c === "\\") j++; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === "[") depth++;
    else if (c === "]" && --depth === 0) { return JSON.parse(text.slice(i, j + 1)).map(r => ({ ...r.data, subtype: r.subtype })); }
  }
  throw new Error("GoPlay results list is not closed");
}

async function loadGoPlay() {
  if (REGION !== "BE") return;
  try {
    const items = (await readGoPlayCatalogue()).filter(d => d?.title && d.brandName !== "Streamz"); // Streamz titles are already under Streamz
    if (items.length < 200) throw new Error(`only ${items.length} GoPlay titles found`);
    console.log(`GoPlay: ${items.length} titles on the catalogue page, matching to TMDB…`);
    const match = async d => {
      const wanted = plain(d.title);
      const kinds = d.subtype === "movie" ? ["movie", "tv"] : ["tv", "movie"];
      for (const kind of kinds) {
        const r = await tmdb(`/search/${kind}`, { query: d.title, language: "en-US", include_adult: "false" }).catch(() => null);
        const hit = (r?.results || [])
          .filter(x => x.poster_path && [plain(x.title || x.name), plain(x.original_title || x.original_name)].includes(wanted))
          .sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0))[0];
        if (hit) return { kind, id: hit.id };
      }
      return null;
    };
    const found = (await mapLimit(items, match)).filter(Boolean);
    found.forEach(m => goplayIds[m.kind].add(m.id));
    console.log(`GoPlay: matched ${found.length} of ${items.length} (${goplayIds.movie.size} films, ${goplayIds.tv.size} series)`);
  } catch (e) {
    console.warn(`GoPlay skipped: ${e.message}`);
  }
}

const NOT_A_TRAILER = /\b(fan[- ]?(made|edit)?|edit|reaction|parody|review|breakdown|explained|concept|recap|spoof)\b/i;
function trailerCandidates(videos) {
  const rank = v => (v.type === "Trailer" ? 0 : 2) + (v.official === true ? 0 : 1);
  return (videos?.results || [])
    .filter(v => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser") && !NOT_A_TRAILER.test(v.name || ""))
    .sort((a, b) => rank(a) - rank(b))
    .map(v => v.key)
    .filter((k, i, all) => all.indexOf(k) === i)
    .slice(0, 5);
}

// YouTube's oEmbed answers 200 only when the video exists, is public and may be embedded on other sites.
async function embeddable(key) {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(key)}&format=json`);
    if (!res.ok) return false;
    const info = await res.json();
    return !NOT_A_TRAILER.test(info.title || "");
  } catch (e) {
    return false;
  }
}

// With a YouTube Data API key (YOUTUBE_API_KEY) every trailer is checked for real: public or unlisted, embeddable and not blocked
// in this country. A title without a working trailer is searched on YouTube (limited per run, answers are kept in trailer-cache.json).
// Without a key the oEmbed check above is used.
const YT_KEY = process.env.YOUTUBE_API_KEY || "";
const YT_SEARCH_LIMIT = Number(process.env.YT_SEARCH_LIMIT || 40); // a search costs 100 of the 10,000 daily units
const CACHE_FILE = "trailer-cache.json";
const CACHE_RETRY_DAYS = 30;
let trailerCache = {};
try { if (existsSync(CACHE_FILE)) trailerCache = JSON.parse(readFileSync(CACHE_FILE, "utf8")); } catch (e) { trailerCache = {}; }

async function ytApi(path, params) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { "X-Goog-Api-Key": YT_KEY } });
  if (!res.ok) throw new Error(`YouTube API ${res.status}: ${(await res.text()).slice(0, 160)}`);
  return res.json();
}

// key -> true when the video can be played in an embedded player in REGION.
async function ytPlayable(keys) {
  const result = new Map();
  const todo = [...new Set(keys)];
  for (let i = 0; i < todo.length; i += 50) {
    const ids = todo.slice(i, i + 50);
    const data = await ytApi("videos", { part: "status,contentDetails", id: ids.join(","), maxResults: 50 });
    const got = new Map((data.items || []).map(v => [v.id, v]));
    for (const id of ids) {
      const v = got.get(id);
      const st = v?.status || {};
      const rr = v?.contentDetails?.regionRestriction;
      result.set(id, !!v && ["public", "unlisted"].includes(st.privacyStatus) && st.embeddable === true && st.uploadStatus === "processed"
        && !rr?.blocked?.includes(REGION) && !(rr?.allowed && !rr.allowed.includes(REGION)));
    }
  }
  return result;
}

async function searchTrailer(t) {
  const data = await ytApi("search", { part: "snippet", q: `${t.title} ${t.year || ""} official trailer`.trim(), type: "video", videoEmbeddable: "true", regionCode: REGION, maxResults: 6 });
  const want = plain(t.title);
  const found = (data.items || []).filter(i => {
    const name = i.snippet?.title || "";
    return plain(name).includes(want) && /trailer|teaser/i.test(name) && !NOT_A_TRAILER.test(name);
  }).map(i => i.id?.videoId).filter(Boolean);
  if (!found.length) return [];
  const ok = await ytPlayable(found);
  return found.filter(k => ok.get(k)).slice(0, 2);
}

// Keeps the first two working trailers per title (the second one is the backup).
async function checkTrailers(titles) {
  if (!YT_KEY) {
    await mapLimit(titles, async t => {
      const valid = [];
      for (const key of t.candidates) {
        if (await embeddable(key)) valid.push(key);
        if (valid.length === 2) break;
      }
      t.trailerKeys = valid;
      t.trailerKey = valid[0] || null;
      delete t.candidates;
    });
    return;
  }
  const cacheId = t => `${t.type}-${t.id}`;
  const playable = await ytPlayable([...titles.flatMap(t => t.candidates), ...titles.flatMap(t => trailerCache[cacheId(t)]?.keys || [])]);
  const missing = [];
  for (const t of titles) {
    let valid = t.candidates.filter(k => playable.get(k)).slice(0, 2);
    const cached = trailerCache[cacheId(t)];
    if (!valid.length && cached?.keys?.length) valid = cached.keys.filter(k => playable.get(k)).slice(0, 2);
    const fresh = cached && (Date.now() - new Date(cached.at).getTime()) < CACHE_RETRY_DAYS * 86400000;
    if (!valid.length && !fresh) missing.push(t);
    t.trailerKeys = valid;
    t.trailerKey = valid[0] || null;
  }
  // Most popular titles first, as far as the daily quota allows.
  missing.sort((a, b) => b.popularity - a.popularity);
  const batch = missing.slice(0, Math.max(0, YT_SEARCH_LIMIT - ytSearches));
  let rescued = 0;
  for (const t of batch) {
    ytSearches++;
    try {
      const keys = await searchTrailer(t);
      trailerCache[cacheId(t)] = { keys, at: TODAY };
      if (keys.length) { t.trailerKeys = keys; t.trailerKey = keys[0]; rescued++; }
    } catch (e) {
      console.warn(`YouTube search stopped: ${e.message}`);
      ytSearches = YT_SEARCH_LIMIT;
      break;
    }
  }
  titles.forEach(t => delete t.candidates);
  writeFileSync(CACHE_FILE, JSON.stringify(trailerCache));
  console.log(`YouTube: ${titles.filter(t => !t.trailerKey).length} of ${titles.length} titles without a working trailer; searched ${batch.length}, found ${rescued} (${missing.length - batch.length} left for the next run)`);
}
let ytSearches = 0;

// TV combines some genres ("Action & Adventure"); split them so films and series share names.
const GENRE_SPLIT = {
  "Action & Adventure": ["Action", "Adventure"],
  "Sci-Fi & Fantasy": ["Science Fiction", "Fantasy"],
  "War & Politics": ["War"]
};
function genreNames(genres) {
  const names = [];
  for (const g of genres || []) for (const n of GENRE_SPLIT[g.name] || [g.name]) if (!names.includes(n)) names.push(n);
  return names.slice(0, 3);
}

async function listIds(type, path, params, pages) {
  const ids = [];
  for (let page = 1; page <= pages; page++) {
    const data = await tmdb(path, { language: "en-US", ...params, page });
    ids.push(...data.results.filter(m => m.poster_path).map(m => m.id));
    if (page >= data.total_pages) break;
  }
  return ids;
}

const providers = {}; // name -> { logo, free }
function rememberProvider(p) {
  providers[p.provider_name] ||= { logo: p.logo_path || null, free: FREE_SERVICES.has(p.provider_name) };
}

const TODAY = new Date().toISOString().slice(0, 10);
function hasNewSeason(d) {
  const aired = (d.seasons || []).filter(s => s.season_number >= 2 && s.air_date && s.air_date <= TODAY)
    .sort((a, b) => b.season_number - a.season_number);
  return aired.length > 0 && Date.now() - new Date(aired[0].air_date).getTime() < 60 * 24 * 60 * 60 * 1000;
}
// Directors (films) or creators (series), at most two names, for the "Regisseur" search.
function directors(type, d) {
  const names = type === "movie"
    ? (d.credits?.crew || []).filter(c => c.job === "Director").map(c => c.name)
    : (d.created_by || []).map(c => c.name);
  const unique = [...new Set(names.filter(n => typeof n === "string" && n.trim()))].slice(0, 2);
  return unique.length ? { dir: unique } : {};
}

function buildTitle(type, d, cinemaSet) {
  const be = d["watch/providers"]?.results?.[REGION] || {};
  const flat = (be.flatrate || []).map(aliased);
  const freeish = [...(be.free || []), ...(be.ads || [])].map(aliased);
  [...flat, ...freeish].forEach(rememberProvider);
  // Free = a free service listed under flatrate, free or ads.
  const freeNames = [...new Set([...flat, ...freeish].map(p => p.provider_name).filter(n => FREE_SERVICES.has(n)))];
  if (goplayIds[type].has(d.id)) { freeNames.push(GOPLAY); providers[GOPLAY] ||= { logo: null, free: true }; }
  const services = [...new Set(flat.map(p => p.provider_name))].filter(n => !freeNames.includes(n));
  const runtime = type === "movie" ? d.runtime : (d.episode_run_time?.[0] || d.last_episode_to_air?.runtime || null);
  return {
    type,
    id: d.id,
    title: type === "movie" ? d.title : d.name,
    genres: genreNames(d.genres),
    year: ((type === "movie" ? d.release_date : d.first_air_date) || "").slice(0, 4),
    lang: d.original_language || null,
    // Anime = animation from Japan (or China / Korea). Stored as a flag because `genres` keeps only 3 names, which may not include Animation.
    ...((d.genres || []).some(g => g.name === "Animation") && ["ja", "zh", "ko"].includes(d.original_language) ? { anime: true } : {}),
    poster: TMDB_IMG + d.poster_path,
    candidates: trailerCandidates(d.videos),
    services,
    free: freeNames,
    inCinema: type === "movie" && cinemaSet.has(d.id),
    rating: Math.round((d.vote_average || 0) * 10) / 10,
    runtime: runtime || null,
    seasons: type === "tv" ? d.number_of_seasons || null : null,
    ...(type === "movie" && d.belongs_to_collection
      ? { collection: { id: d.belongs_to_collection.id, name: d.belongs_to_collection.name.replace(/\s*[-–]?\s*(Collection|Filmreeks|Saga|Trilogy|Film Series)$/i, "").trim() } }
      : {}),
    ...(type === "tv" && hasNewSeason(d) ? { newSeason: true } : {}),
    ...directors(type, d),
    popularity: d.popularity || 0
  };
}

// All streaming services TMDB knows for Belgium (movies and series together).
async function beProviders() {
  const lists = await Promise.all(["movie", "tv"].map(t => tmdb(`/watch/providers/${t}`, { watch_region: REGION })));
  const byId = new Map();
  for (const l of lists) for (const p of l.results || []) if (!SKIP_PROVIDERS.has(p.provider_id)) byId.set(p.provider_id, p.provider_name);
  return [...byId.entries()];
}

async function collect(type, max, cinemaSet) {
  const monetization = { with_watch_monetization_types: "flatrate|free|ads", watch_region: REGION };
  const base = { ...monetization, sort_by: "popularity.desc", "vote_count.gte": type === "movie" ? 100 : 50 };
  const jobs = [
    { params: base, pages: PAGES.all },
    { params: { ...base, with_watch_monetization_types: "free|ads" }, pages: PAGES.free }
  ];
  for (const genre of GENRES[type]) jobs.push({ params: { ...base, with_genres: genre }, pages: PAGES.genre });
  const bePs = await beProviders();
  console.log(`${type}: ${bePs.length} services in ${REGION}`);
  for (const [id] of bePs) {
    jobs.push({ params: { ...base, "vote_count.gte": 3, with_watch_providers: id }, pages: BIG_PROVIDERS.has(id) ? PAGES.bigProvider : PAGES.provider });
  }
  // Dutch-language titles (Flikken, F.C. De Kampioenen, Thuis…): few votes, so they would never make the popularity lists.
  jobs.push({ params: { ...base, "vote_count.gte": 3, with_original_language: "nl" }, pages: PAGES.dutch });
  // French-language titles for Wallonia (Auvio, RTL Play, Be TV Go): also few votes.
  if (REGION === "BE") jobs.push({ params: { ...base, "vote_count.gte": 3, with_original_language: "fr" }, pages: PAGES.dutch });
  const idLists = await mapLimit(jobs, j => listIds(type, `/discover/${type}`, j.params, j.pages));
  if (type === "movie") idLists.push(await listIds(type, "/movie/now_playing", { region: REGION }, CINEMA_PAGES));
  const ids = [...new Set([...idLists.flat(), ...goplayIds[type]])];
  console.log(`${type}: ${ids.length} candidates, fetching details…`);

  const fetchDetails = id =>
    tmdb(`/${type}/${id}`, { language: "en-US", include_video_language: "en,null,nl", append_to_response: "videos,watch/providers,credits" }).catch(() => null);
  let details = await mapLimit(ids, fetchDetails);
  if (type === "movie") {
    // Sagas: add the other released parts of every collection (they only stay if a Belgian service has them).
    const have = new Set(ids);
    const collectionIds = [...new Set(details.filter(d => d?.belongs_to_collection).map(d => d.belongs_to_collection.id))];
    const collections = await mapLimit(collectionIds, id => tmdb(`/collection/${id}`, { language: "en-US" }).catch(() => null));
    const extra = [...new Set(collections.filter(Boolean).flatMap(c =>
      (c.parts || []).filter(p => p.poster_path && p.release_date && p.release_date <= TODAY && !have.has(p.id)).map(p => p.id)))];
    console.log(`movie: ${collectionIds.length} sagas, ${extra.length} extra parts to check`);
    details = details.concat(await mapLimit(extra, fetchDetails));
  }
  const titles = details
    .filter(d => d && d.poster_path)
    .map(d => buildTitle(type, d, cinemaSet))
    .filter(t => t.candidates.length && (t.services.length || t.free.length || t.inCinema));
  console.log(`${type}: checking trailers of ${titles.length} titles…`);
  await checkTrailers(titles);
  const withTrailer = titles.filter(t => t.trailerKey);
  console.log(`${type}: ${titles.length - withTrailer.length} titles dropped (no trailer that can be embedded)`);
  const sorted = withTrailer.sort((a, b) => b.popularity - a.popularity);
  const keep = new Set(sorted.slice(0, max));
  // A saga is never cut in half: when it has MIN_SAGA or more titles, all of them stay.
  const bySaga = new Map();
  for (const t of sorted) if (t.collection) bySaga.set(t.collection.id, [...(bySaga.get(t.collection.id) || []), t]);
  for (const parts of bySaga.values()) if (parts.length >= MIN_SAGA) parts.forEach(t => keep.add(t));
  sorted.filter(t => t.free.includes(GOPLAY)).forEach(t => keep.add(t)); // everything on GoPlay stays
  sorted.filter(t => t.lang === "nl" || (REGION === "BE" && t.lang === "fr")).forEach(t => keep.add(t)); // Dutch (and in Belgium French) titles always stay
  return sorted.filter(t => keep.has(t));
}

await loadGoPlay();
const nowPlaying = await listIds("movie", "/movie/now_playing", { region: REGION }, CINEMA_PAGES);
const cinemaSet = new Set(nowPlaying);
const movies = await collect("movie", MAX_MOVIES, cinemaSet);
const series = await collect("tv", MAX_TV, cinemaSet);
// "New": a title that was not in the previous films.json. The first build with this feature is the baseline.
let previous = null;
try { if (existsSync(OUT_FILE)) previous = JSON.parse(readFileSync(OUT_FILE, "utf8")); } catch (e) { previous = null; }
const known = new Map((previous?.films || []).map(t => [`${t.type}-${t.id}`, t]));
const baseline = !previous?.firstSeenTracked; // set by the first build that knows about firstSeen
const goplayTracked = Object.hasOwn(previous?.providers || {}, GOPLAY);
const firstSeenOf = t => {
  const before = known.get(`${t.type}-${t.id}`);
  if (before) return before.firstSeen || null;
  if (!goplayTracked && t.free.includes(GOPLAY)) return null; // the first build with GoPlay adds its whole back catalogue: not "new"
  return baseline ? null : TODAY;
};
const films = [...movies, ...series].map(({ popularity, ...t }) => {
  const firstSeen = firstSeenOf(t);
  return firstSeen ? { ...t, firstSeen } : t;
});

if (!films.length) throw new Error("No titles with trailers were found.");

// Only keep the providers that occur in the titles we kept.
const used = new Set(films.flatMap(t => [...t.services, ...t.free]));
// Services TMDB has no logo for use a file from our own logos/ folder.
const LOCAL_LOGOS = { [GOPLAY]: "logos/goplay.png" };
for (const [name, file] of Object.entries(LOCAL_LOGOS)) if (providers[name] && !providers[name].logo) providers[name].logo = file;
const catalogue = Object.fromEntries(Object.entries(providers).filter(([n]) => used.has(n)));

const now = new Date();
const expires = new Date(now.getTime() + EXPIRES_DAYS * 24 * 60 * 60 * 1000);
writeFileSync(OUT_FILE, JSON.stringify({
  generatedAt: now.toISOString(),
  expiresAt: expires.toISOString(),
  region: REGION,
  firstSeenTracked: true,
  providers: catalogue,
  films
}));
const freeCount = films.filter(t => t.free.length).length;
console.log(`${OUT_FILE} written: ${movies.length} films, ${series.length} series (${freeCount} free to watch), ${Object.keys(catalogue).length} services, expires ${expires.toISOString().slice(0, 10)}`);
