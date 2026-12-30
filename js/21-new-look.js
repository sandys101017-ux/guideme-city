/* GuideMe City · Photo-first look
   - City header: title, a photo gallery (city photo + top sights) and one tidy row of cities and budget
   - Places: the extra filters sit behind one "Filters" button */

// Wikipedia thumbnails can be asked for at a bigger size
const bigWiki = (u, w) => u && /upload\.wikimedia\.org\/.+\/thumb\//.test(u) ? u.replace(/\/\d+px-([^/]+)$/, `/${w}px-$1`) : u;

let HERO_WIKI_ASKED = {};
const CITY_PHOTO = (()=>{ try { return JSON.parse(localStorage.getItem("guideme-cityphoto")||"{}"); } catch(e){ return {}; } })();
function cityGallery(k){
  const c = DATA[k], co = countryOf(k) || {}, out = [];
  const wc = typeof worldByIso === "function" ? worldByIso(co.iso) : null, pack = wc && WIKI[wc.iso];
  if (wc && !pack && !HERO_WIKI_ASKED[wc.iso]){ HERO_WIKI_ASKED[wc.iso] = 1; wikiPack(wc.iso).then(p=>{ if (p && state.screen==="city" && state.city===k) renderHero(); }); }
  const pc = pack && pack.cities && pack.cities[c.name], cs = pc && pc.summary;
  // cities the saved pack doesn't cover: ask the site's server for that city's Wikipedia photo once
  if (wc && pack && !pc && !CITY_PHOTO[c.name] && !HERO_WIKI_ASKED[k] && apiBase()){
    HERO_WIKI_ASKED[k] = 1;
    fetch(`${apiBase()}/api/wiki?title=${encodeURIComponent(c.name)}`).then(r=>r.ok?r.json():null).then(s=>{ const u = s && (s.hero || s.img); if (u){ CITY_PHOTO[c.name] = u; try { localStorage.setItem("guideme-cityphoto", JSON.stringify(CITY_PHOTO)); } catch(e){} if (state.screen==="city" && state.city===k) renderHero(); } }).catch(()=>{});
  }
  const main = photoFor(k) || (pc && pc.hero) || (cs && (cs.hero || (cs.img && bigWiki(cs.img, 1280)))) || CITY_PHOTO[c.name] || "";
  const backup = (cs && cs.img) || "";
  if (main) out.push({src:main, alt:c.name, alt2:backup && backup!==main ? backup : ""});
  for (const p of c.places){ const u = photoOf(p, 800); if (u && !out.some(x=>x.src===u)) out.push({src:u, alt:p.name, id:p.id}); if (out.length>=5) break; }
  if (!out.length && pack && (pack.hero || (pack.country && pack.country.img))) out.push({src:pack.hero || bigWiki(pack.country.img, 1280), alt:co.name});
  return out;
}

function budgetPill(){
  const c = city(), b = budgetOf(), spent = spentHere(), pct = b>0 ? Math.min(100, spent/b*100) : 100, over = spent > b;
  const bar = `<div class="bar ${over?"over":""}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><i style="width:${pct}%"></i></div>`;
  const status = `<small class="${over?"over":""}">${over ? `${money(spent-b,c.cur)} over budget` : `${money(spent,c.cur)} used · ${money(b-spent,c.cur)} left`}</small>`;
  return `<details class="bud"${state.budOpen?" open":""}><summary><span class="small">Budget</span> <b>${money(b,c.cur)}</b>${over?` <span class="budover">over</span>`:""}</summary>
    <div class="budpop"><label for="budgetIn">Trip budget (${c.cur})</label><input id="budgetIn" type="number" min="0" step="10" value="${b}">${bar}${status}${tripLine()}</div></details>`;
}

