/* GuideMe City · Main city screens: places, plan, deals, map, food, guides, tickets, passport, kit, business */
function renderHeader(){
  const home = state.screen === "home", co = countryOf(state.city), c = DATA[state.city];
  $("#destBtn").innerHTML = home ? T("chooseDest") : `${co?co.flag:"🌍"} ${esc(c.name)}${co?`<span class="small"> · ${esc(co.name)}</span>`:""} <span aria-hidden="true">▾</span>`;
  $("#destBtn").setAttribute("aria-label", home ? "Choose a destination" : `Change destination. Current: ${c.name}`);
  const cs = $("#curSel"); if (cs.options.length !== Object.keys(FX).length+1) cs.innerHTML = `<option value="local"></option>` + curCodes().map(k=>`<option value="${k}">${k}</option>`).join("");
  $("#acctBtn").innerHTML = isGuest() ? `<span class="avname" style="display:inline">Log in</span>` : avatarHTML();
  $("#curSel").value = state.display; $("#curSel").options[0].text = T("local"); $("#langBtn").textContent = T("langBtn"); $("#aiFab").textContent = T("askai");
  document.documentElement.dir = state.lang==="ar" ? "rtl" : "ltr"; document.documentElement.lang = state.lang;
  const n = state.cart.reduce((a,t)=>a+(t.kind==="guide"?1:t.adults+t.children),0);
  $("#cartBtn").innerHTML = isGuest() ? "Sign up free" : `🎫<span class="ctl"> ${T("cart")}</span> ${n}`; $("#cartBtn").setAttribute("aria-label", `${T("cart")}: ${n}`);
  const sec = sectionOf(state.tab) || "explore";
  $("#mainnav").innerHTML = SECTIONS.map(x=>`<button data-section="${x.k}" aria-current="${x.k===sec?"page":"false"}"><span aria-hidden="true">${x.icon}</span>${T("s_"+x.k)}</button>`).join("");
  const tabs = SECTIONS_ALL[sec].tabs;
  $("#subnav").hidden = tabs.length < 2;
  $("#subnav").innerHTML = tabs.map(t=>`<button role="tab" data-subtab="${t}" aria-selected="${t===state.tab}">${tabLabel(t)}</button>`).join("");
}
function renderHero(){
  const c = city(), co = countryOf(state.city), b = budgetOf(), spent = spentHere(), pct = b>0 ? Math.min(100, spent/b*100) : 100, over = spent > b;
  const chips = co && co.cities.length>1 ? `<div class="citychips" role="group" aria-label="Cities in ${esc(co.name)}">${co.cities.map(k=>`<button class="toggle" data-city="${k}" aria-pressed="${k===state.city}">${esc(DATA[k].name)}</button>`).join("")}</div>` : "";
  const bar = `<div class="bar ${over?"over":""}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><i style="width:${pct}%"></i></div>`;
  const status = `<small class="${over?"over":""}">${over ? `${money(spent-b,c.cur)} over budget` : `${money(spent,c.cur)} used · ${money(b-spent,c.cur)} left`}</small>`;
  const crumb = `<div class="crumb">${co?`${co.flag} ${esc(co.name)}`:""}</div>`;
  const h = $("#hero");
  if (state.tab === "overview"){ h.className = "hero cine"; h.innerHTML = cineHero(); return; }
  if (state.tab !== "places"){
    h.className = "hero compact";
    h.innerHTML = `<div>${crumb}<h1>${esc(c.name)}</h1>${nowChip()}${chips}${moreChip()}</div><div class="meter mini"><div class="head"><span>Trip budget</span><span>${money(b,c.cur)}</span></div>${bar}${status}${tripLine()}</div>`;
    return;
  }
  h.className = "hero";
  h.innerHTML = `${skyband()}<div>${crumb}<h1>${esc(c.name)}</h1><p>${esc(c.blurb)}</p>${chips}${moreChip()}
    <div class="facts">${Object.entries(c.facts||{}).map(([k,v])=>`<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}<div><span>Free things</span><b>${c.places.filter(p=>p.adult===0).length}</b></div></div>
    ${c.gen?`<div class="small" style="margin-top:10px">✨ AI-written guide. Check prices and opening hours before you go.</div>`:""}</div>
    <div class="meter"><div class="head"><label for="budgetIn">Trip budget (${c.cur})</label><input id="budgetIn" type="number" min="0" step="10" value="${b}"></div>${bar}${status}${tripLine()}</div>`;
  $("#budgetIn").onchange = e => { state.budgets[state.city] = Math.max(0, +e.target.value||0); save(); render(); };
}
function viewPlaces(){
  const c = city(), types = [...new Set(c.places.map(p=>p.type))], q = state.filter.toLowerCase();
  const list = c.places.filter(p => (state.typeFilter==="all"||p.type===state.typeFilter) && (!state.freeOnly||p.adult===0) && (!state.gemOnly||p.gem) && accOk(p) && (p.name+p.desc).toLowerCase().includes(q));
  return `<div class="toolbar">
    <input id="search" type="search" placeholder="Search places in ${esc(c.name)}" value="${esc(state.filter)}" aria-label="Search places">
    <select id="typeSel" aria-label="Filter by type"><option value="all">All types</option>${types.map(t=>`<option ${t===state.typeFilter?"selected":""}>${esc(t)}</option>`).join("")}</select>
    <button class="toggle" data-free aria-pressed="${state.freeOnly}">Free only</button><button class="toggle" data-gem aria-pressed="${state.gemOnly}">💎 Hidden gems</button><button class="toggle" id="nearBtn">📍 Near me</button></div><div class="toolbar" role="group" aria-label="Accessibility filters">${ACC_FILTERS.map(([v,l])=>`<button class="toggle" data-accf="${v}" aria-pressed="${!!(state.accF||{})[v]}">${l}</button>`).join("")}</div>
  ${rightNow()}${list.length ? `<div class="pgrid">${list.map(p=>{
    const r = revSummary(p), best = p.adult>0 ? comparePrices(p)[0] : null;
    return `<article class="pcard" style="--tc:${typeColor(p.type)}">
      <div class="pban">${photoOf(p)?`<img src="${photoOf(p,600)}" alt="" loading="lazy">`:placeArt(p)}<div class="pills">${p.adult===0?`<span class="pill free">Free</span>`:""}${p.gem?`<span class="pill gem">💎 Gem</span>`:""}${crowd(p)}${state.stamps[p.id]?`<span class="pill">✓ Visited</span>`:""}</div></div>
      <h3>${esc(p.name)}</h3>
      <p class="pdesc">${esc(p.desc)}</p>
      <div class="pmeta"><span>${esc(p.type)}</span><span>⏱ ${durText(p.dur)}</span><span><span class="stars">★</span> ${r.r}${r.live?` <span class="small">Google</span>`:""}</span>${CLOSED[p.id]?`<span style="color:var(--warn)">Closed ${CLOSED[p.id].map(d=>DAYS[d].slice(0,3)).join(", ")}</span>`:""}</div>
      <div class="pfoot"><div>${best?`<div class="unit">${T("fromW")}</div><div class="amt">${money(best.t,c.cur)}</div>`:p.adult<0?`<div class="unit">Entry</div><div class="amt">Check price</div>`:`<div class="amt free">${T("freeW")}</div>`}</div>
        <div class="pfbtns"><button class="heart ${state.favs[p.id]?"on":""}" data-fav="${p.id}" aria-pressed="${!!state.favs[p.id]}" aria-label="${state.favs[p.id]?"Remove from saved":"Save"}: ${esc(p.name)}">♥</button><button class="btn" data-detail="${p.id}">${T("viewDetails")}</button></div></div>
    </article>`; }).join("")}</div>` : `<div class="empty">No places match these filters. Clear the search or turn off a filter.</div>`}`;
}
function makePlan(budget, hours, adults, date, only){
  const c = city(); let left = budget, t = 0, pos = {x:50,y:35}, lunched = false;
  const remaining = c.places.filter(p=>!isClosed(p.id,date) && (!only || only.includes(p.id))), steps = [];
  const tryLunch = () => {
    const opts = c.food.map(f=>({f,d:dist(pos,f)})).filter(o=>o.f.avg*adults<=left).sort((a,b)=>a.d-b.d);
    if (!opts.length) return; const {f,d} = opts[0], tr = walkMin(d)/60;
    if (t+tr+1 > hours) return;
    steps.push({kind:"food", item:f, start:t+tr, travel:walkMin(d), cost:f.avg*adults});
    t += tr+1; left -= f.avg*adults; pos = f; lunched = true;
  };
  while (true){
    if (!lunched && t >= 2.5) tryLunch();
    const cand = remaining.map(p=>({p,d:dist(pos,p)})).filter(o=>{
      const tr = walkMin(o.d)/60, start = 9+t+tr;
      return o.p.adult*adults<=left && t+tr+o.p.dur<=hours && (!o.p.evening || start>=17);
    }).sort((a,b)=>a.d-b.d);
    if (!cand.length) break;
    const {p,d} = cand[0], tr = walkMin(d)/60;
    steps.push({kind:"place", item:p, start:t+tr, travel:walkMin(d), cost:p.adult*adults});
    t += tr+p.dur; left -= p.adult*adults; pos = p; remaining.splice(remaining.indexOf(p),1);
  }
  if (!lunched) tryLunch();
  return {steps, spent:budget-left, end:t, adults, budget, hours, date, closed:c.places.filter(p=>isClosed(p.id,date)).map(p=>p.name)};
}

function viewPlan(){
  const c = city(), plan = state.plans[state.city];
  const inp = plan || {budget:Math.max(0,budgetOf()-spentHere()), hours:8, adults:2, date:today};
  let out = `<h2 class="sec">Plan my day</h2><p class="lead">Tell us your budget and how long you have. We’ll pick nearby places, fit in lunch and keep you under budget.</p>
  <div class="planner">
    <label>Budget (${c.cur})<input id="pB" type="number" min="0" step="10" value="${inp.budget}"></label>
    <label>Hours available<input id="pH" type="number" min="2" max="14" value="${inp.hours}"></label>
    <label>Adults<input id="pA" type="number" min="1" max="10" value="${inp.adults}"></label>
    <label>Date<input id="pD" type="date" min="${today}" value="${inp.date||today}"></label>
    <button class="btn gold" id="buildPlan">${plan?"Plan again":"Plan my day"}</button></div>`;
  if (plan){
    if (!plan.steps.length) return out + `<div class="empty" style="margin-top:18px">Nothing fits that budget and time. Try more hours or a bigger budget.</div>`;
    out += `${plan.closed&&plan.closed.length?`<div class="tip" style="margin-top:16px">🚫 Left out because they’re closed that day: <strong>${plan.closed.join(", ")}</strong>.</div>`:""}<ol class="timeline">${plan.steps.map((s,i)=>`
      <li class="walkrow"><span></span><span class="dot walk"></span><span>${i===0?"Start in the centre · ":""}Walk about ${s.travel} min</span></li>
      <li><span class="clock">${clock(9+s.start)}</span><span class="dot ${s.kind==="food"?"food":""}"></span>
        <div><h4>${s.item.icon} ${s.item.name}</h4><div class="sub">${s.kind==="food"?`Lunch · ${s.item.cuisine} · about 1 h`:`${s.item.type} · ${durText(s.item.dur)}`}</div></div>
        <span class="cost">${money(s.cost,c.cur)}</span></li>`).join("")}
      <li><span class="clock">${clock(9+plan.end)}</span><span class="dot walk"></span><div class="sub">Day ends</div></li></ol>
    <div class="summary"><div><div>Day total for ${plan.adults} ${plan.adults>1?"adults":"adult"}</div><div class="total">${money(plan.spent,c.cur)}</div><small>${money(plan.budget-plan.spent,c.cur)} of your budget left</small></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">${ext(waLink(planText(plan)),"Share on WhatsApp")}<button class="btn alt" data-goto="map">Show on map</button><button class="btn gold" id="planToCart">Add tickets to my trip</button></div></div>`;
  }
  return out;
}

