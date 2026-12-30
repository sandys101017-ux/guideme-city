/* GuideMe City · Home page, cover photos, poster, price watch, missions, local life, travel twin, time machine, group room, booking inbox and more */
/* ---------- real city photos and the new home page ---------- */
const PHOTO_CAPS = {dubai:"📍 Dubai, UAE · Blue hour", paris:"📍 Paris, France · Golden hour", tokyo:"📍 Tokyo, Japan · Mount Fuji at dusk", istanbul:"📍 Istanbul, Türkiye · Sunset on the Bosphorus"};
const TAGLINES = {dubai:"Desert gold, skyline glow", paris:"Golden hour, every hour", tokyo:"Neon nights, ancient calm", istanbul:"Where two continents meet"};
SCENES.forEach(sc=>{ if (PHOTO_CAPS[sc.k]) sc.cap = PHOTO_CAPS[sc.k]; });
const photoKey = k => PHOTOS[k] ? k : (DATA[k] && PHOTOS[String(DATA[k].name).toLowerCase()] ? String(DATA[k].name).toLowerCase() : null);
const photoFor = k => (typeof COVERS!=="undefined" && COVERS[k]) || (photoKey(k) ? PHOTOS[photoKey(k)] : "") || googleCover(k);
const FEATURES = [["AI Concierge","Describe your trip in a sentence and get a polished day-by-day itinerary.","aiFab2"],["Day Planner","Build and save plans that follow you from phone to laptop.","plan"],["Travel Kit","Currency converter, phrasebook, tipping rules and emergency numbers.","kit"],["Travel Passport","Collect a stamp for every city you explore.","passport"]];
function destCard(n, co){
  const k = co.cities[0], c = DATA[k]; if (!c) return "";
  const ph = photoFor(k), pk = photoKey(k), tag = TAGLINES[pk] || co.blurb || c.blurb || "";
  return `<button class="dcard" data-country="${esc(n)}">${ph ? `<img src="${ph}" alt="" loading="lazy">` : `<span class="dscene" aria-hidden="true">${sceneCached({k, ph:phaseOf(cityHour(k).h), iso:co.iso, land:"", uid:"d"+k})}</span>`}<span class="dscrim" aria-hidden="true"></span>
    <span class="dtext"><span class="dmeta">${flagOf(co.iso)} ${esc(n)}</span><span class="dname">${esc(c.name)}</span><span class="dtag">${esc(tag)}</span>${co.gen?'<span class="pill gem">✨ AI guide</span>':""}${co.cities.length>1?`<span class="small">+ ${co.cities.slice(1).map(x=>esc(DATA[x].name)).join(", ")}</span>`:""}</span></button>`;
}
function renderHome(){
  const st = state.genStatus, busy = st && st.status==="loading";
  const status = !st ? "" : busy
    ? `<div class="gencard" role="status"><div><b>✨ Building your guide to ${esc(st.q)}</b><div id="genProg">${genProgress(st.chars||0)}</div><p class="small" style="margin:0">Usually ready in about 15 seconds.</p></div><button class="btn alt" id="genStop">Stop</button></div>`
    : `<div class="gencard err" role="alert"><div><b>${esc(st.msg)}</b></div><button class="btn" id="genRetry">Try again</button></div>`;
  const hasJapan = Object.values(COUNTRIES).some(co=>co.iso==="JP");
  const dests = Object.entries(COUNTRIES).map(([n,co])=>destCard(n,co)).join("") + (hasJapan ? "" : `<button class="dcard" data-dest="Tokyo"><img src="${PHOTOS.tokyo}" alt="" loading="lazy"><span class="dscrim" aria-hidden="true"></span><span class="dtext"><span class="dmeta">🇯🇵 Japan</span><span class="dname">Tokyo</span><span class="dtag">${TAGLINES.tokyo}</span><span class="pill">⚡ Build guide</span></span></button>`);
  $("#home").innerHTML = `<section class="homehero hbanner hero2">${homeBg()}<div class="hh-text">${homeHello()}
      <p class="eyebrow">${T("eyebrow")}</p>
      ${heroH1()}
      <p class="hsub">${T("hsub")}</p>${heroStats()}
      <div class="searchbox"><input id="destQ" type="search" placeholder="${T("searchPh")}" autocomplete="off" aria-label="Search a country or city" aria-controls="suggest" value="${esc(state.homeQ||"")}" ${busy?"disabled":""}><button class="btn alt" id="surpriseBtn" aria-label="Surprise me with a destination" title="Surprise me" ${busy?"disabled":""}>🎲</button>${MIC?`<button class="btn alt mic" id="micBtn" aria-label="Search by voice" ${busy?"disabled":""}>🎙️</button>`:""}<button class="btn gold" id="destGo" ${busy?"disabled":""}>${T("search")}</button><div class="suggest" id="suggest" role="listbox" hidden></div></div>
      ${status}${marquee(busy)}</div>
      <button class="scrollcue" data-scrollcue="1" aria-label="Scroll to destinations"><span>Explore</span><b aria-hidden="true">↓</b></button></section>
    <div style="height:18px"></div>${remindersHTML()}${widgetsHTML()}${recentHTML()}${a2hsCard()}${profileCta()}
    <section class="dsec"><h2 class="sec2">${T("dests")}</h2><p class="lead">${T("destsSub")}</p><div class="destgrid">${dests}</div>${Object.keys(DATA).length>1?compareCta():""}</section>
    <section class="globesec"><div class="globewrap">${reduceMotion()?"":`<div class="orbit" aria-hidden="true"><span class="oplane"><svg viewBox="-34 -26 68 52" width="36" height="28"><path d="${PLANE_D}" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="1"/></svg></span></div>`}<canvas id="globe" role="img" aria-label="Spinning globe showing ready destinations"></canvas><div class="globecap" id="globeCap"></div></div>
      <div><h2 class="sec2">${T("whereNext")}</h2><p class="lead">${T("popularSub")}</p><div class="ptiles">${POPULAR.filter(n=>!COUNTRIES[n]).map(n=>`<button class="ptile" data-dest="${esc(n)}" style="--h:${(seedOf(n)*37)%360}" ${busy?"disabled":""}><span class="pflag" aria-hidden="true">${flagOf(isoOf(n))}</span><b>${esc(n)}</b><span class="small">⚡ Build guide</span></button>`).join("")}</div></div></section>
    <section class="feats"><div class="featgrid">${FEATURES.map(([t,d,a],i)=>`<button class="feat" ${a==="aiFab2"?'id="aiFab2"':`data-qsgo="${a}"`}><span class="fnum">0${i+1}</span><b>${t}</b><span class="small">${d}</span></button>`).join("")}</div></section>
    <p class="note">New guides are written by Claude from its general knowledge. Check prices, opening hours and entry rules on official sites before you travel.</p>`;
  const inp = $("#destQ"), box = $("#suggest");
  const show = () => { const q = inp.value.trim().toLowerCase(); state.homeQ = inp.value;
    if (!q){ box.hidden = true; return; }
    const cities = Object.entries(DATA).filter(([k,c])=>c.name.toLowerCase().includes(q)).map(([k,c])=>{ const co = countryOf(k)||{}; return {label:c.name, sub:co.name||"", v:c.name, f:flagOf(co.iso)}; });
    const ctry = COUNTRY_LIST.filter(x=>x.name.toLowerCase().includes(q)).sort((a,b)=>a.name.toLowerCase().indexOf(q)-b.name.toLowerCase().indexOf(q)).map(x=>({label:x.name, sub:COUNTRIES[x.name]?"Ready":"Instant guide", v:x.name, f:flagOf(x.iso)}));
    const list = [...cities, ...ctry].slice(0,8);
    box.innerHTML = (list.length ? list : [{label:`Search “${inp.value.trim()}”`, sub:"Build a guide", v:inp.value.trim(), f:"🔎"}]).map(o=>`<button role="option" data-dest="${esc(o.v)}"><span aria-hidden="true">${o.f}</span><b>${esc(o.label)}</b><span class="small">${esc(o.sub)}</span></button>`).join("");
    box.hidden = false; const f0 = list[0]; if (f0){ const ck = Object.keys(DATA).find(k=>DATA[k].name===f0.v); globeTo(ck ? (countryOf(ck)||{}).iso : isoOf(f0.v)); } };
  inp.oninput = show; inp.onfocus = show;
  startGlobe(); rotatePlaceholder(); startHomeScenes(); wireCarousels(); wowHome(); if (st && st.q) globeTo(isoOf(st.q));
  document.querySelectorAll("#home .dcard, #home .ptiles [data-dest], #home .mchip").forEach(b=>b.onmouseenter = () => globeTo(b.dataset.country ? (COUNTRIES[b.dataset.country]||{}).iso : isoOf(b.dataset.dest)));
  inp.onkeydown = e => { if (e.key==="Enter"){ e.preventDefault(); box.hidden = true; go(inp.value); } if (e.key==="Escape") box.hidden = true; };
}

