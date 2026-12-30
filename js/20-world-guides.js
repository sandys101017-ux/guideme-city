/* GuideMe City · Every country, instantly
   - data/countries.json (built into the site): facts and main cities for all 250 countries and territories
   - data/wiki/<ISO>.json (saved onto the site at each Netlify deploy) or /api/wiki (live, cached 30 days):
     Wikipedia descriptions, photos and the most-visited landmarks of each city
   - If the AI is switched on, it then adds prices, restaurants, phrases and tips in the background. */

let WORLD = null, WORLD_P = null;
const WIKI = {}, WIKI_P = {};

function loadWorld(){
  if (WORLD) return Promise.resolve(WORLD);
  if (!WORLD_P) WORLD_P = fetch("data/countries.json").then(r=>r.ok?r.json():[]).then(list=>{
    WORLD = list;
    // add every country to the search suggestions
    const have = new Set(COUNTRY_LIST.map(x=>x.iso));
    list.forEach(c=>{ if (!have.has(c.iso)) COUNTRY_LIST.push({iso:c.iso, name:c.n}); });
    return WORLD;
  }).catch(()=>{ WORLD_P = null; return []; });
  return WORLD_P;
}
const worldByIso = iso => (WORLD||[]).find(c=>c.iso===String(iso||"").toUpperCase()) || null;
const fold = s => String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g," ").trim();

// Find a country (and city) for whatever the traveller typed
function findWorld(q){
  const w = fold(q); if (!w || !WORLD) return null;
  for (const c of WORLD){
    const names = [c.n, c.o, ...(c.alt||[])].map(fold);
    if (names.includes(w) || (w.length===3 && fold(c.iso3)===w)) return {c, city:null};
  }
  for (const c of WORLD){ const ct = c.cities.find(x=>fold(x.n)===w || fold(x.n).replace(/ city$/,"")===w); if (ct) return {c, city:ct.n}; }
  // "Mumbai, India" / "Paris France"
  for (const c of WORLD){ const cn = fold(c.n); if (w.endsWith(" "+cn)){ const rest = w.slice(0,-cn.length).trim(); const ct = c.cities.find(x=>fold(x.n)===rest); return {c, city:ct?ct.n:null}; } }
  for (const c of WORLD){ if (fold(c.n).startsWith(w) && w.length>=4) return {c, city:null}; }
  return null;
}

// Wikipedia pack: saved copy on this device → copy saved on the website → live through the site's server
function wikiPack(iso){
  iso = String(iso||"").toUpperCase();
  if (WIKI[iso]) return Promise.resolve(WIKI[iso]);
  if (WIKI_P[iso]) return WIKI_P[iso];
  try { const s = localStorage.getItem("guideme-wiki-"+iso); const o = s && JSON.parse(s); if (o && "hero" in o){ WIKI[iso] = o; return Promise.resolve(o); } } catch(e){}   // older saved copies (without photos) are fetched again
  const keep = p => { if (p && p.country){ WIKI[iso] = p; try { localStorage.setItem("guideme-wiki-"+iso, JSON.stringify(p)); } catch(e){} } return WIKI[iso] || null; };
  WIKI_P[iso] = fetch(`data/wiki/${iso}.json`).then(r=>r.ok?r.json():null).catch(()=>null)
    .then(p=>p || (apiBase() ? fetch(`${apiBase()}/api/wiki?iso=${iso}`).then(r=>r.ok?r.json():null).catch(()=>null) : null))
    .then(keep).finally(()=>{ delete WIKI_P[iso]; });
  return WIKI_P[iso];
}
async function wikiNear(lat, lng){
  if (!apiBase()) return [];
  try { const r = await fetch(`${apiBase()}/api/wiki?lat=${lat}&lng=${lng}`); return r.ok ? ((await r.json()).places||[]) : []; } catch(e){ return []; }
}

const clipWords = (s, n) => { const w = String(s||"").split(/\s+/).filter(Boolean); return w.length>n ? w.slice(0,n).join(" ")+"…" : w.join(" "); };
const firstSentence = s => { const m = String(s||"").match(/^.*?[.!?](\s|$)/); return (m?m[0]:String(s||"")).trim(); };
const cap1 = s => s ? s[0].toUpperCase()+s.slice(1) : s;
const usdTo = (usd, cur) => FX[cur] ? usd / FX[cur] : null;   // FX = US dollars per 1 unit
const roundNice = v => { if (!v) return v; const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v))-1)); return Math.round(v/p)*p; };

