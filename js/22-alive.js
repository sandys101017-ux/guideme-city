/* GuideMe City · Bring it to life
   1. Play & earn bar (streak, points, stamps, today's mission, daily world quiz) on home and city pages
   2. "Did you know?" facts from the built-in country data and Wikipedia, with read-aloud
   3. Watch & explore: travel videos and 360° street views for each city and sight
   4. Motion: live clock, photo slow-zoom, cards that glide in, weather in the background */

const reduceMo = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const gmSpeak = (text) => { try { const s = speechSynthesis; if (s.speaking){ s.cancel(); return false; } const u = new SpeechSynthesisUtterance(text); u.rate = 0.98; s.gmSpeak(u); return true; } catch(e){ toast("Reading aloud isn’t available in this browser"); return false; } };
const seeded = seed => { let a = seed>>>0; return () => { a = (a + 0x6D2B79F5)>>>0; let t = a; t = Math.imul(t ^ t>>>15, t | 1); t ^= t + Math.imul(t ^ t>>>7, t | 61); return ((t ^ t>>>14)>>>0) / 4294967296; }; };
const daySeed = () => [...today].reduce((a,ch)=>a*31 + ch.charCodeAt(0), 7);

// Own pop-up window, so the app's main dialog is never disturbed
function gmDialog(){ let d = document.getElementById("gmDlg"); if (!d){ d = document.createElement("dialog"); d.id = "gmDlg"; d.className = "gmdlg"; document.body.appendChild(d); d.addEventListener("close", () => { try { speechSynthesis.cancel(); } catch(e){} if (d.querySelector("iframe")) d.innerHTML = ""; }); } return d; }

/* ---------- 1. Play & earn ---------- */
function playBar(where){
  if (isGuest()) return "";
  const st = state.streak || {count:0}, stamps = Object.keys(state.stamps||{}).length, M = missionState(), wq = state.wq || {};
  const quizDone = wq.date === today;
  const mission = M ? (M.ms.done ? `<span class="pill free">Done ✓</span>` : M.ok ? `<button class="btn gold" id="msClaim">Claim +30</button>` : `<span class="small">+30 points</span>`) : "";
  return `<section class="playbar" aria-label="Play and earn">
    <div class="pstats">
      <div class="pst"><span class="pe" aria-hidden="true">🔥</span><b>${st.count||0}</b><span>day streak</span></div>
      <div class="pst"><span class="pe" aria-hidden="true">⭐</span><b>${(state.points||0).toLocaleString("en")}</b><span>points</span></div>
      <div class="pst"><span class="pe" aria-hidden="true">🛂</span><b>${stamps}</b><span>stamps</span></div>
    </div>
    ${M ? `<div class="pmission"><span class="small">Today’s mission</span><b>${esc(M.m.t)}</b>${mission}</div>` : ""}
    <div class="pbtns">
      <button class="btn ${quizDone?"alt":"gold"}" data-worldquiz>${quizDone ? `Quiz done · ${wq.score}/5` : "🌍 Daily world quiz"}</button>
      ${where==="city" ? `<button class="btn alt" data-subtab="quiz">${esc(city().name)} quiz</button>` : ""}
      <button class="btn alt" data-rewards>🎁 Rewards</button>
    </div>
  </section>`;
}

