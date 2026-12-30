/* GuideMe City · City overview, accessibility, rides, day trips, hotels, visa, halal, offline, AI chat, notifications */
/* ---------- cinematic backgrounds ---------- */
const SCENE_CACHE = {};
const sceneCached = sc => SCENE_CACHE[sc.uid] || (SCENE_CACHE[sc.uid] = sceneSVG(sc));
let HS_T = null, HS_I = 0;
function startHomeScenes(){ clearInterval(HS_T); if (reduceMotion()) return;
  HS_T = setInterval(()=>{ if (state.screen!=="home"){ clearInterval(HS_T); return; } const sc = document.querySelectorAll("#home .hbg .scene"); if (!sc.length) return; HS_I = (HS_I+1)%sc.length; sc.forEach((s,j)=>s.classList.toggle("on", j===HS_I)); const cap = $("#hbgCap"); if (cap) cap.textContent = SCENES[HS_I].cap; const cr = $("#cityRoll"); if (cr){ cr.textContent = `in ${CITY_WORD[SCENES[HS_I].k] || "the city"}.`; cr.classList.remove("flip"); void cr.offsetWidth; cr.classList.add("flip"); } }, 7000); }
const homeBg = () => `<div class="hbg" aria-hidden="true">${SCENES.map((sc,i)=>`<div class="scene photo ${i===HS_I?"on":""}">${PHOTOS[sc.k]?`<img src="${PHOTOS[sc.k]}" alt="">`:sceneCached({...sc, uid:"h"+i})}</div>`).join("")}<div class="hfade"></div></div><div class="hbgcap" id="hbgCap" aria-hidden="true">${SCENES[HS_I].cap}</div>`;
function cineHero(){
  const k = state.city, c = city(), co = countryOf(k)||{}, tm = cityHour(k), ph = phaseOf(tm.h), w = weatherOf(k);
  const land = k==="dubai" ? "dunes" : (k==="paris"||k==="istanbul") ? "water" : co.iso==="JP" ? "fuji" : "";
  const top = c.places.map(p=>+revSummary(p).r).sort((a,b)=>b-a)[0];
  const chips = co.cities && co.cities.length>1 ? `<div class="citychips" role="group" aria-label="Cities in ${esc(co.name)}">${co.cities.map(x=>`<button class="toggle" data-city="${x}" aria-pressed="${x===k}">${esc(DATA[x].name)}</button>`).join("")}</div>` : "";
  return `<div class="cine"><div class="cinebg" aria-hidden="true">${photoFor(k)?`<img src="${photoFor(k)}" alt="">`:sceneCached({k, ph, iso:co.iso, land, uid:"c"+k+ph})}</div><div class="cinefade" aria-hidden="true"></div>
    <div class="cinetext"><div class="crumb">${co.flag||""} ${esc(co.name||"")}</div><h1>${esc(c.name)}</h1><p>${esc(c.blurb)}</p>
      <div class="cinechips"><span>${PHASE[ph].icon} ${tm.txt} ${T("localTime")}</span>${w?`<span>${w.icon} ${w.live?`${w.t}°C now · ${w.desc}`:`about ${w.t}°C`}</span>`:""}${top?`<span>⭐ ${top} ${T("topRated")}</span>`:""}<span>🆓 ${c.places.filter(p=>p.adult===0).length} ${T("freeThings")}</span>${c.gen?`<span>✨ AI guide</span>`:""}</div>
      ${chips}${moreChip()}${coverControls(k)}</div></div>`;
}