// Rough monthly highs from the yearly average and latitude (shown as an estimate)
function climateOf(temp, lat){
  const avg = (temp==null ? 22 : +temp) + 5, amp = Math.min(13, Math.abs(lat)*0.28), s = lat>=0 ? 1 : -1;
  return Array.from({length:12}, (_,m)=>Math.round(avg + s*amp*-Math.cos(2*Math.PI*(m-0.5)/12)));
}

function wikiPlace(p){
  return {name:p.name, icon:p.icon||"📍", type:p.type||"Landmark", desc:clipWords(cap1(p.desc)||firstSentence(p.extract), 14), hours:"Check locally", closedDays:[],
    dur:p.type==="Museum"?2:p.type==="Park"?1.5:1, adult:-1, child:-1, lat:p.lat, lng:p.lng, peak:[11,16], best:p.type==="Park"?"Morning or late afternoon":"Morning",
    tip:clipWords(firstSentence(p.extract), 26), outdoor:p.type==="Park", img:p.img||p.hero||"", url:p.url||"", extract:p.extract||"", go:{taxi:`Ask for ${p.name}`}};
}

/* ---------- every city and town (1,000+ people) ---------- */
const CCITY = {}, CIDX = {};
const foldIdx = s => String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
function countryCities(iso){
  iso = String(iso||"").toUpperCase();
  return CCITY[iso] || (CCITY[iso] = fetch(`data/cities/${iso}.json`).then(r=>r.ok?r.json():{tz:[],cities:[]}).catch(()=>{ delete CCITY[iso]; return {tz:[],cities:[]}; }));
}
function cityIndex(w){
  const k = foldIdx(w).slice(0,2).replace(/ /g,"_"); if (k.length<2) return Promise.resolve([]);
  return CIDX[k] || (CIDX[k] = fetch(`data/cityidx/${k}.json`).then(r=>r.ok?r.json():[]).catch(()=>{ delete CIDX[k]; return []; }));
}
async function searchCities(q, n){ const w = foldIdx(q); if (w.length<2) return []; return (await cityIndex(w)).filter(r=>foldIdx(r[0]).startsWith(w)).slice(0, (n||8)*3); }
const rowToCity = (row, tzs) => ({n:row[0], ll:[row[1],row[2]], pop:row[3], tz:(tzs||[])[row[4]] || (tzs||[])[0] || ""});
// Finds countries, big cities and any town: "Udaipur", "Udaipur, India", "Springfield United States"
async function findWorldDeep(q){
  await loadWorld();
  const raw = String(q||"").trim(), w = foldIdx(raw);
  let c = null, name = w;
  const parts = raw.split(",");
  if (parts.length>1){ const cq = fold(parts.slice(1).join(",")); c = WORLD.find(x=>[x.n,x.o,...(x.alt||[])].map(fold).includes(cq)) || null; if (c) name = foldIdx(parts[0]); }
  if (!c){ for (const x of WORLD){ const cn = foldIdx(x.n); if (w.endsWith(" "+cn) && w.length>cn.length+1){ c = x; name = w.slice(0, -cn.length).trim(); break; } } }
  if (c){
    const cc = await countryCities(c.iso), row = cc.cities.find(r=>foldIdx(r[0])===name) || cc.cities.find(r=>foldIdx(r[0]).startsWith(name+" "));
    return row ? {c, city:row[0], row:rowToCity(row, cc.tz)} : {c, city:null, missed:name};   // country known, town not found
  }
  const quick = findWorld(raw); if (quick) return quick;
  const r = (await cityIndex(w)).find(x=>foldIdx(x[0])===w);
  if (r){ const cc = await countryCities(r[1]), row = cc.cities.find(x=>x[0]===r[0]); const cw = worldByIso(r[1]); if (cw) return {c:cw, city:r[0], row:row?rowToCity(row, cc.tz):null}; }
  return null;
}

