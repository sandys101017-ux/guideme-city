// Builds data/cities/<ISO>.json (every place with 1,000+ people) and data/cityidx/<xx>.json (search by first two letters).
// Run after build-countries.mjs (npm run build does both).
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const ALL = require("all-the-cities"), tzlib = require("countries-and-timezones");
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const countries = JSON.parse(fs.readFileSync(path.join(OUT, "data/countries.json"), "utf8"));
const nrm = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const fold = s => nrm(String(s||"")).replace(/[^a-z0-9]+/g, " ").trim();
fs.rmSync(path.join(OUT, "data/cities"), { recursive: true, force: true }); fs.rmSync(path.join(OUT, "data/cityidx"), { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "data/cities"), { recursive: true }); fs.mkdirSync(path.join(OUT, "data/cityidx"), { recursive: true });
const byC = {}; for (const x of ALL) { if (!(x.population >= 1000) && x.featureCode !== "PPLC") continue; (byC[x.country] ||= []).push(x); }
const idx = {}; let total = 0;
for (const c of countries) {
  const list = (byC[c.iso] || []).sort((a, b) => b.population - a.population);
  // time-zone anchors: the city each IANA zone is named after
  const zones = ((tzlib.getCountry(c.iso) || {}).timezones || []).filter(z => !z.startsWith("Antarctica/"));
  const anchors = zones.map(z => { const want = nrm(z.split("/").pop().replace(/_/g, " ")); const all = byC[c.iso] || [];
    const hit = all.find(x => nrm(x.name) === want) || all.find(x => nrm(x.name).startsWith(want + " ")) || all.find(x => (x.altName || "").split(",").some(a => nrm(a) === want));
    return hit ? { z, la: hit.loc.coordinates[1], lo: hit.loc.coordinates[0] } : null; }).filter(Boolean);
  const tzOf = (la, lo) => { if (anchors.length < 2) return 0; let best = 0, bd = 1e9; anchors.forEach((a, i) => { const d = Math.hypot(a.la - la, (a.lo - lo) * Math.cos(la * Math.PI / 180)); if (d < bd) { bd = d; best = i; } }); return best; };
  const tzList = anchors.length >= 2 ? anchors.map(a => a.z) : [(anchors[0] && anchors[0].z) || zones[0] || ""];
  const seen = new Set(), rows = [];
  for (const x of list) {
    const key = fold(x.name) + "|" + Math.round(x.loc.coordinates[1]) + "|" + Math.round(x.loc.coordinates[0]); if (seen.has(key)) continue; seen.add(key);
    const la = Math.round(x.loc.coordinates[1] * 1e4) / 1e4, lo = Math.round(x.loc.coordinates[0] * 1e4) / 1e4;
    rows.push([x.name, la, lo, x.population, tzOf(la, lo)]);
    const f = fold(x.name); if (f.length >= 2) (idx[f.slice(0, 2)] ||= []).push([x.name, c.iso, x.population]);
  }
  total += rows.length;
  fs.writeFileSync(path.join(OUT, `data/cities/${c.iso}.json`), JSON.stringify({ iso: c.iso, tz: tzList, cities: rows }));
}
for (const [k, v] of Object.entries(idx)) { v.sort((a, b) => b[2] - a[2]); fs.writeFileSync(path.join(OUT, `data/cityidx/${k.replace(/ /g, "_")}.json`), JSON.stringify(v)); }
console.log("cities", total, "index files", Object.keys(idx).length);
