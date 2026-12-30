/* GuideMe City · Time of day sky, trips, globe, celebrations, swipe, quiz, near me, boarding pass QR */
/* ---------- time of day, weather, sky ---------- */
function cityHour(k){
  try { const s = new Intl.DateTimeFormat("en-GB",{timeZone:TZ[k]||"UTC",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date()); const [h,m] = s.split(":").map(Number); return {h, m, txt:s}; }
  catch(e){ const d = new Date(); return {h:d.getHours(), m:d.getMinutes(), txt:`${pad(d.getHours())}:${pad(d.getMinutes())}`}; }
}
const phaseOf = h => h>=5&&h<8 ? "dawn" : h>=8&&h<17 ? "day" : h>=17&&h<20 ? "sunset" : "night";
const PHASE = {dawn:{icon:"🌅",label:"Early morning"}, day:{icon:"☀️",label:"Daytime"}, sunset:{icon:"🌇",label:"Sunset"}, night:{icon:"🌙",label:"Night"}};
function weatherOf(k){ const LW = apiBase() && LIVE.weather[k]; if (LW && isFinite(LW.t)) return {t:LW.t, icon:LW.icon, live:true, desc:LW.desc}; const t = (CLIMATE[k]||[])[new Date().getMonth()]; if (t==null || !isFinite(t)) return null; return {t, icon: t>=32?"☀️":t>=24?"🌤️":t>=15?"⛅":t>=8?"🌥️":"🧥"}; }
function skyDecor(ph, rnd){
  if (ph==="night") return Array.from({length:40},()=>`<circle cx="${(rnd()*1000).toFixed(0)}" cy="${(rnd()*90).toFixed(0)}" r="${(rnd()*1.4+.4).toFixed(1)}" fill="#fff" opacity="${(rnd()*.6+.3).toFixed(2)}"/>`).join("") + `<circle cx="860" cy="38" r="20" fill="#F5F1DC"/><circle cx="870" cy="32" r="18" fill="#0E1A3A"/>`;
  if (ph==="day") return `<circle cx="870" cy="40" r="26" fill="#FFE07A"/><g fill="#fff" opacity=".9"><ellipse cx="200" cy="40" rx="46" ry="12"/><ellipse cx="230" cy="32" rx="30" ry="12"/><ellipse cx="560" cy="58" rx="40" ry="10"/><ellipse cx="585" cy="52" rx="24" ry="10"/></g>`;
  return `<circle cx="${ph==="dawn"?160:820}" cy="118" r="38" fill="${ph==="dawn"?"#FFD9A0":"#FFC36B"}" opacity=".95"/>`;
}
function skyline(k, ph, isoX){
  const rnd = mulberry(seedOf(k)+7), far = {dawn:"#B5A2B8",day:"#8FB1CC",sunset:"#6E3F6E",night:"#18244A"}[ph], near = {dawn:"#5A4A6B",day:"#3B5A78",sunset:"#2E1F3B",night:"#060B1C"}[ph];
  const row = (y0, hmin, hmax, fill, lit) => { let x = 0, out = ""; while (x < 1000){ const w = 26+Math.floor(rnd()*40), h = hmin+Math.floor(rnd()*(hmax-hmin)); out += `<rect x="${x}" y="${170-h}" width="${w-3}" height="${h}" fill="${fill}"/>`;
      if (lit) for (let wy = 170-h+8; wy < 164; wy += 12) for (let wx = x+5; wx < x+w-8; wx += 9) if (rnd() > .62) out += `<rect x="${wx}" y="${wy}" width="3" height="4" fill="#FFD36B" opacity=".85"/>`;
      x += w; } return out; };
  let lm = "";
  const country = isoX || (countryOf(k)||{}).iso;
  if (k==="dubai"){ lm = `<polygon fill="${near}" points="590,170 590,74 594,74 594,46 597,46 597,14 600,0 603,14 603,46 606,46 606,74 610,74 610,170"/><path fill="${near}" d="M806,170 L812,66 Q852,92 862,170 Z"/><rect x="809" y="56" width="3" height="16" fill="${near}"/><rect x="420" y="96" width="26" height="74" fill="${near}"/><polygon fill="${near}" points="420,96 433,78 446,96"/>`; }
  else if (k==="paris"){ lm = `<polygon fill="${near}" points="262,170 284,116 290,116 295,66 299,24 300,4 301,24 305,66 310,116 316,116 338,170 322,170 300,134 278,170"/><rect x="286" y="112" width="28" height="4" fill="${near}"/><rect x="666" y="124" width="52" height="46" fill="${near}"/><path fill="${near}" d="M672,124 Q692,84 712,124 Z"/><path fill="${near}" d="M666,132 Q672,116 680,132 Z M704,132 Q712,116 718,132 Z"/><rect x="690" y="80" width="4" height="10" fill="${near}"/>`; }
  else if (k==="istanbul"){ const mosque = (x,s) => `<rect x="${x-50*s}" y="${170-40*s}" width="${100*s}" height="${40*s}" fill="${near}"/><path fill="${near}" d="M${x-38*s},${170-40*s} Q${x},${170-98*s} ${x+38*s},${170-40*s} Z"/><path fill="${near}" d="M${x-58*s},${170-30*s} Q${x-46*s},${170-56*s} ${x-34*s},${170-30*s} Z M${x+34*s},${170-30*s} Q${x+46*s},${170-56*s} ${x+58*s},${170-30*s} Z"/>${[-72,72].map(dx=>`<rect x="${x+dx*s-3}" y="${170-112*s}" width="6" height="${112*s}" fill="${near}"/><polygon fill="${near}" points="${x+dx*s-4},${170-112*s} ${x+dx*s},${170-134*s} ${x+dx*s+4},${170-112*s}"/>`).join("")}`;
    lm = mosque(330,1) + mosque(720,.8) + `<rect x="520" y="76" width="22" height="94" fill="${near}"/><polygon fill="${near}" points="516,78 531,44 546,78"/>`; }
  else { const t = 300 + Math.floor(rnd()*400); lm = `<rect x="${t}" y="40" width="18" height="130" fill="${near}"/><polygon fill="${near}" points="${t-2},42 ${t+9},10 ${t+20},42"/><path fill="${near}" d="M${t+120},170 V124 H${t+200} V170 Z M${t+126},124 Q${t+160},78 ${t+194},124 Z"/>${country==="JP"?`<path fill="${near}" d="M${t-200},170 V120 H${t-150} V170 Z M${t-214},122 H${t-136} L${t-146},112 H${t-204} Z M${t-206},104 H${t-144} L${t-152},96 H${t-198} Z"/>`:""}`; }
  return `<g>${row(170, 40, 110, far, false)}</g>${lm}<g>${row(170, 18, 64, near, ph==="night")}</g>`;
}
function skyband(){
  const k = state.city, c = city(), tm = cityHour(k), ph = phaseOf(tm.h), w = weatherOf(k);
  return `<div class="skyband ph-${ph}"><svg class="skysvg" viewBox="0 0 1000 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${skyDecor(ph, mulberry(seedOf(k)))}${skyline(k, ph)}</svg>
    <div class="skyinfo"><span class="chip">${PHASE[ph].icon} ${tm.txt} in ${esc(c.name)} · ${PHASE[ph].label}</span>${w?`<span class="chip">${w.icon} ${w.live?`Now ${w.t}°C · ${w.desc}`:`Usually about ${w.t}°C in ${MONTHS[new Date().getMonth()]}`}</span>`:""}</div></div>`;
}
function nowChip(){ const tm = cityHour(state.city), ph = phaseOf(tm.h), w = weatherOf(state.city); return `<div class="nowchip"><span>${PHASE[ph].icon} ${tm.txt} ${T("localTime")}</span>${w?`<span>· ${w.icon} ${w.live?"now":"about"} ${w.t}°C</span>`:""}</div>`; }
function rightNow(){
  const c = city(), ph = phaseOf(cityHour(state.city).h), w = weatherOf(state.city), hot = w && w.t>=33;
  const rx = {dawn:/morning|early|opening|sunrise/i, day:/./, sunset:/sunset|evening|dusk|golden|dark/i, night:/night|dark|evening|after 2/i}[ph];
  let pick = c.places.filter(p => rx.test(p.best) || (ph==="night" && p.evening));
  if (ph==="day") pick = c.places.filter(p => hot ? !OUTDOOR.includes(p.id) : nowHour < p.peak[0] || nowHour >= p.peak[1]);
  pick = pick.slice(0,3); if (!pick.length) pick = c.places.slice(0,2);
  const why = {dawn:"Quiet early hours", day: hot ? "Too hot outside — cool indoor picks" : "Quiet right now", sunset:"Made for sunset", night:"Good after dark"}[ph];
  return `<div class="rightnow"><b>${PHASE[ph].icon} Right now:</b><span class="small">${why}</span>${pick.map(p=>`<button class="toggle" data-detail="${p.id}">${p.icon} ${esc(shortName(p.name))}</button>`).join("")}</div>`;
}

/* ---------- trips and countdown ---------- */
const dayDiff = ds => Math.round((new Date(ds+"T12:00") - new Date(today+"T12:00"))/86400000);
function tripLabel(t){ if (!t) return ""; const d = dayDiff(t.start), e = t.end ? dayDiff(t.end) : d;
  return d > 1 ? `${d} days to go` : d === 1 ? "Tomorrow!" : (d <= 0 && e >= 0) ? `You’re here — day ${1-d}` : "Trip finished"; }
function tripLine(){ const t = state.trips[state.city];
  return t ? `<div class="tripline">✈️ ${tripLabel(t)} <button class="linkbtn" data-tripdates="1">Change dates</button></div>` : `<button class="linkbtn tripset" data-tripdates="1">✈️ Set your trip dates</button>`; }
function tripDialog(){
  const t = state.trips[state.city] || {start:addDays(today,14), end:addDays(today,18)};
  $("#dlg").classList.remove("wide");
  openDialog(`<h2>Trip to ${esc(city().name)}</h2><p style="color:var(--muted);margin:0">We’ll count down on your home screen.</p>
    <label>Arrive<input type="date" id="tdS" value="${t.start}"></label><label>Leave<input type="date" id="tdE" value="${t.end||t.start}"></label>
    <div class="row">${state.trips[state.city]?`<button class="btn alt" id="tdDel" style="margin-inline-end:auto">Remove dates</button>`:""}<button class="btn alt" id="dlgCancel">Cancel</button><button class="btn gold" id="dlgOk">Save dates</button></div>`,
    () => { const s = $("#tdS").value, e = $("#tdE").value; if (!s){ toast("Pick your arrival date"); return false; } state.trips[state.city] = {start:s, end: e && e>=s ? e : s}; save(); render(); toast(tripLabel(state.trips[state.city])); },
    () => { const d = $("#tdDel"); if (d) d.onclick = () => { delete state.trips[state.city]; save(); $("#dlg").close(); render(); }; });
}
function nextTrip(){
  const c = [...Object.entries(state.trips||{}).filter(([k])=>DATA[k]).map(([k,t])=>({k, start:t.start, end:t.end||t.start})), ...state.cart.filter(t=>t.date && DATA[t.city]).map(t=>({k:t.city, start:t.date, end:t.date}))].filter(t=>dayDiff(t.end) >= 0);
  return c.sort((a,b)=>a.start<b.start?-1:1)[0] || null;
}
function widgetsHTML(){
  const nt = nextTrip(), k = nt ? nt.k : (DATA[state.city] ? state.city : "dubai"), c = DATA[k]; if (!c) return "";
  const homeCur = (state.profile && state.profile.cur) || "USD", w = weatherOf(k), tm = cityHour(k), ph = phaseOf(tm.h);
  const tk = state.cart.filter(t=>t.date && dayDiff(t.date)>=0).sort((a,b)=>a.date<b.date?-1:1)[0];
  const f = v => new Intl.NumberFormat("en",{maximumFractionDigits: v<1?4:2}).format(v);
  const ws = [];
  if (nt){ const d = dayDiff(nt.start); ws.push(`<button class="widget hot" data-openc="${k}"><span class="wk">Countdown</span><span class="wv">${d>0?d:"🎉"}</span><span>${d>1?`days to ${esc(c.name)}`:d===1?`Tomorrow: ${esc(c.name)}!`:`You’re in ${esc(c.name)}`}</span></button>`); }
  if (tk) ws.push(`<button class="widget" data-openc="${tk.city}" data-totab="tickets"><span class="wk">Next ticket</span><span class="wv sm">${esc(shortName(tk.name))}</span><span class="small">${new Date(tk.date+"T12:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}</span></button>`);
  if (FX[homeCur] && FX[c.cur] && homeCur!==c.cur) ws.push(`<button class="widget" data-openc="${k}" data-totab="kit"><span class="wk">Money</span><span class="wv sm">1 ${homeCur} = ${f(FX[homeCur]/FX[c.cur])} ${c.cur}</span><span class="small">ECB rate, ${FX_DATE}</span></button>`);
  ws.push(`<button class="widget" data-openc="${k}"><span class="wk">${esc(c.name)} now</span><span class="wv">${PHASE[ph].icon} ${tm.txt}</span><span class="small">${w?(w.live?`${w.icon} ${w.t}°C now · ${w.desc}`:`${w.icon} usually about ${w.t}°C this month`):""}</span></button>`);
  if (!isGuest()) ws.unshift(streakWidget());
  return `<div class="widgets" aria-label="Your trip at a glance">${ws.join("")}</div>`;
}

/* ---------- globe ---------- */
let GLOBE = {rot:[30,15], target:null, raf:0, hl:null};
function startDotGlobe(){
  const cv = $("#globe"); if (!cv) return; cancelAnimationFrame(GLOBE.raf);
  const css = getComputedStyle(document.documentElement), col = n => css.getPropertyValue(n).trim();
  const C = {dot:col("--muted")||"#5E6B7D", ready:col("--ok")||"#0E8C7A", hl:col("--accent")||"#F2A900", ring:col("--line")||"#D6DEE6"};
  const ready = new Set(Object.values(COUNTRIES).map(co=>co.iso)), still = reduceMotion();
  const draw = () => {
    if (state.screen!=="home" || !cv.isConnected) return;
    const dpr = window.devicePixelRatio||1, size = cv.clientWidth||300; if (cv.width !== Math.round(size*dpr)){ cv.width = cv.height = Math.round(size*dpr); }
    const x = cv.getContext("2d"); if (!x) return; const R = cv.width/2*0.92, cx = cv.width/2, cy = cv.height/2;
    if (GLOBE.target){ const [tl,tp] = GLOBE.target, dl = ((tl-GLOBE.rot[0]+540)%360)-180, dp = tp-GLOBE.rot[1]; GLOBE.rot[0] += still?dl:dl*0.07; GLOBE.rot[1] += still?dp:dp*0.07; }
    else if (!still) GLOBE.rot[0] -= 0.12;
    x.clearRect(0,0,cv.width,cv.height);
    const g = x.createRadialGradient(cx-R*.35, cy-R*.4, R*.1, cx, cy, R); g.addColorStop(0,"rgba(130,180,230,.30)"); g.addColorStop(1,"rgba(40,80,150,.10)");
    x.fillStyle = g; x.beginPath(); x.arc(cx,cy,R,0,Math.PI*2); x.fill(); x.strokeStyle = C.ring; x.lineWidth = dpr; x.stroke();
    const l0 = GLOBE.rot[0]*Math.PI/180, p0 = GLOBE.rot[1]*Math.PI/180, sp0 = Math.sin(p0), cp0 = Math.cos(p0), dr = Math.max(1.1*dpr, R/120);
    const proj = (la,ln) => { const p = la*Math.PI/180, l = ln*Math.PI/180 - l0, cp = Math.cos(p), z = sp0*Math.sin(p) + cp0*cp*Math.cos(l); return [cx + R*cp*Math.sin(l), cy - R*(cp0*Math.sin(p) - sp0*cp*Math.cos(l)), z]; };
    for (const [la,ln,iso] of GEO_DOTS){ const [X,Y,z] = proj(la, ln); if (z <= 0) continue; const isH = iso===GLOBE.hl;
      x.globalAlpha = 0.2 + 0.8*z; x.fillStyle = isH ? C.hl : ready.has(iso) ? C.ready : C.dot; x.beginPath(); x.arc(X,Y,isH?dr*1.45:dr,0,Math.PI*2); x.fill(); }
    if (GLOBE.hl && CENTROIDS[GLOBE.hl]){ const [la,ln] = CENTROIDS[GLOBE.hl], [X,Y,z] = proj(la,ln);
      if (z > 0){ const t = (performance.now()%1600)/1600; x.globalAlpha = (1-t)*z; x.strokeStyle = C.hl; x.lineWidth = 2*dpr; x.beginPath(); x.arc(X,Y,dr*3+t*R*.14,0,Math.PI*2); x.stroke(); x.globalAlpha = 1; x.fillStyle = C.hl; x.beginPath(); x.arc(X,Y,dr*2.4,0,Math.PI*2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 1.5*dpr; x.stroke(); } }
    x.globalAlpha = 1; GLOBE.raf = requestAnimationFrame(draw);
  };
  draw();
}
function globeTo(iso){
  if (!iso) return; let c = CENTROIDS[iso];
  if (!c){ const co = Object.values(COUNTRIES).find(x=>x.iso===iso); if (co && CENTRE[co.cities[0]]) c = CENTRE[co.cities[0]]; }
  if (!c) return; GLOBE.hl = iso; GLOBE.target = [c[1], Math.max(-45, Math.min(45, c[0]))];
  const cap = $("#globeCap"); if (cap){ const n = (COUNTRY_LIST.find(x=>x.iso===iso)||{}).name; cap.textContent = n ? `${flagOf(iso)} ${n}` : ""; }
}

/* ---------- celebrations and sound ---------- */
function confetti(){
  if (reduceMotion()) return; const dpr = window.devicePixelRatio||1, cv = document.createElement("canvas"); cv.className = "confetti";
  const W = cv.width = innerWidth*dpr, H = cv.height = innerHeight*dpr; document.body.appendChild(cv); const x = cv.getContext("2d"); if (!x){ cv.remove(); return; }
  const cols = ["#F2A900","#0E8C7A","#C2410C","#7C3AED","#3B82F6","#EC4899"];
  const ps = Array.from({length:150},()=>({x:W/2+(Math.random()-.5)*W*.3, y:H*.38, vx:(Math.random()-.5)*16*dpr, vy:(-Math.random()*15-6)*dpr, r:Math.random()*6, vr:(Math.random()-.5)*.3, w:(6+Math.random()*6)*dpr, h:(8+Math.random()*8)*dpr, c:cols[Math.floor(Math.random()*cols.length)]}));
  let f = 0; (function tick(){ x.clearRect(0,0,W,H); ps.forEach(p=>{ p.vy += .45*dpr; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w/2,-p.h/2,p.w,p.h); x.restore(); }); if (++f < 140) requestAnimationFrame(tick); else cv.remove(); })();
}
function audio(){ try { const A = window.AudioContext || window.webkitAudioContext; return audio.ac || (audio.ac = new A()); } catch(e){ return null; } }
function thump(){ if (state.sound===false) return; const ac = audio(); if (!ac) return; try { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = "sine"; o.frequency.setValueAtTime(170,t); o.frequency.exponentialRampToValueAtTime(42,t+.2); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.7,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+.28); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+.3);
  const b = ac.createBuffer(1, Math.floor(ac.sampleRate*.08), ac.sampleRate), d = b.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = (Math.random()*2-1)*Math.pow(1-i/d.length,3);
  const n = ac.createBufferSource(), g2 = ac.createGain(); n.buffer = b; g2.gain.value = .3; n.connect(g2).connect(ac.destination); n.start(t); } catch(e){} }