/* ---------- city cover photos: your own uploads and Google photos via the live server ---------- */
let COVERS = {}, coverDbP = null;
function coverDB(){ return coverDbP || (coverDbP = new Promise((res,rej)=>{ try { const r = indexedDB.open("guideme-covers",1); r.onupgradeneeded = () => r.result.createObjectStore("covers"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch(e){ rej(e); } })); }
async function coverTx(mode, fn){ const db = await coverDB(); return new Promise((res,rej)=>{ const tx = db.transaction("covers", mode), st = tx.objectStore("covers"), req = fn(st); tx.oncomplete = () => res(req ? req.result : undefined); tx.onerror = () => rej(tx.error); }); }
async function loadCovers(){ try { const db = await coverDB(); await new Promise(res=>{ const tx = db.transaction("covers","readonly"), st = tx.objectStore("covers"), c = st.openCursor(); c.onsuccess = () => { const cur = c.result; if (cur){ COVERS[cur.key] = cur.value; cur.continue(); } else res(); }; c.onerror = () => res(); }); if (Object.keys(COVERS).length && state.screen!=="auth") render(); } catch(e){} }
async function setCover(k, file){
  try { const im = await readImage(file); COVERS[k] = im.src; await coverTx("readwrite", st=>st.put(im.src, k)); render(); toast("Cover photo saved 📷"); }
  catch(e){ toast("That photo couldn’t be used. Try a JPG or PNG."); }
}
async function removeCover(k){ delete COVERS[k]; try { await coverTx("readwrite", st=>st.delete(k)); } catch(e){} render(); toast("Cover photo removed"); }
const googleCover = k => { const g = state.cityPhotos && state.cityPhotos[k]; return g && g.name && apiBase() && LIVE.ok!==false ? `${apiBase()}/api/photo?name=${encodeURIComponent(g.name)}&w=1600` : ""; };
const coverSource = k => COVERS[k] ? "you" : photoKey(k) ? "built" : googleCover(k) ? "google" : "";
async function liveCityPhoto(k){
  if (!apiBase() || LIVE.ok===false || !DATA[k] || photoKey(k)) return;
  const cur = state.cityPhotos[k]; if (cur && Date.now() - cur.at < 7*864e5) return;
  const c = DATA[k], co = countryOf(k)||{}, [la,ln] = CENTRE[k] || [null,null];
  try { const r = await liveGet(`/api/place?q=${encodeURIComponent(`${c.name} ${co.name||""} skyline`)}${la!=null?`&lat=${la}&lng=${ln}`:""}`);
    const ph = r && r.found && r.photos && r.photos[0];
    if (ph){ state.cityPhotos[k] = {name:ph.name, credit:(ph.attributions||[]).map(a=>a.name).filter(Boolean).join(", "), at:Date.now()}; save(); if (state.screen!=="auth" && !(document.activeElement && /input|select|textarea/i.test(document.activeElement.tagName))) render(); }
  } catch(e){}
}
function coverControls(k){
  const src = coverSource(k), g = state.cityPhotos[k];
  return `<div class="covertools">${src==="google" && g ? `<span class="gcredit">Photo${g.credit?`: ${esc(g.credit)}`:""} · Google</span>` : ""}
    <label class="coverbtn">📷 ${src==="you" ? "Change cover" : "Use my own photo"}<input type="file" id="coverFile" accept="image/*"></label>${src==="you" ? `<button class="coverbtn" id="coverDel">Remove</button>` : ""}</div>`;
}

/* ---------- profile button ---------- */
function profileBtnHTML(){
  const p = state.profile || {}, nm = p.name || (ACC.me && ACC.me.name) || "", ini = initials(nm), first = String(nm).trim().split(/\s+/)[0] || "";
  if (!nm) return `<span class="av av-empty" aria-hidden="true">👤</span><span class="avname">Profile</span>`;
  return `<span class="av ${state.gold?"av-gold":""}" aria-hidden="true">${esc(ini || p.emoji || "🙂")}</span><span class="avname">${esc(first)}</span><span class="avchev" aria-hidden="true">▾</span>`;
}

/* ===================== new features: posters, price watch, secrets, evenings, life swaps, twins, time machine, rescue ===================== */
const backLink = () => `<button class="linkbtn backlink" data-subtab="overview">← ${esc(city().name)} overview</button>`;

/* ---------- trip poster ---------- */
function viewPoster(){
  const k = state.city, c = city(), mode = state.posterMode || (state.plans[k] && state.plans[k].steps.length ? "day" : "passport"), fmtK = state.posterFmt || "post";
  return `${backLink()}<h2 class="sec">Trip poster</h2><p class="lead">An Instagram-ready picture of your plan or your passport — post it, share it, keep it.</p>
    <div class="toolbar" role="group" aria-label="What to show">${[["day","🗓️ My day"],["trip","🧳 Trip plan"],["passport","🛂 Passport"]].map(([m,l])=>`<button class="toggle" data-pmode="${m}" aria-pressed="${m===mode}">${l}</button>`).join("")}<span style="flex:1"></span>${[["post","Post 4:5"],["story","Story 9:16"]].map(([f,l])=>`<button class="toggle" data-pfmt="${f}" aria-pressed="${f===fmtK}">${l}</button>`).join("")}</div>
    <div class="posterwrap"><canvas id="posterCv" width="1080" height="${fmtK==="story"?1920:1350}" role="img" aria-label="Poster preview"></canvas></div>
    <div class="links" style="justify-content:center;margin-top:14px"><button class="btn gold" id="posterDl">⬇️ Save poster</button>${ext(waLink(`My ${mode==="passport"?"travel passport":"plan for "+c.name} ✈️ — made with GuideMe City`),"Share on WhatsApp")}</div>`;
}
function drawPoster(){
  const cv = $("#posterCv"); if (!cv) return; const x = cv.getContext("2d"); if (!x) return;
  const k = state.city, c = city(), co = countryOf(k)||{}, W = cv.width, H = cv.height, mode = state.posterMode || (state.plans[k] && state.plans[k].steps.length ? "day" : "passport");
  const gold = x.createLinearGradient(0,0,W,0); gold.addColorStop(0,"#e9b452"); gold.addColorStop(1,"#f6d480");
  const finish = img => {
    x.fillStyle = "#060d1a"; x.fillRect(0,0,W,H);
    if (img){ const iw = img.naturalWidth, ih = img.naturalHeight, r = Math.max(W/iw, H*0.62/ih); x.drawImage(img, (W-iw*r)/2, 0, iw*r, ih*r); }
    const g = x.createLinearGradient(0,H*0.15,0,H*0.62); g.addColorStop(0,"rgba(6,13,26,.1)"); g.addColorStop(1,"rgba(6,13,26,1)"); x.fillStyle = g; x.fillRect(0,0,W,H);
    x.fillStyle = gold; x.font = "700 30px Manrope, Arial, sans-serif"; x.fillText(mode==="passport" ? "MY TRAVEL PASSPORT" : mode==="trip" ? "MY TRIP TO" : "MY DAY IN", 72, H*0.34);
    x.fillStyle = "#f5f1ea"; x.font = "600 120px 'Plus Jakarta Sans', Arial, sans-serif"; x.fillText(mode==="passport" ? ((state.profile&&state.profile.name)||"Traveller").slice(0,12) : c.name.slice(0,12), 66, H*0.34+120);
    x.font = "500 34px Manrope, Arial, sans-serif"; x.fillStyle = "rgba(245,241,234,.75)"; x.fillText(mode==="passport" ? `${visitedIsos().size} countries · ${Object.keys(state.stamps).length} places · ${state.points.toLocaleString("en")} points` : `${co.flag||""} ${co.name||""} · ${new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})}`, 72, H*0.34+180);
    let y = H*0.34+270;
    if (mode==="passport"){
      const all = Object.entries(DATA).flatMap(([kk,cc])=>cc.places.filter(p=>state.stamps[p.id]).map(p=>({p,kk})));
      const items = all.length ? all.slice(0, 12) : c.places.slice(0,6).map(p=>({p,kk:k,locked:true}));
      items.forEach((it,i)=>{ const col = i%3, row = Math.floor(i/3), cx = 72+col*320, cy = y+row*170;
        x.strokeStyle = it.locked ? "rgba(245,241,234,.25)" : "#e9b452"; x.lineWidth = 4; x.setLineDash(it.locked?[10,8]:[]); x.beginPath(); x.arc(cx+70, cy+60, 64, 0, Math.PI*2); x.stroke(); x.setLineDash([]);
        x.font = "64px 'Noto Color Emoji', sans-serif"; x.globalAlpha = it.locked ? .35 : 1; x.textAlign = "center"; x.fillText(it.p.icon, cx+70, cy+82); x.globalAlpha = 1;
        x.font = "600 22px Manrope, Arial, sans-serif"; x.fillStyle = "#f5f1ea"; x.fillText(shortName(it.p.name).slice(0,18), cx+70, cy+152); x.textAlign = "left"; });
    } else {
      const steps = mode==="trip" && state.itin[k] ? state.itin[k].days.flatMap((d,j)=>[{hdr:`Day ${j+1}`}, ...d.steps.filter(s=>s.kind==="place").slice(0,3)]) : ((state.plans[k]||{}).steps||[]);
      if (!steps.length){ x.font = "500 36px Manrope, Arial, sans-serif"; x.fillStyle = "#f5f1ea"; x.fillText("Plan your day in GuideMe City to fill this poster ✨", 72, y); }
      steps.slice(0, mode==="trip" ? 14 : 8).forEach(s=>{ if (y > H-200) return;
        if (s.hdr){ x.fillStyle = gold; x.font = "700 30px Manrope, Arial, sans-serif"; x.fillText(s.hdr.toUpperCase(), 72, y); y += 52; return; }
        x.fillStyle = gold; x.font = "700 34px Manrope, Arial, sans-serif"; x.fillText(clock(9+s.start), 72, y);
        x.font = "40px 'Noto Color Emoji', sans-serif"; x.fillText(s.item.icon, 210, y+2);
        x.fillStyle = "#f5f1ea"; x.font = "600 40px 'Plus Jakarta Sans', Arial, sans-serif"; x.fillText(shortName(s.item.name).slice(0,26), 270, y);
        x.strokeStyle = "rgba(245,241,234,.15)"; x.lineWidth = 2; x.beginPath(); x.moveTo(72, y+28); x.lineTo(W-72, y+28); x.stroke(); y += 84; });
    }
    x.fillStyle = gold; x.fillRect(72, H-130, 90, 6);
    x.fillStyle = "#f5f1ea"; x.font = "600 44px 'Plus Jakarta Sans', Arial, sans-serif"; x.fillText("GuideMe.City", 72, H-70);
    x.fillStyle = "rgba(245,241,234,.7)"; x.font = "500 26px 'Plus Jakarta Sans', Arial, sans-serif"; x.textAlign = "right"; x.fillText("Plan yours free ✈️", W-72, H-72); x.textAlign = "left";
  };
  const src = photoFor(k);
  if (!src || mode==="passport" && !src){ finish(null); return; }
  const img = new Image(); if (/^https?:/.test(src)) img.crossOrigin = "anonymous"; img.onload = () => finish(img); img.onerror = () => finish(null); img.src = src;
}

/* ---------- price watch ---------- */
function viewPriceWatch(){
  const W = state.watches || [], k0 = state.city, c0 = city();
  const months = Array.from({length:12},(_,i)=>{ const d = new Date(); d.setDate(1); d.setMonth(d.getMonth()+i); return {v:`${d.getFullYear()}-${pad(d.getMonth()+1)}`, l:d.toLocaleDateString("en-GB",{month:"long",year:"numeric"})}; });
  const typical = k => { const L = localOf(k); if (!L || !L.stay) return null; const nums = L.stay.flatMap(s=>String(s[2]).replace(/,/g,"").match(/\d+/g)||[]).map(Number).filter(n=>n>0); return nums.length ? [Math.min(...nums), Math.max(...nums)] : null; };
  return `${backLink()}<h2 class="sec">Price watch</h2><p class="lead">Tell us your dream deal — like “Dubai in February, under $400 a night” — and we’ll ping you when prices drop.</p>
    <div class="kit"><section class="card"><h3>🔔 New watch</h3>
      <label class="field">City<select id="pwC">${Object.keys(DATA).map(k=>`<option value="${k}" ${k===k0?"selected":""}>${esc(DATA[k].name)}</option>`).join("")}</select></label>
      <label class="field">When<select id="pwM">${months.map(m=>`<option value="${m.v}">${m.l}</option>`).join("")}</select></label>
      <div class="exrow" style="margin-top:12px"><input id="pwP" type="number" min="1" placeholder="Max per night" aria-label="Maximum price per night"><select id="pwCur" aria-label="Currency">${curCodes().map(x=>`<option ${x===homeCur()?"selected":""}>${x}</option>`).join("")}</select></div>
      <button class="btn gold block" id="pwAdd">Start watching</button></section>
    <section class="card"><h3>👀 Your watches</h3>${W.length ? W.map((w,i)=>{ const c = DATA[w.k]; if (!c) return ""; const ty = typical(w.k), tyH = ty ? [toCur(ty[0], c.cur, w.cur), toCur(ty[1], c.cur, w.cur)] : null;
        const ml = new Date(w.m+"-15T12:00").toLocaleDateString("en-GB",{month:"long",year:"numeric"}), din = w.m+"-15", dout = addDays(din,3);
        const status = w.hit ? `<span class="pill free">🎉 Found ${fmt(w.hit,w.cur)}</span>` : tyH ? (w.max < tyH[0] ? `<span class="pill busy">Below usual prices — may take a while</span>` : `<span class="pill free">Good chance — usual from ${fmt(Math.round(tyH[0]),w.cur)}</span>`) : `<span class="pill">Watching</span>`;
        return `<div class="pwrow"><div><b>${esc(c.name)} · ${ml}</b><div class="small">Under ${fmt(w.max,w.cur)} a night · ${w.checked?`checked ${esc(w.checked)}`:"not checked yet"}</div><div>${status}</div></div>
          <div class="sbtns">${ext(`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(c.name)}&checkin=${din}&checkout=${dout}&group_adults=2&no_rooms=1&order=price`,"See prices")}<button class="xbtn" data-pwdel="${i}" aria-label="Stop watching">×</button></div></div>`; }).join("") : `<p class="small">No watches yet.</p>`}
      <p class="small" style="margin-bottom:0">${LIVE.ok && LIVE.health && LIVE.health.hotels ? "Live hotel prices are checked each time you open the app." : "Automatic checks start once your live data server is connected to a hotel partner. Until then, “See prices” opens Booking.com sorted by price."}</p></section></div>`;
}
async function priceWatchTick(){
  if (!apiBase() || !LIVE.ok || !(LIVE.health && LIVE.health.hotels)) return;
  for (const w of (state.watches||[])){ const c = DATA[w.k]; if (!c) continue;
    try { const r = await liveGet(`/api/hotels?city=${encodeURIComponent(c.name)}&checkin=${w.m}-15&checkout=${addDays(w.m+"-15",3)}&currency=${w.cur}`); w.checked = today;
      if (r && r.min && r.min <= w.max && !w.hit){ w.hit = Math.round(r.min); notify(`Price drop: ${c.name}`, `${fmt(w.hit,w.cur)} a night — under your ${fmt(w.max,w.cur)} target`); } } catch(e){} }
  save();
}

/* ---------- secret city missions ---------- */
const SECRETS = {
  dubai:[{e:"☕",t:"Hidden courtyard café",name:"XVA Café, Al Fahidi",hint:"A calm art-hotel courtyard in the old wind-tower quarter.",task:"Order a mint lemonade in the courtyard.",lat:25.2632,lng:55.2993},
    {e:"🌅",t:"Secret viewpoint",name:"Al Seef boardwalk at sunrise",hint:"An old-style creek promenade that’s empty at dawn.",task:"Watch the abras start their day.",lat:25.2551,lng:55.3058},
    {e:"🎯",t:"Local challenge",name:"The two-dirham crossing",hint:"Cross the creek by abra and back for under 3 AED.",task:"Ride an abra both ways.",lat:25.2632,lng:55.2970}],
  paris:[{e:"☕",t:"Hidden café",name:"Café des Deux Moulins, Montmartre",hint:"The café from the film Amélie, on Rue Lepic.",task:"Try the crème brûlée.",lat:48.8848,lng:2.3335},
    {e:"🌆",t:"Secret viewpoint",name:"Galeries Lafayette rooftop",hint:"A free terrace above the department store with Opéra and Eiffel views.",task:"Spot the Eiffel Tower and the Opéra in one photo.",lat:48.8738,lng:2.3320},
    {e:"🎯",t:"Local challenge",name:"Order in French",hint:"Buy breakfast at a boulangerie without using English.",task:"Say “Bonjour, un croissant, s’il vous plaît”.",lat:null,lng:null}],
  istanbul:[{e:"☕",t:"Hidden café",name:"Mandabatmaz, Beyoğlu",hint:"A tiny coffee spot in an alley off İstiklal, famous for thick Turkish coffee.",task:"Have a Turkish coffee the local way.",lat:41.0336,lng:28.9776},
    {e:"🌅",t:"Secret viewpoint",name:"Pierre Loti Hill",hint:"A hilltop tea garden over the Golden Horn, reached by cable car.",task:"Drink a tea while the sun sets.",lat:41.0547,lng:28.9338},
    {e:"🎯",t:"Local challenge",name:"Simit on the Galata Bridge",hint:"Grab a sesame simit and walk the bridge at sunset among the fishermen.",task:"Share your simit with the gulls.",lat:41.0200,lng:28.9733}]
};
const secretsOf = k => SECRETS[k] || state.secretsAI[k] || null;
let SEC_BUSY = false;
function viewMissions(){
  const k = state.city, c = city(), S = secretsOf(k), stamps = c.places.filter(p=>state.stamps[p.id]).length;
  const head = `${backLink()}<h2 class="sec">Secret city missions</h2><p class="lead">Hidden cafés, secret viewpoints and local challenges. Each one unlocks as you explore — mark places visited, or check in when you’re close.</p>`;
  if (!S) return head + `<div class="empty"><p style="font-size:2.4rem;margin:0">🗝️</p><p>Find the secret spots of ${esc(c.name)}.</p><button class="btn gold" id="secGen" ${SEC_BUSY?"disabled":""}>${SEC_BUSY?"Searching…":"✨ Find secrets"}</button></div>`;
  return head + `<div class="secgrid">${S.map((s,i)=>{ const key = k+"|"+i, open = stamps >= i+1 || state.secretsOpen[key], done = state.secretsDone[key];
    return `<article class="secret ${open?"open":""} ${done?"done":""}"><span class="secem" aria-hidden="true">${open?esc(s.e):"🔒"}</span><div class="sectxt"><div class="small">${esc(s.t)}</div>
      ${open ? `<b>${esc(s.name)}</b><p>${esc(s.hint)}</p><div class="small">🎯 ${esc(s.task)}</div>
        <div class="links">${s.lat!=null?ext(`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}&travelmode=walking`,"Walk there ↗"):""}${done?`<span class="pill free">Completed ✓ +40</span>`:`<button class="btn gold" data-secdone="${key}">I did it!</button>`}</div>`
      : `<b class="blurtxt">Hidden spot</b><p class="small">Visit ${i+1} ${i?"places":"place"} in ${esc(c.name)} to unlock (${stamps}/${i+1}).</p><div class="links">${s.lat!=null?`<button class="btn alt" data-secnear="${key}">📍 I’m nearby</button>`:""}<button class="btn alt" data-secpeek="${key}" ${state.points<50?"disabled":""}>Peek for 50 pts</button></div>`}</div></article>`; }).join("")}</div>`;
}
async function genSecrets(){
  const k = state.city, c = city(), co = countryOf(k)||{}, sample = await getSample(); if (!sample){ toast("Finding secrets needs Claude or your live data server."); return; }
  SEC_BUSY = true; render();
  try { const r = await sample(`List 3 real, lesser-known spots for travellers in ${c.name}, ${co.name||""}: one hidden café, one secret viewpoint and one fun local challenge. Reply with ONLY minified JSON: [{"e":"emoji","t":"Hidden café or Secret viewpoint or Local challenge","name":"real place name","hint":"max 18 words","task":"a small fun task, max 12 words","lat":number or null,"lng":number or null}]${state.lang==="ar"?" Write hint and task in Arabic.":""}`, {modelTier:"quick"});
    const t = r.text, a = t.indexOf("["), b = t.lastIndexOf("]"); const arr = a>=0 ? JSON.parse(t.slice(a,b+1)) : null;
    if (Array.isArray(arr) && arr.length){ state.secretsAI[k] = arr.slice(0,3).map(x=>({e:x.e||"🗝️", t:x.t||"Secret", name:x.name||"", hint:x.hint||"", task:x.task||"", lat:isFinite(+x.lat)&&x.lat!==null?+x.lat:null, lng:isFinite(+x.lng)&&x.lng!==null?+x.lng:null})); save(); } }
  catch(e){ toast("Couldn’t find secrets right now. Try again."); }
  SEC_BUSY = false; render();
}
function secretNear(key){
  const [k,i] = key.split("|"), s = (secretsOf(k)||[])[+i]; if (!s || s.lat==null) return;
  if (!navigator.geolocation){ toast("Location isn’t available on this device."); return; }
  toast("Checking where you are…");
  navigator.geolocation.getCurrentPosition(pos=>{ const d = km(pos.coords.latitude, pos.coords.longitude, s.lat, s.lng);
    if (d < 0.4){ state.secretsOpen[key] = true; save(); render(); confetti(); toast("🗝️ Unlocked — you found it!"); } else toast(`You’re ${d<10?d.toFixed(1):Math.round(d)} km away. Get within 400 m to unlock.`); },
    err=>toast(err.code===1?"Location access is blocked here.":"Couldn’t find your location."), {timeout:10000});
}
/* ---------- surprise my evening ---------- */
let EVE = null, EVE_BUSY = false;
const MOODS_E = [["romantic","💕","Romantic"],["adventure","🎢","Adventurous"],["chill","😌","Chill"],["foodie","🍜","Foodie"],["local","🏘️","Like a local"]];
function viewEvening(){
  const c = city(), b = state.eveBudget || "mid", m = state.eveMood || "romantic";
  let out = `${backLink()}<h2 class="sec">Surprise my evening</h2><p class="lead">Pick a budget and a mood. We plan a mystery night out — and reveal it one stop at a time.</p>
    <div class="card"><div class="small" style="font-weight:700">Budget</div><div class="chips" style="margin-top:6px">${[["low","💸 Easy on the wallet"],["mid","💰 Mid-range"],["treat","💎 Treat myself"]].map(([v,l])=>`<button class="toggle" data-ebudget="${v}" aria-pressed="${v===b}">${l}</button>`).join("")}</div>
      <div class="small" style="font-weight:700;margin-top:14px">Mood</div><div class="chips" style="margin-top:6px">${MOODS_E.map(([v,e,l])=>`<button class="toggle" data-emood="${v}" aria-pressed="${v===m}">${e} ${l}</button>`).join("")}</div>
      <button class="btn gold block" id="eveGo" ${EVE_BUSY?"disabled":""}>${EVE_BUSY?"Planning your surprise…":"🎁 Surprise me"}</button></div>`;
  if (EVE && EVE.k===state.city){
    out += `<div class="evestops">${EVE.stops.map((s,i)=> i < EVE.shown ? `<article class="evecard open"><span class="evenum">${i+1}</span><div><div class="small">${esc(s.time)}</div><b>${esc(s.icon||"✨")} ${esc(s.name)}</b><p>${esc(s.why||"")}</p>${s.cost?`<span class="pill">${esc(s.cost)}</span>`:""}
        <div class="links">${ext(gFind(s.name+", "+c.name),"Directions ↗")}</div></div></article>` : `<button class="evecard closed" ${i===EVE.shown?'id="eveReveal"':"disabled"}><span class="evenum">${i+1}</span><b>${i===EVE.shown?"Tap to reveal stop "+(i+1)+" 🎁":"🔒 Mystery stop"}</b></button>`).join("")}</div>
      ${EVE.shown >= EVE.stops.length ? `<div class="links" style="justify-content:center"><button class="btn alt" id="eveGo">🔄 Another surprise</button>${ext(waLink(`My mystery night in ${c.name} 🎁\n`+EVE.stops.map(s=>`${s.time} ${s.name}`).join("\n")),"Share")}</div>` : ""}`;
  }
  return out;
}
async function buildEvening(){
  const k = state.city, c = city(), b = state.eveBudget || "mid", m = state.eveMood || "romantic", lvl = {low:1, mid:2, treat:4}[b];
  const sample = await getSample(); EVE_BUSY = true; render();
  if (sample){ try { const r = await sample(`Plan a 3-stop evening in ${c.name} for a ${m} mood on a ${b==="low"?"small":b==="mid"?"medium":"generous"} budget, starting around 18:00. Use real, well-known places. Known places: ${JSON.stringify(c.places.map(p=>p.name))}. Restaurants: ${JSON.stringify(c.food.map(f=>f.name))}. Reply with ONLY minified JSON: [{"time":"18:00","icon":"emoji","name":"place","why":"max 18 words","cost":"rough cost with currency"}]${state.lang==="ar"?" Write why in Arabic.":""}`, {modelTier:"quick"});
      const t = r.text, a = t.indexOf("["), z = t.lastIndexOf("]"), arr = a>=0 ? JSON.parse(t.slice(a,z+1)) : null;
      if (Array.isArray(arr) && arr.length >= 2){ EVE = {k, stops:arr.slice(0,4), shown:0}; EVE_BUSY = false; render(); return; } } catch(e){} }
  const eveP = c.places.filter(p=>p.evening || /sunset|evening|night|dark|dusk/i.test(p.best) || p.type==="Show");
  const p1 = (eveP.length ? eveP : c.places)[Math.floor(Math.random()*Math.max(1,(eveP.length||c.places.length)))];
  const foods = c.food.slice().sort((a,z)=>Math.abs(a.level-lvl)-Math.abs(z.level-lvl)), f = foods[Math.floor(Math.random()*Math.min(2,foods.length))];
  const walk = c.places.filter(p=>OUTDOOR.includes(p.id) && p!==p1)[0] || c.places.find(p=>p!==p1);
  EVE = {k, shown:0, stops:[
    {time:"18:00", icon:p1.icon, name:p1.name, why:p1.tip || p1.desc, cost:p1.adult ? money(p1.adult, c.cur) : "Free"},
    f ? {time:"19:45", icon:f.icon, name:f.name, why:`${f.cuisine} in ${f.area}.`, cost:`~${money(f.avg, c.cur)} per person`} : null,
    walk ? {time:"21:30", icon:"🌙", name:walk.name, why:"End the night with an easy walk and the city lights.", cost:"Free"} : null].filter(Boolean)};
  EVE_BUSY = false; render();
}

/* ---------- local life swap ---------- */
const SWAPS = {
  dubai:[{id:"ds1",e:"🍲",t:"Emirati family lunch",host:"Fatima",desc:"Cook machboos and luqaimat in a family home, then share lunch.",dur:"3 h",price:220,max:6,lang:"English, Arabic"},{id:"ds2",e:"🧺",t:"Deira market walk",host:"Ahmed",desc:"Spices, gold and fish markets with a local who grew up there.",dur:"2.5 h",price:150,max:8,lang:"English, Arabic, Urdu"},{id:"ds3",e:"🎨",t:"Artist studio visit",host:"Layla",desc:"Calligraphy in an Alserkal studio — you take home your own piece.",dur:"2 h",price:260,max:6,lang:"English, Arabic"}],
  paris:[{id:"ps1",e:"🧀",t:"Market-to-table lunch",host:"Claire",desc:"Shop at Marché d’Aligre, then cook lunch in her Bastille kitchen.",dur:"4 h",price:95,max:6,lang:"French, English"},{id:"ps2",e:"🥖",t:"Neighbourhood bakery walk",host:"Hugo",desc:"Meet his favourite bakers and learn the perfect baguette.",dur:"2 h",price:55,max:8,lang:"French, English"},{id:"ps3",e:"🖼️",t:"Painter’s studio in Montmartre",host:"Inès",desc:"Sketch the rooftops with a working artist.",dur:"2.5 h",price:80,max:5,lang:"French, English, Spanish"}],
  istanbul:[{id:"is1",e:"🥙",t:"Home-cooked meze",host:"Ayşe",desc:"Make dolma and meze with a Kadıköy family, then eat together.",dur:"3 h",price:55,max:6,lang:"Turkish, English"},{id:"is2",e:"🧺",t:"Kadıköy market walk",host:"Mert",desc:"Pickles, coffee and fish stalls on the Asian side.",dur:"2.5 h",price:35,max:8,lang:"Turkish, English, German"},{id:"is3",e:"🎨",t:"Ebru marbling",host:"Selin",desc:"Make your own Turkish marbled paper art.",dur:"2 h",price:45,max:6,lang:"Turkish, English"}]
};
function swapsOf(k){ if (SWAPS[k]) return SWAPS[k]; const b = Math.max(10, Math.round(DATA[k].budget*0.35));
  return [{id:k+"s1",e:"🍲",t:"Home-cooked dinner",host:"A local family",desc:`Cook and eat a traditional dinner with a family in ${DATA[k].name}.`,dur:"3 h",price:b,max:6,lang:"English and local language"},{id:k+"s2",e:"🧺",t:"Morning market walk",host:"A local resident",desc:"Taste your way through the market with someone who shops there every week.",dur:"2 h",price:Math.round(b*0.6),max:8,lang:"English"},{id:k+"s3",e:"🎨",t:"Artist or craft studio",host:"A local maker",desc:"Try a traditional craft in a small studio.",dur:"2 h",price:Math.round(b*0.8),max:6,lang:"English"}]; }
function viewSwap(){
  const k = state.city, c = city(), S = swapsOf(k);
  return `${backLink()}<h2 class="sec">Local life swap</h2><p class="lead">Small-group time with residents — a family kitchen, a market walk or an artist’s studio. Groups of 8 or fewer.</p>
    <div class="savedgrid">${S.map(s=>`<article class="swapcard"><div class="swaptop"><span class="swapem" aria-hidden="true">${s.e}</span><div><b>${esc(s.t)}</b><div class="small">with ${esc(s.host)} · ${esc(s.dur)} · up to ${s.max} guests</div></div></div><p>${esc(s.desc)}</p><div class="small">🗣️ ${esc(s.lang)}</div>
      <div class="mfoot"><span class="sprice">${money(s.price, c.cur)} <small>per person</small></span><button class="btn gold" data-swap="${s.id}">Book</button></div></article>`).join("")}</div>
    <div class="cmpcta" style="margin-top:16px"><div><b>🏠 Live in ${esc(c.name)}?</b><div class="small">Host your own experience and earn from sharing your city.</div></div><button class="btn alt" data-section="partners">Become a host</button></div>
    <p class="note">Sample hosts for this prototype. In the real app, hosts are verified before they can take bookings.</p>`;
}

/* ---------- travel twin ---------- */
const TWIN = {rows:null, loading:false, likedMe:{}, chat:null, chatKey:null, unsub:null};
const twinMe = () => lbId() ? `${lbId()}_${state.city}` : null;
async function twinLoad(){ if (!ACC.db) return; TWIN.loading = true; const me = twinMe();
  try { const q = await ACC.db.collection("twins").orderBy("at","desc").limit(100).get(); TWIN.rows = q.docs.map(d=>({id:d.id, ...d.data()}));
    const cands = TWIN.rows.filter(r=>r.city===state.city && r.id!==me).slice(0,20);
    await Promise.all(cands.map(async r=>{ try { const s = await ACC.db.collection("twinlikes").doc(`${r.id}__${me}`).get(); TWIN.likedMe[r.id] = s.exists; } catch(e){} }));
  } catch(e){ TWIN.rows = []; }
  TWIN.loading = false; if (state.tab==="twin") render(); }
function twinScore(r, t, styles){ const shared = (r.styles||[]).filter(s=>styles.includes(s)); let days = 0;
  if (t){ const s = r.start > t.start ? r.start : t.start, e = (r.end||r.start) < (t.end||t.start) ? (r.end||r.start) : (t.end||t.start); days = Math.max(0, dayDiff(e) - dayDiff(s) + 1); }
  return {shared, days, score: shared.length*2 + days}; }
function viewTwin(){
  const k = state.city, c = city(), t = state.trips[k], me = twinMe(), styles = (state.profile&&state.profile.styles)||[];
  const head = `${backLink()}<h2 class="sec">Travel twin</h2><p class="lead">Meet people whose interests and dates match yours in ${esc(c.name)}. You only connect when you both say yes.</p>`;
  if (!ACC.db) return head + `<div class="empty">Travel twin needs the app open inside Claude, or your own server in the real app.</div>`;
  if (TWIN.rows===null && !TWIN.loading) setTimeout(twinLoad, 0);
  const rows = TWIN.rows || [], mine = rows.find(r=>r.id===me);
  if (!mine) return head + `<div class="card"><h3>🛡️ Before you join</h3><ul class="tiplist"><li>Only your first name, interests, dates and a short note are shown.</li><li>Chat opens only when you both choose “Interested”.</li><li>Meet in busy public places and tell a friend your plans.</li><li>You can block, report or hide your profile at any time.</li></ul>
      ${!styles.length?`<p class="small">Tip: add your travel style in your <button class="linkbtn" id="acctOpen">profile</button> for better matches.</p>`:""}
      ${t?"":`<p class="small"><button class="linkbtn" data-tripdates="1">Set your trip dates</button> first.</p>`}
      <label class="field">A line about you<input id="twBio" maxlength="80" placeholder="Foodie, early riser, keen on museums"></label>
      <label class="chk" style="margin-top:12px"><input type="checkbox" id="twOk"> I’m 18 or older and I’ll meet only in public places</label>
      <button class="btn gold block" id="twJoin" ${t?"":"disabled"}>Find my travel twin</button></div>`;
  const others = rows.filter(r=>r.city===k && r.id!==me && !(state.blocked||{})[r.id]).map(r=>({r, ...twinScore(r, t, styles)})).filter(x=>!t || x.days>0).sort((a,b)=>b.score-a.score);
  const matched = others.filter(x=>(state.twinLiked||{})[x.r.id] && TWIN.likedMe[x.r.id]);
  return head + `<div class="tip">You’re visible to people in ${esc(c.name)} ${t?`between ${esc(t.start)} and ${esc(t.end||t.start)}`:""}. <button class="linkbtn" id="twHide">Hide my profile</button></div>
    ${matched.length?`<h3 class="grouph">💛 Your matches</h3><div class="savedgrid">${matched.map(x=>`<article class="twincard match"><span class="lbem" aria-hidden="true">${esc(x.r.emoji||"🧭")}</span><div><b>${esc(x.r.name)}</b><div class="small">${esc(x.r.bio||"")}</div></div><button class="btn gold" data-twchat="${esc(x.r.id)}">💬 Chat</button></article>`).join("")}</div>`:""}
    <h3 class="grouph">✨ Suggested twins</h3>${others.length ? `<div class="savedgrid">${others.map(x=>{ const liked = (state.twinLiked||{})[x.r.id];
      return `<article class="twincard"><span class="lbem" aria-hidden="true">${esc(x.r.emoji||"🧭")}</span><div><b>${esc(x.r.name)}</b> <span class="small">${x.days?`${x.days} ${x.days>1?"days":"day"} overlap`:""}</span><div class="small">${esc(x.r.bio||"")}</div><div>${x.shared.map(s=>`<span class="pill">${esc(s)}</span>`).join("")}</div></div>
        <div class="sbtns" style="flex-direction:column"><button class="btn ${liked?"alt":"gold"}" data-twlike="${esc(x.r.id)}" ${liked?"disabled":""}>${liked?"Waiting for them":"💛 Interested"}</button><button class="linkbtn" data-twblock="${esc(x.r.id)}">Block or report</button></div></article>`; }).join("")}</div>` : `<p class="small">${TWIN.loading?"Looking…":"No twins for your dates yet — check back soon."}</p>`}`;
}
async function twinJoin(){
  if (!$("#twOk").checked){ toast("Please confirm the safety note first"); return; }
  const k = state.city, t = state.trips[k], me = twinMe(); if (!t || !me) return;
  try { await ACC.db.collection("twins").doc(me).set({name:(state.profile&&state.profile.name)||"Traveller", emoji:(state.profile&&state.profile.emoji)||"🧭", city:k, start:t.start, end:t.end||t.start, styles:(state.profile&&state.profile.styles)||[], bio:($("#twBio").value||"").trim().slice(0,80), at:Date.now()}); toast("You’re in! We’ll show you people with matching dates."); } catch(e){ toast("Couldn’t join right now."); }
  twinLoad();
}
async function twinLike(id){ const me = twinMe(); try { await ACC.db.collection("twinlikes").doc(`${me}__${id}`).set({from:me, to:id, at:Date.now()}); state.twinLiked = state.twinLiked || {}; state.twinLiked[id] = true; save(); const s = await ACC.db.collection("twinlikes").doc(`${id}__${me}`).get(); TWIN.likedMe[id] = s.exists; if (s.exists){ confetti(); toast("💛 It’s a match! You can chat now."); } else toast("Sent — if they’re interested too, you’ll match."); render(); } catch(e){ toast("Couldn’t send right now."); } }
function twinChat(id){
  const me = twinMe(), key = [me,id].sort().join("__"), other = (TWIN.rows||[]).find(r=>r.id===id) || {name:"Traveller"};
  if (TWIN.unsub){ try { TWIN.unsub(); } catch(e){} } TWIN.chatKey = key; TWIN.chat = [];
  const paint = () => { const log = $("#twLog"); if (!log) return; log.innerHTML = (TWIN.chat||[]).map(m=>`<div class="bub ${m.from===me?"user":"assistant"}">${esc(m.text)}</div>`).join("") || `<p class="small">Say hello 👋 — suggest meeting somewhere public.</p>`; log.scrollTop = log.scrollHeight; };
  try { TWIN.unsub = ACC.db.collection("twinchat").doc(key).onSnapshot(s=>{ TWIN.chat = s.exists ? (s.data().msgs||[]) : []; paint(); }); } catch(e){}
  $("#dlg").classList.add("wide");
  openDialog(`<div class="chathead"><h2>💬 ${esc(other.name)}</h2><span class="small">Matched in ${esc(city().name)}</span></div><div class="chatlog" id="twLog"></div>
    <div class="chatin"><input id="twMsg" maxlength="300" placeholder="Write a message…" autocomplete="off"><button class="btn gold" id="twSend" aria-label="Send">➤</button></div>
    <p class="small">Never share money, passport details or your hotel room number.</p><div class="row"><button class="btn alt" id="dlgCancel">Close</button><button hidden id="dlgOk"></button></div>`, ()=>{},
    () => { paint(); const send = async () => { const v = ($("#twMsg").value||"").trim(); if (!v) return; $("#twMsg").value = "";
        try { const ref = ACC.db.collection("twinchat").doc(key), s = await ref.get(), msgs = s.exists ? (s.data().msgs||[]) : []; msgs.push({from:me, text:v.slice(0,300), at:Date.now()}); await ref.set({msgs:msgs.slice(-80), at:Date.now()}); } catch(e){ toast("Message not sent."); } };
      $("#twSend").onclick = send; $("#twMsg").onkeydown = e => { if (e.key==="Enter"){ e.preventDefault(); send(); } }; });
}
async function twinBlock(id){ state.blocked = state.blocked || {}; state.blocked[id] = true; save(); try { await ACC.db.collection("twinreports").doc(`${twinMe()}__${id}`).set({from:twinMe(), about:id, at:Date.now()}); } catch(e){} render(); toast("Blocked. They won’t see you or appear again."); }
/* ---------- city time machine ---------- */
const TM_ERAS = {
  d1:[["2004","Construction begins on what will become the world’s tallest building."],["2010","Burj Khalifa opens at 828 metres."],["Today","Light shows, fireworks and 160+ floors."]],
  d4:[["1890s","Merchants from Persia build wind-tower homes in Bastakiya."],["1970s","The creek is the busy trading heart of the city."],["Today","Restored lanes, galleries and cafés."]],
  p1:[["1889","Built for the World’s Fair — many artists called it an eyesore."],["1909","Saved from demolition because of its use as a radio antenna."],["Today","Paris’s icon, sparkling every hour after dark."]],
  p2:[["1190","A fortress guarding Paris."],["1793","Opens as a public museum after the Revolution."],["1989","I. M. Pei’s glass pyramid is unveiled."]],
  p4:[["1875","Work begins on the hilltop basilica."],["1919","Sacré-Cœur is consecrated after the First World War."],["Today","Artists and the best free view of Paris."]],
  i1:[["537","Built as the great church of the Byzantine Empire."],["1453","Becomes a mosque after the Ottoman conquest."],["1934","Turned into a museum."],["2020","Reopens as a mosque."]],
  i2:[["1478","Sultan Mehmed II completes his palace."],["1856","The sultans move to Dolmabahçe Palace."],["1924","Opens as a museum."]],
  i4:[["1461","Founded as a covered market."],["1894","Restored after a major earthquake."],["Today","Around 4,000 shops under painted vaults."]]
};
const TM_FILTERS = ["grayscale(1) contrast(1.25) brightness(.95)","sepia(.9) contrast(1.1) saturate(.8)","sepia(.35) saturate(.85) contrast(1.05)","none"];
const TM = {stream:null, busy:false};
const erasOf = pid => TM_ERAS[pid] || state.erasAI[pid] || null;
function viewTimeMachine(){
  const k = state.city, c = city(), pid = state.tmPlace && c.places.some(p=>p.id===state.tmPlace) ? state.tmPlace : (c.places.find(p=>TM_ERAS[p.id]) || c.places[0]).id, p = c.places.find(x=>x.id===pid), E = erasOf(pid), ei = Math.min(state.tmEra||0, E ? E.length-1 : 0);
  const filt = E ? TM_FILTERS[Math.round(ei/(Math.max(1,E.length-1))*(TM_FILTERS.length-1))] : "none", bg = TM.photo || photoOf(p,1000) || photoFor(k);
  return `${backLink()}<h2 class="sec">City time machine</h2><p class="lead">Point your camera at a landmark and travel back through its history with a vintage overlay.</p>
    <div class="chips">${c.places.map(x=>`<button class="toggle" data-tmp="${x.id}" aria-pressed="${x.id===pid}">${x.icon} ${esc(shortName(x.name))}${TM_ERAS[x.id]||state.erasAI[x.id]?" ⏳":""}</button>`).join("")}</div>
    <div class="tmview"><video id="tmVid" playsinline muted autoplay ${TM.stream?"":"hidden"} style="filter:${filt}"></video>${!TM.stream ? (bg ? `<img id="tmImg" src="${bg}" alt="" style="filter:${filt}" ${/^https?:/.test(bg)?'crossorigin="anonymous"':""}>` : `<div class="tmempty">${p.icon}</div>`) : ""}
      <div class="tmgrain" aria-hidden="true"></div><div class="tmframe" aria-hidden="true"></div>
      ${E ? `<div class="tmcap"><span class="tmyear">${esc(E[ei][0])}</span><span>${esc(E[ei][1])}</span></div>` : ""}</div>
    ${E ? `<div class="tmeras" role="group" aria-label="Era">${E.map((e,i)=>`<button class="toggle" data-tmera="${i}" aria-pressed="${i===ei}">${esc(e[0])}</button>`).join("")}</div>` : `<div class="links" style="justify-content:center;margin-top:12px"><button class="btn gold" id="tmGen" ${TM.busy?"disabled":""}>${TM.busy?"Researching…":`✨ Load the history of ${esc(shortName(p.name))}`}</button></div>`}
    <div class="links" style="justify-content:center;margin-top:12px">${TM.stream?`<button class="btn alt" id="tmStop">Stop camera</button>`:`<button class="btn" id="tmCam">📷 Use my camera</button>`}<label class="btn alt filebtn">🖼️ Use a photo<input type="file" id="tmFile" accept="image/*"></label><button class="btn gold" id="tmSnap">📸 Save time-travel photo</button></div>
    <p class="note">The vintage look is an artistic overlay, not a real archive photo. History notes are short summaries — check details on official sites.</p>`;
}
async function tmCamera(){
  try { TM.stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}, audio:false}); render(); const v = $("#tmVid"); if (v){ v.srcObject = TM.stream; v.play().catch(()=>{}); } }
  catch(e){ toast("The camera isn’t available here. Use a photo instead."); }
}
function tmStop(){ if (TM.stream){ TM.stream.getTracks().forEach(t=>t.stop()); TM.stream = null; } }
async function tmGen(){
  const c = city(), p = c.places.find(x=>x.id===state.tmPlace) || c.places[0], sample = await getSample(); if (!sample){ toast("Loading history needs Claude or your live data server."); return; }
  TM.busy = true; render();
  try { const r = await sample(`Give 3 or 4 key moments in the history of ${p.name} in ${c.name}, oldest first. Reply with ONLY minified JSON: [["year or era","what happened, max 14 words"]]${state.lang==="ar"?" Write the descriptions in Arabic.":""}`, {modelTier:"quick"});
    const t = r.text, a = t.indexOf("["), z = t.lastIndexOf("]"), arr = a>=0 ? JSON.parse(t.slice(a,z+1)) : null; if (Array.isArray(arr) && arr.length){ state.erasAI[p.id] = arr.filter(Array.isArray).slice(0,5).map(x=>[String(x[0]), String(x[1])]); state.tmEra = 0; save(); } }
  catch(e){ toast("Couldn’t load the history. Try again."); }
  TM.busy = false; render();
}
async function tmSnap(){
  const c = city(), pid = state.tmPlace || (c.places.find(p=>TM_ERAS[p.id])||c.places[0]).id, E = erasOf(pid), ei = state.tmEra||0, src = $("#tmVid:not([hidden])") || $("#tmImg");
  const cv = document.createElement("canvas"); cv.width = 1200; cv.height = 900; const x = cv.getContext("2d"); if (!x || !src){ toast("Choose a photo or turn on the camera first."); return; }
  const filt = E ? TM_FILTERS[Math.round(ei/(Math.max(1,E.length-1))*(TM_FILTERS.length-1))] : "none";
  try { x.filter = filt; const sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight, r = Math.max(1200/sw, 900/sh); x.drawImage(src, (1200-sw*r)/2, (900-sh*r)/2, sw*r, sh*r); x.filter = "none"; } catch(e){}
  const vg = x.createRadialGradient(600,450,250,600,450,720); vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(20,10,0,.65)"); x.fillStyle = vg; x.fillRect(0,0,1200,900);
  x.strokeStyle = "#f5ecd7"; x.lineWidth = 28; x.strokeRect(14,14,1172,872);
  if (E){ x.fillStyle = "rgba(20,12,4,.65)"; x.fillRect(40,720,1120,140); x.fillStyle = "#f6d480"; x.font = "800 60px 'Plus Jakarta Sans', Arial, sans-serif"; x.fillText(E[ei][0], 70, 800); x.fillStyle = "#f5ecd7"; x.font = "500 28px Manrope, Arial, sans-serif"; x.fillText(E[ei][1].slice(0,70), 70, 842); }
  x.fillStyle = "rgba(245,236,215,.85)"; x.font = "600 24px 'Plus Jakarta Sans', Arial, sans-serif"; x.textAlign = "right"; x.fillText("GuideMe.City · time machine", 1160, 60); x.textAlign = "left";
  try { cv.toBlob(async b => { if (!b || !DL){ toast(DL ? "The photo couldn’t be saved." : "Saving files needs Claude or your own website."); return; } try { await DL.save({filename:`time-machine-${c.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}.png`, data:b}); toast("Time-travel photo saved ⏳"); } catch(e){} }, "image/png"); }
  catch(e){ toast("This photo can’t be saved — try your own photo instead."); }
}

