/* GuideMe City · Sign-in records, community chat and dialogs */
/* ===================== sign-in records (Google Sheet) ===================== */
// Every sign-up, log-in and log-out goes to the Google Sheet "GuideMe City Log-ins" through the site's own server (/api/signin).
// (Older set-ups can still post straight to an Apps Script address with sheetHookUrl in js/config.js.)
function logAccess(event, info){
  if (window.claude) return;
  const device = window.Capacitor ? "App" : /iPad|Tablet/i.test(navigator.userAgent) ? "Tablet" : /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "Phone" : "Computer";
  const body = {event, name:info.name||"", email:info.email||"", method:info.method||"", home:info.home||"", device, page:location.origin + location.pathname};
  const url = GUIDEME_CONFIG.sheetHookUrl;
  if (!url){
    if (!apiBase()) return;
    try { fetch(`${apiBase()}/api/signin`, {method:"POST", keepalive:true, headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)}).catch(()=>{}); } catch(e){}
    return;
  }
  const payload = JSON.stringify({key:GUIDEME_CONFIG.sheetKey || "", ...body});
  try { if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([payload], {type:"text/plain;charset=UTF-8"}))) return; } catch(e){}
  try { fetch(url, {method:"POST", mode:"no-cors", keepalive:true, headers:{"Content-Type":"text/plain;charset=UTF-8"}, body:payload}); } catch(e){}
}