// One city of a guide, from {n, ll:[lat,lng], tz, cap, pop}
function cityObj(c, ct, pack){
  const cur = (c.cur[0]||{}).c || "USD", budgetLocal = usdTo(60, cur), audioLocal = usdTo(10, cur);
  const w = (pack && pack.cities && pack.cities[ct.n]) || {}, s = w.summary;
  const sizeTxt = ct.pop ? (ct.pop>=1e6 ? `City of ${fmtBig(ct.pop)} people` : ct.pop>=1e5 ? `City in ${c.n}` : `Town in ${c.n}`) : `${c.sub||c.reg}`;
  return {name:ct.n, blurb:clipWords(s && s.desc ? cap1(s.desc) : (ct.cap ? `Capital of ${c.n}` : sizeTxt), 12), tz:ct.tz||c.tz[0]||"UTC", lat:ct.ll[0], lng:ct.ll[1],
    budget:budgetLocal?roundNice(budgetLocal):200, audio:audioLocal?roundNice(audioLocal):10,
    facts:{"Capital":c.cap||"—", "Language":(c.lang[0]||"—"), "Drives on":c.drive, ...(ct.pop?{"People":"≈ "+fmtBig(ct.pop)}:{})}, card:"Ask at the station about travel cards and day passes.", taxi:"Local taxis and ride apps",
    climate:climateOf(c.temp, ct.ll[0]), airport:[], places:(w.places||[]).filter(p=>p.lat!=null).slice(0,8).map(wikiPlace), food:[]};
}

// Build a guide in the same shape the AI makes, from built-in data + Wikipedia
function worldGuide(c, wantCity, pack, wantRow){
  const cur = (c.cur[0]||{}).c || "USD", budgetLocal = usdTo(60, cur), audioLocal = usdTo(10, cur);
  const builtIn = new Set(Object.values(DATA).filter(d=>!d.gen).map(d=>fold(d.name)));
  let list = c.cities.filter(x=>!builtIn.has(fold(x.n))).slice(0,4);
  if (wantRow && !list.some(x=>fold(x.n)===fold(wantRow.n)) && !builtIn.has(fold(wantRow.n))) list.push(wantRow);   // a smaller city joins the guide
  const em = c.em ? [["Police",c.em.police],["Ambulance",c.em.ambulance],["Fire",c.em.fire]].filter(x=>x[1]) : [["Emergency (mobile)","112"]];
  const cities = list.map(ct=>cityObj(c, ct, pack));
  return {country:c.n, iso2:c.iso, capital:c.cap, language:c.lang.slice(0,3).join(", "), currency:cur, currencyName:(c.cur[0]||{}).n||"", plug:"", drive:c.drive,
    visa:"Check your government’s travel advice and the official embassy website before you book.", best:"", blurb:clipWords(`${c.sub||c.reg} · ${c.cap?"capital "+c.cap:""}`, 7),
    emergency:em, tipping:[], phrases:{lang:"en", list:[]}, sim:"An eSIM connects you the moment you land.", ticketSites:[], events:[], more:[], cities, world:true};
}

const keyOfCity = (country, name) => { const co = COUNTRIES[country]; return co ? co.cities.find(k=>DATA[k] && fold(DATA[k].name)===fold(name)) : null; };

// Fill in landmarks for cities that the saved pack didn't cover (live, through the site's server)
async function topUpPlaces(c, g){
  let changed = false;
  for (const ct of g.cities){ if (ct.places.length) continue; const ps = await wikiNear(ct.lat, ct.lng); if (ps.length){ ct.places = ps.slice(0,8).map(wikiPlace); changed = true; } }
  return changed;
}

function refreshIfShowing(country){
  const co = countryOf(state.city); if (state.screen==="city" && co && co.name===country) render();
}

async function aiAvailable(){ return !!(await getSample()); }

