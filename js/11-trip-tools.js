/* GuideMe City · Saved places, packing, expenses, tour, local tips, multi-day planner, reminders, friends, translator, challenges */
/* ---------- saved places ---------- */
function viewSaved(){
  const favs = Object.entries(state.favs||{}).filter(([pid,k])=>DATA[k] && DATA[k].places.some(p=>p.id===pid));
  const head = `<h2 class="sec">Saved places</h2><p class="lead">Tap ♡ on any place to save it here, across all your destinations.</p>`;
  if (!favs.length) return head + `<div class="empty"><p style="font-size:2.4rem;margin:0">♡</p><p>Nothing saved yet.</p><button class="btn gold" data-section="explore">Explore places</button></div>`;
  const by = {}; favs.forEach(([pid,k])=>(by[k] = by[k]||[]).push(pid));
  return head + Object.entries(by).map(([k,ids])=>{ const c = DATA[k], co = countryOf(k)||{};
    return `<h3 class="grouph">${flagOf(co.iso)} ${esc(c.name)} <span class="small">${ids.length} saved</span></h3><div class="savedgrid">${ids.map(pid=>{ const p = c.places.find(x=>x.id===pid);
      return `<article class="savedcard" style="--tc:${typeColor(p.type)}"><span class="picon" aria-hidden="true">${p.icon}</span><div><b>${esc(p.name)}</b><div class="small">${esc(p.type)} · ${p.adult>0?money(p.adult,c.cur):p.adult<0?"Check price":"Free"}</div></div>
        <div class="sbtns"><button class="btn alt" data-favopen="${k}|${pid}">View</button><button class="heart on" data-fav="${pid}" aria-label="Remove ${esc(p.name)} from saved" aria-pressed="true">♥</button></div></article>`; }).join("")}</div>`; }).join("");
}
function toggleFav(pid){
  if (state.favs[pid]){ delete state.favs[pid]; toast("Removed from saved"); }
  else { state.favs[pid] = cityOfPlace(pid); toast("♥ Saved — find it in My trip › Saved"); chime(true); }
  save();
}

/* ---------- packing list ---------- */
function packItems(k){
  const c = DATA[k], co = countryOf(k)||{}, t = state.trips[k], m = t ? new Date(t.start+"T12:00").getMonth() : new Date().getMonth();
  const temp = (CLIMATE[k]||[])[m] ?? 22, days = t ? Math.max(1, dayDiff(t.end||t.start) - dayDiff(t.start) + 1) : 4, n = Math.min(days, 7), L = [];
  const add = (cat, id, label) => L.push({cat, id, label});
  add("Documents","passport","Passport, valid for 6+ months"); add("Documents","visa","Visa or entry approval, if you need one"); add("Documents","insur","Travel insurance details"); add("Documents","bookings","Tickets and booking confirmations");
  add("Money","cards","Bank cards (tell your bank you’re travelling)"); add("Money","cash",`Some cash in ${c.cur}`);
  add("Tech","phone","Phone and charger"); add("Tech","adapter", co.plug ? `Plug adapter (${co.plug})` : "Plug adapter"); add("Tech","power","Power bank"); add("Tech","esim","eSIM or local SIM");
  if (temp >= 28){ add("Clothes","tops",`Light, breathable tops × ${n}`); add("Clothes","bottoms",`Shorts or light trousers × ${Math.ceil(n/2)}`); add("Clothes","hat","Sun hat and sunglasses"); add("Health","spf","Sunscreen, SPF 30+"); add("Health","bottle","Refillable water bottle"); }
  else if (temp >= 16){ add("Clothes","tops",`T-shirts or tops × ${n}`); add("Clothes","layer","A light jacket or sweater"); add("Clothes","bottoms",`Trousers × ${Math.ceil(n/3)+1}`); add("Clothes","sun","Sunglasses"); }
  else { add("Clothes","coat","A warm coat"); add("Clothes","layers",`Warm layers × ${Math.ceil(n/2)+1}`); add("Clothes","gloves","Gloves, scarf and hat"); add("Clothes","boots","Waterproof shoes"); }
  if (temp >= 6 && temp <= 22) add("Clothes","umbrella","Small umbrella");
  add("Clothes","under",`Underwear and socks × ${n+1}`); add("Clothes","shoes","Comfortable walking shoes"); add("Clothes","sleep","Sleepwear");
  if (c.places.some(p=>DRESS[p.id] && /cover|scarf|modest|shoulder/i.test(DRESS[p.id]))) add("Clothes","modest","Scarf and clothes covering shoulders and knees, for religious sites");
  if (c.places.some(p=>/desert|safari|dune/i.test(p.name+" "+p.desc))) add("Activities","sand","Closed shoes and a scarf for the desert");
  if (c.places.some(p=>/beach|island|swim|lagoon/i.test(p.name+" "+p.desc))) add("Activities","swim","Swimwear");
  add("Activities","daybag","Small day bag");
  add("Health","meds","Your usual medicines"); add("Health","firstaid","Plasters and pain relief"); add("Health","sanit","Hand sanitiser");
  add("Toiletries","tooth","Toothbrush and toothpaste"); add("Toiletries","toil","Travel-size toiletries");
  return {L, temp, days, month:m};
}
function viewPack(){
  const k = state.city, c = city(), P = state.pack[k] || (state.pack[k] = {checked:{}, custom:[]}), {L, temp, days, month} = packItems(k);
  const all = [...L, ...P.custom.map(x=>({cat:"My items", id:x.id, label:x.label, custom:true}))], done = all.filter(x=>P.checked[x.id]).length;
  const cats = [...new Set(all.map(x=>x.cat))], icons = {Documents:"🛂",Money:"💳",Tech:"🔌",Clothes:"👕",Activities:"🏜️",Health:"💊",Toiletries:"🧴","My items":"⭐"};
  return `<h2 class="sec">Packing list</h2><p class="lead">Made for ${esc(c.name)} in ${MONTHS[month]} (about ${temp}°C) for ${days} ${days===1?"day":"days"}.${state.trips[k]?"":` <button class="linkbtn" data-tripdates="1">Set trip dates</button> to tailor it.`}</p>
    <div class="packprog"><div class="bar"><i style="width:${all.length?done/all.length*100:0}%"></i></div><b>${done} of ${all.length} packed</b>${done===all.length&&all.length?" 🎉":""}</div>
    <div class="packgrid">${cats.map(ct=>`<section class="card"><h3>${icons[ct]||"•"} ${ct}</h3>${all.filter(x=>x.cat===ct).map(x=>`<div class="pkrow"><button class="pk ${P.checked[x.id]?"on":""}" data-pk="${x.id}" aria-pressed="${!!P.checked[x.id]}"><span class="box" aria-hidden="true">${P.checked[x.id]?"✓":""}</span>${esc(x.label)}</button>${x.custom?`<button class="xbtn" data-pkdel="${x.id}" aria-label="Remove ${esc(x.label)}">×</button>`:""}</div>`).join("")}</section>`).join("")}</div>
    <div class="pkadd"><input id="pkNew" maxlength="60" placeholder="Add your own item, like “Camera”"><button class="btn" id="pkAdd">Add</button><button class="btn alt" id="pkReset">Untick all</button></div>`;
}