/* ---------- city overview: everything on one page ---------- */
const OV_CATS = [["all","✨","All"],["Landmark","🏛️","Landmarks"],["Museum","🖼️","Museums"],["free","🆓","Free"],["gem","💎","Hidden gems"],["night","🌙","Evening"],["kids","👨‍👩‍👧","Family"],["outdoor","🌳","Outdoors"],["access","♿","Accessible"]];
const ovMatch = (p, cat) => cat==="all" || p.type===cat || (cat==="free" && p.adult===0) || (cat==="gem" && p.gem) || (cat==="night" && (p.evening || /sunset|evening|night|dark/i.test(p.best))) || (cat==="kids" && p.child===0) || (cat==="outdoor" && OUTDOOR.includes(p.id)) || (cat==="access" && (ACCESS[p.id]||[])[0]==="yes");
function placeBadges(p, c){
  const rs = c.places.map(p2=>({id:p2.id, r:+revSummary(p2).r, n:revSummary(p2).n})).sort((a,b)=>b.r-a.r), me = revSummary(p), out = [];
  if (rs[0] && rs[0].id===p.id) out.push(`<span class="mbadge gold">🏆 Travellers’ favourite</span>`);
  else if (me.n >= 700) out.push(`<span class="mbadge">🔥 Popular</span>`);
  if (p.gem) out.push(`<span class="mbadge gem">💎 Hidden gem</span>`);
  return out.join("");
}
function miniPlace(p, c, k){
  const r = revSummary(p), best = p.adult>0 ? comparePrices(p)[0] : null, fav = !!state.favs[p.id];
  return `<article class="mini" style="--tc:${typeColor(p.type)}"><div class="mtop ${photoOf(p)?"photo":"art"}" ${photoOf(p)?`style="background-image:url('${photoOf(p,500)}')"`:""}>${photoOf(p)?"":placeArt(p)}<div class="mbadges">${state.featured&&state.featured[p.id]?'<span class="mbadge feat">⭐ Featured</span>':""}${placeBadges(p,c)}</div>
      <button class="heart ${fav?"on":""} mheart" data-fav="${p.id}" aria-pressed="${fav}" aria-label="${fav?"Remove from saved":"Save"}: ${esc(p.name)}">♥</button></div>
    <div class="mbody"><b>${esc(p.name)}</b><span class="small">${esc(p.type)} · <span class="stars">★</span> ${r.r} (${r.n.toLocaleString("en")})</span>
      <div class="mfoot"><span class="sprice">${best ? T("fromW")+" "+money(best.t,c.cur) : p.adult<0 ? "Check price" : T("freeW")}</span><button class="btn" data-${k?`favopen="${k}|${p.id}"`:`detail="${p.id}"`}>${T("view")}</button></div></div></article>`;
}
function viewOverview(){
  const k = state.city, c = city(), co = countryOf(k)||{}, cat = state.ovCat || "all", t = state.trips[k], L = localOf(k), plan = state.plans[k];
  const cats = OV_CATS.filter(([id])=>id==="all" || c.places.some(p=>ovMatch(p,id)));
  const list = c.places.filter(p=>ovMatch(p,cat)).sort((a,b)=>(state.featured[b.id]?1:0)-(state.featured[a.id]?1:0));
  const qa = [["plan","🗓️",T("q_plan"),"#F2A900"],["places","🎫",T("q_tickets"),"#EC4899"],["map","🗺️",T("q_map"),"#0EA5E9"],["food","🍽️",T("q_food"),"#C2410C"],["group","👥",T("q_group"),"#3B82F6"],["tools","🧰","All tools","#2EC4B6"]];
  const din = t ? t.start : addDays(today,14), dout = t ? (t.end||addDays(din,3)) : addDays(din,4), from = (state.profile && state.profile.home) || "";
  const mon = new Date().getMonth(), clim = CLIMATE[k] || [], cmax = Math.max(...clim, 1), cmin = Math.min(...clim, 0);
  const paid = c.places.filter(p=>p.adult>0), avgT = paid.length ? Math.round(paid.reduce((s,p)=>s+p.adult,0)/paid.length) : 0, meals = c.food.map(f=>f.avg).sort((a,b)=>a-b);
  const sec = (title, body, more) => `<section class="ovsec"><div class="ovhead"><h2 class="sec">${title}</h2>${more?`<button class="linkbtn" data-subtab="${more}">${T("seeAll")}</button>`:""}</div>${body}</section>`;
  let h = `<div class="qa" role="group" aria-label="Quick actions">${qa.map(([tab,ic,l,col])=>`<button data-qsgo="${tab}" style="--qc:${col}"><span class="qi" aria-hidden="true">${ic}</span>${l}</button>`).join("")}</div>`;
  h += rightNow();
  h += sec(T("topThings"), `<div class="catrow" role="group" aria-label="Filter">${cats.map(([id,ic,l])=>`<button class="cat" data-ovcat="${id}" aria-pressed="${id===cat}"><span aria-hidden="true">${ic}</span>${l}</button>`).join("")}</div>
    <div class="carousel">${list.map(p=>miniPlace(p,c)).join("") || `<p class="small">Nothing in this category yet.</p>`}</div>`, "places");
  h += sec(T("yourDay"), plan && plan.steps.length
    ? `<div class="daystrip">${plan.steps.map(s=>`<div class="dstep"><span class="small">${clock(9+s.start)}</span><b>${s.item.icon} ${esc(shortName(s.item.name))}</b></div>`).join("<span class=\"darrow\" aria-hidden=\"true\">→</span>")}</div><div class="links"><button class="btn alt" data-subtab="plan">Open full plan</button><button class="btn alt" id="ovPlan">Plan again</button></div>`
    : `<div class="ctaplan"><div><b>✨ One tap, whole day sorted</b><div class="small">We pick nearby places, fit in lunch and stay within your budget.</div></div><button class="btn gold" id="ovPlan">${T("planDay")}</button></div>`, "plan");
  h += `<details class="gtk ovsec"><summary>✈️ Flights and stays</summary><div class="card bookbar"><h3>${T("flights")}</h3><div class="bookgrid">
      <label class="field">From<input id="bkFrom" value="${esc(from)}" placeholder="Your city or airport"></label><label class="field">Check in<input type="date" id="bkIn" value="${din}"></label>
      <label class="field">Check out<input type="date" id="bkOut" value="${dout}"></label><label class="field">Guests<input type="number" id="bkG" min="1" max="16" value="2"></label></div>
      <div class="links"><a class="btn gold" id="bkFl" target="_blank" rel="noopener" href="#">✈️ Search flights</a><a class="btn" id="bkBo" target="_blank" rel="noopener" href="#">🏨 Booking.com</a><a class="btn alt" id="bkAb" target="_blank" rel="noopener" href="#">🏠 Airbnb</a></div>
      <button class="btn alt" data-hotel="-1" style="margin-top:10px">🏨 Compare all hotel sites</button><p class="small" style="margin-bottom:0">Opens Google Flights, Booking.com or Airbnb with your dates already filled in.</p></div></details>`;
  h += sec(T("whereEat"), `<div class="carousel">${c.food.map(f=>`<article class="mini" style="--tc:#C2410C"><div class="mtop small2"><span aria-hidden="true">${f.icon}</span></div><div class="mbody"><b>${esc(f.name)}</b><span class="small">${esc(f.cuisine)} · ${esc(f.area)} · ${"$".repeat(f.level)}</span>
      <div class="mfoot"><span class="sprice">~${money(f.avg,c.cur)}</span>${ext(gFind(f.name+", "+c.name),"Directions")}</div></div></article>`).join("")}</div>`, "food");
  h += `<details class="gtk ovsec"><summary>ℹ️ Good to know: weather, costs, safety and transport</summary><div class="kit">
    <section class="card"><h3>${T("bestTime")}</h3>${clim.length===12?`<div class="clim" role="img" aria-label="Average highs by month">${clim.map((v,i)=>`<div class="${i===mon?"now":""}"><span>${Math.round(v)}°</span><i style="height:${Math.round(14+(v-cmin)/(cmax-cmin||1)*70)}px"></i><span>${MONTHS[i][0]}</span></div>`).join("")}</div>`:""}
      <p class="small" style="margin-bottom:0">Best months: <b>${esc((c.facts||{}).Best || co.best || "—")}</b> · Now: about ${clim[mon]??"—"}°C</p></section>
    <section class="card"><h3>${T("costs")}</h3><div class="costgrid">
      ${meals.length?`<div><span>Cheap meal</span><b>${money(meals[0],c.cur)}</b></div><div><span>Mid-range meal</span><b>${money(meals[Math.floor(meals.length/2)],c.cur)}</b></div>`:""}
      ${avgT?`<div><span>Average ticket</span><b>${money(avgT,c.cur)}</b></div>`:""}<div><span>Daily budget</span><b>${money(budgetOf(),c.cur)}</b></div></div>
      <button class="linkbtn" data-qsgo="money" style="margin-top:10px">Track my spending →</button></section>
    <section class="card"><h3>${T("safety")}</h3>${L ? `<div class="lvl lvl-${{"very safe":"ok","safe":"ok","take care":"warn","high risk":"bad"}[String(L.level).toLowerCase()]||"warn"}">${esc(L.level)}</div><p style="margin:8px 0">${esc(L.overall)}</p>
        <div class="chips">${(L.dishes||[]).slice(0,4).map(([e,n])=>`<span class="pill">${esc(e)} ${esc(n)}</span>`).join("")}</div><button class="linkbtn" data-subtab="local" style="margin-top:10px">Scams, where to stay and more →</button>`
      : `<p class="small">Safety advice, scams, where to stay and must-try dishes.</p><button class="btn gold" id="localGo" ${LOCAL_BUSY[k]?"disabled":""}>${LOCAL_BUSY[k]?"Loading…":"✨ Load local tips"}</button>`}</section>
    <section class="card"><h3>${T("around")}</h3><p style="margin:0 0 8px">${esc((TRANSIT[k]||{}).card||"")}</p><div class="small">🚕 ${esc((TRANSIT[k]||{}).taxi||"")}</div><button class="linkbtn" data-subtab="go" style="margin-top:10px">Directions to every place →</button></section>
  </div></details>`;
  const lm = paid.map(p=>({p, d:lastMinute(p)}));
  h += toolsTeaser();
  h += sec(T("dayTrips"), dayTripsHTML(k), "local");
  if (lm.length) h += sec(T("lastMin"), `<div class="carousel">${lm.map(({p,d})=>`<article class="mini" style="--tc:#E11D48"><div class="mtop small2"><span aria-hidden="true">${p.icon}</span><div class="mbadges"><span class="mbadge hot">${d.when} · ${d.pct}% off</span></div></div><div class="mbody"><b>${esc(shortName(p.name))}</b><span class="small"><s>${money(p.adult,c.cur)}</s></span><div class="mfoot"><span class="sprice">${money(d.a,c.cur)}</span><button class="btn" data-lastmin="${p.id}">Grab deal</button></div></div></article>`).join("")}</div>`, "deals");
  if (c.guides.length) h += sec(T("guidesT"), `<div class="carousel">${c.guides.map(g=>`<article class="mini" style="--tc:#3B82F6"><div class="mtop small2"><span aria-hidden="true">${g.icon}</span></div><div class="mbody"><b>${esc(g.name)}</b><span class="small">${Object.keys(g.langs).join(", ")} · ★ ${g.rating}</span><div class="mfoot"><span class="sprice">${money(g.rate,c.cur)}/h</span><button class="btn" data-guide="${g.id}">Book</button></div></div></article>`).join("")}</div>`, "guides");
  return h;
}
function wireBook(){
  const fl = $("#bkFl"); if (!fl) return; const c = city();
  const upd = () => { const from = $("#bkFrom").value.trim(), din = $("#bkIn").value, dout = $("#bkOut").value, g = Math.max(1, +$("#bkG").value||2);
    fl.href = `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights to ${c.name}${from?` from ${from}`:""}${din?` on ${din}`:""}${dout?` returning ${dout}`:""}`)}`;
    $("#bkBo").href = `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(c.name)}${din?`&checkin=${din}`:""}${dout?`&checkout=${dout}`:""}&group_adults=${g}&no_rooms=1`;
    $("#bkAb").href = `https://www.airbnb.com/s/${encodeURIComponent(c.name)}/homes?adults=${g}${din?`&checkin=${din}`:""}${dout?`&checkout=${dout}`:""}`; };
  ["bkFrom","bkIn","bkOut","bkG"].forEach(id=>{ $("#"+id).oninput = upd; $("#"+id).onchange = upd; }); upd();
}
function recentHTML(){
  const r = (state.recent||[]).filter(x=>DATA[x.k] && DATA[x.k].places.some(p=>p.id===x.id)).slice(0,8); if (!r.length) return "";
  return `<section class="ovsec" style="margin-bottom:28px"><div class="ovhead"><h2 class="sec"><span class="se" aria-hidden="true">👀</span>${T("cont")}</h2></div><div class="carousel">${r.map(x=>{ const c = DATA[x.k], p = c.places.find(q=>q.id===x.id); return miniPlace(p, c, x.k); }).join("")}</div></section>`;
}