// Daily world quiz: 5 questions about the world's countries, the same for everyone each day
function worldQuizQs(){
  const W = (WORLD||[]).filter(c=>c.un && c.cap), r = seeded(daySeed()), pickN = (a,n) => { const b = a.slice(), o = []; while (o.length<n && b.length) o.push(b.splice(Math.floor(r()*b.length),1)[0]); return o; };
  const opts = (right, pool) => pickN([right, ...pickN(pool.filter(x=>x && x!==right), 3)], 4);
  const qs = [], used = new Set(), C = () => { let c; do { c = W[Math.floor(r()*W.length)]; } while (used.has(c.iso)); used.add(c.iso); return c; };
  const makers = [
    () => { const c = C(); return {q:`What is the capital of ${c.n}?`, a:c.cap, o:opts(c.cap, W.map(x=>x.cap)), why:`${c.cap} is the capital of ${c.n}.`, iso:c.iso}; },
    () => { const c = C(); return {q:`Which country has this flag? ${flagOf(c.iso)}`, a:c.n, o:opts(c.n, W.filter(x=>x.reg===c.reg).map(x=>x.n)), why:`That’s the flag of ${c.n}.`, iso:c.iso}; },
    () => { const c = W.filter(x=>x.cur.length)[Math.floor(r()*W.length/2)] || C(); used.add(c.iso); const cur = c.cur[0]; return {q:`Where do people pay with the ${cur.n}?`, a:c.n, o:opts(c.n, W.filter(x=>!x.cur.some(y=>y.c===cur.c)).map(x=>x.n)), why:`The ${cur.n} (${cur.c}) is used in ${c.n}.`, iso:c.iso}; },
    () => { const c = W.filter(x=>x.drive==="Left")[Math.floor(r()*30)] || C(); used.add(c.iso); return {q:`Which side of the road do people drive on in ${c.n}?`, a:"Left", o:["Left","Right"], why:`In ${c.n} traffic keeps to the ${c.drive.toLowerCase()}.`, iso:c.iso}; },
    () => { const c = W.filter(x=>x.dish)[Math.floor(r()*60)] || C(); used.add(c.iso); return c.dish ? {q:`Which country calls “${c.dish}” its national dish?`, a:c.n, o:opts(c.n, W.filter(x=>x.reg!==c.reg).map(x=>x.n)), why:`${c.dish} is the national dish of ${c.n}.`, iso:c.iso} : null; },
    () => { const c = W.filter(x=>x.borders.length>=2)[Math.floor(r()*100)] || C(); used.add(c.iso); const nb = worldByIso(c.borders[Math.floor(r()*c.borders.length)]); return nb ? {q:`Which of these countries shares a border with ${c.n}?`, a:nb.n, o:opts(nb.n, W.filter(x=>x.iso!==c.iso && !c.borders.includes(x.iso) && x.reg!==c.reg).map(x=>x.n)), why:`${c.n} and ${nb.n} are neighbours.`, iso:c.iso} : null; },
    () => { const a = C(), b = C(); if (!a.pop || !b.pop) return null; const big = a.pop>b.pop ? a : b; return {q:`Which has more people: ${a.n} or ${b.n}?`, a:big.n, o:[a.n,b.n], why:`${big.n} has about ${fmtBig(big.pop)} people.`, iso:big.iso}; },
  ];
  let guard = 0; while (qs.length<5 && guard++<40){ const q = makers[Math.floor(r()*makers.length)](); if (q && !qs.some(x=>x.q===q.q)) qs.push(q); }
  return qs;
}
async function worldQuiz(){
  await loadWorld(); const qs = worldQuizQs(); if (!qs.length) return;
  const d = gmDialog(), done = (state.wq||{}).date === today; let i = 0, score = 0;
  const show = () => {
    if (i >= qs.length){
      const first = !done; if (first){ state.wq = {date:today, score}; state.points = (state.points||0) + score*4; save(); if (score>=4) { try { confetti(); } catch(e){} } }
      d.innerHTML = `<div class="dlg wq"><div class="wqhead"><span class="small">Daily world quiz · ${today}</span></div><div class="wqend"><div class="score">${score}/5</div>
        <p>${score===5?"Perfect! You know the world.":score>=3?"Nice work, explorer!":"Every trip starts somewhere. Try again tomorrow!"}</p>
        <p class="small">${first ? `+${score*4} points added` : "You already played today, so this round is just for fun."} · New questions tomorrow</p></div>
        <div class="row"><button class="btn" id="wqClose">Done</button></div></div>`;
      d.querySelector("#wqClose").onclick = () => { d.close(); render(); }; return;
    }
    const q = qs[i];
    d.innerHTML = `<div class="dlg wq"><div class="wqhead"><span class="small">Daily world quiz · question ${i+1} of ${qs.length}</span><div class="qbar"><i style="width:${i/qs.length*100}%"></i></div></div>
      <h3 class="wqq">${esc(q.q)}</h3><div class="qopts">${q.o.map(o=>`<button class="qopt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div><div class="qwhy" hidden></div>
      <div class="row"><button class="btn alt" id="wqClose">Close</button><button class="btn" id="wqNext" hidden>${i+1<qs.length?"Next question":"See my score"}</button></div></div>`;
    d.querySelectorAll(".qopt").forEach(b=>b.onclick = () => {
      const ok = b.dataset.o === q.a; if (ok) score++;
      d.querySelectorAll(".qopt").forEach(x=>{ x.disabled = true; if (x.dataset.o===q.a) x.classList.add("right"); else if (x===b) x.classList.add("wrong"); });
      const w = d.querySelector(".qwhy"); w.hidden = false; w.innerHTML = `<b>${ok?"Correct!":"Not quite."}</b> ${esc(q.why)} <button class="linkbtn" data-dest="${esc(worldByIso(q.iso)?.n||"")}">Open a guide</button>`;
      d.querySelector("#wqNext").hidden = false;
    });
    d.querySelector("#wqNext").onclick = () => { i++; show(); };
    d.querySelector("#wqClose").onclick = () => d.close();
  };
  show(); if (!d.open) d.showModal();
}

/* ---------- 2. Did you know? ---------- */
const FACT_WORDS = /largest|oldest|tallest|highest|longest|biggest|smallest|first|only|most |UNESCO|World Heritage|ancient|century|founded|built|known as|famous|home to|million|record|deepest|busiest/i;
function factsFor(k){
  const co = countryOf(k) || {}, c = worldByIso(co.iso), out = [], cn = DATA[k].name;
  if (c){
    if (c.pop) out.push({t:`About ${fmtBig(c.pop)} people live in ${c.n}.`, s:"Country data"});
    if ((c.tz||[]).length > 1) out.push({t:`${c.n} stretches across ${c.tz.length} time zones.`, s:"Country data"});
    if (c.drive==="Left") out.push({t:`People in ${c.n} drive on the left, so look right first when you cross the road.`, s:"Country data"});
    if (c.borders.length) out.push({t:`${c.n} shares borders with ${c.borders.length} countr${c.borders.length>1?"ies":"y"}: ${c.borders.map(b=>(worldByIso(b)||{}).n).filter(Boolean).slice(0,5).join(", ")}${c.borders.length>5?" and more":""}.`, s:"Country data"});
    if (!c.borders.length && !c.landlocked) out.push({t:`${c.n} has no land borders at all. You can only arrive by sea or air.`, s:"Country data"});
    if (c.landlocked) out.push({t:`${c.n} is landlocked: it has no coastline.`, s:"Country data"});
    if (c.dish) out.push({t:`The national dish of ${c.n} is ${c.dish}. Try it while you’re here!`, s:"Country data"});
    if (c.lang.length > 2) out.push({t:`${c.n} has ${c.lang.length} official languages, including ${c.lang.slice(0,3).join(", ")}.`, s:"Country data"});
    const pack = WIKI[c.iso];
    if (pack){
      const texts = [[pack.country && pack.country.extract, pack.country && pack.country.url]];
      const pc = pack.cities && pack.cities[cn]; if (pc){ texts.push([pc.summary && pc.summary.extract, pc.summary && pc.summary.url]); (pc.places||[]).forEach(p=>texts.push([p.extract, p.url])); }
      texts.forEach(([tx,url])=>String(tx||"").split(/(?<=[.!?])\s+/).forEach(sn=>{ if (sn.length>50 && sn.length<230 && FACT_WORDS.test(sn) && !/^(It|This|These|They)\b/.test(sn)) out.push({t:sn, s:"Wikipedia", url}); }));
    }
  }
  DATA[k].places.forEach(p=>{ if (p.tip && p.tip.length>40) out.push({t:`${p.name}: ${p.tip}`, s:"Local tip"}); });
  const seen = new Set(); return out.filter(f=>!seen.has(f.t) && seen.add(f.t));
}
function factCard(k){
  const F = factsFor(k); if (!F.length) return "";
  const i = ((state.factI||{})[k] || daySeed()) % F.length, f = F[i];
  return `<section class="factcard" aria-live="polite"><div class="fbadge" aria-hidden="true">💡</div><div class="fbody"><span class="small">Did you know? · ${i+1} of ${F.length}</span>
    <p class="ftxt">${esc(f.t)}</p><span class="small">${f.url?`<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.s)}</a>`:esc(f.s)}</span></div>
    <div class="fbtns"><button class="btn alt" data-factsay aria-label="Read this fact aloud">🔊 Listen</button><button class="btn" data-factnext>Next fact →</button></div></section>`;
}

/* ---------- 3. Watch & explore: videos and 360° views ---------- */
const VIDS = {};
const ytSearch = q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q+" travel")}`;
const panoLink = (lat,lng) => `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;
async function loadVideos(q){
  if (q in VIDS) return VIDS[q]; VIDS[q] = null;
  if (!apiBase() || (LIVE.health && LIVE.health.videos===false)) return (VIDS[q] = []);
  try { const r = await fetch(`${apiBase()}/api/videos?q=${encodeURIComponent(q)}`); VIDS[q] = r.ok ? ((await r.json()).videos||[]) : []; } catch(e){ VIDS[q] = []; }
  return VIDS[q];
}
function watchSection(k){
  const c = DATA[k], co = countryOf(k) || {}, q = `${c.name} ${co.name||""}`.trim(), vids = VIDS[q];
  if (vids === undefined) loadVideos(q).then(v=>{ if (v.length && state.screen==="city" && state.city===k && state.tab==="overview") render(); });
  const sights = c.places.filter(p=>p.lat!=null).slice(0,6), key = GUIDEME_CONFIG.mapsEmbedKey, s0 = sights[0] || {lat:c.lat, lng:c.lng, name:c.name};
  const pano = key && s0.lat!=null ? `<div class="pano"><iframe title="360° street view near ${esc(s0.name)}" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"
      src="https://www.google.com/maps/embed/v1/streetview?key=${encodeURIComponent(key)}&location=${s0.lat},${s0.lng}&fov=90"></iframe></div>` : "";
  const vidHTML = vids && vids.length ? `<div class="vgrid">${vids.map(v=>`<button class="vcard" data-yt="${esc(v.id)}" aria-label="Play: ${esc(v.title)}"><span class="vthumb" style="background-image:url('${esc(v.thumb)}')"><span class="vplay" aria-hidden="true">▶</span></span><b>${esc(v.title)}</b><span class="small">${esc(v.channel)}</span></button>`).join("")}</div>` : "";
  return `<section class="ovsec watch"><div class="ovhead"><h2 class="sec">Watch & explore</h2></div>
    ${pano}${vidHTML}
    <div class="wlinks">
      ${s0.lat!=null ? `<a class="wtile" href="${panoLink(s0.lat,s0.lng)}" target="_blank" rel="noopener"><span class="we" aria-hidden="true">🌐</span><b>360° street view</b><span class="small">Walk around ${esc(s0.name)}</span></a>` : ""}
      ${!vidHTML ? `<a class="wtile" href="${ytSearch(q)}" target="_blank" rel="noopener"><span class="we" aria-hidden="true">▶️</span><b>Travel videos</b><span class="small">Watch ${esc(c.name)} on YouTube</span></a>` : ""}
      ${sights.slice(1,4).map(p=>`<a class="wtile" href="${panoLink(p.lat,p.lng)}" target="_blank" rel="noopener"><span class="we" aria-hidden="true">${p.icon||"📍"}</span><b>${esc(p.name)}</b><span class="small">360° view</span></a>`).join("")}
    </div></section>`;
}
function playVideo(id){
  const d = gmDialog();
  d.innerHTML = `<div class="dlg wide vdlg"><div class="vframe"><iframe title="Travel video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0"></iframe></div>
    <div class="row"><a class="btn alt" href="https://www.youtube.com/watch?v=${encodeURIComponent(id)}" target="_blank" rel="noopener">Open on YouTube</a><button class="btn" id="vClose">Close</button></div></div>`;
  d.querySelector("#vClose").onclick = () => { d.close(); d.innerHTML = ""; };
  if (!d.open) d.showModal();
}

/* overview: play bar + fact + watch section */
const viewOverviewAlive = viewOverview;
viewOverview = function(){
  const base = viewOverviewAlive(), k = state.city; let top = "", bottom = "";
  try { top = playBar("city") + factCard(k); } catch(e){}
  try { bottom = watchSection(k); } catch(e){}
  // the fact card sits right after the "About" card, the rest follows the page
  const cut = base.indexOf("</section>") + 10, hasAbout = base.startsWith("<section class=\"about\"");
  return hasAbout ? base.slice(0,cut) + top + base.slice(cut) + bottom : top + base + bottom;
};

/* place details: story read aloud + 360° + videos */
const detailAlive = detailDialog;
detailDialog = function(p, ...rest){
  const r = detailAlive(p, ...rest);
  try {
    const box = document.getElementById("dlg"); if (!p || !box || box.querySelector(".pextra")) return r;
    const about = p.about || p.extract || "", story = [about, p.tip && !about.includes(p.tip.replace(/…$/,"")) ? "Tip: " + p.tip : ""].filter(Boolean).join(" ");
    const el = document.createElement("section"); el.className = "dsec pextra";
    el.innerHTML = `<div class="pxbtns">
      ${story ? `<button class="btn alt" data-gmsay="${esc(story)}">🔊 Listen to the story</button>` : ""}
      ${p.lat!=null ? `<a class="btn alt" href="${panoLink(p.lat,p.lng)}" target="_blank" rel="noopener">🌐 360° view</a>` : ""}
      <a class="btn alt" href="${ytSearch(p.name+" "+city().name)}" target="_blank" rel="noopener">▶️ Videos</a></div>`;
    const first = box.querySelector(".dsec"); if (first) first.before(el); else (box.querySelector(".row")||box.lastElementChild).before(el);
  } catch(e){}
  return r;
};

/* ---------- 4. Motion and life ---------- */
let revealIO = null;
function gmReveal(){
  if (reduceMo() || !("IntersectionObserver" in window)) return;
  revealIO = revealIO || new IntersectionObserver(es=>es.forEach(e=>{ if (e.isIntersecting){ e.target.classList.add("in"); revealIO.unobserve(e.target); } }), {rootMargin:"0px 0px -8% 0px"});
  document.querySelectorAll("#view .ovsec, #view .pcard, #view .about, #view .factcard, #view .playbar, #view .mini, #home .dcard, #home .playbar, #home .factcard, .ptile").forEach((el,i)=>{
    if (el.dataset.rv) return; el.dataset.rv = 1; el.classList.add("rv2"); el.style.setProperty("--d", (i%6)*60+"ms"); revealIO.observe(el);
  });
}
// live clock
setInterval(()=>{ const el = document.querySelector(".lclock"); if (el && state.screen==="city" && state.city) el.textContent = cityHour(state.city).txt; }, 20000);

// weather and time of day, painted softly into the page background
let fx = null;
function weatherKind(){
  if (state.screen!=="city" || !state.city) return "motes";
  const w = weatherOf(state.city) || {}, ic = w.icon || "", ph = phaseOf(cityHour(state.city).h);
  if (/🌧|⛈|🌦|☔/.test(ic)) return "rain";
  if (/❄|🌨/.test(ic)) return "snow";
  if (ph==="night") return "stars";
  if (/☁|🌥|🌫/.test(ic)) return "clouds";
  return "motes";
}
function startFx(){
  if (reduceMo()) return;
  const bg = document.getElementById("pagebg"); if (!bg) return;
  let cv = bg.querySelector("canvas.wfx"); if (!cv){ cv = document.createElement("canvas"); cv.className = "wfx"; bg.appendChild(cv); }
  const kind = weatherKind(); if (fx && fx.kind===kind) return;
  if (fx) cancelAnimationFrame(fx.raf);
  const x = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio||1);
  const size = () => { cv.width = innerWidth*dpr; cv.height = innerHeight*dpr; };
  size(); addEventListener("resize", size);
  const W = () => cv.width, H = () => cv.height, n = kind==="rain"?110:kind==="snow"?80:kind==="stars"?90:kind==="clouds"?7:45;
  const P = Array.from({length:n},()=>({x:Math.random(), y:Math.random(), s:Math.random(), v:0.3+Math.random()*0.7, ph:Math.random()*6.28}));
  fx = {kind, raf:0};
  const draw = t => {
    fx.raf = requestAnimationFrame(draw); if (document.hidden) return;
    x.clearRect(0,0,W(),H());
    for (const p of P){
      if (kind==="rain"){ p.y += 0.012*p.v; p.x += 0.002; if (p.y>1){ p.y = -0.05; p.x = Math.random(); } x.strokeStyle = "rgba(70,110,160,.35)"; x.lineWidth = 1.2*dpr; x.beginPath(); x.moveTo(p.x*W(), p.y*H()); x.lineTo(p.x*W()+4*dpr, p.y*H()+16*dpr*p.v); x.stroke(); }
      else if (kind==="snow"){ p.y += 0.0018*p.v; p.x += Math.sin(t/1400+p.ph)*0.0006; if (p.y>1){ p.y = -0.02; p.x = Math.random(); } x.fillStyle = "rgba(255,255,255,.9)"; x.beginPath(); x.arc(p.x*W(), p.y*H(), (1.5+p.s*2.5)*dpr, 0, 6.28); x.fill(); }
      else if (kind==="stars"){ const a = 0.25 + 0.55*Math.abs(Math.sin(t/900*p.v + p.ph)); x.fillStyle = `rgba(80,90,140,${a})`; x.beginPath(); x.arc(p.x*W(), p.y*H()*0.7, (0.8+p.s*1.6)*dpr, 0, 6.28); x.fill(); }
      else if (kind==="clouds"){ p.x += 0.00012*p.v; if (p.x>1.2) p.x = -0.3; const cx = p.x*W(), cy = (0.08+p.y*0.5)*H(), r = (60+p.s*90)*dpr; x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.ellipse(cx, cy, r*1.8, r*0.55, 0, 0, 6.28); x.fill(); }
      else { p.y -= 0.0004*p.v; p.x += Math.sin(t/2000+p.ph)*0.0003; if (p.y<-0.02){ p.y = 1.02; p.x = Math.random(); } const a = 0.15 + 0.25*Math.abs(Math.sin(t/1200+p.ph)); x.fillStyle = `rgba(255,170,90,${a})`; x.beginPath(); x.arc(p.x*W(), p.y*H(), (1.5+p.s*3)*dpr, 0, 6.28); x.fill(); }
    }
  };
  fx.raf = requestAnimationFrame(draw);
}

/* ---------- wiring ---------- */
function homeExtras(){
  const home = document.getElementById("home") || document.querySelector("#view"); if (state.screen!=="home" || !home || home.querySelector(".playbar")) return;
  const firstSec = home.querySelector(".dsec"); if (!firstSec) return;
  const wrap = document.createElement("div"); wrap.className = "homeplay";
  wrap.innerHTML = playBar("home") + worldFactCard();
  firstSec.before(wrap);
}
function worldFactCard(){
  if (!WORLD) return ""; const W = WORLD.filter(c=>c.un), r = seeded(daySeed()+(state.wfI||0)), c = W[Math.floor(r()*W.length)];
  const F = factsFor0(c); if (!F.length) return ""; const f = F[Math.floor(r()*F.length)];
  return `<section class="factcard"><div class="fbadge" aria-hidden="true">${flagOf(c.iso)}</div><div class="fbody"><span class="small">Did you know? · ${esc(c.n)}</span><p class="ftxt">${esc(f)}</p></div>
    <div class="fbtns"><button class="btn alt" data-wfnext>Another one</button><button class="btn" data-dest="${esc(c.n)}">Explore ${esc(c.n)}</button></div></section>`;
}
function factsFor0(c){
  const o = [];
  if (c.cap && c.pop) o.push(`${c.n} is home to about ${fmtBig(c.pop)} people, and its capital is ${c.cap}.`);
  if ((c.tz||[]).length>1) o.push(`${c.n} spans ${c.tz.length} time zones.`);
  if (c.drive==="Left") o.push(`In ${c.n}, people drive on the left.`);
  if (c.dish) o.push(`The national dish of ${c.n} is ${c.dish}.`);
  if (c.landlocked) o.push(`${c.n} is landlocked, with no coastline at all.`);
  if (c.borders.length>=6) o.push(`${c.n} borders ${c.borders.length} countries.`);
  if (c.lang.length>2) o.push(`${c.n} has ${c.lang.length} official languages.`);
  if (c.area && c.area<1000) o.push(`${c.n} covers only about ${Math.round(c.area).toLocaleString("en")} km², one of the world’s smallest countries.`);
  return o;
}

const renderAlive = render;
render = function(){
  renderAlive.apply(this, arguments);
  try { homeExtras(); } catch(e){}
  try { gmReveal(); } catch(e){}
  try { startFx(); } catch(e){}
};

document.addEventListener("click", e => {
  const t = e.target.closest("[data-worldquiz],[data-rewards],[data-factnext],[data-factsay],[data-gmsay],[data-yt],[data-wfnext]"); if (!t) return;
  if (t.dataset.worldquiz !== undefined){ worldQuiz(); return; }
  if (t.dataset.rewards !== undefined){ if (!state.city) state.city = Object.keys(DATA)[0]; state.screen = "city"; state.tab = "passport"; render(); setTimeout(()=>{ const r = [...document.querySelectorAll("#view h2")].find(h=>/Rewards/.test(h.textContent)); r && r.scrollIntoView({behavior:reduceMo()?"auto":"smooth"}); }, 60); return; }
  if (t.dataset.factnext !== undefined){ const k = state.city, F = factsFor(k), cur = ((state.factI||{})[k] || daySeed()) % F.length; state.factI = {...(state.factI||{}), [k]: cur+1}; const card = t.closest(".factcard"); const h = factCard(k); if (card && h){ card.outerHTML = h; } return; }
  if (t.dataset.factsay !== undefined){ const p = t.closest(".factcard").querySelector(".ftxt"); gmSpeak(p.textContent); return; }
  if (t.dataset.gmsay !== undefined){ gmSpeak(t.dataset.gmsay); return; }
  if (t.dataset.yt){ playVideo(t.dataset.yt); return; }
  if (t.dataset.wfnext !== undefined){ state.wfI = (state.wfI||0) + 1; const card = t.closest(".factcard"); card.outerHTML = worldFactCard(); return; }
});
document.getElementById("dlg")?.addEventListener("close", () => { try { speechSynthesis.cancel(); } catch(e){} });
setTimeout(()=>{ try { homeExtras(); gmReveal(); startFx(); } catch(e){} }, 300);

// The partners and admin page has no public link; open it by adding #partners to the address
function openPartnersFromHash(){
  if (location.hash !== "#partners" || isGuest()) return;
  if (!state.city) state.city = Object.keys(DATA)[0];
  state.screen = "city"; state.tab = "biz"; render();
}
addEventListener("hashchange", openPartnersFromHash);
setTimeout(openPartnersFromHash, 400);
document.addEventListener("click", e => { if (e.target.closest("#gmDlg [data-dest]")) document.getElementById("gmDlg").close(); }, true);

// Log-outs go to the Google Sheet too
const logOutSheet = logOut;
logOut = function(){
  try {
    const a = (typeof currentAccount==="function" && currentAccount()) || {}, cu = (typeof cloudSession==="function" && cloudSession()) || null;
    logAccess("logout", {name:a.name || (ACC.me||{}).name || ((state.profile||{}).name) || "", email:a.email || (cu && cu.user && cu.user.email) || ""});
  } catch(e){}
  return logOutSheet.apply(this, arguments);
};
