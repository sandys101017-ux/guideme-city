/* GuideMe City · Log in and sign up screens */
/* ---------- accounts and log in ---------- */
function accounts(){ try { return JSON.parse(localStorage.getItem(ACCT_KEY) || "{}") || {}; } catch(e){ return {}; } }
function currentAccount(){ if (!SESSION || !SESSION.uid) return null; return Object.values(accounts()).find(a=>a.uid===SESSION.uid) || null; }
async function hashPw(pw, salt){
  const enc = new TextEncoder();
  try { if (window.crypto && crypto.subtle){ const key = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({name:"PBKDF2", salt:enc.encode(salt), iterations:120000, hash:"SHA-256"}, key, 256);
    return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,"0")).join(""); } } catch(e){}
  let h = 2166136261; for (const ch of salt+"|"+pw){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return "f"+(h>>>0).toString(16);
}
const newSalt = () => { try { return [...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,"0")).join(""); } catch(e){ return Math.random().toString(36).slice(2)+Date.now().toString(36); } };
function setSession(uid, remember, extra){
  const v = JSON.stringify({uid, at:Date.now(), ...(extra||{})});
  try { localStorage.removeItem("guideme-session"); } catch(e){} try { sessionStorage.removeItem("guideme-session"); } catch(e){}
  try { (remember ? localStorage : sessionStorage).setItem("guideme-session", v); } catch(e){ try { localStorage.setItem("guideme-session", v); } catch(x){} }
}
function enterApp(msg){ try { sessionStorage.setItem("guideme-toast", msg||""); } catch(e){} location.reload(); }
function logOut(){ if (cloudSession()){ cloudLogout().finally(logOutLocal); return; } logOutLocal(); }
function logOutLocal(){ try { localStorage.removeItem("guideme-session"); } catch(e){} try { sessionStorage.removeItem("guideme-session"); } catch(e){} enterApp("You’ve logged out. See you soon!"); }
const authMsg = (t, ok) => { const m = $("#authMsg"); if (m){ m.textContent = t; m.classList.toggle("ok", !!ok); } };
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
function pwScore(p){ let s = 0; if (p.length>=8) s++; if (p.length>=12) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++; return s; }
let LOGIN_FAILS = 0, LOGIN_LOCK = 0;
async function doLogin(){
  const e = $("#liE").value.trim().toLowerCase(), p = $("#liP").value, rem = $("#liR").checked;
  if (Date.now() < LOGIN_LOCK){ authMsg(`Too many tries. Wait ${Math.ceil((LOGIN_LOCK-Date.now())/1000)} seconds.`); return; }
  if (!validEmail(e)){ authMsg("Enter the email you signed up with."); $("#liE").focus(); return; }
  if (!p){ authMsg("Enter your password."); $("#liP").focus(); return; }
  if (cloudOn()){ await cloudLogin(e, p, rem); return; }
  const a = accounts()[e];
  if (!a){ authMsg("There’s no account with that email on this device. Create one instead?"); return; }
  authMsg("Checking…", true);
  if (await hashPw(p, a.salt) !== a.hash){ LOGIN_FAILS++; if (LOGIN_FAILS >= 5){ LOGIN_LOCK = Date.now()+30000; LOGIN_FAILS = 0; } authMsg("That password isn’t right. Try again."); $("#liP").select(); return; }
  logAccess("login", {name:a.name, email:a.email||e, method:"Email"});
  setSession(a.uid, rem); enterApp(`Welcome back, ${a.name.split(" ")[0]}!`);
}
async function doSignup(){
  const n = $("#suN").value.trim(), e = $("#suE").value.trim().toLowerCase(), p = $("#suP").value, home = $("#suC").value;
  if (n.length < 2){ authMsg("Enter your name."); $("#suN").focus(); return; }
  if (!validEmail(e)){ authMsg("Enter a valid email, like name@example.com."); $("#suE").focus(); return; }
  if (p.length < 8 || !/[A-Za-z]/.test(p) || !/\d/.test(p)){ authMsg("Use at least 8 characters with a letter and a number."); $("#suP").focus(); return; }
  if (!$("#suT").checked){ authMsg("Please agree to the terms to continue."); return; }
  if (cloudOn()){ await cloudSignup(n, e, p, home); return; }
  const accs = accounts(); if (accs[e]){ authMsg("You already have an account with this email. Log in instead."); return; }
  authMsg("Creating your account…", true);
  const salt = newSalt(), hash = await hashPw(p, salt), uid = "u"+Date.now().toString(36)+Math.random().toString(36).slice(2,5), first = !Object.keys(accs).length;
  accs[e] = {uid, name:n, email:e, salt, hash, created:today};
  try { localStorage.setItem(ACCT_KEY, JSON.stringify(accs)); } catch(x){ authMsg("This browser won’t save accounts. Try continuing as a guest."); return; }
  let seed = {}; if (first){ try { seed = JSON.parse(localStorage.getItem("guideme") || "{}") || {}; } catch(x){} }
  const pr = seed.profile || {};
  seed.profile = {...pr, name:n.split(" ")[0], email:e, home:home || pr.home || "", emoji:pr.emoji || "🧭", cur:pr.cur || "USD", styles:pr.styles || []};
  seed.screen = "home"; try { localStorage.setItem("guideme:"+uid, JSON.stringify(seed)); } catch(x){}
  logAccess("signup", {name:n, email:e, method:"Email", home});
  setSession(uid, true); enterApp(`Welcome to GuideMe City, ${n.split(" ")[0]}! 🎉`);
}
function claudeLogin(){
  if (!signedIn()){ authMsg("Open GuideMe City inside Claude to continue with your Claude account."); return; }
  const uid = "c_"+String(ACC.me.id).replace(/[^\w]/g,"").slice(0,40), key = "guideme:"+uid;
  try { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({screen:"home", profile:{name:(ACC.me.name||"").split(" ")[0], emoji:"🧭", cur:"USD", styles:[], sync:true}})); } catch(e){}
  logAccess("login", {name:ACC.me.name||"", method:"Claude"});
  setSession(uid, true, {claude:true}); enterApp(`Signed in with Claude${ACC.me.name?` as ${ACC.me.name}`:""}. Your trip backs up automatically.`);
}
function forgotDialog(){
  $("#dlg").classList.remove("wide");
  openDialog(`<h2>Forgot your password?</h2><p>In this prototype, accounts are saved only on this device, so we can’t email you a reset link. The finished app would send a reset email from a secure server.</p>
    <p class="small">You can remove an account from this device and create it again. Its trips on this device will be deleted.</p>
    <label class="field">Email<input id="fgE" type="email" autocomplete="email" inputmode="email"></label>
    <div class="row"><button class="btn alt" id="dlgCancel">Close</button><button class="btn" id="dlgOk" style="background:var(--warn);color:#fff">Remove account</button></div>`,
    () => { const e = $("#fgE").value.trim().toLowerCase(), accs = accounts(); if (!accs[e]){ toast("No account with that email on this device."); return false; }
      try { localStorage.removeItem("guideme:"+accs[e].uid); delete accs[e]; localStorage.setItem(ACCT_KEY, JSON.stringify(accs)); } catch(x){}
      toast("Account removed. You can create it again."); state.authMode = "signup"; render(); });
}
function renderAuth(){
  const mode = state.authMode || (Object.keys(accounts()).length ? "login" : "signup"), canClaude = ACC.ready && signedIn();
  const pw = (id, ac, ph) => `<div class="pwrow"><input id="${id}" type="password" autocomplete="${ac}" placeholder="${ph}" required><button type="button" class="pwtoggle" data-pwt="${id}" aria-label="Show password">Show</button></div>`;
  const form = mode==="login" ? `
      <label class="field">${T("email")}<input id="liE" type="email" autocomplete="email" inputmode="email" placeholder="name@example.com" required></label>
      <label class="field" for="liP">${T("password")}</label>${pw("liP","current-password","Your password")}
      <div class="chkline"><label class="chk"><input type="checkbox" id="liR" checked> ${T("keep")}</label><button type="button" class="linkbtn" id="forgotBtn">${T("forgot")}</button></div>`
    : `
      <label class="field">${T("fullname")}<input id="suN" autocomplete="name" placeholder="Sam Rivera" required></label>
      <label class="field">${T("email")}<input id="suE" type="email" autocomplete="email" inputmode="email" placeholder="name@example.com" required></label>
      <label class="field" for="suP">${T("password")}</label>${pw("suP","new-password","At least 8 characters")}
      <div class="strength" aria-hidden="true"><i id="pwBar" style="width:0"></i></div><div class="small" id="pwHint">Use 8+ characters with a letter and a number.</div>
      <label class="field">Home country <span class="small">(optional)</span><select id="suC"><option value="">Choose…</option>${COUNTRY_LIST.map(x=>`<option>${esc(x.name)}</option>`).join("")}</select></label>
      <label class="chk" style="margin-top:12px"><input type="checkbox" id="suT"> I agree to the Terms and Privacy Policy</label>`;
  const chips = [["🇯🇵","Kyoto",12,22],["🇫🇷","Paris",6,58],["🇦🇪","Dubai",30,8],["🇹🇷","Istanbul",48,40],["🇲🇦","Marrakech",22,72],["🇮🇹","Rome",58,14]];
  $("#auth").innerHTML = `<div class="auth2">
    <div class="scenes" aria-hidden="true">${SCENES.map((sc,i)=>`<div class="scene ${i===SCENE_I?"on":""}">${PHOTOS[sc.k]?`<img src="${PHOTOS[sc.k]}" alt="">`:sceneSVG(sc)}</div>`).join("")}</div>
    <div class="scrim" aria-hidden="true"></div>
    <div class="floaters" aria-hidden="true">${chips.map(([f,n,t,l],i)=>`<span class="floater" style="top:${t}%;left:${l}%;animation-delay:${i*.7}s">${f} ${n}</span>`).join("")}</div>
    <div class="a2inner">
      <header class="a2top"><div class="authbrand">GuideMe<span class="gdot2">.</span>City</div><button class="scap authback" id="authBack">← Back</button><button class="scap authlang" data-authlang="1">${state.lang==="ar"?"English":"العربية"}</button><div class="scap" id="sceneCap">${SCENES[SCENE_I].cap}</div></header>
      <div class="a2grid">
        <section class="a2copy">
          ${AUTH_MSG?`<p class="authmsg">🔒 ${esc(AUTH_MSG)}</p>`:""}<h1>${T("headline")}</h1>
          <p>Places, prices, tickets, local guides and food for any country — ready in seconds.</p>
          <ul class="a2stats"><li><b>250</b><span>countries</span></li><li><b>⚡ 15s</b><span>new guides</span></li><li><b>1 tap</b><span>bookings</span></li></ul>
          <div class="sdots" role="group" aria-label="Background scenes">${SCENES.map((sc,i)=>`<button class="sdot ${i===SCENE_I?"on":""}" data-scene="${i}" aria-label="${esc(sc.cap.replace("📍 ",""))}"></button>`).join("")}</div>
        </section>
        <main class="authcard glass" aria-labelledby="authTitle">
          <div class="authtabs" role="tablist"><button role="tab" data-authmode="login" aria-selected="${mode==="login"}">${T("login")}</button><button role="tab" data-authmode="signup" aria-selected="${mode==="signup"}">${T("signup")}</button></div>
          <h2 id="authTitle">${mode==="login"?T("welcome"):T("startJ")}</h2>
          <p class="small" style="margin-top:4px">${mode==="login"?"Log in to see your trips, tickets and snapbook.":"Create a free account in under a minute."}</p>
          ${form}
          <div class="authmsg" id="authMsg" role="alert" aria-live="assertive"></div>
          <button class="btn gold block" id="${mode==="login"?"liGo":"suGo"}">${mode==="login"?T("login"):T("signup")}</button>
          ${canClaude?`<div class="ordiv"><span>or</span></div><button class="btn alt block" id="claudeGo">✳️ Continue with Claude${ACC.me.name?` as ${esc(ACC.me.name)}`:""}</button>`:""}${cloudOn()?`<div class="ordiv"><span>or</span></div><button class="btn alt block" id="googleGo"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="margin-inline-end:8px"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"/></svg>Continue with Google</button>`:""}
          <p class="small center" style="margin-top:14px">${mode==="login"?`New here? <button class="linkbtn" data-authmode="signup">Create an account</button>`:`Already have an account? <button class="linkbtn" data-authmode="login">Log in</button>`}</p>
          <p class="small center" style="opacity:.75;margin-bottom:0">Accounts in this prototype are saved on this device. A real launch needs a secure sign-in server.</p>
        </main>
      </div>
    </div></div>`;
  const go = () => (mode==="login" ? doLogin : doSignup)();
  $("#auth").querySelectorAll("input").forEach(i=>i.onkeydown = e => { if (e.key==="Enter"){ e.preventDefault(); go(); } });
  const sp = $("#suP"); if (sp) sp.oninput = () => { const sc = pwScore(sp.value), cols = ["var(--warn)","var(--warn)","#E0A100","#E0A100","var(--ok)","var(--ok)"];
    $("#pwBar").style.width = (sc/5*100)+"%"; $("#pwBar").style.background = cols[sc]; $("#pwHint").textContent = !sp.value ? "Use 8+ characters with a letter and a number." : sc<=1 ? "Weak password" : sc<=3 ? "Okay — add more characters or symbols" : "Strong password 💪"; };
  const first = $(mode==="login" ? "#liE" : "#suN"); if (first && window.innerWidth > 900) first.focus();
  clearInterval(SCENE_T); if (!reduceMotion()) SCENE_T = setInterval(()=>{ if (state.screen!=="auth"){ clearInterval(SCENE_T); return; } showScene((SCENE_I+1)%SCENES.length); }, 6500);
}
const PLANE_D = "M30,0 C30,-3 26,-5 22,-5 L7,-5 L-7,-25 L-15,-25 L-6,-5 L-19,-5 L-26,-14 L-32,-14 L-28,-3 L-28,3 L-32,14 L-26,14 L-19,5 L-6,5 L-15,25 L-7,25 L7,5 L22,5 C26,5 30,3 30,0 Z";
const SCENES = [
  {k:"dubai", ph:"sunset", cap:"📍 Dubai, UAE · Golden hour", land:"dunes"},
  {k:"paris", ph:"dawn", cap:"📍 Paris, France · Sunrise", land:"water"},
  {k:"tokyo", ph:"day", iso:"JP", cap:"📍 Japan · Spring morning", land:"fuji"},
  {k:"istanbul", ph:"night", cap:"📍 Istanbul, Türkiye · Night on the Bosphorus", land:"water"}
];
function sceneSVG(sc){
  const r = mulberry(seedOf(sc.k)+11), still = reduceMotion();
  const sky = {dawn:["#E98F6F","#F9C29C","#FDE6D2"], day:["#3E9BDB","#8FCDF2","#E2F4FC"], sunset:["#3A2270","#C9566B","#FFB36B"], night:["#030817","#101C44","#24356A"]}[sc.ph];
  const landC = {dawn:"#B98A8F", day:"#6E95B4", sunset:"#7A3D56", night:"#0B1430"}[sc.ph];
  let out = `<defs><linearGradient id="sk-${sc.uid||sc.k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
    <linearGradient id="wt-${sc.uid||sc.k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[1]}" stop-opacity=".9"/><stop offset="1" stop-color="${sky[0]}"/></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#sk-${sc.uid||sc.k})"/>`;
  if (sc.ph==="night"){ for (let i=0;i<120;i++) out += `<circle cx="${(r()*1600).toFixed(0)}" cy="${(r()*520).toFixed(0)}" r="${(r()*1.8+.4).toFixed(1)}" fill="#fff" opacity="${(r()*.7+.2).toFixed(2)}"/>`; out += `<circle cx="1250" cy="170" r="58" fill="#F6F1D8"/><circle cx="1276" cy="152" r="52" fill="${sky[0]}"/>`; }
  else if (sc.ph==="sunset") out += `<circle cx="1120" cy="610" r="150" fill="#FFC56E" opacity=".95"/><circle cx="1120" cy="610" r="230" fill="#FFC56E" opacity=".18"/>`;
  else if (sc.ph==="dawn") out += `<circle cx="380" cy="640" r="120" fill="#FFE3B8" opacity=".95"/><circle cx="380" cy="640" r="200" fill="#FFE3B8" opacity=".2"/>`;
  else out += `<circle cx="1300" cy="150" r="70" fill="#FFF1A6"/><circle cx="1300" cy="150" r="120" fill="#FFF1A6" opacity=".25"/>`;
  out += `<g class="${still?"":"drift"}" fill="#fff" opacity="${sc.ph==="night"?.08:.75}"><ellipse cx="260" cy="190" rx="130" ry="28"/><ellipse cx="320" cy="170" rx="80" ry="30"/><ellipse cx="900" cy="250" rx="110" ry="22"/><ellipse cx="950" cy="235" rx="60" ry="22"/><ellipse cx="1450" cy="320" rx="90" ry="18"/></g>`;
  if (sc.land==="dunes") out += `<path d="M0,690 C220,630 420,700 640,650 C860,600 1040,690 1260,640 C1420,605 1520,640 1600,625 V900 H0Z" fill="${landC}" opacity=".55"/><path d="M0,760 C260,720 480,790 760,740 C1040,690 1280,780 1600,730 V900 H0Z" fill="#5B2A3E"/>`;
  if (sc.land==="fuji") out += `<path d="M420,780 L760,470 Q800,440 840,470 L1180,780Z" fill="#8E9DB8"/><path d="M700,525 L760,470 Q800,440 840,470 L900,525 L860,515 L830,540 L800,512 L770,540 L740,515Z" fill="#fff"/><g fill="#F7A8C4" opacity=".9">${Array.from({length:26},()=>`<circle cx="${(r()*1600).toFixed(0)}" cy="${(700+r()*120).toFixed(0)}" r="${(10+r()*22).toFixed(0)}"/>`).join("")}</g>`;
  out += `<svg x="0" y="${sc.land==="water"?470:520}" width="1600" height="340" viewBox="0 0 1000 170" preserveAspectRatio="xMidYMax slice">${skyline(sc.k, sc.ph, sc.iso)}</svg>`;
  if (sc.land==="water") out += `<rect y="810" width="1600" height="90" fill="url(#wt-${sc.uid||sc.k})"/><g stroke="#fff" stroke-width="2" opacity=".35">${Array.from({length:22},()=>{ const x=(r()*1600).toFixed(0), y=(822+r()*70).toFixed(0); return `<line x1="${x}" y1="${y}" x2="${(+x+30+r()*60).toFixed(0)}" y2="${y}"/>`; }).join("")}</g>`;
  if (!still) out += `<path id="fp-${sc.uid||sc.k}" d="M-120,360 C300,240 800,300 1720,150" fill="none"/><path d="M-120,360 C300,240 800,300 1720,150" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 12" opacity=".45"/><g><animateMotion dur="18s" repeatCount="indefinite" rotate="auto" calcMode="linear"><mpath href="#fp-${sc.uid||sc.k}"/></animateMotion><g transform="scale(1.5)"><path d="${PLANE_D}" fill="#000" opacity=".18" transform="translate(3 5)"/><path d="${PLANE_D}" fill="#fff"/></g></g>`;
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${out}</svg>`;
}
let SCENE_T = null, SCENE_I = 0;
function showScene(i){
  SCENE_I = i; document.querySelectorAll("#auth .scene").forEach((s,j)=>s.classList.toggle("on", j===i));
  document.querySelectorAll("#auth .sdot").forEach((s,j)=>s.classList.toggle("on", j===i));
  const cap = $("#sceneCap"); if (cap) cap.textContent = SCENES[i].cap;
}

function acctLine(){
  if (SESSION && SESSION.uid){ const a = currentAccount(), p = state.profile || {};
    return `<div class="acctbox"><span class="avatar" style="background:var(--ink)" aria-hidden="true">${p.emoji||"🧭"}</span><div><b>${esc((a&&a.name) || p.name || "Traveller")}</b><div class="small">${a ? esc(a.email) : "Signed in with Claude"}</div></div></div>`; }
  return `<div class="tip">You’re browsing as a guest. Create an account to keep your trips safe and separate.</div>`;
}
function a2hsCard(){
  if (state.a2hs || window.innerWidth > 760) return "";
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  return `<div class="a2hs"><span class="a2icon" aria-hidden="true">📲</span><div><b>Use GuideMe City like an app</b><div class="small">Open this page’s link in your phone’s browser, then ${ios ? "tap Share, then “Add to Home Screen”" : "tap ⋮, then “Add to Home screen”"}.</div></div><button class="xbtn" data-a2hs="1" aria-label="Dismiss">✕</button></div>`;
}

const TYPE_COLORS = {Landmark:"#F2A900", Museum:"#7C3AED", Tour:"#0E8C7A", Heritage:"#C2410C", Market:"#EC4899", Park:"#16A34A", Show:"#3B82F6", Neighbourhood:"#0EA5E9", "Art district":"#DB2777"};
const typeColor = t => TYPE_COLORS[t] || "#F2A900";
function cardBand(co){ const k = co.cities[0]; if (!DATA[k]) return ""; const tm = cityHour(k), ph = phaseOf(tm.h);
  return `<span class="cband ph-${ph}" aria-hidden="true"><svg viewBox="0 0 1000 170" preserveAspectRatio="xMidYMax slice">${skyDecor(ph, mulberry(seedOf(k)))}${skyline(k, ph)}</svg><span class="ctime">${PHASE[ph].icon} ${tm.txt}</span></span>`; }
const TRENDING = [["JP","Tokyo"],["ID","Bali"],["IT","Rome"],["EG","Cairo"],["MA","Marrakech"],["US","New York"],["KR","Seoul"],["TH","Bangkok"],["GB","London"],["GR","Santorini"],["MV","Maldives"],["SG","Singapore"],["ES","Barcelona"],["SA","AlUla"]];
function marquee(busy){ const one = (hid) => TRENDING.map(([iso,n])=>`<button class="mchip" data-dest="${n}" ${hid?'tabindex="-1" aria-hidden="true"':""} ${busy?"disabled":""}>${flagOf(iso)} ${n}</button>`).join("");
  return `<div class="marq" role="group" aria-label="Trending destinations"><div class="mtrack">${one(false)}${one(true)}</div></div>`; }
let PH_T = null;
function rotatePlaceholder(){ clearInterval(PH_T); if (reduceMotion() || state.lang==="ar") return; const ideas = ["Try Japan","Try Bali","Try Rome","Try Cairo","Try Marrakech","Try New York","Try Seoul","Try Lisbon"]; let i = 0;
  PH_T = setInterval(()=>{ const inp = $("#destQ"); if (!inp || state.screen!=="home"){ clearInterval(PH_T); return; } if (inp.value) return; i = (i+1)%ideas.length; inp.placeholder = ideas[i]+"…"; }, 2600); }
