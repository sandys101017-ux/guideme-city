/* GuideMe City · Admin extras, AI plans, live data, reviews, streaks, audio guide, compare, postcards, price checker, jet lag, journal, rewards, meet travellers */
/* ---------- admin dashboard extras ---------- */
function adminExtras(){
  const B = state.bookings || [], byCity = {}; B.forEach(b=>{ byCity[b.city] = (byCity[b.city]||0) + (b.usd||0); });
  const cities = Object.entries(byCity).filter(([k])=>DATA[k]).sort((a,b)=>b[1]-a[1]), max = Math.max(1, ...cities.map(x=>x[1]));
  const days = Array.from({length:14},(_,i)=>addDays(today,i-13)), byDay = days.map(d=>B.filter(b=>b.at===d).length), dmax = Math.max(1, ...byDay);
  const tops = {}; B.forEach(b=>{ tops[b.name] = (tops[b.name]||0)+1; }); const top = Object.entries(tops).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const c = city();
  return `<div class="kit" style="margin-bottom:14px">${cloudCard()}${liveCard()}
    <section class="card"><h3>📈 Revenue by city</h3>${cities.length ? `<div class="catbars">${cities.map(([k,v])=>`<div class="catbar"><span>${esc(DATA[k].name)}</span><div class="bar"><i style="width:${v/max*100}%"></i></div><b>${fmt(Math.round(v),"USD")}</b></div>`).join("")}</div>` : `<p class="small">No bookings yet.</p>`}</section>
    <section class="card"><h3>🗓️ Bookings, last 14 days</h3><div class="dbars" role="img" aria-label="Bookings per day">${byDay.map((n,i)=>`<div title="${days[i]}: ${n}"><span>${n||""}</span><i style="height:${Math.round(4 + n/dmax*80)}px"></i><span>${Number(days[i].slice(8))}</span></div>`).join("")}</div></section>
    <section class="card"><h3>🏆 Most booked</h3>${top.length ? top.map(([n,v],i)=>`<div class="exitem" style="grid-template-columns:28px 1fr auto"><b>${i+1}</b><span>${esc(n)}</span><b>${v}</b></div>`).join("") : `<p class="small">No bookings yet.</p>`}</section>
    <section class="card"><h3>⭐ Featured listings · ${esc(c.name)}</h3><p class="small" style="margin-top:0">Featured places show first, with a ⭐ Featured badge.</p>${c.places.map(p=>`<div class="exitem" style="grid-template-columns:44px 1fr auto"><span class="picon" aria-hidden="true">${p.icon}</span><div><b>${esc(p.name)}</b><div class="small">${esc(p.type)}</div></div><button class="toggle" data-feat="${p.id}" aria-pressed="${!!state.featured[p.id]}">${state.featured[p.id]?"⭐ Featured":"Feature it"}</button></div>`).join("")}</section>
    ${state.custom.length ? `<section class="card wide"><h3>📍 Places you added</h3>${state.custom.map(cp=>`<div class="exitem" style="grid-template-columns:44px 1fr auto"><span class="picon" aria-hidden="true">${esc(cp.icon)}</span><div><b>${esc(cp.name)}</b><div class="small">${esc((DATA[cp.city]||{}).name||"")} · ${esc(cp.type)}</div></div><button class="xbtn" data-cpdel="${cp.id}" aria-label="Delete ${esc(cp.name)}">×</button></div>`).join("")}</section>` : ""}
    ${state.hotels.length ? `<section class="card"><h3>🏨 Hotel partners</h3>${state.hotels.map((h,i)=>`<div class="exitem" style="grid-template-columns:1fr auto auto"><div><b>${esc(h.name)}</b><div class="small">${esc((DATA[h.city]||{}).name||"")} · ${h.code}</div></div><span class="small">${esc(h.email||"")}</span><button class="xbtn" data-hodel="${i}" aria-label="Remove ${esc(h.name)}">×</button></div>`).join("")}</section>` : ""}
    <section class="card"><h3>⬇️ Export</h3><p class="small" style="margin-top:0">${B.length} bookings recorded.</p><button class="btn alt" id="csvDl" ${B.length?"":"disabled"}>Download bookings (CSV)</button></section>
  </div>`;
}
async function bookingsCsv(){
  if (!DL){ toast("Saving files needs the app open inside Claude."); return; }
  const q = v => `"${String(v==null?"":v).replace(/"/g,'""')}"`;
  const csv = ["Booked on,Item,City,Visit date,Value (USD)", ...(state.bookings||[]).map(b=>[b.at||"", b.name, (DATA[b.city]||{}).name||b.city, b.date||"", (b.usd||0).toFixed(2)].map(q).join(","))].join("\r\n");
  try { await DL.save({filename:`guidemecity-bookings-${today}.csv`, data:new Blob([csv],{type:"text/csv"})}); toast("Bookings exported"); } catch(x){ if (x && x.code && !/cancel|declin|denied/.test(x.code)) toast("The file couldn’t be saved."); }
}