/* ===================== community chat ===================== */
const TCHAT = {rows:null, loading:false, timer:null, last:0, room:"all"};
const chatRoomName = r => r==="all" ? "Everyone" : `${(DATA[r]||{}).name||"City"} travellers`;
async function chatLoad(){
  if (!ACC.db || TCHAT.loading) return; TCHAT.loading = true;
  try { const q = await ACC.db.collection("chatmsgs").orderBy("at","desc").limit(200).get(); TCHAT.rows = q.docs.map(d=>({id:d.id, ...d.data()})); }
  catch(e){ TCHAT.rows = TCHAT.rows || []; }
  TCHAT.loading = false;
  if (state.tab==="chat" && state.screen==="city") paintChat();
}
function chatMine(m){ return m.uid && m.uid===lbId(); }
function paintChat(){
  const log = $("#chatLog"); if (!log) return;
  const room = state.chatRoom || "all", blocked = state.blocked || {};
  const rows = (TCHAT.rows||[]).filter(m=>(m.room||"all")===room && !blocked[m.uid] && !(state.hiddenMsgs||{})[m.id]).sort((a,b)=>a.at-b.at).slice(-120);
  const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
  log.innerHTML = rows.length ? rows.map(m=>{ const mine = chatMine(m), t = new Date(m.at);
    return `<div class="cmsg ${mine?"mine":""}"><span class="cav" aria-hidden="true">${esc(initials(m.name||"T"))}</span><div class="cbody"><div class="cmeta"><b>${esc(m.name||"Traveller")}</b>${m.home?` <span>· ${esc(m.home)}</span>`:""} <span>· ${t.toLocaleDateString("en-GB",{day:"numeric",month:"short"})} ${pad(t.getHours())}:${pad(t.getMinutes())}</span></div><div class="ctext noicons">${esc(m.text)}</div>
      <div class="cacts">${mine?`<button class="linkbtn" data-cdel="${esc(m.id)}">Delete</button>`:`<button class="linkbtn" data-chide="${esc(m.id)}">Hide</button><button class="linkbtn" data-cblock="${esc(m.uid||"")}">Block</button><button class="linkbtn" data-creport="${esc(m.id)}">Report</button>`}</div></div></div>`; }).join("")
    : `<p class="small" style="text-align:center;margin:30px 0">${TCHAT.rows===null?"Loading messages…":"No messages yet. Say hello 👋"}</p>`;
  if (atBottom || !TCHAT.painted) log.scrollTop = log.scrollHeight; TCHAT.painted = true;
}
function viewChat(){
  const room = state.chatRoom || "all", c = city();
  if (!ACC.db) return `<h2 class="sec">Traveller chat</h2><div class="empty">The chat needs a shared connection. It works inside Claude, and on your website once Supabase is set up.</div>`;
  clearInterval(TCHAT.timer); TCHAT.timer = setInterval(()=>{ if (state.tab!=="chat" || document.hidden){ if (state.tab!=="chat") clearInterval(TCHAT.timer); return; } chatLoad(); }, 5000);
  TCHAT.painted = false; setTimeout(()=>{ paintChat(); chatLoad(); }, 0);
  return `<h2 class="sec">Traveller chat</h2><p class="lead">Talk with everyone using GuideMe City: ask for tips, find travel buddies, share what you loved.</p>
    <div class="chips" role="group" aria-label="Chat room">${[["all","🌍 Everyone"],[state.city,`📍 ${c.name} travellers`]].map(([r,l])=>`<button class="toggle" data-croom="${r}" aria-pressed="${r===room}">${l}</button>`).join("")}</div>
    <div class="chatbox"><div class="chatfeed" id="chatLog" aria-live="polite"></div>
      <div class="chatin"><input id="chatMsg" maxlength="400" placeholder="Message ${esc(chatRoomName(room))}…" autocomplete="off" aria-label="Your message"><button class="btn gold" id="chatSend">Send</button></div></div>
    <p class="note">Be kind. Never share passwords, card numbers or your hotel room number. Report anything that feels wrong.</p>`;
}
async function chatSendMsg(){
  const inp = $("#chatMsg"), text = (inp && inp.value || "").trim(); if (!text) return;
  if (Date.now() - TCHAT.last < 2500){ toast("Slow down a little — one message every few seconds"); return; }
  if (/\b\d{13,19}\b/.test(text.replace(/[\s-]/g,""))){ toast("That looks like a card number. Please don’t share it here."); return; }
  TCHAT.last = Date.now(); inp.value = "";
  const id = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2,6), msg = {room:state.chatRoom||"all", name:(state.profile&&state.profile.name)||"Traveller", home:(state.profile&&state.profile.home)||"", uid:lbId()||"", text:text.slice(0,400), at:Date.now()};
  TCHAT.rows = [...(TCHAT.rows||[]), {id, ...msg}]; paintChat(); $("#chatLog").scrollTop = 1e9;
  try { await ACC.db.collection("chatmsgs").doc(id).set(msg); } catch(e){ toast("Message not sent. Check your connection."); TCHAT.rows = TCHAT.rows.filter(m=>m.id!==id); paintChat(); }
}