renderHero = function(){
  const k = state.city, c = city(), co = countryOf(k) || {}, h = $("#hero");
  const chips = co.cities && co.cities.length>1 ? `<div class="citychips" role="group" aria-label="Cities in ${esc(co.name)}">${co.cities.map(x=>`<button class="toggle" data-city="${x}" aria-pressed="${x===k}">${esc(DATA[x].name)}</button>`).join("")}</div>` : "";
  const bar = `<div class="lbar">${chips}${moreChip()}<span class="grow"></span>${budgetPill()}</div>`;
  const crumb = `<div class="crumb">${co.flag||""} ${esc(co.name||"")}</div>`;
  if (state.tab !== "overview"){
    h.className = "hero lhero compact";
    h.innerHTML = `<div class="lhead">${crumb}<h1>${esc(c.name)}</h1></div>${bar}`;
  } else {
    const tm = cityHour(k), ph = phaseOf(tm.h), w = weatherOf(k), g = cityGallery(k);
    const facts = Object.entries(c.facts||{}).filter(([a,v])=>v && v!=="—" && String(v).length<40).slice(0,4);
    const sub = [esc(c.blurb), `${PHASE[ph].icon} <span class="lclock">${tm.txt}</span> local time`, w ? `${w.icon} ${w.live?`${w.t}°C now`:`about ${w.t}°C this month`}` : ""].filter(Boolean).join(" · ");
    const gal = g.length
      ? `<div class="gal n${Math.min(g.length,5)}">${g.slice(0,5).map((x,i)=>`<figure class="gi gi${i}">${i===0?`<div class="giart" aria-hidden="true">${sceneCached({k, ph, iso:co.iso, land:"", uid:"g"+k+ph})}</div>`:""}${x.id?`<button class="giBtn" data-detail="${x.id}" aria-label="${esc(x.alt)}">`:""}<img src="${esc(x.src)}" ${x.alt2?`data-alt="${esc(x.alt2)}"`:""} alt="${esc(x.alt)}" ${i?'loading="lazy"':""} onerror="const b=this.dataset.alt;if(b){this.removeAttribute('data-alt');this.src=b}else{this.onerror=null;this.closest('figure').classList.add('noimg')}">${i?`<figcaption>${esc(x.alt)}</figcaption>`:""}${x.id?"</button>":""}</figure>`).join("")}</div>`
      : `<div class="gal n1"><figure class="gi gi0 art">${sceneCached({k, ph, iso:co.iso, land:"", uid:"g"+k+ph})}</figure></div>`;
    h.className = "hero lhero";
    h.innerHTML = `<div class="lhead">${crumb}<h1>${esc(c.name)}</h1><p class="lsub">${sub}</p>
      ${facts.length?`<ul class="lfacts">${facts.map(([a,v])=>`<li><span>${esc(a)}</span> ${esc(v)}</li>`).join("")}</ul>`:""}</div>${gal}${bar}`;
  }
  const bi = $("#budgetIn"); if (bi) bi.onchange = e => { state.budgets[state.city] = Math.max(0, +e.target.value||0); state.budOpen = true; save(); render(); state.budOpen = false; };
};

// Places: search and type stay visible; the other filters open from one button
const viewPlacesBase = viewPlaces;
viewPlaces = function(){
  let h = viewPlacesBase();
  const n = (state.freeOnly?1:0) + (state.gemOnly?1:0) + Object.values(state.accF||{}).filter(Boolean).length, open = !!state.showF;
  h = h.replace('<button class="toggle" data-free', `<button class="toggle fbtn" data-filters aria-expanded="${open}">Filters${n?` <span class="fcount">${n}</span>`:""}</button><span class="fset${open?" open":""}"><button class="toggle" data-free`);
  h = h.replace('📍 Near me</button></div>', '📍 Near me</button></span></div>');
  h = h.replace('<div class="toolbar" role="group" aria-label="Accessibility filters">', `<div class="toolbar accbar${open?" open":""}" role="group" aria-label="Accessibility filters">`);
  return h;
};
document.addEventListener("click", e => {
  if (e.target.closest("[data-filters]")){ state.showF = !state.showF; render(); return; }
  const s = e.target.closest(".bud > summary"); if (s) state.budOpen = !s.parentElement.open;
});

