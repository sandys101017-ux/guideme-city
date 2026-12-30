/* GuideMe City · Fun tools and built-in city photos */
/* ---------- fun tools on the overview ---------- */
function funTools(){
  const T2 = [["pcOpen","💌","Postcard","#EC4899"],["q:poster","🖼️","Trip poster","#e9b452"],["q:missions","🗝️","Secret missions","#7C3AED"],["q:evening","🎁","Surprise evening","#E11D48"],["q:swap","🏠","Local life","#16A34A"],["q:twin","💛","Travel twin","#F59E0B"],["q:timemachine","⏳","Time machine","#A16207"],["q:rescue","🛟","Plan rescue","#0EA5E9"],["q:pricewatch","🔔","Price watch","#3B82F6"],["cmpOpen","⚖️","Compare","#0EA5E9"],["fpJump","🏷️","Fair price?","#F2A900"],["jlJump","😴","Jet lag","#7C3AED"],["meetJump","👋","Meet people","#16A34A"],["jnJump","📔","Journal","#C2410C"]];
  return `<section class="ovsec"><div class="ovhead"><h2 class="sec">✨ Fun tools</h2></div><div class="qa fun">${T2.map(([id,ic,l,col])=>`<button ${id.startsWith("q:")?`data-qsgo="${id.slice(2)}"`:`id="${id}"`} style="--qc:${col}"><span class="qi" aria-hidden="true">${ic}</span>${l}</button>`).join("")}</div></section>`;
}
const compareCta = () => `<div class="cmpcta"><div><b>⚖️ Can’t decide where to go?</b><div class="small">Compare cities side by side: weather now, budget, tickets, food and safety.</div></div><button class="btn gold" id="cmpOpen2">Compare cities</button></div>`;

const PHOTOS = {dubai:"assets/img/city-dubai.jpg",paris:"assets/img/city-paris.jpg",tokyo:"assets/img/city-tokyo.jpg",istanbul:"assets/img/city-istanbul.jpg"};