/* ---------- live plan rescue ---------- */
const RESCUE_WHY = [["rain","🌧️","It’s raining"],["closed","🚫","Somewhere is closed"],["late","⏰","Missed a booking or running late"],["tired","😴","We’re tired"],["budget","💸","Budget is tight"]];
function viewRescue(){
  const k = state.city, c = city(), why = state.rescueWhy || "rain", now = cityHour(k), r = state.rescue && state.rescue.k===k ? state.rescue : null;
  let out = `<h2 class="sec">Live plan rescue</h2><p class="lead">Rain, a closure or a missed booking? Tell us what happened and we’ll rebuild the rest of today around where you are.</p>
    <div class="card"><div class="chips" role="group" aria-label="What happened">${RESCUE_WHY.map(([v,e,l])=>`<button class="toggle" data-rwhy="${v}" aria-pressed="${v===why}">${e} ${l}</button>`).join("")}</div>
      <div class="bookgrid" style="margin-top:12px">${why==="closed"?`<label class="field">What’s closed?<select id="rsClosed">${c.places.map(p=>`<option value="${p.id}">${p.icon} ${esc(p.name)}</option>`).join("")}</select></label>`:""}
        <label class="field">I’m near<select id="rsAt"><option value="">City centre</option>${c.places.map(p=>`<option value="${p.id}">${p.icon} ${esc(shortName(p.name))}</option>`).join("")}</select></label>
        <label class="field">Until<input id="rsEnd" type="time" value="21:00"></label><label class="field">Budget left (${c.cur})<input id="rsBud" type="number" min="0" value="${Math.max(0, Math.round(budgetOf()/2))}"></label></div>
      <div class="links"><button class="btn gold" id="rsGo">🛟 Rescue my day</button><span class="small">It’s ${now.txt} in ${esc(c.name)} now.</span></div></div>`;
  if (r){ out += r.steps.length ? `<ol class="timeline">${r.steps.map(s=>`<li class="walkrow"><span></span><span class="dot walk"></span><span>Walk about ${s.travel} min</span></li><li><span class="clock">${clock(9+s.start)}</span><span class="dot ${s.kind==="food"?"food":""}"></span><div><h4>${s.item.icon} ${esc(s.item.name)}</h4><div class="sub">${s.kind==="food"?esc(s.item.cuisine):`${esc(s.item.type)} · ${durText(s.item.dur)}`}${s.why?` · ${esc(s.why)}`:""}</div></div><span class="cost">${money(s.cost,c.cur)}</span></li>`).join("")}</ol>
      <div class="summary"><div><div>Rest of today</div><div class="total">${money(r.spent,c.cur)}</div></div><button class="btn gold" id="rsUse">Use as today’s plan</button></div>`
    : `<div class="empty" style="margin-top:14px">Not much fits in the time left. Grab dinner nearby and rest — tomorrow’s a new day 🌙</div>`; }
  return out;
}
function rescueBuild(){
  const k = state.city, c = city(), why = state.rescueWhy || "rain", now = cityHour(k), nowH = now.h + now.m/60;
  const [eh,em] = ($("#rsEnd").value||"21:00").split(":").map(Number), endH = eh + (em||0)/60, budget = Math.max(0, +$("#rsBud").value||0), atId = $("#rsAt").value, closed = why==="closed" ? $("#rsClosed").value : null;
  const at = c.places.find(p=>p.id===atId); let pos = at ? {x:at.x, y:at.y} : {x:50, y:35}, t = nowH - 9, left = budget, lunched = nowH >= 14.5;
  const pool = c.places.filter(p=>p.id!==closed && p.id!==atId && !isClosed(p.id,today) && (why!=="rain" || !OUTDOOR.includes(p.id)) && (why!=="tired" || p.dur<=1.5));
  if (why==="budget") pool.sort((a,b)=>a.adult-b.adult);
  const steps = [], maxStops = why==="tired" ? 2 : 6;
  while (steps.filter(s=>s.kind==="place").length < maxStops){
    if (!lunched && t+9 >= 12.5){ const f = c.food.filter(f=>f.avg*2<=left).sort((a,b)=>dist(pos,a)-dist(pos,b))[0]; if (f){ const tr = walkMin(dist(pos,f))/60; steps.push({kind:"food", item:f, start:t+tr, travel:walkMin(dist(pos,f)), cost:f.avg*2, why:"Lunch nearby"}); t += tr+1; left -= f.avg*2; pos = f; } lunched = true; }
    const cand = pool.filter(p=>!steps.some(s=>s.item===p)).map(p=>({p, d:dist(pos,p)})).filter(o=>{ const tr = walkMin(o.d)/60, st = 9+t+tr; return Math.max(0,o.p.adult)*2 <= left && st + o.p.dur <= endH && (!o.p.evening || st >= 17); }).sort((a,b)=> why==="budget" ? (a.p.adult-b.p.adult) || (a.d-b.d) : a.d-b.d);
    if (!cand.length) break; const {p,d} = cand[0], tr = walkMin(d)/60;
    steps.push({kind:"place", item:p, start:t+tr, travel:walkMin(d), cost:Math.max(0,p.adult)*2, why: why==="rain" ? "Indoors" : why==="budget" && p.adult===0 ? "Free" : why==="tired" ? "Short and close" : ""});
    t += tr + p.dur; left -= p.adult*2; pos = p;
  }
  state.rescue = {k, steps, spent:budget-left}; save(); render();
}