/* ---------- expenses, tip and split ---------- */
const EX_CATS = [["Food","🍽️"],["Transport","🚕"],["Tickets","🎫"],["Shopping","🛍️"],["Hotel","🏨"],["Other","✨"]];
function homeCur(){ return (state.profile && state.profile.cur && FX[state.profile.cur]) ? state.profile.cur : "USD"; }
const toCur = (a, from, to) => a*(FX[from]||0)/(FX[to]||1);
function defaultTip(){ const t = ((KIT[state.city]||{}).tipping||[])[0]; const m = t && /(\d+)\s*(?:[–-]\s*(\d+))?\s*%/.exec(t[1]); return m ? +m[1] : 10; }
function viewMoney(){
  const c = city(), k = state.city, list = state.expenses[k] || [], home = homeCur();
  const total = list.reduce((s,e)=>s+toCur(e.amt,e.cur,home),0), budget = toCur(budgetOf(), c.cur, home), over = total > budget;
  const byCat = EX_CATS.map(([ct,ic])=>[ct, ic, list.filter(e=>e.cat===ct).reduce((s,e)=>s+toCur(e.amt,e.cur,home),0)]).filter(x=>x[2]>0), max = Math.max(1, ...byCat.map(x=>x[2]));
  if (state.tipPct == null) state.tipPct = defaultTip();
  const exCat = state.exCat || "Food", tipTxt = (((KIT[k]||{}).tipping||[])[0]||[])[1];
  return `<h2 class="sec">Expenses</h2><p class="lead">Log what you spend in ${esc(c.name)}. Totals are shown in ${home}.</p>
  <div class="kit">
    <section class="card"><h3>➕ Add an expense</h3><label class="btn alt filebtn" style="display:inline-block;margin-bottom:10px">📷 Scan a receipt<input type="file" id="rcFile" accept="image/*"></label>
      <div class="exrow"><input id="exA" type="number" inputmode="decimal" min="0" step="any" placeholder="Amount" aria-label="Amount"><select id="exC" aria-label="Currency">${curCodes().map(x=>`<option ${x===c.cur?"selected":""}>${x}</option>`).join("")}</select></div>
      <div class="chips" role="group" aria-label="Category" style="margin-top:10px">${EX_CATS.map(([ct,ic])=>`<button class="toggle excat" data-excat="${ct}" aria-pressed="${ct===exCat}">${ic} ${ct}</button>`).join("")}</div>
      <label class="field">Note (optional)<input id="exN" maxlength="40" placeholder="Lunch at the souk"></label>
      <button class="btn gold block" id="exAdd">Add expense</button></section>
    <section class="card"><h3>📊 Spent so far</h3><div class="exbig">${fmt(Math.round(total*100)/100, home)}</div>
      <div class="bar ${over?"over":""}"><i style="width:${budget>0?Math.min(100,total/budget*100):0}%"></i></div><small class="${over?"over":""}">${over?`${fmt(Math.round(total-budget),home)} over`:`${fmt(Math.round(budget-total),home)} left`} of your ${fmt(Math.round(budget),home)} trip budget</small>
      <div class="catbars">${byCat.map(([ct,ic,v])=>`<div class="catbar"><span>${ic} ${ct}</span><div class="bar"><i style="width:${v/max*100}%"></i></div><b>${fmt(Math.round(v),home)}</b></div>`).join("") || `<p class="small">Your spending by category shows here.</p>`}</div></section>
    <section class="card wide"><h3>🧾 Your expenses</h3>${list.length ? `<div class="exlist">${list.slice().reverse().map(e=>{ const ic = (EX_CATS.find(x=>x[0]===e.cat)||[,"✨"])[1];
        return `<div class="exitem">${e.r?`<img class="rcthumb" src="${e.r}" alt="Receipt">`:`<span class="picon" aria-hidden="true">${ic}</span>`}<div><b>${esc(e.note||e.cat)}</b><div class="small">${e.cat} · ${new Date(e.date+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"})}</div></div><div class="examt"><b>${fmt(e.amt,e.cur)}</b>${e.cur!==home?`<div class="small">≈ ${fmt(Math.round(toCur(e.amt,e.cur,home)*100)/100,home)}</div>`:""}</div>${state.group?`<button class="linkbtn" data-exsplit="${e.id}">Split with group</button>`:""}<button class="xbtn" data-exdel="${e.id}" aria-label="Delete expense">×</button></div>`; }).join("")}</div>` : `<p class="small">No expenses yet. Add your first one above.</p>`}</section>
    <section class="card wide"><h3>🧮 Tip and split the bill</h3>
      <div class="tipgrid"><label class="field">Bill (${c.cur})<input id="tpB" type="number" inputmode="decimal" min="0" step="any" value="${state.tipBill||""}" placeholder="0"></label>
        <label class="field">People<input id="tpP" type="number" inputmode="numeric" min="1" value="${state.tipPeople||2}"></label></div>
      <div class="chips" role="group" aria-label="Tip" style="margin-top:12px">${[0,5,10,15,20].map(t=>`<button class="toggle tipchip" data-tip="${t}" aria-pressed="${t===state.tipPct}">${t}%</button>`).join("")}</div>
      ${tipTxt?`<p class="small" style="margin:8px 0 0">💡 Usual here: ${esc(tipTxt)}</p>`:""}
      <div class="tipout" id="tpOut" aria-live="polite"></div></section>
  </div>`;
}
function tipUpdate(){
  const o = $("#tpOut"); if (!o) return; const c = city(), home = homeCur(), bill = Math.max(0, +$("#tpB").value||0), ppl = Math.max(1, Math.round(+$("#tpP").value||1));
  state.tipBill = bill || ""; state.tipPeople = ppl; const tip = bill*state.tipPct/100, total = bill+tip, per = total/ppl, f = v => fmt(Math.round(v*100)/100, c.cur);
  o.innerHTML = `<div><span>Tip</span><b>${f(tip)}</b></div><div><span>Total</span><b>${f(total)}</b></div><div class="hl"><span>Each person pays</span><b>${f(per)}</b>${home!==c.cur?`<small>≈ ${fmt(Math.round(toCur(per,c.cur,home)*100)/100,home)}</small>`:""}</div>`;
}

