// Shared helpers for the GuideMe City live data functions.

// Only answer requests coming from this website (or from addresses listed in ALLOWED_ORIGINS),
// so other sites can't use your Google and AI keys.
export function allowed(req) {
  const extra = (process.env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  const host = new URL(req.url).host;
  const from = req.headers.get("origin") || req.headers.get("referer") || "";
  if (!from) return true; // same-origin GET requests from the app may carry no Origin header
  try {
    const u = new URL(from);
    return u.host === host || extra.includes(u.origin);
  } catch { return false; }
}

// JSON answer. cdnSeconds > 0 lets Netlify's CDN keep the answer so repeat visits cost nothing.
export function json(data, status = 200, cdnSeconds = 0) {
  const h = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  if (cdnSeconds > 0 && status === 200) {
    h["Cache-Control"] = `public, max-age=${Math.min(cdnSeconds, 3600)}`;
    h["Netlify-CDN-Cache-Control"] = `public, s-maxage=${cdnSeconds}, durable`;
    h["Netlify-Vary"] = "query";
  }
  return new Response(JSON.stringify(data), { status, headers: h });
}

export const forbidden = () => json({ error: "forbidden" }, 403);
export const num = v => { const n = Number(v); return Number.isFinite(n) ? n : null; };
