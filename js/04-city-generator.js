/* GuideMe City · AI city generator, city dialogs and settings */
function integrate(g){
  const iso = String(g.iso2||isoOf(g.country)||"XX").toUpperCase().slice(0,2), cur = String(g.currency||"USD").toUpperCase().slice(0,3);
  if (!FX[cur] && +g.usdPerUnit>0) FX[cur] = +g.usdPerUnit;
  const num = (v,d) => (v!==null && v!=="" && isFinite(+v)) ? +v : d;
  const keys = [];
  (g.cities||[]).slice(0,60).forEach((ct,ci)=>{   // world guides grow one city at a time as people open them
    const k = `g${iso.toLowerCase()}${ci}`; keys.push(k);
    const places = (ct.places||[]).slice(0,8).map((p,j)=>({id:`${k}p${j}`, icon:p.icon||"📍", name:p.name||"Place", type:p.type||"Landmark", desc:p.desc||"", hours:p.hours||"Check locally", dur:Math.max(0.5,num(p.dur,1.5)), adult:num(p.adult,0)===-1?-1:Math.max(0,num(p.adult,0)), child:num(p.child,0)===-1?-1:Math.max(0,num(p.child,0)), img:p.img||"", wiki:p.url||"", about:p.extract||"", lat:num(p.lat,num(ct.lat,0)), lng:num(p.lng,num(ct.lng,0)), peak:Array.isArray(p.peak)&&p.peak.length===2?p.peak.map(Number):[11,16], best:p.best||"Any time", tip:p.tip||"", gem:!!p.gem, _g:p}));
    const food = (ct.food||[]).slice(0,6).map(f=>({icon:f.icon||"🍽️", name:f.name||"Restaurant", cuisine:f.cuisine||"Local", level:Math.min(4,Math.max(1,Math.round(num(f.level,2)))), area:f.area||"", avg:Math.max(0,num(f.avg,0)), lat:num(f.lat,num(ct.lat,0)), lng:num(f.lng,num(ct.lng,0)), halal:!!f.halal, veg:!!f.veg, family:!!f.family}));
    project([...places, ...food]);
    places.forEach(p=>{ const src = p._g; delete p._g; const gg = src.go || {};
      GO[p.id] = {lat:p.lat, lng:p.lng, metro:gg.metro||"", bus:gg.bus||"", taxi:gg.taxi||"", walk:gg.walk||""};
      if (Array.isArray(src.closedDays) && src.closedDays.length) CLOSED[p.id] = src.closedDays.map(Number).filter(d=>d>=0&&d<7);
      if (src.access) ACCESS[p.id] = [String(src.access).toLowerCase().split(/[^a-z]/)[0], ""]; if (src.dress) DRESS[p.id] = src.dress; if (src.photo) PHOTO[p.id] = src.photo; if (src.outdoor && !OUTDOOR.includes(p.id)) OUTDOOR.push(p.id);
    });
    DATA[k] = {name:ct.name||g.country, cur, budget:Math.max(1,num(ct.budget,200)), audio:Math.max(1,num(ct.audio,10)), blurb:ct.blurb||"", facts:ct.facts||{}, water:"", places, combos:[], guides:[], food, gen:true};
    CENTRE[k] = [num(ct.lat,0), num(ct.lng,0)]; TZ[k] = ct.tz || "UTC";
    CLIMATE[k] = Array.isArray(ct.climate) && ct.climate.length===12 ? ct.climate.map(Number) : Array(12).fill(22);
    TRANSIT[k] = {card:ct.card||"Ask at the station about travel cards and day passes.", taxi:ct.taxi||"Local taxi apps", from:ct.name};
    KIT[k] = {emergency:(Array.isArray(g.emergency)&&g.emergency.length ? g.emergency : [["Emergency","112"]]), airport:Array.isArray(ct.airport)?ct.airport:[], phrases:(g.phrases&&Array.isArray(g.phrases.list)) ? g.phrases : {lang:"en", list:[]}, tipping:Array.isArray(g.tipping)?g.tipping:[], events:(g.events||[]).map(e=>({i:e.i||"🎉", n:e.n||"", when:e.when||"", d:e.d||"", months:Array.isArray(e.months)?e.months.map(Number):[]})), sim:g.sim||"An eSIM connects you the moment you land."};
    MAPDECOR[k] = {roads:[], parks:[], labels:[]};
  });
  const prevCo = COUNTRIES[g.country];
  COUNTRIES[g.country] = {iso, cities:keys, capital:g.capital||"", language:g.language||"", currency:g.currencyName?`${g.currencyName} (${cur})`:cur, plug:g.plug||"", drive:g.drive||"", visa:g.visa||"", best:g.best||"", blurb:g.blurb||"", sites:(Array.isArray(g.ticketSites)?g.ticketSites:[]).filter(x=>Array.isArray(x)&&x[1]).slice(0,3).map(x=>({n:String(x[0]), d:String(x[1]).split("//").pop().split("/")[0], m:1, fee:0, perks:"Local ticket website"})), gen:true};
  if (prevCo && !prevCo.gen) COUNTRIES[g.country] = {...prevCo, cities:[...prevCo.cities, ...keys.filter(k=>!prevCo.cities.includes(k))]}; // keep built-in cities (e.g. Dubai) and add the new ones
  return keys[0];
}
const CITY_SHAPE = `{"name":"","blurb":"max 12 words","tz":"IANA time zone","lat":number,"lng":number,"budget":daily sightseeing budget for one person in local currency,"audio":audio guide price in local currency,"facts":{"Best":"best months","Airport":"airport code","Transit":"main public transport"},"card":"short sentence about the transit card","taxi":"taxi apps","climate":[12 average daily highs in °C, January first],"airport":[["emoji","option","time and rough fare to centre"]],
"places":[{"name":"","icon":"emoji","type":"Landmark, Museum, Tour, Heritage, Market, Park, Show or Neighbourhood","desc":"max 14 words","hours":"","closedDays":[weekday numbers, 0 is Sunday],"dur":hours,"adult":adult price in local currency or 0,"child":child price,"lat":number,"lng":number,"peak":[start hour,end hour],"best":"best time, max 6 words","tip":"max 16 words","dress":"short or empty","photo":"short","outdoor":true or false,"access":"yes, partial or no for wheelchair users","gem":true only for a lesser-known local favourite,"go":{"metro":"nearest station","bus":"","taxi":"what to tell the driver","walk":""}}],
"food":[{"name":"real restaurant","icon":"emoji","cuisine":"","level":1-4,"area":"","avg":price per person in local currency,"lat":number,"lng":number,"halal":bool,"veg":bool,"family":bool}]}`;
const genPrompt = q => `Travel app data. The traveller searched: "${q.replace(/"/g,"'")}". If it is a city or region, use its country and make that the city. If it is not a real place, reply {"error":"not found"} only.
Reply with ONLY minified JSON, no markdown:
{"country":"English name","iso2":"two-letter code","capital":"","language":"","currency":"ISO 4217 code","currencyName":"","usdPerUnit":number,"plug":"","drive":"Left or Right","visa":"one short sentence telling travellers to check official sources","best":"best months","blurb":"max 7 words",
"emergency":[["Police","number"],["Ambulance","number"],["Fire","number"]],"tipping":[["Restaurants","short"],["Taxis","short"],["Tour guides","short"]],
"phrases":{"lang":"BCP-47 code","list":[["Hello","local script","pronunciation"],["Thank you","",""],["Please","",""],["How much?","",""],["Where is the metro?","",""],["Excuse me","",""],["Yes / No","",""],["Goodbye","",""]]},
"sim":"short sentence","ticketSites":[["local ticket website name","domain.com"]],"events":[{"i":"emoji","n":"","when":"","months":[0-11],"d":"max 10 words"}],
"more":["the next 2 most visited cities, names only"],
"cities":[${CITY_SHAPE}]}
Rules: exactly 1 city in "cities" (the most visited one, or the searched city). It has 5 places (1 hidden gem) and 3 restaurants. 2 ticketSites, 3 events. Real places, real coordinates, realistic recent prices. Keep every string short.`;
const morePrompt = (g, names) => `Travel app data for ${g.country}. Local currency ${g.currency}. Reply with ONLY minified JSON, no markdown: {"cities":[${CITY_SHAPE}]}
Give these cities, in order: ${names.join(", ")}. Each has 5 places (1 hidden gem) and 3 restaurants. Real places, real coordinates, realistic recent prices. Keep every string short.`;
function parseGuide(text){ const a = text.indexOf("{"), b = text.lastIndexOf("}"); if (a<0 || b<a) return null; try { return JSON.parse(text.slice(a,b+1)); } catch(e){ return null; } }
const genProgress = n => { const steps = [[1200,"Finding the top sights"],[3200,"Adding prices and opening hours"],[1e12,"Adding food, phrases and tips"]]; const st = steps.find(x=>n<x[0]); const pct = Math.max(5, Math.min(97, Math.round(n/55))); return `<div class="bar"><i style="width:${pct}%"></i></div><div class="small">${n ? st[1] : "Starting"}…</div>`; };
let genCtl = null;
async function generate(q){
  q = String(q||"").trim(); if (!q) return;
  const sample = await getSample();
  if (!sample){ state.genStatus = {q, status:"error", msg:"Building new guides needs Claude, which isn’t available in this view. Open the app inside Claude to search any country."}; renderHome(); return; }
  genCtl = new AbortController(); state.genStatus = {q, status:"loading", chars:0}; renderHome();
  try {
    const res = await sample(genPrompt(q), {modelTier:"quick", signal:genCtl.signal, onText:({text})=>{ const im = /"iso2"\s*:\s*"([A-Za-z]{2})"/.exec(text); if (im && GLOBE.hl !== im[1].toUpperCase()) globeTo(im[1].toUpperCase()); if (state.genStatus) state.genStatus.chars = text.length; const el = $("#genProg"); if (el) el.innerHTML = genProgress(text.length); }});
    const g = parseGuide(res.text);
    if (g && g.error) throw {code:"not_found"};
    if (!g || !g.country || !Array.isArray(g.cities) || !g.cities.length) throw {code: res.truncated ? "truncated" : "bad_json"};
    g.more = Array.isArray(g.more) ? g.more.filter(x=>typeof x==="string" && x.trim()).slice(0,2) : []; state.gen[g.country] = g; const first = integrate(g); applyCustom(); state.genStatus = null; save(); openCity(first);
    toast(`Your guide to ${g.country} is ready`);
  } catch(e){
    if (e && e.code === "cancelled"){ state.genStatus = null; renderHome(); return; }
    const msgs = {not_found:`We couldn’t find a destination called “${q}”. Check the spelling and try again.`, not_granted:"Allow GuideMe City to use Claude so it can build new guides.", rate_limited:"Too many guides built in a short time. Wait a minute, then try again.", truncated:"The guide was too long and got cut off. Try again, or search for a single city.", bad_json:"The guide came back in the wrong format. Try again.", ai_unavailable:`We couldn’t find “${q}” in our list of countries, cities and towns, and the AI that builds other guides isn’t available right now. Check the spelling, or try the country or a nearby bigger city.`, network:"You seem to be offline. Check your connection and try again."};
    state.genStatus = {q, status:"error", msg: msgs[e && e.code] || "Something went wrong while building the guide. Try again."}; renderHome();
  }
}
function needLogin(mode, pending){
  try { if (pending) sessionStorage.setItem("guideme-pending", pending); else sessionStorage.removeItem("guideme-pending"); } catch(e){}
  AUTH_MSG = pending ? `Log in or create a free account to explore ${pending}.` : "Log in or create a free account to start planning.";
  state.authMode = mode || (Object.keys(accounts()).length ? "login" : "signup"); state.screen = "auth"; render(); window.scrollTo({top:0});
}
function go(q){
  if (isGuest()){ const v = String(q||"").trim(); if (v) needLogin(null, v); else needLogin(); return; }
  q = String(q||"").trim(); if (!q) return; const ql = q.toLowerCase();
  const co = Object.keys(COUNTRIES).find(n=>n.toLowerCase()===ql); if (co){ openCity(COUNTRIES[co].cities[0]); return; }
  const ck = Object.keys(DATA).find(k=>DATA[k].name.toLowerCase()===ql); if (ck){ openCity(ck); return; }
  generate(q);
}
const MORE_BUSY = {};
async function generateMore(name){
  const g = state.gen[name]; if (!g || !g.more || !g.more.length || MORE_BUSY[name]) return;
  const sample = await getSample(); if (!sample) return;
  const names = g.more.slice(0,2); MORE_BUSY[name] = names; if (state.screen==="city") renderHero();
  try { const res = await sample(morePrompt(g, names), {modelTier:"quick"}); const m = parseGuide(res.text);
    if (m && Array.isArray(m.cities) && m.cities.length){ g.cities = [...g.cities, ...m.cities].slice(0,4); g.more = []; state.gen[name] = g; integrate(g); applyCustom(); save(); toast(`Added ${m.cities.map(c=>c.name).join(" and ")} to your ${name} guide`); }
    else { g.more = []; save(); }
  } catch(e){}
  delete MORE_BUSY[name]; if (state.screen==="city") render();
}
const moreChip = () => { const co = countryOf(state.city); return co && MORE_BUSY[co.name] ? `<div class="citychips"><span class="pill gem">✨ Adding ${esc(MORE_BUSY[co.name].join(" and "))}…</span></div>` : ""; };
function openCity(k){ if (apiBase()) setTimeout(()=>liveCity(k), 0); { const co = countryOf(k); if (co && co.gen && state.gen[co.name] && (state.gen[co.name].more||[]).length) setTimeout(()=>generateMore(co.name), 50); } state.city = k; state.screen = "city"; state.tab = "overview"; state.filter = ""; state.typeFilter = "all"; state.mapSel = null; state.guideLang = "all"; state.homeQ = ""; save(); render(); window.scrollTo({top:0}); }
function detailDialog(p){
  if (p){ state.recent = [{k:cityOfPlace(p.id), id:p.id}, ...(state.recent||[]).filter(x=>x.id!==p.id)].slice(0,8); save(); }
  const c = city(), t = CLIMATE[state.city][new Date().getMonth()], best = p.adult>0 ? comparePrices(p)[0] : null, r = revSummary(p);
  const warn = [];
  if (OUTDOOR.includes(p.id) && t>=35) warn.push(`🌡️ Hot this month (around ${t}°C). Go before 10:00 or after 16:00 and carry water.`);
  else if (OUTDOOR.includes(p.id) && t<=9) warn.push(`🧥 Cold this month (around ${t}°C). Bring a warm layer.`);
  if (CLOSED[p.id]) warn.push(`🚫 Closed on ${CLOSED[p.id].map(d=>DAYS[d]).join(" and ")}.`);
  const sec = (title, body) => body ? `<section class="dsec"><h3>${title}</h3>${body}</section>` : "";
  $("#dlg").classList.add("wide");
  openDialog(`${livePhoto(p) || `<figure class="lphoto art">${placeArt(p)}</figure>`}<div class="dhead"><span class="picon" aria-hidden="true">${p.icon}</span><div><h2>${esc(p.name)}</h2><div class="small">${esc(p.type)} · <span class="stars">★</span> ${r.r} (${r.n.toLocaleString("en")} reviews)</div></div></div>
    <div>${p.adult===0?`<span class="pill free">Free</span>`:""}${p.gem?`<span class="pill gem">💎 Hidden gem</span>`:""}${p.adult>0&&p.child===0?`<span class="pill">Kids free</span>`:""}${crowd(p)}</div>
    <p>${esc(p.desc)}</p>
    <div class="dfacts"><div><span>Open</span><b>${esc(p.hours)}</b></div><div><span>Allow</span><b>${durText(p.dur)}</b></div><div><span>Best time</span><b>${esc(p.best)}</b></div><div><span>Price</span><b>${p.adult>0?`${money(p.adult,c.cur)} adult${p.child>0?` · ${money(p.child,c.cur)} child`:""}`:p.adult<0?"Check the official website":"Free"}</b></div></div>
    ${liveInfo(p)}${warn.map(w=>`<div class="tip warnbox">${w}</div>`).join("")}
    ${sec("Local tip", p.tip?`<p>${esc(p.tip)}</p>`:"")}
    ${sec("Dress and rules", DRESS[p.id]?`<p>${esc(DRESS[p.id])}</p>`:"")}
    ${sec("Photo spot", PHOTO[p.id]?`<p>📸 ${esc(PHOTO[p.id])}</p>`:"")}
    ${scamNote(p)}${sec("Accessibility", accessHTML(p))}${GO[p.id]?sec("How to get there", goBlock(p)):""}
    <section class="dsec"><h3>Reviews</h3><button class="linkbtn" data-reviews="${p.id}">Read reviews or write your own</button></section>
    <div class="row">${best?`<button class="btn gold" data-compare="${p.id}">Compare prices from ${money(best.t,c.cur)}</button>`:""}<button class="btn alt" data-listen="${p.id}">🎧 Listen</button><button class="btn alt" data-fav="${p.id}" data-keep="1">${state.favs[p.id]?"♥ Saved":"♡ Save"}</button><button class="btn alt" data-stamp="${p.id}" data-keep="1">${state.stamps[p.id]?"Visited ✓":"Mark visited"}</button><button class="btn alt" id="dlgCancel">Close</button><button hidden id="dlgOk"></button></div>`, ()=>{});
}
function settingsDialog(){
  openDialog(`<h2>Settings</h2>
    <label>Show prices in<select id="setCur">${["local",...curCodes()].map(v=>`<option value="${v}" ${v===state.display?"selected":""}>${v==="local"?T("local"):v}</option>`).join("")}</select></label>
    <label>Text size<select id="setTs">${[["1","Normal"],["1.12","Large"],["1.25","Extra large"]].map(([v,l])=>`<option value="${v}" ${String(state.textSize||1)===v?"selected":""}>${l}</option>`).join("")}</select></label>
    <label class="chk"><input type="checkbox" id="setRemT" ${state.remTickets!==false?"checked":""}> Ticket reminders, 1 hour and 15 minutes before</label>
    <label class="chk"><input type="checkbox" id="setRemP" ${state.remPrayer?"checked":""}> Prayer reminders, 10 minutes before</label>
    <button type="button" class="btn alt" id="setNotif" style="margin-top:8px">🔔 Allow phone notifications</button>
    <label class="chk"><input type="checkbox" id="setSnd" ${state.sound!==false?"checked":""}> Sound effects</label>
    <label>Language<select id="setLang"><option value="en" ${state.lang==="en"?"selected":""}>English</option><option value="ar" ${state.lang==="ar"?"selected":""}>العربية</option></select></label>
    <div class="row"><button class="btn alt" id="dlgCancel">Cancel</button><button class="btn" id="dlgOk">Save</button></div>`,
    () => { state.display = $("#setCur").value; state.lang = $("#setLang").value; state.sound = $("#setSnd").checked; state.remTickets = $("#setRemT").checked; state.remPrayer = $("#setRemP").checked; state.textSize = +$("#setTs").value || 1; save(); render(); });
}
function essentialsCard(){
  const co = countryOf(state.city); if (!co) return "";
  const rows = [["🏛️","Capital",co.capital],["🗣️","Language",co.language],["💱","Currency",co.currency],["🔌","Plugs",co.plug],["🚗","Driving",co.drive?`On the ${String(co.drive).toLowerCase()}`:""],["🛂","Visa",co.visa],["☀️","Best time to visit",co.best]].filter(x=>x[2]);
  return `<section class="card wide"><h3>${co.flag} ${esc(co.name)} essentials</h3><div class="egrid">${rows.map(([i,k,v])=>`<div class="krow"><span aria-hidden="true">${i}</span><div><b>${k}</b><div class="small">${esc(v)}</div></div></div>`).join("")}</div></section>`;
}