function chime(ok){ if (state.sound===false) return; const ac = audio(); if (!ac) return; try { const t = ac.currentTime; (ok?[660,880]:[300,220]).forEach((fq,i)=>{ const o = ac.createOscillator(), g = ac.createGain(); o.type = ok?"triangle":"square"; o.frequency.value = fq; g.gain.setValueAtTime(.0001,t+i*.1); g.gain.exponentialRampToValueAtTime(ok?.25:.08,t+i*.1+.01); g.gain.exponentialRampToValueAtTime(.0001,t+i*.1+.22); o.connect(g).connect(ac.destination); o.start(t+i*.1); o.stop(t+i*.1+.25); }); } catch(e){} }
function stampFx(p){ if (!p) return; thump(); if (reduceMotion()) return; const el = document.createElement("div"); el.className = "stampfx"; el.setAttribute("aria-hidden","true");
  el.innerHTML = `<div class="stampin"><span>${p.icon}</span><b>VISITED</b><small>${esc(city().name.toUpperCase())} · ${new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short"}).toUpperCase()}</small></div>`;
  document.body.appendChild(el); setTimeout(()=>el.remove(), 1500); }
function badgeCount(){
  const all = Object.entries(DATA).flatMap(([k,c])=>c.places.map(p=>({...p,k}))), byCity = {};
  all.forEach(p=>{ if (state.stamps[p.id]) byCity[p.k] = (byCity[p.k]||0)+1; });
  let n = Object.keys(state.stamps).length ? 1 : 0;
  Object.entries(byCity).forEach(([k,v])=>{ if (v>=3) n++; if (v===DATA[k].places.length) n++; });
  if (all.filter(p=>p.adult===0 && state.stamps[p.id]).length >= 2) n++;
  if (Object.keys(byCity).length >= 2) n++;
  if (Object.values(state.quiz||{}).some(q=>q.best >= q.total-1)) n++;
  return n;
}
function checkBadges(){ const n = badgeCount(); if (state.badgesSeen==null){ state.badgesSeen = n; return; }
  if (n > state.badgesSeen){ state.badgesSeen = n; save(); setTimeout(()=>{ confetti(); chime(true); toast("🏅 New badge earned! See it in your Passport."); }, 450); } else if (n < state.badgesSeen) state.badgesSeen = n; }

