// Builds directors.json: the director (film) or creator (series) of EVERY title in search-be.json / search-nl.json and the swipe
// lists, for the "Regisseur" search in the Zoeken tab. The app loads this one file the first time Zoeken is opened.
// Titles already in directors.json are skipped, so the weekly run only fetches new titles.
//
//   TMDB_TOKEN=<token> node update-directors.mjs      (run it after update-search.mjs)
//
// Format: { "names": ["Christopher Nolan", ...], "t": { "m27205": [0], "t1396": [5, 6], "m99": [] } }
// "m"/"t" + TMDB id -> positions in "names" (an empty list = checked, nobody found).
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const TMDB_BASE = "https://api.themoviedb.org/3";
const PARALLEL = 16;
const MAX_NAMES = 3;
// TMDB gives two kinds of credentials: the long "API Read Access Token" (Bearer) or the 32-character "API Key" (query parameter).
const TOKEN = process.env.TMDB_TOKEN || "";
const IS_KEY = /^[0-9a-f]{32}$/i.test(TOKEN);
const headers = TOKEN && !IS_KEY ? { Authorization: `Bearer ${TOKEN}` } : {};

async function tmdb(path, attempt = 1) {
  const res = await fetch(TMDB_BASE + path + (IS_KEY ? (path.includes("?") ? "&" : "?") + "api_key=" + TOKEN : ""), { headers });
  if (res.status === 429 && attempt <= 5) {
    await new Promise(r => setTimeout(r, Number(res.headers.get("retry-after") || 2) * 1000));
    return tmdb(path, attempt + 1);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`TMDB error ${res.status} on ${path}`);
  return res.json();
}
async function mapLimit(items, worker) {
  let next = 0;
  await Promise.all(Array.from({ length: PARALLEL }, async () => { while (next < items.length) { const i = next++; await worker(items[i]); } }));
}

const keyOf = (type, id) => `${type === "tv" || type === 1 ? "t" : "m"}${id}`;
const wanted = new Map(); // key -> [type, id]
for (const r of ["be", "nl"]) {
  if (!existsSync(`search-${r}.json`)) continue;
  for (const a of JSON.parse(readFileSync(`search-${r}.json`, "utf8")).items) wanted.set(keyOf(a[0], a[1]), [a[0] ? "tv" : "movie", a[1]]);
}
const fromDeck = new Map(); // key -> names we already have from films-xx.json
for (const f of ["films-be.json", "films-nl.json"]) {
  if (!existsSync(f)) continue;
  for (const t of JSON.parse(readFileSync(f, "utf8")).films) {
    wanted.set(keyOf(t.type, t.id), [t.type, t.id]);
    if (t.dir?.length) fromDeck.set(keyOf(t.type, t.id), t.dir);
  }
}

let names = [], titles = {};
if (existsSync("directors.json")) { try { const d = JSON.parse(readFileSync("directors.json", "utf8")); names = d.names || []; titles = d.t || {}; } catch (e) { /* start over */ } }
const index = new Map(names.map((n, i) => [n, i]));
const pos = n => { if (!index.has(n)) { index.set(n, names.length); names.push(n); } return index.get(n); };
const save = () => {
  // Forget titles that left the lists and names nobody uses any more.
  const live = Object.fromEntries(Object.entries(titles).filter(([k]) => wanted.has(k)));
  const used = [...new Set(Object.values(live).flat())].sort((a, b) => a - b);
  const remap = new Map(used.map((o, i) => [o, i]));
  const t = Object.fromEntries(Object.entries(live).map(([k, v]) => [k, v.map(o => remap.get(o))]));
  writeFileSync("directors.json", JSON.stringify({ names: used.map(o => names[o]), t }));
};

for (const [k, list] of fromDeck) if (!titles[k]) titles[k] = list.slice(0, MAX_NAMES).map(pos);
const missing = [...wanted.keys()].filter(k => !titles[k]);
console.log(`${wanted.size} titles, ${missing.length} without directors yet`);

let done = 0, failed = 0;
await mapLimit(missing, async key => {
  const [type, id] = wanted.get(key);
  try {
    let list;
    if (type === "tv") { const d = await tmdb(`/tv/${id}`); list = (d?.created_by || []).map(c => c.name); }
    else { const d = await tmdb(`/movie/${id}/credits`); list = (d?.crew || []).filter(c => c.job === "Director").map(c => c.name); }
    titles[key] = [...new Set(list.filter(Boolean))].slice(0, MAX_NAMES).map(pos);
  } catch (e) { failed++; /* try again next week */ }
  if (++done % 5000 === 0) { console.log(`  ${done}/${missing.length}`); save(); }
});
save();
console.log(`directors.json written (${failed} failed, retried next run)`);
