// Wikipedia helpers for GuideMe City: country/city summaries and top landmarks near a point.
// Text from Wikipedia is CC BY-SA 4.0; the app shows a "From Wikipedia" credit and link.
const UA = "GuideMeCity/1.0 (" + (process.env.URL || "https://guideme.city") + ")";
const API = "https://en.wikipedia.org/w/api.php", REST = "https://en.wikipedia.org/api/rest_v1/page/summary/";

async function get(url) {
  for (let i = 0; i < 3; i++) {
    let r; try { r = await fetch(url, { headers: { "User-Agent": UA, "Api-User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(8000) }); } catch { continue; }   // never wait more than 8 s for one answer
    if (r.status === 429 || r.status >= 500) { await new Promise(res => setTimeout(res, 800 * (i + 1))); continue; }
    if (!r.ok) return null;
    return r.json();
  }
  return null;
}

// Only real photos: no flags, maps, coats of arms, logos or drawings
const NOT_PHOTO = /\.svg|flag_of|_flag|map|locator|location|coat_of_arms|emblem|seal_of|logo|symbol|diagram|montage_placeholder/i;
export const isPhoto = u => !!u && !NOT_PHOTO.test(decodeURIComponent(u));
// A photo URL about `w` pixels wide (Wikimedia makes the size on request; never ask for more than the original)
export function sized(orig, w) {
  if (!orig || !orig.source) return "";
  const src = orig.source, ow = orig.width || 0;
  if (ow && ow <= w) return src;
  const m = src.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/[^/]+)\/(.+)\/([^/]+)$/);
  return m ? `${m[1]}/thumb/${m[2]}/${m[3]}/${w}px-${m[3]}` : src;
}
// A bigger copy of a Wikipedia thumbnail: swap the width in its own address (keeps names like "lossy-page1-"),
// never wider than the original. Plain JPEG/PNG originals that are small enough are used as they are.
export function bigger(thumb, orig, w) {
  if (!thumb) return "";
  const ow = orig && orig.width || 0, want = ow ? Math.min(w, ow) : w;
  if (ow && ow <= w && orig.source && /\.(jpe?g|png|webp)$/i.test(orig.source)) return orig.source;
  return /\/(?:(?:lossy-)?page\d+-)?\d+px-[^/]+$/.test(thumb) ? thumb.replace(/\/((?:lossy-)?page\d+-)?\d+px-([^/]+)$/, `/$1${want}px-$2`) : thumb;
}
const pick = d => d && d.type !== "disambiguation" && d.extract ? {
  title: d.title, desc: d.description || "", extract: d.extract,
  img: d.thumbnail && isPhoto(d.thumbnail.source) ? d.thumbnail.source : "",
  hero: d.thumbnail && isPhoto(d.thumbnail.source) ? bigger(d.thumbnail.source, d.originalimage, 1280) : "",
  url: d.content_urls && d.content_urls.desktop && d.content_urls.desktop.page || ""
} : null;

// Summary for a title, trying " (country)" / ", Country" style fallbacks for ambiguous names.
export async function summary(title, alts = []) {
  for (const t of [title, ...alts].filter(Boolean)) {
    const d = pick(await get(REST + encodeURIComponent(t.replace(/ /g, "_")) + "?redirect=true"));
    if (d) return d;
  }
  return null;
}

const GOOD = /museum|gallery|temple|mosque|church|cathedral|basilica|synagogue|shrine|monastery|pagoda|stupa|palace|fort|fortress|castle|citadel|park|garden|zoo|aquarium|monument|memorial|tower|market|bazaar|souk|square|plaza|gate|tomb|mausoleum|ruins|archaeolog|heritage|landmark|historic|beach|lake|waterfall|bridge|opera|theatre|theater|observatory|statue|island|mountain|hill|old town|medina|wall|library|skyscraper|arena|stadium/i;
const BAD = /station|school|university|college|hospital|district|neighbo|suburb|village|constituency|ward|road|street|highway|motorway|company|bank|hotel|airport|railway|metro|bus |newspaper|embassy|ministry|department|court|consulate|office|headquarters|business|corporation|residential|census|town in|city in|municipality|electoral|club|politician|footballer|person|born|television|radio|film|band|album|software|organization|organisation/i;

function typeOf(t) {
  if (/museum|gallery|library/i.test(t)) return ["Museum", "🏛️"];
  if (/park|garden|zoo|aquarium|lake|beach|waterfall|island|mountain|hill/i.test(t)) return ["Park", "🌳"];
  if (/market|bazaar|souk/i.test(t)) return ["Market", "🛍️"];
  if (/opera|theatre|theater|arena|stadium/i.test(t)) return ["Show", "🎭"];
  if (/temple|mosque|church|cathedral|basilica|synagogue|shrine|monastery|pagoda|stupa|tomb|mausoleum|ruins|archaeolog|fort|castle|citadel|palace|heritage|wall|old town|medina/i.test(t)) return ["Heritage", "🕌"];
  return ["Landmark", "📍"];
}

// Most-visited sights within radius (m) of lat,lng, ranked by Wikipedia page views.
export async function landmarks(lat, lng, radius = 10000, limit = 8) {
  const q = new URLSearchParams({ action: "query", format: "json", formatversion: "2", generator: "geosearch", ggscoord: `${lat}|${lng}`,
    ggsradius: String(Math.min(10000, radius)), ggslimit: "50", pilimit: "50", ggsnamespace: "0", prop: "coordinates|pageimages|description|pageviews|info",
    piprop: "thumbnail|original", pithumbsize: "800", pvipdays: "30", origin: "*" });
  const d = await get(API + "?" + q);
  const pages = (d && d.query && d.query.pages) || [];
  const scored = pages.map(p => {
    const text = (p.description || "") + " " + p.title, views = Object.values(p.pageviews || {}).reduce((s, v) => s + (v || 0), 0);
    const good = GOOD.test(text), bad = BAD.test(p.description || "");
    const photo = p.thumbnail && isPhoto(p.thumbnail.source);
    return { p, views, score: bad && !good ? 0 : (good ? 3 : 1) * (bad ? 0.3 : 1) * (photo ? 1.5 : 1) * Math.max(1, views) };
  }).filter(x => x.p.coordinates && x.score > 0 && !/^List of|\(disambiguation\)/.test(x.p.title)).sort((a, b) => b.score - a.score).slice(0, limit);
  if (!scored.length) return [];
  const ex = await get(API + "?" + new URLSearchParams({ action: "query", format: "json", formatversion: "2", prop: "extracts", exintro: "1", explaintext: "1",
    exsentences: "2", exlimit: "20", titles: scored.map(x => x.p.title).join("|"), origin: "*" }));
  const extracts = Object.fromEntries(((ex && ex.query && ex.query.pages) || []).map(p => [p.title, p.extract || ""]));
  return scored.map(({ p, views }) => {
    const [type, icon] = typeOf((p.description || "") + " " + p.title);
    const ok = p.thumbnail && isPhoto(p.thumbnail.source);
    return { name: p.title, desc: p.description || "", extract: (extracts[p.title] || "").replace(/\s+/g, " ").trim(), img: ok ? p.thumbnail.source : "",
      hero: ok ? bigger(p.thumbnail.source, p.original, 1280) : "",
      lat: Math.round(p.coordinates[0].lat * 1e5) / 1e5, lng: Math.round(p.coordinates[0].lon * 1e5) / 1e5, type, icon, views,
      url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(p.title.replace(/ /g, "_")) };
  });
}

// Everything the app shows for one country: country summary + each listed city's summary and landmarks.
export async function countryPack(c, maxCities = 3) {
  const country = await summary(c.n, [c.n + " (country)", c.o]);
  const cities = {};
  for (const ct of c.cities.slice(0, maxCities)) {
    const [s, l] = await Promise.all([summary(`${ct.n}`, [`${ct.n}, ${c.n}`]), landmarks(ct.ll[0], ct.ll[1])]);
    // A city summary that is clearly about something else (e.g. a person) is dropped
    const sm = s && /city|capital|town|municipal|metropol|emirate|port|settlement|district|seat|island|state|province|commune|village/i.test((s.desc || "") + " " + s.extract.slice(0, 200)) ? s : null;
    const lp = l.find(x => x.hero || x.img);
    cities[ct.n] = { summary: sm, places: l, hero: (sm && (sm.hero || sm.img)) || (lp && (lp.hero || lp.img)) || "" };
  }
  // Country pages usually lead with a flag or map, so the country photo is its main city's photo
  const first = Object.values(cities).find(x => x.hero);
  return { iso: c.iso, fetched: new Date().toISOString().slice(0, 10), country, hero: (country && country.hero) || (first && first.hero) || "", cities };
}
