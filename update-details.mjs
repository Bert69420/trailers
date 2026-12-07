// Builds details/00.json … details/39.json: a short plot (Dutch, English when no Dutch exists), a tagline and the top cast
// of every title in films-be.json and films-nl.json. The app loads one small file (id % 40) when someone taps "Info".
// Only titles without details yet are fetched, so the weekly run is quick.
//
//   TMDB_TOKEN=<token> node update-details.mjs      (run it after update-films.mjs)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const TMDB_BASE = "https://api.themoviedb.org/3";
const CHUNKS = 40;
const PARALLEL = 12;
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
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: PARALLEL }, async () => { while (next < items.length) { const i = next++; out[i] = await worker(items[i]); } }));
  return out;
}
const short = (t, max = 420) => {
  t = String(t || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > max * 0.5 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, "") + "…";
};

const wanted = new Map(); // "m123" -> [type, id]
for (const f of ["films-be.json", "films-nl.json"]) {
  if (!existsSync(f)) continue;
  for (const t of JSON.parse(readFileSync(f, "utf8")).films) wanted.set(`${t.type === "tv" ? "t" : "m"}${t.id}`, [t.type, t.id]);
}
const chunkOf = key => Number(key.slice(1)) % CHUNKS;
const file = n => `details/${String(n).padStart(2, "0")}.json`;
mkdirSync("details", { recursive: true });

const chunks = Array.from({ length: CHUNKS }, (_, n) => { try { return existsSync(file(n)) ? JSON.parse(readFileSync(file(n), "utf8")) : {}; } catch (e) { return {}; } });
const known = new Set(chunks.flatMap(c => Object.keys(c)));
const missing = [...wanted.keys()].filter(k => !known.has(k));
console.log(`${wanted.size} titles, ${missing.length} without details yet`);

let done = 0;
await mapLimit(missing, async key => {
  const [type, id] = wanted.get(key);
  let d = null;
  try {
    d = await tmdb(`/${type}/${id}`, { language: "nl-BE", append_to_response: "credits" });
    let overview = d.overview, tagline = d.tagline;
    if (!overview) { const en = await tmdb(`/${type}/${id}`, { language: "en-US" }); overview = en.overview; tagline = tagline || en.tagline; }
    const cast = (d.credits?.cast || []).slice(0, 5).map(c => c.name).filter(Boolean);
    const entry = {};
    if (overview) entry.o = short(overview);
    if (tagline) entry.t = short(tagline, 120);
    if (cast.length) entry.c = cast;
    chunks[chunkOf(key)][key] = entry; // may be {} (checked, nothing to show)
  } catch (e) { /* try again next week */ }
  if (++done % 2000 === 0) console.log(`  ${done}/${missing.length}`);
});

// Forget titles that left the lists.
for (const c of chunks) for (const k of Object.keys(c)) if (!wanted.has(k)) delete c[k];
chunks.forEach((c, n) => writeFileSync(file(n), JSON.stringify(c)));
console.log(`details written: ${chunks.reduce((s, c) => s + Object.keys(c).length, 0)} entries in ${CHUNKS} files`);
