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

// Build a guide in the same shape the AI makes, from built-in data + Wikipedia
function worldGuide(c, wantCity, pack){
  const cur = (c.cur[0]||{}).c || "USD", budgetLocal = usdTo(60, cur), audioLocal = usdTo(10, cur);
  const builtIn = new Set(Object.values(DATA).filter(d=>!d.gen).map(d=>fold(d.name)));
  let list = c.cities.filter(x=>!builtIn.has(fold(x.n)));
  if (wantCity){ const i = list.findIndex(x=>x.n===wantCity); if (i>3){ const [x] = list.splice(i,1); list.splice(3,0,x); } }
  list = list.slice(0,4);
  const em = c.em ? [["Police",c.em.police],["Ambulance",c.em.ambulance],["Fire",c.em.fire]].filter(x=>x[1]) : [["Emergency (mobile)","112"]];
  const pc = (pack && pack.cities) || {};
  const cities = list.map(ct=>{
    const w = pc[ct.n] || {}, s = w.summary;
    return {name:ct.n, blurb:clipWords(s && s.desc ? cap1(s.desc) : (ct.cap ? `Capital of ${c.n}` : `${c.sub||c.reg}`), 12), tz:ct.tz||c.tz[0]||"UTC", lat:ct.ll[0], lng:ct.ll[1],
      budget:budgetLocal?roundNice(budgetLocal):200, audio:audioLocal?roundNice(audioLocal):10,
      facts:{"Capital":c.cap||"—", "Language":(c.lang[0]||"—"), "Drives on":c.drive}, card:"Ask at the station about travel cards and day passes.", taxi:"Local taxis and ride apps",
      climate:climateOf(c.temp, ct.ll[0]), airport:[], places:(w.places||[]).filter(p=>p.lat!=null).slice(0,8).map(wikiPlace), food:[]};
  });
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
  const hit = findWorld(q);
  if (!hit){   // not in the world list: the AI can still try (e.g. a small town)
    if (await getSample()) return generateWithAI(q);
    state.genStatus = {q, status:"error", msg:`We couldn’t find “${q}”. Try a country name, or a big city such as Mumbai, Lyon or Nairobi.`}; renderHome(); return;
  }
  const c = hit.c;
  // If this country was already built, just open the right city
  const already = state.gen[c.n];
  if (already && already.world){
    const k = hit.city ? keyOfCity(c.n, hit.city) : (COUNTRIES[c.n]||{}).cities && COUNTRIES[c.n].cities.find(x=>DATA[x] && DATA[x].gen);
    if (k){ openCity(k); return; }
  }
  state.genStatus = {q, status:"loading", chars:0}; renderHome(); globeTo(c.iso);
  const pack = await Promise.race([wikiPack(c.iso), new Promise(r=>setTimeout(()=>r(null), 6000))]);
  const g = worldGuide(c, hit.city, pack);
  if (!g.cities.length){ state.genStatus = null; const co = COUNTRIES[c.n]; if (co) openCity(co.cities[0]); return; }
  state.gen[c.n] = g; integrate(g); applyCustom(); state.genStatus = null; save();
  const k = keyOfCity(c.n, hit.city || g.cities[0].name) || COUNTRIES[c.n].cities.find(x=>DATA[x] && DATA[x].gen);
  openCity(k);
  toast(`Your guide to ${c.n} is ready`);
  // background: landmarks for cities not in the pack, then the AI extras
  (async()=>{
    if (!pack){ const p2 = await wikiPack(c.iso); if (p2){ const g2 = worldGuide(c, hit.city, p2); g2.cities.forEach((ct,i)=>{ if (g.cities[i] && !g.cities[i].places.length) g.cities[i].places = ct.places; if (g.cities[i]) g.cities[i].blurb = ct.blurb; }); } }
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
    ${c.cities.length>1 ? `<div class="aboutrow"><span class="small">Cities</span>${c.cities.slice(0,5).map(x=>`<button class="toggle" data-dest="${esc(x.n)}">${esc(x.n)}</button>`).join("")}</div>` : ""}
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