/* ---------- swipe to plan ---------- */
function swipeState(){ return state.swipe[state.city] || (state.swipe[state.city] = {liked:[], skipped:[], hist:[]}); }
function viewSwipe(){
  const c = city(), s = swipeState(), left = c.places.filter(p=>!s.liked.includes(p.id) && !s.skipped.includes(p.id)), done = c.places.length - left.length;
  const head = `<h2 class="sec">Swipe to plan</h2><p class="lead">Swipe right on places you’d love to see and left to skip. We’ll build your day from your favourites.</p>`;
  if (!left.length){ const liked = c.places.filter(p=>s.liked.includes(p.id));
    return head + `<div class="swdone"><div class="score">${liked.length} ❤</div><p>${liked.length ? "Your favourites in "+esc(c.name)+":" : "You skipped everything. Want another look?"}</p>
      <div class="chips" style="justify-content:center">${liked.map(p=>`<button class="toggle" data-detail="${p.id}">${p.icon} ${esc(shortName(p.name))}</button>`).join("")}</div>
      <div class="links" style="justify-content:center;margin-top:18px">${liked.length?`<button class="btn gold" id="swBuild">Build my day from these</button>`:""}<button class="btn alt" id="swReset">Start again</button></div></div>`; }
  const r = p => revSummary(p).r;
  return head + `<div class="swipewrap"><div class="small" style="margin-bottom:10px">${done+1} of ${c.places.length}</div><div class="swstack">
    ${left.slice(0,3).reverse().map((p,i,arr)=>{ const pos = arr.length-1-i; return `<article class="swcard ${pos===0?"top":"back"+pos}" ${pos===0?`id="swTop" data-pid="${p.id}"`:""} aria-hidden="${pos!==0}">
      <span class="swlabel like">LIKE</span><span class="swlabel nope">SKIP</span>
      <div class="bigicon" aria-hidden="true">${p.icon}</div><div>${p.adult===0?`<span class="pill free">Free</span>`:""}${p.gem?`<span class="pill gem">💎 Gem</span>`:""}<span class="pill">${esc(p.type)}</span></div>
      <h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>${p.tip?`<p class="small">💡 ${esc(p.tip)}</p>`:""}
      <div class="swfoot"><b>${p.adult>0?"From "+money(comparePrices(p)[0].t,c.cur):p.adult<0?"Check price":"Free"}</b><span><span class="stars">★</span> ${r(p)} · ⏱ ${durText(p.dur)}</span></div></article>`; }).join("")}
    </div><div class="swbtns"><button class="swbtn" data-sw="skip" aria-label="Skip">✖</button><button class="swbtn sm" data-sw="undo" aria-label="Undo" ${s.hist.length?"":"disabled"}>↺</button><button class="swbtn like" data-sw="like" aria-label="Like">❤</button></div>
    <p class="small" style="text-align:center">Tip: drag the card, or use the ← and → keys.</p></div>`;
}
function swipeDecide(kind){
  const s = swipeState(), top = $("#swTop");
  if (kind==="undo"){ const last = s.hist.pop(); if (last){ s.liked = s.liked.filter(x=>x!==last); s.skipped = s.skipped.filter(x=>x!==last); save(); render(); } return; }
  if (!top) return; const id = top.dataset.pid;
  top.classList.remove("dragging"); top.style.transform = ""; top.classList.add(kind==="like"?"fly-like":"fly-nope");
  if (kind==="like") chime(true);
  setTimeout(()=>{ (kind==="like"?s.liked:s.skipped).push(id); s.hist.push(id); save(); render(); }, reduceMotion()?0:260);
}
function wireSwipe(){
  const el = $("#swTop"); if (!el) return; let sx = 0, sy = 0, dx = 0, on = false;
  const like = el.querySelector(".like"), nope = el.querySelector(".nope");
  el.onpointerdown = e => { on = true; sx = e.clientX; sy = e.clientY; dx = 0; el.setPointerCapture(e.pointerId); el.classList.add("dragging"); };
  el.onpointermove = e => { if (!on) return; dx = e.clientX - sx; const dy = (e.clientY - sy)*.2; el.style.transform = `translate(${dx}px,${dy}px) rotate(${dx/18}deg)`; like.style.opacity = Math.max(0, Math.min(1, dx/100)); nope.style.opacity = Math.max(0, Math.min(1, -dx/100)); };
  el.onpointerup = el.onpointercancel = () => { if (!on) return; on = false; if (dx > 100) swipeDecide("like"); else if (dx < -100) swipeDecide("skip"); else { el.classList.remove("dragging"); el.style.transform = ""; like.style.opacity = nope.style.opacity = 0; } };
}
document.addEventListener("keydown", e => { if (state.tab!=="swipe" || state.screen!=="city" || $("#dlg").open || /input|select|textarea/i.test(e.target.tagName)) return; if (e.key==="ArrowRight") swipeDecide("like"); if (e.key==="ArrowLeft") swipeDecide("skip"); });