document.addEventListener("keydown", e=>{ if (e.key==="Enter" && e.target && e.target.id==="chatMsg"){ e.preventDefault(); chatSendMsg(); } });
let RENDER_LAST = "";
function render(){
  if (state.screen === "auth"){ document.documentElement.dir = state.lang==="ar" ? "rtl" : "ltr"; document.documentElement.lang = state.lang; document.body.classList.add("authmode"); $("#home").hidden = true; $("#cityView").hidden = true; $("#auth").hidden = false; renderAuth(); return; }
  document.body.classList.remove("authmode"); $("#auth").hidden = true; document.documentElement.style.setProperty("--ts", state.textSize||1); document.body.dataset.phase = state.screen==="city" ? phaseOf(cityHour(state.city).h) : "home"; document.body.dataset.sec = state.screen==="city" ? (sectionOf(state.tab)||"explore") : "home"; { const tn = state.screen==="city" ? cityTint(state.city) : ["#3B5BDB","#e9b452"]; document.body.style.setProperty("--tintA", tn[0]); document.body.style.setProperty("--tintB", tn[1]); }
  renderHeader();
  const home = state.screen === "home";
  $("#home").hidden = !home; $("#cityView").hidden = home;
  if (home){ renderHome(); return; }
  state.lastTab[sectionOf(state.tab)||"explore"] = state.tab;
  renderHero();
  const v = {places:viewPlaces,plan:viewPlan,deals:viewDeals,map:viewMap2,go:viewGo,food:viewFood,guides:viewGuides,tickets:viewTickets,passport:viewPassport,snaps:viewSnaps,swipe:viewSwipe,quiz:viewQuiz,saved:viewSaved,pack:viewPack,money:viewMoney,overview:viewOverview,halal:viewHalal,local:viewLocal,journal:viewJournal,chat:viewChat,tools:viewTools,inbox:viewInbox,homeway:viewHomeWay,adventure:viewAdventure,hoods:viewHoods,etiquette:viewEtiquette,scams:viewScams,dates:viewDates,members:viewMembers,poster:viewPoster,pricewatch:viewPriceWatch,missions:viewMissions,evening:viewEvening,swap:viewSwap,twin:viewTwin,timemachine:viewTimeMachine,rescue:viewRescue,itin:viewItin,group:viewGroup,scan:viewScan,kit:viewKit,biz:viewBiz}[state.tab]();
  const note = city().gen ? (city().places.some(p=>p.adult<0) ? "Descriptions and sights come from Wikipedia. Check prices, opening hours and entry rules on official sites before you travel." : "This guide was written by AI. Check prices, opening hours and entry rules on official sites before you travel.") : "Prices, platforms, exchange rates, crowd levels and availability are sample figures for this prototype.";
  const ent = RENDER_LAST !== state.tab+"|"+state.city; RENDER_LAST = state.tab+"|"+state.city; $("#view").classList.toggle("enter", ent && !reduceMotion());
  $("#view").innerHTML = arNote() + (state.tab==="tickets" ? remindersHTML() : "") + v + (["map","biz","snaps","swipe","quiz","saved","pack","money","group","scan","itin","overview","halal","journal","poster","pricewatch","missions","evening","swap","twin","timemachine","rescue","tools","chat","inbox","homeway","adventure","hoods","etiquette","scams","dates","members"].includes(state.tab) ? "" : `<p class="note">${note}</p>`);
  const s = $("#search"); if (s) s.oninput = e => { state.filter = e.target.value; const pos = e.target.selectionStart; render(); const n=$("#search"); n.focus(); n.setSelectionRange(pos,pos); };
  const t = $("#typeSel"); if (t) t.onchange = e => { state.typeFilter = e.target.value; render(); };
  const ol = $("#otherLang"); if (ol) ol.onchange = e => { if (e.target.value){ state.guideLang = e.target.value; render(); } };
  const gd = $("#gDate"); if (gd) gd.onchange = e => { if (e.target.value){ state.guideDate = e.target.value; render(); } };
  const up = $("#usePts"); if (up) up.onchange = e => { state.usePoints = e.target.checked; render(); };
  const em = $("#embSel"); if (em) em.onchange = e => { state.embassy = e.target.value; save(); render(); };
  const sf = $("#snapFile"); if (sf) sf.onchange = e => { const fs = [...e.target.files]; e.target.value = ""; if (fs.length) addSnaps(fs); };
  const ca = $("#cvAmt"); if (ca){ ca.oninput = e => { state.conv.amt = Math.max(0, +e.target.value||0); convUpdate(); }; $("#cvFrom").onchange = e => { state.conv.from = e.target.value; render(); }; $("#cvTo").onchange = e => { state.conv.to = e.target.value; render(); }; convUpdate(); }
  const bs = $("#beenSel"); if (bs) bs.onchange = e => { if (e.target.value){ state.beenTo = [...new Set([...(state.beenTo||[]), e.target.value])]; save(); render(); toast("Added to your scratch map"); } };
  wireSwipe(); checkBadges();
  if ($("#tpOut")){ ["tpB","tpP"].forEach(id=>$("#"+id).oninput = tipUpdate); tipUpdate(); }
  const pn = $("#pkNew"); if (pn) pn.onkeydown = e => { if (e.key==="Enter") $("#pkAdd").click(); };
  const ea = $("#exA"); if (ea) ea.onkeydown = e => { if (e.key==="Enter") $("#exAdd").click(); };
  const sfile = $("#scanFile"); if (sfile) sfile.onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) scanPick(f); };
  const sl = $("#scanLang"); if (sl) sl.onchange = e => { state.scanLang = e.target.value; save(); };
  wireBook();
  if ($("#posterCv")) drawPoster();
  if (state.tab!=="timemachine" && TM.stream) tmStop();
  const tv = $("#tmVid"); if (tv && TM.stream && tv.srcObject!==TM.stream){ tv.srcObject = TM.stream; tv.play().catch(()=>{}); }
  const tf = $("#tmFile"); if (tf) tf.onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; tmStop(); try { const im = await readImage(f); TM.photo = im.src; render(); } catch(x){ toast("That photo couldn’t be opened."); } };
  const hn = $("#hwNear"); if (hn) hn.onchange = e => { const p = city().places.find(x=>x.id===e.target.value); if (p && GO[p.id]){ HW.from = {lat:GO[p.id].lat, lng:GO[p.id].lng, label:p.name}; render(); } };
  const bi = $("#bkImg"); if (bi) bi.onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const im = await readImage(f); BK_IMG = dataUrlToBlob(im.src); toast("Screenshot ready — tap “Add to my itinerary”"); } catch(x){ toast("That image couldn’t be opened."); } };
  const rf = $("#rcFile"); if (rf) rf.onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) receiptRead(f); };
  wireCarousels(); wowView();
  const cf = $("#coverFile"); if (cf) cf.onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) setCover(state.city, f); };
}
function stopSpeech(){ try { speechSynthesis.cancel(); } catch(e){} }
$("#dlg").addEventListener("close", ()=>{ stopSpeech(); $("#dlg").classList.remove("wide"); });
function openDialog(html, onSubmit, onOpen){
  $("#dlgBody").innerHTML = html; const d = $("#dlg"); if (!d.open) d.showModal();
  const cn = $("#dlgCancel"); if (cn) cn.onclick = () => d.close();
  const ok = $("#dlgOk"); if (ok) ok.onclick = () => { if (onSubmit() !== false) d.close(); };
  if (onOpen) onOpen();
}
function ticketDialog(name, aPrice, cPrice, onAdd, fixedDate, noKids, pid){
  const cur = city().cur;
  openDialog(`<h2>${name}</h2><p style="color:var(--muted);margin:0">${money(aPrice,cur)} ${noKids?"per person":"adult"}${noKids?"":` · ${money(cPrice,cur)} child`}</p>
    <label>Date<input type="date" id="fDate" min="${today}" value="${fixedDate||today}" ${fixedDate?"readonly":""}></label>
    <div class="small" id="closedWarn" style="color:var(--warn);font-weight:600"></div>
    <label>Time (optional)<input type="time" id="fTime"></label>
    <label>${noKids?"People":"Adults"}<input type="number" id="fA" min="1" max="20" value="2"></label>
    ${noKids?"":`<label>Children<input type="number" id="fC" min="0" max="20" value="0"></label>`}
    <div class="row"><button class="btn alt" id="dlgCancel">Cancel</button><button class="btn" id="dlgOk">Add ticket</button></div>`,
    () => { const d = fixedDate || $("#fDate").value; if (pid && isClosed(pid,d)){ toast("That place is closed on this day. Pick another date."); return false; }
      const tm = ($("#fTime")||{}).value || ""; onAdd(d, Math.max(1,+$("#fA").value||1), noKids?0:Math.max(0,+($("#fC").value)||0)); if (tm && state.cart.length){ state.cart[state.cart.length-1].time = tm; save(); render(); } },
    () => { if (!pid) return; const w = () => { const d = $("#fDate").value; $("#closedWarn").textContent = d && isClosed(pid,d) ? `⚠️ Closed on ${DAYS[new Date(d+"T12:00").getDay()]} — pick another date.` : ""; }; $("#fDate").onchange = w; $("#fDate").oninput = w; w(); });
}
function afterAdd(){ save(); render(); toast(spentHere() > budgetOf() ? "Added — you’re now over your trip budget" : "Added to your trip"); }