/* ---------- welcome tour, quick search, back to top ---------- */
const TOUR = [
  {e:"🌍", t:"Search any country", d:"Type a country or city on the home screen. Ready guides open straight away, and new ones are built in seconds."},
  {e:"🧭", t:"Explore", d:"See places with prices, the map, how to get there, restaurants and local guides. Tap ♡ to save a place."},
  {e:"🗓️", t:"Plan", d:"Build a whole day in one tap, or swipe through places like a card game."},
  {e:"🎫", t:"My trip", d:"Tickets with QR codes, saved places, passport stamps and a private photo snapbook."},
  {e:"🧳", t:"Travel kit", d:"Money converter, packing list, expenses, phrases and emergency numbers. Press 🔍 any time to search."}
];
function tourDialog(i){
  i = i || 0; const s = TOUR[i], last = i===TOUR.length-1; $("#dlg").classList.remove("wide");
  openDialog(`<div class="tour"><div class="tourem" aria-hidden="true">${s.e}</div><h2>${s.t}</h2><p>${s.d}</p><div class="tourdots" aria-hidden="true">${TOUR.map((_,j)=>`<span class="${j===i?"on":""}"></span>`).join("")}</div></div>
    <div class="row"><button class="btn alt" id="dlgCancel">${last?"Close":"Skip"}</button><button class="btn gold" id="dlgOk">${last?"Let’s go! ✈️":"Next"}</button></div>`,
    () => { if (!last){ tourDialog(i+1); return false; } state.toured = true; save(); },
    () => { const sk = $("#dlgCancel"); sk.onclick = () => { state.toured = true; save(); $("#dlg").close(); }; });
}
const QS_PAGES = [["places","🧭 Places"],["map","🗺️ Map"],["go","🚇 Getting there"],["food","🍽️ Restaurants"],["guides","🧑‍🏫 Tour guides"],["plan","🗓️ Plan my day"],["swipe","❤️ Swipe to plan"],["deals","🏷️ Deals"],["tickets","🎫 Tickets"],["saved","♥ Saved places"],["passport","🛂 Passport"],["snaps","📷 Snapbook"],["kit","🧳 Travel kit"],["pack","🎒 Packing list"],["money","💸 Expenses and tips"],["quiz","🧠 City quiz"],["local","🛡️ Local tips"],["itin","🗓️ Trip planner"],["group","👥 Travel with friends"],["scan","📷 Translate a menu"],["overview","🏙️ City overview"],["poster","🖼️ Trip poster"],["pricewatch","🔔 Price watch"],["missions","🗝️ Secret missions"],["evening","🎁 Surprise my evening"],["swap","🏠 Local life swap"],["twin","💛 Travel twin"],["timemachine","⏳ City time machine"],["rescue","🛟 Live plan rescue"],["tools","🧰 All tools"],["chat","💬 Traveller chat"],["inbox","📥 Booking inbox"],["homeway","🏨 Find my way home"],["adventure","🧭 Room to adventure"],["hoods","🏘️ Neighbourhood match"],["etiquette","🙏 Etiquette coach"],["scams","🛡️ Scam shield"],["dates","📅 Best travel dates"],["members","🎟️ Members-only experiences"],["group","🗳️ Group decision room"],["halal","🕌 Halal and prayer"],["kit","🛂 Visa checker"]];
function searchDialog(){
  $("#dlg").classList.add("wide");
  openDialog(`<h2>🔍 Search</h2><input id="qsI" class="qsinput" type="search" placeholder="Places, restaurants, pages or countries" autocomplete="off" aria-label="Search"><div id="qsR" class="qsr"></div><div class="row"><button class="btn alt" id="dlgCancel">Close</button><button hidden id="dlgOk"></button></div>`, ()=>{}, () => {
    const i = $("#qsI"), r = $("#qsR");
    const upd = () => { const q = i.value.trim().toLowerCase(), items = [];
      if (DATA[state.city]){ const c = city();
        c.places.filter(p=>!q || (p.name+" "+p.type).toLowerCase().includes(q)).slice(0, q?6:4).forEach(p=>items.push(`<button data-qsplace="${p.id}"><span>${p.icon}</span><b>${esc(p.name)}</b><span class="small">${esc(p.type)} · ${esc(c.name)}</span></button>`));
        if (q) c.food.filter(f=>(f.name+" "+f.cuisine).toLowerCase().includes(q)).slice(0,3).forEach(f=>items.push(`<button data-qsgo="food"><span>${f.icon}</span><b>${esc(f.name)}</b><span class="small">${esc(f.cuisine)}</span></button>`));
        QS_PAGES.filter(([t,l])=>!q || l.toLowerCase().includes(q)).slice(0, q?5:6).forEach(([t,l])=>items.push(`<button data-qsgo="${t}"><span>${l.split(" ")[0]}</span><b>${l.slice(l.indexOf(" ")+1)}</b><span class="small">Page</span></button>`)); }
      if (q){ Object.entries(DATA).filter(([k,c])=>k!==state.city && c.name.toLowerCase().includes(q)).slice(0,3).forEach(([k,c])=>items.push(`<button data-openc="${k}"><span>${flagOf((countryOf(k)||{}).iso)}</span><b>${esc(c.name)}</b><span class="small">Open city</span></button>`));
        COUNTRY_LIST.filter(x=>x.name.toLowerCase().includes(q)).slice(0,4).forEach(x=>items.push(`<button data-dest="${esc(x.name)}"><span>${flagOf(x.iso)}</span><b>${esc(x.name)}</b><span class="small">${COUNTRIES[x.name]?"Open guide":"Build a guide"}</span></button>`)); }
      r.innerHTML = items.join("") || `<p class="small">Nothing found for “${esc(i.value)}”.</p>`; };
    i.oninput = upd; upd(); setTimeout(()=>i.focus(), 60);
    i.onkeydown = e => { if (e.key==="Enter"){ e.preventDefault(); const b = r.querySelector("button"); if (b) b.click(); } };
  });
}
document.addEventListener("keydown", e => { if (e.key==="/" && !$("#dlg").open && state.screen!=="auth" && !/input|select|textarea/i.test(e.target.tagName)){ e.preventDefault(); searchDialog(); } });
window.addEventListener("scroll", () => { const b = $("#toTop"); if (b) b.hidden = window.scrollY < 700 || state.screen==="auth"; }, {passive:true});