/* ---------- accessibility ---------- */
const ACCESS = {d1:["yes","Lifts to the viewing decks and accessible toilets."], d2:["yes","Lifts to every floor; wheelchairs can be borrowed."], d3:["no","Sand dunes and 4x4 rides aren’t suitable."], d4:["partial","Lanes are mostly flat; boarding the abra has a step."], d5:["yes","Flat promenade around the lake."], d6:["partial","Flat yard; some galleries have steps."],
  p1:["partial","Lifts to the 2nd floor; the summit has limited access."], p2:["yes","Lifts and ramps; free entry for a carer."], p3:["partial","Ask the boat company — some boats have ramps."], p4:["partial","Use the funicular; inside is step-free."], p5:["partial","Flat quays; the iron footbridges have steps."],
  i1:["partial","Ground floor is step-free; upper gallery has ramps."], i2:["partial","Large cobbled courtyards and some steps."], i3:["partial","Newer ferries have ramps; ask crew for help."], i4:["partial","Busy and uneven in places."], i5:["no","Very steep cobbled streets."]};
function accessHTML(p){
  const a = ACCESS[p.id], lab = {yes:["♿","Wheelchair friendly","ok"], partial:["⚠️","Partly accessible","warn"], no:["🚫","Not wheelchair friendly","bad"]}[a && a[0]] || ["❔","No access info yet","warn"];
  const stroller = a ? (a[0]==="yes" ? "Easy with a stroller" : a[0]==="partial" ? "Possible with a stroller, with some steps" : "Hard with a stroller") : "";
  return `<div class="acc"><span class="lvl lvl-${lab[2]}">${lab[0]} ${lab[1]}</span>${a&&a[1]?`<p style="margin:8px 0 0">${esc(a[1])}</p>`:""}
    <div class="small" style="margin-top:6px">${stroller?`👶 ${stroller} · `:""}🤫 Quietest before ${pad(p.peak[0])}:00 or after ${pad(p.peak[1])}:00</div>${accExtra(p)}</div>`;
}

