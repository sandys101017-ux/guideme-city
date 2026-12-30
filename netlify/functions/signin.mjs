// POST /api/signin  { event, name, email, method, home, device, page }
// Records sign-ups and log-ins in your Google Sheet ("GuideMe City Log-ins").
// The sheet's web-app address and key stay secret on Netlify (SHEET_HOOK_URL, SHEET_KEY),
// so nobody can find them in the website's code. Netlify adds the visitor's country and city.
import { json, allowed, forbidden } from "../lib/http.mjs";

const EVENTS = new Set(["signup", "login", "logout"]);
const clip = (v, n) => String(v == null ? "" : v).replace(/[\r\n\t]+/g, " ").slice(0, n);

export default async (req, context) => {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  if (!allowed(req)) return forbidden();
  const hook = process.env.SHEET_HOOK_URL;
  if (!hook) return json({ ok: false, error: "sheet_not_connected" }, 200);
  let b; try { b = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  if (!EVENTS.has(b.event)) return json({ error: "bad event" }, 400);
  const geo = (context && context.geo) || {};
  const row = {
    key: process.env.SHEET_KEY || "",
    event: b.event,
    name: clip(b.name, 80), email: clip(b.email, 120), method: clip(b.method, 30), home: clip(b.home, 60),
    device: clip(b.device, 20), page: clip(b.page, 120),
    country: (geo.country && geo.country.name) || "", city: geo.city || ""
  };
  try {
    const r = await fetch(hook, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(row), redirect: "follow" });
    const text = await r.text();
    return json({ ok: r.ok && /"ok"\s*:\s*true/.test(text) });
  } catch (e) {
    return json({ ok: false, error: String(e.message || e) }, 502);
  }
};
export const config = { path: "/api/signin" };
