// Builds search-be.json / search-nl.json: EVERY title that is on a streaming service (flatrate, free or ads) in the country,
// for the "Zoeken" tab. Unlike films-xx.json (the swipe deck: popular titles with a working trailer, capped), this list has no
// limit and needs no trailer. Compact on purpose: one array per title.
//
//   REGION=BE node update-search.mjs      (TMDB_TOKEN as environment variable, like update-films.mjs)
//
// Item: [type (0 film, 1 serie), TMDB id, title (en), year, poster path without "/", [service numbers], [other titles], popularity, rating]
import { writeFileSync } from "node:fs";

const TMDB_BASE = "https://api.themoviedb.org/3";
const REGION = (process.env.REGION || "BE").toUpperCase();
const OUT_FILE = `search-${REGION.toLowerCase()}.json`;
const PARALLEL = 12;
const SKIP_PROVIDERS = new Set([2, 10, 2330]); // rent/buy-only stores and an empty entry (same as update-films.mjs)
const PROVIDER_ALIAS = { // same as update-films.mjs
  "Telenet": "Streamz",
  "HBO Max Amazon Channel": "HBO Max", "Crunchyroll Amazon Channel": "Crunchyroll", "MUBI Amazon Channel": "MUBI",
  "Apple TV Amazon Channel": "Apple TV", "Hayu Amazon Channel": "Hayu", "Sky Showtime Amazon Channel": "SkyShowtime"
};
const FREE_SERVICES = new Set(["GoPlay", "NPO Start", "VRT MAX", "VTM GO", "RTBF Auvio", "RTL Play", "Plex", "JustWatch TV Beta", "Filmzie", "Pluto TV", "Tubi TV", "Rakuten TV"]);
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
    await new Promise(r => setTimeout(r, Number(res.headers.get("retry-after") || 2) * 1000));
    return tmdb(path, params, attempt + 1);
  }
  if (!res.ok) throw new Error(`TMDB error ${res.status} on ${path}`);
  return res.json();
}
async function mapLimit(items, worker) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: PARALLEL }, async () => {
    while (next < items.length) { const i = next++; results[i] = await worker(items[i]); }
  }));
  return results;
}

// TMDB shows at most 500 pages (10,000 titles) per query. A bigger set is split by release date until every part fits.
const day = ms => new Date(ms).toISOString().slice(0, 10);
async function listAll(type, params, language) {
  const dateKey = type === "movie" ? "primary_release_date" : "first_air_date";
  const out = [];
  async function part(extra, from, to) {
    const p = { ...params, ...extra, language, include_adult: "false" };
    const first = await tmdb(`/discover/${type}`, { ...p, page: 1 });
    if (first.total_pages > 500 && from && to && from < to) {
      const mid = day((Date.parse(from) + Date.parse(to)) / 2);
      await part({ [`${dateKey}.gte`]: from, [`${dateKey}.lte`]: mid }, from, mid);
      await part({ [`${dateKey}.gte`]: day(Date.parse(mid) + 864e5), [`${dateKey}.lte`]: to }, day(Date.parse(mid) + 864e5), to);
      return;
    }
    out.push(...first.results);
    const pages = Array.from({ length: Math.min(500, first.total_pages) - 1 }, (_, i) => i + 2);
    (await mapLimit(pages, n => tmdb(`/discover/${type}`, { ...p, page: n }).catch(() => ({ results: [] })))).forEach(r => out.push(...r.results));
  }
  await part({}, "1870-01-01", "2100-01-01");
  return out;
}

const lists = await Promise.all(["movie", "tv"].map(t => tmdb(`/watch/providers/${t}`, { watch_region: REGION })));
const provs = new Map(); // id -> { name, logo }
for (const l of lists) for (const p of l.results || []) {
  if (SKIP_PROVIDERS.has(p.provider_id)) continue;
  provs.set(p.provider_id, { name: PROVIDER_ALIAS[p.provider_name] || p.provider_name, logo: p.logo_path || null });
}
const names = [...new Set([...provs.values()].map(p => p.name))];
const nameNo = new Map(names.map((n, i) => [n, i]));
const catalogue = {};
for (const p of provs.values()) catalogue[p.name] ||= { logo: p.logo, free: FREE_SERVICES.has(p.name) };
console.log(`${REGION}: ${provs.size} services`);

const items = [];
for (const type of ["movie", "tv"]) {
  const byId = new Map();
  for (const language of ["en-US", "nl-BE"]) {
    let n = 0;
    for (const [id, p] of provs) {
      const list = await listAll(type, { with_watch_providers: id, watch_region: REGION, with_watch_monetization_types: "flatrate|free|ads", sort_by: "popularity.desc" }, language);
      for (const r of list) {
        const title = type === "movie" ? r.title : r.name;
        const original = type === "movie" ? r.original_title : r.original_name;
        if (!title || !r.poster_path) continue;
        const e = byId.get(r.id) || { id: r.id, svc: new Set(), alts: new Set(), year: ((type === "movie" ? r.release_date : r.first_air_date) || "").slice(0, 4), poster: r.poster_path.replace(/^\//, ""), pop: r.popularity || 0, rating: Math.round((r.vote_average || 0) * 10) / 10 };
        e.svc.add(nameNo.get(p.name));
        if (language === "en-US") e.title = title; else if (title !== e.title) e.alts.add(title);
        if (original && original !== e.title) e.alts.add(original);
        if (!e.title) e.title = title;
        byId.set(r.id, e);
        n += language === "en-US" ? 1 : 0;
      }
    }
    console.log(`${REGION} ${type} ${language}: ${byId.size} titles so far`);
  }
  for (const e of byId.values()) {
    items.push([type === "movie" ? 0 : 1, e.id, e.title, e.year, e.poster, [...e.svc].sort((a, b) => a - b), [...e.alts].filter(a => a !== e.title).slice(0, 3), Math.round(e.pop * 10) / 10, e.rating]);
  }
}
const used = new Set(items.flatMap(i => i[5]));
writeFileSync(OUT_FILE, JSON.stringify({ generatedAt: new Date().toISOString(), region: REGION, names, providers: catalogue, items }));
console.log(`${OUT_FILE} written: ${items.length} titles, ${used.size} services`);