/* ---------- rides ---------- */
const RIDE_APPS = {dubai:[["Careem","https://www.careem.com/"]], paris:[["Bolt","https://bolt.eu/"],["G7","https://www.g7.fr/"]], istanbul:[["BiTaksi","https://www.bitaksi.com/"]]};
const uberLink = (g, name) => `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[latitude]=${g.lat}&dropoff[longitude]=${g.lng}&dropoff[nickname]=${encodeURIComponent(name)}`;
function driverDialog(p){
  const g = GO[p.id] || {}, c = DATA[cityOfPlace(p.id)];
  $("#dlg").classList.remove("wide");
  openDialog(`<div class="driver"><div class="small">Please take me to</div><div class="dbig">${esc(p.name)}</div><div class="dcity">${esc(c.name)}</div>${g.taxi?`<p>${esc(g.taxi)}</p>`:""}</div>
    <div class="links">${g.lat?ext(gDir(g,"driving"),"Show on map"):""}${g.lat?ext(uberLink(g,p.name),"🚕 Book Uber"):""}</div>
    <p class="small">Turn your screen towards the driver.</p><div class="row"><button class="btn alt" id="dlgCancel">Close</button><button hidden id="dlgOk"></button></div>`, ()=>{});
}

/* ---------- day trips ---------- */
const DAYTRIPS = {
  dubai:[{e:"🕌",n:"Abu Dhabi",t:"About 1.5 h by bus or car",how:"Bus E101 from Ibn Battuta Metro, a taxi or a tour",c:"AED 25–40 return by bus",hl:"Sheikh Zayed Grand Mosque, Louvre Abu Dhabi and Qasr Al Watan",lat:24.4128,lng:54.4750},
    {e:"⛰️",n:"Hatta",t:"About 1.5 h by bus or car",how:"Hatta Express bus from Dubai Mall",c:"About AED 25 each way",hl:"Kayaking on Hatta Dam, mountain trails and a heritage village",lat:24.80,lng:56.13},
    {e:"🏛️",n:"Sharjah",t:"30–60 min by taxi or bus",how:"Bus E303 from Union Metro, or a taxi",c:"AED 10–80",hl:"Museum of Islamic Civilization, Al Noor Island and the Heart of Sharjah",lat:25.3463,lng:55.4209}],
  paris:[{e:"🏰",n:"Versailles",t:"About 45 min by RER C",how:"RER C to Versailles Château Rive Gauche",c:"About €4–8 by train",hl:"Hall of Mirrors and the gardens. The palace is closed on Mondays.",lat:48.8049,lng:2.1204},
    {e:"🌸",n:"Giverny",t:"About 1 h 15 by train and shuttle",how:"Train from Saint-Lazare to Vernon, then the shuttle",c:"About €20–30 return",hl:"Monet’s house and water-lily garden, open spring to autumn",lat:49.0753,lng:1.5339},
    {e:"🥂",n:"Reims",t:"About 45 min by TGV",how:"TGV from Gare de l’Est",c:"About €20–60 return",hl:"Champagne cellars and a Gothic cathedral",lat:49.2583,lng:4.0317},
    {e:"⛪",n:"Mont-Saint-Michel",t:"About 4 h by train and bus",how:"Train to Rennes, then the bus",c:"About €60–120 return",hl:"An abbey on a tidal island — a long but unforgettable day",lat:48.6361,lng:-1.5115}],
  istanbul:[{e:"⛴️",n:"Princes’ Islands",t:"About 1.5 h by ferry",how:"Ferry from Kabataş or Bostancı to Büyükada",c:"An Istanbulkart ferry fare",hl:"A car-free island with bike rides and wooden mansions",lat:40.8586,lng:29.1197},
    {e:"🏞️",n:"Bursa",t:"About 2.5 h by fast ferry and bus",how:"Fast ferry from Yenikapı to Mudanya, then a bus",c:"About US$15–25 each way",hl:"The Green Mosque, old bazaars and İskender kebab",lat:40.1885,lng:29.0610},
    {e:"🏖️",n:"Şile",t:"About 1.5 h by bus or car",how:"Bus from Üsküdar",c:"About US$3–6",hl:"Black Sea beaches and a lighthouse",lat:41.1747,lng:29.6125},
    {e:"🕌",n:"Edirne",t:"About 2.5–3 h by bus",how:"Coach from Istanbul’s main bus stations",c:"About US$10–15",hl:"The Selimiye Mosque, a UNESCO World Heritage Site",lat:41.6771,lng:26.5557}]
};
function dayTripsOf(k){ if (DAYTRIPS[k]) return DAYTRIPS[k]; const L = state.localTips[k]; return L && Array.isArray(L.daytrips) ? L.daytrips.filter(Array.isArray).map(([e,n,t,hl])=>({e,n,t,hl,how:"",c:""})) : null; }
function dayTripsHTML(k){
  const T = dayTripsOf(k), c = DATA[k];
  if (!T || !T.length) return `<p class="small">Day trips load with the local tips.</p>`;
  return `<div class="carousel">${T.map(t=>`<article class="mini" style="--tc:#16A34A"><div class="mtop small2"><span aria-hidden="true">${esc(t.e)}</span></div><div class="mbody"><b>${esc(t.n)}</b><span class="small">⏱ ${esc(t.t)}</span>${t.how?`<span class="small">🚌 ${esc(t.how)}</span>`:""}<span class="small">✨ ${esc(t.hl)}</span>
    <div class="mfoot"><span class="sprice">${esc(t.c||"")}</span>${ext(t.lat ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(c.name)}&destination=${t.lat},${t.lng}&travelmode=transit` : gFind(`${t.n} day trip from ${c.name}`),"Route ↗")}</div></div></article>`).join("")}</div>`;
}

/* ---------- hotel comparison ---------- */
function hotelDialog(areaIdx){
  const k = state.city, c = city(), L = localOf(k), area = areaIdx>=0 && L && L.stay[areaIdx] ? L.stay[areaIdx] : null, t = state.trips[k];
  const din = t ? t.start : addDays(today,14), dout = t ? (t.end && t.end>t.start ? t.end : addDays(t.start,1)) : addDays(din,4), nights = Math.max(1, dayDiff(dout)-dayDiff(din));
  const q = area ? `${area[0]}, ${c.name}` : c.name, nums = area ? String(area[2]).replace(/,/g,"").match(/\d+/g) : null, mid = nums && nums.length ? nums.slice(0,2).reduce((a,b)=>a+ +b,0)/Math.min(2,nums.length) : 0, seed = seedOf(q);
  const sites = [["Booking.com",`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(q)}&checkin=${din}&checkout=${dout}&group_adults=2&no_rooms=1`,1,"Free cancellation on many rooms"],
    ["Expedia",`https://www.expedia.com/Hotel-Search?destination=${encodeURIComponent(q)}&startDate=${din}&endDate=${dout}&adults=2`,1.03,"Bundle with flights to save"],
    ["Hotels.com",`https://www.hotels.com/Hotel-Search?destination=${encodeURIComponent(q)}&startDate=${din}&endDate=${dout}&adults=2`,1.02,"Earn reward nights"],
    ["Agoda",siteSearch("agoda.com",`${q} hotels`),0.95,"Often cheapest in Asia and the Gulf"],
    ["Airbnb",`https://www.airbnb.com/s/${encodeURIComponent(q)}/homes?checkin=${din}&checkout=${dout}&adults=2`,0.9,"Apartments and homes"],
    ["Trip.com",siteSearch("trip.com",`${q} hotels`),0.97,"Good for Asia trips"]].map(([n,u,m,perk],i)=>({n,u,perk,est: mid ? Math.round(mid*(m+(((seed+i*5)%5)-2)*0.01)) : 0})).sort((a,b)=>(a.est||1e9)-(b.est||1e9));
  $("#dlg").classList.add("wide");
  openDialog(`<h2>🏨 Compare hotels${area?` in ${esc(area[0])}`:""}</h2><p style="color:var(--muted);margin:0">${new Date(din+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"})} – ${new Date(dout+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"})} · ${nights} ${nights>1?"nights":"night"} · 2 guests. Each site opens with your dates filled in.</p>
    <ul class="cmp">${sites.map((s,i)=>`<li class="${i===0&&s.est?"best":""}"><div><div class="pn">${s.n}${i===0&&s.est?' <span class="pill free">Lowest estimate</span>':""}</div><div class="perks">${s.perk}</div></div>
      <div class="pp">${s.est?`≈ ${money(s.est,c.cur)}<small>per night, est.</small>`:`<small>See prices</small>`}</div><div class="cbtns">${ext(s.u,"Go to site ↗","")}</div></li>`).join("")}</ul>
    <p class="small">Nightly prices are estimates from the usual range for this area. Real prices are on each site.${t?"":` <button class="linkbtn" data-tripdates="1">Set your trip dates</button> for exact dates.`}</p>
    <div class="row"><button class="btn alt" id="dlgCancel">Close</button><button hidden id="dlgOk"></button></div>`, ()=>{});
}

