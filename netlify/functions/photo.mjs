// GET /api/photo?name=places/XXX/photos/YYY&w=900 — sends the browser to the Google photo without revealing your key.
import { json, allowed, forbidden } from "../lib/http.mjs";
export default async req => {
  if (!allowed(req)) return forbidden();
  const key = process.env.GOOGLE_PLACES_KEY; if (!key) return json({ error: "places_off" }, 404);
  const p = new URL(req.url).searchParams, name = p.get("name") || "";
  if (!/^places\/[\w-]+\/photos\/[\w-]+$/.test(name)) return json({ error: "bad name" }, 400);
  const w = Math.max(100, Math.min(1600, parseInt(p.get("w") || "800", 10) || 800));
  try {
    const r = await fetch(`https://places.googleapis.com/v1/${name}/media?maxWidthPx=${w}&skipHttpRedirect=true&key=${encodeURIComponent(key)}`);
    if (!r.ok) return json({ error: "google " + r.status }, 502);
    const { photoUri } = await r.json();
    return new Response(null, { status: 302, headers: {
      Location: photoUri,
      "Cache-Control": "public, max-age=3600",
      "Netlify-CDN-Cache-Control": "public, s-maxage=43200, durable",
      "Netlify-Vary": "query"
    } });
  } catch (e) {
    return json({ error: String(e.message || e) }, 502);
  }
};
export const config = { path: "/api/photo" };
