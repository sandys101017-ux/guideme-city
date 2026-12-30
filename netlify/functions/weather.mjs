// GET /api/weather?lat=..&lng=.. — current weather and 7-day forecast from Open-Meteo. No key needed.
import { json, num, allowed, forbidden } from "../lib/http.mjs";
export default async req => {
  if (!allowed(req)) return forbidden();
  const q = new URL(req.url).searchParams, lat = num(q.get("lat")), lng = num(q.get("lng"));
  if (lat == null || lng == null || Math.abs(lat) > 90 || Math.abs(lng) > 180) return json({ error: "lat and lng required" }, 400);
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}`
    + "&current=temperature_2m,apparent_temperature,weather_code"
    + "&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7";
  try {
    const r = await fetch(u); if (!r.ok) throw new Error("weather " + r.status);
    const d = await r.json(), c = d.current || {}, dl = d.daily || {};
    const daily = (dl.time || []).map((date, i) => ({ date, max: dl.temperature_2m_max[i], min: dl.temperature_2m_min[i], code: dl.weather_code[i] }));
    return json({ temp: c.temperature_2m, feels: c.apparent_temperature, code: c.weather_code, daily }, 200, 1800);
  } catch (e) {
    return json({ error: String(e.message || e) }, 502);
  }
};
export const config = { path: "/api/weather" };