function comboPrice(cb){
  const items = cb.items.map(id=>city().places.find(p=>p.id===id));
  const fullA = items.reduce((a,p)=>a+p.adult,0), fullC = items.reduce((a,p)=>a+p.child,0);
  return {items, fullA, fullC, a:Math.round(fullA*(1-cb.off/100)), c:Math.round(fullC*(1-cb.off/100))};
}
function viewDeals(){
  const c = city(), hoursLeft = 24 - nowHour;
  const lm = c.places.filter(p=>p.adult>0).map(p=>({p,d:lastMinute(p)}));
  return `<h2 class="sec">Last-minute deals</h2><p class="lead">Tickets for today and tomorrow, with spare capacity at a lower price. Today’s deals end in about ${hoursLeft} ${hoursLeft===1?"hour":"hours"}.</p>
  <div class="list">${lm.map(({p,d})=>`<article class="deal"><div><h3>${p.icon} ${p.name}</h3>
      <p style="margin:4px 0 0;color:var(--muted)">Valid ${d.when.toLowerCase()} only · ${p.hours}</p>
      <span class="save hot">${d.when} · ${d.pct}% off</span></div>
      <div class="price"><div><s>${money(p.adult,c.cur)}</s><div class="amt">${money(d.a,c.cur)}</div><div class="unit">per adult</div></div>
      <button class="btn" data-lastmin="${p.id}">Grab deal</button></div></article>`).join("")}</div>
  ${c.combos.length?`<h2 class="sec gap">Combo deals</h2><p class="lead">Bundle popular places and pay less than buying each ticket alone.</p>
  <div class="list">${c.combos.map(cb=>{ const pr = comboPrice(cb);
    return `<article class="deal"><div><h3>${cb.name}</h3><p style="margin:4px 0 0;color:var(--muted)">${cb.desc}</p>
      <div>${pr.items.map(p=>`<span class="pill">${p.icon} ${p.name}</span>`).join("")}</div><span class="save">Save ${cb.off}%</span></div>
      <div class="price"><div><s>${money(pr.fullA,c.cur)}</s><div class="amt">${money(pr.a,c.cur)}</div><div class="unit">per adult</div></div>
      <button class="btn" data-combo="${cb.id}">Add combo</button></div></article>`;}).join("")}</div>`:""}`;
}

