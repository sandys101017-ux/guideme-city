// GET /api/fx — today's exchange rates (units per 1 US dollar), from the European Central Bank via Frankfurter. No key needed.
import { json } from "../lib/http.mjs";
export default async () => {
  try {
    const r = await fetch("https://api.frankfurter.app/latest?from=USD");
    if (!r.ok) throw new Error("rates " + r.status);
    const d = await r.json();
    return json({ base: "USD", date: d.date, rates: { USD: 1, ...d.rates } }, 200, 6 * 3600);
  } catch (e) {
    return json({ error: String(e.message || e) }, 502);
  }
};
export const config = { path: "/api/fx" };