// Page background: the current city's photo, blurred and faded behind everything
function pageBg(){
  let bg = document.getElementById("pagebg");
  if (!bg){ bg = document.createElement("div"); bg.id = "pagebg"; bg.setAttribute("aria-hidden","true"); bg.innerHTML = "<img alt=''>"; document.body.prepend(bg); }
  if (!bg.querySelector(".bgplanes")){   // aeroplanes drifting across behind the page
    const pl = document.createElement("div"); pl.className = "bgplanes";
    pl.innerHTML = [[16,46,-4,1,0],[38,60,-22,.75,1],[62,52,-38,.9,0],[80,70,-12,.6,1]].map(([t,d,dl,sc,rev])=>`<span class="bplane${rev?" rev":""}" style="top:${t}%;--dur:${d}s;--del:${dl}s;--sc:${sc}"><svg viewBox="-34 -28 68 56"><path d="${PLANE_D}"/></svg></span>`).join("");
    bg.appendChild(pl);
  }
  let src = "";
  if (state.screen === "city" && state.city){
    const g = cityGallery(state.city); src = g.length ? g[0].src : "";
    src = src.replace(/\/((?:lossy-)?page\d+-)?\d+px-([^/]+)$/, (m, a, f) => `/${a||""}640px-${f}`);   // a small copy is enough once blurred
  } else {
    const on = document.querySelector(".hbg .scene.on img"); src = on ? on.getAttribute("src") : "assets/img/city-dubai.jpg";
  }
  const img = bg.querySelector("img");
  const art = bg.querySelector(".bgart") || bg.appendChild(Object.assign(document.createElement("div"), {className:"bgart"}));
  {
    // the fallback behind every page: a real satellite view of Earth, centred on this city's region
    const k = state.city, ll = (k && CENTRE[k]) || [20, 0], uid = "earth"+ll.join(",");
    if (art.dataset.uid !== uid){
      const fx = (+ll[1]+180)/360, fy = (90-(+ll[0]))/180;
      art.innerHTML = `<div class="bgearth" style="position:absolute;inset:0;background:#0b2340 url(assets/img/earth-map.jpg) no-repeat;background-size:400vmax 200vmax;background-position:calc(50vw - ${(fx*400).toFixed(2)}vmax) calc(50vh - ${(fy*200).toFixed(2)}vmax);filter:saturate(1.15)"></div>`;
      art.dataset.uid = uid;
    }
  }
  if (!src){ bg.classList.add("art"); bg.classList.remove("on"); img.removeAttribute("src"); return; }
  bg.classList.remove("art");
  if (img.getAttribute("src") !== src){ bg.classList.remove("on"); img.onload = () => bg.classList.add("on"); img.onerror = () => { img.onerror = null; img.removeAttribute("src"); bg.classList.add("art"); }; img.src = src; }
  else bg.classList.add("on");
}
const renderLook = render;
render = function(){ renderLook.apply(this, arguments); try { pageBg(); } catch(e){} };
const renderHeroLook = renderHero;
renderHero = function(){ renderHeroLook.apply(this, arguments); try { pageBg(); } catch(e){} };
setTimeout(()=>{ try { pageBg(); } catch(e){} }, 0);

// Hide overview sections that have nothing in them yet (no sights, no food, no day trips)
function tidyEmpty(){
  if (state.screen!=="city" || state.tab!=="overview") return;
  document.querySelectorAll("#view .ovsec").forEach(sec=>{
    const cars = sec.querySelectorAll(".carousel"), anyCat = sec.querySelector('.cat[aria-pressed="true"]');
    const allEmpty = cars.length && [...cars].every(c=>!c.querySelector("article, .mini, button, a"));
    const onAll = !anyCat || anyCat.dataset.ovcat==="all";
    const placeholder = /Day trips load with the local tips|Nothing in this category yet/.test(sec.textContent) && !sec.querySelector(".carousel article");
    if ((allEmpty && onAll) || (placeholder && onAll)) sec.remove();
  });
}
const renderTidy = render;
render = function(){ renderTidy.apply(this, arguments); try { tidyEmpty(); } catch(e){} };
