// Builds films.json: a snapshot of films with trailer and Belgian streaming services.
// Usage:  TMDB_TOKEN=<your TMDB "API Read Access Token"> node update-films.mjs
// The token is read from the environment only. It is never written to any file.
//
// Constants
//   STREAMING_PAGES  pages (20 films each) of the most popular films on a Belgian streaming service
//   CINEMA_PAGES     pages of films currently in Belgian cinemas (marked inCinema, shown with a badge)
//   MAX_FILMS        upper limit of films in films.json (most popular first)
//   EXPIRES_DAYS     after this many days the app stops using films.json

import { writeFileSync } from "node:fs";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMG = "https://image.tmdb.org/t/p/w780";
const REGION = "BE";
const STREAMING_PAGES = 15;
const CINEMA_PAGES = 2;
const MAX_FILMS = 300;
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

// First official YouTube trailer, otherwise the first YouTube trailer.
function pickTrailerKey(videos) {
  const trailers = (videos?.results || []).filter(v => v.site === "YouTube" && v.type === "Trailer");
  const best = trailers.find(v => v.official === true) || trailers[0];
  return best ? best.key : null;
}

async function listIds(path, params, pages) {
  const ids = [];
  for (let page = 1; page <= pages; page++) {
    const data = await tmdb(path, { ...params, page });
    ids.push(...data.results.filter(m => m.poster_path).map(m => m.id));
    if (page >= data.total_pages) break;
  }
  return ids;
}

const [streamingIds, cinemaIds] = await Promise.all([
  listIds("/discover/movie", {
    language: "en-US",
    watch_region: REGION,
    with_watch_monetization_types: "flatrate",
    sort_by: "popularity.desc",
    "vote_count.gte": 100
  }, STREAMING_PAGES),
  listIds("/movie/now_playing", { language: "en-US", region: REGION }, CINEMA_PAGES)
]);
const cinemaSet = new Set(cinemaIds);
const ids = [...new Set([...streamingIds, ...cinemaIds])];
console.log(`${ids.length} candidate films, fetching details…`);

// One call per film: details + videos + watch providers.
const details = await mapLimit(ids, id =>
  tmdb(`/movie/${id}`, {
    language: "en-US",
    include_video_language: "en,null",
    append_to_response: "videos,watch/providers"
  }).catch(() => null)
);

const films = details
  .filter(m => m && m.poster_path)
  .map(m => ({
    id: m.id,
    title: m.title,
    genre: (m.genres || []).slice(0, 2).map(g => g.name).join(" · "),
    year: (m.release_date || "").slice(0, 4),
    poster: TMDB_IMG + m.poster_path,
    trailerKey: pickTrailerKey(m.videos),
    services: (m["watch/providers"]?.results?.[REGION]?.flatrate || []).map(p => p.provider_name),
    inCinema: cinemaSet.has(m.id),
    popularity: m.popularity || 0
  }))
  .filter(f => f.trailerKey)
  .sort((a, b) => b.popularity - a.popularity)
  .slice(0, MAX_FILMS)
  .map(({ popularity, ...film }) => film);

if (!films.length) throw new Error("No films with trailers were found.");

const now = new Date();
const expires = new Date(now.getTime() + EXPIRES_DAYS * 24 * 60 * 60 * 1000);
writeFileSync("films.json", JSON.stringify({
  generatedAt: now.toISOString(),
  expiresAt: expires.toISOString(),
  region: REGION,
  films
}));
const withServices = films.filter(f => f.services.length).length;
console.log(`films.json written: ${films.length} films (${withServices} with a streaming service), expires ${expires.toISOString().slice(0, 10)}`);