/* ---------- editable AI plans ---------- */
function aiPlanCard(){
  const p = state.aiPlans[state.city]; if (!p || !Array.isArray(p.days)) return ""; const cur = city().cur;
  return `<section class="card" style="margin-bottom:18px"><div class="ovhead"><h3 style="margin:0">✨ ${esc(p.title||"Your AI plan")}</h3><button class="linkbtn" id="aiDel">Remove plan</button></div>
    ${p.days.map((d,di)=>`<div class="aiday"><div class="small" style="font-weight:700">${esc(d.title||`Day ${di+1}`)}</div>${(d.items||[]).map((it,ii)=>`<div class="aiitem" style="grid-template-columns:46px 1fr auto 32px"><span class="small">${esc(it.time||"")}</span><span>${esc(it.name||"")}${it.note?` <span class="small">— ${esc(it.note)}</span>`:""}</span><span class="small">${it.cost?money(+it.cost||0,cur):""}</span><button class="xbtn" data-airm="${di}|${ii}" aria-label="Remove ${esc(it.name||"stop")}">×</button></div>`).join("") || `<p class="small">No stops left this day.</p>`}</div>`).join("")}
    <div class="links" style="margin-top:12px"><button class="btn gold" id="ai2itin">Use as my trip plan</button><button class="btn alt" data-aitix="-1">Add tickets</button><button class="btn alt" id="aiMore">✨ Change it with AI</button></div></section>`;
}
function aiToItin(p){
  const c = city(), t = state.trips[state.city], start = t ? t.start : today; let matched = 0, total = 0;
  const days = p.days.map(d=>{ const steps = [];
    (d.items||[]).forEach(it=>{ total++; const nm = String(it.name||"").toLowerCase(); if (!nm) return;
      const pl = c.places.find(x=>nm.includes(shortName(x.name).toLowerCase()) || x.name.toLowerCase().includes(nm));
      const fd = !pl && c.food.find(f=>nm.includes(f.name.toLowerCase()) || f.name.toLowerCase().includes(nm));
      const m = /^(\d{1,2}):(\d\d)$/.exec(it.time||""), st = m ? (+m[1] + +m[2]/60 - 9) : (steps.length ? steps.at(-1).start + 2 : 0);
      if (pl){ steps.push({kind:"place", item:pl, start:st, travel:10, cost:+it.cost || pl.adult*2}); matched++; }
      else if (fd){ steps.push({kind:"food", item:fd, start:st, travel:10, cost:+it.cost || fd.avg*2}); matched++; } });
    steps.sort((a,b)=>a.start-b.start); const last = steps.at(-1);
    return {steps, spent:steps.reduce((s,x)=>s+x.cost,0), end: last ? last.start + (last.kind==="food" ? 1 : last.item.dur) : 0, adults:2, date:start}; });
  state.itin[state.city] = {days, adults:2, daily:budgetOf(), start, made:today}; state.itinDay = 0; save();
  return {matched, total};
}

/* ---------- live data server connection ---------- */
const LIVE = {ok:null, err:"", health:null, weather:{}, places:{}, fxDate:null, busy:{}};
const apiBase = () => String(state.liveApi || GUIDEME_CONFIG.liveApi || "").trim().replace(/\/+$/,"");
async function liveGet(path){ const r = await fetch(apiBase()+path, {headers:{Accept:"application/json"}}); if (!r.ok) throw new Error("HTTP "+r.status); return r.json(); }
const WMO = c => c==null ? ["🌡️",""] : c===0 ? ["☀️","Clear"] : c<=2 ? ["🌤️","Partly cloudy"] : c===3 ? ["☁️","Cloudy"] : c<=48 ? ["🌫️","Fog"] : c<=57 ? ["🌦️","Drizzle"] : c<=67 ? ["🌧️","Rain"] : c<=77 ? ["🌨️","Snow"] : c<=82 ? ["🌧️","Showers"] : ["⛈️","Thunderstorm"];
async function liveInit(){
  if (!apiBase()) return;
  try { LIVE.health = await liveGet("/api/health"); LIVE.ok = true; LIVE.err = ""; }
  catch(e){ LIVE.ok = false; LIVE.err = String(e && e.message || e); if (state.tab==="biz") render(); return; }
  try { const f = await liveGet("/api/fx"); Object.entries(f.rates||{}).forEach(([k,v])=>{ if (v>0){ FX[k] = 1/v; OFFICIAL_FX.add(k); } }); FX.USD = 1; LIVE.fxDate = f.date; FX_DATE = f.date ? new Date(f.date+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})+" (live)" : FX_DATE; } catch(e){}
  Object.keys(DATA).forEach(k=>liveCityPhoto(k)); priceWatchTick();
  if (DATA[state.city]) await liveCity(state.city);
  if (state.screen!=="auth" && !(document.activeElement && /input|select|textarea/i.test(document.activeElement.tagName))) render();
}
async function liveCity(k){
  if (!apiBase() || LIVE.ok===false || LIVE.busy[k] || !DATA[k]) return; LIVE.busy[k] = true; liveCityPhoto(k);
  const c = DATA[k], [la,ln] = CENTRE[k] || [null,null], lang = state.lang==="ar" ? "ar" : "en";
  try { if (la!=null && !LIVE.weather[k]){ const w = await liveGet(`/api/weather?lat=${la}&lng=${ln}`); const [icon,desc] = WMO(w.code); LIVE.weather[k] = {t:Math.round(w.temp), feels:Math.round(w.feels), icon, desc, daily:w.daily||[]}; } } catch(e){}
  if (!LIVE.health || LIVE.health.places){
    const todo = c.places.filter(p=>!(p.id in LIVE.places)).slice(0,12);
    for (let i=0; i<todo.length; i+=3) await Promise.all(todo.slice(i,i+3).map(async p=>{ const g = GO[p.id]||{};
      try { const r = await liveGet(`/api/place?q=${encodeURIComponent(p.name+" "+c.name)}${g.lat!=null?`&lat=${g.lat}&lng=${g.lng}`:""}&lang=${lang}`); LIVE.places[p.id] = r && r.found ? r : null; } catch(e){ LIVE.places[p.id] = null; } }));
  }
  LIVE.busy[k] = false;
  if (state.city===k && state.screen==="city" && !(document.activeElement && /input|select|textarea/i.test(document.activeElement.tagName))) render();
}
const livePlace = p => (apiBase() && LIVE.places[p.id]) || null;
const photoOf = (p, w) => { const L = livePlace(p); if (!(L && L.photos && L.photos.length) && p.img) return p.img; return L && L.photos && L.photos.length ? `${apiBase()}/api/photo?name=${encodeURIComponent(L.photos[0].name)}&w=${w||400}` : ""; };
function livePhoto(p){ const u = photoOf(p, 900), L = livePlace(p); if (!u) return "";
  if (!(L && L.photos && L.photos.length)) return `<figure class="lphoto"><img src="${esc(u)}" alt="${esc(p.name)}" loading="lazy"><figcaption>Photo: Wikipedia</figcaption></figure>`;
  const a = (L.photos[0].attributions||[]).map(x=>esc(x.name)).filter(Boolean).join(", ");
  return `<figure class="lphoto"><img src="${u}" alt="${esc(p.name)}" loading="lazy"><figcaption>${a?`Photo: ${a} · `:""}Google</figcaption></figure>`; }
