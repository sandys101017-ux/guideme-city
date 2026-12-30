// /api/docs — shared data for friends groups and votes, meet travellers, leaderboard, travel twin and community chat.
// Kept in Netlify Blobs (free storage that comes with your Netlify site), so these work without Claude or Supabase.
//   GET    /api/docs?c=groups&id=ABC123                      → { exists, data }
//   GET    /api/docs?c=meet&order=at&dir=desc&limit=50         → { docs: [{ id, data }] }
//   POST   /api/docs  { c, id, data }                          → saves (replaces) one item
//   DELETE /api/docs?c=groups&id=ABC123                       → removes one item
import { json, allowed, forbidden } from "../lib/http.mjs";

const COLLECTIONS = new Set(["groups", "meet", "leaderboard", "chatmsgs", "chatreports", "accessreports", "twins", "twinlikes", "twinchat", "twinreports"]);
const MAX_BYTES = 64 * 1024, MAX_LIST = 400;
const okId = id => typeof id === "string" && /^[\w.@-]{1,200}$/.test(id);

async function store() {
  if (globalThis.__GM_STORE) return globalThis.__GM_STORE;   // used by tests
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name: "guideme-shared", consistency: "strong" });
}

export default async req => {
  if (!allowed(req)) return forbidden();
  const u = new URL(req.url), q = u.searchParams;
  try {
    const s = await store();
    if (req.method === "GET") {
      const c = q.get("c"); if (!COLLECTIONS.has(c)) return json({ error: "unknown collection" }, 400);
      if (q.get("id")) {
        const id = q.get("id"); if (!okId(id)) return json({ error: "bad id" }, 400);
        const data = await s.get(`${c}/${id}`, { type: "json" });
        return json({ exists: data != null, data: data == null ? null : data });
      }
      const order = q.get("order") || "", desc = q.get("dir") === "desc", limit = Math.min(200, Math.max(1, parseInt(q.get("limit") || "50", 10) || 50));
      const { blobs } = await s.list({ prefix: `${c}/` });
      const keys = blobs.map(b => b.key).slice(-MAX_LIST);
      const docs = (await Promise.all(keys.map(async k => ({ id: k.slice(c.length + 1), data: await s.get(k, { type: "json" }) })))).filter(d => d.data != null);
      if (order) docs.sort((a, b) => { const x = a.data[order], y = b.data[order]; return (x > y ? 1 : x < y ? -1 : 0) * (desc ? -1 : 1); });
      return json({ docs: docs.slice(0, limit) });
    }
    if (req.method === "POST") {
      const text = await req.text(); if (text.length > MAX_BYTES) return json({ error: "too big" }, 413);
      let b; try { b = JSON.parse(text); } catch { return json({ error: "bad json" }, 400); }
      if (!COLLECTIONS.has(b.c) || !okId(b.id) || typeof b.data !== "object" || b.data === null || Array.isArray(b.data)) return json({ error: "bad item" }, 400);
      await s.setJSON(`${b.c}/${b.id}`, b.data);
      return json({ ok: true });
    }
    if (req.method === "DELETE") {
      const c = q.get("c"), id = q.get("id"); if (!COLLECTIONS.has(c) || !okId(id)) return json({ error: "bad item" }, 400);
      await s.delete(`${c}/${id}`);
      return json({ ok: true });
    }
    return json({ error: "method not allowed" }, 405);
  } catch (e) {
    return json({ error: "storage: " + String(e.message || e) }, 500);
  }
};
export const config = { path: "/api/docs" };