/* ---------- local tips: safety, scams, where to stay, dishes ---------- */
const LOCAL_BUILTIN = {
  dubai:{level:"Very safe", overall:"Very low street crime, but local laws are strict.",
    tips:["Drugs carry very strict penalties, and public drunkenness is an offence.","Dress modestly in malls, souks and religious sites.","Summer heat (June to September) can be dangerous — avoid midday outdoors and drink plenty of water.","Public displays of affection can cause offence."],
    scams:["Unlicensed taxis at the airport — use official RTA taxis or a ride app.","“Genuine” designer goods in Deira back rooms are fakes.","Desert safaris far cheaper than the rest may cut safety corners — book a licensed operator."],
    stay:[["Downtown Dubai","Burj Khalifa, Dubai Mall and fountain views","AED 600–1,500"],["Dubai Marina","Waterfront towers, beach and nightlife","AED 450–1,200"],["Deira & Bur Dubai","Old souks, the creek, budget-friendly","AED 200–500"],["Jumeirah","Beach resorts and beach clubs","AED 900–3,000"]],
    dishes:[["🍚","Machboos","Spiced rice with meat — the Emirati national dish."],["🥙","Shawarma","Wraps everywhere; small cafeterias do the best ones."],["🍩","Luqaimat","Crispy sweet dumplings drizzled with date syrup."],["☕","Gahwa and dates","Cardamom coffee with dates, the classic welcome."],["🍲","Harees","Slow-cooked wheat and meat, popular in Ramadan."]]},
  paris:{level:"Safe", overall:"Generally safe, but pickpocketing is common in tourist spots.",
    tips:["Watch your phone and bag on Métro line 1, at the Eiffel Tower and in Montmartre.","Keep valuables in a zipped bag or front pocket.","Some areas around Gare du Nord and Châtelet feel rough late at night.","Strikes can disrupt trains and flights — check before you travel."],
    scams:["The “friendship bracelet” trick near Sacré-Cœur — say no and keep walking.","A “gold ring” found on the ground, then a request for money.","Petition clipboards that distract you while someone picks your pocket."],
    stay:[["Le Marais","Historic lanes, cafés and boutiques","€180–400"],["Saint-Germain","Classic Left Bank, elegant and central","€220–500"],["Montmartre","Village feel, views and artists","€120–260"],["Latin Quarter","Bookshops and buzz near Notre-Dame","€150–300"]],
    dishes:[["🥐","Croissant","Best warm from a bakery first thing in the morning."],["🥩","Steak frites","The classic bistro plate."],["🧀","Cheese board","Try Comté, Brie and Roquefort."],["🍮","Crème brûlée","Crack the caramel top with your spoon."],["🥞","Crêpes","Sweet from street stands, savoury galettes in crêperies."]]},
  istanbul:{level:"Safe", overall:"Safe for visitors — take normal big-city care.",
    tips:["Crowded spots like Taksim and the Grand Bazaar attract pickpockets.","Use licensed yellow taxis with the meter on, or BiTaksi.","Take off your shoes and dress modestly inside mosques.","Avoid political demonstrations."],
    scams:["The shoe-shine trick: a brush is “dropped”, then you’re asked to pay for a shine.","Friendly strangers who invite you to a bar with a huge bill.","Taxis taking long routes or swapping banknotes — know your notes."],
    stay:[["Sultanahmet","Next to Hagia Sophia and Topkapı","US$80–220"],["Karaköy","Trendy cafés and Bosphorus views","US$100–250"],["Beyoğlu & Taksim","Nightlife and İstiklal Avenue","US$70–200"],["Kadıköy","Asian side, food markets, relaxed","US$60–150"]],
    dishes:[["🥙","Döner kebab","Sliced from the spit, in bread or a wrap."],["🍯","Baklava","Pistachio layers — try it in Karaköy."],["🐟","Balık ekmek","Grilled fish sandwich by the Galata Bridge."],["🍳","Turkish breakfast","A table of cheese, olives, eggs and simit."],["☕","Turkish coffee","Thick and strong — leave the grounds."]]}
};
const localOf = k => LOCAL_BUILTIN[k] || state.localTips[k] || null;
const LOCAL_BUSY = {};
async function loadLocalTips(k){
  const c = DATA[k], co = countryOf(k)||{};
  const sample = await getSample();
  if (!sample){ toast("Loading local tips needs Claude. Open the app inside Claude."); return; }
  LOCAL_BUSY[k] = true; render();
  try { const res = await sample(`Travel app. City: ${c.name}, ${co.name||""}. Local currency ${c.cur}. Reply with ONLY minified JSON, no markdown:
{"level":"Very safe, Safe, Take care or High risk","overall":"one short sentence","tips":["4 short safety tips"],"scams":["3 common tourist scams, short"],"stay":[["area","vibe, max 8 words","typical hotel price per night with currency, like '${c.cur} 300–800'"]],"dishes":[["emoji","dish name","max 12 words"]],"daytrips":[["emoji","place","travel time and how","highlights, max 12 words"]]}
Give 4 stay areas, 5 must-try dishes and 3 popular day trips.${state.lang==="ar"?" Write all text in Arabic, keeping place names as they are known locally.":""} Be accurate and practical.`, {modelTier:"quick"});
    const g = parseGuide(res.text);
    if (g && Array.isArray(g.tips)){ state.localTips[k] = {level:g.level||"Safe", overall:g.overall||"", tips:g.tips.slice(0,5), scams:(g.scams||[]).slice(0,4), stay:(g.stay||[]).filter(Array.isArray).slice(0,4), dishes:(g.dishes||[]).filter(Array.isArray).slice(0,6), daytrips:(g.daytrips||[]).filter(Array.isArray).slice(0,4), ai:true}; save(); }
    else toast("The tips came back in the wrong format. Try again.");
  } catch(e){ toast(e && e.code==="not_granted" ? "Allow GuideMe City to use Claude to load tips." : "Couldn’t load local tips. Try again."); }
  delete LOCAL_BUSY[k]; render();
}
function viewLocal(){
  const k = state.city, c = city(), co = countryOf(k)||{}, L = localOf(k);
  const head = `<h2 class="sec">Local tips for ${esc(c.name)}</h2><p class="lead">Safety, scams to avoid, the best areas to stay and dishes you must try.</p>`;
  if (!L) return head + `<div class="empty"><p style="font-size:2.4rem;margin:0">🛡️</p><p>Get safety advice, scam warnings, where to stay and must-try dishes for ${esc(c.name)}.</p><button class="btn gold" id="localGo" ${LOCAL_BUSY[k]?"disabled":""}>${LOCAL_BUSY[k]?"Loading tips…":"✨ Load local tips"}</button></div>`;
  const lv = {"very safe":"ok","safe":"ok","take care":"warn","high risk":"bad"}[String(L.level).toLowerCase()] || "warn";
  return head + `<div class="kit">
    <section class="card"><h3>🛡️ Safety</h3><div class="lvl lvl-${lv}">${esc(L.level)}</div><p style="margin:10px 0">${esc(L.overall)}</p><ul class="tiplist">${L.tips.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>
      <div class="links">${ext(gFind(`${co.name||c.name} travel advice`),"Official travel advice ↗")}</div></section>
    <section class="card"><h3>⚠️ Scams to avoid</h3><ul class="tiplist scam">${L.scams.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></section>
    <section class="card wide"><h3>🏨 Where to stay</h3><div class="staygrid">${L.stay.map(([a,v,p])=>`<div class="stay"><b>${esc(a)}</b><span class="small">${esc(v)}</span><span class="sprice">${esc(p)} <small>per night</small></span><button class="btn alt" data-hotel="${L.stay.indexOf(L.stay.find(x=>x[0]===a))}">Compare prices</button></div>`).join("")}</div></section>
    <section class="card wide"><h3>🧳 Day trips</h3>${dayTripsHTML(k)}</section>
    <section class="card wide"><h3>🍽️ Must-try dishes</h3><div class="dishgrid">${L.dishes.map(([e,n,d])=>`<div class="dish"><span class="dishem" aria-hidden="true">${esc(e)}</span><b>${esc(n)}</b><span class="small">${esc(d)}</span>${ext(gFind(`best ${n} in ${c.name}`),"Where to eat it ↗")}</div>`).join("")}</div></section>
  </div>${L.ai?`<p class="note">These tips were written by AI. Check official government travel advice before you go.</p>`:""}`;
}