// Optional: let the AI add prices, food, phrases and tips on top of the Wikipedia guide
async function aiEnrich(c, cityName){
  const sample = await getSample(); if (!sample) return;
  try {
    const res = await sample(genPrompt(`${cityName}, ${c.n}`), {modelTier:"quick"}); const a = parseGuide(res.text);
    if (!a || a.error || !Array.isArray(a.cities) || !a.cities.length) return;
    const g = state.gen[c.n]; if (!g) return;
    ["plug","visa","best","blurb","tipping","phrases","sim","ticketSites","events","more"].forEach(f=>{ if (a[f] && (!Array.isArray(a[f]) || a[f].length)) g[f] = a[f]; });
    if (a.usdPerUnit && !FX[g.currency]) g.usdPerUnit = a.usdPerUnit;
    a.cities.forEach(ac=>{
      const t = g.cities.find(x=>fold(x.name)===fold(ac.name) || fold(x.name).includes(fold(ac.name)) || fold(ac.name).includes(fold(x.name)));
      if (!t) return;
      ["budget","audio","facts","card","taxi","climate","airport","food"].forEach(f=>{ if (ac[f] !== undefined) t[f] = ac[f]; });
      const seen = new Set((ac.places||[]).map(p=>fold(p.name)));
      // AI places keep their prices; Wikipedia photos are matched onto them by name
      const wp = t.places || [];
      const ai = (ac.places||[]).map(p=>{ const m = wp.find(x=>fold(x.name)===fold(p.name) || fold(x.name).includes(fold(p.name))); return m ? {...p, img:m.img, url:m.url, extract:m.extract} : p; });
      t.places = [...ai, ...wp.filter(x=>!seen.has(fold(x.name)) && !ai.some(y=>y.url && y.url===x.url))].slice(0,8);
      t.ai = true;
    });
    g.more = []; state.gen[c.n] = g; integrate(g); applyCustom(); save(); refreshIfShowing(c.n);
    toast(`Added prices, food and local tips to ${cityName}`);
  } catch(e){}
}

// New search flow: every country opens straight away
const generateWithAI = generate;
generate = async function(q){
  q = String(q||"").trim(); if (!q) return;
  await loadWorld();
  const hit = await findWorldDeep(q);
  if (!hit){
    // a likely typo: offer the closest countries and towns before anything else
    const sugs = await didYouMean(q);
    if (sugs.length){ state.genStatus = {q, status:"error", msg:`We couldn’t find “${q}”. Did you mean one of these?`, sugs}; renderHome(); return; }
    // not in the world list at all: the AI can still try (e.g. a tiny village)
    if (await getSample()) return generateWithAI(q);
    state.genStatus = {q, status:"error", msg:`We couldn’t find “${q}”. Try a country name, or a big city such as Mumbai, Lyon or Nairobi.`}; renderHome(); return;
  }
  const c = hit.c;
  if (hit.missed){ const sugs = (await didYouMean(hit.missed, c.iso)); if (sugs.length){ state.genStatus = {q, status:"error", msg:`We couldn’t find “${q}”. Did you mean one of these?`, sugs}; renderHome(); return; } }
  if (!hit.row && hit.city){ const top = c.cities.find(x=>x.n===hit.city); if (top) hit.row = top; }
  // A city that already has its own built-in guide (Dubai, Paris…) opens that guide
  if (hit.city){ const bi = Object.keys(DATA).find(k=>!DATA[k].gen && fold(DATA[k].name)===fold(hit.city) && (countryOf(k)||{}).iso===c.iso); if (bi){ openCity(bi); return; } }
  // If this country was already built, open the city, adding it to the guide if it's new
  const already = state.gen[c.n];
  if (already && already.world){
    let k = hit.city ? keyOfCity(c.n, hit.city) : (COUNTRIES[c.n]||{}).cities && COUNTRIES[c.n].cities.find(x=>DATA[x] && DATA[x].gen);
    if (!k && hit.row){
      const ct = cityObj(c, hit.row, WIKI[c.iso]); already.cities.push(ct);
      integrate(already); applyCustom(); save(); k = keyOfCity(c.n, hit.row.n);
      if (k){ openCity(k); toast(`${hit.row.n} added to your ${c.n} guide`);
        if (!ct.places.length) wikiNear(ct.lat, ct.lng).then(ps=>{ if (ps.length){ ct.places = ps.slice(0,8).map(wikiPlace); integrate(already); applyCustom(); save(); refreshIfShowing(c.n); } });
        return; }
    }
    if (k){ openCity(k); return; }
  }
  state.genStatus = {q, status:"loading", chars:0}; renderHome(); globeTo(c.iso);
  const pack = await Promise.race([wikiPack(c.iso), new Promise(r=>setTimeout(()=>r(null), 6000))]);
  const g = worldGuide(c, hit.city, pack, hit.row);
  if (!g.cities.length){ state.genStatus = null; const co = COUNTRIES[c.n]; if (co) openCity(co.cities[0]); return; }
  state.gen[c.n] = g; integrate(g); applyCustom(); state.genStatus = null; save();
  const k = keyOfCity(c.n, hit.city || g.cities[0].name) || COUNTRIES[c.n].cities.find(x=>DATA[x] && DATA[x].gen);
  openCity(k);
  toast(`Your guide to ${c.n} is ready`);
  // background: landmarks for cities not in the pack, then the AI extras
  (async()=>{
    if (!pack){ const p2 = await wikiPack(c.iso); if (p2){ const g2 = worldGuide(c, hit.city, p2, hit.row); g2.cities.forEach((ct,i)=>{ if (g.cities[i] && !g.cities[i].places.length) g.cities[i].places = ct.places; if (g.cities[i]) g.cities[i].blurb = ct.blurb; }); } }
    if (await topUpPlaces(c, g) || !pack){ state.gen[c.n] = g; integrate(g); applyCustom(); save(); refreshIfShowing(c.n); }
    aiEnrich(c, hit.city || g.cities[0].name);
  })();
};