/* ===================== group decision room ===================== */
function pollWinner(pl){ const counts = pl.opts.map((_,i)=>Object.values(pl.votes||{}).filter(v=>v===i).length), max = Math.max(0,...counts); return {counts, win: max ? counts.indexOf(max) : -1, total: counts.reduce((a,b)=>a+b,0)}; }
const pollClosed = pl => pl.closed || (pl.deadline && Date.now() > pl.deadline);
function pollTemplates(d){
  const k = d.city, L = localOf(k), T = dayTripsOf(k) || [], c = DATA[k] || city();
  const months = Array.from({length:6},(_,i)=>{ const x = new Date(); x.setDate(1); x.setMonth(x.getMonth()+i+1); return x.toLocaleDateString("en-GB",{month:"long",year:"numeric"}); });
  return [["stay","🏨 Where should we stay?", L ? L.stay.map(s=>s[0]) : []], ["day","🧳 Which day trip?", T.map(t=>t.n)], ["dinner","🍽️ Where’s dinner?", c.food.map(f=>f.name)],
    ["dates","📅 When should we go?", months], ["budget","💰 Daily budget per person?", ["Under $100","$100–200","$200–350","$350+"]], ["first","🎫 What do we book first?", c.places.filter(p=>p.adult>0).map(p=>p.name)]].filter(t=>t[2].length>=2);
}
function decideRoom(d, c, me){
  const polls = (d.polls||[]).slice().reverse(), decided = polls.filter(pollClosed).map(pl=>({pl, w:pollWinner(pl)})).filter(x=>x.w.win>=0);
  const tpl = pollTemplates(d);
  return `${decided.length?`<div class="card decided"><h3>✅ Decided so far</h3>${decided.map(x=>`<div class="exitem" style="grid-template-columns:1fr auto"><span>${esc(x.pl.q)}</span><b>${esc(x.pl.opts[x.w.win])}</b></div>`).join("")}</div>`:""}
    <div class="card" style="margin:14px 0"><h3>🗳️ Start a vote</h3><div class="chips">${tpl.map(([id,q])=>`<button class="toggle" data-ptpl="${id}">${q}</button>`).join("")}</div>
      <label class="field">Question<input id="plQ" maxlength="90" placeholder="Where should we eat tonight?"></label>
      <label class="field">Options, one per line<textarea id="plO" rows="4" maxlength="600" placeholder="Option 1&#10;Option 2"></textarea></label>
      <div class="liverow" style="grid-template-columns:1fr auto"><select id="plD" aria-label="Voting closes"><option value="0">No deadline</option><option value="24">Closes in 24 hours</option><option value="72">Closes in 3 days</option></select><button class="btn gold" id="plGo">Start vote</button></div></div>
    ${polls.length ? polls.map(pl=>{ const w = pollWinner(pl), closed = pollClosed(pl), mine = (pl.votes||{})[me], left = pl.deadline && !closed ? Math.max(0, Math.round((pl.deadline-Date.now())/3600000)) : null;
      return `<article class="poll ${closed?"closed":""}"><div class="ovhead"><b>${esc(pl.q)}</b><span class="small">${closed?"🔒 Decided":left!=null?`⏳ ${left} h left`:"Open"} · by ${esc(pl.by)}</span></div>
        ${pl.opts.map((o,i)=>{ const n = w.counts[i], pct = w.total ? Math.round(n/w.total*100) : 0, who = Object.entries(pl.votes||{}).filter(([,v])=>v===i).map(([m])=>m);
          return `<button class="popt ${mine===i?"mine":""} ${closed&&i===w.win?"win":""}" data-pv="${pl.id}|${i}" ${closed?"disabled":""}><span class="pbar" style="width:${pct}%"></span><span class="ptxt">${closed&&i===w.win?"🏆 ":""}${esc(o)}</span><span class="pcount">${n} ${who.length?`· ${who.map(esc).join(", ")}`:""}</span></button>`; }).join("")}
        <div class="links">${!closed?`<span class="small">${w.total} of ${d.members.length} voted</span><button class="btn alt" data-plock="${pl.id}">Lock decision</button>`:""}<button class="linkbtn" data-pdel="${pl.id}">Delete</button></div></article>`; }).join("") : `<p class="small">No votes yet — start one above and invite friends to decide together.</p>`}`;
}

