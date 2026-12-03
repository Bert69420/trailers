// Builds films.json: a snapshot of films AND series with trailer and Belgian streaming services
// (paid and free). Usage:
//   TMDB_TOKEN=<your TMDB "API Read Access Token"> node update-films.mjs
// The token is read from the environment only. It is never written to any file.
//
// Constants
//   PAGES            pages (20 titles each) per list, per type (movie / tv)
//   CINEMA_PAGES     pages of films currently in Belgian cinemas (marked inCinema)
//   BE_PROVIDERS     Belgian services we always fetch extra titles for (TMDB provider ids)
//   GENRES           extra pages per genre (TMDB genre ids) for variety
//   FREE_SERVICES    services we treat as free to watch (free, or free with ads / an account).
//                    Everything else is a paid subscription, even if TMDB lists it under "free".
//   MAX_MOVIES/TV    upper limit per type in films.json (most popular first)
//   lang (per title) original language, so the app knows which trailers need subtitles
//   Trailers: every title in films.json has at least one trailer that YouTube confirms exists and
//   may be embedded (trailerKey), plus a backup (trailerKeys). Titles without one are left out.
//   EXPIRES_DAYS     after this many days the app stops using films.json

import { writeFileSync } from "node:fs";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMG = "https://image.tmdb.org/t/p/w780";
const REGION = "BE";
const PAGES = { all: 10, free: 6, provider: 4, genre: 2 };
// Extra titles per genre so that moods such as romance or horror have enough to show.
const GENRES = {
  movie: [10749, 27, 35, 99, 10751, 16, 53, 9648, 878, 18],
  tv: [35, 18, 9648, 80, 16, 99, 10765, 10759, 10764]
};
const CINEMA_PAGES = 2;
const BE_PROVIDERS = { "VRT MAX": 312, "VTM GO": 1909, "RTBF Auvio": 461, "RTL Play": 572, "Streamz": 1857 };
// TMDB calls Streamz "Telenet" (it carries the HBO catalogue and Streamz originals such as Callboys).
const PROVIDER_ALIAS = { "Telenet": "Streamz" };
const aliased = p => ({ ...p, provider_name: PROVIDER_ALIAS[p.provider_name] || p.provider_name });
const FREE_SERVICES = new Set(["VRT MAX", "VTM GO", "RTBF Auvio", "RTL Play", "Plex", "JustWatch TV Beta", "Filmzie", "Pluto TV", "Tubi TV", "Rakuten TV"]);
const MAX_MOVIES = 600;
const MAX_TV = 400;
const EXPIRES_DAYS = 14;
const PARALLEL = 8;

const headers = process.env.TMDB_TOKEN ? { Authorization: `Bearer ${process.env.TMDB_TOKEN}` } : {};

async function tmdb(path, params = {}, attempt = 1) {
  const url = new URL(TMDB_BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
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

// Keeps the first two working trailers per title (the second one is the backup).
async function checkTrailers(titles) {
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
}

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

function buildTitle(type, d, cinemaSet) {
  const be = d["watch/providers"]?.results?.[REGION] || {};
  const flat = (be.flatrate || []).map(aliased);
  const freeish = [...(be.free || []), ...(be.ads || [])].map(aliased);
  [...flat, ...freeish].forEach(rememberProvider);
  // Free = a free service listed under flatrate, free or ads.
  const freeNames = [...new Set([...flat, ...freeish].map(p => p.provider_name).filter(n => FREE_SERVICES.has(n)))];
  const services = flat.map(p => p.provider_name).filter(n => !freeNames.includes(n));
  const runtime = type === "movie" ? d.runtime : (d.episode_run_time?.[0] || d.last_episode_to_air?.runtime || null);
  return {
    type,
    id: d.id,
    title: type === "movie" ? d.title : d.name,
    genres: genreNames(d.genres),
    year: ((type === "movie" ? d.release_date : d.first_air_date) || "").slice(0, 4),
    lang: d.original_language || null,
    poster: TMDB_IMG + d.poster_path,
    candidates: trailerCandidates(d.videos),
    services,
    free: freeNames,
    inCinema: type === "movie" && cinemaSet.has(d.id),
    rating: Math.round((d.vote_average || 0) * 10) / 10,
    runtime: runtime || null,
    seasons: type === "tv" ? d.number_of_seasons || null : null,
    popularity: d.popularity || 0
  };
}

async function collect(type, max, cinemaSet) {
  const monetization = { with_watch_monetization_types: "flatrate|free|ads", watch_region: REGION };
  const base = { ...monetization, sort_by: "popularity.desc", "vote_count.gte": type === "movie" ? 100 : 50 };
  const idLists = [
    await listIds(type, `/discover/${type}`, base, PAGES.all),
    await listIds(type, `/discover/${type}`, { ...base, with_watch_monetization_types: "free|ads" }, PAGES.free)
  ];
  for (const genre of GENRES[type]) {
    idLists.push(await listIds(type, `/discover/${type}`, { ...base, with_genres: genre }, PAGES.genre));
  }
  for (const id of Object.values(BE_PROVIDERS)) {
    idLists.push(await listIds(type, `/discover/${type}`, { ...base, "vote_count.gte": 10, with_watch_providers: id }, PAGES.provider));
  }
  if (type === "movie") idLists.push(await listIds(type, "/movie/now_playing", { region: REGION }, CINEMA_PAGES));
  const ids = [...new Set(idLists.flat())];
  console.log(`${type}: ${ids.length} candidates, fetching details…`);

  const details = await mapLimit(ids, id =>
    tmdb(`/${type}/${id}`, { language: "en-US", include_video_language: "en,null", append_to_response: "videos,watch/providers" }).catch(() => null)
  );
  const titles = details
    .filter(d => d && d.poster_path)
    .map(d => buildTitle(type, d, cinemaSet))
    .filter(t => t.candidates.length && (t.services.length || t.free.length || t.inCinema));
  console.log(`${type}: checking trailers of ${titles.length} titles…`);
  await checkTrailers(titles);
  const withTrailer = titles.filter(t => t.trailerKey);
  console.log(`${type}: ${titles.length - withTrailer.length} titles dropped (no trailer that can be embedded)`);
  return withTrailer.sort((a, b) => b.popularity - a.popularity).slice(0, max);
}

const nowPlaying = await listIds("movie", "/movie/now_playing", { region: REGION }, CINEMA_PAGES);
const cinemaSet = new Set(nowPlaying);
const movies = await collect("movie", MAX_MOVIES, cinemaSet);
const series = await collect("tv", MAX_TV, cinemaSet);
const films = [...movies, ...series].map(({ popularity, ...t }) => t);

if (!films.length) throw new Error("No titles with trailers were found.");

// Only keep the providers that occur in the titles we kept.
const used = new Set(films.flatMap(t => [...t.services, ...t.free]));
const catalogue = Object.fromEntries(Object.entries(providers).filter(([n]) => used.has(n)));

const now = new Date();
const expires = new Date(now.getTime() + EXPIRES_DAYS * 24 * 60 * 60 * 1000);
writeFileSync("films.json", JSON.stringify({
  generatedAt: now.toISOString(),
  expiresAt: expires.toISOString(),
  region: REGION,
  providers: catalogue,
  films
}));
const freeCount = films.filter(t => t.free.length).length;
console.log(`films.json written: ${movies.length} films, ${series.length} series (${freeCount} free to watch), ${Object.keys(catalogue).length} services, expires ${expires.toISOString().slice(0, 10)}`);
