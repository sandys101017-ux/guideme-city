/* GuideMe City · Profile, backup and currency converter */
let DL = null;
let ACC = {user:null, me:null, db:null, ready:false};
const signedIn = () => !!(ACC.me && ACC.me.id && ACC.db);
const initials = n => String(n||"").trim().split(/\s+/).filter(Boolean).map(w=>w[0]).join("").slice(0,2).toUpperCase();
const avatarHTML = () => profileBtnHTML();
const homeHello = () => { const h = new Date().getHours(), g = h<5?"Good night":h<12?"Good morning":h<17?"Good afternoon":h<21?"Good evening":"Good night"; return `<div class="hello">${h>=5&&h<17?"☀️":"🌙"} ${g}${state.profile&&state.profile.name?", "+esc(state.profile.name):""}</div>`; };
const profileCta = () => isGuest() ? "" : state.profile ? "" : `<div class="ctacard"><div><b>Make GuideMe City yours</b><div style="opacity:.85">Create a profile to save trips, set your home currency and back up to your Claude account.</div></div><button class="btn gold" id="acctOpen">Create profile</button></div>`;
async function connectAccount(){
  if (!(window.claude && typeof window.claude.use === "function")){ ACC.ready = true; return; }
  try { const [u, db, dl] = await Promise.all([window.claude.use("user"), window.claude.use("db"), window.claude.use("downloads")]); ACC.user = u; ACC.db = db || ACC.db; DL = dl; if (u) ACC.me = await u.me(); } catch(e){}
  if (!DL && !window.claude) DL = fileDL; ACC.ready = true; renderHeader(); groupSubscribe(); if (state.screen==="auth") render(); else if (state.tab==="group" || state.tab==="passport") render();
  if (state.screen==="city" && state.tab==="snaps") render();
  if (signedIn() && state.profile && state.profile.sync){
    try { const snap = await ACC.db.doc(`data/users/${ACC.me.id}/trip`).get();
      if (snap.exists){ const d = snap.data(); if ((d.at||0) > (state.savedAt||0) + 2000){ applyBackup(d); toast("Your trip was updated from your Claude account"); } } } catch(e){}
  }
}
function writeLocal(){ try { localStorage.setItem(STORE_KEY, JSON.stringify(Object.fromEntries(SAVE_KEYS.map(k=>[k,state[k]])))); } catch(e){} }
function applyBackup(d){
  try { const s = JSON.parse(d.json); for (const k of SAVE_KEYS) if (s[k]!==undefined) state[k] = s[k];
    Object.values(state.gen||{}).forEach(g=>{ try { integrate(g); } catch(e){} }); applyCustom();
    if (!DATA[state.city]) state.city = "dubai"; writeLocal(); render(); } catch(e){}
}
let backupT = null;
function scheduleBackup(){ if (!signedIn() || !state.profile || !state.profile.sync) return; clearTimeout(backupT); backupT = setTimeout(()=>backup(true), 4000); }
async function backup(quiet){
  if (!signedIn()) return false;
  const json = JSON.stringify(Object.fromEntries(SAVE_KEYS.map(k=>[k,state[k]])));
  if (json.length > 240000){ if (!quiet) toast("Your trip is too big to back up. Remove some AI guides and try again."); return false; }
  try { await ACC.db.doc(`data/users/${ACC.me.id}/trip`).set({json, at:Date.now()}); state.lastBackup = Date.now(); writeLocal(); if (!quiet) toast("Backed up to your Claude account"); return true; }
  catch(e){ if (!quiet) toast("The backup didn’t work. Check your connection and try again."); return false; }
}
function accountDialog(){
  const p = state.profile || {}, me = ACC.me, styles = ["Culture","Food","Adventure","Family","Budget","Luxury","Nature","Nightlife"], emojis = ["🧭","🌍","✈️","🏖️","🏔️","🐪","🗼","🎒"];
  const claudeBlock = !ACC.ready ? `<p class="small">Checking your Claude account…</p>`
    : signedIn() ? `<div class="acctbox"><span class="avatar" style="background:${esc(me.color||"#0E8C7A")}" aria-hidden="true">${esc(initials(me.name)||"🙂")}</span><div><b id="acName"></b><div class="small">Signed in with your Claude account</div></div></div>
       <label class="chk"><input type="checkbox" id="acSync" ${p.sync?"checked":""}> Back up my trip automatically</label>
       <div class="small">Tickets, plans, passport, reviews and AI guides sync to your account, so they open on any device. Photos stay on this device.${state.lastBackup?` Last backup: ${new Date(state.lastBackup).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})}.`:""}</div>
       <div class="links"><button class="btn alt" id="acBackup">Back up now</button><button class="btn alt" id="acRestore">Restore from account</button></div>`
    : `<div class="tip">Open GuideMe City inside Claude to sign in with your Claude account and sync your trip across devices. You can still create a profile on this device.</div>`;
  $("#dlg").classList.remove("wide");
  openDialog(`<h2>Your account</h2>${acctLine()}${claudeBlock}
    <h3 class="dsub">Profile</h3>
    <label>Your name<input id="acN" maxlength="30" value="${esc(p.name || (me&&me.name) || "")}" placeholder="First name"></label>
    <label>Home country<select id="acC"><option value="">Choose…</option>${COUNTRY_LIST.map(x=>`<option ${x.name===p.home?"selected":""}>${esc(x.name)}</option>`).join("")}</select></label>
    <label>Home currency<select id="acCur">${curCodes().map(k=>`<option value="${k}" ${k===(p.cur||"USD")?"selected":""}>${k}${CUR_NAMES[k]?` · ${CUR_NAMES[k]}`:""}</option>`).join("")}</select></label>
    <div class="small" style="margin-top:12px;font-weight:600">Profile icon</div><div class="chips">${emojis.map(e=>`<button type="button" class="toggle emo" data-emo="${e}" aria-pressed="${e===(p.emoji||"🧭")}">${e}</button>`).join("")}</div>
    <div class="small" style="margin-top:12px;font-weight:600">How you like to travel</div><div class="chips">${styles.map(x=>`<button type="button" class="toggle sty" data-sty="${x}" aria-pressed="${(p.styles||[]).includes(x)}">${x}</button>`).join("")}</div>
    <div class="row">${SESSION&&SESSION.uid?`<button class="btn alt" id="acOut" style="margin-inline-end:auto">Log out</button>`:`<button class="btn alt" id="acToAuth" style="margin-inline-end:auto">Log in or sign up</button>`}<button class="btn alt" id="dlgCancel">Cancel</button><button class="btn gold" id="dlgOk">${state.profile?"Save":"Create profile"}</button></div>`,
    () => { const emoBtn = document.querySelector("#dlgBody .emo[aria-pressed='true']"), was = !!state.profile;
      state.profile = {name:$("#acN").value.trim(), home:$("#acC").value, cur:$("#acCur").value, emoji:emoBtn?emoBtn.dataset.emo:"🧭", styles:[...document.querySelectorAll("#dlgBody .sty[aria-pressed='true']")].map(b=>b.dataset.sty), sync:$("#acSync") ? $("#acSync").checked : !!p.sync};
      if (state.profile.home && !state.embassy) state.embassy = state.profile.home;
      state.conv = null; save(); render(); toast(was ? "Profile saved" : `Welcome${state.profile.name?", "+state.profile.name:""}!`);
      if (state.profile.sync) backup(true); },
    () => {
      const nm = $("#acName"); if (nm && me) nm.textContent = me.name || "Claude user";
      document.querySelectorAll("#dlgBody .emo").forEach(b=>b.onclick=()=>document.querySelectorAll("#dlgBody .emo").forEach(x=>x.setAttribute("aria-pressed", String(x===b))));
      document.querySelectorAll("#dlgBody .sty").forEach(b=>b.onclick=()=>b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed")!=="true")));
      const bk = $("#acBackup"); if (bk) bk.onclick = () => backup(false);
      const rs = $("#acRestore"); if (rs) rs.onclick = async () => { try { const snap = await ACC.db.doc(`data/users/${ACC.me.id}/trip`).get(); if (!snap.exists){ toast("No backup in your account yet"); return; } $("#dlg").close(); applyBackup(snap.data()); toast("Trip restored from your account"); } catch(e){ toast("Couldn’t reach your account. Try again."); } };
      const out = $("#acOut"); if (out) out.onclick = () => logOut(); const ta = $("#acToAuth"); if (ta) ta.onclick = () => { $("#dlg").close(); state.screen = "auth"; render(); window.scrollTo({top:0}); };
    });
}
function converterCard(){
  const c = city(), home = (state.profile && state.profile.cur) || (c.cur==="USD" ? "EUR" : "USD");
  if (!(state.conv && FX[state.conv.from] && FX[state.conv.to])) state.conv = {amt:100, from:FX[c.cur]?c.cur:"USD", to:home};
  const cv = state.conv;
  const opts = sel => curCodes().map(k=>`<option value="${k}" ${k===sel?"selected":""}>${k}${CUR_NAMES[k]?` · ${CUR_NAMES[k]}`:""}</option>`).join("");
  return `<section class="card wide conv"><h3>💱 Money converter</h3>
    <div class="convrow"><input id="cvAmt" type="number" inputmode="decimal" min="0" value="${cv.amt}" aria-label="Amount">
      <select id="cvFrom" aria-label="From currency">${opts(cv.from)}</select><button class="btn alt" id="cvSwap" aria-label="Swap currencies">⇄</button><select id="cvTo" aria-label="To currency">${opts(cv.to)}</select></div>
    <div class="convout" id="cvOut" aria-live="polite"></div><div class="convtable" id="cvTable"></div>
    <p class="small" style="margin:10px 0 0">Rates: European Central Bank reference rates from ${FX_DATE}. Gulf currencies use their fixed US dollar rate.${OFFICIAL_FX.has(cv.from)&&OFFICIAL_FX.has(cv.to)?"":" Some rates here are AI estimates."} Banks and exchange shops add a margin, so you’ll usually get a little less.</p></section>`;
}
function convUpdate(){
  const cv = state.conv; if (!cv || !$("#cvOut")) return;
  const r = FX[cv.from]/FX[cv.to], f = v => new Intl.NumberFormat("en",{maximumFractionDigits: v!==0 && Math.abs(v)<1 ? 4 : 2}).format(v);
  $("#cvOut").innerHTML = `<div class="big">${f(cv.amt||0)} ${cv.from} =<b>${f((cv.amt||0)*r)} ${cv.to}</b></div><div class="small">1 ${cv.from} = ${f(r)} ${cv.to} · 1 ${cv.to} = ${f(1/r)} ${cv.from}</div>`;
  $("#cvTable").innerHTML = [10,50,100,500,1000].map(a=>`<button class="cvq" data-cvamt="${a}"><span>${f(a)} ${cv.from}</span><b>${f(a*r)} ${cv.to}</b></button>`).join("");
}