/* ===================== travel with confidence (accessibility) ===================== */
const ACC_X = {d1:{toilet:"yes"},d2:{toilet:"yes"},d3:{toilet:"no"},d5:{toilet:"yes"},p1:{toilet:"yes"},p2:{toilet:"yes"},p5:{toilet:"no"},i3:{toilet:"no"},i5:{toilet:"no"}};
const ACC_FILTERS = [["step","♿ Step-free"],["stroller","👶 Stroller-friendly"],["toilet","🚻 Accessible toilet"],["quiet","🤫 Quiet right now"]];
function accOk(p){ const f = state.accF || {}, a = (ACCESS[p.id]||[])[0], x = ACC_X[p.id] || {};
  if (f.step && a!=="yes") return false; if (f.stroller && !(a==="yes"||a==="partial")) return false; if (f.toilet && x.toilet!=="yes") return false;
  if (f.quiet && nowHour >= p.peak[0] && nowHour < p.peak[1]) return false; return true; }
function accExtra(p){ const x = ACC_X[p.id] || {}, rep = (state.accReports||{})[p.id];
  return `<div class="small" style="margin-top:6px">🚻 Accessible toilet: <b>${x.toilet==="yes"?"Yes":x.toilet==="no"?"No":"Not known yet"}</b></div>
    <div class="verif">${rep?`✅ You reported an update on ${esc(rep.date)} — thank you.`:"⚠️ Not yet verified by the venue — sample information."} <button class="linkbtn" data-accrep="${p.id}">Suggest a correction</button></div>`; }

