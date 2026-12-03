// Builds films.json: a snapshot of popular films, trailers and Belgian streaming services.
// Usage:  TMDB_TOKEN=<your TMDB "API Read Access Token"> node update-films.mjs
// The token is read from the environment only. It is never written to any file.
// films.json gets an expiry date: after EXPIRES_DAYS days the app stops using it.

import { writeFileSync } from "node:fs";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMG = "https://image.tmdb.org/t/p/w780";
const REGION = "BE";
const CANDIDATES = 20;
const MAX_FILMS = 12;
const EXPIRES_DAYS = 14;

const headers = process.env.TMDB_TOKEN ? { Authorization: `Bearer ${process.env.TMDB_TOKEN}` } : {};

async function tmdb(path, params = {}) {
  const url = new URL(TMDB_BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`TMDB error ${res.status} on ${path}`);
  return res.json();
}

function pickTrailerKey(videos) {
  const trailers = (videos.results || []).filter(v => v.site === "YouTube" && v.type === "Trailer");
  const best = trailers.find(v => v.official === true) || trailers[0];
  return best ? best.key : null;
}

const [genreData, popular, nowPlaying] = await Promise.all([
  tmdb("/genre/movie/list", { language: "en-US" }),
  tmdb("/movie/popular", { language: "en-US", page: 1 }),
  tmdb("/movie/now_playing", { language: "en-US", region: REGION, page: 1 })
]);
const genreMap = Object.fromEntries(genreData.genres.map(g => [g.id, g.name]));
const cinemaIds = new Set(nowPlaying.results.map(m => m.id));
const picks = popular.results.filter(m => m.poster_path).slice(0, CANDIDATES);

const loaded = await Promise.all(picks.map(async m => {
  const [videos, providers] = await Promise.all([
    tmdb(`/movie/${m.id}/videos`, { language: "en-US" }),
    tmdb(`/movie/${m.id}/watch/providers`)
  ]);
  return {
    id: m.id,
    title: m.title,
    genre: (m.genre_ids || []).slice(0, 2).map(id => genreMap[id]).filter(Boolean).join(" · "),
    year: (m.release_date || "").slice(0, 4),
    poster: TMDB_IMG + m.poster_path,
    trailerKey: pickTrailerKey(videos),
    services: providers.results?.[REGION]?.flatrate?.map(p => p.provider_name) ?? [],
    inCinema: cinemaIds.has(m.id)
  };
}));

const films = loaded.filter(f => f.trailerKey).slice(0, MAX_FILMS);
if (!films.length) throw new Error("No films with trailers were found.");

const now = new Date();
const expires = new Date(now.getTime() + EXPIRES_DAYS * 24 * 60 * 60 * 1000);
writeFileSync("films.json", JSON.stringify({
  generatedAt: now.toISOString(),
  expiresAt: expires.toISOString(),
  region: REGION,
  films
}, null, 2) + "\n");
console.log(`films.json written: ${films.length} films, expires ${expires.toISOString().slice(0, 10)}`);