/* ---------- visa checker ---------- */
const VISA_BUSY = {};
function visaCard(){
  const co = countryOf(state.city) || {}, pass = state.visaPass || (state.profile && state.profile.home) || "", dest = state.visaDest || co.name || "";
  const key = pass+"|"+dest, r = state.visa[key];
  const opts = sel => COUNTRY_LIST.map(x=>`<option ${x.name===sel?"selected":""}>${esc(x.name)}</option>`).join("");
  const cls = r ? ({"visa-free":"ok","visa on arrival":"ok","e-visa":"warn","visa required":"bad","not allowed":"bad"}[String(r.status).toLowerCase()] || "warn") : "";
  return `<section class="card wide"><h3>🛂 Visa checker</h3><div class="visagrid">
      <label class="field">Your passport<select id="vsP"><option value="">Choose…</option>${opts(pass)}</select></label>
      <label class="field">Going to<select id="vsD"><option value="">Choose…</option>${opts(dest)}</select></label>
      <button class="btn gold" id="vsGo" ${VISA_BUSY[key]?"disabled":""}>${VISA_BUSY[key]?"Checking…":"Check"}</button></div>
    ${pass && pass===dest ? `<div class="visares"><span class="lvl lvl-ok">🏠 Your own country</span><p>No visa needed.</p></div>` : r ? `<div class="visares"><span class="lvl lvl-${cls}">${esc(r.status)}</span>${r.stay?`<span class="pill">Stay: ${esc(r.stay)}</span>`:""}${r.cost?`<span class="pill">Cost: ${esc(r.cost)}</span>`:""}
      <ul class="tiplist" style="margin-top:10px">${(r.notes||[]).map(n=>`<li>${esc(n)}</li>`).join("")}</ul><div class="links">${ext(gFind(`${dest} visa for ${pass} citizens official government`),"Check the official site ↗")}</div></div>` : ""}
    <p class="small" style="margin-bottom:0">AI answer from general knowledge. Visa rules change often — always confirm on the official government site or with your airline before you book.</p></section>`;
}
async function visaCheck(){
  const pass = $("#vsP").value, dest = $("#vsD").value; state.visaPass = pass; state.visaDest = dest;
  if (!pass || !dest){ toast("Choose your passport and where you’re going"); return; }
  if (pass===dest){ render(); return; }
  const sample = await getSample();
  if (!sample){ toast("The visa checker needs Claude. Open the app inside Claude."); return; }
  const key = pass+"|"+dest; VISA_BUSY[key] = true; render();
  try { const res = await sample(`A traveller holds a ${pass} passport and wants to visit ${dest} as a tourist. Reply with ONLY minified JSON, no markdown:
{"status":"Visa-free, Visa on arrival, e-Visa, Visa required or Not allowed","stay":"usual maximum stay, short","cost":"usual fee or empty","notes":["3 short practical notes, such as passport validity or onward ticket rules"]}
Use your best general knowledge and be accurate.${state.lang==="ar"?" Write the status words in English but the notes in Arabic.":""}`, {modelTier:"default"});
    const g = parseGuide(res.text); if (g && g.status){ state.visa[key] = {status:String(g.status), stay:g.stay||"", cost:g.cost||"", notes:(g.notes||[]).slice(0,4)}; save(); } else toast("The answer came back in the wrong format. Try again.");
  } catch(e){ toast(e && e.code==="not_granted" ? "Allow GuideMe City to use Claude to check visas." : "Couldn’t check right now. Try again."); }
  delete VISA_BUSY[key]; render();
}

