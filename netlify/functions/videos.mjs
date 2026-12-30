// GET /api/videos?q=Old Fort Delhi — a few popular travel videos from YouTube.
// Needs YOUTUBE_API_KEY in Netlify (YouTube Data API v3). Without it the app shows a "Watch on YouTube" link instead.
// Answers are kept on Netlify's CDN for 7 days, so each search costs YouTube quota only once a week.
import { json, allowed, forbidden } from "../lib/http.mjs";
export default async req => {
  if (!allowed(req)) return forbidden();
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return json({ videos: [], off: true }, 200);
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 120);
  if (!q) return json({ error: "q required" }, 400);
  const u = "https://www.googleapis.com/youtube/v3/search?" + new URLSearchParams({ part: "snippet", type: "video", maxResults: "4", videoEmbeddable: "true",
    safeSearch: "strict", relevanceLanguage: "en", q: q + " travel guide", key });
  try {
    const r = await fetch(u); if (!r.ok) return json({ videos: [], error: "youtube " + r.status }, 502);
    const d = await r.json();
    const videos = (d.items || []).map(it => ({ id: it.id.videoId, title: it.snippet.title, channel: it.snippet.channelTitle,
      thumb: (it.snippet.thumbnails.high || it.snippet.thumbnails.medium || {}).url || "" })).filter(v => v.id);
    return json({ videos }, 200, 7 * 24 * 3600);
  } catch (e) { return json({ videos: [], error: String(e.message || e) }, 502); }
};
export const config = { path: "/api/videos" };
