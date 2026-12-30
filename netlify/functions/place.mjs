// GET /api/place?q=Burj Khalifa Dubai&lat=..&lng=..&lang=en
// Looks a place up on Google (Places API, New) and returns rating, reviews, opening hours, links and photo names.
// Needs the GOOGLE_PLACES_KEY environment variable in Netlify.
import { json, num, allowed, forbidden } from "../lib/http.mjs";
const FIELDS = ["id", "displayName", "formattedAddress", "rating", "userRatingCount", "currentOpeningHours.openNow",
  "regularOpeningHours.weekdayDescriptions", "googleMapsUri", "websiteUri", "photos", "location"].map(f => "places." + f).join(",");
export default async req => {
  if (!allowed(req)) return forbidden();
  const key = process.env.GOOGLE_PLACES_KEY;
  if (!key) return json({ found: false, error: "places_off" }, 200);
  const p = new URL(req.url).searchParams, q = (p.get("q") || "").trim().slice(0, 200);
  if (!q) return json({ error: "q required" }, 400);
  const lat = num(p.get("lat")), lng = num(p.get("lng")), lang = /^[a-z]{2}$/.test(p.get("lang") || "") ? p.get("lang") : "en";
  const body = { textQuery: q, languageCode: lang, maxResultCount: 1 };
  if (lat != null && lng != null) body.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius: 3000 } };
  try {
    const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS },
      body: JSON.stringify(body)
    });
    if (!r.ok) return json({ found: false, error: "google " + r.status }, 502);
    const x = ((await r.json()).places || [])[0];
    if (!x) return json({ found: false }, 200, 86400);
    return json({
      found: true,
      id: x.id,
      name: x.displayName && x.displayName.text,
      address: x.formattedAddress || "",
      rating: x.rating || null,
      reviews: x.userRatingCount || 0,
      openNow: x.currentOpeningHours ? !!x.currentOpeningHours.openNow : null,
      hours: (x.regularOpeningHours && x.regularOpeningHours.weekdayDescriptions) || [],
      maps: x.googleMapsUri || "",
      website: x.websiteUri || "",
      lat: x.location && x.location.latitude, lng: x.location && x.location.longitude,
      photos: (x.photos || []).slice(0, 5).map(ph => ({ name: ph.name, attributions: (ph.authorAttributions || []).map(a => ({ name: a.displayName })) }))
    }, 200, 6 * 3600);
  } catch (e) {
    return json({ found: false, error: String(e.message || e) }, 502);
  }
};
export const config = { path: "/api/place" };
