/* GuideMe City · Supabase accounts, cloud saving and shared data */
/* ===================== Supabase: real accounts, cloud saving, bookings and shared data ===================== */
var CLOUD_CFG = (()=>{ let c = {...GUIDEME_CONFIG}; try { const o = JSON.parse(localStorage.getItem("guideme-cloud") || "null"); if (o && o.supabaseUrl && o.supabaseAnonKey) c = {...c, ...o}; } catch(e){} return c; })();
function cloudOn(){ return !!(CLOUD_CFG && CLOUD_CFG.supabaseUrl && CLOUD_CFG.supabaseAnonKey); }
const CLOUD = {ok:null, err:"", syncedAt:0, user:null};
let SB = null, SB_P = null, CLOUD_T = null;
function sbClient(){
  if (SB) return Promise.resolve(SB); if (!cloudOn()) return Promise.resolve(null);
  return SB_P || (SB_P = new Promise(res=>{ const make = () => { try { SB = window.supabase.createClient(CLOUD_CFG.supabaseUrl, CLOUD_CFG.supabaseAnonKey, {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true}}); res(SB); } catch(e){ CLOUD.err = String(e.message||e); res(null); } };
    if (window.supabase && window.supabase.createClient) return make();
    const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"; s.onload = make; s.onerror = () => { CLOUD.err = "Couldn’t load the account service"; res(null); }; document.head.appendChild(s); }));
}
const stateSnapshot = () => Object.fromEntries(SAVE_KEYS.map(k=>[k,state[k]]));
function cloudSession(){ return !!(typeof SESSION!=="undefined" && SESSION && SESSION.cloud && SESSION.sid && cloudOn()); }
async function cloudPush(){
  if (!cloudSession()) return; const sb = await sbClient(); if (!sb) return;
  try { const {error} = await sb.from("user_state").upsert({user_id:SESSION.sid, data:stateSnapshot(), updated_at:new Date().toISOString()}); if (error) throw error; CLOUD.ok = true; CLOUD.syncedAt = Date.now(); }
  catch(e){ CLOUD.ok = false; CLOUD.err = String(e.message||e); }
}
function cloudSchedule(){ if (typeof CLOUD_CFG==="undefined" || !cloudSession()) return; clearTimeout(CLOUD_T); CLOUD_T = setTimeout(cloudPush, 1500); }
function cloudFirstName(user, seed){ const md = (user && user.user_metadata) || {}; return String((seed && seed.name) || md.name || md.full_name || (user.email||"Traveller").split("@")[0]).split(" ")[0]; }
async function cloudEnter(user, remember, msg, seed){
  const sb = await sbClient(), uid = "s_"+user.id, key = "guideme:"+uid; let remote = null;
  try { const {data} = await sb.from("user_state").select("data,updated_at").eq("user_id", user.id).maybeSingle(); remote = data; } catch(e){}
  let st = remote && remote.data;
  if (!st){ let local = {}; try { local = JSON.parse(localStorage.getItem(key) || "null") || JSON.parse(localStorage.getItem("guideme") || "{}") || {}; } catch(e){}
    const md = user.user_metadata || {}, pr = local.profile || {};
    local.profile = {...pr, name:cloudFirstName(user, seed), email:user.email, home:(seed&&seed.home) || md.home || pr.home || "", emoji:pr.emoji || "🧭", cur:pr.cur || "USD", styles:pr.styles || []};
    local.screen = "home"; st = local;
    try { await sb.from("user_state").upsert({user_id:user.id, data:st, updated_at:new Date().toISOString()}); } catch(e){} }
  try { localStorage.setItem(key, JSON.stringify(st)); } catch(e){}
  { const md = user.user_metadata || {}, isNew = !remote; logAccess(isNew ? "signup" : "login", {name:(seed&&seed.name) || md.name || md.full_name || "", email:user.email, method:(user.app_metadata && user.app_metadata.provider) === "google" ? "Google" : "Email", home:(seed&&seed.home) || md.home || ""}); }
  setSession(uid, remember, {cloud:true, sid:user.id, email:user.email});
  enterApp(msg || `Welcome back, ${cloudFirstName(user)}!`);
}
async function cloudLogin(email, pw, remember){
  const sb = await sbClient(); if (!sb){ authMsg("Couldn’t reach the account service. Check your internet connection."); return; }
  authMsg("Checking…", true);
  const {data, error} = await sb.auth.signInWithPassword({email, password:pw});
  if (error){ LOGIN_FAILS++; authMsg(/confirm/i.test(error.message) ? "Please confirm your email first — open the link we sent you." : "That email or password isn’t right. Try again."); return; }
  await cloudEnter(data.user, remember, `Welcome back, ${cloudFirstName(data.user)}!`);
}
async function cloudSignup(name, email, pw, home){
  const sb = await sbClient(); if (!sb){ authMsg("Couldn’t reach the account service. Check your internet connection."); return; }
  authMsg("Creating your account…", true);
  const {data, error} = await sb.auth.signUp({email, password:pw, options:{data:{name, home}, emailRedirectTo: location.origin + location.pathname}});
  if (error){ authMsg(/registered|exists/i.test(error.message) ? "You already have an account with this email. Log in instead." : `Couldn’t create your account: ${error.message}`); return; }
  if (!data.session){ authMsg(`Almost there! We’ve sent a confirmation link to ${email}. Open it, then come back and log in.`, true); return; }
  await cloudEnter(data.user, true, `Welcome to GuideMe City, ${name.split(" ")[0]}! 🎉`, {name, home});
}
async function cloudGoogle(){ const sb = await sbClient(); if (!sb){ authMsg("Couldn’t reach the account service."); return; }
  const {error} = await sb.auth.signInWithOAuth({provider:"google", options:{redirectTo: location.origin + location.pathname}}); if (error) authMsg(`Google sign-in isn’t available: ${error.message}`); }
function cloudForgotDialog(){
  $("#dlg").classList.remove("wide");
  openDialog(`<h2>Reset your password</h2><p>Enter your email and we’ll send you a link to choose a new password.</p><label class="field">Email<input id="fgE" type="email" autocomplete="email" inputmode="email"></label>
    <div class="row"><button class="btn alt" id="dlgCancel">Cancel</button><button class="btn" id="dlgOk">Send reset link</button></div>`,
    () => { const e = $("#fgE").value.trim().toLowerCase(); if (!validEmail(e)){ toast("Enter a valid email"); return false; }
      sbClient().then(sb=>sb && sb.auth.resetPasswordForEmail(e, {redirectTo: location.origin + location.pathname})).then(()=>toast("If that email has an account, a reset link is on its way ✉️")).catch(()=>toast("Couldn’t send the email. Try again.")); });
}
function newPasswordDialog(){
  $("#dlg").classList.remove("wide");
  openDialog(`<h2>Choose a new password</h2><label class="field">New password<input id="npP" type="password" autocomplete="new-password"></label><p class="small">At least 8 characters with a letter and a number.</p>
    <div class="row"><button class="btn alt" id="dlgCancel">Cancel</button><button class="btn" id="dlgOk">Save password</button></div>`,
    () => { const p = $("#npP").value; if (p.length < 8 || !/[A-Za-z]/.test(p) || !/\d/.test(p)){ toast("Use at least 8 characters with a letter and a number"); return false; }
      sbClient().then(sb=>sb.auth.updateUser({password:p})).then(({error})=>{ if (error) toast("Couldn’t save the password: "+error.message); else toast("Password updated ✅"); }); });
}
async function cloudLogout(){ try { const sb = await sbClient(); if (sb) await sb.auth.signOut(); } catch(e){} }
async function cloudBookings(rows){
  if (!cloudSession() || !rows.length) return; const sb = await sbClient(); if (!sb) return;
  try { await sb.from("bookings").insert(rows.map(r=>({user_id:SESSION.sid, ref:r.ref, city:r.city, item:r.name, kind:r.kind, visit_date:r.date||null, visit_time:r.time||null, adults:r.adults||0, children:r.children||0, amount:r.amount, currency:r.cur, amount_usd:Math.round(r.usd*100)/100}))); } catch(e){}
}
/* shared data (friends groups, votes, leaderboard, meet travellers, travel twin) in one "docs" table */
function supaDb(){
  const col = name => ({
    doc: id => ({
      get: async () => { const {data, error} = await SB.from("docs").select("data").eq("collection", name).eq("id", id).maybeSingle(); if (error) throw error; return {exists:!!data, data:()=>data ? data.data : undefined}; },
      set: async d => { const {error} = await SB.from("docs").upsert({collection:name, id, data:d, updated_at:new Date().toISOString()}); if (error) throw error; },
      update: async d => { const s = await col(name).doc(id).get(); await col(name).doc(id).set({...(s.data()||{}), ...d}); },
      delete: async () => { const {error} = await SB.from("docs").delete().eq("collection", name).eq("id", id); if (error) throw error; },
      onSnapshot: cb => { col(name).doc(id).get().then(cb).catch(()=>{});
        const ch = SB.channel(`docs-${name}-${id}-${Math.random().toString(36).slice(2,7)}`).on("postgres_changes", {event:"*", schema:"public", table:"docs", filter:`id=eq.${id}`}, p => { const row = p.new && p.new.collection ? p.new : p.old || {}; if (row.collection && row.collection!==name) return; cb({exists:p.eventType!=="DELETE", data:()=>p.new && p.new.data}); }).subscribe();
        return () => { try { SB.removeChannel(ch); } catch(e){} }; }
    }),
    orderBy: (field, dir) => ({ limit: n => ({ get: async () => { const {data, error} = await SB.from("docs").select("id,data").eq("collection", name).order(`data->${field}`, {ascending: dir!=="desc"}).limit(n); if (error) throw error; return {docs:(data||[]).map(r=>({id:r.id, data:()=>r.data}))}; } }) })
  });
  return {collection: col};
}
async function cloudStartup(){
  if (!cloudOn()) return;
  const hasToken = /access_token|type=recovery|code=/.test(location.hash + location.search);
  if (!cloudSession() && !hasToken) return;
  const sb = await sbClient(); if (!sb){ CLOUD.ok = false; return; }
  sb.auth.onAuthStateChange(ev => { if (ev==="PASSWORD_RECOVERY") setTimeout(newPasswordDialog, 300); });
  const {data} = await sb.auth.getSession(), sess = data && data.session;
  if (!cloudSession()){ if (sess && sess.user && !/type=recovery/.test(location.hash)){ history.replaceState(null, "", location.pathname); await cloudEnter(sess.user, true, `Welcome, ${cloudFirstName(sess.user)}!`); } return; }
  if (!sess || !sess.user || sess.user.id !== SESSION.sid){ try { localStorage.removeItem("guideme-session"); sessionStorage.removeItem("guideme-session"); } catch(e){} AUTH_MSG = "Your session has ended. Please log in again."; state.screen = "auth"; render(); return; }
  CLOUD.user = sess.user;
  try { const {data:row} = await sb.from("user_state").select("data,updated_at").eq("user_id", SESSION.sid).maybeSingle();
    if (row && row.data && Date.parse(row.updated_at) > (state.savedAt||0) + 2000){ SAVE_KEYS.forEach(k=>{ if (k in row.data) state[k] = row.data[k]; }); try { localStorage.setItem(STORE_KEY, JSON.stringify(stateSnapshot())); } catch(e){} render(); toast("☁️ Synced with your other devices"); }
    else if (!row) cloudPush();
    CLOUD.ok = true; CLOUD.syncedAt = Date.now(); } catch(e){ CLOUD.ok = false; CLOUD.err = String(e.message||e); }
  if (!ACC.db){ ACC.db = supaDb(); try { groupSubscribe(); } catch(e){} render(); }
}
function cloudCard(){
  const st = !cloudOn() ? `<div class="livestat">Not set up yet. Accounts are saved on each device only. Add your Supabase details to <b>GUIDEME_CONFIG</b> at the top of the app file.</div>`
    : cloudSession() ? `<div class="livestat ${CLOUD.ok===false?"bad":"ok"}">${CLOUD.ok===false?`⚠️ Sync problem: ${esc(CLOUD.err)}`:`✅ Signed in as ${esc(SESSION.email||"")} · ${CLOUD.syncedAt?`synced ${new Date(CLOUD.syncedAt).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}`:"connecting…"}`}</div>`
    : `<div class="livestat">${window.claude?"Set up, but Claude blocks outside connections — real accounts work once the app is on your own website.":"✅ Set up. New sign-ups create real accounts."}</div>`;
  return `<section class="card wide"><h3>☁️ Accounts and cloud saving</h3><p class="small" style="margin-top:0">With Supabase connected, people log in on any device, their trips and bookings are saved in the cloud, and friends groups, votes and Travel twin work for everyone.</p>${st}</section>`;
}

(function mobileApp(){
  const inClaude = !!window.claude || /claude\.ai|claudeusercontent|anthropic/.test(location.host), native = !!window.Capacitor;
  if (inClaude || location.protocol==="file:") return;
  const add = (tag, attrs) => { const el = document.createElement(tag); Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v)); document.head.appendChild(el); };
  add("link", {rel:"manifest", href:"manifest.webmanifest"}); add("link", {rel:"apple-touch-icon", href:"icons/apple-touch-icon.png"}); add("link", {rel:"icon", type:"image/png", href:"icons/icon-192.png"});
  if (!native && "serviceWorker" in navigator) addEventListener("load", ()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
  if (native) document.documentElement.classList.add("native-app");
})();