/* ---------- halal and prayer ---------- */
function qibla(la, ln){ const r = Math.PI/180, p1 = la*r, p2 = 21.4225*r, dl = (39.8262-ln)*r; const b = Math.atan2(Math.sin(dl)*Math.cos(p2), Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl)); return (b/r+360)%360; }
function viewHalal(){
  const k = state.city, c = city(), pt = prayerTimes(), now = cityHour(k), nowH = now.h + now.m/60, [la,ln] = CENTRE[k] || [0,0], q = Math.round(qibla(la,ln)), halal = c.food.filter(f=>f.halal);
  const next = pt.filter(([n])=>n!=="Sunrise").find(([,h])=>isFinite(h) && h > nowH) || pt[0], mins = Math.round(((next[1]-nowH+24)%24)*60);
  const dirs = ["north","north-east","east","south-east","south","south-west","west","north-west"], dir = dirs[Math.round(q/45)%8];
  return `<h2 class="sec">Halal and prayer</h2><p class="lead">Prayer times, the qibla direction, mosques and halal food in ${esc(c.name)}.</p>
  <div class="kit">
    <section class="card"><h3>🕌 Prayer times today</h3><div class="nextpr"><span class="small">Next prayer</span><b>${next[0]} · ${clock(next[1])}</b><span class="small">in about ${Math.floor(mins/60)} h ${mins%60} min</span></div>
      <div class="ptimes">${pt.map(([n,h])=>`<div class="${n===next[0]?"on":""}"><span class="small">${n}</span><b>${isFinite(h)?clock(h):"—"}</b></div>`).join("")}</div><p class="small" style="margin:0">Approximate times for central ${esc(c.name)}. Check a local mosque for exact times.</p></section>
    <section class="card"><h3>🧭 Qibla direction</h3><div class="qibla"><svg viewBox="0 0 120 120" role="img" aria-label="Qibla is ${q} degrees from north"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="2"/>
      ${["N","E","S","W"].map((d,i)=>`<text x="${60+Math.sin(i*Math.PI/2)*44}" y="${64-Math.cos(i*Math.PI/2)*44}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor" opacity=".7">${d}</text>`).join("")}
      <g transform="rotate(${q} 60 60)"><path d="M60 16 L68 60 L60 54 L52 60 Z" fill="#0E8C7A"/><path d="M60 104 L66 60 L60 66 L54 60 Z" fill="currentColor" opacity=".25"/><text x="60" y="13" text-anchor="middle" font-size="12">🕋</text></g></svg>
      <div><b>${q}° from north</b><p class="small">Face ${dir} (clockwise from north). Use your phone’s compass to line it up.</p></div></div></section>
    <section class="card"><h3>📍 Mosques</h3><p class="small" style="margin-top:0">Find the nearest mosque and today’s times.</p><div class="links">${ext(gFind("mosque near me"),"🕌 Mosques near me","")}${ext(gFind(`mosques in ${c.name}`),`Mosques in ${esc(c.name)}`)}</div><button class="btn alt" id="prayIcs" style="margin-top:10px">📅 Add prayer times to my calendar</button><p class="small" style="margin-bottom:0">Your calendar reminds you 10 minutes before each prayer, for every day of your trip.</p></section>
    <section class="card"><h3>🥙 Halal food</h3>${halal.length?halal.map(f=>`<div class="exitem" style="grid-template-columns:44px 1fr auto"><span class="picon" aria-hidden="true">${f.icon}</span><div><b>${esc(f.name)}</b><div class="small">${esc(f.cuisine)} · ~${money(f.avg,c.cur)}</div></div>${ext(gFind(f.name+", "+c.name),"Go")}</div>`).join(""):`<p class="small">No halal-marked restaurants in this guide yet.</p>`}
      <div class="links">${ext(gFind("halal restaurant near me"),"Halal food near me ↗")}</div></section>
  </div>`;
}