function liveInfo(p){ const L = livePlace(p); if (!L) return "";
  return `<div class="liveinfo"><span class="livebadge">● Live from Google</span>${L.openNow===true?`<span class="pill free">Open now</span>`:L.openNow===false?`<span class="pill busy">Closed now</span>`:""}${L.rating?`<span class="pill">★ ${L.rating} · ${Number(L.reviews||0).toLocaleString("en")} Google reviews</span>`:""}
    ${L.hours && L.hours.length?`<details class="lhours"><summary>Opening hours this week</summary><ul>${L.hours.map(h=>`<li>${esc(h)}</li>`).join("")}</ul></details>`:""}
    <div class="links">${L.maps?ext(L.maps,"Open in Google Maps ↗"):""}${L.website?ext(L.website,"Official website ↗"):""}</div></div>`; }
async function blobToB64(b){ return new Promise((res,rej)=>{ const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]||""); fr.onerror = () => rej(fr.error); fr.readAsDataURL(b); }); }
async function getSample(){
  if (window.claude && typeof window.claude.use === "function"){ try { const s = await window.claude.use("sample"); if (s) return s; } catch(e){} }
  if (!apiBase() || LIVE.ok===false || LIVE.aiDown || (LIVE.health && LIVE.health.ai===false)) return null;
  return async (prompt, opts={}) => {
    const images = []; for (const b of (opts.images||[])) images.push({media_type:b.type||"image/jpeg", data:await blobToB64(b)});
    let r; try { r = await fetch(apiBase()+"/api/ai", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({prompt, images, tier:opts.modelTier==="quick"?"quick":"default"}), signal:opts.signal}); }
    catch(e){ const x = new Error("network"); x.code = e && e.name==="AbortError" ? "cancelled" : "network"; throw x; }
    if (!r.ok){ const x = new Error("ai_failed"); x.code = r.status===429 ? "rate_limited" : "ai_unavailable"; if (r.status!==429) LIVE.aiDown = true; throw x; }   // stop asking a broken AI again during this visit
    const j = await r.json(); if (opts.onText){ try { opts.onText({text:j.text||""}); } catch(e){} }
    return {text:j.text||"", truncated:j.stop_reason==="max_tokens"};
  };
}
const fileDL = {save: async ({filename, data}) => { const u = URL.createObjectURL(data), a = document.createElement("a"); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u), 5000); }};
function liveCard(){
  const st = !apiBase() ? `<div class="livestat">Not connected. The app uses its built-in and AI data.</div>`
    : LIVE.ok===null ? `<div class="livestat">Connecting…</div>`
    : LIVE.ok ? `<div class="livestat ok">✅ Connected · Google Places ${LIVE.health&&LIVE.health.places?"on":"off"} · AI ${LIVE.health&&LIVE.health.ai?"on":"off"} · weather on · rates ${LIVE.fxDate?`from ${esc(LIVE.fxDate)}`:"on"} · ${Object.values(LIVE.places).filter(Boolean).length} places loaded</div>`
    : `<div class="livestat bad">⚠️ Couldn’t reach the server (${esc(LIVE.err)}). ${window.claude?"Inside Claude, connections to outside servers are blocked, so live data works once the app is on your own website.":"Check the address and that ALLOWED_ORIGINS includes this website."}</div>`;
  return `<section class="card wide"><h3>🔌 Live data server</h3><p class="small" style="margin-top:0">Real Google ratings, photos and opening hours, live weather and exchange rates, and AI features. The server is built into this website (Netlify Functions); switch features on by adding GOOGLE_PLACES_KEY and ANTHROPIC_API_KEY in Netlify → Site configuration → Environment variables. Only type an address here to use a different server.</p>
    <div class="liverow"><input id="liveUrl" placeholder="https://guideme-live.yourname.workers.dev" value="${esc(state.liveApi||"")}" aria-label="Server address"><button class="btn gold" id="liveSave">Connect</button>${apiBase()?`<button class="btn alt" id="liveOff">Disconnect</button>`:""}</div>${st}</section>`;
}

/* ---------- reviews with photos ---------- */
let RV_PHOTO = null;
function thumbImage(file, max){ return new Promise((res,rej)=>{ const fr = new FileReader(); fr.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, max/Math.max(img.width,img.height)), cv = document.createElement("canvas"); cv.width = Math.round(img.width*k); cv.height = Math.round(img.height*k); cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height); res(cv.toDataURL("image/jpeg",0.72)); }; img.onerror = () => rej(new Error("bad")); img.src = fr.result; }; fr.onerror = () => rej(fr.error); fr.readAsDataURL(file); }); }
function reviewsDialog(p){
  const s = seedOf(p.id), mine = state.reviews[p.id]||[], r = revSummary(p); RV_PHOTO = null;
  const all = [...mine.slice().reverse().map(x=>[x.n,x.t,x.r,true,x.ph]), REV_POOL[s%6], REV_POOL[(s+3)%6]];
  $("#dlg").classList.add("wide");
  openDialog(`<h2>${esc(p.name)}</h2><p style="color:var(--muted);margin:0"><span class="stars">★</span> ${r.r} from ${Number(r.n).toLocaleString("en")} reviews${r.live?" on Google":""}</p>
    <div class="revs">${all.map(x=>`<div class="rev"><b>${esc(x[0])}</b> <span class="stars">${"★".repeat(x[2])}${"☆".repeat(5-x[2])}</span>${x[3]?' <span class="pill">You</span>':""}<p>${esc(x[1])}</p>${x[4]?`<img class="revph" src="${x[4]}" alt="Photo from ${esc(x[0])}">`:""}</div>`).join("")}</div>
    <h3 style="margin:16px 0 0;font-size:1rem">Write a review</h3>
    <label>Your name<input id="rvN" maxlength="30" placeholder="First name" value="${esc((state.profile&&state.profile.name)||"")}"></label>
    <label>Rating<select id="rvR"><option value="5">★★★★★ Excellent</option><option value="4">★★★★ Good</option><option value="3">★★★ OK</option><option value="2">★★ Poor</option><option value="1">★ Bad</option></select></label>
    <label>Your review<input id="rvT" maxlength="200" placeholder="What should other travellers know?"></label>
    <label>Add a photo (optional)<input id="rvPh" type="file" accept="image/*"></label><div id="rvPrev"></div>
    <div class="row"><button class="btn alt" id="dlgCancel">Close</button><button class="btn" id="dlgOk">Post review</button></div>`,
    () => { const t = $("#rvT").value.trim(); if (!t){ toast("Write a few words before posting"); return false; }
      const photos = Object.values(state.reviews).flat().filter(x=>x.ph).length;
      (state.reviews[p.id] = state.reviews[p.id]||[]).push({n:$("#rvN").value.trim()||"Traveller", r:+$("#rvR").value, t, ph: RV_PHOTO && photos < 20 ? RV_PHOTO : ""});
      save(); render(); toast("Review posted. Thank you!"); },
    () => { $("#rvPh").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { RV_PHOTO = await thumbImage(f, 520); $("#rvPrev").innerHTML = `<img class="revph" src="${RV_PHOTO}" alt="Your photo">`; } catch(x){ toast("That photo couldn’t be opened."); } }; });
}

