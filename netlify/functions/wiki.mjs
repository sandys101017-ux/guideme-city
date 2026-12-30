// GET /api/wiki?iso=IN                → country + top cities pack (summaries and landmarks)
// GET /api/wiki?title=Mumbai          → one Wikipedia summary
// GET /api/wiki?lat=19.07&lng=72.88   → top landmarks near a point
// Answers are kept on Netlify's CDN for 30 days, so each country is only fetched from Wikipedia once.
import fs from "node:fs";
import path from "node:path";
import { json, num, allowed, forbidden } from "../lib/http.mjs";
import { summary, landmarks, countryPack } from "../lib/wiki.mjs";

let COUNTRIES = null;
async function countries(req) {
  if (COUNTRIES) return COUNTRIES;
  try { COUNTRIES = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/countries.json"), "utf8")); }
  catch { const r = await fetch(new URL("/data/countries.json", req.url)); COUNTRIES = await r.json(); }
  return COUNTRIES;
}
const MONTH = 30 * 24 * 3600;

export default async req => {
  if (!allowed(req)) return forbidden();
  const q = new URL(req.url).searchParams;
  try {
    if (q.get("iso")) {
      const iso = q.get("iso").toUpperCase(), c = (await countries(req)).find(x => x.iso === iso);
      if (!c) return json({ error: "unknown country" }, 404);
      return json(await countryPack(c), 200, MONTH);
    }
    if (q.get("title")) {
      const s = await summary(q.get("title").slice(0, 150));
      return s ? json(s, 200, MONTH) : json({ error: "not found" }, 404);
    }
    const lat = num(q.get("lat")), lng = num(q.get("lng"));
    if (lat != null && lng != null) return json({ places: await landmarks(lat, lng) }, 200, MONTH);
    return json({ error: "iso, title or lat/lng required" }, 400);
  } catch (e) {
    return json({ error: String(e.message || e) }, 502);
  }
};
export const config = { path: "/api/wiki" };