/* ---------- offline guide download ---------- */
async function offlineGuide(){
  if (!DL){ toast("Saving files needs the app open inside Claude."); return; }
  const k = state.city, c = city(), co = countryOf(k)||{}, K = KIT[k]||{}, L = localOf(k), plan = state.plans[k], T = TRANSIT[k]||{};
  const e = s => esc(String(s==null?"":s)), m = (n) => n===0 ? "Free" : fmt(n, c.cur);
  const places = c.places.map(p=>{ const g = GO[p.id]||{}; return `<div class="p"><h3>${p.icon} ${e(p.name)}</h3><p>${e(p.desc)}</p><p><b>Open:</b> ${e(p.hours)}${CLOSED[p.id]?` · <b>Closed:</b> ${CLOSED[p.id].map(d=>DAYS[d]).join(", ")}`:""} · <b>Price:</b> ${m(p.adult)}${p.child?` (child ${m(p.child)})`:""}</p>
    ${p.tip?`<p>💡 ${e(p.tip)}</p>`:""}${g.metro?`<p>🚇 ${e(g.metro)}</p>`:""}${g.taxi?`<p>🚕 ${e(g.taxi)}</p>`:""}${g.lat?`<p><a href="https://www.google.com/maps/search/?api=1&query=${g.lat},${g.lng}">Open in maps (${g.lat.toFixed(4)}, ${g.lng.toFixed(4)})</a></p>`:""}</div>`; }).join("");
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(c.name)} offline guide · GuideMe City</title>
<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:0 auto;padding:20px;line-height:1.5;color:#1B2A41}h1{font-size:2.4rem;margin:0}h2{border-bottom:3px solid #F2A900;padding-bottom:4px;margin-top:32px}.p{border:1px solid #ddd;border-radius:12px;padding:12px 16px;margin:10px 0}.p h3{margin:0 0 4px}table{border-collapse:collapse;width:100%}td{border-bottom:1px solid #eee;padding:6px}.sos{background:#FFF3E0;border-radius:12px;padding:12px 16px}a{color:#0E6BA8}@media print{a{color:inherit}}</style></head><body>
<p>🧭 GuideMe City · offline guide · saved ${today}</p><h1>${e(c.name)}</h1><p>${e(co.flag||"")} ${e(co.name||"")} — ${e(c.blurb)}</p>
<div class="sos"><b>🆘 Emergency:</b> ${(K.emergency||[]).map(([n,num])=>`${e(n)} <b>${e(num)}</b>`).join(" · ")}</div>
${plan && plan.steps.length?`<h2>🗓️ Your day plan</h2><table>${plan.steps.map(s=>`<tr><td>${clock(9+s.start)}</td><td>${s.item.icon} ${e(s.item.name)}</td><td>${m(s.cost)}</td></tr>`).join("")}</table>`:""}
<h2>📍 Places</h2>${places}
<h2>🍽️ Restaurants</h2><table>${c.food.map(f=>`<tr><td>${f.icon} ${e(f.name)}</td><td>${e(f.cuisine)} · ${e(f.area)}</td><td>~${m(f.avg)}</td></tr>`).join("")}</table>
<h2>🚇 Getting around</h2><p>${e(T.card)}</p><p>🚕 ${e(T.taxi)}</p>${(K.airport||[]).map(([i,t,d])=>`<p>${e(i)} <b>${e(t)}:</b> ${e(d)}</p>`).join("")}
${L?`<h2>🛡️ Safety</h2><p><b>${e(L.level)}.</b> ${e(L.overall)}</p><ul>${L.tips.map(t=>`<li>${e(t)}</li>`).join("")}</ul><h3>⚠️ Scams</h3><ul>${L.scams.map(t=>`<li>${e(t)}</li>`).join("")}</ul>`:""}
<h2>🗣️ Phrases</h2><table>${((K.phrases||{}).list||[]).map(([en,nat,tr])=>`<tr><td>${e(en)}</td><td><b>${e(nat)}</b></td><td>${e(tr)}</td></tr>`).join("")}</table>
<h2>💵 Tipping</h2><ul>${(K.tipping||[]).map(([w,t])=>`<li><b>${e(w)}:</b> ${e(t)}</li>`).join("")}</ul>
<p style="margin-top:40px;color:#888">Check prices and opening hours before you go.</p></body></html>`;
  try { await DL.save({filename:`guidemecity-${c.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}-offline.html`, data:new Blob([html],{type:"text/html"})}); toast("Offline guide saved — it opens without internet"); }
  catch(x){ if (x && x.code && !/cancel|declin|denied/.test(x.code)) toast("The guide couldn’t be saved."); }
}

/* ---------- AI trip chat ---------- */
const CHAT = {busy:false};
function chatMsgs(){ return state.chats[state.city] || (state.chats[state.city] = []); }
function chatContext(){
  const k = state.city, c = city(), co = countryOf(k)||{}, T = dayTripsOf(k)||[];
  return {city:c.name, country:co.name||"", currency:c.cur, today, trip:state.trips[k]||null, budgetPerDay:budgetOf(), styles:(state.profile&&state.profile.styles)||[],
    places:c.places.map(p=>({n:p.name, type:p.type, adult:p.adult, child:p.child, hours:p.hours, closed:(CLOSED[p.id]||[]).map(d=>DAYS[d]), hrs:p.dur, best:p.best, gem:!!p.gem, access:(ACCESS[p.id]||[])[0]||"unknown"})),
    food:c.food.map(f=>({n:f.name, cuisine:f.cuisine, avg:f.avg, halal:f.halal, veg:f.veg, family:f.family})), daytrips:T.map(t=>t.n)};
}
function chatDialog(){
  const msgs = chatMsgs(), c = city();
  const sugg = [`Plan 3 days with kids under ${fmt(Math.round(budgetOf()*3), c.cur)}`, "What should I do tonight?", "A cheap, fun day for two", "Best halal food and a mosque visit", "Rainy-day plan with indoor places"];
  const body = msgs.length ? msgs.map((m,i)=>`<div class="bub ${m.role}">${esc(m.text).replace(/\n/g,"<br>")}${m.plan?planCard(m.plan, i):""}</div>`).join("") : `<div class="bub assistant">Hi${state.profile&&state.profile.name?" "+esc(state.profile.name):""}! 👋 I’m your AI trip planner for <b>${esc(c.name)}</b>. Tell me how many days, who’s coming and your budget, and I’ll plan it.</div>`;
  $("#dlg").classList.add("wide");
  openDialog(`<div class="chathead"><h2>✨ AI trip planner</h2><span class="small">${flagOf((countryOf(state.city)||{}).iso)} ${esc(c.name)}</span>${msgs.length?`<button class="linkbtn" id="chClear">New chat</button>`:""}</div>
    <div class="chatlog" id="chatLog">${body}${CHAT.busy?`<div class="bub assistant typing"><span></span><span></span><span></span></div>`:""}</div>
    ${msgs.length?"":`<div class="chips" style="margin-top:10px">${sugg.map(s=>`<button class="toggle chsug" data-chat="${esc(s)}">${esc(s)}</button>`).join("")}</div>`}
    <div class="chatin"><input id="chI" placeholder="Ask anything about ${esc(c.name)}…" autocomplete="off" ${CHAT.busy?"disabled":""}><button class="btn gold" id="chSend" ${CHAT.busy?"disabled":""} aria-label="Send">➤</button></div>
    <div class="row" style="margin-top:6px"><button class="btn alt" id="dlgCancel">Close</button><button hidden id="dlgOk"></button></div>`, ()=>{},
    () => { const log = $("#chatLog"); if (log) log.scrollTop = log.scrollHeight; const i = $("#chI"); if (i){ i.onkeydown = e => { if (e.key==="Enter"){ e.preventDefault(); chatSend(i.value); } }; if (!CHAT.busy) setTimeout(()=>i.focus(), 60); }
      const cl = $("#chClear"); if (cl) cl.onclick = () => { state.chats[state.city] = []; save(); chatDialog(); }; });
}
function planCard(p, i){
  if (!p || !Array.isArray(p.days)) return "";
  return `<div class="aiplan"><b>${esc(p.title||"Your plan")}</b>${p.days.map(d=>`<div class="aiday"><div class="small" style="font-weight:700">${esc(d.title||"")}</div>${(d.items||[]).map(it=>`<div class="aiitem"><span class="small">${esc(it.time||"")}</span><span>${esc(it.name||"")}${it.note?` <span class="small">— ${esc(it.note)}</span>`:""}</span><span class="small">${it.cost?money(+it.cost||0, city().cur):""}</span></div>`).join("")}</div>`).join("")}
    ${p.total?`<div class="aitotal">Total about ${money(+p.total||0, city().cur)}</div>`:""}<div class="links"><button class="btn gold" data-aisave="${i}">Save plan</button><button class="btn alt" data-aitix="${i}">Add tickets</button></div></div>`;
}
async function chatSend(text){
  text = String(text||"").trim(); if (!text || CHAT.busy) return;
  const sample = await getSample();
  const msgs = chatMsgs(); msgs.push({role:"user", text});
  if (!sample){ msgs.push({role:"assistant", text:"The AI trip planner needs Claude. Open GuideMe City inside Claude to chat."}); save(); chatDialog(); return; }
  CHAT.busy = true; chatDialog();
  const hist = msgs.slice(-9, -1).map(m=>`${m.role==="user"?"Traveller":"Planner"}: ${m.text}`).join("\n");
  try { const res = await sample(`You are the GuideMe City trip planner. Be warm, practical and brief.