/* ---------- daily streak and mission ---------- */
const MISSIONS = [
  {id:"save", t:"Save a place you’d love to visit", n:()=>Object.keys(state.favs||{}).length},
  {id:"stamp", t:"Mark a place as visited", n:()=>Object.keys(state.stamps||{}).length},
  {id:"expense", t:"Log a travel expense", n:()=>Object.values(state.expenses||{}).reduce((a,l)=>a+l.length,0)},
  {id:"journal", t:"Write a journal entry", n:()=>(state.journal||[]).length},
  {id:"review", t:"Write a review", n:()=>Object.values(state.reviews||{}).reduce((a,l)=>a+l.length,0)},
  {id:"plan", t:"Plan a day in any city", n:()=>Object.keys(state.plans||{}).length}];
function streakTick(){
  if (state.screen==="auth" || isGuest()) return; const st = state.streak || {last:"", count:0};
  if (st.last !== today){ st.count = st.last===addDays(today,-1) ? st.count+1 : 1; st.last = today; state.points += 5; state.streak = st;
    const m = MISSIONS[seedOf(today)%MISSIONS.length]; state.mission = {date:today, id:m.id, base:m.n(), done:false}; save();
    if (state.screen==="home") render();
    setTimeout(()=>toast(`🔥 Day ${st.count} streak! +5 points`), 1400); }
}
function missionState(){ const ms = state.mission; if (!ms || ms.date!==today) return null; const m = MISSIONS.find(x=>x.id===ms.id); return m ? {m, ms, ok:m.n() > ms.base} : null; }
function streakWidget(){ const st = state.streak || {count:0}, M = missionState();
  return `<div class="widget streakw"><span class="wk">🔥 ${st.count}-day streak · today’s mission</span><span class="wv sm">${M ? esc(M.m.t) : "Come back tomorrow"}</span>${M ? (M.ms.done ? `<span class="pill free">Done ✓ +30</span>` : M.ok ? `<button class="btn gold" id="msClaim">Claim +30 points</button>` : `<span class="small">Do it today for +30 points</span>`) : ""}</div>`; }

/* ---------- surprise me ---------- */
const SURPRISE = ["Japan","Italy","Morocco","Greece","Thailand","Portugal","Mexico","Peru","Iceland","Vietnam","Egypt","Jordan","Georgia","South Africa","New Zealand","Indonesia","Spain","Croatia","Oman","Sri Lanka","Kenya","Argentina","Norway","South Korea","Maldives","Malaysia","Uzbekistan","Tanzania","Chile","Switzerland"];
async function surprise(){
  const pool = SURPRISE.filter(n=>COUNTRY_LIST.some(x=>x.name===n)), pick = pool[Math.floor(Math.random()*pool.length)], inp = $("#destQ");
  for (let i=0; i<8 && !reduceMotion(); i++){ const n = pool[Math.floor(Math.random()*pool.length)]; globeTo(isoOf(n)); if (inp) inp.value = n; chime(i%2===0); await new Promise(r=>setTimeout(r,200)); }
  globeTo(isoOf(pick)); if (inp) inp.value = pick; toast(`🎲 How about ${pick}?`); setTimeout(()=>go(pick), 800);
}