// "About this country" card at the top of the city overview
const fmtBig = n => n==null ? "—" : n>=1e9 ? (n/1e9).toFixed(2).replace(/\.?0+$/,"")+" billion" : n>=1e6 ? (n/1e6).toFixed(1).replace(/\.0$/,"")+" million" : Number(n).toLocaleString("en");
function aboutCard(){
  const co = countryOf(state.city) || {}, c = worldByIso(co.iso); if (!c) return "";
  const pack = WIKI[c.iso];
  if (!pack) wikiPack(c.iso).then(p=>{ if (p) refreshIfShowing(co.name); });
  const s = pack && pack.country, cityName = (city()||{}).name, cs = pack && pack.cities && pack.cities[cityName] && pack.cities[cityName].summary;
  const fact = (k,v) => v ? `<div><span>${k}</span><b>${esc(String(v))}</b></div>` : "";
  const em = c.em ? [c.em.police&&`Police ${c.em.police}`, c.em.ambulance&&`Ambulance ${c.em.ambulance}`, c.em.fire&&`Fire ${c.em.fire}`].filter(Boolean).join(" · ") : "";
  const nb = (c.borders||[]).map(worldByIso).filter(Boolean);
  return `<section class="about" aria-labelledby="aboutH">
    <div class="aboutgrid">
      ${pack && (pack.hero || (s && s.img)) ? `<figure class="aboutimg"><img src="${esc(pack.hero || s.img)}" alt="${esc(c.n)}" loading="lazy"><figcaption>Photo: Wikipedia</figcaption></figure>` : `<div class="aboutflag" aria-hidden="true">${flagOf(c.iso)}</div>`}
      <div>
        <h2 class="sec2" id="aboutH">About ${esc(c.n)}</h2>
        ${s ? `<p class="abouttxt">${esc(s.extract)}</p>` : `<p class="abouttxt">${esc(c.o)} is in ${esc(c.sub||c.reg)}${c.cap?`, with its capital in ${esc(c.cap)}`:""}. ${c.lang.length?`People speak ${esc(c.lang.slice(0,3).join(", "))}.`:""}</p>`}
        ${cs && cityName ? `<h3 class="abouth3">About ${esc(cityName)}</h3><p class="abouttxt">${esc(clipWords(cs.extract, 70))}</p>` : ""}
        ${s ? `<p class="small">From Wikipedia (CC BY-SA 4.0) · <a href="${esc(s.url)}" target="_blank" rel="noopener">Read more on Wikipedia</a></p>` : ""}
      </div>
    </div>
    <div class="aboutfacts">
      ${fact("Capital", c.cap)}${fact("Population", c.pop?"≈ "+fmtBig(c.pop):"")}${fact("Area", c.area?Number(c.area).toLocaleString("en")+" km²":"")}
      ${fact("Languages", c.lang.slice(0,4).join(", "))}${fact("Currency", c.cur.map(x=>`${x.n} (${x.c})`).join(", "))}${fact("Calling code", c.call)}
      ${fact("Drives on the", c.drive.toLowerCase())}${fact("Time zone", (c.tz||[]).length>3 ? `${c.tz.length} time zones` : (c.tz||[]).join(", "))}${fact("Region", c.sub||c.reg)}
      ${fact("Government", c.gov)}${fact("Independence", /^\d{4}$/.test(String(c.indep)) && +c.indep>=1700 ? c.indep : "")}${fact("National dish", c.dish)}${fact("Emergency", em)}${fact("Internet domain", c.tld)}
    </div>
    <div class="aboutrow"><span class="small">Cities</span>${c.cities.slice(0,5).map(x=>`<button class="toggle" data-dest="${esc(x.n)}, ${esc(c.n)}">${esc(x.n)}</button>`).join("")}<button class="toggle allc" data-allcities="${c.iso}">All cities and towns →</button></div>
    ${nb.length ? `<div class="aboutrow"><span class="small">Neighbours</span>${nb.map(x=>`<button class="toggle" data-dest="${esc(x.n)}">${flagOf(x.iso)} ${esc(x.n)}</button>`).join("")}</div>` : ""}
  </section>`;
}
const viewOverviewBase = viewOverview;
viewOverview = function(){ let a = ""; try { a = aboutCard(); } catch(e){} return a + viewOverviewBase(); };