/* ---------- city quiz ---------- */
let QZ = null;
function buildQuiz(k){
  const c = DATA[k], K = KIT[k] || {}, co = countryOf(k) || {}, others = Object.keys(DATA).filter(x=>x!==k), rnd = mulberry(seedOf(k)+Date.now()%997);
  const shuffle = a => a.map(v=>[rnd(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
  const pick = (a, pool) => shuffle([a, ...shuffle([...new Set(pool.filter(x=>x && x!==a))]).slice(0,3)]);
  const qs = [], where = co.name || c.name;
  const pol = (K.emergency||[])[0]; if (pol) qs.push({q:`Which number do you call for “${pol[0]}” in ${where}?`, a:pol[1], opts:pick(pol[1], ["911","112","999","110","100","17","119","155"]), why:`In ${where}, “${pol[0]}” is ${pol[1]}.`});
  const ty = ((K.phrases||{}).list||[]).find(x=>x[0]==="Thank you");
  if (ty){ const pool = others.map(o=>(((KIT[o]||{}).phrases||{}).list||[]).find(x=>x[0]==="Thank you")).filter(Boolean).map(x=>x[1]).concat(["Gracias","Danke","Grazie","Arigatō","Obrigado","Spasibo"]); qs.push({q:"How do you say “Thank you” here?", a:ty[1], opts:pick(ty[1], pool), why:`“${ty[1]}” — say it like “${ty[2]}”.`}); }
  const free = c.places.filter(p=>p.adult===0), paid = c.places.filter(p=>p.adult>0);
  if (free.length && paid.length>=2) qs.push({q:"Which of these is free to visit?", a:free[0].name, opts:pick(free[0].name, paid.map(p=>p.name)), why:`${free[0].name} costs nothing to visit.`});
  const cl = c.places.find(p=>CLOSED[p.id]); if (cl){ const day = DAYS[CLOSED[cl.id][0]]; qs.push({q:`Which place is closed on ${day}?`, a:cl.name, opts:pick(cl.name, c.places.filter(p=>!CLOSED[p.id]).map(p=>p.name)), why:`${cl.name} is closed on ${day}, so plan around it.`}); }
  const gem = c.places.find(p=>p.gem); if (gem && c.places.length>3) qs.push({q:"Which one is the hidden gem locals love?", a:gem.name, opts:pick(gem.name, c.places.filter(p=>!p.gem).map(p=>p.name)), why:gem.tip||gem.desc});
  const tip = (K.tipping||[])[0]; if (tip){ const pool = others.map(o=>((KIT[o]||{}).tipping||[])[0]).filter(Boolean).map(x=>x[1]).concat(["Tipping is seen as rude.","Always tip 25%."]); qs.push({q:`What’s the usual tip at restaurants?`, a:tip[1], opts:pick(tip[1], pool), why:tip[1]}); }
  if (c.cur!=="USD" && FX[c.cur]){ const v = 100*FX[c.cur]; if (v >= 3){ const f = n => fmt(Math.round(n), "USD"), a = f(v); qs.push({q:`Roughly how much is 100 ${c.cur} in US dollars?`, a, opts:pick(a, [f(v*3), f(v/3), f(v*8)]), why:`100 ${c.cur} is about ${a} at the latest rate.`}); } }
  const exp = paid.slice().sort((a,b)=>b.adult-a.adult)[0]; if (exp && paid.length>=3) qs.push({q:"Which ticket costs the most?", a:exp.name, opts:pick(exp.name, paid.filter(p=>p!==exp).map(p=>p.name)), why:`${exp.name} is about ${money(exp.adult,c.cur)} per adult.`});
  return shuffle(qs).slice(0,7);
}
function viewQuiz(){
  const c = city(), best = (state.quiz||{})[state.city];
  if (!QZ || QZ.k !== state.city) QZ = {k:state.city, qs:buildQuiz(state.city), i:0, score:0, picked:null, done:false};
  const head = `<h2 class="sec">${esc(c.name)} quiz</h2><p class="lead">How well do you know ${esc(c.name)}? Each right answer earns 20 points the first time you play.${best?` Your best: ${best.best}/${best.total}.`:""}</p>`;
  if (QZ.qs.length < 3) return head + `<div class="empty">Not enough info about ${esc(c.name)} for a quiz yet.</div>`;
  if (QZ.done){ const t = QZ.qs.length, pts = QZ.pts||0;
    return head + `<div class="quiz"><div class="qcard qend"><div class="score">${QZ.score}/${t}</div><p><b>${QZ.score===t?"Perfect! You’re a local already 🏆":QZ.score>=t-2?"Great job! 🌟":"Nice try — you’ll know it all by the end of the trip ✈️"}</b></p>${pts?`<p>+${pts} points added to your account</p>`:""}<div class="links" style="justify-content:center"><button class="btn gold" id="qzAgain">Play again</button><button class="btn alt" data-subtab="kit">Back to travel kit</button></div></div></div>`; }
  const q = QZ.qs[QZ.i], ans = QZ.picked;
  return head + `<div class="quiz"><div class="small">Question ${QZ.i+1} of ${QZ.qs.length} · ${QZ.score} right</div><div class="qbar"><i style="width:${QZ.i/QZ.qs.length*100}%"></i></div>
    <div class="qcard"><h3>${esc(q.q)}</h3><div class="qopts">${q.opts.map((o,j)=>`<button class="qopt ${ans!=null?(o===q.a?"right":j===ans?"wrong":""):""}" data-qa="${j}" ${ans!=null?"disabled":""}>${esc(o)}</button>`).join("")}</div>
    ${ans!=null?`<div class="qwhy">${q.opts[ans]===q.a?"✅ Correct!":"❌ Not quite."} ${esc(q.why)}</div><div class="row"><button class="btn gold" id="qzNext">${QZ.i+1<QZ.qs.length?"Next question":"See my score"}</button></div>`:""}</div></div>`;
}
function quizAnswer(j){ const q = QZ.qs[QZ.i]; if (QZ.picked!=null) return; QZ.picked = j; const ok = q.opts[j]===q.a; if (ok) QZ.score++; chime(ok); render(); }
function quizNext(){
  if (QZ.i+1 < QZ.qs.length){ QZ.i++; QZ.picked = null; render(); return; }
  QZ.done = true; const prev = state.quiz[state.city], t = QZ.qs.length;
  QZ.pts = prev ? 0 : QZ.score*20; state.points += QZ.pts;
  state.quiz[state.city] = {best:Math.max(QZ.score, prev?prev.best:0), total:t}; save();
  if (QZ.score >= t-1) confetti(); render();
}

/* ---------- near me, voice, night map, scratch map ---------- */
function km(a,b,c2,d){ const R = 6371, r = Math.PI/180, x = Math.sin((c2-a)*r/2)**2 + Math.cos(a*r)*Math.cos(c2*r)*Math.sin((d-b)*r/2)**2; return 2*R*Math.asin(Math.sqrt(x)); }
function nearMe(){
  if (!navigator.geolocation){ toast("Location isn’t available on this device."); return; }
  toast("Finding where you are…");
  navigator.geolocation.getCurrentPosition(pos => {
    const la = pos.coords.latitude, ln = pos.coords.longitude;
    const all = Object.entries(DATA).flatMap(([k,c])=>c.places.filter(p=>GO[p.id]).map(p=>({k, p, d:km(la,ln,GO[p.id].lat,GO[p.id].lng)}))).sort((a,b)=>a.d-b.d);
    if (!all.length) return; const near = all[0];
    if (near.d < 80){ if (near.k !== state.city){ state.city = near.k; state.screen = "city"; state.tab = "places"; save(); render(); }
      const list = all.filter(x=>x.k===near.k).slice(0,6), fd = d => d<1 ? `${Math.round(d*1000)} m` : `${d.toFixed(1)} km`;
      $("#dlg").classList.remove("wide");
      openDialog(`<h2>📍 Closest to you</h2><p style="color:var(--muted);margin:0">In ${esc(DATA[near.k].name)}, sorted by distance.</p><ul class="cmp">${list.map(x=>`<li style="grid-template-columns:1fr auto"><div><div class="pn">${x.p.icon} ${esc(x.p.name)}</div><div class="perks">${fd(x.d)} away · about ${Math.max(2,Math.round(x.d*13))} min on foot</div></div><button class="btn" data-detail="${x.p.id}">View</button></li>`).join("")}</ul><div class="row"><button class="btn alt" id="dlgCancel">Close</button><button hidden id="dlgOk"></button></div>`, ()=>{});
    } else toast(`You’re about ${Math.round(near.d)} km from ${DATA[near.k].name}, the nearest city with a guide. Search your country to build one.`);
  }, err => toast(err.code===1 ? "Location access is blocked here. Allow location to use Near me." : "Couldn’t find your location. Try again in a moment."), {timeout:10000, maximumAge:300000});
}
function voiceSearch(btn){
  if (!MIC){ toast("Voice search isn’t supported in this browser."); return; }
  try { const r = new MIC(); r.lang = state.lang==="ar" ? "ar-AE" : "en-US"; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = e => { const t = e.results[0][0].transcript.replace(/[.?!]$/,"").trim(); const inp = $("#destQ"); if (inp) inp.value = t; state.homeQ = t; go(t); };
    r.onerror = e => toast(e.error==="not-allowed" || e.error==="service-not-allowed" ? "Microphone access isn’t allowed here." : "Didn’t catch that. Try again.");
    r.onend = () => btn.classList.remove("listening"); btn.classList.add("listening"); r.start(); toast("Listening… say a country or city"); } catch(e){ toast("Voice search couldn’t start."); }
}
const mapIsNight = () => state.mapNight==="on" || (state.mapNight!=="off" && phaseOf(cityHour(state.city).h)==="night");
let MAP_DROPPED = {};
function dropClass(){ if (reduceMotion() || MAP_DROPPED[state.city]) return ""; MAP_DROPPED[state.city] = 1; return "dropin"; }
function visitedIsos(){ const s = new Set(state.beenTo||[]);
  Object.entries(DATA).forEach(([k,c])=>{ const co = countryOf(k); if (co && (c.places.some(p=>state.stamps[p.id]) || (SNAPS||[]).some(x=>x.city===k))) s.add(co.iso); }); return s; }
function scratchMap(){
  const v = visitedIsos(), W = 360, H = 170, X = ln => ((ln+180)/360*W).toFixed(1), Y = la => ((84-la)/142*H).toFixed(1);
  const dots = GEO_DOTS.map(([la,ln,iso])=>`<circle cx="${X(ln)}" cy="${Y(la)}" r="1.05" class="${v.has(iso)?"sv":"sd"}"/>`).join("");
  const small = [...v].filter(i=>!GEO_DOTS.some(d=>d[2]===i) && CENTROIDS[i]).map(i=>`<circle cx="${X(CENTROIDS[i][1])}" cy="${Y(CENTROIDS[i][0])}" r="2.2" class="sv"/>`).join("");
  const pct = Math.round(v.size/195*100), nm = i => (COUNTRY_LIST.find(x=>x.iso===i)||{}).name || i;
  return `<section class="scratch"><div class="scrhead"><div><h2 class="sec">My scratch map</h2><p class="lead" style="margin:0">${v.size} ${v.size===1?"country":"countries"} · ${pct}% of the world</p></div>
    <label class="small">Add a country you’ve been to<select id="beenSel"><option value="">Choose…</option>${COUNTRY_LIST.filter(x=>!v.has(x.iso)).map(x=>`<option value="${x.iso}">${esc(x.name)}</option>`).join("")}</select></label></div>
    <div class="scrmap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="World map with ${v.size} visited countries">${dots}${small}</svg></div>
    ${v.size?`<div class="chips" style="margin-top:12px">${[...v].map(i=>`<span class="pill goldp">${flagOf(i)} ${esc(nm(i))}${(state.beenTo||[]).includes(i)?` <button class="xbtn" data-unbeen="${i}" aria-label="Remove ${esc(nm(i))}">×</button>`:""}</span>`).join("")}</div>`:`<p class="small">Mark places as visited or add countries you’ve been to, and watch the map light up.</p>`}</section>`;
}

/* ---------- boarding pass QR ---------- */
function qrSVG(text){
  try { if (window.qrcode){ const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({cellSize:4, margin:2, scalable:true}); } } catch(e){}
  const r = mulberry(seedOf(text)), n = 21; let s = ""; for (let y=0;y<n;y++) for (let x=0;x<n;x++){ const fin = (x<7&&y<7)||(x>=n-7&&y<7)||(x<7&&y>=n-7); const on = fin ? ((x%6===0||y%6===0||(x>=2&&x<=4&&y>=2&&y<=4)) && !(x>6&&x<n-7) ) : r()>.5; if (on) s += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
  return `<svg viewBox="-1 -1 ${n+2} ${n+2}" xmlns="http://www.w3.org/2000/svg"><rect x="-1" y="-1" width="${n+2}" height="${n+2}" fill="#fff"/><g fill="#111">${s}</g></svg>`;
}
const refOf = (t,i) => "GM-" + ((seedOf(String(t.name)+String(t.date)+i)*7919 + i*131) % 1679616).toString(36).toUpperCase().padStart(4,"0");