const MAPDECOR = {
  dubai:{
    roads:[{d:"M0,64 C20,60 38,56 50,49 C60,43 66,34 74,24 C80,17 90,10 100,6",w:1.7},{d:"M18,70 C40,64 58,57 70,48 C80,40 90,30 100,25",w:1.1},{d:"M54,70 C55,60 54,50 58,40 C62,30 65,22 67,15",w:.8},{d:"M30,30 C36,40 42,50 44,70",w:.7}],
    parks:["M33,44 c2,-3 8,-3 9,0 c1,3 -6,5 -9,0z","M46,62 c2,-2 6,-2 6,1 c0,3 -5,3 -6,-1z"],
    sand:"M74,70 C77,60 85,51 100,46 L100,70 Z",
    labels:[{t:"Arabian Gulf",x:18,y:9,k:"w"},{t:"Downtown",x:43,y:58,k:"d"},{t:"DIFC",x:67,y:47,k:"d"},{t:"Bur Dubai",x:60,y:35,k:"d"},{t:"Deira",x:87,y:17,k:"d"},{t:"Desert",x:84,y:53,k:"d"}]},
  paris:{
    roads:[{d:"M10,30 C10,10 40,4 60,6 C85,8 95,25 92,40 C90,58 70,68 50,68 C25,68 10,55 10,30Z",w:1.3},{d:"M4,28 L44,36",w:1.1},{d:"M60,40 L62,0",w:.9},{d:"M28,70 L46,50",w:.8},{d:"M70,70 L66,48",w:.7}],
    parks:["M44,33 l10,-1 l0,3 l-10,1z","M13,53 l8,-4 l2,3 l-8,4z","M52,58 c2,-2 6,-2 7,0 c0,3 -5,4 -7,0z"],
    labels:[{t:"La Seine",x:88,y:49.4,k:"w"},{t:"Montmartre",x:73,y:8,k:"d"},{t:"Le Marais",x:76,y:32,k:"d"},{t:"Latin Quarter",x:68,y:60,k:"d"},{t:"Champs-Élysées",x:20,y:27,k:"d"},{t:"Saint-Germain",x:38,y:56,k:"d"}]},
  istanbul:{
    asia:"M86,0 L100,0 L100,62 C94,52 88,44 90,32 C92,20 84,10 86,0Z",
    roads:[{d:"M0,56 C20,54 40,53 58,52",w:1.2},{d:"M30,0 C34,14 40,26 46,36",w:1},{d:"M49,34 L51,50",w:.9},{d:"M0,60.5 C20,59.6 40,58.8 57,57",w:.8},{d:"M100,20 C96,26 94,34 96,44",w:.8}],
    parks:["M56,43 c2,-2 5,-1 5,2 c-1,3 -4,2 -5,-2z"],
    labels:[{t:"Bosphorus",x:76,y:22,k:"w"},{t:"Golden Horn",x:22,y:41.4,k:"w"},{t:"Sea of Marmara",x:30,y:67,k:"w"},{t:"Sultanahmet",x:47,y:58.6,k:"d"},{t:"Beyoğlu",x:38,y:23,k:"d"},{t:"Fatih",x:20,y:51,k:"d"},{t:"Asian side",x:94,y:36,k:"d"}]}
};
const shortName = n => n.split(/ – |, | & /)[0];

function viewMap2(){
  const c = city(), D = MAPDECOR[state.city] || {roads:[],parks:[],labels:[]}, plan = state.plans[state.city], layer = state.mapLayer || "all";
  const showP = layer !== "food", showF = layer !== "sights";
  const pinPath = "M0,0 C-1.3,-1.7 -3.2,-3.1 -3.2,-5.3 A3.2,3.2 0 1 1 3.2,-5.3 C3.2,-3.1 1.3,-1.7 0,0Z";
  const roads = D.roads.map(r=>`<path d="${r.d}" fill="none" stroke="var(--roadcase)" stroke-width="${r.w+0.7}" stroke-linecap="round"/><path d="${r.d}" fill="none" stroke="var(--road)" stroke-width="${r.w}" stroke-linecap="round"/>`).join("");
  const labels = D.labels.map(l=>`<text x="${l.x}" y="${l.y}" text-anchor="middle" class="${l.k==="w"?"wlabel":"dlabel"}">${l.t}</text>`).join("");
  const route = plan && plan.steps.length ? `<polyline points="50,35 ${plan.steps.map(s=>`${s.item.x},${s.item.y}`).join(" ")}" fill="none" stroke="var(--accent)" stroke-width="0.9" stroke-dasharray="0.1 1.8" stroke-linecap="round"/>` : "";
  const foods = !showF ? "" : c.food.map((f,i)=>{ const on = state.mapSel===`f:${i}`;
    return `<g class="mk ${on?"on":""}" tabindex="0" role="button" aria-label="${esc(f.name)}" data-mk="f:${i}"><g transform="translate(${f.x},${f.y})"><g class="pin">
      <circle r="2.1" fill="var(--surface)" stroke="var(--ok)" stroke-width="0.5" filter="url(#sh)"/><text y="0.8" font-size="2.2" text-anchor="middle">${f.icon}</text></g>
      ${on?`<text y="5" text-anchor="middle" class="pinlabel">${f.name}</text>`:""}</g></g>`; }).join("");
  const places = !showP ? "" : c.places.map((p,pi)=>{
    const on = state.mapSel===`p:${p.id}`;
    const above = c.places.some(q=>q!==p && dist(p,q)<8 && q.y>p.y);
    return `<g class="mk ${on?"on":""}" tabindex="0" role="button" aria-label="${esc(p.name)}" data-mk="p:${p.id}" style="--d:${(pi*0.09).toFixed(2)}s"><g transform="translate(${p.x},${p.y})">
      ${on?`<circle r="1.6" class="pulse" fill="${p.adult===0?"var(--ok)":"var(--accent)"}"/>`:""}
      <ellipse rx="1.4" ry="0.5" fill="#000" opacity=".18"/>
      <g class="pin"><path d="${pinPath}" fill="${p.adult===0?"var(--ok)":"var(--accent)"}" stroke="#fff" stroke-width="0.55" filter="url(#sh)"/>
      <circle cy="-5.3" r="2.3" fill="#fff"/><text y="-4.35" font-size="2.7" text-anchor="middle">${p.icon}</text></g>
      <text y="${above?-10.2:3.3}" text-anchor="middle" class="pinlabel">${shortName(p.name)}</text></g></g>`; }).join("");
  const compass = `<g transform="translate(94,63)" opacity=".9"><circle r="3.6" fill="var(--surface)" stroke="var(--line)" stroke-width=".3"/><path d="M0,-2.8 L1,0 L0,-.5 L-1,0Z" fill="var(--warn)"/><path d="M0,2.8 L1,0 L0,.5 L-1,0Z" fill="var(--muted)"/><text y="-4.3" font-size="1.8" text-anchor="middle" font-weight="700" fill="var(--ink)">N</text></g>`;

  let info = `<p class="lead info" style="margin-top:14px">Tap a pin or a name in the list to see details, how to get there and what’s nearby.</p>`;
  if (state.mapSel){
    const [k,id] = state.mapSel.split(":");
    const sel = k==="p" ? c.places.find(p=>p.id===id) : c.food[+id];
    if (sel){
      const near = (k==="p" ? c.food : c.places).map(o=>({o,d:dist(sel,o)})).sort((a,b)=>a.d-b.d).slice(0,2);
      info = `<article class="item info"><div class="icon" aria-hidden="true">${sel.icon}</div><div><h3>${sel.name}</h3>
        <p>${k==="p" ? `${sel.type} · ${money(sel.adult,c.cur)} · open ${sel.hours}` : `${sel.cuisine} · ${sel.area} · about ${money(sel.avg,c.cur)} per person`}</p>
        <div class="meta"><span><strong>${k==="p"?"Nearby food":"Nearby places"}:</strong></span>${near.map(n=>`<span>${n.o.icon} ${n.o.name} · ${walkMin(n.d)} min walk</span>`).join("")}</div></div>
        <div class="price">${k==="p" ? `<button class="btn" data-howto="${sel.id}">How to get there</button>${ext(gDir(GO[sel.id],"transit"),"Open in Google Maps")}${sel.adult>0?`<button class="btn alt" data-compare="${sel.id}">Compare prices</button>`:""}` : ext(gFind(sel.name+", "+c.name),"Open in Google Maps","")}</div></article>`;
    }
  }
  const listP = c.places.map(p=>`<button class="ml" data-mk="p:${p.id}" aria-pressed="${state.mapSel===`p:${p.id}`}"><span class="ic" aria-hidden="true">${p.icon}</span><span><b>${p.name}</b><small>${p.adult===0?"Free":money(p.adult,c.cur)} · ${p.type}</small></span></button>`).join("");
  const listF = c.food.map((f,i)=>`<button class="ml" data-mk="f:${i}" aria-pressed="${state.mapSel===`f:${i}`}"><span class="ic" aria-hidden="true">${f.icon}</span><span><b>${f.name}</b><small>${f.cuisine} · ${"$".repeat(f.level)}</small></span></button>`).join("");

  return `<div class="toolbar" role="group" aria-label="Show on map">
    ${[["all","Everything"],["sights","Sights"],["food","Food"]].map(([k,v])=>`<button class="toggle" data-layer="${k}" aria-pressed="${layer===k}">${v}</button>`).join("")}
    <button class="toggle" id="mapNight" aria-pressed="${mapIsNight()}">🌙 Night map</button><span style="flex:1"></span>${ext(gFind(c.name+" tourist attractions"),`Open ${c.name} in Google Maps`,"")}<button class="btn alt" data-goto="go">Getting there</button></div>
  <div class="mapgrid"><div class="mapbox ${mapIsNight()?"night":""} ${dropClass()}" style="background:var(--surface);border:1px solid var(--line);border-radius:14px;overflow:hidden">
    <div class="cartouche"><b>${c.name}</b><span>${c.places.length} sights · ${c.food.length} places to eat</span></div>
    <svg viewBox="0 0 100 70" role="img" aria-label="Map of places and restaurants in ${c.name}" style="display:block;width:100%;height:auto">
      <defs>
        <pattern id="dots" width="2.5" height="2.5" patternUnits="userSpaceOnUse"><circle cx="1.25" cy="1.25" r=".22" fill="var(--landdot)"/></pattern>
        <pattern id="waves" width="6" height="3" patternUnits="userSpaceOnUse"><rect width="6" height="3" fill="var(--water)"/><path d="M0,1.6 q1.5,-1 3,0 t3,0" fill="none" stroke="var(--water2)" stroke-width=".28"/></pattern>
        <pattern id="dunes" width="7" height="4" patternUnits="userSpaceOnUse"><rect width="7" height="4" fill="var(--sand)"/><path d="M0,3 q3.5,-2.4 7,0" fill="none" stroke="var(--sand2)" stroke-width=".35"/></pattern>
        <filter id="sh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy=".35" stdDeviation=".45" flood-color="#000" flood-opacity=".28"/></filter>
      </defs>
      <rect width="100" height="70" fill="url(#dots)"/>
      ${D.sand?`<path d="${D.sand}" fill="url(#dunes)"/>`:""}
      ${D.parks.map(d=>`<path d="${d}" fill="var(--park)"/>`).join("")}
      ${roads}
      ${c.water?`<path d="${c.water}" fill="url(#waves)"/>`:""}
      ${D.asia?`<path d="${D.asia}" fill="var(--land)"/><path d="${D.asia}" fill="url(#dots)"/>`:""}
      ${labels}${route}${foods}${places}${compass}
    </svg>
    <div class="legend"><span><i style="background:var(--accent)"></i>Paid sight</span><span><i style="background:var(--ok)"></i>Free sight</span><span><i style="background:var(--surface);border:2px solid var(--ok)"></i>Restaurant</span>${plan&&plan.steps.length?`<span><i style="background:none;border-top:2px dotted var(--accent);border-radius:0;height:0;width:18px"></i>Your day plan</span>`:""}</div>
  </div>
  <aside class="maplist" aria-label="Places on the map">${showP?`<h4>Sights</h4>${listP}`:""}${showF?`<h4>Places to eat</h4>${listF}`:""}</aside></div>
  ${info}
  <p class="note">Overview map showing where places sit relative to each other. Use “Open in Google Maps” for the live map and turn-by-turn directions.</p>`;
}

