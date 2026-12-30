/* GuideMe City · Shared data on your own website
   Friends groups and votes, meet travellers, leaderboard, travel twin and community chat need one place
   that everyone's phone can read and write. Inside Claude that's Claude's storage; with Supabase set up
   it's Supabase. Otherwise it's your Netlify site's own storage (/api/docs, Netlify Blobs). */

function netlifyDb(){
  const base = apiBase() + "/api/docs";
  const ask = async (url, init) => { const r = await fetch(url, init); if (!r.ok) throw new Error("Shared data isn’t available right now (" + r.status + ")"); return r.json(); };
  const col = name => ({
    doc: id => {
      const ref = {
        get: async () => { const j = await ask(`${base}?c=${encodeURIComponent(name)}&id=${encodeURIComponent(id)}`); return {exists:!!j.exists, id, data:()=>j.data == null ? undefined : j.data}; },
        set: async d => { await ask(base, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({c:name, id, data:d})}); },
        update: async d => { const s = await ref.get(); await ref.set({...(s.data()||{}), ...d}); },
        delete: async () => { await ask(`${base}?c=${encodeURIComponent(name)}&id=${encodeURIComponent(id)}`, {method:"DELETE"}); },
        // live updates: check every few seconds while the page is visible, and tell the app only when something changed
        onSnapshot: cb => {
          let stop = false, last = null, t = 0;
          const tick = async () => { if (stop) return; if (!document.hidden){ try { const s = await ref.get(), key = JSON.stringify(s.data() ?? null); if (key !== last){ last = key; cb(s); } } catch(e){} } t = setTimeout(tick, 4000); };
          tick(); return () => { stop = true; clearTimeout(t); };
        }
      };
      return ref;
    },
    orderBy: (field, dir) => ({ limit: n => ({ get: async () => {
      const j = await ask(`${base}?c=${encodeURIComponent(name)}&order=${encodeURIComponent(field)}&dir=${dir==="desc"?"desc":"asc"}&limit=${n||50}`);
      return {docs:(j.docs||[]).map(r=>({id:r.id, data:()=>r.data}))};
    } }) })
  });
  // account backup (ACC.db.doc) is part of signing in with Claude, so it stays inside Claude
  return {collection: col, doc: () => ({ get: async () => ({exists:false, data:()=>undefined}), set: async () => {} }), site:true};
}

function useSiteSharedData(){
  if (ACC.db || window.claude || !apiBase() || (typeof cloudOn === "function" && cloudOn())) return;
  ACC.db = netlifyDb();
  try { groupSubscribe(); } catch(e){}
  try { render(); } catch(e){}
}
useSiteSharedData();
