// Runs on Netlify at every deploy (see netlify.toml): saves a Wikipedia pack for every country
// into data/wiki/<ISO>.json, so your own site serves descriptions, photos and landmarks.
// If Wikipedia can't be reached the deploy still goes ahead; the app then fetches live via /api/wiki.
import fs from "node:fs";
import { countryPack } from "../netlify/lib/wiki.mjs";

const list = JSON.parse(fs.readFileSync("data/countries.json", "utf8"));
const only = process.argv[2] ? process.argv[2].split(",") : null;
fs.mkdirSync("data/wiki", { recursive: true });
let done = 0, failed = 0, i = 0;
const todo = list.filter(c => !only || only.includes(c.iso));
async function worker() {
  while (i < todo.length) {
    const c = todo[i++];
    try {
      const pack = await countryPack(c);
      if (pack.country) { fs.writeFileSync(`data/wiki/${c.iso}.json`, JSON.stringify(pack)); done++; } else failed++;
    } catch (e) { failed++; }
  }
}
const t = Date.now();
await Promise.all(Array.from({ length: 6 }, worker));
console.log(`Wikipedia: saved ${done} countries, ${failed} missed, in ${Math.round((Date.now() - t) / 1000)}s`);
