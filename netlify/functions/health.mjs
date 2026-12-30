// GET /api/health — tells the app which live features are switched on.
// The Claude key is really checked (a free call that lists models), so a wrong key shows as ai:false with the reason.
import { json } from "../lib/http.mjs";

async function aiCheck() {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return { ai: false, ai_error: "no ANTHROPIC_API_KEY set" };
  try {
    const r = await fetch("https://api.anthropic.com/v1/models?limit=1", { headers: { "x-api-key": key.trim(), "anthropic-version": "2023-06-01" }, signal: AbortSignal.timeout(5000) });
    if (r.ok) return { ai: true };
    if (r.status === 401) return { ai: false, ai_error: "ANTHROPIC_API_KEY is not valid" };
    if (r.status === 403) return { ai: false, ai_error: "ANTHROPIC_API_KEY has no access (check billing in the Anthropic console)" };
    return { ai: true, ai_note: "Claude answered " + r.status };   // a passing hiccup: let the app try
  } catch { return { ai: true, ai_note: "Claude could not be reached just now" }; }
}

export default async () => json({
  ok: true,
  places: !!process.env.GOOGLE_PLACES_KEY,
  ...(await aiCheck()),
  hotels: false,
  videos: !!process.env.YOUTUBE_API_KEY,
  sheet: !!process.env.SHEET_HOOK_URL,
  shared: true,
  weather: true,
  fx: true
}, 200, 600);
export const config = { path: "/api/health" };
