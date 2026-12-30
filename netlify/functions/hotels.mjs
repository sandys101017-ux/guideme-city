// GET /api/hotels?city=..&checkin=YYYY-MM-DD&checkout=YYYY-MM-DD&currency=USD
// Placeholder for live hotel prices (used by "Price watch"). It needs a hotel partner account
// (for example Booking.com Affiliate, Expedia Rapid or Amadeus). Until one is connected,
// /api/health reports hotels:false and the app opens Booking.com sorted by price instead.
// When you have a partner, fetch the cheapest nightly price here and return { min: <number>, currency }.
import { json } from "../lib/http.mjs";
export default async () => json({ error: "hotels_not_connected" }, 501);
export const config = { path: "/api/hotels" };