/* ---------- audio guide ---------- */
let SPEAKING = null;
async function listenPlace(p){
  if (!("speechSynthesis" in window)){ toast("Audio isn’t supported on this device"); return; }
  if (SPEAKING===p.id){ stopSpeech(); SPEAKING = null; toast("Audio guide stopped"); return; }
  const key = p.id+"|"+state.lang; let text = state.stories[key];
  if (!text){ const sample = await getSample(); if (sample){ toast("✨ Writing your audio guide…");
    try { const r = await sample(`Write a 90-second spoken audio-guide story about ${p.name} in ${city().name} for a visitor standing there. Warm, vivid and factual, about 170 words, plain text with no headings or lists. End with one practical tip.${state.lang==="ar"?" Write it in Arabic.":""}`, {modelTier:"quick"}); text = String(r.text||"").trim(); if (text){ state.stories[key] = text; save(); } } catch(e){} } }
  if (!text) text = `${p.name}. ${p.desc} ${p.tip ? "Local tip: "+p.tip : ""} The best time to visit is ${p.best}.`;
  stopSpeech(); const u = new SpeechSynthesisUtterance(text.replace(/[*#_]/g,"")); u.lang = state.lang==="ar" ? "ar-SA" : "en-GB"; u.rate = .95; u.onend = u.onerror = () => { SPEAKING = null; };
  SPEAKING = p.id; speechSynthesis.speak(u); toast("🎧 Playing — tap Listen again to stop");
}

/* ---------- compare cities ---------- */
function compareCitiesDialog(){
  const keys = Object.keys(DATA); let sel = (state.cmpCities||[]).filter(k=>DATA[k]); if (sel.length < 2) sel = keys.slice(0,3); state.cmpCities = sel;
  const home = homeCur(), f = n => fmt(Math.round(n), home);
  const budgets = sel.map(k=>toCur(DATA[k].budget, DATA[k].cur, home)), low = Math.min(...budgets);
  const rows = [["🌍","Country",k=>{ const co = countryOf(k)||{}; return `${co.flag||""} ${esc(co.name||"")}`; }],
    ["🕐","Time now",k=>{ const t = cityHour(k); return `${PHASE[phaseOf(t.h)].icon} ${t.txt}`; }],
    ["🌡️","Weather",k=>{ const w = weatherOf(k); return w ? `${w.icon} ${w.t}°C ${w.live?"now":"usual"}` : "—"; }],
    ["☀️","Best months",k=>esc((DATA[k].facts||{}).Best || (countryOf(k)||{}).best || "—")],
    ["💰","Daily budget",k=>{ const v = toCur(DATA[k].budget, DATA[k].cur, home); return `${f(v)}${v===low && sel.length>1?' <span class="pill free">Cheapest</span>':""}`; }],
    ["🎫","Average ticket",k=>{ const pd = DATA[k].places.filter(p=>p.adult>0); return pd.length ? f(toCur(pd.reduce((s,p)=>s+p.adult,0)/pd.length, DATA[k].cur, home)) : "—"; }],
    ["🍽️","Cheap meal",k=>{ const m = DATA[k].food.map(x=>x.avg).filter(x=>x>0).sort((a,b)=>a-b)[0]; return m ? f(toCur(m, DATA[k].cur, home)) : "—"; }],
    ["🆓","Free things",k=>DATA[k].places.filter(p=>p.adult===0).length],
    ["💎","Hidden gems",k=>DATA[k].places.filter(p=>p.gem).length],
    ["🛡️","Safety",k=>{ const L = localOf(k); return L ? esc(L.level) : "—"; }]];
  $("#dlg").classList.add("wide");
  openDialog(`<h2>⚖️ Compare cities</h2><p class="small" style="margin-top:0">Pick 2 to 4 cities. Money is shown in ${home}.</p>
    <div class="chips">${keys.map(k=>`<button class="toggle" data-cmpk="${k}" aria-pressed="${sel.includes(k)}">${flagOf((countryOf(k)||{}).iso)} ${esc(DATA[k].name)}</button>`).join("")}</div>
    <div class="tablewrap" style="margin-top:14px"><table class="cmpt"><thead><tr><th></th>${sel.map(k=>`<th>${esc(DATA[k].name)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([i,l,fn])=>`<tr><th scope="row">${i} ${l}</th>${sel.map(k=>`<td>${fn(k)}</td>`).join("")}</tr>`).join("")}
    <tr><th></th>${sel.map(k=>`<td><button class="btn" data-openc="${k}">Open</button></td>`).join("")}</tr></tbody></table></div>
    <div class="row"><button class="btn alt" id="dlgCancel">Close</button><button hidden id="dlgOk"></button></div>`, ()=>{});
}

/* ---------- postcards ---------- */
function postcardDialog(){
  const c = city(), msg = state.pcMsg || `Wish you were here! Greetings from ${c.name} ✨`;
  $("#dlg").classList.add("wide");
  openDialog(`<h2>💌 Make a postcard</h2><div class="pcprev"><canvas id="pcCv" width="1200" height="800" role="img" aria-label="Postcard preview"></canvas></div>
    <label class="field">Your message<input id="pcMsg" maxlength="80" value="${esc(msg)}"></label>
    <label class="field">From<input id="pcFrom" maxlength="30" value="${esc((state.profile&&state.profile.name)||"")}"></label>
    <div class="links"><button class="btn gold" id="pcDl">⬇️ Save postcard</button>${ext(waLink(`💌 ${msg}\n— sent with GuideMe City from ${c.name}`),"Share on WhatsApp")}</div>
    <div class="row"><button class="btn alt" id="dlgCancel">Close</button><button hidden id="dlgOk"></button></div>`, ()=>{},
    () => { drawPostcard(); ["pcMsg","pcFrom"].forEach(id=>$("#"+id).oninput = () => { state.pcMsg = $("#pcMsg").value; drawPostcard(); }); });
}
function drawPostcard(){
  const cv = $("#pcCv"); if (!cv) return; const x = cv.getContext("2d"); if (!x) return;
  const k = state.city, c = city(), co = countryOf(k)||{}, ph = phaseOf(cityHour(k).h), land = k==="dubai" ? "dunes" : (k==="paris"||k==="istanbul") ? "water" : co.iso==="JP" ? "fuji" : "";
  const svg = sceneSVG({k, ph, iso:co.iso, land, uid:"pc"}).replace(/<g><animateMotion[\s\S]*?<\/g><\/g>/g,"").replace('<svg viewBox="0 0 1600 900"','<svg width="1600" height="900" viewBox="0 0 1600 900"');
  const img = new Image();
  img.onload = () => {
    const iw = img.naturalWidth||1600, ih = img.naturalHeight||900, sw = Math.min(iw, ih*1.5), sh = sw/1.5; x.drawImage(img, (iw-sw)/2, (ih-sh)/2, sw, sh, 0, 0, 1200, 800);
    const g = x.createLinearGradient(0,380,0,800); g.addColorStop(0,"rgba(6,10,30,0)"); g.addColorStop(1,"rgba(6,10,30,.8)"); x.fillStyle = g; x.fillRect(0,0,1200,800);
    x.strokeStyle = "#fff"; x.lineWidth = 22; x.strokeRect(11,11,1178,778);
    x.fillStyle = "#fff"; x.font = "800 40px 'Bricolage Grotesque', sans-serif"; x.fillText("Greetings from", 70, 560);
    x.font = "800 130px 'Bricolage Grotesque', sans-serif"; x.fillText(c.name.slice(0,14), 64, 680);
    x.font = "600 46px Caveat, cursive"; x.fillText(($("#pcMsg")||{}).value || "", 72, 740);
    const from = ($("#pcFrom")||{}).value; if (from){ x.textAlign = "right"; x.fillText("— " + from, 1130, 740); x.textAlign = "left"; }
    x.fillStyle = "#fff"; x.fillRect(990,50,150,180); x.strokeStyle = "#C2410C"; x.lineWidth = 4; x.setLineDash([8,6]); x.strokeRect(1000,60,130,160); x.setLineDash([]);
    x.font = "72px 'Noto Color Emoji', sans-serif"; x.textAlign = "center"; x.fillText(co.flag || "🧭", 1065, 160); x.fillStyle = "#C2410C"; x.font = "700 20px 'Plus Jakarta Sans', sans-serif"; x.fillText("GUIDEME", 1065, 200); x.textAlign = "left";
    x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 4; x.beginPath(); x.arc(930,140,70,0,Math.PI*2); x.stroke();
    x.fillStyle = "rgba(255,255,255,.85)"; x.font = "700 18px 'Plus Jakarta Sans', sans-serif"; x.textAlign = "center"; x.fillText(c.name.toUpperCase().slice(0,12), 930, 130); x.fillText(new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}).toUpperCase(), 930, 158); x.textAlign = "left";
  };
  if (/^https?:/.test(photoFor(k))) img.crossOrigin = "anonymous"; img.src = photoFor(k) || ("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
}

/* ---------- fair price checker ---------- */
let FP_BUSY = false;
function fairPriceCard(){
  const c = city(), r = state.fairLast && state.fairLast.city===state.city ? state.fairLast : null;
  const cls = r ? ({bargain:"ok",fair:"ok","a bit high":"warn","too high":"bad"}[String(r.verdict).toLowerCase()] || "warn") : "";
  return `<section class="card" id="fairCard"><h3>🏷️ Is this a fair price?</h3><label class="field">What are you buying?<input id="fpItem" maxlength="80" placeholder="Taxi from the airport, a rug, a coffee…" value="${r?esc(r.item):""}"></label>
    <div class="exrow" style="margin-top:10px"><input id="fpAmt" type="number" min="0" step="any" placeholder="Price" aria-label="Price" value="${r?r.amt:""}"><select id="fpCur" aria-label="Currency">${curCodes().map(x=>`<option ${x===(r?r.cur:c.cur)?"selected":""}>${x}</option>`).join("")}</select></div>
    <button class="btn gold block" id="fpGo" ${FP_BUSY?"disabled":""}>${FP_BUSY?"Checking…":"Check the price"}</button>
    ${r?`<div class="visares"><span class="lvl lvl-${cls}">${esc(r.verdict)}</span><span class="pill">Usual: ${esc(r.typical)}</span><p style="margin-top:6px">💡 ${esc(r.tip)}</p></div>`:""}
    <p class="small" style="margin-bottom:0">AI estimate — prices change by season, shop and how well you bargain.</p></section>`;
}
async function fairCheck(){
  const item = $("#fpItem").value.trim(), amt = +$("#fpAmt").value, cur = $("#fpCur").value; if (!item || !(amt>0)){ toast("Enter what you’re buying and the price"); return; }
  const sample = await getSample(); if (!sample){ toast("The price checker needs Claude or your live data server."); return; }
  FP_BUSY = true; render(); const c = city(), co = countryOf(state.city)||{};
  try { const r = await sample(`In ${c.name}, ${co.name||""}, a tourist is offered "${item}" for ${amt} ${cur} (about ${Math.round(toCur(amt,cur,"USD"))} US dollars). Reply with ONLY minified JSON, no markdown: {"verdict":"Bargain, Fair, A bit high or Too high","typical":"usual local price range with currency, short","tip":"one short tip on paying a fair price or what to say"}${state.lang==="ar"?" Write typical and tip in Arabic.":""}`, {modelTier:"quick"});
    const g = parseGuide(r.text); if (g && g.verdict){ state.fairLast = {city:state.city, item, amt, cur, verdict:String(g.verdict), typical:String(g.typical||""), tip:String(g.tip||"")}; save(); } else toast("The answer came back in the wrong format. Try again.");
  } catch(e){ toast("Couldn’t check right now. Try again."); }
  FP_BUSY = false; render(); const fc = $("#fairCard"); if (fc && fc.scrollIntoView) fc.scrollIntoView({block:"nearest"});
}

/* ---------- jet lag helper ---------- */
function jetLagCard(){
  const k = state.city, c = city(); let homeTz = "UTC"; try { homeTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch(e){}
  const off = z => { try { const s = new Intl.DateTimeFormat("en-US",{timeZone:z,timeZoneName:"shortOffset"}).formatToParts(new Date()).find(x=>x.type==="timeZoneName").value, m = s.match(/GMT([+-]\d+)(?::(\d+))?/); return m ? (+m[1] + (m[2] ? Math.sign(+m[1])*(+m[2])/60 : 0)) : 0; } catch(e){ return 0; } };
  const d = Math.round((off(TZ[k]||"UTC") - off(homeTz))*10)/10, a = Math.abs(d), east = d > 0, days = Math.min(5, Math.ceil(a/1.5));
  const nowHome = new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}), nowCity = cityHour(k).txt;
  return `<section class="card" id="jetCard"><h3>😴 Jet lag helper</h3><div class="costgrid"><div><span>Your time now</span><b>${nowHome}</b></div><div><span>${esc(c.name)} now</span><b>${nowCity}</b></div></div>
    ${a < 2 ? `<p>${esc(c.name)} is ${a ? `${a} hour${a===1?"":"s"} ${east?"ahead":"behind"}` : "in your time zone"} — little or no jet lag. Enjoy! 🎉</p>`
    : `<p><b>${esc(c.name)} is ${a} hours ${east?"ahead of":"behind"} you.</b> Flying ${east?"east":"west"} ${east?"is usually harder":"is usually easier"} on the body.</p>
      <ul class="tiplist"><li>For ${days} days before you fly, go to bed and wake up <b>1 hour ${east?"earlier":"later"}</b> each day.</li><li>On the plane, set your watch to ${esc(c.name)} time and only sleep if it’s night there.</li>
      <li>When you land, ${east?"get bright morning light and avoid naps longer than 20 minutes":"get afternoon and evening light and stay up until local bedtime"}.</li><li>Drink plenty of water and go easy on caffeine and alcohol.</li></ul>`}</section>`;
}

/* ---------- travel journal ---------- */
const MOODS = ["😍","😊","😌","🤩","😴","🥵","🌧️","🍽️"];
function viewJournal(){
  const k = state.city, c = city(), J = (state.journal||[]).filter(j=>j.city===k).sort((a,b)=>a.date<b.date?1:-1);
  const visited = c.places.filter(p=>state.stamps[p.id]), snaps = (SNAPS||[]).filter(s=>s.city===k), story = state.stories["trip|"+k+"|"+state.lang];
  const mood = state.jnMood || "😊";
  return `<h2 class="sec">Travel journal · ${esc(c.name)}</h2><p class="lead">Your trip in your own words. Add notes as you go, and let AI turn it into a story to keep and share.</p>
  <div class="kit">
    <section class="card"><h3>✍️ New entry</h3><div class="chips" role="group" aria-label="Mood">${MOODS.map(m=>`<button class="toggle jmood" data-jmood="${m}" aria-pressed="${m===mood}">${m}</button>`).join("")}</div>
      <label class="field">What happened?<textarea id="jnText" rows="3" maxlength="500" placeholder="Watched the sunset from the dunes…"></textarea></label><label class="field">Date<input id="jnDate" type="date" value="${today}"></label>
      <button class="btn gold block" id="jnAdd">Add to journal</button></section>
    <section class="card"><h3>📖 My trip story</h3>${story?`<p class="story">${esc(story).replace(/\n/g,"<br>")}</p>`:`<p class="small">AI writes a short story from your entries, visited places, tickets and photos.</p>`}
      <div class="links"><button class="btn gold" id="jnStory" ${JN_BUSY?"disabled":""}>${JN_BUSY?"Writing…":story?"✨ Rewrite story":"✨ Write my story"}</button>${story?ext(waLink(`📖 My trip to ${c.name}\n\n${story}`),"Share on WhatsApp"):""}<button class="btn alt" id="jnDl">⬇️ Save journal</button></div></section>
  </div>
  <h3 class="grouph">🗓️ Timeline</h3>
  ${J.length || visited.length || snaps.length ? `<div class="jtl">${J.map(j=>`<div class="jentry"><span class="jmoodb" aria-hidden="true">${esc(j.mood)}</span><div><div class="small">${new Date(j.date+"T12:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}</div><p>${esc(j.text).replace(/\n/g,"<br>")}</p></div><button class="xbtn" data-jndel="${j.id}" aria-label="Delete entry">×</button></div>`).join("")}
    ${visited.length?`<div class="jentry"><span class="jmoodb" aria-hidden="true">🛂</span><div><div class="small">Passport stamps</div><p>${visited.map(p=>`${p.icon} ${esc(p.name)} <span class="small">(${esc(state.stamps[p.id])})</span>`).join(" · ")}</p></div></div>`:""}
    ${snaps.length?`<div class="jentry"><span class="jmoodb" aria-hidden="true">📷</span><div><div class="small">${snaps.length} photos</div><div class="jphotos">${snaps.slice(0,8).map(s=>`<img src="${s.src}" alt="${esc(s.caption||"Trip photo")}">`).join("")}</div></div></div>`:""}</div>`
    : `<div class="empty">Nothing yet. Add your first entry, mark places as visited or add photos to your snapbook.</div>`}`;
}
let JN_BUSY = false;
async function journalStory(){
  const k = state.city, c = city(), sample = await getSample(); if (!sample){ toast("Writing the story needs Claude or your live data server."); return; }
  const J = (state.journal||[]).filter(j=>j.city===k), visited = c.places.filter(p=>state.stamps[p.id]).map(p=>p.name), tix = state.cart.filter(t=>t.city===k).map(t=>t.name), snaps = (SNAPS||[]).filter(s=>s.city===k);
  if (!J.length && !visited.length && !tix.length && !snaps.length){ toast("Add an entry or mark a place as visited first"); return; }
  JN_BUSY = true; render();
  try { const r = await sample(`Write a warm, first-person travel story (about 160 words, plain text, no title) about my trip to ${c.name}. Use only these facts:
Trip dates: ${JSON.stringify(state.trips[k]||null)}. Places visited: ${JSON.stringify(visited)}. Tickets: ${JSON.stringify(tix)}. Photos taken: ${snaps.length}, captions: ${JSON.stringify(snaps.map(s=>s.caption).filter(Boolean).slice(0,10))}. Journal entries: ${JSON.stringify(J.map(j=>({date:j.date, mood:j.mood, text:j.text})))}.${state.lang==="ar"?" Write it in Arabic.":""}`, {modelTier:"default"});
    const t = String(r.text||"").trim(); if (t){ state.stories["trip|"+k+"|"+state.lang] = t; save(); } } catch(e){ toast("Couldn’t write the story. Try again."); }
  JN_BUSY = false; render();
}
async function journalDownload(){
  if (!DL){ toast("Saving files needs the app open inside Claude or on your own website."); return; }
  const k = state.city, c = city(), J = (state.journal||[]).filter(j=>j.city===k).sort((a,b)=>a.date<b.date?-1:1), story = state.stories["trip|"+k+"|"+state.lang], snaps = (SNAPS||[]).filter(s=>s.city===k).slice(0,12);
  const e = s => esc(String(s==null?"":s));
  const html = `<!DOCTYPE html><html lang="${state.lang}" dir="${state.lang==="ar"?"rtl":"ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My trip to ${e(c.name)}</title><style>body{font-family:Georgia,serif;max-width:720px;margin:0 auto;padding:24px;line-height:1.6;color:#1B2A41;background:#FBF8F2}h1{font-size:2.6rem;margin:0}.e{border-left:4px solid #F2A900;padding:6px 14px;margin:14px 0}.p{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.p img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px}</style></head><body>
<p>📔 GuideMe City travel journal</p><h1>My trip to ${e(c.name)}</h1>${story?`<p style="font-size:1.15rem">${e(story).replace(/\n/g,"<br>")}</p>`:""}
${J.map(j=>`<div class="e"><b>${e(j.mood)} ${e(j.date)}</b><br>${e(j.text).replace(/\n/g,"<br>")}</div>`).join("")}
${snaps.length?`<h2>Photos</h2><div class="p">${snaps.map(s=>`<img src="${s.src}" alt="${e(s.caption)}">`).join("")}</div>`:""}</body></html>`;
  try { await DL.save({filename:`my-trip-to-${c.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}.html`, data:new Blob([html],{type:"text/html"})}); toast("Journal saved"); } catch(x){ if (x && x.code && !/cancel|declin|denied/.test(x.code)) toast("The file couldn’t be saved."); }
}

/* ---------- rewards shop ---------- */
const REWARDS = [{id:"audio", e:"🎧", n:"Free audio tour", d:"Adds a free audio tour of this city to your tickets", pts:300},
  {id:"v10", e:"🏷️", n:"10% off a combo deal", d:"A voucher code for your next combo", pts:500},
  {id:"gold", e:"🏅", n:"Gold explorer badge", d:"A gold badge on your passport", pts:800},
  {id:"tree", e:"🌳", n:"Plant a tree", d:"We plant a tree for your trip", pts:1000}];
function rewardsHTML(){
  const R = state.redeemed || [];
  return `<section class="chsec"><h2 class="sec gap">🎁 Rewards shop</h2><p class="lead">You have <b>${state.points.toLocaleString("en")} points</b>. Earn more with your daily streak, challenges, quizzes and bookings.</p>
    <div class="chgrid">${REWARDS.map(r=>{ const own = r.id==="gold" && state.gold; return `<div class="chal ${state.points>=r.pts&&!own?"ready":""}"><span class="chem" aria-hidden="true">${r.e}</span><div class="chbody"><b>${r.n}</b><span class="small">${r.d}</span><span class="small"><b>${r.pts} points</b></span></div>
      ${own?`<span class="pill free">Yours ✓</span>`:`<button class="btn ${state.points>=r.pts?"gold":"alt"}" data-redeem="${r.id}" ${state.points>=r.pts?"":"disabled"}>Redeem</button>`}</div>`; }).join("")}</div>
    ${R.length?`<div class="card" style="margin-top:12px"><h3>Your rewards</h3>${R.slice().reverse().map(x=>`<div class="exitem" style="grid-template-columns:1fr auto"><span>${esc(x.label)}</span>${x.code?`<b class="sprice">${esc(x.code)}</b>`:`<span class="small">${esc(x.date)}</span>`}</div>`).join("")}<p class="small" style="margin-bottom:0">Vouchers and tree planting are demos in this prototype. In the real app, partners honour the codes.</p></div>`:""}</section>`;
}
function redeem(id){
  const r = REWARDS.find(x=>x.id===id); if (!r || state.points < r.pts) return; state.points -= r.pts; state.redeemed = state.redeemed || [];
  const code = "GM-" + Math.random().toString(36).slice(2,8).toUpperCase(), c = city();
  if (id==="audio"){ state.cart.push({kind:"audio", city:state.city, name:`${c.name} audio tour (reward)`, date:today, adults:1, children:0, adultPrice:0, childPrice:0}); state.redeemed.push({label:`🎧 Free audio tour · ${c.name}`, date:today}); }
  if (id==="v10") state.redeemed.push({label:"🏷️ 10% off a combo deal", code, date:today});
  if (id==="gold"){ state.gold = true; state.redeemed.push({label:"🏅 Gold explorer badge", date:today}); }
  if (id==="tree") state.redeemed.push({label:"🌳 A tree planted for your trip", code, date:today});
  save(); render(); confetti(); chime(true); toast(`${r.e} ${r.n} — enjoy!`); lbPush();
}

/* ---------- meet travellers ---------- */
const MEET = {rows:null, loading:false};
async function meetLoad(){ if (!ACC.db) return; MEET.loading = true; try { const q = await ACC.db.collection("meet").orderBy("at","desc").limit(100).get(); MEET.rows = q.docs.map(d=>({id:d.id, ...d.data()})); } catch(e){ MEET.rows = []; } MEET.loading = false; if (state.tab==="group") render(); }
function meetCard(){
  const k = state.city, c = city(), t = state.trips[k], myId = lbId() ? `${lbId()}_${k}` : null;
  if (!ACC.db) return `<section class="card" style="margin-bottom:16px"><h3>👋 Meet travellers in ${esc(c.name)}</h3><p class="small" style="margin:0">Open GuideMe City inside Claude to see who else is visiting ${esc(c.name)} on your dates.</p></section>`;
  if (MEET.rows===null && !MEET.loading) setTimeout(meetLoad, 0);
  const rows = MEET.rows || [], mine = rows.find(r=>r.id===myId);
  const others = rows.filter(r=>r.city===k && r.id!==myId && (!t || (r.start <= (t.end||t.start) && (r.end||r.start) >= t.start)));
  return `<section class="card wide" style="margin-bottom:16px"><h3>👋 Meet travellers in ${esc(c.name)}</h3>
    <p class="small" style="margin-top:0">${t?`People here between ${esc(t.start)} and ${esc(t.end||t.start)}.`:`<button class="linkbtn" data-tripdates="1">Set your trip dates</button> to see who’s here at the same time.`} Only first names are shown. Meet in public places.</p>
    ${mine ? `<div class="tip">You’re listed${mine.waves?` · 👋 ${mine.waves} ${mine.waves>1?"people have":"person has"} waved at you`:""}. <button class="linkbtn" id="mtDel">Remove me</button></div>`
      : `<div class="liverow" style="grid-template-columns:1fr auto"><input id="mtMsg" maxlength="80" placeholder="Hi! Up for a desert safari or a food walk?" aria-label="Your message"><button class="btn gold" id="mtPost" ${t?"":"disabled"}>List me</button></div>`}
    <div class="mtlist">${others.length ? others.map(r=>`<div class="mtrow"><span class="lbem" aria-hidden="true">${esc(r.emoji||"🧭")}</span><div><b>${esc(r.name||"Traveller")}</b> <span class="small">${esc(r.start)} → ${esc(r.end||r.start)}</span><div class="small">${esc(r.msg||"")}</div></div>
      <button class="btn alt" data-wave="${esc(r.id)}" ${(state.waved||{})[r.id]?"disabled":""}>👋 ${(state.waved||{})[r.id]?"Waved":"Wave"}${r.waves?` · ${r.waves}`:""}</button></div>`).join("") : `<p class="small">${MEET.loading?"Loading…":`No one else is listed${t?" for your dates":""} yet.`}</p>`}</div></section>`;
}
async function meetPost(){
  const k = state.city, t = state.trips[k], id = lbId(); if (!t || !id || !ACC.db) return;
  try { await ACC.db.collection("meet").doc(`${id}_${k}`).set({name:(state.profile&&state.profile.name)||"Traveller", emoji:(state.profile&&state.profile.emoji)||"🧭", city:k, start:t.start, end:t.end||t.start, msg:($("#mtMsg").value||"").trim().slice(0,80), waves:0, at:Date.now()}); toast("You’re listed — others can wave at you"); }
  catch(e){ toast("Couldn’t list you right now. Try again."); }
  await meetLoad();
}
async function meetWave(id){
  try { const ref = ACC.db.collection("meet").doc(id), s = await ref.get(); if (!s.exists) return; const d = s.data(); d.waves = (d.waves||0)+1; await ref.set(d); state.waved = state.waved || {}; state.waved[id] = true; save(); toast("👋 Wave sent"); } catch(e){ toast("Couldn’t send the wave."); }
  await meetLoad();
}
