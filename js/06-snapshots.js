/* GuideMe City · Photo snapshots album */
let SNAPS = null, SNAP_ERR = false, snapDbP = null;
function snapDB(){ return snapDbP || (snapDbP = new Promise((res,rej)=>{ try { const r = indexedDB.open("guideme-snaps",1); r.onupgradeneeded = () => r.result.createObjectStore("snaps",{keyPath:"id"}); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch(e){ rej(e); } })); }
async function snapStore(mode, fn){ const db = await snapDB(); return new Promise((res,rej)=>{ const tx = db.transaction("snaps", mode), req = fn(tx.objectStore("snaps")); tx.oncomplete = () => res(req ? req.result : undefined); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); }); }
async function loadSnaps(){ try { SNAPS = (await snapStore("readonly", st=>st.getAll())) || []; } catch(e){ SNAPS = []; SNAP_ERR = true; } SNAPS.sort((a,b)=>b.ts-a.ts); if (state.tab==="snaps" && state.screen==="city") render(); }
function readImage(file){ return new Promise((res,rej)=>{ const fr = new FileReader(); fr.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, 1400/Math.max(img.width,img.height)); const cv = document.createElement("canvas"); cv.width = Math.round(img.width*k); cv.height = Math.round(img.height*k); cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height); res({src:cv.toDataURL("image/jpeg",0.82), w:cv.width, h:cv.height}); }; img.onerror = () => rej(new Error("bad image")); img.src = fr.result; }; fr.onerror = () => rej(fr.error); fr.readAsDataURL(file); }); }
async function addSnaps(files){
  if (SNAP_ERR || SNAPS===null){ toast("Photo storage isn’t available in this browser."); return; }
  toast("Adding your photos…"); let n = 0;
  for (const f of files){ if (!/^image\//.test(f.type)) continue;
    try { const im = await readImage(f); const s = {id:"s"+Date.now()+Math.random().toString(36).slice(2,6), ts:Date.now(), date:today, city:state.city, place:"", caption:"", ...im};
      await snapStore("readwrite", st=>st.put(s)); SNAPS.unshift(s); n++; } catch(e){}
  }
  render(); toast(n ? `${n} ${n>1?"photos":"photo"} added to your snapbook` : "Those files couldn’t be added. Try a JPG or PNG photo.");
}
const tilt = id => ((seedOf(id)%7)-3)*1.1;
function viewSnaps(){
  if (SNAPS===null) return `<div class="empty">Opening your snapbook…</div>`;
  if (SNAP_ERR) return `<div class="empty">This browser blocks photo storage, so the snapbook can’t open here.</div>`;
  const filt = state.snapCity || "all", cities = [...new Set(SNAPS.map(s=>s.city))].filter(k=>DATA[k]);
  const list = SNAPS.filter(s=>filt==="all" || s.city===filt), groups = {};
  list.forEach(s=>{ const g = `${s.city}|${s.date}`; (groups[g] = groups[g] || []).push(s); });
  const head = `<div class="snaphead"><div><h2 class="sec">My snapbook</h2><p class="lead" style="margin:0">${SNAPS.length} ${SNAPS.length===1?"photo":"photos"} · private on this device</p></div>
    <label class="btn gold filebtn">＋ Add photos<input type="file" id="snapFile" accept="image/*" multiple></label></div>
    ${cities.length>1?`<div class="toolbar" role="group" aria-label="Filter by trip"><button class="toggle" data-snapcity="all" aria-pressed="${filt==="all"}">All trips</button>${cities.map(k=>`<button class="toggle" data-snapcity="${k}" aria-pressed="${filt===k}">${esc(DATA[k].name)}</button>`).join("")}</div>`:""}`;
  if (!SNAPS.length) return head + `<div class="empty snapempty"><div class="emptypola" aria-hidden="true">📷</div><p><b>Your snapbook is empty</b></p><p>Add photos from your trip, write a caption and tag the place. They stay private on this device.</p></div>`;
  return head + Object.entries(groups).map(([g,arr])=>{ const [k,d] = g.split("|"), c = DATA[k] || city();
    const dt = new Date(d+"T12:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
    return `<section class="spage"><div class="spagehead"><div><div class="hand big">${esc(c.name)}</div><div class="small">${dt}</div></div>${DL?`<button class="btn alt" data-snapdl="${esc(g)}">⬇ Save page as image</button>`:""}</div>
      <div class="sgrid">${arr.map(s=>{ const p = s.place && c.places.find(x=>x.id===s.place);
        return `<button class="pola" data-snap="${s.id}" style="--r:${tilt(s.id)}deg" aria-label="Open photo${s.caption?": "+esc(s.caption):""}"><img src="${s.src}" alt="${esc(s.caption||"Trip photo")}" loading="lazy"><span class="hand">${esc(s.caption)||"&nbsp;"}</span>${p?`<span class="stag">${p.icon} ${esc(shortName(p.name))}</span>`:""}</button>`; }).join("")}</div></section>`; }).join("");
}
function snapDialog(id){
  const s = (SNAPS||[]).find(x=>x.id===id); if (!s) return; const c = DATA[s.city] || city();
  $("#dlg").classList.add("wide");
  openDialog(`<div class="pola big"><img src="${s.src}" alt="${esc(s.caption||"Trip photo")}"></div>
    <label>Caption<input id="snC" maxlength="80" value="${esc(s.caption)}" placeholder="What happened here?"></label>
    <label>Place<select id="snP"><option value="">No place</option>${c.places.map(p=>`<option value="${p.id}" ${p.id===s.place?"selected":""}>${p.icon} ${esc(p.name)}</option>`).join("")}</select></label>
    <label>Date<input id="snD" type="date" value="${s.date}"></label>
    <div class="row"><button class="btn alt" id="snDel" style="margin-inline-end:auto">Delete</button><button class="btn alt" id="dlgCancel">Close</button><button class="btn" id="dlgOk">Save</button></div>`,
    () => { s.caption = $("#snC").value.trim(); s.place = $("#snP").value; s.date = $("#snD").value || s.date; snapStore("readwrite", st=>st.put(s)).catch(()=>{}); render(); },
    () => { const del = $("#snDel"); del.onclick = async () => { if (!del.dataset.sure){ del.dataset.sure = "1"; del.textContent = "Tap again to delete"; return; }
      try { await snapStore("readwrite", st=>st.delete(s.id)); } catch(e){} SNAPS = SNAPS.filter(x=>x.id!==s.id); $("#dlg").close(); render(); toast("Photo deleted"); }; });
}
async function downloadPage(g){
  if (!DL) return; const [k,d] = g.split("|"), arr = SNAPS.filter(s=>s.city===k && s.date===d), c = DATA[k];
  const W = 1600, cols = 3, pw = 440, ph = 520, gap = 60, rows = Math.ceil(arr.length/cols), H = 300 + rows*(ph+gap);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
  x.fillStyle = "#F4EFE6"; x.fillRect(0,0,W,H);
  x.fillStyle = "#1B2A41"; x.font = "700 104px Caveat, cursive"; x.fillText(c.name, 90, 150);
  x.fillStyle = "#5E6B7D"; x.font = "500 44px Caveat, cursive"; x.fillText(new Date(d+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}) + " · GuideMe City", 94, 210);
  const load = src => new Promise(r=>{ const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  for (let i=0; i<arr.length; i++){ const s = arr[i], img = await load(s.src), cx = 110 + (i%cols)*(pw+gap) + pw/2, cy = 300 + Math.floor(i/cols)*(ph+gap) + ph/2;
    x.save(); x.translate(cx,cy); x.rotate(tilt(s.id)*Math.PI/180);
    x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = "#fff"; x.fillRect(-pw/2,-ph/2,pw,ph); x.shadowColor = "transparent";
    if (img){ const iw = pw-40, ih = ph-120, kk = Math.max(iw/img.width, ih/img.height), sw = iw/kk, sh = ih/kk; x.drawImage(img, (img.width-sw)/2, (img.height-sh)/2, sw, sh, -pw/2+20, -ph/2+20, iw, ih); }
    x.fillStyle = "rgba(242,169,0,.55)"; x.fillRect(-40,-ph/2-12,80,24);
    x.fillStyle = "#1B2A41"; x.font = "500 42px Caveat, cursive"; x.textAlign = "center"; x.fillText((s.caption||"").slice(0,30), 0, ph/2-38); x.restore(); }
  cv.toBlob(async b => { if (!b) return; try { await DL.save({filename:`snapbook-${c.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}-${d}.png`, data:b}); } catch(e){ if (e && e.code && !/cancel|declin|denied/.test(e.code)) toast("The image couldn’t be saved."); } }, "image/png");
}