/* ===================== find my way home and room-to-adventure ===================== */
const TAXI = {AED:[12,2.2], EUR:[4.5,1.4], USD:[1.5,1]};
function taxiEst(k, kmDist){ const c = DATA[k], r = TAXI[c.cur] || [toCur(3,"USD",c.cur), toCur(1.2,"USD",c.cur)]; const v = r[0] + r[1]*kmDist*1.3; return [Math.round(v*0.85), Math.round(v*1.2)]; }
const myHotel = () => (state.myHotels||{})[state.city];
function hotelCard(){
  const h = myHotel(), c = city();
  return `<section class="card"><h3>🏨 My hotel in ${esc(c.name)}</h3>${h ? `<p style="margin:0"><b>${esc(h.name)}</b>${h.addr?`<br><span class="small">${esc(h.addr)}</span>`:""}</p><p class="small">${h.lat!=null?"📍 Location saved":"📍 No exact location yet — directions search by name."}</p>` : `<p class="small" style="margin-top:0">Save where you’re staying so you can always find your way back.</p>`}
    <label class="field">Hotel name<input id="htN" maxlength="80" value="${esc(h?h.name:"")}" placeholder="e.g. Rove Downtown"></label>
    <label class="field">Address (optional)<input id="htA" maxlength="140" value="${esc(h&&h.addr||"")}"></label>
    <div class="links"><button class="btn gold" id="htSave">Save hotel</button><button class="btn alt" id="htHere">📍 I’m at my hotel now</button>${apiBase()?`<button class="btn alt" id="htFind">🔎 Find it on Google</button>`:""}</div></section>`;
}
function viewHomeWay(){
  const c = city(), h = myHotel(), from = HW.from;
  let res = "";
  if (h && from){ const dK = h.lat!=null ? km(from.lat, from.lng, h.lat, h.lng) : null, walk = dK!=null ? Math.round(dK*13) : null, tx = dK!=null ? taxiEst(state.city, dK) : null;
    const dest = h.lat!=null ? `${h.lat},${h.lng}` : encodeURIComponent(`${h.name} ${c.name}`), o = `${from.lat},${from.lng}`;
    res = `<section class="card wide homeres"><h3>🏠 Back to ${esc(h.name)}</h3>${dK!=null?`<p class="small" style="margin-top:0">About ${dK<1?Math.round(dK*1000)+" m":dK.toFixed(1)+" km"} from ${esc(from.label)}.</p>`:""}
      <div class="homeopts">
        <div><span>🚶 Walk</span><b>${walk!=null?(walk>90?"Too far":`~${walk} min`):"—"}</b>${ext(`https://www.google.com/maps/dir/?api=1&origin=${o}&destination=${dest}&travelmode=walking`,"Walking route")}</div>
        <div><span>🚇 Public transport</span><b>${dK!=null?`~${Math.max(10,Math.round(dK*4+10))} min`:"—"}</b>${ext(`https://www.google.com/maps/dir/?api=1&origin=${o}&destination=${dest}&travelmode=transit`,"Transit route")}</div>
        <div class="hl"><span>🚕 Taxi</span><b>${tx?`${money(tx[0],c.cur)}–${money(tx[1],c.cur)}`:"—"}</b>${h.lat!=null?ext(uberLink({lat:h.lat,lng:h.lng}, h.name),"Book Uber"):""}</div></div>
      <div class="links"><button class="btn alt" id="hwDriver">🗣️ Show the driver</button>${(RIDE_APPS[state.city]||[]).map(([n,u])=>ext(u,n)).join("")}</div>
      <p class="small" style="margin-bottom:0">Taxi prices are rough estimates. Feeling unsafe? Call ${esc(((KIT[state.city]||{}).emergency||[["Emergency","112"]])[0][1])}.</p></section>`; }
  return `${backLink()}<h2 class="sec">Find my way home</h2><p class="lead">Tired, lost or late? One tap shows how to get back to your hotel and what it costs.</p>
    <div class="kit">${hotelCard()}<section class="card"><h3>📍 Where are you now?</h3>
      <div class="links"><button class="btn gold" id="hwHere" ${h?"":"disabled"}>📍 Use my location</button></div>
      <label class="field">Or I’m near<select id="hwNear"><option value="">Choose a place…</option>${c.places.filter(p=>GO[p.id]).map(p=>`<option value="${p.id}">${p.icon} ${esc(p.name)}</option>`).join("")}</select></label></section>${res}</div>`;
}
const HW = {from:null};
function hwFromHere(){ if (!navigator.geolocation){ toast("Location isn’t available on this device."); return; } toast("Finding where you are…");
  navigator.geolocation.getCurrentPosition(p=>{ HW.from = {lat:p.coords.latitude, lng:p.coords.longitude, label:"your location"}; render(); }, e=>toast(e.code===1?"Location is blocked here — choose a nearby place instead.":"Couldn’t find your location."), {timeout:10000}); }
function viewAdventure(){
  const c = city(), h = myHotel(), mins = state.advMins || 60, base = HW.from || (h && h.lat!=null ? {lat:h.lat, lng:h.lng, label:h.name} : null);
  const head = `${backLink()}<h2 class="sec">Room to adventure</h2><p class="lead">Got a little time? Find something great within a 15-minute walk of your hotel.</p>`;
  if (!base) return head + `<div class="kit">${hotelCard()}<section class="card"><h3>Or start from where you are</h3><button class="btn gold" id="hwHere">📍 Use my location</button></section></div>`;
  const near = c.places.filter(p=>GO[p.id]).map(p=>({p, d:km(base.lat, base.lng, GO[p.id].lat, GO[p.id].lng)})).map(x=>({...x, walk:Math.round(x.d*13)})).filter(x=>x.walk<=15 && x.p.dur*60 + x.walk*2 <= mins).sort((a,b)=>+revSummary(b.p).r - +revSummary(a.p).r);
  const S = (secretsOf(state.city)||[]).filter(s=>s.lat!=null).map(s=>({s, walk:Math.round(km(base.lat, base.lng, s.lat, s.lng)*13)})).filter(x=>x.walk<=15);
  const food = c.food.map(f=>({f, walk:Math.round(km(base.lat, base.lng, f.lat||CENTRE[state.city][0], f.lng||CENTRE[state.city][1])*13)})).filter(x=>x.walk<=15 && f_ok(x.f)).slice(0,3);
  function f_ok(){ return true; }
  const best = near[0];
  return head + `<div class="card"><div class="small">Starting from <b>${esc(base.label)}</b> · <button class="linkbtn" id="hwHere">use my location instead</button></div><div class="chips" style="margin-top:10px">${[30,60,120,180].map(m=>`<button class="toggle" data-advm="${m}" aria-pressed="${m===mins}">${m<60?m+" min":m/60+" h"}</button>`).join("")}</div></div>
    ${best ? `<article class="advhero"><span class="advem" aria-hidden="true">${best.p.icon}</span><div><div class="small">✨ Something great, ${best.walk} min walk</div><h3>${esc(best.p.name)}</h3><p>${esc(best.p.tip||best.p.desc)}</p>
      <div class="links">${ext(`https://www.google.com/maps/dir/?api=1&origin=${base.lat},${base.lng}&destination=${GO[best.p.id].lat},${GO[best.p.id].lng}&travelmode=walking`,"Walk there ↗","gold")}<button class="btn alt" data-detail="${best.p.id}">Details</button></div></div></article>` : `<div class="empty" style="margin-top:14px">Nothing big fits within a 15-minute walk. Try more time, or <button class="linkbtn" data-subtab="overview">see all places</button>.</div>`}
    ${near.length>1?`<h3 class="grouph">More within 15 minutes</h3><div class="savedgrid">${near.slice(1).map(x=>`<button class="savedcard" data-detail="${x.p.id}" style="--tc:${typeColor(x.p.type)}"><span class="picon" aria-hidden="true">${x.p.icon}</span><div><b>${esc(x.p.name)}</b><div class="small">🚶 ${x.walk} min · ${durText(x.p.dur)}</div></div></button>`).join("")}</div>`:""}
    ${S.length?`<h3 class="grouph">🗝️ Secrets nearby</h3>${S.map(x=>`<div class="exitem" style="grid-template-columns:40px 1fr auto"><span>${esc(x.s.e)}</span><b>${esc(x.s.name)}</b><span class="small">🚶 ${x.walk} min</span></div>`).join("")}`:""}
    ${food.length?`<h3 class="grouph">🍽️ Eat nearby</h3>${food.map(x=>`<div class="exitem" style="grid-template-columns:40px 1fr auto"><span>${x.f.icon}</span><b>${esc(x.f.name)}</b><span class="small">🚶 ${x.walk} min</span></div>`).join("")}`:""}`;
}

/* ===================== neighbourhood match ===================== */
const NEIGH = {
  dubai:{"Downtown Dubai":{night:4,family:4,transport:5,budget:2,quiet:2,historic:1,water:2,shop:5},"Dubai Marina":{night:5,family:3,transport:4,budget:2,quiet:2,historic:1,water:5,shop:4},"Deira & Bur Dubai":{night:2,family:4,transport:5,budget:5,quiet:2,historic:5,water:3,shop:4},"Jumeirah":{night:3,family:5,transport:2,budget:1,quiet:4,historic:2,water:5,shop:3}},
  paris:{"Le Marais":{night:4,family:3,transport:5,budget:2,quiet:2,historic:5,water:2,shop:5},"Saint-Germain":{night:3,family:4,transport:5,budget:1,quiet:3,historic:5,water:3,shop:4},"Montmartre":{night:4,family:3,transport:4,budget:4,quiet:3,historic:4,water:1,shop:2},"Latin Quarter":{night:4,family:4,transport:5,budget:3,quiet:2,historic:5,water:3,shop:3}},
  istanbul:{"Sultanahmet":{night:1,family:5,transport:4,budget:3,quiet:3,historic:5,water:3,shop:3},"Karaköy":{night:4,family:3,transport:5,budget:3,quiet:2,historic:3,water:5,shop:3},"Beyoğlu & Taksim":{night:5,family:2,transport:5,budget:4,quiet:1,historic:3,water:1,shop:5},"Kadıköy":{night:4,family:4,transport:4,budget:5,quiet:3,historic:2,water:4,shop:3}}
};
const HOOD_PREFS = [["night","🌃 Nightlife"],["family","👨‍👩‍👧 Family-friendly"],["transport","🚇 Easy transport"],["budget","💸 Budget-friendly"],["quiet","🤫 Quiet nights"],["historic","🏛️ Historic"],["water","🌊 Water views"],["shop","🛍️ Shopping"]];
const LABEL_OF = Object.fromEntries(HOOD_PREFS);
function viewHoods(){
  const k = state.city, c = city(), L = localOf(k), prefs = state.hoodPrefs || ["transport"], N = NEIGH[k] || state.hoodsAI[k];
  const head = `${backLink()}<h2 class="sec">Neighbourhood match</h2><p class="lead">Where should you stay? Tell us what matters and we’ll match you to an area — not just a hotel rating.</p>
    <div class="card"><div class="chips">${HOOD_PREFS.map(([v,l])=>`<button class="toggle" data-hood="${v}" aria-pressed="${prefs.includes(v)}">${l}</button>`).join("")}</div></div>`;
  if (!L) return head + `<div class="empty" style="margin-top:14px"><p>Load the local tips for ${esc(c.name)} to see its neighbourhoods.</p><button class="btn gold" id="localGo">✨ Load local tips</button></div>`;
  if (!N) return head + `<div class="empty" style="margin-top:14px"><button class="btn gold" id="hoodAI" ${HOOD_BUSY?"disabled":""}>${HOOD_BUSY?"Scoring areas…":"✨ Score the neighbourhoods"}</button></div>`;
  const ranked = L.stay.map((s,i)=>{ const sc = N[s[0]] || {}; const score = prefs.reduce((a,p)=>a+(sc[p]||0),0); const strong = prefs.filter(p=>(sc[p]||0)>=4), weak = prefs.filter(p=>(sc[p]||0)<=2); return {s, i, score, strong, weak}; }).sort((a,b)=>b.score-a.score);
  const max = prefs.length*5 || 1;
  return head + `<div class="hoodlist">${ranked.map((x,ri)=>`<article class="hood ${ri===0?"top":""}"><div class="ovhead"><h3>${ri===0?"🏆 ":""}${esc(x.s[0])}</h3><span class="matchpct">${Math.round(x.score/max*100)}% match</span></div><p>${esc(x.s[1])}</p>
      <div>${x.strong.map(p=>`<span class="pill free">✓ ${LABEL_OF[p]}</span>`).join("")}${x.weak.map(p=>`<span class="pill">✗ ${LABEL_OF[p]}</span>`).join("")}</div>
      <div class="mfoot"><span class="sprice">${esc(x.s[2])} <small>per night</small></span><button class="btn ${ri===0?"gold":"alt"}" data-hotel="${x.i}">Compare hotel prices</button></div></article>`).join("")}</div>`;
}
let HOOD_BUSY = false;
async function hoodAI(){
  const k = state.city, L = localOf(k), sample = await getSample(); if (!sample || !L){ toast("Scoring needs Claude or your live data server."); return; }
  HOOD_BUSY = true; render();
  try { const r = await sample(`For travellers choosing where to stay in ${city().name}, score each area from 1 to 5 on: night (nightlife), family, transport, budget (5 = cheapest), quiet, historic, water (water views), shop. Areas: ${JSON.stringify(L.stay.map(s=>s[0]))}. Reply with ONLY minified JSON: {"Area name":{"night":n,"family":n,"transport":n,"budget":n,"quiet":n,"historic":n,"water":n,"shop":n}}`, {modelTier:"quick"});
    const g = parseGuide(r.text); if (g && typeof g==="object"){ state.hoodsAI[k] = g; save(); } } catch(e){ toast("Couldn’t score the areas. Try again."); }
  HOOD_BUSY = false; render();
}
/* ===================== booking inbox ===================== */
const BK_ICON = {flight:"✈️", hotel:"🏨", ticket:"🎫", tour:"🧭", restaurant:"🍽️", transport:"🚆", experience:"🏠", other:"📄"};
let BK_BUSY = false;
function bookingItems(){
  const own = (state.inbox||[]).map(b=>({...b, src:"inbox"}));
  const app = state.cart.map((t,i)=>({id:"cart"+i, type:t.kind==="guide"?"tour":t.kind==="experience"?"experience":"ticket", title:t.name, city:(DATA[t.city]||{}).name||"", date:t.date||"", time:t.time||"", ref:refOf(t,i), price:subtotal(t), currency:(DATA[t.city]||{}).cur, src:"app", ci:i}));
  return [...own, ...app].sort((a,b)=>(a.date+(a.time||"")) < (b.date+(b.time||"")) ? -1 : 1);
}
function dupWarnings(items){
  const w = {}, norm = s => String(s||"").toLowerCase().replace(/[^a-z0-9]/g,"");
  for (let i=0;i<items.length;i++) for (let j=i+1;j<items.length;j++){ const a = items[i], b = items[j];
    const sameRef = a.ref && b.ref && norm(a.ref)===norm(b.ref), sameDay = a.date && a.date===b.date, simTitle = norm(a.title).slice(0,10) && (norm(a.title).includes(norm(b.title).slice(0,10)) || norm(b.title).includes(norm(a.title).slice(0,10)));
    const hotelOverlap = a.type==="hotel" && b.type==="hotel" && a.date && b.date && a.date < (b.end||b.date) && b.date < (a.end||a.date);
    if (sameRef || (sameDay && simTitle && a.type===b.type) || hotelOverlap){ const why = sameRef ? "same booking reference" : hotelOverlap ? "two hotels for the same nights" : "same booking on the same day"; w[a.id] = w[a.id] || `Possible duplicate of “${b.title}” (${why})`; w[b.id] = w[b.id] || `Possible duplicate of “${a.title}” (${why})`; } }
  return w;
}
function viewInbox(){
  const items = bookingItems(), dups = dupWarnings(items), days = {}; items.forEach(b=>{ (days[b.date||"No date"] = days[b.date||"No date"] || []).push(b); });
  return `<h2 class="sec">Booking inbox</h2><p class="lead">Add your booking confirmations — screenshots or pasted emails — and get one organised itinerary with reminders and duplicate warnings.</p>
    <div class="kit"><section class="card"><h3>📥 Add a confirmation</h3><label class="btn gold filebtn" style="display:inline-block">📷 Upload a screenshot<input type="file" id="bkImg" accept="image/*"></label>
      <label class="field">…or paste the email text<textarea id="bkTxt" rows="4" maxlength="6000" placeholder="Paste your confirmation email here"></textarea></label>
      <button class="btn block" id="bkGo" ${BK_BUSY?"disabled":""}>${BK_BUSY?"Reading your booking…":"✨ Add to my itinerary"}</button><p class="small" style="margin-bottom:0">Only the trip details are kept. Card numbers are never saved.</p></section>
    <section class="card"><h3>✍️ Add by hand</h3><div class="bookgrid" style="grid-template-columns:1fr 1fr"><label class="field">Type<select id="bmT">${Object.keys(BK_ICON).map(t=>`<option value="${t}">${BK_ICON[t]} ${t[0].toUpperCase()+t.slice(1)}</option>`).join("")}</select></label><label class="field">Date<input type="date" id="bmD" value="${today}"></label><label class="field">Time<input type="time" id="bmH"></label><label class="field">Reference<input id="bmR" maxlength="30"></label></div>
      <label class="field">What is it?<input id="bmN" maxlength="80" placeholder="Hotel, flight number, restaurant…"></label><button class="btn alt block" id="bmGo">Add</button></section></div>
    <h3 class="grouph">🗓️ Your itinerary</h3>${items.length ? Object.entries(days).map(([dt,arr])=>`<div class="bkday"><div class="bkdate">${dt==="No date"?dt:new Date(dt+"T12:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}</div>
      ${arr.map(b=>`<div class="bkitem ${dups[b.id]?"dup":""}"><span class="picon" aria-hidden="true">${BK_ICON[b.type]||"📄"}</span><div><b>${esc(b.title)}</b><div class="small">${[b.time, b.city, b.ref?`Ref ${b.ref}`:"", b.price?fmt(+b.price||0, b.currency&&FX[b.currency]?b.currency:"USD"):"", b.src==="app"?"booked in GuideMe":""].filter(Boolean).map(esc).join(" · ")}</div>${dups[b.id]?`<div class="dupwarn">⚠️ ${esc(dups[b.id])}</div>`:""}</div>
        <div class="sbtns">${b.src==="app"?`<button class="btn alt" data-cal="${b.ci}">📅</button>`:(b.date?ext(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent((BK_ICON[b.type]||"")+" "+b.title)}&dates=${icsDate(b.date,b.time||"")}/${icsDate(b.time?b.date:addDays(b.date,1), b.time?pad(Math.min(23,+b.time.slice(0,2)+2))+b.time.slice(2):"")}&details=${encodeURIComponent(b.ref?`Ref ${b.ref}`:"")}`,"📅"):"")}${b.src==="inbox"?`<button class="xbtn" data-bkdel="${b.id}" aria-label="Remove">×</button>`:""}</div></div>`).join("")}</div>`).join("") : `<p class="small">Nothing yet. Add a confirmation or book something in the app.</p>`}`;
}
async function bookingRead(){
  const txt = ($("#bkTxt").value||"").trim(), img = BK_IMG; if (!txt && !img){ toast("Upload a screenshot or paste the email first"); return; }
  const sample = await getSample(); if (!sample){ toast("Reading bookings needs Claude or your live data server. You can add it by hand."); return; }
  BK_BUSY = true; render();
  try { const r = await sample(`Extract every travel booking from this confirmation. Reply with ONLY minified JSON: [{"type":"flight, hotel, ticket, tour, restaurant, transport, experience or other","title":"short title, e.g. EK 203 Dubai to Paris or Hotel name","city":"","date":"YYYY-MM-DD","time":"HH:MM or empty","end":"YYYY-MM-DD checkout or empty","ref":"booking reference or empty","price":number or 0,"currency":"ISO code or empty"}]. Never include card numbers or passport numbers.${txt?`\n\nConfirmation text:\n${txt.slice(0,5000)}`:""}`, img ? {images:[img], modelTier:"default"} : {modelTier:"quick"});
    const t = r.text, a = t.indexOf("["), z = t.lastIndexOf("]"), arr = a>=0 ? JSON.parse(t.slice(a,z+1)) : null;
    if (Array.isArray(arr) && arr.length){ state.inbox = state.inbox || []; arr.slice(0,10).forEach(b=>state.inbox.push({id:"b"+Date.now().toString(36)+Math.random().toString(36).slice(2,5), type:BK_ICON[b.type]?b.type:"other", title:String(b.title||"Booking").slice(0,80), city:String(b.city||""), date:/^\d{4}-\d\d-\d\d$/.test(b.date)?b.date:"", time:/^\d\d:\d\d$/.test(b.time)?b.time:"", end:/^\d{4}-\d\d-\d\d$/.test(b.end)?b.end:"", ref:String(b.ref||"").slice(0,30), price:+b.price||0, currency:String(b.currency||"").toUpperCase().slice(0,3)})); save(); toast(`${arr.length} ${arr.length>1?"bookings":"booking"} added`); BK_IMG = null; }
    else toast("Couldn’t find a booking in that. Try a clearer screenshot or add it by hand."); }
  catch(e){ toast(e && e.code==="images_unavailable" ? "Photos can’t be sent from this view — paste the email text instead." : "Couldn’t read that booking. Try again or add it by hand."); }
  BK_BUSY = false; render();
}
let BK_IMG = null;

/* ===================== local etiquette coach ===================== */
const ETIQ = {
  AE:{dress:"Cover shoulders and knees in malls, souks and mosques. Swimwear is for beaches and pools only.", greet:"Say “As-salaam alaikum”. Wait for a woman to offer her hand before shaking it.", order:"Eat and pass dishes with your right hand. Calling a waiter politely is normal.", photos:"Always ask before photographing people, especially women. Don’t photograph government buildings.", religion:"In Ramadan, don’t eat, drink or smoke in public in the daytime.", taxi:"Use metered RTA taxis or apps, and sit in the back."},
  FR:{dress:"Smart-casual fits everywhere. Cover your shoulders in churches.", greet:"Always say “Bonjour” when you walk into a shop or café — it really matters.", order:"Ask for “l’addition” — the bill won’t come until you do.", photos:"No flash in museums. Ask before photographing people.", religion:"Keep your voice down in churches, especially during services.", taxi:"Use official taxis or apps. Rounding up by a euro or two is enough."},
  TR:{dress:"In mosques, women cover hair, shoulders and knees; everyone removes shoes at the door.", greet:"A handshake and “Merhaba” work everywhere. Elders are greeted first.", order:"If you’re offered tea, accepting a glass is polite.", photos:"Ask before photographing people, and avoid photos of people praying.", religion:"Don’t walk directly in front of someone who is praying.", taxi:"Make sure the meter is on, or use BiTaksi."}
};
const ETIQ_SIT = [["dress","👗","What to wear"],["greet","👋","Greetings"],["order","🍽️","Ordering food"],["tip","💵","Tipping"],["photos","📸","Taking photos"],["religion","🕌","Religious sites"],["taxi","🚕","Taxis"]];
let ETQ = {busy:false, ans:null};
function viewEtiquette(){
  const k = state.city, c = city(), co = countryOf(k)||{}, E = ETIQ[co.iso] || {}, tips = (KIT[k]||{}).tipping||[], sit = state.etqSit || "dress";
  const body = sit==="tip" ? (tips.length ? tips.map(([w,t])=>`<p><b>${esc(w)}:</b> ${esc(t)}</p>`).join("") : "") : E[sit] ? `<p>${esc(E[sit])}</p>` : "";
  return `${backLink()}<h2 class="sec">Local etiquette coach</h2><p class="lead">Quick, practical advice for the moment you’re in — so you feel at home in ${esc(c.name)}.</p>
    <div class="chips">${ETIQ_SIT.map(([v,e,l])=>`<button class="toggle" data-etq="${v}" aria-pressed="${v===sit}">${e} ${l}</button>`).join("")}</div>
    <div class="card etqcard">${body || `<p class="small">Ask about this below for ${esc(c.name)}.</p>`}</div>
    <div class="card" style="margin-top:14px"><h3>💬 Ask about a situation</h3><div class="liverow" style="grid-template-columns:1fr auto"><input id="etqQ" maxlength="160" placeholder="I’m invited to a family dinner — what should I bring?"><button class="btn gold" id="etqGo" ${ETQ.busy?"disabled":""}>${ETQ.busy?"Thinking…":"Ask"}</button></div>
      ${ETQ.ans && ETQ.ans.k===k ? `<div class="story" style="margin-top:12px"><b>${esc(ETQ.ans.q)}</b><br>${esc(ETQ.ans.a).replace(/\n/g,"<br>")}</div>` : ""}</div>`;
}
async function etqAsk(){
  const q = ($("#etqQ").value||"").trim(); if (!q){ toast("Type your situation first"); return; } const sample = await getSample(); if (!sample){ toast("Asking needs Claude or your live data server."); return; }
  ETQ.busy = true; render(); const c = city(), co = countryOf(state.city)||{};
  try { const r = await sample(`A traveller in ${c.name}, ${co.name||""} asks: "${q}". Give practical, respectful local etiquette advice in 3 to 5 short sentences, plain text.${state.lang==="ar"?" Answer in Arabic.":""}`, {modelTier:"quick"}); ETQ.ans = {k:state.city, q, a:String(r.text||"").trim()}; } catch(e){ toast("Couldn’t answer right now."); }
  ETQ.busy = false; render();
}

/* ===================== travel scam shield ===================== */
const SCAMS_LOC = {p4:"Bracelet sellers on the steps — say no firmly and keep walking.", p1:"Fake petition clipboards and pickpockets around the tower and Trocadéro.", d3:"Very cheap safaris may skip safety rules — book licensed operators.", i1:"Friendly “guides” offering to skip the line, then steering you to a carpet shop.", i3:"Some taxis near the piers refuse the meter — use BiTaksi.", i4:"Pressure selling — compare prices and bargain calmly."};
const SCAM_REVIEWED = "November 2026";
function scamNote(p){ const s = SCAMS_LOC[p.id]; return s ? `<div class="tip warnbox">🛡️ <b>Scam shield:</b> ${esc(s)} <span class="small">(common pattern reported by travellers; reviewed ${SCAM_REVIEWED})</span></div>` : ""; }
function viewScams(){
  const k = state.city, c = city(), co = countryOf(k)||{}, L = localOf(k), locs = c.places.filter(p=>SCAMS_LOC[p.id]);
  return `${backLink()}<h2 class="sec">Travel scam shield</h2><p class="lead">Common tricks reported by travellers in ${esc(c.name)}, and where they tend to happen. These describe general patterns — not accusations against any business or person.</p>
    ${locs.length?`<h3 class="grouph">📍 Where to be careful</h3><div class="savedgrid">${locs.map(p=>`<article class="savedcard" style="--tc:#F28B5B"><span class="picon" aria-hidden="true">${p.icon}</span><div><b>${esc(shortName(p.name))}</b><div class="small">${esc(SCAMS_LOC[p.id])}</div></div></article>`).join("")}</div>`:""}
    <h3 class="grouph">⚠️ Common scams</h3>${L ? `<ul class="tiplist scam">${L.scams.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>` : `<button class="btn gold" id="localGo">✨ Load scam warnings for ${esc(c.name)}</button>`}
    <div class="card" style="margin-top:16px"><h3>📚 Sources</h3><p class="small" style="margin-top:0">Reviewed: ${L && L.ai ? "written by AI from general knowledge" : SCAM_REVIEWED}. Always check official advice before you travel:</p>
      <div class="links">${ext(gFind(`${co.name||c.name} travel advice site:gov.uk`),"UK Foreign Office advice ↗")}${ext(gFind(`${co.name||c.name} travel advisory site:travel.state.gov`),"US State Department ↗")}${ext(gFind(`${co.name||c.name} official tourism scams warning`),"Local tourism board ↗")}</div>
      <p class="small" style="margin-bottom:0">If something goes wrong, call the police on ${esc(((KIT[k]||{}).emergency||[["","112"]])[0][1])}.</p></div>`;
}

/* ===================== pick the best travel dates ===================== */
const RAMADAN_ISO = ["AE","TR","SA","EG","MA","JO","OM","QA","BH","KW","ID","MY","PK","BD","TN","DZ","UZ","MV"];
function monthScores(k){
  const c = DATA[k], co = countryOf(k)||{}, clim = CLIMATE[k] || Array(12).fill(22), ev = (KIT[k]||{}).events || [];
  const comfort = t => Math.max(0, 10 - Math.abs(t-24)*0.7), base = clim.map(comfort), peak = Math.max(...base);
  return clim.map((t,m)=>{ const events = ev.filter(e=>(e.months||[]).includes(m)), high = base[m] >= peak-1.5, ram = RAMADAN_ISO.includes(co.iso) && (m===1 || m===2);
    const score = base[m] + events.length*0.8 - (high?1:0) - (ram?0.5:0);
    return {m, t, events, season: high ? "High season" : base[m] >= peak-4 ? "Shoulder season" : "Low season", cost: high ? "$$$" : base[m] >= peak-4 ? "$$" : "$", ram, score}; });
}
function viewDates(){
  const k = state.city, c = city(), S = monthScores(k), top = S.slice().sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.m);
  return `${backLink()}<h2 class="sec">Pick the best travel dates</h2><p class="lead">Compare weather, events, typical costs and closures month by month before you choose when to visit ${esc(c.name)}.</p>
    <div class="cmpcta"><div><b>🏆 Our pick: ${top.map(m=>MONTHS[m]).join(", ")}</b><div class="small">Comfortable weather and good value, with events where they help.</div></div></div>
    <div class="monthgrid">${S.map(x=>`<article class="mcard ${top.includes(x.m)?"best":""}"><div class="ovhead"><b>${MONTHS[x.m]}</b><span class="mtemp">${Math.round(x.t)}°C</span></div>
      <div class="small">${x.season} · ${x.cost}</div>${x.events.map(e=>`<div class="small">${esc(e.i)} ${esc(e.n)}</div>`).join("")}${x.ram?`<div class="small">🌙 Ramadan likely — some hours change</div>`:""}
      <button class="linkbtn" data-pickm="${x.m}">Plan for ${MONTHS[x.m].slice(0,3)} →</button></article>`).join("")}</div>
    <p class="note">Temperatures are monthly averages, and costs and crowds are estimates from the season. Most attractions open year-round — check closed days on each place. ${CLOSED_NOTE(k)}</p>`;
}
const CLOSED_NOTE = k => { const c = DATA[k], n = c.places.filter(p=>CLOSED[p.id]).map(p=>`${shortName(p.name)} (closed ${CLOSED[p.id].map(d=>DAYS[d]).join(", ")})`); return n.length ? `Weekly closures: ${n.join("; ")}.` : ""; };

/* ===================== members-only experiences ===================== */
const MEMBERS = {
  dubai:[{id:"dm1",e:"🎨",t:"After-hours gallery tour",venue:"An Alserkal Avenue gallery",desc:"A private walk-through with the curator after closing.",price:120,max:12},{id:"dm2",e:"☕",t:"Arabic coffee tasting",venue:"A specialty roaster in Al Quoz",desc:"Taste beans from Yemen to Ethiopia and learn the gahwa ritual.",price:95,max:10},{id:"dm3",e:"🧘",t:"Sunrise desert yoga",venue:"A desert camp near Al Qudra",desc:"Yoga on the dunes, then a Bedouin breakfast.",price:180,max:14}],
  paris:[{id:"pm1",e:"🧀",t:"Cheese and wine cellar tasting",venue:"A cave in Saint-Germain",desc:"Six cheeses, three wines and the stories behind them.",price:65,max:10},{id:"pm2",e:"🌸",t:"Make your own perfume",venue:"A perfume atelier in the Marais",desc:"Blend a personal scent with a perfumer.",price:89,max:8},{id:"pm3",e:"🖼️",t:"After-hours art talk",venue:"A small museum near Montmartre",desc:"An evening talk in the galleries after the crowds leave.",price:45,max:20}],
  istanbul:[{id:"im1",e:"☕",t:"Coffee roastery workshop",venue:"A roastery in Karaköy",desc:"Roast, grind and brew Turkish coffee in a copper cezve.",price:35,max:10},{id:"im2",e:"🖋️",t:"Calligraphy lesson",venue:"A studio near the Grand Bazaar",desc:"Learn the basics of Ottoman calligraphy from a master.",price:40,max:8},{id:"im3",e:"🎶",t:"Rooftop oud evening",venue:"A rooftop in Galata",desc:"Live oud music at sunset over the Golden Horn.",price:30,max:25}]
};
function membersOf(k){ if (MEMBERS[k]) return MEMBERS[k]; const b = Math.max(10, Math.round(DATA[k].budget*0.4)); return [{id:k+"m1",e:"🍷",t:"Local tasting",venue:"A partner venue",desc:"A small tasting of local specialities with the maker.",price:b,max:10},{id:k+"m2",e:"🎨",t:"Craft workshop",venue:"A partner studio",desc:"A hands-on workshop with a local artisan.",price:b,max:8},{id:k+"m3",e:"🌙",t:"After-hours visit",venue:"A partner attraction",desc:"See a favourite sight after closing time.",price:Math.round(b*1.4),max:15}]; }
function viewMembers(){
  const k = state.city, c = city(), M = membersOf(k), member = !!(SESSION && SESSION.uid);
  return `${backLink()}<h2 class="sec">Members-only experiences</h2><p class="lead">Small workshops, tastings and after-hours visits with our partner venues — only for GuideMe City members. Members save 10%.</p>
    <div class="savedgrid">${M.map(m=>`<article class="swapcard member"><div class="swaptop"><span class="swapem" aria-hidden="true">${m.e}</span><div><b>${esc(m.t)}</b><div class="small">${esc(m.venue)} · up to ${m.max} guests</div></div></div><p>${esc(m.desc)}</p>
      <div class="mfoot"><span class="sprice"><s class="small">${money(m.price,c.cur)}</s> ${money(Math.round(m.price*0.9),c.cur)} <small>members</small></span><button class="btn gold" data-memb="${m.id}" ${member?"":"disabled"}>Book</button></div></article>`).join("")}</div>
    <p class="note">Sample partner experiences for this prototype. In the real app, venues sign partner agreements and confirm each booking.</p>`;
}

/* ===================== receipts wallet ===================== */
let RC_BUSY = false;
async function receiptRead(file){
  const sample = await getSample(); if (!sample){ toast("Reading receipts needs Claude or your live data server."); return; }
  RC_BUSY = true; toast("Reading your receipt…");
  try { const im = await readImage(file), blob = dataUrlToBlob(im.src), thumb = await thumbImage(file, 360);
    const r = await sample(`Read this receipt. Reply with ONLY minified JSON: {"merchant":"","total":number,"currency":"ISO 4217 code","date":"YYYY-MM-DD","category":"Food, Transport, Tickets, Shopping, Hotel or Other"}`, {images:[blob], modelTier:"default"});
    const g = parseGuide(r.text); if (g && +g.total > 0){ $("#exA").value = +g.total; if (FX[String(g.currency).toUpperCase()]) $("#exC").value = String(g.currency).toUpperCase(); $("#exN").value = String(g.merchant||"").slice(0,40); const cat = EX_CATS.find(x=>x[0]===g.category); if (cat){ state.exCat = cat[0]; document.querySelectorAll(".excat").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.excat===cat[0]))); } RC_THUMB = thumb; RC_DATE = /^\d{4}-\d\d-\d\d$/.test(g.date) ? g.date : null; toast("Receipt read ✓ — check the amount, then tap Add expense"); }
    else toast("Couldn’t read the total. Try a clearer photo."); }
  catch(e){ toast(e && e.code==="images_unavailable" ? "Photos can’t be sent from this view." : "Couldn’t read that receipt."); }
  RC_BUSY = false;
}
let RC_THUMB = null, RC_DATE = null;

function smartTools(){
  const T3 = [["homeway","🏨","Way home","#0EA5E9"],["adventure","🧭","15-min adventure","#16A34A"],["hoods","🏘️","Where to stay","#7C3AED"],["inbox","📥","Booking inbox","#e9b452"],["etiquette","🙏","Etiquette","#C2410C"],["scams","🛡️","Scam shield","#F28B5B"],["dates","📅","Best dates","#3B82F6"],["members","🎟️","Members only","#EC4899"]];
  return `<section class="ovsec"><div class="ovhead"><h2 class="sec">🧰 Travel smart</h2></div><div class="qa fun">${T3.map(([t,ic,l,col])=>`<button data-qsgo="${t}" style="--qc:${col}"><span class="qi" aria-hidden="true">${ic}</span>${l}</button>`).join("")}</div></section>`;
}
/* colour system: 60% deep navy base, 30% layered surfaces, 10% accent — gold for actions, one hue per section, tints taken from each city's photo */
const CITY_TINTS = {dubai:["#2B6CB0","#E9B452"], paris:["#E58A3A","#7C5CBF"], istanbul:["#F0803C","#8E3B8E"], tokyo:["#5B5BD6","#E05C8A"]};
function cityTint(k){ const pk = photoKey(k); if (pk && CITY_TINTS[pk]) return CITY_TINTS[pk]; const h = seedOf((countryOf(k)||{}).name || k) % 360; return [`hsl(${h} 62% 52%)`, `hsl(${(h+150)%360} 70% 60%)`]; }
