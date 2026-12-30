// POST /api/ai  { prompt, images:[{media_type,data}], tier:"default"|"quick" }  →  { text, stop_reason }
// Runs the app's AI features (city guides, trip chat, plans, photo translator) through the Claude API.
// Needs ANTHROPIC_API_KEY in Netlify. Optional: AI_MODEL, AI_MODEL_QUICK.
// It is an Edge Function so long answers don't hit the 10-second limit of normal functions:
// it sends a space every few seconds while Claude writes (JSON ignores leading spaces).

const MAX_PROMPT = 60000, MAX_IMAGES = 4, MAX_IMAGE_B64 = 6_000_000;

const reply = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

function allowed(req) {
  const extra = (Netlify.env.get("ALLOWED_ORIGINS") || "").split(",").map(s => s.trim()).filter(Boolean);
  const from = req.headers.get("origin") || req.headers.get("referer") || "";
  if (!from) return false; // the app always sends an Origin header on POST
  try { const u = new URL(from); return u.host === new URL(req.url).host || extra.includes(u.origin); } catch { return false; }
}

export default async (req) => {
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  if (!allowed(req)) return reply({ error: "forbidden" }, 403);
  const key = (Netlify.env.get("ANTHROPIC_API_KEY") || "").trim();
  if (!key) return reply({ error: "ai_off" }, 503);

  let body; try { body = await req.json(); } catch { return reply({ error: "bad json" }, 400); }
  const prompt = String(body.prompt || "");
  if (!prompt || prompt.length > MAX_PROMPT) return reply({ error: "prompt missing or too long" }, 400);
  const images = (Array.isArray(body.images) ? body.images : []).slice(0, MAX_IMAGES)
    .filter(i => i && /^image\/(jpeg|png|gif|webp)$/.test(i.media_type) && typeof i.data === "string" && i.data.length < MAX_IMAGE_B64);
  const quick = body.tier === "quick";
  const model = quick ? (Netlify.env.get("AI_MODEL_QUICK") || "claude-haiku-5-5") : (Netlify.env.get("AI_MODEL") || "claude-sonnet-5-5");

  const content = [...images.map(i => ({ type: "image", source: { type: "base64", media_type: i.media_type, data: i.data } })), { type: "text", text: prompt }];
  const up = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model, max_tokens: quick ? 4000 : 16000, stream: true, messages: [{ role: "user", content }] })
  });
  if (!up.ok) {
    const status = up.status === 429 || up.status === 529 ? 429 : 502;
    return reply({ error: "ai_failed", detail: (await up.text()).slice(0, 300) }, status);
  }

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(ctrl) {
      const ping = setInterval(() => { try { ctrl.enqueue(enc.encode(" ")); } catch {} }, 5000);
      let text = "", stop = null, buf = "";
      try {
        const rd = up.body.getReader(), dec = new TextDecoder();
        for (;;) {
          const { value, done } = await rd.read(); if (done) break;
          buf += dec.decode(value, { stream: true });
          let i; while ((i = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
            if (!line.startsWith("data:")) continue;
            let ev; try { ev = JSON.parse(line.slice(5)); } catch { continue; }
            if (ev.type === "content_block_delta" && ev.delta && ev.delta.type === "text_delta") text += ev.delta.text;
            else if (ev.type === "message_delta" && ev.delta) stop = ev.delta.stop_reason || stop;
            else if (ev.type === "error") throw new Error((ev.error && ev.error.message) || "ai error");
          }
        }
        ctrl.enqueue(enc.encode(JSON.stringify({ text, stop_reason: stop })));
      } catch (e) {
        ctrl.enqueue(enc.encode(JSON.stringify({ text, stop_reason: "error", error: String(e.message || e) })));
      } finally { clearInterval(ping); ctrl.close(); }
    }
  });
  return new Response(stream, { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
};

export const config = { path: "/api/ai" };