function compareDialog(p){
  const c = city(), rows = comparePrices(p), h = priceHistory(p), saving = rows[rows.length-1].t - rows[0].t;
  const W = 300, H = 60, xs = i => i*(W/29), ys = v => H-4 - (h.max===h.min?0.5:(v-h.min)/(h.max-h.min))*(H-10);
  const pts = h.arr.map((v,i)=>`${xs(i).toFixed(1)},${ys(v).toFixed(1)}`).join(" ");
  const good = h.now <= h.avg;
  $("#dlg").classList.add("wide");
  openDialog(`<h2>${esc(p.name)}</h2><p style="color:var(--muted);margin:0">Compare the official site, local ticket websites and global platforms. Tap <strong>Go to site</strong> to see the live price and book there.</p>
    <ul class="cmp">${rows.map((r,i)=>`<li class="${i===0?"best":""}"><div><div class="pn">${esc(r.n)} ${r.official?'<span class="pill">Official</span>':r.local?'<span class="pill">Local</span>':'<span class="pill">Global</span>'}${i===0?' <span class="pill free">Lowest estimate</span>':""}</div>
      <div class="perks">${esc(r.perks)} · child about ${money(r.ct,c.cur)}</div></div>
      <div class="pp">≈ ${money(r.t,c.cur)}<small>${r.fa?`incl. ${money(r.fa,c.cur)} fee`:"no booking fee"}</small></div>
      <div class="cbtns">${ext(r.url,"Go to site ↗","")}<button class="btn alt" data-pick="${p.id}|${esc(r.n)}">Add to trip</button></div></li>`).join("")}</ul>
    <p class="small" style="margin:10px 0 0">Prices shown are estimates to help you compare, and you could save up to ${money(saving,c.cur)} per adult. The final price is the one on each website. Sites without a direct search open a search for this attraction on that site.</p>
    <div class="spark"><strong style="font-size:.9rem">Lowest estimate, last 30 days</strong>
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Price trend from ${money(h.min,c.cur)} to ${money(h.max,c.cur)}">
        <line x1="0" x2="${W}" y1="${ys(h.avg)}" y2="${ys(h.avg)}" stroke="var(--line)" stroke-dasharray="4 3"/>
        <polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="${xs(29)}" cy="${ys(h.now)}" r="4" fill="var(--ink)"/></svg>
      <div class="small">Low ${money(h.min,c.cur)} · average ${money(Math.round(h.avg),c.cur)} · high ${money(h.max,c.cur)}</div>
      <div class="verdict ${good?"good":"meh"}">${good?`Good time to buy — ${money(Math.round(h.avg-h.now),c.cur)} below the 30-day average.`:`Above the 30-day average. Set an alert and wait for a drop.`}</div></div>
    <label>Alert me when the price drops below (${c.cur})<input type="number" id="alertIn" min="1" value="${state.alerts[p.id]?.target ?? Math.round(h.now*0.9)}"></label>
    <div class="row"><button class="btn alt" id="dlgCancel">Close</button><button class="btn gold" id="dlgOk">${state.alerts[p.id]?"Update price alert":"Set price alert"}</button></div>`,
    () => { const v = Math.max(1, +$("#alertIn").value||1); state.alerts[p.id] = {target:v, city:state.city}; save(); render(); toast(`We’ll alert you when it drops below ${money(v,c.cur)}`); });
}
function introDialog(g){
  openDialog(`<h2>Meet ${g.name}</h2><p style="color:var(--muted);margin:0">${g.focus}</p>
    <div class="intro" id="intro"><div class="avatar" aria-hidden="true">${g.icon}</div><div class="bars" aria-hidden="true">${Array.from({length:14},(_,i)=>`<i style="animation-delay:${(i%7)*0.11}s"></i>`).join("")}</div>
    <button class="btn" id="introPlay">▶ Play</button></div>
    <p>“${g.intro}”</p>
    <p class="small">Voice preview uses your device’s voice. In the real app, each guide uploads their own 30-second video.</p>
    <div class="row"><button class="btn alt" id="dlgCancel">Close</button><button class="btn gold" id="dlgOk">Book ${g.name.split(" ")[0]}</button></div>`,
    () => { setTimeout(()=>bookGuide(g), 0); },
    () => { $("#introPlay").onclick = () => {
      if (!("speechSynthesis" in window)) { toast("Voice preview isn’t supported on this device"); return; }
      stopSpeech(); const u = new SpeechSynthesisUtterance(g.intro.replace(/’/g,"'")); u.lang = "en-GB"; u.rate = 0.95;
      const box = $("#intro"); box.classList.add("speaking"); u.onend = u.onerror = () => box.classList.remove("speaking");
      speechSynthesis.speak(u); }; });
}