function viewFood(){
  const c = city(), tags = state.foodTags;
  const list = c.food.filter(f => tags.every(t=>f[t]));
  const label = {halal:"Halal",veg:"Vegetarian options",family:"Family-friendly"};
  return `<div class="toolbar">${Object.entries(label).map(([k,v])=>`<button class="toggle" data-ftag="${k}" aria-pressed="${tags.includes(k)}">${v}</button>`).join("")}</div>
  <div class="list">${list.length ? list.map(f=>`<article class="item">
    <div class="icon" aria-hidden="true">${f.icon}</div>
    <div><h3>${f.name}</h3>
      <div class="meta"><span><strong>${f.cuisine}</strong></span><span>${f.area}</span><span aria-label="Price level ${f.level} of 4">${"$".repeat(f.level)}<span style="opacity:.3">${"$".repeat(4-f.level)}</span></span></div>
      <div>${f.halal?`<span class="pill">Halal</span>`:""}${f.veg?`<span class="pill">Vegetarian options</span>`:""}${f.family?`<span class="pill">Family-friendly</span>`:""}</div></div>
    <div class="price"><div><div class="amt">${money(f.avg,c.cur)}</div><div class="unit">avg per person</div></div>${ext(gFind(f.name+", "+c.name),"Directions")}</div>
  </article>`).join("") : `<div class="empty">No restaurants match all these filters. Turn one off to see more.</div>`}</div>`;
}