/* ---------- multi-day trip planner ---------- */
function buildItin(days, adults, daily){
  const c = city(), t = state.trips[state.city], start = t ? t.start : today; let left = c.places.map(p=>p.id); const out = [];
  for (let d=0; d<days; d++){ const date = addDays(start, d), plan = makePlan(daily, 9, adults, date, left);
    left = left.filter(id=>!plan.steps.some(s=>s.kind==="place" && s.item.id===id)); out.push(plan); }
  return {days:out, adults, daily, start, made:today};
}
function viewItin(){
  const c = city(), t = state.trips[state.city], it = state.itin[state.city];
  const defDays = t ? Math.min(7, Math.max(1, dayDiff(t.end||t.start) - dayDiff(t.start) + 1)) : 3;
  let out = `${aiPlanCard()}<h2 class="sec">Trip planner</h2><p class="lead">A plan for every day of your trip — no place repeats, closed days are skipped and lunch is fitted in.</p>
    <div class="planner"><label>Days<input id="itD" type="number" min="1" max="7" value="${it?it.days.length:defDays}"></label><label>Adults<input id="itA" type="number" min="1" max="10" value="${it?it.adults:2}"></label>
    <label>Daily budget (${c.cur})<input id="itB" type="number" min="0" step="10" value="${it?it.daily:budgetOf()}"></label><label>Starts<input id="itS" type="date" value="${t?t.start:(it?it.start:today)}"></label>
    <button class="btn gold" id="itGo">${it?"Rebuild plan":"Build my trip plan"}</button></div>`;
  if (!it) return out;
  const i = Math.min(state.itinDay||0, it.days.length-1), p = it.days[i], total = it.days.reduce((s,d)=>s+d.spent,0);
  out += `<div class="daytabs" role="tablist">${it.days.map((d,j)=>`<button role="tab" class="daytab" data-iday="${j}" aria-selected="${j===i}"><b>Day ${j+1}</b><span>${new Date(addDays(it.start,j)+"T12:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}</span></button>`).join("")}</div>`;
  out += p.steps.some(s=>s.kind==="place") ? `<ol class="timeline">${p.steps.map((s,si)=>`<li class="walkrow"><span></span><span class="dot walk"></span><span>${si===0?"Start in the centre · ":""}Walk about ${s.travel} min</span></li>
      <li><span class="clock">${clock(9+s.start)}</span><span class="dot ${s.kind==="food"?"food":""}"></span><div><h4>${s.item.icon} ${esc(s.item.name)}</h4><div class="sub">${s.kind==="food"?`Lunch · ${esc(s.item.cuisine)}`:`${esc(s.item.type)} · ${durText(s.item.dur)}`}</div></div><span class="cost">${money(s.cost,c.cur)}</span></li>`).join("")}</ol>`
    : `<div class="empty" style="margin-top:16px"><p style="font-size:2rem;margin:0">🌴</p><p><b>Free day</b></p><p>You’ve covered the top places. Revisit a favourite, try the <button class="linkbtn" data-subtab="food">restaurants</button>, or read <button class="linkbtn" data-subtab="local">local tips</button>.</p></div>`;
  const text = `My ${it.days.length}-day trip to ${c.name} 🧭\n` + it.days.map((d,j)=>`Day ${j+1}: ${d.steps.filter(s=>s.kind==="place").map(s=>s.item.name).join(", ") || "Free day"}`).join("\n");
  out += `<div class="summary"><div><div>${it.days.length}-day total for ${it.adults} ${it.adults>1?"adults":"adult"}</div><div class="total">${money(total,c.cur)}</div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">${ext(waLink(text),"Share on WhatsApp")}<button class="btn gold" id="itCart">Add all tickets to my trip</button></div></div>`;
  return out;
}

/* ---------- reminders and calendar ---------- */
const icsDate = (ds, tm) => ds.replace(/-/g,"") + (tm ? "T"+tm.replace(":","")+"00" : "");
function calDialog(i){
  const t = state.cart[i]; if (!t) return; const c = DATA[t.city], start = t.date || today, tm = t.time || "";
  const endDs = tm ? start : addDays(start,1), endTm = tm ? pad(Math.min(23,+tm.slice(0,2)+2))+tm.slice(2) : "";
  const title = `🎫 ${t.name}`, loc = `${t.name}, ${c.name}`, details = `Booked with GuideMe City${t.platform?` via ${t.platform}`:""}. Ref ${refOf(t,i)}.`;
  const gUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${icsDate(start,tm)}/${icsDate(endDs,endTm)}&location=${encodeURIComponent(loc)}&details=${encodeURIComponent(details)}`;
  $("#dlg").classList.remove("wide");
  openDialog(`<h2>📅 Remind me</h2><p style="color:var(--muted);margin:0">${esc(t.name)} · ${new Date(start+"T12:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}${tm?` at ${tm}`:""}</p>
    <label>Remind me<select id="calR"><option value="-P1D">1 day before</option><option value="-PT2H" ${tm?"selected":""}>2 hours before</option><option value="-PT30M">30 minutes before</option></select></label>
    <div class="links" style="margin-top:16px">${ext(gUrl,"Add to Google Calendar ↗","")}<button class="btn alt" id="calIcs">Download for Apple or Outlook</button></div>
    <p class="small">The calendar on your phone sends the reminder, even when the app is closed.</p>
    <div class="row"><button class="btn alt" id="dlgCancel">Close</button><button hidden id="dlgOk"></button></div>`, ()=>{},
    () => { $("#calIcs").onclick = async () => {
      if (!DL){ toast("Saving files needs the app open inside Claude. Use Google Calendar instead."); return; }
      const stamp = new Date().toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";
      const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//GuideMe City//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT",`UID:${refOf(t,i)}-${start}@guideme.city`,`DTSTAMP:${stamp}`,
        tm ? `DTSTART:${icsDate(start,tm)}` : `DTSTART;VALUE=DATE:${icsDate(start)}`, tm ? `DTEND:${icsDate(endDs,endTm)}` : `DTEND;VALUE=DATE:${icsDate(endDs)}`,
        `SUMMARY:${title.replace(/[,;]/g," ")}`,`LOCATION:${loc.replace(/[,;]/g," ")}`,`DESCRIPTION:${details.replace(/[,;]/g," ")}`,
        "BEGIN:VALARM",`TRIGGER:${$("#calR").value}`,"ACTION:DISPLAY",`DESCRIPTION:${title.replace(/[,;]/g," ")}`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
      try { await DL.save({filename:`${t.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}-${start}.ics`, data:new Blob([ics],{type:"text/calendar"})}); toast("Calendar file saved — open it to add the reminder"); } catch(e){ if (e && e.code && !/cancel|declin|denied/.test(e.code)) toast("The file couldn’t be saved."); }
    }; });
}
function remindersHTML(){
  const soon = state.cart.filter(t=>t.date && dayDiff(t.date)>=0 && dayDiff(t.date)<=1 && DATA[t.city]); if (!soon.length) return "";
  return `<div class="remind" role="status">${soon.map(t=>`<div>⏰ <b>${dayDiff(t.date)===0?"Today":"Tomorrow"}:</b> ${esc(t.name)}${t.time?` at ${t.time}`:""} <span class="small">· ${esc(DATA[t.city].name)}</span></div>`).join("")}<button class="linkbtn" data-openc="${soon[0].city}" data-totab="tickets">See tickets</button></div>`;
}

/* ---------- travel with friends ---------- */
let GROUP_DATA = null, GROUP_UNSUB = null, GROUP_ERR = "";
const gCode = () => { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let s = ""; for (let i=0;i<6;i++) s += A[Math.floor(Math.random()*A.length)]; return s; };
const groupRemote = () => state.group && !state.group.local && ACC.db;
function groupData(){ return state.group ? (state.group.local ? state.group.data : GROUP_DATA) : null; }
function groupSubscribe(){
  if (GROUP_UNSUB){ try { GROUP_UNSUB(); } catch(e){} GROUP_UNSUB = null; }
  if (!groupRemote()) return;
  try { GROUP_UNSUB = ACC.db.collection("groups").doc(state.group.code).onSnapshot(s => { GROUP_DATA = s.exists ? s.data() : null; GROUP_ERR = s.exists ? "" : "This group no longer exists."; if (state.tab==="group" && !(document.activeElement && /input|select/i.test(document.activeElement.tagName))) render(); }, () => { GROUP_ERR = "Lost connection to the group. Reopen the app to reconnect."; if (state.tab==="group") render(); }); } catch(e){}
}
async function groupWrite(fn){
  const cur = groupData(); if (!cur) return; const next = JSON.parse(JSON.stringify(cur)); fn(next); next.at = Date.now();
  if (state.group.local){ state.group.data = next; save(); render(); return; }
  GROUP_DATA = next; render();
  try { await ACC.db.collection("groups").doc(state.group.code).set(next); } catch(e){ toast("Couldn’t sync with your group. Check your connection."); }
}
async function groupCreate(){
  const name = ($("#grN").value||"").trim() || `${city().name} trip`, me = ($("#grMe").value||"").trim() || (state.profile&&state.profile.name) || "Me";
  const code = gCode(), data = {name, city:state.city, members:[me], votes:{}, exps:[], at:Date.now()};
  if (ACC.db){ try { await ACC.db.collection("groups").doc(code).set(data); state.group = {code, me}; GROUP_DATA = data; save(); groupSubscribe(); render(); toast(`Group created! Share the code ${code} with friends.`); return; } catch(e){} }
  state.group = {code, me, local:true, data}; save(); render(); toast("Group created on this device. Open the app in Claude to share it with friends.");
}
async function groupJoin(){
  const code = ($("#grC").value||"").trim().toUpperCase(), me = ($("#grMe2").value||"").trim() || (state.profile&&state.profile.name) || "Friend";
  if (code.length < 6){ toast("Enter the 6-letter group code"); return; }
  if (!ACC.db){ toast("Joining a friend’s group needs the app open inside Claude."); return; }
  try { const s = await ACC.db.collection("groups").doc(code).get(); if (!s.exists){ toast("No group with that code. Check it and try again."); return; }
    const d = s.data(); if (!d.members.includes(me)) d.members.push(me); await ACC.db.collection("groups").doc(code).set(d);
    state.group = {code, me}; GROUP_DATA = d; if (DATA[d.city]) state.city = d.city; save(); groupSubscribe(); render(); toast(`You joined “${d.name}”`);
  } catch(e){ toast("Couldn’t join the group. Try again."); }
}
function settle(d){
  const bal = Object.fromEntries(d.members.map(m=>[m,0]));
  d.exps.forEach(e=>{ const split = (e.split&&e.split.length?e.split:d.members).filter(m=>m in bal), usd = e.amt*(FX[e.cur]||0); if (!split.length) return; bal[e.who] = (bal[e.who]||0) + usd; split.forEach(m=>bal[m] -= usd/split.length); });
  const cred = Object.entries(bal).filter(x=>x[1]>0.01).sort((a,b)=>b[1]-a[1]), debt = Object.entries(bal).filter(x=>x[1]<-0.01).sort((a,b)=>a[1]-b[1]), moves = [];
  let i = 0, j = 0; while (i<debt.length && j<cred.length){ const amt = Math.min(-debt[i][1], cred[j][1]); moves.push([debt[i][0], cred[j][0], amt]); debt[i][1] += amt; cred[j][1] -= amt; if (-debt[i][1] < .01) i++; if (cred[j][1] < .01) j++; }
  return {bal, moves};
}
function viewGroup(){
  const head = `<h2 class="sec">Travel with friends</h2><p class="lead">Decide together: vote on where to stay, what to do and when to go — then split costs fairly.</p>` + meetCard();
  if (!state.group) return head + `<div class="kit"><section class="card"><h3>✨ Start a group</h3><label class="field">Group name<input id="grN" maxlength="40" placeholder="${esc(city().name)} with friends"></label><label class="field">Your name<input id="grMe" maxlength="20" value="${esc((state.profile&&state.profile.name)||"")}"></label><button class="btn gold block" id="grCreate">Create group</button></section>
    <section class="card"><h3>🔑 Join with a code</h3><label class="field">Group code<input id="grC" maxlength="6" placeholder="ABC123" style="text-transform:uppercase;letter-spacing:.2em"></label><label class="field">Your name<input id="grMe2" maxlength="20" value="${esc((state.profile&&state.profile.name)||"")}"></label><button class="btn block" id="grJoin">Join group</button>
    <p class="small">Your friends open this same GuideMe City link, then enter your code.</p></section></div>`;
  const d = groupData();
  if (!d) return head + `<div class="empty"><p>${esc(GROUP_ERR || "Connecting to your group…")}</p><button class="btn alt" id="grLeave">Leave group</button></div>`;
  const c = DATA[d.city] || city(), me = state.group.me, sub = state.groupTab || "decide", {bal, moves} = settle(d), home = homeCur();
  const f = usd => fmt(Math.round(toCur(usd,"USD",home)*100)/100, home);
  let body = "";
  if (sub==="decide"){ body = decideRoom(d, c, me); }
  else if (sub==="vote"){ const ranked = c.places.map(p=>({p, v:Object.keys(d.votes[p.id]||{}).length})).sort((a,b)=>b.v-a.v);
    body = `<div class="votelist">${ranked.map(({p,v})=>{ const mine = !!(d.votes[p.id]||{})[me]; return `<div class="voterow"><span class="picon" aria-hidden="true">${p.icon}</span><div><b>${esc(p.name)}</b><div class="small">${Object.keys(d.votes[p.id]||{}).join(", ") || "No votes yet"}</div></div><button class="vote ${mine?"on":""}" data-vote="${p.id}" aria-pressed="${mine}">👍 ${v}</button></div>`; }).join("")}</div>`; }
  else if (sub==="split"){ body = `<div class="kit"><section class="card"><h3>➕ Add a shared cost</h3>
      <label class="field">Who paid<select id="gsW">${d.members.map(m=>`<option ${m===me?"selected":""}>${esc(m)}</option>`).join("")}</select></label>
      <div class="exrow" style="margin-top:12px"><input id="gsA" type="number" inputmode="decimal" min="0" step="any" placeholder="Amount"><select id="gsC">${curCodes().map(x=>`<option ${x===c.cur?"selected":""}>${x}</option>`).join("")}</select></div>
      <label class="field">What for<input id="gsN" maxlength="40" placeholder="Dinner, taxi, tickets…"></label>
      <div class="small" style="margin-top:12px;font-weight:600">Split between</div><div class="chips">${d.members.map(m=>`<button type="button" class="toggle gssplit" data-gm="${esc(m)}" aria-pressed="true">${esc(m)}</button>`).join("")}</div>
      <button class="btn gold block" id="gsAdd">Add cost</button></section>
      <section class="card"><h3>🧾 Shared costs</h3>${d.exps.length?d.exps.slice().reverse().map(e=>`<div class="exitem" style="grid-template-columns:1fr auto auto"><div><b>${esc(e.note||"Shared cost")}</b><div class="small">${esc(e.who)} paid · split ${(e.split||d.members).length} ways</div></div><b>${fmt(e.amt,e.cur)}</b><button class="xbtn" data-gsdel="${e.id}" aria-label="Delete">×</button></div>`).join(""):`<p class="small">No shared costs yet.</p>`}</section></div>`; }
  else { body = `<div class="kit"><section class="card"><h3>⚖️ Balances</h3>${d.members.map(m=>{ const b = bal[m]||0; return `<div class="exitem" style="grid-template-columns:1fr auto"><b>${esc(m)}${m===me?" (you)":""}</b><b style="color:${b>0.01?"var(--ok)":b<-0.01?"var(--warn)":"var(--muted)"}">${b>0.01?"gets back ":b<-0.01?"owes ":""}${f(Math.abs(b))}</b></div>`; }).join("")}</section>
      <section class="card"><h3>💸 Settle up</h3>${moves.length?moves.map(([a,b,v])=>`<div class="settle"><b>${esc(a)}</b> pays <b>${esc(b)}</b><span class="sprice">${f(v)}</span></div>`).join(""):`<p class="small">Everyone’s even. 🎉</p>`}</section></div>`; }
  const invite = `Join my GuideMe City trip “${d.name}” 🧭\nHelp us decide where to stay, what to do and when to go — vote in the app with code: ${state.group.code}`;
  return head + `<div class="grouphead"><div><div class="hand big">${esc(d.name)}</div><div class="small">${flagOf((countryOf(d.city)||{}).iso)} ${esc(c.name)} · ${d.members.length} ${d.members.length===1?"member":"members"}: ${d.members.map(esc).join(", ")}</div></div>
    <div class="gcode"><span class="small">Group code</span><b>${state.group.code}</b><div class="links" style="margin-top:6px">${ext(waLink(invite),"Invite on WhatsApp")}<button class="btn alt" id="grCopy">Copy code</button></div></div></div>
    ${state.group.local?`<div class="tip" style="margin-bottom:12px">This group is saved only on this device. Open GuideMe City inside Claude to share it with friends.</div>`:""}
    <div class="toolbar" role="tablist">${[["decide","🗳️ Decide together"],["vote","👍 Vote on places"],["split","🧾 Shared costs"],["settle","⚖️ Settle up"]].map(([k,l])=>`<button class="toggle" data-gtab="${k}" aria-pressed="${k===sub}">${l}</button>`).join("")}<span style="flex:1"></span><button class="linkbtn" id="grLeave">Leave group</button></div>${body}`;
}

/* ---------- photo translator ---------- */
const SCAN = {file:null, img:null, busy:false, res:null, err:""};
const dataUrlToBlob = u => { const [h,b] = u.split(","), bin = atob(b), arr = new Uint8Array(bin.length); for (let i=0;i<bin.length;i++) arr[i] = bin.charCodeAt(i); return new Blob([arr], {type:(h.match(/:(.*?);/)||[,"image/jpeg"])[1]}); };
function viewScan(){
  const langs = ["English","Arabic","Hindi","Urdu","Malayalam","Tagalog","French","Spanish","German","Russian","Chinese","Turkish"], pick = state.scanLang || (state.lang==="ar" ? "Arabic" : "English"), r = SCAN.res;
  let res = "";
  if (SCAN.err) res = `<div class="tip warnbox" style="margin-top:14px">${esc(SCAN.err)}</div>`;
  if (r) res = `<section class="card" style="margin-top:16px"><h3>${r.kind==="menu"?"🍽️ Menu":r.kind==="sign"?"🪧 Sign":"📝 Text"} · from ${esc(r.language||"unknown language")}</h3>${r.summary?`<p>${esc(r.summary)}</p>`:""}
    <div class="scanlist">${(r.items||[]).map(it=>`<div class="scanitem"><div><div class="small">${esc(it.original||"")}</div><b>${esc(it.translation||"")}</b>${it.note?`<div class="small">${/pork|alcohol|nut|gluten|shellfish|dairy|egg|allerg/i.test(it.note)?"⚠️ ":"💡 "}${esc(it.note)}</div>`:""}</div>${it.price?`<span class="sprice">${esc(it.price)}</span>`:""}</div>`).join("")}</div>
    <p class="small">AI translation — ask staff to confirm ingredients if you have allergies.</p></section>`;
  return `<h2 class="sec">Translate a menu or sign</h2><p class="lead">Take a photo of a menu, sign or notice. Claude reads it and translates it for you, with notes on dishes.</p>
    <div class="scanbox">${SCAN.img?`<img src="${SCAN.img}" alt="Your photo">`:`<div class="scanph" aria-hidden="true">📷</div>`}
      <label class="btn gold filebtn">${SCAN.img?"📷 Use another photo":"📷 Take or choose a photo"}<input type="file" id="scanFile" accept="image/*" capture="environment"></label></div>
    <label class="field">Translate into<select id="scanLang">${langs.map(l=>`<option ${l===pick?"selected":""}>${l}</option>`).join("")}</select></label>
    <button class="btn block" id="scanGo" ${SCAN.file && !SCAN.busy ? "" : "disabled"}>${SCAN.busy?"Reading your photo…":"✨ Translate"}</button>${res}`;
}
async function scanPick(file){ try { const im = await readImage(file); SCAN.img = im.src; SCAN.file = dataUrlToBlob(im.src); SCAN.res = null; SCAN.err = ""; render(); } catch(e){ toast("That photo couldn’t be opened. Try a JPG or PNG."); } }
async function scanGo(){
  const sample = await getSample();
  if (!sample){ SCAN.err = "Translating photos needs Claude. Open the app inside Claude."; render(); return; }
  SCAN.busy = true; SCAN.err = ""; render(); const lang = state.scanLang || (state.lang==="ar" ? "Arabic" : "English");
  try { const res = await sample(`Read the text in this photo and translate it into ${lang}. Reply with ONLY minified JSON, no markdown:
{"kind":"menu, sign or other","language":"language of the original text, in ${lang}","summary":"one sentence in ${lang} saying what this is","items":[{"original":"original text","translation":"translation in ${lang}","note":"for menus: what the dish is, and if it likely contains pork, alcohol, nuts, shellfish, gluten or dairy; for signs: what it means for a traveller; otherwise empty","price":"price as shown, or empty"}]}
List up to 25 items in reading order. If there is no readable text, reply {"kind":"other","summary":"No readable text found","items":[]}.`, {images:[SCAN.file], modelTier:"default"});
    const g = parseGuide(res.text); if (!g) throw {code:"bad_json"}; SCAN.res = g;
  } catch(e){ SCAN.err = {images_unavailable:"This view can’t send photos to Claude. Open the app inside Claude.", not_granted:"Allow GuideMe City to send photos to Claude to translate them.", bad_json:"The translation came back in the wrong format. Try again.", rate_limited:"Too many translations at once. Wait a minute and try again."}[e && e.code] || "Couldn’t translate this photo. Try again with a clearer picture."; }
  SCAN.busy = false; render();
}

/* ---------- challenges and leaderboard ---------- */
function challengeList(){
  const all = Object.entries(DATA).flatMap(([k,c])=>c.places.map(p=>({...p,k}))), st = state.stamps;
  const gems = all.filter(p=>p.gem && st[p.id]).length, visits = Object.keys(st).length, favs = Object.keys(state.favs||{}).length, snaps = (SNAPS||[]).length;
  const exps = Object.values(state.expenses||{}).reduce((a,l)=>a+l.length,0), quiz = Object.values(state.quiz||{}).some(q=>q.best>=q.total-1) ? 1 : 0;
  const packed = Object.entries(state.pack||{}).some(([k,P])=>{ if (!DATA[k]) return false; const n = packItems(k).L.length + P.custom.length; return n && Object.values(P.checked).filter(Boolean).length >= n; }) ? 1 : 0;
  return [
    {id:"gems", e:"💎", n:"Hidden gem hunter", d:"Visit 3 hidden gems", v:gems, goal:3, pts:100},
    {id:"explore", e:"🧭", n:"Explorer", d:"Visit 5 places", v:visits, goal:5, pts:100},
    {id:"globe", e:"🌍", n:"Globetrotter", d:"Visit 3 countries", v:visitedIsos().size, goal:3, pts:150},
    {id:"saved", e:"♥", n:"Collector", d:"Save 5 places", v:favs, goal:5, pts:50},
    {id:"snaps", e:"📷", n:"Shutterbug", d:"Add 10 photos to your snapbook", v:snaps, goal:10, pts:80},
    {id:"quiz", e:"🧠", n:"Brainiac", d:"Ace a city quiz", v:quiz, goal:1, pts:80},
    {id:"pack", e:"🎒", n:"Ready to go", d:"Pack everything on a list", v:packed, goal:1, pts:50},
    {id:"money", e:"💸", n:"Money smart", d:"Log 5 expenses", v:exps, goal:5, pts:50},
    {id:"itin", e:"🗓️", n:"Master planner", d:"Build a multi-day trip plan", v:Object.keys(state.itin||{}).length?1:0, goal:1, pts:50}
  ];
}
function challengesHTML(){
  const L = challengeList();
  return `<section class="chsec"><h2 class="sec gap">🏆 Challenges</h2><p class="lead">Complete challenges to earn bonus points.</p><div class="chgrid">${L.map(ch=>{ const done = ch.v >= ch.goal, claimed = state.claimed[ch.id];
    return `<div class="chal ${claimed?"claimed":done?"ready":""}"><span class="chem" aria-hidden="true">${ch.e}</span><div class="chbody"><b>${ch.n}</b><span class="small">${ch.d} · +${ch.pts} pts</span><div class="bar"><i style="width:${Math.min(100,ch.v/ch.goal*100)}%"></i></div><span class="small">${Math.min(ch.v,ch.goal)} / ${ch.goal}</span></div>
      ${claimed?`<span class="pill free">Done ✓</span>`:done?`<button class="btn gold" data-claim="${ch.id}">Claim</button>`:""}</div>`; }).join("")}</div></section>`;
}
const LB = {rows:null, loading:false, err:""};
const lbId = () => ACC.me && ACC.me.id ? "c_"+String(ACC.me.id).replace(/[^\w]/g,"").slice(0,40) : (SESSION && SESSION.uid) || null;
async function lbLoad(){
  if (!ACC.db){ LB.err = "The leaderboard needs the app open inside Claude."; return; }
  LB.loading = true; try { const q = await ACC.db.collection("leaderboard").orderBy("points","desc").limit(20).get(); LB.rows = q.docs.map(d=>({id:d.id, ...d.data()})); LB.err = ""; } catch(e){ LB.err = "Couldn’t load the leaderboard right now."; }
  LB.loading = false; if (state.tab==="passport") render();
}
async function lbPush(){
  const id = lbId(); if (!state.lbJoined || !ACC.db || !id) return;
  try { await ACC.db.collection("leaderboard").doc(id).set({name:(state.profile&&state.profile.name)||"Traveller", emoji:(state.profile&&state.profile.emoji)||"🧭", points:state.points, countries:visitedIsos().size, at:Date.now()}); } catch(e){}
}
function leaderboardHTML(){
  if (LB.rows===null && !LB.loading && !LB.err && ACC.db) setTimeout(()=>lbPush().then(lbLoad), 0);
  const id = lbId(), rows = LB.rows || [];
  return `<section class="chsec"><div class="scrhead"><div><h2 class="sec gap">🥇 Leaderboard</h2><p class="lead" style="margin:0">Top travellers using GuideMe City.</p></div>
    <div class="links">${state.lbJoined?`<button class="btn alt" id="lbLeave">Hide me</button>`:`<button class="btn gold" id="lbJoin">Join the leaderboard</button>`}<button class="btn alt" id="lbRefresh">Refresh</button></div></div>
    ${!state.lbJoined?`<p class="small">Joining shows your first name, points and number of countries to other people using this app.</p>`:""}
    ${LB.err?`<div class="tip">${esc(LB.err)}</div>`: LB.loading && !rows.length ? `<p class="small">Loading…</p>` : rows.length ? `<ol class="lb">${rows.map((r,i)=>`<li class="${r.id===id?"me":""}"><span class="rank">${["🥇","🥈","🥉"][i]||i+1}</span><span class="lbem" aria-hidden="true">${esc(r.emoji||"🧭")}</span><b>${esc(r.name||"Traveller")}${r.id===id?" (you)":""}</b><span class="small">${r.countries||0} countries</span><span class="lbpts">${(r.points||0).toLocaleString("en")} pts</span></li>`).join("")}</ol>` : `<p class="small">No one is on the leaderboard yet. Be the first!</p>`}</section>`;
}
