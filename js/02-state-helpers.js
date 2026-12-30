/* GuideMe City · App state, saving, and small helper functions */
const ACCT_KEY = "guideme-accounts";
const SESSION = (()=>{ try { return JSON.parse(localStorage.getItem("guideme-session") || sessionStorage.getItem("guideme-session") || "null"); } catch(e){ return null; } })();
const STORE_KEY = SESSION && SESSION.uid ? "guideme:"+SESSION.uid : "guideme";
let state = { city:"dubai", tab:"places", cart:[], stamps:{}, budgets:{}, plans:{}, alerts:{}, points:0, usePoints:false, display:"local",
  filter:"", typeFilter:"all", freeOnly:false, foodTags:[], mapSel:null, guideLang:"all", guideDate:today, womenOnly:false, gemOnly:false, lang:"en", bookings:[], reviews:{}, custom:[], apps:[], hotels:[], embassy:"", screen:"home", gen:{}, lastTab:{}, homeQ:"", genStatus:null, profile:null, savedAt:0, lastBackup:0, conv:null, snapCity:"all", trips:{}, swipe:{}, quiz:{}, beenTo:[], badgesSeen:null, sound:true, mapNight:"auto", favs:{}, pack:{}, expenses:{}, toured:false, textSize:1, exCat:"Food", tipPct:null, itin:{}, localTips:{}, group:null, claimed:{}, lbJoined:false, itinDay:0, groupTab:"decide", recent:[], ovCat:"all", visa:{}, chats:{}, aiPlans:{}, remTickets:true, remPrayer:false, featured:{}, stories:{}, streak:null, mission:null, journal:[], redeemed:[], gold:false, fairLast:null, waved:{}, cmpCities:[], cityPhotos:{}, watches:[], secretsDone:{}, secretsOpen:{}, secretsAI:{}, erasAI:{}, twinLiked:{}, blocked:{}, accReports:{}, myHotels:{}, hoodsAI:{}, inbox:[] };
try { const s = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
  if (s) for (const k of SAVE_KEYS) if (s[k]!==undefined) state[k]=s[k];
} catch(e){}
const isGuest = () => !SESSION || !SESSION.uid;
let AUTH_MSG = "";
if (isGuest()){ if (state.screen !== "auth") state.screen = "home"; } else if (state.screen === "auth") state.screen = "home";
const save = () => { state.savedAt = Date.now(); try { localStorage.setItem(STORE_KEY, JSON.stringify(Object.fromEntries(SAVE_KEYS.map(k=>[k,state[k]])))); } catch(e){} scheduleBackup(); cloudSchedule(); };

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const city = () => DATA[state.city];
const fmt = (n,cur) => new Intl.NumberFormat("en",{style:"currency",currency:cur,minimumFractionDigits:0,maximumFractionDigits:n<20&&n%1?2:0}).format(n);
const toDisp = (n,cur) => state.display==="local"||state.display===cur||!FX[cur] ? {v:n,c:cur,conv:false} : {v:n*FX[cur]/FX[state.display],c:state.display,conv:true};
const money = (n,cur) => { if (n===0) return "Free"; if (n<0 || n==null || Number.isNaN(n)) return "Check price"; const r = toDisp(n,cur); return (r.conv?"≈ ":"") + fmt(Math.round(r.v*100)/100>=20?Math.round(r.v):Math.round(r.v*100)/100, r.c); };
const durText = h => h < 1 ? `${Math.round(h*60)} min` : `${h} h`;
const clock = h => { const t = Math.round(h*60); return `${pad(Math.floor(t/60))}:${pad(t%60)}`; };
const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const walkMin = d => Math.max(5, Math.round(d*1.1));
const seedOf = id => id.split("").reduce((a,ch)=>a+ch.charCodeAt(0),0);
const toast = msg => { const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),2600); };
const nowHour = new Date().getHours();
const budgetOf = () => state.budgets[state.city] ?? city().budget;
const subtotal = t => t.kind==="guide" ? (t.tourType==="group" ? t.rate*t.people*t.hours : t.rate*t.hours) : t.adultPrice*t.adults + t.childPrice*t.children;
const spentHere = () => state.cart.filter(t=>t.city===state.city).reduce((a,t)=>a+subtotal(t),0);
const cityKeyOf = c => Object.keys(DATA).find(k=>DATA[k]===c);

function crowd(p){
  const busy = nowHour >= p.peak[0] && nowHour < p.peak[1];
  return busy ? `<span class="pill busy">Busy now</span>` : `<span class="pill quiet">Quiet now</span>`;
}
function cityOfPlace(pid){ return Object.keys(DATA).find(k=>DATA[k].places.some(p=>p.id===pid)) || state.city; }
function platformsFor(p){
  const k = cityOfPlace(p.id), co = countryOf(k) || {}, q = `${shortName(p.name)} ${DATA[k].name}`;
  const official = {n:"Official website", m:1, fee:0, perks:"Direct from the venue", official:true, url: OFFICIAL[p.id] || `https://www.google.com/search?q=${encodeURIComponent(q+" official tickets")}`};
  const local = (LOCAL_SITES[co.name] || co.sites || []).map(x=>({n:x.n, m:x.m||1, fee:x.fee||0, perks:x.perks||"Local ticket website", local:true, url:siteSearch(x.d, q)}));
  return [official, ...local, ...GLOBAL_SITES.map(x=>({...x, url:x.url(q)}))];
}
function comparePrices(p){
  const seed = seedOf(p.id);
  return platformsFor(p).map((pl,i)=>{
    const f = pl.m===1 ? 1 : pl.m + (((seed+i*3)%5)-2)*0.01;
    const a = Math.max(1,Math.round(p.adult*f)), c = Math.round(p.child*f);
    const fa = Math.round(a*pl.fee/100), fc = Math.round(c*pl.fee/100);
    return {...pl, a, c, fa, t:a+fa, ct:c+fc};
  }).sort((x,y)=>x.t-y.t);
}
function priceHistory(p){
  const now = comparePrices(p)[0].t, seed = seedOf(p.id);
  const arr = Array.from({length:30},(_,i)=> i===29 ? now : Math.max(1,Math.round(now*(1+0.09*Math.sin(i/3.5+seed)+0.03*Math.sin(i*1.9+seed)))));
  return {arr, now, avg:arr.reduce((a,b)=>a+b,0)/arr.length, min:Math.min(...arr), max:Math.max(...arr)};
}
function lastMinute(p){
  const seed = seedOf(p.id), pct = 10 + (seed%4)*5, tomorrow = seed%2===1;
  return {pct, date: tomorrow ? addDays(today,1) : today, when: tomorrow ? "Tomorrow" : "Today", a:Math.round(p.adult*(1-pct/100)), c:Math.round(p.child*(1-pct/100))};
}
const isFree = (g,ds) => !g.off.includes(new Date(ds+"T12:00").getDay());
