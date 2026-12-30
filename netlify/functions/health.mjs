// GET /api/health — tells the app which live features are switched on.
import { json } from "../lib/http.mjs";
export default async () => json({
  ok: true,
  places: !!process.env.GOOGLE_PLACES_KEY,
  ai: !!process.env.ANTHROPIC_API_KEY,
  hotels: false,
  videos: !!process.env.YOUTUBE_API_KEY,
  weather: true,
  fx: true
});
export const config = { path: "/api/health" };