Facts you can use (prefer these exact place names; you may also suggest other real places): ${JSON.stringify(chatContext())}
Conversation so far:
${hist || "(none)"}
Traveller: ${text}
${state.lang==="ar"?"Write the reply and every plan text in Arabic. ":""}Reply with ONLY minified JSON, no markdown: {"reply":"plain-text answer, max 110 words","plan":null}
When the traveller asks for a plan or changes to one, set "plan" to {"title":"","days":[{"title":"Day 1 · short theme","items":[{"time":"09:00","name":"place or activity","note":"max 12 words","cost":number in ${city().cur} for the whole group or 0}]}],"total":number}. Respect budget, children, accessibility needs, opening hours and closed days, and keep travel between stops short. Use dates from the trip if given.`, {modelTier:"default"});
    const g = parseGuide(res.text);
    msgs.push(g && g.reply ? {role:"assistant", text:String(g.reply), plan: g.plan && Array.isArray(g.plan.days) ? g.plan : null} : {role:"assistant", text: res.text.slice(0,600) || "Sorry, I didn’t catch that. Try again?"});
  } catch(e){ msgs.push({role:"assistant", text: e && e.code==="not_granted" ? "Please allow GuideMe City to use Claude so I can plan for you." : "Sorry, something went wrong. Please try again."}); }
  if (msgs.length > 30) state.chats[state.city] = msgs.slice(-30);
  CHAT.busy = false; save(); if ($("#dlg").open) chatDialog();
}
function aiPlanCard(){ return ''; }
function aiTickets(p){
  const c = city(), t = state.trips[state.city], start = t ? t.start : today; let n = 0;
  (p.days||[]).forEach((d,j)=>(d.items||[]).forEach(it=>{ const nm = String(it.name||"").toLowerCase(); const pl = c.places.find(x=>x.adult>0 && (nm.includes(shortName(x.name).toLowerCase()) || x.name.toLowerCase().includes(nm)));
    if (pl && !state.cart.some(x=>x.name===pl.name && x.date===addDays(start,j))){ state.cart.push({kind:"place", city:state.city, name:pl.name, date:addDays(start,j), time:/^\d\d:\d\d$/.test(it.time||"")?it.time:"", adults:2, children:0, adultPrice:pl.adult, childPrice:pl.child}); n++; } }));
  save(); toast(n ? `${n} ${n>1?"tickets":"ticket"} added to My trip` : "No ticketed places in this plan — everything is free or a restaurant");
}

/* ---------- reminders and notifications ---------- */
const todayIn = k => { try { return new Intl.DateTimeFormat("en-CA",{timeZone:TZ[k]||"UTC", year:"numeric", month:"2-digit", day:"2-digit"}).format(new Date()); } catch(e){ return today; } };
function notify(title, body){ toast(`🔔 ${title} — ${body}`); chime(true); try { if ("Notification" in window && Notification.permission === "granted") new Notification(title, {body}); } catch(e){} }
const FIRED = {};
function reminderTick(){
  if (state.screen === "auth") return;
  if (state.remTickets !== false) state.cart.forEach((t,i)=>{ if (!t.time || !t.date || !DATA[t.city] || t.date !== todayIn(t.city)) return;
    const tm = cityHour(t.city), mins = (+t.time.slice(0,2)*60 + +t.time.slice(3,5)) - (tm.h*60 + tm.m);
    [[60,"1 hour"],[15,"15 minutes"]].forEach(([w,lab])=>{ const key = `t${i}${t.date}${t.time}${w}`; if (mins <= w && mins > w-3 && !FIRED[key]){ FIRED[key] = 1; notify(`${t.name} in ${lab}`, `${DATA[t.city].name} · ${t.time}`); } }); });
  if (state.remPrayer && DATA[state.city] && CENTRE[state.city]){ const tm = cityHour(state.city), nowH = tm.h + tm.m/60;
    prayerTimes().forEach(([n,h])=>{ if (n==="Sunrise" || !isFinite(h)) return; const mins = (h-nowH)*60, key = `p${n}${todayIn(state.city)}${state.city}`; if (mins <= 10 && mins > 7 && !FIRED[key]){ FIRED[key] = 1; notify(`${n} in 10 minutes`, `${city().name} · ${clock(h)}`); } }); }
}
setInterval(reminderTick, 60000);
async function prayerIcs(){
  if (!DL){ toast("Saving files needs the app open inside Claude."); return; }
  const k = state.city, c = city(), t = state.trips[k], start = t && dayDiff(t.end||t.start) >= 0 ? (dayDiff(t.start) > 0 ? t.start : today) : today, end = t && dayDiff(t.end||t.start) >= 0 ? (t.end||t.start) : addDays(today,6);
  const n = Math.min(30, Math.max(1, dayDiff(end) - dayDiff(start) + 1)), stamp = new Date().toISOString().replace(/[-:]/g,"").split(".")[0]+"Z", lines = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//GuideMe City//EN","CALSCALE:GREGORIAN"];
  for (let d=0; d<n; d++){ const ds = addDays(start,d); prayerTimes(new Date(ds+"T12:00")).forEach(([nm,h])=>{ if (nm==="Sunrise" || !isFinite(h)) return; const hh = clock(h).replace(":",""), e2 = clock(Math.min(23.9, h+0.25)).replace(":","");
    lines.push("BEGIN:VEVENT",`UID:${k}-${ds}-${nm}@guideme.city`,`DTSTAMP:${stamp}`,`DTSTART;TZID=${TZ[k]}:${ds.replace(/-/g,"")}T${hh}00`,`DTEND;TZID=${TZ[k]}:${ds.replace(/-/g,"")}T${e2}00`,`SUMMARY:🕌 ${nm}`,`LOCATION:${c.name}`,"DESCRIPTION:Approximate time from GuideMe City","BEGIN:VALARM","TRIGGER:-PT10M","ACTION:DISPLAY",`DESCRIPTION:${nm} in 10 minutes`,"END:VALARM","END:VEVENT"); }); }
  lines.push("END:VCALENDAR");
  try { await DL.save({filename:`prayer-times-${c.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}.ics`, data:new Blob([lines.join("\r\n")],{type:"text/calendar"})}); toast(`${n} days of prayer times saved — open the file to add them`); }
  catch(x){ if (x && x.code && !/cancel|declin|denied/.test(x.code)) toast("The file couldn’t be saved."); }
}
