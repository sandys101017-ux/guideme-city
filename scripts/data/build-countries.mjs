// Builds data/countries.json for GuideMe City from open datasets.
// Run from this folder:  npm install  then  npm run build   (the output files are committed to the repo)
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, "..", "..");
const require = createRequire(import.meta.url);
const W = require("world-countries/countries.json");
const cj = n => require(`country-json/src/country-by-${n}.json`);
const tzlib = require("countries-and-timezones");
const cities = require("all-the-cities");
const emText = fs.readFileSync(path.join(path.dirname(require.resolve("emergency-numbers/package.json")), "metadata.ts"), "utf8");
const EM = {}; for (const m of emText.matchAll(/\n  ([A-Z]{2}): \{([^}]*)\}/g)) { const o = {}; for (const f of m[2].matchAll(/(\w+): ['"]?([\d#*]+)/g)) o[f[1]] = f[2]; EM[m[1]] = o; }
const LEFT = new Set("AG AI AU BS BD BB BM BT BW BN KY CX CC CK CY DM FK FJ GD GG GY HK IN ID IE IM JM JP JE KE KI LS MO MW MY MV MT MU MS MZ NA NR NP NZ NU NF PK PG PN SH KN LC VC WS SC SG SB ZA LK SR SZ TZ TH TL TK TO TT TC TV UG GB VG VI ZM ZW IO".split(" "));
const byName = (arr, key) => { const m = new Map(); for (const x of arr) m.set(String(x.country).toLowerCase(), x[key]); return m; };
const POP = byName(cj("population"), "population"), DISH = byName(cj("national-dish"), "dish"), GOV = byName(cj("government-type"), "government"),
  IND = byName(cj("independence-date"), "independence"), TEMP = byName(cj("yearly-average-temperature"), "temperature");
const look = (m, c) => { for (const n of [c.name.common, c.name.official, ...(c.altSpellings||[])]) { const v = m.get(String(n).toLowerCase()); if (v != null) return v; } return null; };
// biggest cities per country
const CITY = {}; for (const x of cities) { if (!x.population || x.population < 20000) continue; (CITY[x.country] ||= []).push(x); }
for (const k in CITY) CITY[k].sort((a, b) => b.population - a.population);
const out = W.map(c => {
  const iso = c.cca2, capName = (c.capital || [])[0] || "";
  const cl = CITY[iso] || [], picks = [];
  const cap = cl.find(x => x.name.toLowerCase() === capName.toLowerCase() || (x.altName||"").toLowerCase().split(",").includes(capName.toLowerCase()));
  if (capName) picks.push({ n: capName, ll: cap ? [cap.loc.coordinates[1], cap.loc.coordinates[0]] : (c.capitalInfo && c.capitalInfo.latlng) || c.latlng, pop: cap ? cap.population : null, cap: true });
  for (const x of cl) { if (picks.length >= 5) break; if (picks.some(p => { const a = p.n.toLowerCase(), b = x.name.toLowerCase(); return a === b || a.includes(b) || b.includes(a); })) continue; if (cap && x.cityId === cap.cityId) continue; if (picks.some(p => Math.hypot(p.ll[0] - x.loc.coordinates[1], (p.ll[1] - x.loc.coordinates[0]) * Math.cos(p.ll[0] * Math.PI / 180)) < 0.2)) continue; picks.push({ n: x.name, ll: [x.loc.coordinates[1], x.loc.coordinates[0]], pop: x.population }); }
  if (!picks.length) picks.push({ n: c.name.common, ll: c.latlng, pop: null });
  picks.forEach(p => { p.ll = p.ll.map(v => Math.round(v * 1e4) / 1e4); });
  // time zone for each city: the country's zone whose main city is nearest
  const tzs = ((tzlib.getCountry(iso) || {}).timezones || []).filter(z => !z.startsWith("Antarctica/")).map(z => { const nm = z.split("/").pop().replace(/_/g, " ").toLowerCase();
    const nrm = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); const want = nrm(nm);
    const inC = (CITY[iso] || []).concat(cities.filter(x => x.country === iso && x.population < 20000 && x.population > 2000));
    const hit = inC.find(x => nrm(x.name) === want) || inC.find(x => nrm(x.name).startsWith(want + " ")) || inC.find(x => (x.altName || "").split(",").some(a => nrm(a) === want));
    return { z, ll: hit ? [hit.loc.coordinates[1], hit.loc.coordinates[0]] : null }; });
  picks.forEach(p => { const cand = tzs.filter(t => t.ll); if (cand.length < 2) { p.tz = (cand[0] || tzs[0] || {}).z || ""; return; }
    cand.sort((a, b) => Math.hypot(a.ll[0] - p.ll[0], a.ll[1] - p.ll[1]) - Math.hypot(b.ll[0] - p.ll[0], b.ll[1] - p.ll[1])); p.tz = cand[0].z; });
  const dish = look(DISH, c), tz = (tzlib.getCountry(iso) || {}).timezones || [];
  const idd = c.idd && c.idd.root ? c.idd.root + ((c.idd.suffixes || []).length === 1 ? c.idd.suffixes[0] : "") : "";
  return {
    n: c.name.common, o: c.name.official, iso, iso3: c.cca3,
    alt: [...new Set([...(c.altSpellings || []), c.translations && c.translations.ara && c.translations.ara.common].filter(a => a && a.length > 2))],
    cap: capName, reg: c.region, sub: c.subregion || "", lang: Object.values(c.languages || {}),
    cur: Object.entries(c.currencies || {}).map(([code, v]) => ({ c: code, n: v.name, s: v.symbol || "" })),
    call: idd, tld: (c.tld || [])[0] || "", area: c.area || null, pop: look(POP, c), borders: (c.borders || []).map(b => (W.find(x => x.cca3 === b) || {}).cca2).filter(Boolean),
    drive: LEFT.has(iso) ? "Left" : "Right", em: EM[iso] || null, dish: dish && !/no official/i.test(dish) ? dish : "", gov: look(GOV, c) || "",
    indep: look(IND, c) || "", temp: look(TEMP, c), landlocked: !!c.landlocked, un: !!c.unMember, ll: c.latlng, tz, cities: picks
  };
}).sort((a, b) => a.n.localeCompare(b.n));
const OUT = path.join(ROOT, "data/countries.json");
fs.writeFileSync(OUT, JSON.stringify(out));
console.log(out.length, "countries,", (fs.statSync(OUT).size / 1024).toFixed(0) + " KB");