function bookGuide(g){
  const c = city(), langs = Object.keys(g.langs);
  openDialog(`<h2>Book ${g.name}</h2><p style="color:var(--muted);margin:0">Free days are shown on the guide’s card.</p>
    <label>Tour type<select id="fT"><option value="private">Private — just your group (${money(g.rate,c.cur)}/h)</option><option value="group">Group — join others (${money(g.group,c.cur)}/person/h)</option></select></label>
    <label>Tour date<input type="date" id="fDate" min="${today}" value="${state.guideDate}"></label>
    <label>People<input type="number" id="fP" min="1" max="${g.groupMax}" value="2"></label>
    <label>Hours<input type="number" id="fH" min="2" max="10" value="3"></label>
    <label>Language<select id="fL">${langs.map(l=>`<option ${l===state.guideLang?"selected":""}>${l} (${g.langs[l]})</option>`).join("")}</select></label>
    <div class="live" id="gPrice"></div><div class="small" id="gAvail"></div>
    <div class="row"><button class="btn alt" id="dlgCancel">Cancel</button><button class="btn" id="dlgOk">Book guide</button></div>`,
    () => {
      const date = $("#fDate").value;
      if (!isFree(g,date)){ toast(`${g.name} isn’t free on that day. Pick a green day.`); return false; }
      const tourType = $("#fT").value, people = Math.min(g.groupMax, Math.max(1,+$("#fP").value||1)), hours = Math.min(10,Math.max(2,+$("#fH").value||2));
      state.cart.push({kind:"guide",city:state.city,name:g.name,date,tourType,people,hours,rate:tourType==="group"?g.group:g.rate,lang:$("#fL").value.split(" (")[0]});
      afterAdd();
    },
    () => {
      const upd = () => {
        const type = $("#fT").value, people = Math.max(1,+$("#fP").value||1), hours = Math.max(2,+$("#fH").value||2);
        const total = type==="group" ? g.group*people*hours : g.rate*hours;
        $("#gPrice").textContent = `${money(total,c.cur)} total`;
        const per = total/people;
        $("#gAvail").textContent = `${money(Math.round(per),c.cur)} per person · ${isFree(g,$("#fDate").value)?"available that day ✓":"not available that day"}`;
      };
      ["fT","fP","fH","fDate"].forEach(id => { $("#"+id).oninput = upd; $("#"+id).onchange = upd; }); upd();
    });
}

function handleMarker(el){ state.mapSel = el.dataset.mk; render(); const i = document.querySelector(".info"); if (i && i.scrollIntoView) i.scrollIntoView({block:"nearest"}); }
