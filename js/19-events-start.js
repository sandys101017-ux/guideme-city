/* GuideMe City · Click handlers and app start-up */
document.addEventListener("keydown", e => { const m = e.target.closest && e.target.closest("[data-mk]"); if (m && (e.key==="Enter"||e.key===" ")){ e.preventDefault(); handleMarker(m); } });
$("#curSel").onchange = e => { state.display = e.target.value; save(); render(); };

document.addEventListener("click", e=>{
  const mk = e.target.closest("[data-mk]"); if (mk){ handleMarker(mk); return; }
  const sb = $("#suggest"); if (sb && !e.target.closest(".searchbox")) sb.hidden = true;
  const el = e.target.closest("button"); if (!el) return;
  if (isGuest() && state.screen!=="auth" && !el.closest("#dlg") && !el.matches("#aiFab,#aiFab2,.scrollcue,.carr,#settingsBtn,#authBack,.pwtoggle")){
    e.preventDefault(); const d = el.dataset, inp = $("#destQ");
    const pend = d.dest || d.country || (el.id==="destGo" ? (inp && inp.value.trim()) : "") || "";
    needLogin(el.id==="acctBtn" ? "login" : el.id==="cartBtn" ? "signup" : null, pend); return; }
  if (el.id==="authBack"){ state.screen = "home"; AUTH_MSG = ""; render(); window.scrollTo({top:0}); return; }
  const c = city(), ds = el.dataset;
  if (ds.city){ state.city=ds.city; state.filter=""; state.typeFilter="all"; state.mapSel=null; state.guideLang="all"; save(); render(); return; }
  if (ds.tab){ state.tab=ds.tab; render(); return; }
  if (ds.goto){ state.tab=ds.goto; render(); window.scrollTo({top:0}); return; }
  if (el.id==="cartBtn"){ state.screen="city"; state.tab="tickets"; save(); render(); window.scrollTo({top:0}); return; }
  if ("free" in ds){ state.freeOnly=!state.freeOnly; render(); return; }
  if ("women" in ds){ state.womenOnly=!state.womenOnly; render(); return; }
  if (ds.glang){ state.guideLang=ds.glang; render(); return; }
  if (ds.ftag){ const t=ds.ftag; state.foodTags = state.foodTags.includes(t) ? state.foodTags.filter(x=>x!==t) : [...state.foodTags,t]; render(); return; }
  if (ds.stamp){
    if (state.stamps[ds.stamp]) delete state.stamps[ds.stamp]; else { state.stamps[ds.stamp] = new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short"}); stampFx(c.places.find(x=>x.id===ds.stamp)); toast("Stamp added to your passport"); }
    save(); render(); if (ds.keep) detailDialog(c.places.find(x=>x.id===ds.stamp)); return;
  }
  if (el.id==="homeBtn" || el.id==="destBtn"){ state.screen = "home"; save(); render(); window.scrollTo({top:0}); return; }
  if (ds.section){ const sx = SECTIONS_ALL[ds.section]; state.tab = state.lastTab[ds.section] || sx.tabs[0]; state.screen = "city"; $("#dlg").open && $("#dlg").close(); save(); render(); window.scrollTo({top:0}); return; }
  if (ds.subtab){ state.tab = ds.subtab; render(); return; }
  if (ds.country){ openCity(COUNTRIES[ds.country].cities[0]); return; }
  if (ds.dest){ const sb2 = $("#suggest"); if (sb2) sb2.hidden = true; go(ds.dest); return; }
  if (el.id==="destGo"){ go($("#destQ").value); return; }
  if (el.id==="genStop"){ if (genCtl) genCtl.abort(); return; }
  if (el.id==="genRetry"){ generate(state.genStatus.q); return; }
  if (ds.detail){ detailDialog(c.places.find(x=>x.id===ds.detail)); return; }
  if (el.id==="settingsBtn"){ settingsDialog(); return; }

  if (el.id==="acctBtn" || el.id==="acctOpen"){ accountDialog(); return; }
  if (el.id==="cvSwap"){ const cv = state.conv; [cv.from, cv.to] = [cv.to, cv.from]; render(); return; }
  if (ds.cvamt){ state.conv.amt = +ds.cvamt; $("#cvAmt").value = ds.cvamt; convUpdate(); return; }
  if (ds.snap){ snapDialog(ds.snap); return; }
  if (ds.snapcity){ state.snapCity = ds.snapcity; render(); return; }
  if (ds.snapdl){ downloadPage(ds.snapdl); return; }
  if (e.target.closest("#qsR")) $("#dlg").close();
  if (el.id==="searchBtn"){ searchDialog(); return; }
  if (el.id==="localGo"){ loadLocalTips(state.city); return; }
  if (ds.scrollcue){ const b = document.querySelector("#home .hbanner"); if (b) window.scrollTo({top: b.offsetTop + b.offsetHeight - 50, behavior: reduceMotion() ? "auto" : "smooth"}); return; }
  if (el.id==="liveSave"){ const v = ($("#liveUrl").value||"").trim(); if (v && !/^https:\/\//i.test(v)){ toast("The address must start with https://"); return; } state.liveApi = v; LIVE.ok = v ? null : null; LIVE.places = {}; LIVE.weather = {}; LIVE.busy = {}; save(); render(); if (v) liveInit().then(()=>{ render(); toast(LIVE.ok ? "Live data connected ✅" : "Couldn’t reach the server"); }); return; }
  if (el.id==="liveOff"){ state.liveApi = ""; LIVE.ok = null; LIVE.places = {}; LIVE.weather = {}; save(); render(); toast("Live data disconnected"); return; }
  if (el.id==="surpriseBtn"){ surprise(); return; }
  if (ds.listen){ const p = Object.values(DATA).flatMap(x=>x.places).find(x=>x.id===ds.listen); if (p) listenPlace(p); return; }
  if (el.id==="msClaim"){ const M = missionState(); if (M && M.ok && !M.ms.done){ M.ms.done = true; state.points += 30; save(); render(); confetti(); chime(true); toast("🎯 Mission complete! +30 points"); } return; }
  if (el.id==="cmpOpen" || el.id==="cmpOpen2"){ compareCitiesDialog(); return; }
  if (ds.cmpk){ let sel = (state.cmpCities||[]).slice(); if (sel.includes(ds.cmpk)){ if (sel.length>2) sel = sel.filter(x=>x!==ds.cmpk); else { toast("Keep at least 2 cities"); return; } } else { if (sel.length>=4){ toast("Compare up to 4 cities"); return; } sel.push(ds.cmpk); } state.cmpCities = sel; save(); compareCitiesDialog(); return; }
  if (el.id==="pcOpen"){ postcardDialog(); return; }
  if (el.id==="pcDl"){ const cv = $("#pcCv"); if (!cv) return; try { cv.toBlob(async b => { if (!b){ toast("The postcard couldn’t be saved."); return; } if (!DL){ toast("Saving files needs the app open inside Claude or on your own website."); return; } try { await DL.save({filename:`postcard-${city().name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}.png`, data:b}); toast("Postcard saved 💌"); } catch(x){} }, "image/png"); } catch(x){ toast("The postcard couldn’t be saved."); } return; }
  if (el.id==="fpJump" || el.id==="jlJump"){ state.screen = "city"; state.tab = "kit"; render(); const tgt = $(el.id==="fpJump" ? "#fairCard" : "#jetCard"); if (tgt && tgt.scrollIntoView) tgt.scrollIntoView({block:"start", behavior: reduceMotion() ? "auto" : "smooth"}); return; }
  if (el.id==="meetJump"){ state.tab = "group"; render(); window.scrollTo({top:0}); return; }
  if (el.id==="jnJump"){ state.tab = "journal"; render(); window.scrollTo({top:0}); return; }
  if (el.id==="fpGo"){ fairCheck(); return; }
  if (ds.jmood){ state.jnMood = ds.jmood; document.querySelectorAll(".jmood").forEach(b=>b.setAttribute("aria-pressed", String(b===el))); return; }
  if (el.id==="jnAdd"){ const t = $("#jnText").value.trim(); if (!t){ toast("Write a few words first"); $("#jnText").focus(); return; } state.journal = state.journal || []; state.journal.push({id:"j"+Date.now().toString(36), city:state.city, date:$("#jnDate").value||today, mood:state.jnMood||"😊", text:t}); save(); render(); toast("Added to your journal 📔"); return; }
  if (ds.jndel){ state.journal = (state.journal||[]).filter(x=>x.id!==ds.jndel); save(); render(); return; }
  if (el.id==="jnStory"){ journalStory(); return; }
  if (el.id==="jnDl"){ journalDownload(); return; }
  if (ds.redeem){ redeem(ds.redeem); return; }
  if (el.id==="mtPost"){ meetPost(); return; }
  if (el.id==="mtDel"){ const id = lbId(); if (ACC.db && id) ACC.db.collection("meet").doc(`${id}_${state.city}`).delete().catch(()=>{}).then(meetLoad); toast("You’re no longer listed"); return; }
  if (ds.wave){ meetWave(ds.wave); return; }
  if (el.id==="aiFab2"){ if (!DATA[state.city]) state.city = "dubai"; chatDialog(); return; }
  if (ds.ptpl){ const t = pollTemplates(groupData()).find(x=>x[0]===ds.ptpl); if (t){ $("#plQ").value = t[1].replace(/^\S+\s/,""); $("#plO").value = t[2].slice(0,8).join("\n"); } return; }
  if (el.id==="plGo"){ const q = $("#plQ").value.trim(), opts = $("#plO").value.split("\n").map(x=>x.trim()).filter(Boolean).slice(0,10); if (!q || opts.length<2){ toast("Add a question and at least 2 options"); return; } const hrs = +$("#plD").value, me = state.group.me;
    groupWrite(d=>{ d.polls = d.polls || []; d.polls.push({id:"p"+Date.now().toString(36), q, opts, votes:{}, by:me, at:Date.now(), deadline: hrs ? Date.now()+hrs*3600000 : 0, closed:false}); }); toast("Vote started — invite friends to have their say 🗳️"); return; }
  if (ds.pv){ const [id,i] = ds.pv.split("|"), me = state.group.me; groupWrite(d=>{ const pl = (d.polls||[]).find(x=>x.id===id); if (pl && !pollClosed(pl)){ pl.votes = pl.votes || {}; if (pl.votes[me]===+i) delete pl.votes[me]; else pl.votes[me] = +i; } }); return; }
  if (ds.plock){ const id = ds.plock; groupWrite(d=>{ const pl = (d.polls||[]).find(x=>x.id===id); if (pl) pl.closed = true; }); confetti(); toast("✅ Decision locked"); return; }
  if (ds.pdel){ const id = ds.pdel; groupWrite(d=>{ d.polls = (d.polls||[]).filter(x=>x.id!==id); }); return; }
  if (ds.accf){ state.accF = state.accF || {}; state.accF[ds.accf] = !state.accF[ds.accf]; save(); render(); return; }
  if (ds.accrep){ const pid = ds.accrep; $("#dlg").classList.remove("wide"); openDialog(`<h2>Suggest a correction</h2><p class="small">What’s the access really like? Your note helps other travellers.</p><label class="field">Your note<textarea id="arT" rows="3" maxlength="300" style="width:100%"></textarea></label><div class="row"><button class="btn alt" id="dlgCancel">Cancel</button><button class="btn" id="dlgOk">Send</button></div>`, () => { const t = $("#arT").value.trim(); if (!t){ toast("Write a short note first"); return false; } state.accReports = state.accReports || {}; state.accReports[pid] = {date:today, text:t}; save(); if (ACC.db) ACC.db.collection("accessreports").doc(`${pid}_${Date.now()}`).set({pid, text:t, at:Date.now()}).catch(()=>{}); render(); toast("Thanks — we’ll check and update it"); }); return; }
  if (el.id==="htSave"){ const n = $("#htN").value.trim(); if (!n){ toast("Enter your hotel name"); return; } state.myHotels = state.myHotels || {}; state.myHotels[state.city] = {...(myHotel()||{}), name:n, addr:$("#htA").value.trim()}; save(); render(); toast("🏨 Hotel saved"); return; }
  if (el.id==="htHere"){ const n = ($("#htN").value||"").trim() || (myHotel()||{}).name || "My hotel"; if (!navigator.geolocation){ toast("Location isn’t available on this device."); return; } toast("Saving your hotel’s location…");
    navigator.geolocation.getCurrentPosition(p=>{ state.myHotels = state.myHotels || {}; state.myHotels[state.city] = {...(myHotel()||{}), name:n, addr:($("#htA")||{}).value||"", lat:p.coords.latitude, lng:p.coords.longitude}; save(); render(); toast("📍 Hotel location saved"); }, e=>toast(e.code===1?"Location is blocked here — the hotel name still works for directions.":"Couldn’t find your location."), {timeout:10000}); return; }
  if (el.id==="htFind"){ const n = ($("#htN").value||"").trim(); if (!n){ toast("Type the hotel name first"); return; } liveGet(`/api/place?q=${encodeURIComponent(n+" "+city().name)}`).then(r=>{ if (r && r.found){ state.myHotels = state.myHotels || {}; state.myHotels[state.city] = {name:r.name||n, addr:r.address||"", lat:r.lat, lng:r.lng}; save(); render(); toast("🏨 Found and saved"); } else toast("Couldn’t find that hotel."); }).catch(()=>toast("Couldn’t reach your live data server.")); return; }
  if (el.id==="hwHere"){ hwFromHere(); return; }
  if (el.id==="hwDriver"){ const h = myHotel(); if (!h) return; $("#dlg").classList.remove("wide"); openDialog(`<div class="driver"><div class="small">Please take me to</div><div class="dbig">${esc(h.name)}</div><div class="dcity">${esc(h.addr || city().name)}</div></div><p class="small">Turn your screen towards the driver.</p><div class="row"><button class="btn alt" id="dlgCancel">Close</button><button hidden id="dlgOk"></button></div>`, ()=>{}); return; }
  if (ds.advm){ state.advMins = +ds.advm; save(); render(); return; }
  if (ds.hood){ let pr = (state.hoodPrefs||["transport"]).slice(); if (pr.includes(ds.hood)){ if (pr.length>1) pr = pr.filter(x=>x!==ds.hood); } else pr.push(ds.hood); state.hoodPrefs = pr; save(); render(); return; }
  if (el.id==="hoodAI"){ hoodAI(); return; }
  if (el.id==="bkGo"){ bookingRead(); return; }
  if (el.id==="bmGo"){ const n = $("#bmN").value.trim(); if (!n){ toast("Describe the booking first"); return; } state.inbox = state.inbox || []; state.inbox.push({id:"b"+Date.now().toString(36), type:$("#bmT").value, title:n, city:city().name, date:$("#bmD").value||"", time:$("#bmH").value||"", ref:$("#bmR").value.trim(), price:0, currency:""}); save(); render(); toast("Added to your itinerary"); return; }
  if (ds.bkdel){ state.inbox = (state.inbox||[]).filter(x=>x.id!==ds.bkdel); save(); render(); return; }
  if (ds.etq){ state.etqSit = ds.etq; save(); render(); return; }
  if (el.id==="etqGo"){ etqAsk(); return; }
  if (ds.pickm){ const m = +ds.pickm, now = new Date(), y = now.getFullYear() + (m < now.getMonth() ? 1 : 0), st = dstr(new Date(y, m, 10)); state.trips[state.city] = {start:st, end:addDays(st,4)}; save(); state.tab = "itin"; render(); window.scrollTo({top:0}); toast(`Trip set for ${MONTHS[m]} ${y} ✈️ — build your plan`); return; }
  if (ds.memb){ const m = membersOf(state.city).find(x=>x.id===ds.memb); if (!m) return; const pr = Math.round(m.price*0.9); ticketDialog(`${m.t} · members`, pr, pr, (date,a,ch)=>{ state.cart.push({kind:"experience", city:state.city, name:`${m.t} (members)`, date, adults:Math.min(a,m.max), children:ch, adultPrice:pr, childPrice:pr}); afterAdd(); }); return; }
  if (ds.exsplit){ const ex = (state.expenses[state.city]||[]).find(x=>x.id===ds.exsplit); if (ex && state.group){ const me = state.group.me; groupWrite(d=>{ d.exps.push({id:"g"+Date.now().toString(36), who:me, amt:ex.amt, cur:ex.cur, note:ex.note||ex.cat, split:d.members.slice()}); }); toast("Added to your group’s shared costs"); } return; }
  if (el.classList.contains("carr")){ const c = el.parentElement.querySelector(".carousel"); if (c){ const dx = (el.classList.contains("l")?-1:1)*c.clientWidth*0.8; if (c.scrollBy) c.scrollBy({left:dx, behavior: reduceMotion() ? "auto" : "smooth"}); else c.scrollLeft += dx; } return; }
  if (ds.pmode){ state.posterMode = ds.pmode; save(); render(); return; }
  if (ds.pfmt){ state.posterFmt = ds.pfmt; save(); render(); return; }
  if (el.id==="posterDl"){ const cv = $("#posterCv"); if (!cv) return; try { cv.toBlob(async b => { if (!b || !DL){ toast(DL ? "The poster couldn’t be saved." : "Saving files needs Claude or your own website."); return; } try { await DL.save({filename:`guideme-${city().name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}-poster.png`, data:b}); toast("Poster saved 🖼️ — ready for Instagram"); } catch(x){} }, "image/png"); } catch(x){ toast("This poster can’t be saved with that photo. Try another city photo."); } return; }
  if (el.id==="pwAdd"){ const p = +$("#pwP").value; if (!(p>0)){ toast("Enter your maximum price per night"); $("#pwP").focus(); return; } state.watches = state.watches || []; state.watches.push({k:$("#pwC").value, m:$("#pwM").value, max:p, cur:$("#pwCur").value, at:today}); save(); render(); toast("🔔 Watching — we’ll ping you when it drops"); priceWatchTick(); return; }
  if (ds.pwdel){ state.watches.splice(+ds.pwdel, 1); save(); render(); return; }
  if (el.id==="secGen"){ genSecrets(); return; }
  if (ds.secdone){ state.secretsDone[ds.secdone] = true; state.points += 40; save(); render(); confetti(); chime(true); toast("🗝️ Mission complete! +40 points"); return; }
  if (ds.secnear){ secretNear(ds.secnear); return; }
  if (ds.secpeek){ if (state.points < 50) return; state.points -= 50; state.secretsOpen[ds.secpeek] = true; save(); render(); toast("🔓 Unlocked for 50 points"); return; }
  if (ds.ebudget){ state.eveBudget = ds.ebudget; render(); return; }
  if (ds.emood){ state.eveMood = ds.emood; render(); return; }
  if (el.id==="eveGo"){ buildEvening(); return; }
  if (el.id==="eveReveal"){ if (EVE){ EVE.shown++; chime(true); render(); } return; }
  if (ds.swap){ const sw = swapsOf(state.city).find(x=>x.id===ds.swap); if (!sw) return; ticketDialog(`${sw.t} with ${sw.host}`, sw.price, sw.price, (date,a,ch)=>{ state.cart.push({kind:"experience", city:state.city, name:`${sw.t} with ${sw.host}`, date, adults:Math.min(a, sw.max), children:ch, adultPrice:sw.price, childPrice:sw.price}); afterAdd(); }); return; }
  if (el.id==="twJoin"){ twinJoin(); return; }
  if (ds.twlike){ twinLike(ds.twlike); return; }
  if (ds.twchat){ twinChat(ds.twchat); return; }
  if (ds.twblock){ if (el.dataset.sure) twinBlock(ds.twblock); else { el.dataset.sure = "1"; el.textContent = "Tap again to block and report"; } return; }
  if (el.id==="twHide"){ if (ACC.db) ACC.db.collection("twins").doc(twinMe()).delete().catch(()=>{}).then(twinLoad); toast("Your profile is hidden"); return; }
  if (ds.tmp){ state.tmPlace = ds.tmp; state.tmEra = 0; TM.photo = null; render(); return; }
  if (ds.tmera){ state.tmEra = +ds.tmera; render(); return; }
  if (el.id==="tmCam"){ tmCamera(); return; }
  if (el.id==="tmStop"){ tmStop(); render(); return; }
  if (el.id==="tmGen"){ tmGen(); return; }
  if (el.id==="tmSnap"){ tmSnap(); return; }
  if (ds.rwhy){ state.rescueWhy = ds.rwhy; render(); return; }
  if (el.id==="rsGo"){ rescueBuild(); return; }
  if (el.id==="rsUse"){ const r = state.rescue; if (!r) return; const last = r.steps.at(-1); state.plans[state.city] = {steps:r.steps, spent:r.spent, end: last ? last.start + (last.kind==="food" ? 1 : last.item.dur) : 0, adults:2, budget:r.spent, hours:12, date:today, closed:[]}; save(); state.tab = "plan"; render(); window.scrollTo({top:0}); toast("Today’s plan is updated 🛟"); return; }
  if (el.id==="chatBtn"){ if (!DATA[state.city]) state.city = "dubai"; state.screen = "city"; state.tab = "chat"; render(); window.scrollTo({top:0}); return; }
  if (ds.croom){ state.chatRoom = ds.croom; save(); render(); return; }
  if (el.id==="chatSend"){ chatSendMsg(); return; }
  if (ds.cdel){ const id = ds.cdel; TCHAT.rows = (TCHAT.rows||[]).filter(m=>m.id!==id); paintChat(); if (ACC.db) ACC.db.collection("chatmsgs").doc(id).delete().catch(()=>toast("Couldn’t delete it.")); return; }
  if (ds.chide){ state.hiddenMsgs = state.hiddenMsgs || {}; state.hiddenMsgs[ds.chide] = true; save(); paintChat(); return; }
  if (ds.cblock){ if (!ds.cblock) return; state.blocked = state.blocked || {}; state.blocked[ds.cblock] = true; save(); paintChat(); toast("Blocked — you won’t see their messages"); return; }
  if (ds.creport){ const m = (TCHAT.rows||[]).find(x=>x.id===ds.creport); if (m && ACC.db) ACC.db.collection("chatreports").doc(ds.creport+"_"+(lbId()||"x")).set({msg:m.id, text:m.text, by:lbId()||"", at:Date.now()}).catch(()=>{}); state.hiddenMsgs = state.hiddenMsgs || {}; state.hiddenMsgs[ds.creport] = true; save(); paintChat(); toast("Thanks — reported and hidden"); return; }
  if (el.id==="coverDel"){ removeCover(state.city); return; }
  if (ds.authlang){ state.lang = state.lang==="ar" ? "en" : "ar"; save(); render(); return; }
  if (el.id==="setNotif"){ if (!("Notification" in window)){ toast("This browser can’t show notifications. Reminders still appear inside the app."); return; } try { Notification.requestPermission().then(p=>toast(p==="granted" ? "Phone notifications are on" : "Notifications are blocked here. Reminders still appear inside the app."), ()=>toast("Notifications are blocked here. Reminders still appear inside the app.")); } catch(x){ toast("Notifications are blocked here. Reminders still appear inside the app."); } return; }
  if (el.id==="prayIcs"){ prayerIcs(); return; }
  if (ds.feat){ if (state.featured[ds.feat]) delete state.featured[ds.feat]; else state.featured[ds.feat] = true; save(); render(); return; }
  if (ds.cpdel){ const cp = state.custom.find(x=>x.id===ds.cpdel); state.custom = state.custom.filter(x=>x.id!==ds.cpdel); if (cp && DATA[cp.city]) DATA[cp.city].places = DATA[cp.city].places.filter(p=>p.id!==cp.id); save(); render(); toast("Place deleted"); return; }
  if (ds.hodel){ state.hotels.splice(+ds.hodel, 1); save(); render(); return; }
  if (el.id==="csvDl"){ bookingsCsv(); return; }
  if (ds.airm){ const [d,i] = ds.airm.split("|").map(Number), p = state.aiPlans[state.city]; if (p && p.days[d]){ p.days[d].items.splice(i,1); save(); render(); } return; }
  if (el.id==="ai2itin"){ const p = state.aiPlans[state.city]; if (!p) return; const r = aiToItin(p); render(); toast(r.matched ? `Trip plan updated with ${r.matched} of ${r.total} stops` : "None of the stops matched places in this guide"); return; }
  if (el.id==="aiMore"){ const msgs = chatMsgs(); if (!msgs.some(m=>m.plan)) msgs.push({role:"assistant", text:"Here’s your saved plan. Tell me what to change.", plan:state.aiPlans[state.city]}); save(); chatDialog(); return; }
  if (el.id==="aiFab"){ if (state.screen==="home" && !DATA[state.city]) state.city = "dubai"; chatDialog(); return; }
  if (el.id==="chSend"){ chatSend($("#chI").value); return; }
  if (ds.chat){ chatSend(ds.chat); return; }
  if (ds.aisave){ const m = chatMsgs()[+ds.aisave]; if (m && m.plan){ state.aiPlans[state.city] = m.plan; save(); toast("Plan saved — find it in Plan › Trip planner"); } return; }
  if (ds.aitix){ const m = chatMsgs()[+ds.aitix]; if (m && m.plan) aiTickets(m.plan); return; }
  if (ds.aitix==="-1"){ const p = state.aiPlans[state.city]; if (p) aiTickets(p); return; }
  if (el.id==="aiDel"){ delete state.aiPlans[state.city]; save(); render(); return; }
  if (ds.driver){ driverDialog(c.places.find(x=>x.id===ds.driver) || Object.values(DATA).flatMap(x=>x.places).find(x=>x.id===ds.driver)); return; }
  if (ds.hotel){ hotelDialog(+ds.hotel); return; }
  if (el.id==="vsGo"){ visaCheck(); return; }
  if (el.id==="offDl"){ offlineGuide(); return; }
  if (ds.ovcat){ state.ovCat = ds.ovcat; render(); return; }
  if (el.id==="ovPlan"){ state.plans[state.city] = makePlan(Math.max(0, budgetOf()-spentHere()) || budgetOf(), 8, 2, today); save(); render(); toast("Your day is planned ✨"); return; }
  if (el.id==="itGo"){ const days = Math.min(7, Math.max(1, Math.round(+$("#itD").value||3))), ad = Math.max(1, +$("#itA").value||2), daily = Math.max(0, +$("#itB").value||0), st = $("#itS").value||today;
    state.trips[state.city] = {start:st, end:addDays(st, days-1)}; state.itin[state.city] = buildItin(days, ad, daily); state.itinDay = 0; save(); render(); toast(`Your ${days}-day plan is ready`); return; }
  if (ds.iday){ state.itinDay = +ds.iday; render(); return; }
  if (el.id==="itCart"){ const it = state.itin[state.city]; let n = 0; it.days.forEach((d,j)=>d.steps.filter(s=>s.kind==="place" && s.item.adult>0).forEach(s=>{ state.cart.push({kind:"place", city:state.city, name:s.item.name, date:addDays(it.start,j), time:clock(9+s.start), adults:it.adults, children:0, adultPrice:s.item.adult, childPrice:s.item.child}); n++; })); save(); render(); toast(n ? `${n} tickets added with dates and times` : "Every stop is free — no tickets needed"); return; }
  if (ds.cal){ calDialog(+ds.cal); return; }
  if (el.id==="grCreate"){ groupCreate(); return; }
  if (el.id==="grJoin"){ groupJoin(); return; }
  if (el.id==="grLeave"){ if (el.dataset.sure){ if (GROUP_UNSUB){ try { GROUP_UNSUB(); } catch(x){} } GROUP_UNSUB = null; GROUP_DATA = null; state.group = null; save(); render(); toast("You left the group"); } else { el.dataset.sure = "1"; el.textContent = "Tap again to leave"; } return; }
  if (el.id==="grCopy"){ const code = state.group.code; try { navigator.clipboard.writeText(code).then(()=>toast("Code copied"), ()=>toast(`Your code is ${code}`)); } catch(x){ toast(`Your code is ${code}`); } return; }
  if (ds.gtab){ state.groupTab = ds.gtab; render(); return; }
  if (ds.vote){ const me = state.group.me, pid = ds.vote; groupWrite(d=>{ d.votes[pid] = d.votes[pid] || {}; if (d.votes[pid][me]) delete d.votes[pid][me]; else d.votes[pid][me] = 1; }); return; }
  if (ds.gm){ el.setAttribute("aria-pressed", String(el.getAttribute("aria-pressed")!=="true")); return; }
  if (el.id==="gsAdd"){ const a = +$("#gsA").value; if (!(a>0)){ toast("Enter the amount"); $("#gsA").focus(); return; } const split = [...document.querySelectorAll(".gssplit[aria-pressed='true']")].map(b=>b.dataset.gm); if (!split.length){ toast("Pick at least one person to split with"); return; }
    const item = {id:"g"+Date.now().toString(36), who:$("#gsW").value, amt:a, cur:$("#gsC").value, note:$("#gsN").value.trim(), split}; groupWrite(d=>{ d.exps.push(item); }); toast("Shared cost added"); return; }
  if (ds.gsdel){ const id = ds.gsdel; groupWrite(d=>{ d.exps = d.exps.filter(x=>x.id!==id); }); return; }
  if (el.id==="scanGo"){ scanGo(); return; }
  if (ds.claim){ const ch = challengeList().find(x=>x.id===ds.claim); if (ch && ch.v>=ch.goal && !state.claimed[ch.id]){ state.claimed[ch.id] = true; state.points += ch.pts; save(); render(); confetti(); chime(true); toast(`+${ch.pts} points! ${ch.e} ${ch.n}`); lbPush(); } return; }
  if (el.id==="lbJoin"){ if (!ACC.db){ toast("The leaderboard needs the app open inside Claude."); return; } state.lbJoined = true; save(); render(); lbPush().then(lbLoad); toast("You’re on the leaderboard!"); return; }
  if (el.id==="lbLeave"){ state.lbJoined = false; save(); const id = lbId(); if (ACC.db && id) ACC.db.collection("leaderboard").doc(id).delete().catch(()=>{}).then(lbLoad); render(); return; }
  if (el.id==="lbRefresh"){ LB.loading = true; render(); lbPush().then(lbLoad); return; }
  if (el.id==="toTop"){ window.scrollTo({top:0, behavior: reduceMotion() ? "auto" : "smooth"}); return; }
  if (ds.qsplace){ const p = c.places.find(x=>x.id===ds.qsplace); if (state.screen!=="city"){ state.screen = "city"; render(); } if (p) detailDialog(p); return; }
  if (ds.qsgo){ state.screen = "city"; state.tab = ds.qsgo; save(); render(); window.scrollTo({top:0}); return; }
  if (ds.fav){ toggleFav(ds.fav); if (ds.keep) detailDialog(c.places.find(x=>x.id===ds.fav)); else render(); return; }
  if (ds.favopen){ const [k,pid] = ds.favopen.split("|"); if (k!==state.city){ state.city = k; save(); } state.screen = "city"; render(); const p = DATA[k].places.find(x=>x.id===pid); if (p) detailDialog(p); return; }
  if (ds.pk){ const P = state.pack[state.city]; P.checked[ds.pk] = !P.checked[ds.pk]; save(); render(); return; }
  if (ds.pkdel){ const P = state.pack[state.city]; P.custom = P.custom.filter(x=>x.id!==ds.pkdel); delete P.checked[ds.pkdel]; save(); render(); return; }
  if (el.id==="pkAdd"){ const v = $("#pkNew").value.trim(); if (!v){ $("#pkNew").focus(); return; } state.pack[state.city].custom.push({id:"x"+Date.now().toString(36), label:v}); save(); render(); setTimeout(()=>{ const n = $("#pkNew"); if (n) n.focus(); }, 0); return; }
  if (el.id==="pkReset"){ state.pack[state.city].checked = {}; save(); render(); return; }
  if (ds.excat){ state.exCat = ds.excat; document.querySelectorAll(".excat").forEach(b=>b.setAttribute("aria-pressed", String(b===el))); return; }
  if (el.id==="exAdd"){ const a = +$("#exA").value; if (!(a>0)){ toast("Enter how much you spent"); $("#exA").focus(); return; }
    (state.expenses[state.city] = state.expenses[state.city] || []).push({id:"e"+Date.now().toString(36), amt:a, cur:$("#exC").value, cat:state.exCat||"Food", note:$("#exN").value.trim(), date:RC_DATE||today, r:(Object.values(state.expenses).flat().filter(x=>x.r).length<30 && RC_THUMB)||""}); RC_THUMB = null; RC_DATE = null; save(); render(); toast("Expense added"); return; }
  if (ds.exdel){ state.expenses[state.city] = (state.expenses[state.city]||[]).filter(x=>x.id!==ds.exdel); save(); render(); return; }
  if (ds.tip){ state.tipPct = +ds.tip; document.querySelectorAll(".tipchip").forEach(b=>b.setAttribute("aria-pressed", String(b===el))); tipUpdate(); return; }
  if (ds.authmode){ state.authMode = ds.authmode; render(); return; }
  if (ds.scene){ showScene(+ds.scene); clearInterval(SCENE_T); return; }
  if (el.id==="liGo"){ doLogin(); return; }
  if (el.id==="suGo"){ doSignup(); return; }
  if (el.id==="claudeGo"){ claudeLogin(); return; }
  if (el.id==="guestGo"){ setSession(null, true, {guest:true}); enterApp("You’re exploring as a guest. Create an account any time from the 👤 button."); return; }
  if (el.id==="forgotBtn"){ if (cloudOn()) cloudForgotDialog(); else forgotDialog(); return; }
  if (el.id==="googleGo"){ cloudGoogle(); return; }
  if (ds.pwt){ const i = $("#"+ds.pwt); if (i){ const show = i.type==="password"; i.type = show ? "text" : "password"; el.textContent = show ? "Hide" : "Show"; el.setAttribute("aria-label", show ? "Hide password" : "Show password"); } return; }
  if (ds.a2hs){ state.a2hs = true; save(); render(); return; }
  if (ds.tripdates){ tripDialog(); return; }
  if (el.id==="nearBtn"){ nearMe(); return; }
  if (el.id==="micBtn"){ voiceSearch(el); return; }
  if (ds.sw){ swipeDecide(ds.sw); return; }
  if (el.id==="swBuild"){ const sw = swipeState(); state.plans[state.city] = makePlan(Math.max(0, budgetOf()-spentHere()) || budgetOf(), 10, 2, today, sw.liked); state.tab = "plan"; save(); render(); window.scrollTo({top:0}); toast("Here’s your day, built from your favourites"); return; }
  if (el.id==="swReset"){ state.swipe[state.city] = {liked:[], skipped:[], hist:[]}; save(); render(); return; }
  if (ds.qa){ quizAnswer(+ds.qa); return; }
  if (el.id==="qzNext"){ quizNext(); return; }
  if (el.id==="qzAgain"){ QZ = null; render(); return; }
  if (ds.flip){ const f = $("#tf"+ds.flip); if (f){ const on = f.classList.toggle("flipped"); f.querySelector(".tfront").setAttribute("aria-hidden", String(on)); f.querySelector(".tback").setAttribute("aria-hidden", String(!on)); } return; }
  if (ds.unbeen){ state.beenTo = (state.beenTo||[]).filter(x=>x!==ds.unbeen); save(); render(); return; }
  if (ds.openc){ if ($("#dlg").open) $("#dlg").close(); if (DATA[ds.openc]){ openCity(ds.openc); if (ds.totab){ state.tab = ds.totab; render(); } } return; }
  if (el.id==="mapNight"){ state.mapNight = mapIsNight() ? "off" : "on"; save(); render(); return; }
  if (ds.layer){ state.mapLayer = ds.layer; render(); return; }
  if (el.id==="langBtn"){ state.lang = state.lang==="ar" ? "en" : "ar"; save(); render(); return; }
  if ("gem" in ds){ state.gemOnly = !state.gemOnly; render(); return; }
  if (ds.reviews){ reviewsDialog(c.places.find(x=>x.id===ds.reviews)); return; }
  if (ds.say){ const K = KIT[state.city].phrases; speak(K.list[+ds.say][1], K.lang); return; }
  if (ds.esim){ toast(`${ds.esim} eSIM — demo only. The real app would link to an eSIM partner.`); return; }
  if (el.id==="saveOff"){ save(); toast("Saved. Your tickets and plans will open without internet."); return; }
  if (el.id==="guideApply"){ const n = $("#gaN").value.trim(); if (!n){ toast("Enter your name first"); return; }
    state.apps.push({id:"ga"+Date.now(),name:n,city:$("#gaC").value,lang:$("#gaL").value,rate:Math.max(1,+$("#gaR").value||1),focus:$("#gaF").value.trim(),status:"pending"}); save(); render(); toast("Application sent. We’ll review it within 2 days."); return; }
  if (el.id==="hotelApply"){ const n = $("#hoN").value.trim(); if (!n){ toast("Enter the hotel name first"); return; }
    state.hotels.push({name:n,city:$("#hoC").value,email:$("#hoE").value.trim(),code:"GM-"+Math.random().toString(36).slice(2,6).toUpperCase()}); save(); render(); toast("Welcome aboard! Your referral code is ready."); return; }
  if (ds.approve){ state.apps[+ds.approve].status = "approved"; applyCustom(); save(); render(); toast("Approved — the guide now appears in Tour guides"); return; }
  if (ds.reject){ state.apps[+ds.reject].status = "rejected"; save(); render(); return; }
  if (el.id==="addPlace"){ const n = $("#npN").value.trim(); if (!n){ toast("Enter a place name first"); return; }
    state.custom.push({id:"c"+Date.now(),city:$("#npC").value,name:n,icon:$("#npI").value.trim()||"📍",type:$("#npT").value.trim()||"Landmark",adult:Math.max(0,+$("#npP").value||0),hours:$("#npH").value.trim()||"Ask the venue",desc:$("#npD").value.trim()||"Added by the GuideMe City team."});
    applyCustom(); save(); render(); toast("Place added. Find it in Places and on the map."); return; }
  if (ds.howto){ howToDialog(c.places.find(x=>x.id===ds.howto)); return; }
  if (ds.compare){ compareDialog(c.places.find(x=>x.id===ds.compare)); return; }
  if (ds.pick){
    const [pid, pname] = ds.pick.split("|"), p = c.places.find(x=>x.id===pid), r = comparePrices(p).find(x=>x.n===pname);
    ticketDialog(`${p.name} · ${r.n}`, r.t, r.ct, (date,a,ch)=>{ state.cart.push({kind:"place",city:state.city,name:p.name,platform:r.n,date,adults:a,children:ch,adultPrice:r.t,childPrice:r.ct}); afterAdd(); }, null, false, p.id);
    return;
  }
  if (ds.unalert){ delete state.alerts[ds.unalert]; save(); render(); toast("Price alert removed"); return; }
  if (ds.lastmin){
    const p = c.places.find(x=>x.id===ds.lastmin), d = lastMinute(p);
    ticketDialog(`${p.name} · ${d.when}`, d.a, d.c, (date,a,ch)=>{ state.cart.push({kind:"lastmin",city:state.city,name:p.name,date,adults:a,children:ch,adultPrice:d.a,childPrice:d.c}); afterAdd(); }, d.date, false, p.id);
    return;
  }
  if (ds.combo){
    const cb = c.combos.find(x=>x.id===ds.combo), pr = comboPrice(cb);
    ticketDialog(`${cb.name} combo`, pr.a, pr.c, (date,a,ch)=>{ state.cart.push({kind:"combo",city:state.city,name:`${cb.name} combo`,date,adults:a,children:ch,adultPrice:pr.a,childPrice:pr.c}); afterAdd(); });
    return;
  }
  if (ds.audio){
    ticketDialog(`${c.name} audio tour · ${ds.audio}`, c.audio, 0, (date,a)=>{ state.cart.push({kind:"audio",city:state.city,name:`${c.name} audio tour (${ds.audio})`,date,adults:a,children:0,adultPrice:c.audio,childPrice:0}); afterAdd(); }, null, true);
    return;
  }
  if (ds.guide){ bookGuide(c.guides.find(x=>x.id===ds.guide)); return; }
  if (ds.intro){ introDialog(c.guides.find(x=>x.id===ds.intro)); return; }
  if (el.id==="buildPlan"){
    state.plans[state.city] = makePlan(Math.max(0,+$("#pB").value||0), Math.min(14,Math.max(2,+$("#pH").value||8)), Math.max(1,+$("#pA").value||1), $("#pD").value||today); save();
    render(); return;
  }
  if (el.id==="planToCart"){
    const plan = state.plans[state.city]; let n = 0;
    plan.steps.filter(s=>s.kind==="place"&&s.item.adult>0).forEach(s=>{ state.cart.push({kind:"place",city:state.city,name:s.item.name,date:plan.date||today,adults:plan.adults,children:0,adultPrice:s.item.adult,childPrice:s.item.child}); n++; });
    save(); render(); toast(n ? `${n} ${n>1?"tickets":"ticket"} added. Free stops need no ticket.` : "Every stop in this plan is free — no tickets needed"); return;
  }
  if (ds.q){ const t=state.cart[+ds.q], f=ds.f; t[f]=Math.max(f==="adults"?1:0, t[f] + +ds.d); save(); render(); return; }
  if (ds.rm){ state.cart.splice(+ds.rm,1); save(); render(); toast("Removed"); return; }
  if (el.id==="checkout"){
    const usd = state.cart.reduce((a,t)=>a+subtotal(t)*(FX[DATA[t.city].cur]||0),0);
    const used = state.usePoints ? Math.min(state.points, Math.floor(usd*100)) : 0;
    const earned = Math.round((usd - used/100)*10);
    cloudBookings(state.cart.map((t,i)=>({ref:refOf(t,i), name:t.name, city:t.city, kind:t.kind, date:t.date, time:t.time, adults:t.adults, children:t.children, amount:subtotal(t), cur:DATA[t.city].cur, usd:subtotal(t)*(FX[DATA[t.city].cur]||0)})));
    state.bookings.push(...state.cart.map(t=>({at:today,name:t.name+(t.platform?` (${t.platform})`:""),city:t.city,date:t.date,usd:subtotal(t)*(FX[DATA[t.city].cur]||0)}))); state.points = state.points - used + earned; state.cart = []; state.usePoints = false; save(); render();
    toast(`Booking confirmed — you earned ${earned} points. Demo only, no payment taken.`);
  }
});

Object.values(state.gen||{}).forEach(g=>{ try { integrate(g); } catch(e){} });
if (!DATA[state.city]) state.city = "dubai";
if (!sectionOf(state.tab)) state.tab = "places";
applyCustom();
const updOff = () => { $("#offBar").hidden = navigator.onLine; };
window.addEventListener("online", ()=>{ updOff(); if (state.tab==="kit") render(); });
window.addEventListener("offline", ()=>{ updOff(); if (state.tab==="kit") render(); });
updOff();
render();
loadSnaps();
connectAccount();
if (!window.claude) DL = fileDL;
liveInit();
cloudStartup();
streakTick();
loadCovers();
if (state.screen !== "auth" && !isGuest() && !state.toured) setTimeout(()=>{ if (!$("#dlg").open) tourDialog(0); }, 900);
try { const m = sessionStorage.getItem("guideme-toast"); if (m){ sessionStorage.removeItem("guideme-toast"); setTimeout(()=>toast(m), 400); } } catch(e){}
try { const pq = sessionStorage.getItem("guideme-pending"); if (pq && !isGuest()){ sessionStorage.removeItem("guideme-pending"); setTimeout(()=>go(pq), 600); } } catch(e){}