// Wikipedia details inside a place's info window
if (typeof detailDialog === "function"){
  const detailBase = detailDialog;
  detailDialog = function(p, ...rest){
    const r = detailBase(p, ...rest);
    try {
      const box = document.getElementById("dlg");
      if (p && p.about && box && !box.querySelector(".wikiabout")){
        const d = document.createElement("section"); d.className = "dsec wikiabout";
        d.innerHTML = `<h3>About</h3><p>${esc(p.about)}</p><p class="small">From Wikipedia (CC BY-SA 4.0)${p.wiki?` · <a href="${esc(p.wiki)}" target="_blank" rel="noopener">Read more</a>`:""}</p>`;
        const first = box.querySelector(".dsec"); if (first) first.before(d); else (box.querySelector(".row")||box).before(d);
      }
    } catch(e){}
    return r;
  };
}

loadWorld();


/* ---------- browse every city and town of a country ---------- */
async function allCitiesDialog(iso){
  const c = worldByIso(iso); if (!c) return;
  const d = gmDialog(), cc = await countryCities(iso), rows = cc.cities;
  d.innerHTML = `<div class="dlg allcdlg"><div class="ach"><span class="aflag" aria-hidden="true">${flagOf(iso)}</span><div><h3>Cities and towns in ${esc(c.n)}</h3><span class="small">${rows.length.toLocaleString("en")} places with 1,000+ people · biggest first</span></div></div>
    <input type="search" id="acQ" placeholder="Search ${esc(c.n)}…" aria-label="Search cities in ${esc(c.n)}" autocomplete="off">
    <div class="aclist" id="acList" role="list"></div><p class="small" id="acMore"></p>
    <div class="row"><button class="btn" id="acClose">Close</button></div></div>`;
  const list = d.querySelector("#acList"), more = d.querySelector("#acMore"), inp = d.querySelector("#acQ");
  const draw = () => {
    const w = foldIdx(inp.value), hits = w ? rows.filter(r=>foldIdx(r[0]).includes(w)) : rows, show = hits.slice(0, 300);
    list.innerHTML = show.map(r=>`<button role="listitem" data-dest="${esc(r[0])}, ${esc(c.n)}"><b>${esc(r[0])}</b><span class="small">${r[3]>=1e6?fmtBig(r[3]):Number(r[3]).toLocaleString("en")} people</span></button>`).join("") || `<p class="small">No place called “${esc(inp.value)}” in ${esc(c.n)}.</p>`;
    more.textContent = hits.length>300 ? `Showing the biggest 300 of ${hits.length.toLocaleString("en")}. Type to find the rest.` : "";
  };
  inp.oninput = draw; draw();
  d.querySelector("#acClose").onclick = () => d.close();
  if (!d.open) d.showModal(); setTimeout(()=>inp.focus(), 50);
}
document.addEventListener("click", e => { const b = e.target.closest("[data-allcities]"); if (b) allCitiesDialog(b.dataset.allcities); });