function viewGuides(){
  const c = city();
  if (!c.guides.length) return `<h2 class="sec">Tour guides</h2><div class="empty"><p>No tour guides in ${esc(c.name)} yet. Take the self-guided audio tour, or join as a guide yourself.</p><div class="links" style="justify-content:center"><button class="btn gold" data-audio="English">Get the audio tour</button><button class="btn alt" data-section="partners">Become a guide</button></div></div>`;
  const guideLangs = [...new Set(c.guides.flatMap(g=>Object.keys(g.langs)))].sort();
  const other = ALL_LANGS.filter(l=>!guideLangs.includes(l));
  const byLang = c.guides.filter(g=>state.guideLang==="all" || g.langs[state.guideLang]);
  const byWomen = byLang.filter(g=>!state.womenOnly || g.gender==="f");
  const avail = byWomen.filter(g=>isFree(g,state.guideDate));
  const busy = byWomen.length - avail.length;
  const dayName = new Date(state.guideDate+"T12:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"short"});

  let body;
  if (!byLang.length){
    body = `<div class="audio"><div class="icon" aria-hidden="true">🎧</div><div><h3 style="margin:0;font-family:var(--display)">No ${state.guideLang}-speaking guide in ${c.name} yet</h3>
      <p style="margin:4px 0 0;color:var(--muted)">Take the self-guided audio tour instead. It covers ${c.places.length} places with narration in ${state.guideLang}, and works offline on your phone.</p></div>
      <div class="price"><div><div class="amt">${money(c.audio,c.cur)}</div><div class="unit">per person</div></div><button class="btn gold" data-audio="${state.guideLang}">Get audio tour</button></div></div>`;
  } else if (!avail.length){
    body = `<div class="empty">${byWomen.length ? `No matching guide is free on ${dayName}. Try another date — the green days below each guide show when they’re free.` : `No guides match these filters. Turn off “Women guides” or choose another language.`}</div>`;
  } else {
    body = `<div class="list">${avail.map(g=>{
      const week = Array.from({length:7},(_,i)=>{ const ds = addDays(state.guideDate,i), d = new Date(ds+"T12:00");
        return `<span class="${isFree(g,ds)?"ok":""} ${i===0?"sel":""}" title="${d.toDateString()}: ${isFree(g,ds)?"free":"busy"}">${"SMTWTFS"[d.getDay()]}<b>${d.getDate()}</b></span>`; }).join("");
      return `<article class="item">
      <div class="icon" aria-hidden="true">${g.icon}</div>
      <div><h3>${g.name}</h3><p>${g.focus}</p>
        <div>${Object.entries(g.langs).map(([l,lv])=>`<span class="pill ${lv==="Native"?"native":""}">${l} <span class="lv">· ${lv}</span></span>`).join("")}${g.gender==="f"?`<span class="pill">Woman guide</span>`:""}</div>
        <div class="meta"><span>★ <strong>${g.rating}</strong></span><span>${g.trips} tours led</span><span>Group tours up to ${g.groupMax} people</span></div>
        <div class="week" aria-label="Availability for the next 7 days">${week}</div></div>
      <div class="price"><div><div class="amt">${money(g.rate,c.cur)}</div><div class="unit">private, per hour</div></div>
        <span class="from">Group from ${money(g.group,c.cur)} per person/h</span>
        <button class="btn" data-guide="${g.id}">Book guide</button>
        <button class="btn alt" data-intro="${g.id}">▶ Play intro</button></div></article>`;}).join("")}</div>
      ${busy?`<p class="small" style="margin-top:12px">${busy} more ${busy>1?"guides are":"guide is"} busy on ${dayName}.</p>`:""}`;
  }
  return `<h2 class="sec">Tour guides</h2><p class="lead">Pick your language and date. Native speakers are marked in dark.</p>
  <div class="toolbar" role="group" aria-label="Tour language">
    <button class="toggle" data-glang="all" aria-pressed="${state.guideLang==="all"}">All languages</button>
    ${guideLangs.map(l=>`<button class="toggle" data-glang="${l}" aria-pressed="${state.guideLang===l}">${l}</button>`).join("")}
    <select id="otherLang" aria-label="Other languages"><option value="">Other language…</option>${other.map(l=>`<option ${l===state.guideLang?"selected":""}>${l}</option>`).join("")}</select></div>
  <div class="toolbar"><label>Tour date <input type="date" id="gDate" min="${today}" value="${state.guideDate}"></label>
    <button class="toggle" data-women aria-pressed="${state.womenOnly}">Women guides</button></div>
  ${body}`;
}

function viewTickets(){
  const alerts = Object.entries(state.alerts).map(([pid,a])=>{ const c = DATA[a.city], p = c.places.find(x=>x.id===pid); if (!p) return "";
    const now = comparePrices(p)[0].t, hit = now <= a.target;
    return `<li><div><strong>${p.icon} ${p.name}</strong><div class="small">${c.name} · alert below ${money(a.target,c.cur)} · now ${money(now,c.cur)}</div></div>
      <div style="display:flex;gap:10px;align-items:center">${hit?`<span class="pill free">Price reached!</span>`:`<span class="pill">Watching</span>`}<button class="remove" data-unalert="${pid}">Remove</button></div></li>`; }).join("");
  const alertBlock = alerts ? `<h2 class="sec gap">Price alerts</h2><p class="lead">We check prices daily and notify you when a ticket drops below your price.</p><div class="alerts"><ul>${alerts}</ul></div>` : "";
  if (!state.cart.length) return `<div class="empty"><p>You haven’t added any tickets yet. You have ${state.points} points.</p><button class="btn" data-goto="plan">Plan my day</button></div>${alertBlock}`;

  const totals = {}; let usd = 0;
  const html = state.cart.map((t,i)=>{
    const c = DATA[t.city], sub = subtotal(t); totals[c.cur] = (totals[c.cur]||0)+sub; usd += sub*(FX[c.cur]||0);
    let body;
    if (t.kind==="guide") body = `<div class="kind">${t.tourType==="group"?"Group":"Private"} tour guide · ${c.name} · ${t.date}</div><div class="meta"><span>${t.hours} h${t.tourType==="group"?` × ${t.people} people at ${money(t.rate,c.cur)}/person/h`:` at ${money(t.rate,c.cur)}/h`}</span><span>${t.lang}</span></div>`;
    else body = `<div class="kind">${t.kind==="combo"?"Combo · ":t.kind==="audio"?"Audio tour · ":t.kind==="lastmin"?"Last-minute deal · ":""}${c.name} · ${t.date||"Date not set"}${t.time?` · ${t.time}`:""}${t.platform?` · via ${t.platform}`:""}</div>
        <div class="qty"><span>Adults</span><button data-q="${i}" data-f="adults" data-d="-1" aria-label="Fewer adults">−</button><b>${t.adults}</b><button data-q="${i}" data-f="adults" data-d="1" aria-label="More adults">+</button>
        ${t.kind==="audio"?"":`<span style="margin-left:10px">Children</span><button data-q="${i}" data-f="children" data-d="-1" aria-label="Fewer children">−</button><b>${t.children}</b><button data-q="${i}" data-f="children" data-d="1" aria-label="More children">+</button>`}</div>`;
    const ref = refOf(t,i), guests = t.kind==="guide" ? (t.people||1) : t.adults+t.children;
    return `<div class="tflip" id="tf${i}"><div class="tinner"><div class="ticket tfront"><div class="main"><h3>${esc(t.name)}</h3>${body}</div><div class="stub"><div class="amt">${money(sub,c.cur)}</div><button class="flipbtn" data-cal="${i}">📅 Remind me</button><button class="flipbtn" data-flip="${i}">Show QR ↻</button><button class="remove" data-rm="${i}">Remove</button></div></div>
      <div class="ticket tback" aria-hidden="true"><div class="qr">${qrSVG(ref+" "+t.name+" "+(t.date||""))}</div><div class="main"><div class="kind">Boarding pass · ${esc(c.name)}</div><h3>${esc(t.name)}</h3><div class="bp"><div><span>Date</span><b>${t.date||"—"}</b></div><div><span>Guests</span><b>${guests}</b></div><div><span>Ref</span><b>${ref}</b></div></div><div class="small">Show this code at the entrance. Demo ticket.</div><button class="flipbtn" data-flip="${i}">↻ Back</button></div></div></div></div>`;
  }).join("");
  const maxPts = Math.min(state.points, Math.floor(usd*100)), usePts = state.usePoints ? maxPts : 0;
  const earn = Math.round((usd - usePts/100)*10);
  const totalText = state.display==="local"
    ? Object.entries(totals).map(([cur,n])=>money(n,cur)).join(" + ")
    : fmt(Math.round(usd/FX[state.display]), state.display);
  return `<div class="list">${html}</div>
  <div class="summary"><div><div>Total to pay</div><div class="total">${totalText}</div>
    ${usePts?`<div>Points discount: −${money(usePts/100,"USD")}</div>`:""}
    <small>You’ll earn ${earn} points (worth ${money(earn/100,"USD")}) · balance ${state.points} points</small>
    ${state.points>0?`<label><input type="checkbox" id="usePts" ${state.usePoints?"checked":""}> Use ${maxPts} points (${money(maxPts/100,"USD")} off)</label>`:""}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${ext(waLink(tripText()),"Share my trip")}<button class="btn gold" id="checkout">Pay and confirm</button></div></div>${alertBlock}`;
}

function viewPassport(){
  const all = Object.values(DATA).flatMap(c=>c.places.map(p=>({...p,cityKey:cityKeyOf(c)})));
  const ids = Object.keys(state.stamps), byCity = {};
  all.forEach(p=>{ if (state.stamps[p.id]) byCity[p.cityKey]=(byCity[p.cityKey]||0)+1; });
  const c = city(), here = byCity[state.city]||0;
  const badges = [
    {e:"🎫",n:"First stamp",d:"Visit any place",on:ids.length>=1},
    {e:"🧭",n:`${c.name} explorer`,d:"3 places in this city",on:here>=3},
    {e:"👑",n:`${c.name} master`,d:"Every place in this city",on:here===c.places.length},
    {e:"💸",n:"Smart saver",d:"Visit 2 free places",on:all.filter(p=>p.adult===0&&state.stamps[p.id]).length>=2},
    {e:"🌍",n:"Globetrotter",d:"Stamps in 2 cities",on:Object.keys(byCity).length>=2},
    {e:"🧠",n:"City expert",d:"Ace a city quiz",on:Object.values(state.quiz||{}).some(q=>q.best>=q.total-1)},
    {e:"⭐",n:`${state.points} points`,d:"Earn 10 points per $1 booked",on:state.points>0}
  ];
  return `${scratchMap()}<h2 class="sec">My travel passport</h2><p class="lead">Mark places as visited to collect stamps and earn badges. Every booking also earns points you can spend on your next trip.</p>
  <div class="badges">${badges.map(b=>`<div class="badge ${b.on?"on":""}"><span style="font-size:1.6rem" aria-hidden="true">${b.e}</span><div><b>${b.n}</b><small>${b.on&&b.e!=="⭐"?"Earned":b.d}</small></div></div>`).join("")}</div>
  <div class="stamps">${c.places.map(p=>{ const d = state.stamps[p.id];
    return `<button class="stamp ${d?"on":""}" data-stamp="${p.id}" style="background:none;cursor:pointer" aria-label="${esc(p.name)}: ${d?"visited":"not visited yet"}">
      <span class="e" aria-hidden="true">${p.icon}</span><span class="n">${p.name}</span>${d?`<span class="d">${c.name.toUpperCase()} · ${d}</span>`:`<span class="d">Not yet</span>`}</button>`;}).join("")}</div>${state.gold?`<div class="cmpcta goldp2"><b>🏅 Gold explorer</b><span>Thanks for travelling with GuideMe City!</span></div>`:""}${memoryCard()}${challengesHTML()}${rewardsHTML()}${leaderboardHTML()}`;
}

function goBlock(p){
  const g = GO[p.id], rows = [["🚇","Metro",g.metro],["🚌","Bus",g.bus],["🚕","Taxi",g.taxi],["🚶","On foot",g.walk]].filter(r=>r[2]&&r[2]!=="—");
  return `<div class="go">${rows.map(r=>`<div><span aria-hidden="true">${r[0]}</span><b>${r[1]}</b><span>${r[2]}</span></div>`).join("")}</div>
    ${g.note?`<div class="tip"><strong>Good to know:</strong> ${g.note}</div>`:""}
    <div class="links">${ext(gDir(g,"transit"),"🚇 Public transport","")}${ext(gDir(g,"driving"),"🚗 Driving")}${ext(gDir(g,"walking"),"🚶 Walking")}${ext(aDir(g),"Apple Maps")}${ext(wDir(g),"Waze")}${g.lat?ext(uberLink(g,p.name),"🚕 Uber"):""}${(RIDE_APPS[cityOfPlace(p.id)]||[]).map(([n,u])=>ext(u,n)).join("")}<button class="btn alt" data-driver="${p.id}">🗣️ Show the driver</button></div>`;
}
function transitCard(){
  const t = TRANSIT[state.city];
  return `<div class="transit"><div><strong>💳 Travel card:</strong> ${t.card}</div><div><strong>🚕 Taxi apps:</strong> ${t.taxi}</div>
    <div class="small">Directions buttons open your maps app and start from your current location.</div></div>`;
}
function viewGo(){
  const c = city();
  return `<h2 class="sec">Getting there in ${c.name}</h2><p class="lead">The nearest station, bus and taxi drop-off for every place, plus one-tap directions in your maps app.</p>
  ${transitCard()}
  <div class="list">${c.places.map(p=>`<article class="item" style="grid-template-columns:64px 1fr"><div class="icon" aria-hidden="true">${p.icon}</div>
    <div><h3>${p.name}</h3><p>${p.type} · open ${p.hours}</p>${goBlock(p)}</div></article>`).join("")}</div>`;
}
function howToDialog(p){
  openDialog(`<h2>How to get to ${p.name}</h2>${goBlock(p)}
    <div class="small" style="margin-top:12px">${TRANSIT[state.city].card}</div>
    <div class="row"><button class="btn alt" id="dlgCancel">Close</button><button class="btn alt" id="dlgOk" hidden>OK</button></div>`, ()=>{});
}

const TAB_LABELS = {
  en:{overview:"Overview", places:"Places", map:"Map", food:"Food", local:"Tips", guides:"Guides", go:"Transport", plan:"My day", itin:"Trip", rescue:"Rescue", poster:"Poster", pricewatch:"Price watch", missions:"Secrets", evening:"Evening", swap:"Local life", twin:"Travel twin", timemachine:"Time machine", swipe:"Swipe", deals:"Deals", tickets:"Tickets", saved:"Saved", group:"Friends", passport:"Passport", snaps:"Photos", journal:"Journal", tools:"Tools", chat:"Chat", inbox:"Bookings", homeway:"Way home", adventure:"Adventure", hoods:"Where to stay", etiquette:"Etiquette", scams:"Scam shield", dates:"Best dates", members:"Members", kit:"Kit", scan:"Translate", halal:"Prayer", pack:"Packing", money:"Expenses", quiz:"Quiz", biz:"Partners"},
  ar:{overview:"نظرة عامة", places:"الأماكن", map:"الخريطة", food:"الطعام", local:"نصائح", guides:"المرشدون", go:"التنقل", plan:"يومي", itin:"الرحلة", rescue:"إنقاذ", poster:"ملصق", pricewatch:"مراقبة الأسعار", missions:"أسرار", evening:"سهرة", swap:"حياة محلية", twin:"رفيق السفر", timemachine:"آلة الزمن", swipe:"اسحب", deals:"العروض", tickets:"التذاكر", saved:"المحفوظ", group:"الأصدقاء", passport:"الجواز", snaps:"الصور", journal:"اليوميات", inbox:"الحجوزات", homeway:"طريق العودة", adventure:"مغامرة قريبة", hoods:"أين أقيم", etiquette:"آداب محلية", scams:"درع الاحتيال", dates:"أفضل المواعيد", members:"للأعضاء", kit:"الأدوات", scan:"ترجمة", halal:"الصلاة", pack:"التجهيز", money:"المصاريف", quiz:"اختبار", biz:"الشركاء"}
};
const tabLabel = t => (TAB_LABELS[state.lang]||TAB_LABELS.en)[t] || TAB_LABELS.en[t] || t;
const T = k => (I18N[state.lang]||I18N.en)[k] || I18N.en[k] || k;
const arNote = () => state.lang==="ar" ? `<div class="tip" style="margin-bottom:16px" dir="rtl" lang="ar">الواجهة والمساعد الذكي باللغة العربية. بعض تفاصيل الأماكن ما زالت بالإنجليزية وستُترجم في النسخة الكاملة.</div>` : "";
const isClosed = (pid,ds) => !!ds && (CLOSED[pid]||[]).includes(new Date(ds+"T12:00").getDay());
const waLink = t => `https://wa.me/?text=${encodeURIComponent(t)}`;
function speak(text, lang){
  if (!("speechSynthesis" in window)){ toast("Audio isn’t supported on this device"); return; }
  stopSpeech(); const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 0.9; speechSynthesis.speak(u);
}
function tripText(){ return "My GuideMe City trip 🧭\n" + state.cart.map(t=>`• ${t.name} — ${DATA[t.city].name}, ${t.date||""}`).join("\n"); }
function planText(plan){ const c = city(); return `My day in ${c.name} (${plan.date||today}) 🧭\n` + plan.steps.map(s=>`${clock(9+s.start)} ${s.item.icon} ${s.item.name}`).join("\n") + `\nTotal: ${money(plan.spent,c.cur)}`; }
function revSummary(p){
  const LP = (typeof livePlace==="function") && livePlace(p); if (LP && LP.rating) return {r:Number(LP.rating).toFixed(1), n:LP.reviews||0, live:true};
  const s = seedOf(p.id), mine = state.reviews[p.id]||[], base = 4.3 + (s%7)/10, n = 180 + (s*7)%900;
  const r = (base*n + mine.reduce((a,x)=>a+x.r,0)) / (n + mine.length);
  return {r:Math.min(5,r).toFixed(1), n:n+mine.length};
}
function placeExtras(p){
  const t = CLIMATE[state.city][new Date().getMonth()], out = [];
  if (OUTDOOR.includes(p.id) && t>=35) out.push(`🌡️ <strong>Hot this month</strong> (around ${t}°C). Go before 10:00 or after 16:00 and carry water.`);
  else if (OUTDOOR.includes(p.id) && t<=9) out.push(`🧥 <strong>Cold this month</strong> (around ${t}°C). Bring a warm layer.`);
  if (CLOSED[p.id]) out.push(`🚫 <strong>Closed on ${CLOSED[p.id].map(d=>DAYS[d]).join(" and ")}.</strong>`);
  if (DRESS[p.id]) out.push(`👗 <strong>Dress and rules:</strong> ${DRESS[p.id]}`);
  if (PHOTO[p.id]) out.push(`📸 <strong>Photo spot:</strong> ${PHOTO[p.id]}`);
  const r = revSummary(p);
  return `<div class="extras">${p.gem?`<div><span class="pill gem">💎 Hidden gem</span></div>`:""}${out.map(x=>`<div>${x}</div>`).join("")}
    <div class="revrow"><span><span class="stars">★</span> <strong>${r.r}</strong> · ${r.n.toLocaleString("en")} reviews</span><button class="linkbtn" data-reviews="${p.id}">Read and write reviews</button></div></div>`;
}
function tzOffset(zone){
  try { const s = new Intl.DateTimeFormat("en-US",{timeZone:zone,timeZoneName:"shortOffset"}).formatToParts(new Date()).find(x=>x.type==="timeZoneName").value;
    const m = s.match(/GMT([+-]\d+)(?::(\d+))?/); return m ? (+m[1] + (m[2] ? Math.sign(+m[1])*(+m[2])/60 : 0)) : 0;
  } catch(e){ return {dubai:4,paris:1,istanbul:3}[state.city]; }
}
function prayerTimes(dt){
  const [lat,lng] = CENTRE[state.city], tz = tzOffset(TZ[state.city]), R = Math.PI/180, now = dt || new Date();
  const D = Date.UTC(now.getFullYear(),now.getMonth(),now.getDate(),12)/86400000 + 2440587.5 - 2451545;
  const g = (357.529+0.98560028*D)%360, q = (280.459+0.98564736*D)%360;
  const L = q + 1.915*Math.sin(g*R) + 0.020*Math.sin(2*g*R), e = 23.439 - 0.00000036*D;
  let RA = Math.atan2(Math.cos(e*R)*Math.sin(L*R), Math.cos(L*R))/R/15; RA = ((RA%24)+24)%24;
  const dec = Math.asin(Math.sin(e*R)*Math.sin(L*R))/R;
  let eqt = q/15 - RA; eqt = (((eqt+12)%24)+24)%24 - 12;
  const noon = 12 + tz - lng/15 - eqt;
  const T2 = a => Math.acos((-Math.sin(a*R) - Math.sin(dec*R)*Math.sin(lat*R)) / (Math.cos(dec*R)*Math.cos(lat*R)))/R/15;
  const asrAlt = Math.atan(1/(1+Math.tan(Math.abs(lat-dec)*R)))/R;
  return [["Fajr",noon-T2(18)],["Sunrise",noon-T2(0.833)],["Dhuhr",noon+1/60],["Asr",noon+T2(-asrAlt)],["Maghrib",noon+T2(0.833)],["Isha",noon+T2(17)]];
}
function memoryCard(){
  const allP = Object.entries(DATA).flatMap(([k,c])=>c.places.map(p=>({...p,k})));
  const visited = allP.filter(p=>state.stamps[p.id]);
  if (!visited.length) return `<div class="memory"><h3>🎞️ Trip memories</h3><p>Mark places as visited and your trip summary appears here, ready to share.</p></div>`;
  const cities = [...new Set(visited.map(p=>DATA[p.k].name))], km = (visited.length*2.4).toFixed(1);
  const text = `My GuideMe City trip ✈️\n${cities.join(" · ")}\n${visited.length} places visited: ${visited.map(p=>p.icon+" "+p.name).join(", ")}\nAbout ${km} km on foot 👣`;
  return `<div class="memory"><h3>🎞️ Trip memories</h3><div class="memicons">${visited.map(p=>`<span title="${esc(p.name)}">${p.icon}</span>`).join("")}</div>
    <div class="memstats"><div><b>${visited.length}</b><span>places</span></div><div><b>${cities.length}</b><span>${cities.length>1?"cities":"city"}</span></div><div><b>≈${km}</b><span>km walked (est.)</span></div><div><b>${state.points}</b><span>points</span></div></div>
    <div class="links">${ext(waLink(text),"Share on WhatsApp","gold")}</div></div>`;
}
function applyCustom(){
  state.custom.forEach(cp=>{ const C = DATA[cp.city]; if (!C || C.places.some(p=>p.id===cp.id)) return;
    const s = seedOf(cp.id), [la,ln] = CENTRE[cp.city];
    C.places.push({...cp, child:0, dur:1.5, x:30+s%40, y:25+(s*7)%30, peak:[12,16], best:"Any time", tip:"Recently added — be one of the first to review it."});
    GO[cp.id] = {lat:la+((s%9)-4)*0.004, lng:ln+((s%7)-3)*0.004, metro:"Ask the venue for the nearest station.", bus:"", taxi:`Ask for ${cp.name}.`, walk:""};
  });
  state.apps.filter(a=>a.status==="approved").forEach(a=>{ const C = DATA[a.city]; if (!C || C.guides.some(g=>g.id===a.id)) return;
    C.guides.push({id:a.id,icon:"🧑",name:a.name,gender:"",langs:{[a.lang]:"Fluent"},rate:a.rate,group:Math.max(1,Math.round(a.rate/3)),groupMax:8,rating:5.0,trips:0,focus:a.focus||"General tours",off:[],intro:`Hi, I’m ${a.name}. I’m new on GuideMe City and can’t wait to show you around ${C.name}.`});
  });
}
function viewKit(){
  const c = city(), K = KIT[state.city], m = new Date().getMonth(), pt = prayerTimes();
  const countries = ["Australia","Bangladesh","Canada","China","Egypt","France","Germany","India","Indonesia","Italy","Japan","Jordan","Kenya","Nigeria","Pakistan","Philippines","Russia","Saudi Arabia","South Africa","Spain","Sri Lanka","Turkey","United Kingdom","United States"];
  return `<h2 class="sec">Travel kit for ${c.name}</h2><p class="lead">Help on the ground: emergencies, getting in from the airport, phrases, tipping and what’s on.</p>
  <div class="kit">
    ${visaCard()}${converterCard()}${fairPriceCard()}${jetLagCard()}
    ${essentialsCard()}
    <section class="card sos"><h3>🆘 Emergency</h3><div class="sosrow">${K.emergency.map(([n,num],i)=>`<a class="btn ${i===0?"":"alt"}" href="tel:${num}">${n} · ${num}</a>`).join("")}</div>
      <div class="links">${ext(gFind("hospital near me"),"🏥 Nearest hospital")}${ext(gFind("pharmacy near me"),"💊 Nearest pharmacy")}</div>
      <label class="small" style="display:block;margin-top:12px">Your embassy<select id="embSel"><option value="">Choose your country…</option>${countries.map(x=>`<option ${x===state.embassy?"selected":""}>${x}</option>`).join("")}</select></label>
      ${state.embassy?`<div class="links">${ext(gFind(`Embassy of ${state.embassy} ${c.name}`),`🏛️ ${state.embassy} embassy in ${c.name}`,"")}</div>`:""}</section>
    <section class="card"><h3>✈️ Airport to city</h3>${K.airport.map(([ic,t,d])=>`<div class="krow"><span aria-hidden="true">${ic}</span><div><b>${t}</b><div class="small">${d}</div></div></div>`).join("")}<p class="small">Fares are approximate. Check before you travel.</p></section>
    <section class="card"><h3>🗣️ Phrasebook</h3>${K.phrases.list.map(([en,nat,tr],i)=>`<div class="phr"><div><div class="small">${en}</div><b lang="${K.phrases.lang.slice(0,2)}">${nat}</b><div class="small">${tr}</div></div><button class="btn alt" data-say="${i}" aria-label="Play ${esc(en)}">🔊</button></div>`).join("")}</section>
    <section class="card"><h3>💵 Tipping guide</h3>${K.tipping.map(([w,t])=>`<div class="krow"><span aria-hidden="true">•</span><div><b>${w}</b><div class="small">${t}</div></div></div>`).join("")}</section>
    <section class="card"><h3>🕌 Prayer times today</h3><div class="ptimes">${pt.map(([n,h])=>`<div><span class="small">${n}</span><b>${isFinite(h)?clock(h):"—"}</b></div>`).join("")}</div>
      <p class="small">Approximate times for central ${c.name}. Check a local mosque or an official app for exact times.</p>
      <div class="tip"><strong>Ramadan</strong> is expected to begin around 8 February 2027, depending on the moon sighting. Many attractions and restaurants change their hours during the month.</div></section>
    <section class="card"><h3>🎉 What’s on</h3>${K.events.map(ev=>`<div class="krow"><span aria-hidden="true">${ev.i}</span><div><b>${ev.n}</b> ${ev.months.includes(m)?'<span class="pill free">On now</span>':""}<div class="small">${ev.when} · ${ev.d}</div></div></div>`).join("")}<p class="small">Dates change every year. Check the official event sites.</p></section>
    <section class="card"><h3>📶 Stay connected</h3><p class="small" style="margin-top:0">${K.sim}</p>${[["1 GB","7 days",5],["5 GB","15 days",15],["20 GB","30 days",29]].map(([gb,days,usd])=>`<div class="phr"><div><b>${gb} · ${days}</b><div class="small">eSIM for ${c.name}</div></div><button class="btn" data-esim="${gb}">${money(usd,"USD")}</button></div>`).join("")}</section>
    <section class="card"><h3>📴 Offline mode</h3><p class="small" style="margin-top:0">Your tickets, day plans, passport and reviews are saved on this device, so they open even without internet.</p>
      <div class="krow"><span aria-hidden="true">${navigator.onLine?"🟢":"🔴"}</span><div><b>${navigator.onLine?"You’re online":"You’re offline"}</b><div class="small">${state.cart.length} tickets · ${Object.keys(state.plans).length} day plans · ${Object.keys(state.stamps).length} stamps saved</div></div></div>
      <button class="btn gold" id="saveOff" style="margin-top:12px">Save everything for offline</button> <button class="btn" id="offDl" style="margin-top:12px">⬇️ Download offline guide</button></section>
  </div>`;
}
function viewBiz(){
  const usd = state.bookings.reduce((a,b)=>a+(b.usd||0),0), pending = state.apps.filter(a=>a.status==="pending");
  const cityOpts = Object.entries(DATA).map(([k,c])=>`<option value="${k}" ${k===state.city?"selected":""}>${c.name}</option>`).join("");
  return `<h2 class="sec">For partners</h2><p class="lead">Guides apply here, hotels join the referral program, and you run everything from the admin dashboard.</p>
  <div class="stats">${[["Bookings",state.bookings.length],["Revenue",fmt(Math.round(usd),"USD")],["Your commission (10%)",fmt(Math.round(usd*0.1),"USD")],["Guide applications",pending.length+" pending"],["Partner hotels",state.hotels.length]].map(([k,v])=>`<div class="stat"><span>${k}</span><b>${v}</b></div>`).join("")}</div>
  <div class="kit">
    </div>${adminExtras()}<div class="kit"><section class="card"><h3>🧭 Become a guide</h3><p class="small" style="margin-top:0">Set your own price and days. We send you bookings and pay out weekly.</p>
      <div class="form">
        <label>Full name<input id="gaN" maxlength="40"></label>
        <label>City<select id="gaC">${cityOpts}</select></label>
        <label>Main language<select id="gaL">${ALL_LANGS.map(l=>`<option>${l}</option>`).join("")}</select></label>
        <label>Hourly rate (local currency)<input id="gaR" type="number" min="1" value="100"></label>
        <label class="full">What your tours focus on<input id="gaF" maxlength="60" placeholder="For example, street food or history"></label>
        <label class="full">Guide licence or ID<input id="gaID" type="file" accept="image/*,.pdf"></label>
      </div><button class="btn gold" id="guideApply" style="margin-top:12px">Send application</button>
      <p class="small">In this prototype the file stays on your device. The real app would upload it securely for review.</p></section>
    <section class="card"><h3>🏨 Hotel partners</h3><p class="small" style="margin-top:0">Recommend GuideMe City to your guests and earn 8% on every booking they make.</p>
      <div class="form"><label>Hotel name<input id="hoN" maxlength="50"></label><label>City<select id="hoC">${cityOpts}</select></label><label class="full">Contact email<input id="hoE" type="email"></label></div>
      <button class="btn gold" id="hotelApply" style="margin-top:12px">Join as a partner</button>
      ${state.hotels.length?`<div style="margin-top:14px">${state.hotels.map(h=>`<div class="krow"><span aria-hidden="true">🏨</span><div><b>${esc(h.name)}</b><div class="small">${DATA[h.city].name} · referral code <strong>${h.code}</strong></div></div></div>`).join("")}</div>`:""}</section>
    <section class="card wide"><h3>🛠️ Admin dashboard</h3>
      <h4>Guide applications</h4>${state.apps.length?state.apps.map((a,i)=>`<div class="phr"><div><b>${esc(a.name)}</b> <span class="pill ${a.status==="approved"?"free":a.status==="rejected"?"busy":""}">${a.status}</span><div class="small">${DATA[a.city].name} · ${a.lang} · ${fmt(a.rate,DATA[a.city].cur)}/h · ${esc(a.focus||"General tours")}</div></div>${a.status==="pending"?`<div style="display:flex;gap:6px"><button class="btn" data-approve="${i}">Approve</button><button class="btn alt" data-reject="${i}">Reject</button></div>`:""}</div>`).join(""):`<p class="small">No applications yet. Try the form above.</p>`}
      <h4>Add a new place</h4>
      <div class="form"><label>City<select id="npC">${cityOpts}</select></label><label>Name<input id="npN" maxlength="50"></label><label>Emoji icon<input id="npI" maxlength="4" value="📍"></label><label>Type<input id="npT" maxlength="20" value="Landmark"></label><label>Adult price (local currency, 0 for free)<input id="npP" type="number" min="0" value="0"></label><label>Opening hours<input id="npH" maxlength="40" value="9:00 – 18:00"></label><label class="full">Short description<input id="npD" maxlength="140"></label></div>
      <button class="btn gold" id="addPlace" style="margin-top:12px">Add place</button>
      <h4>Recent bookings</h4>${state.bookings.length?`<div class="tablewrap"><table><thead><tr><th>Booking</th><th>City</th><th>Date</th><th>Value</th></tr></thead><tbody>${state.bookings.slice(-10).reverse().map(b=>`<tr><td>${esc(b.name)}</td><td>${DATA[b.city].name}</td><td>${b.date||"—"}</td><td>${fmt(Math.round(b.usd),"USD")}</td></tr>`).join("")}</tbody></table></div>`:`<p class="small">No bookings yet. Confirm a booking in My tickets to see it here.</p>`}
    </section></div>`;
}

function project(pts){
  const ok = pts.filter(o=>isFinite(o.lat)&&isFinite(o.lng)); if (!ok.length) return;
  const cLat = ok.reduce((a,o)=>a+o.lat,0)/ok.length, cosL = Math.cos(cLat*Math.PI/180);
  const xs = ok.map(o=>o.lng*cosL), ys = ok.map(o=>o.lat);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const k = Math.min(76/Math.max(maxX-minX,1e-4), 44/Math.max(maxY-minY,1e-4));
  pts.forEach(o=>{ o.x = +(50 + (o.lng*cosL-(minX+maxX)/2)*k).toFixed(1); o.y = +(37 - (o.lat-(minY+maxY)/2)*k).toFixed(1); });
}