/* ---------- home search: suggest any city or town ---------- */
let SUG_T = 0;
document.addEventListener("input", e => {
  if (e.target.id !== "destQ") return;
  const inp = e.target, q = inp.value.trim(); clearTimeout(SUG_T); if (foldIdx(q).length < 2) return;
  SUG_T = setTimeout(async () => {
    await loadWorld(); const hits = await searchCities(q, 8), box = document.getElementById("suggest");
    if (!box || inp.value.trim() !== q || !hits.length) return;
    const have = new Set([...box.querySelectorAll("[data-dest]")].map(b=>foldIdx(b.dataset.dest.split(",")[0])));
    const placeholder = box.querySelector('[data-dest] .small') && box.children.length===1 && /Build a guide/.test(box.textContent);
    if (placeholder) box.innerHTML = "";
    const room = 8 - box.children.length;
    const uniq = hits.filter(r=>{ const k = foldIdx(r[0])+"|"+r[1]; if (have.has(foldIdx(r[0])) || have.has(k)) return false; have.add(k); return true; });   // one row per name and country
    uniq.slice(0, Math.max(3, room)).forEach(r=>{
      const c = worldByIso(r[1]); if (!c) return;
      const b = document.createElement("button"); b.setAttribute("role","option"); b.dataset.dest = `${r[0]}, ${c.n}`;
      b.innerHTML = `<span aria-hidden="true">${flagOf(r[1])}</span><b>${esc(r[0])}</b><span class="small">${esc(c.n)}${r[2]>=1e5?` · ${fmtBig(r[2])}`:""}</span>`;
      box.appendChild(b);
    });
    box.hidden = false;
  }, 140);
});


/* ---------- "Did you mean…?" for typos ---------- */
// letters added, missing, changed or swapped ("Indai" → "India" is one swap)
function editDist(a, b){
  if (Math.abs(a.length-b.length) > 3) return 9;
  const D = Array.from({length:a.length+1}, (_,i)=>[i, ...Array(b.length).fill(0)]); for (let j=0; j<=b.length; j++) D[0][j] = j;
  for (let i=1; i<=a.length; i++) for (let j=1; j<=b.length; j++){
    D[i][j] = Math.min(D[i-1][j]+1, D[i][j-1]+1, D[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    if (i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1]) D[i][j] = Math.min(D[i][j], D[i-2][j-2]+1);
  }
  return D[a.length][b.length];
}
async function didYouMean(q, onlyIso){
  await loadWorld(); const w = foldIdx(String(q).split(",")[0]); if (w.length < 3) return [];
  const lim = w.length <= 4 ? 1 : 2, out = [];
  if (!onlyIso) WORLD.forEach(c=>{ const d = Math.min(...[c.n, ...(c.alt||[])].map(n=>editDist(w, foldIdx(n)))); if (d <= lim) out.push({label:c.n, sub:"Country", v:c.n, f:flagOf(c.iso), d, pop:c.pop||0}); });
  // towns: look in the index for the same first letter pair, and the pair with the 2nd letter swapped out
  const pools = new Set([w.slice(0,2), w[0]+w[2], w[1]+w[0]]);
  for (const k of pools){ (await cityIndex(k)).forEach(r=>{ if (onlyIso && r[1]!==onlyIso) return; const d = editDist(w, foldIdx(r[0])); if (d <= lim){ const c = worldByIso(r[1]); if (c) out.push({label:r[0], sub:c.n, v:`${r[0]}, ${c.n}`, f:flagOf(r[1]), d, pop:r[2]}); } }); }
  const seen = new Set();
  // closest first; a country beats a town at the same distance, then bigger places first
  return out.sort((a,b)=>(a.d-(a.sub==="Country"?0.5:0))-(b.d-(b.sub==="Country"?0.5:0)) || b.pop-a.pop).filter(x=>!seen.has(x.v) && seen.add(x.v)).slice(0, 6);
}
function showSuggestions(){
  const st = state.genStatus, box = document.querySelector("#home .gencard.err");
  if (!st || !st.sugs || !st.sugs.length || !box || box.querySelector(".dym")) return;
  const d = document.createElement("div"); d.className = "dym";
  d.innerHTML = st.sugs.map(x=>`<button class="toggle" data-dest="${esc(x.v)}">${x.f} ${esc(x.label)}<span class="small"> · ${esc(x.sub)}</span></button>`).join("");
  (box.querySelector("div") || box).appendChild(d);
}
const renderHomeDym = renderHome;
renderHome = function(){ const r = renderHomeDym.apply(this, arguments); try { showSuggestions(); } catch(e){} return r; };
