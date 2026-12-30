/* GuideMe City · Built-in data: currencies, cities, places, languages, countries */
const ECB = {USD:1.1267,JPY:178.30,CZK:24.309,DKK:7.4738,GBP:0.83460,HUF:363.03,PLN:4.3990,RON:5.3440,SEK:10.9718,CHF:0.9188,ISK:136.80,NOK:10.3970,TRY:56.3598,AUD:1.6061,BRL:6.1579,CAD:1.5701,CNY:7.5177,HKD:8.8399,IDR:20425.83,ILS:3.5641,INR:106.6318,KRW:1508.18,MXN:21.0086,MYR:4.5789,NZD:1.9988,PHP:71.578,SGD:1.4398,THB:37.902,ZAR:18.5404};
const FX = {EUR:1.1267}; // value of 1 unit in USD
Object.entries(ECB).forEach(([k,v])=>{ FX[k] = 1.1267/v; }); FX.USD = 1;
Object.assign(FX, {AED:1/3.6725, SAR:1/3.75, QAR:1/3.64, OMR:1/0.3845, BHD:1/0.376, JOD:1/0.709});
const OFFICIAL_FX = new Set(Object.keys(FX));
let FX_DATE = "4 November 2026";
const CUR_NAMES = {USD:"US dollar",EUR:"Euro",GBP:"British pound",AED:"UAE dirham",SAR:"Saudi riyal",QAR:"Qatari riyal",OMR:"Omani rial",BHD:"Bahraini dinar",JOD:"Jordanian dinar",INR:"Indian rupee",TRY:"Turkish lira",JPY:"Japanese yen",CNY:"Chinese yuan",CHF:"Swiss franc",AUD:"Australian dollar",CAD:"Canadian dollar",SGD:"Singapore dollar",HKD:"Hong Kong dollar",THB:"Thai baht",MYR:"Malaysian ringgit",IDR:"Indonesian rupiah",PHP:"Philippine peso",KRW:"South Korean won",ZAR:"South African rand",MXN:"Mexican peso",BRL:"Brazilian real",NZD:"New Zealand dollar",SEK:"Swedish krona",NOK:"Norwegian krone",DKK:"Danish krone",PLN:"Polish zloty",CZK:"Czech koruna",HUF:"Hungarian forint",RON:"Romanian leu",ISK:"Icelandic krona",ILS:"Israeli shekel"};
const curCodes = () => Object.keys(FX).sort();
const ALL_LANGS = ["Arabic","Chinese","English","French","German","Hindi","Italian","Japanese","Korean","Portuguese","Russian","Spanish","Turkish","Urdu"];
const DATA = {
  dubai:{ name:"Dubai", cur:"AED", budget:800, audio:35, blurb:"Skyline views, desert adventures and old souks along the creek.",
    facts:{Best:"Nov – Mar", Airport:"DXB", Transit:"Metro + Tram"},
    water:"M0,0 L100,0 L100,6 C80,10 72,14 66,20 C64,26 74,28 72,34 C60,30 40,14 0,22 Z",
    places:[
      {id:"d1",icon:"🏙️",name:"Burj Khalifa – At the Top",type:"Landmark",desc:"Observation decks on levels 124 and 125 of the world’s tallest building.",hours:"9:00 – 23:00",dur:1.5,adult:169,child:129,x:52,y:52,peak:[16,20],best:"Go before 10:00 or book a sunset slot",tip:"Sunset slots sell out days ahead. Book the 9:00 slot for clearer views and shorter lines."},
      {id:"d2",icon:"🖼️",name:"Museum of the Future",type:"Museum",desc:"Immersive exhibits on space, ecology and wellbeing in an iconic torus building.",hours:"10:00 – 21:30",dur:2,adult:149,child:149,x:58,y:44,peak:[11,16],best:"Weekday evenings are calmest",tip:"Start on the top floor and walk down, so you’re ahead of the main crowd."},
      {id:"d3",icon:"🐪",name:"Desert safari",type:"Tour",desc:"Dune drive, camel ride and dinner at a desert camp.",hours:"Pick-up 15:00",dur:6,adult:250,child:200,x:90,y:64,peak:[15,21],best:"Book for the cooler months",tip:"Sit in the back seat if you want the bumpiest ride, the front if you don’t."},
      {id:"d4",icon:"🛶",name:"Al Fahidi & abra ride",type:"Heritage",desc:"Wind-tower lanes, then cross the creek by traditional boat to the spice souk.",hours:"All day",dur:2,adult:1,child:1,x:70,y:24,peak:[17,21],best:"Late afternoon into sunset",tip:"Take the abra at sunset. It costs 1 AED and the view beats most paid cruises."},
      {id:"d5",icon:"⛲",name:"Dubai Fountain show",type:"Show",desc:"Water, light and music show at the foot of Burj Khalifa.",hours:"Every 30 min from 18:00",dur:0.5,adult:0,child:0,x:54,y:56,peak:[19,22],best:"The 18:00 show is least crowded",evening:true,tip:"Watch from the Souk Al Bahar bridge for the best free view."}
    ],
    combos:[
      {id:"dc1",name:"Sky & Future",items:["d1","d2"],off:15,desc:"The tallest view and the boldest museum, both in Downtown."},
      {id:"dc2",name:"Old & New Dubai",items:["d4","d1","d3"],off:12,desc:"Creek heritage in the morning, skyline at noon, desert at night."}
    ],
    guides:[
      {id:"dg1",icon:"🧕",name:"Mariam K.",gender:"f",langs:{Arabic:"Native",English:"Fluent"},rate:180,group:60,groupMax:10,rating:4.9,trips:312,focus:"Heritage & souks",off:[0],intro:"Hi, I’m Mariam. I grew up near the creek, and I’ll show you the Dubai my grandparents knew, from the spice souk to the wind towers."},
      {id:"dg2",icon:"👨‍🦱",name:"Rahul S.",gender:"m",langs:{Hindi:"Native",Urdu:"Native",English:"Fluent"},rate:150,group:50,groupMax:12,rating:4.8,trips:208,focus:"Modern Dubai & photography",off:[5],intro:"Hello, I’m Rahul. I know every photo spot in Downtown and the Marina, and I’ll help you get the shot everyone back home asks about."},
      {id:"dg3",icon:"👩",name:"Elena P.",gender:"f",langs:{Russian:"Native",English:"Conversational"},rate:170,group:55,groupMax:8,rating:4.7,trips:144,focus:"Family tours",off:[2,3],intro:"Hi, I’m Elena. My tours are made for families, with short walks, plenty of breaks and lots of stories for the kids."}
    ],
    food:[
      {icon:"🍛",name:"Al Ustad Special Kebab",cuisine:"Persian",level:1,area:"Bur Dubai",avg:45,x:67,y:27,halal:true,veg:false,family:true},
      {icon:"🥙",name:"Arabian Tea House",cuisine:"Emirati",level:2,area:"Al Fahidi",avg:80,x:73,y:22,halal:true,veg:true,family:true},
      {icon:"🍣",name:"Zuma",cuisine:"Japanese",level:4,area:"DIFC",avg:450,x:61,y:41,halal:false,veg:true,family:false},
      {icon:"🥘",name:"Ravi Restaurant",cuisine:"Pakistani",level:1,area:"Satwa",avg:35,x:60,y:34,halal:true,veg:true,family:true}
    ]},
  paris:{ name:"Paris", cur:"EUR", budget:150, audio:9, blurb:"Museums, river walks and café terraces on every corner.",
    facts:{Best:"Apr – Jun", Airport:"CDG / ORY", Transit:"Métro + RER"},
    water:"M0,50 C15,42 25,38 35,40 C45,42 50,38 58,40 C70,43 80,50 100,46 L100,50 C80,54 70,47 58,44 C50,42 45,46 35,44 C25,42 15,46 0,54 Z",
    places:[
      {id:"p1",icon:"🗼",name:"Eiffel Tower – summit",type:"Landmark",desc:"Lift to the top floor for views across the whole city.",hours:"9:30 – 23:45",dur:2,adult:35,child:9,x:22,y:46,peak:[11,18],best:"Right at opening or after 21:00",tip:"Book online. The queue without a ticket can take over an hour in summer."},
      {id:"p2",icon:"🖼️",name:"Louvre Museum",type:"Museum",desc:"From the Mona Lisa to Egyptian antiquities. Book a time slot ahead.",hours:"9:00 – 18:00 (closed Tue)",dur:3,adult:22,child:0,x:55,y:36,peak:[10,15],best:"Wednesday and Friday evenings",tip:"Use the Carrousel entrance under the shopping mall to skip the pyramid queue."},
      {id:"p3",icon:"⛵",name:"Seine river cruise",type:"Tour",desc:"One-hour boat trip past Notre-Dame, the Louvre and the Eiffel Tower.",hours:"10:00 – 22:30",dur:1,adult:17,child:8,x:34,y:42,peak:[18,21],best:"Just after dark when the tower sparkles",tip:"The Eiffel Tower sparkles for 5 minutes every hour after dark. Time your cruise for it."},
      {id:"p4",icon:"⛪",name:"Sacré-Cœur, Montmartre",type:"Heritage",desc:"Hilltop basilica and artists’ square. Entry to the church is free.",hours:"6:30 – 22:30",dur:1.5,adult:0,child:0,x:58,y:10,peak:[14,19],best:"Early morning for empty steps",tip:"Walk up via Rue Foyatier’s back streets and skip the funicular line."}
    ],
    combos:[
      {id:"pc1",name:"Paris essentials",items:["p1","p2","p3"],off:10,desc:"Tower, museum and river in one ticket bundle."}
    ],
    guides:[
      {id:"pg1",icon:"👨",name:"Julien M.",gender:"m",langs:{French:"Native",English:"Fluent"},rate:60,group:25,groupMax:15,rating:4.9,trips:420,focus:"Art & museums",off:[1],intro:"Bonjour, I’m Julien. I studied art history at the Sorbonne, and I’ll take you to the paintings that matter without the crowds."},
      {id:"pg2",icon:"👩‍🦰",name:"Sofia R.",gender:"f",langs:{Spanish:"Native",French:"Fluent",English:"Conversational"},rate:55,group:22,groupMax:10,rating:4.8,trips:190,focus:"Food walks",off:[0,6],intro:"Hola, I’m Sofia. Come hungry. We’ll taste cheese, bread and pastries in the shops Parisians actually use."}
    ],
    food:[
      {icon:"🥐",name:"Du Pain et des Idées",cuisine:"Bakery",level:1,area:"10th",avg:8,x:68,y:22,halal:false,veg:true,family:true},
      {icon:"🍷",name:"Le Bouillon Chartier",cuisine:"French",level:1,area:"9th",avg:22,x:56,y:24,halal:false,veg:false,family:true},
      {icon:"🦆",name:"Le Comptoir du Relais",cuisine:"Bistro",level:3,area:"6th",avg:55,x:48,y:52,halal:false,veg:false,family:false},
      {icon:"🥗",name:"Le Grenier de Notre-Dame",cuisine:"Vegetarian",level:2,area:"5th",avg:25,x:60,y:48,halal:false,veg:true,family:true}
    ]},
  istanbul:{ name:"Istanbul", cur:"USD", budget:150, audio:8, blurb:"Two continents, Byzantine domes and bazaars that never sleep.",
    facts:{Best:"Apr – May, Sep – Oct", Airport:"IST / SAW", Transit:"Tram + Ferry"},
    water:"M64,0 C66,14 62,26 66,36 C70,44 62,52 60,60 L0,62 L0,70 L100,70 L100,0 Z M0,40 C20,36 40,38 58,44 L60,46 C40,42 20,42 0,44 Z",
    places:[
      {id:"i1",icon:"🕌",name:"Hagia Sophia",type:"Heritage",desc:"Sixth-century landmark; visitor gallery entry for tourists.",hours:"9:00 – 19:30",dur:1,adult:28,child:0,x:50,y:54,peak:[10,15],best:"First hour after opening",tip:"Dress modestly and carry a scarf. It’s an active mosque outside visitor areas."},
      {id:"i2",icon:"🏰",name:"Topkapı Palace",type:"Museum",desc:"Ottoman palace courtyards, treasury and harem rooms.",hours:"9:00 – 18:00 (closed Tue)",dur:3,adult:55,child:0,x:56,y:50,peak:[11,15],best:"Go straight to the treasury first",tip:"The harem ticket is worth it. Most visitors skip it, so it’s calm inside."},
      {id:"i3",icon:"⛴️",name:"Bosphorus ferry",type:"Tour",desc:"Public ferry between Europe and Asia — the cheapest cruise in town.",hours:"7:00 – 23:00",dur:1.5,adult:2,child:1,x:62,y:40,peak:[8,10],best:"Late afternoon for golden light",tip:"Buy simit from the deck vendor and feed the gulls off the back. Locals do."},
      {id:"i4",icon:"🛍️",name:"Grand Bazaar",type:"Market",desc:"Over 4,000 shops under painted vaults. Free to wander.",hours:"9:00 – 19:00 (closed Sun)",dur:2,adult:0,child:0,x:42,y:52,peak:[12,17],best:"Morning, before tour groups",tip:"Start your bargaining at about half the first price and smile a lot."}
    ],
    combos:[
      {id:"ic1",name:"Sultanahmet pass",items:["i1","i2"],off:15,desc:"The two big landmarks, five minutes’ walk apart."}
    ],
    guides:[
      {id:"ig1",icon:"🧔",name:"Emre Y.",gender:"m",langs:{Turkish:"Native",English:"Fluent",German:"Conversational"},rate:40,group:15,groupMax:14,rating:4.9,trips:510,focus:"Ottoman history",off:[0],intro:"Merhaba, I’m Emre. Every stone in Sultanahmet has a story, and I’ve spent twenty years collecting them for you."},
      {id:"ig2",icon:"👩",name:"Aylin D.",gender:"f",langs:{Turkish:"Native",Arabic:"Fluent",English:"Fluent"},rate:35,group:12,groupMax:10,rating:4.8,trips:233,focus:"Food & markets",off:[3],intro:"Hi, I’m Aylin. We’ll eat our way through the spice market and the ferry docks, and you’ll learn to order like a local."}
    ],
    food:[
      {icon:"🥙",name:"Dürümzade",cuisine:"Turkish street food",level:1,area:"Beyoğlu",avg:6,x:48,y:30,halal:true,veg:false,family:true},
      {icon:"🐟",name:"Balıkçı Sabahattin",cuisine:"Seafood",level:3,area:"Sultanahmet",avg:40,x:52,y:58,halal:true,veg:true,family:true},
      {icon:"🍮",name:"Karaköy Güllüoğlu",cuisine:"Baklava",level:1,area:"Karaköy",avg:7,x:55,y:36,halal:true,veg:true,family:true}
    ]}
};
const siteSearch = (domain, q) => `https://www.google.com/search?q=${encodeURIComponent(q)}+site%3A${domain}`;
const GLOBAL_SITES = [
  {n:"GetYourGuide", m:1.03, fee:0, perks:"Free cancellation up to 24 h", url:q=>`https://www.getyourguide.com/s/?q=${encodeURIComponent(q)}`},
  {n:"Viator",       m:1.05, fee:0, perks:"Free cancellation · pay later", url:q=>`https://www.viator.com/searchResults/all?text=${encodeURIComponent(q)}`},
  {n:"Klook",        m:0.93, fee:6, perks:"Instant e-ticket", url:q=>siteSearch("klook.com",q)},
  {n:"Tiqets",       m:0.96, fee:3, perks:"Mobile ticket · skip the line", url:q=>siteSearch("tiqets.com",q)}
];
const LOCAL_SITES = {
  "United Arab Emirates":[{n:"Platinumlist", d:"platinumlist.net", m:0.98, fee:0, perks:"UAE ticketing site · e-tickets"},{n:"Headout", d:"headout.com", m:0.97, fee:0, perks:"Popular in Dubai · instant tickets"}],
  "France":[{n:"Paris je t’aime", d:"parisjetaime.com", m:1, fee:0, perks:"Official Paris tourist office shop"},{n:"Fnac Spectacles", d:"fnacspectacles.com", m:1.02, fee:2, perks:"French ticketing site"}],
  "Turkey":[{n:"Türkiye Müzeleri", d:"muze.gov.tr", m:0.97, fee:0, perks:"Official state museum e-tickets"},{n:"Biletix", d:"biletix.com", m:1, fee:2, perks:"Turkish ticketing site"}]
};
const OFFICIAL = {d1:"https://www.atthetop.ae", d2:"https://museumofthefuture.ae", p1:"https://www.toureiffel.paris", p2:"https://www.louvre.fr", p3:"https://www.bateaux-mouches.fr"};

const TRANSIT = {
  dubai:{card:"Nol card — buy it at any Metro station. It works on the Metro, tram, buses and water buses.", taxi:"Careem, Uber or the RTA taxi app", from:"Downtown Dubai"},
  paris:{card:"Navigo Easy card — buy it at any Métro station and load single tickets or a day pass.", taxi:"G7, Uber or Bolt", from:"Châtelet"},
  istanbul:{card:"Istanbulkart — buy it at kiosks next to tram and ferry stops. It works on trams, metro, ferries and buses.", taxi:"BiTaksi or Uber", from:"Taksim Square"}
};
const GO = {
  d1:{lat:25.1972,lng:55.2744,metro:"Red Line to Burj Khalifa/Dubai Mall, then about 10 min through the covered walkway into Dubai Mall. The At the Top entrance is on the lower ground floor.",bus:"Routes 27 or 29 to Dubai Mall bus station.",taxi:"Ask for Dubai Mall, Fountain Views entrance. About 10 min from Business Bay.",walk:"Inside Dubai Mall, follow the “At the Top” signs."},
  d2:{lat:25.2192,lng:55.2817,metro:"Red Line to Emirates Towers. A footbridge leads straight to the museum.",bus:"Routes F27 or 28 to Emirates Towers.",taxi:"Drop-off at the main entrance on Sheikh Zayed Road.",walk:"10 min from Emirates Towers through the footbridge."},
  d3:{lat:24.99,lng:55.73,metro:"Not reachable by public transport.",bus:"—",taxi:"Hotel pick-up is included with most safaris. The drive to the dunes takes 45–60 min.",walk:"—",note:"Confirm your pick-up time the day before."},
  d4:{lat:25.2637,lng:55.2995,metro:"Green Line to Al Ghubaiba, then a 10 min walk along the creek.",bus:"Al Ghubaiba bus station is a 5 min walk away.",taxi:"Ask for Al Fahidi Historical Neighbourhood.",walk:"For the abra, go to Bur Dubai abra station and cross to Deira Old Souk. Pay 1 AED in cash."},
  d5:{lat:25.1956,lng:55.2754,metro:"Red Line to Burj Khalifa/Dubai Mall, then walk through the mall to the waterfront.",bus:"Routes 27 or 29 to Dubai Mall bus station.",taxi:"Ask for Souk Al Bahar for the best free viewing spot.",walk:"The promenade by the lake, next to Dubai Mall."},
  p1:{lat:48.8584,lng:2.2945,metro:"Line 6 to Bir-Hakeim, or RER C to Champ de Mars–Tour Eiffel.",bus:"Routes 42 or 82 to Tour Eiffel.",taxi:"Drop-off on Quai Branly. About 20 min from Châtelet.",walk:"5–10 min from Bir-Hakeim station along the river."},
  p2:{lat:48.8606,lng:2.3376,metro:"Lines 1 or 7 to Palais Royal–Musée du Louvre.",bus:"Routes 21, 27 or 69.",taxi:"Ask for the Carrousel du Louvre entrance on Rue de Rivoli.",walk:"Through the Tuileries Garden from Place de la Concorde, about 15 min."},
  p3:{lat:48.8638,lng:2.3046,metro:"Line 9 to Alma–Marceau, or RER C to Pont de l’Alma.",bus:"Routes 42, 63, 72, 80 or 92.",taxi:"Ask for Bateaux-Mouches, Pont de l’Alma.",walk:"15 min along the river from the Eiffel Tower."},
  p4:{lat:48.8867,lng:2.3431,metro:"Line 2 to Anvers, or Line 12 to Abbesses.",bus:"The Montmartrobus stops near the top of the hill.",taxi:"Drop-off on Rue du Chevalier de la Barre, close to the entrance.",walk:"From Anvers, walk up the steps or take the funicular. A Métro ticket works on it."},
  i1:{lat:41.0086,lng:28.9802,metro:"T1 tram to Sultanahmet. From Taksim, take the F1 funicular to Kabataş, then the T1.",bus:"Most visitors use the tram here.",taxi:"Ask for Sultanahmet Square.",walk:"2 min from Sultanahmet tram stop."},
  i2:{lat:41.0115,lng:28.9834,metro:"T1 tram to Gülhane or Sultanahmet.",bus:"Most visitors use the tram here.",taxi:"Drop-off at the Imperial Gate, behind Hagia Sophia.",walk:"5–10 min from Gülhane tram stop."},
  i3:{lat:41.0175,lng:28.9741,metro:"T1 tram to Eminönü. Ferries leave from the piers right by the stop.",bus:"Many routes stop at Eminönü.",taxi:"Ask for Eminönü ferry pier.",walk:"15 min downhill from the Grand Bazaar.",note:"Tap your Istanbulkart at the pier gate."},
  i4:{lat:41.0107,lng:28.9681,metro:"T1 tram to Beyazıt–Kapalıçarşı or Çemberlitaş.",bus:"Most visitors use the tram here.",taxi:"Ask for Nuruosmaniye Gate.",walk:"10 min from Sultanahmet along Divanyolu Street."}
};
const gDir = (g,mode) => `https://www.google.com/maps/dir/?api=1&destination=${g.lat},${g.lng}&travelmode=${mode}`;
const gFind = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const aDir = g => `https://maps.apple.com/?daddr=${g.lat},${g.lng}`;
const wDir = g => `https://waze.com/ul?ll=${g.lat},${g.lng}&navigate=yes`;
const ext = (href,label,cls="alt") => `<a class="btn ${cls}" href="${href}" target="_blank" rel="noopener">${label}</a>`;

DATA.dubai.places.push({id:"d6",icon:"🎨",name:"Alserkal Avenue",type:"Art district",gem:true,desc:"Warehouses turned into galleries, cafés and concept stores in Al Quoz.",hours:"Most galleries 10:00 – 19:00",dur:1.5,adult:0,child:0,x:38,y:52,peak:[17,20],best:"Weekday late afternoon",tip:"Check the events board at the entrance for free talks and film nights."});
DATA.paris.places.push({id:"p5",icon:"🌉",name:"Canal Saint-Martin",type:"Neighbourhood",gem:true,desc:"Iron footbridges, locks and canal-side cafés in the 10th.",hours:"All day",dur:1.5,adult:0,child:0,x:74,y:26,peak:[17,21],best:"Sunday, when the quays are car-free",tip:"Pick up a picnic from the nearby bakeries and sit on the canal edge like the locals."});
DATA.istanbul.places.push({id:"i5",icon:"🏘️",name:"Balat",type:"Neighbourhood",gem:true,desc:"Colourful old houses, antique shops and cafés on steep streets by the Golden Horn.",hours:"All day",dur:2,adult:0,child:0,x:26,y:48,peak:[11,17],best:"Weekday mornings",tip:"Climb up to the red-brick Fener Greek school for the best view over the rooftops."});
Object.assign(GO,{
  d6:{lat:25.1418,lng:55.2258,metro:"No station close by — take a 10–15 min taxi from Downtown.",bus:"",taxi:"Ask for Alserkal Avenue, Al Quoz Industrial 1.",walk:""},
  p5:{lat:48.8710,lng:2.3650,metro:"Line 5 to Jacques Bonsergent, or any line to République.",bus:"Routes 56 or 75.",taxi:"Ask for Quai de Valmy.",walk:"10 min from République."},
  i5:{lat:41.0296,lng:28.9486,metro:"No tram stop here.",bus:"Buses from Eminönü along the Golden Horn, about 20 min.",taxi:"Ask for Balat, Vodina Caddesi.",walk:"5 min uphill from Balat ferry pier.",note:"The Golden Horn ferry stops at Balat pier."}
});
const SAVE_KEYS = ["city","cart","stamps","budgets","alerts","points","display","lang","bookings","reviews","custom","apps","hotels","plans","embassy","screen","gen","lastTab","profile","savedAt","lastBackup","snapCity","trips","swipe","quiz","beenTo","badgesSeen","sound","mapNight","a2hs","favs","pack","expenses","toured","textSize","itin","localTips","group","claimed","lbJoined","scanLang","recent","visa","chats","aiPlans","visaPass","visaDest","remTickets","remPrayer","featured","liveApi","stories","streak","mission","journal","redeemed","gold","fairLast","waved","cmpCities","pcMsg","cityPhotos","watches","secretsDone","secretsOpen","secretsAI","erasAI","twinLiked","blocked","posterMode","posterFmt","rescue","chatRoom","hiddenMsgs","accF","accReports","myHotels","hoodPrefs","hoodsAI","inbox","etqSit","advMins"];
const CENTRE = {dubai:[25.2048,55.2708], paris:[48.8566,2.3522], istanbul:[41.0082,28.9784]};
const TZ = {dubai:"Asia/Dubai", paris:"Europe/Paris", istanbul:"Europe/Istanbul"};
const CLOSED = {p2:[2], i2:[2], i4:[0]};
const DAYS = ["Sundays","Mondays","Tuesdays","Wednesdays","Thursdays","Fridays","Saturdays"];
const OUTDOOR = ["d3","d4","d5","d6","p1","p3","p4","p5","i3","i5"];
const CLIMATE = {dubai:[24,25,29,33,38,40,41,41,39,35,30,26], paris:[7,8,12,16,20,23,25,25,21,16,11,8], istanbul:[9,10,12,17,21,26,28,29,25,20,15,11]};
const DRESS = {d1:"No tripods or drones on the observation deck.",d2:"No food or drink inside the exhibits.",d3:"Light, loose clothes and closed shoes for the sand.",d4:"Cover shoulders and knees in the souks and heritage lanes.",d6:"Ask before photographing artworks.",p2:"No flash photography. Large bags go through security.",p4:"Hats off inside. No photos during services.",i1:"Women cover hair, shoulders and knees; men no shorts. Scarves are available at the entrance.",i2:"Wear comfortable shoes — lots of cobbles and steps.",i4:"Keep bags in front of you in the crowds."};
const PHOTO = {d1:"From the Dubai Fountain boardwalk at dusk.",d2:"From the Emirates Towers footbridge.",d3:"On a dune top at sunset.",d4:"From the abra, mid-creek, facing the wind towers.",d5:"Souk Al Bahar bridge.",d6:"The painted warehouse doors on the main alley.",p1:"Trocadéro terrace at sunrise.",p2:"Cour Carrée, almost empty at 8 am.",p3:"Pont Alexandre III as you pass under it.",p4:"Looking up the steps of Rue Foyatier.",p5:"The footbridge by Hôtel du Nord.",i1:"Sultanahmet Park fountain, between the two domes.",i2:"The terrace over the Bosphorus in the fourth courtyard.",i3:"The back deck as you leave Eminönü.",i4:"The Nuruosmaniye Gate.",i5:"The colourful houses on Kiremit Street."};
const REV_POOL = [["Aisha","Worth every minute. Go early!",5],["Tom","Busy but well organised.",4],["Lucía","The local tip in this app saved us an hour.",5],["Kenji","Great views, a bit pricey.",4],["Omar","Perfect with kids.",5],["Nina","Lovely, but bring water.",4]];
const I18N = {
  en:{places:"Places",plan:"Plan my day",deals:"Deals",map:"Map",go:"Getting there",food:"Restaurants",guides:"Tour guides",tickets:"Tickets",snaps:"Snapbook",swipe:"Swipe to plan",quiz:"City quiz",saved:"Saved",pack:"Packing list",money:"Expenses",overview:"Overview",halal:"Halal & prayer",local:"Local tips",itin:"Trip planner",group:"Friends",scan:"Translate",passport:"Passport",kit:"Travel kit",biz:"For partners",eyebrow:"Private city concierge",h1a:"Travel like you",h1b:"know someone",h1c:"there.",hsub:"Curated places, insider timing and an AI concierge that plans your days — beautifully. Search any country or city to begin.",dests:"Destinations",destsSub:"Hand-picked guides with honest tips.",whereNext:"Where to next?",where:"Where to",next:"next?",homeSub:"Search any country or city. You’ll get the top places with prices, tickets, transport, food, guides and travel tips in one place.",searchPh:"Try Japan, Morocco or Rome",search:"Search",ready:"Ready to explore",readySub:"Open a guide straight away.",popular:"Popular destinations",popularSub:"Tap one to build a guide in seconds.",cont:"Continue exploring",chooseDest:"🌍 Choose a destination",askai:"✨ Ask AI",q_plan:"Plan my day",q_tickets:"Tickets",q_map:"Map",q_go:"Getting there",q_food:"Food",q_scan:"Translate",q_kit:"Money",q_group:"Friends",topThings:"Top things to do",yourDay:"Your day, planned for you",whereEat:"Where to eat",dayTrips:"🧳 Day trips",lastMin:"🔥 Last-minute deals",guidesT:"Local guides",seeAll:"See all →",view:"View",planDay:"Plan my day",flights:"✈️ Flights and stays",bestTime:"☀️ Best time to visit",costs:"💰 Typical costs",safety:"🛡️ Safety and local tips",around:"🚇 Getting around",fromW:"From",freeW:"Free",viewDetails:"View details",localTime:"local time",freeThings:"free things",topRated:"top rated",login:"Log in",signup:"Create account",welcome:"Welcome back 👋",startJ:"Start your journey ✈️",email:"Email",password:"Password",fullname:"Full name",keep:"Keep me logged in",forgot:"Forgot password?",headline:"Travel like you know someone there.",s_explore:"Explore",s_plan:"Plan",s_trip:"My trip",s_kit:"Travel kit",s_partners:"Partners",cart:"Tickets",local:"Local currency",langBtn:"العربية"},
  ar:{places:"الأماكن",plan:"خطط يومي",deals:"العروض",map:"الخريطة",go:"كيف تصل",food:"المطاعم",guides:"المرشدون",tickets:"تذاكري",snaps:"ألبوم الصور",swipe:"اسحب وخطط",quiz:"اختبار المدينة",saved:"المحفوظات",pack:"قائمة التجهيز",money:"المصاريف",overview:"نظرة عامة",halal:"حلال وصلاة",local:"نصائح محلية",itin:"مخطط الرحلة",group:"الأصدقاء",scan:"ترجمة",passport:"جواز السفر",kit:"حقيبة السفر",biz:"للشركاء",eyebrow:"مرشدك الخاص في المدينة",h1a:"سافر كأنك",h1b:"تعرف أحداً",h1c:"هناك.",hsub:"أماكن مختارة بعناية، وتوقيت من أهل البلد، ومساعد ذكي يخطط أيامك بأناقة. ابحث عن أي دولة أو مدينة للبدء.",dests:"الوجهات",destsSub:"أدلة مختارة بعناية مع نصائح صادقة.",whereNext:"إلى أين بعد ذلك؟",where:"إلى أين",next:"وجهتك التالية؟",homeSub:"ابحث عن أي دولة أو مدينة، وستجد أفضل الأماكن مع الأسعار والتذاكر والمواصلات والطعام والمرشدين ونصائح السفر في مكان واحد.",searchPh:"جرّب اليابان أو المغرب أو روما",search:"بحث",ready:"جاهزة للاستكشاف",readySub:"افتح دليلاً على الفور.",popular:"وجهات شائعة",popularSub:"اضغط على أي وجهة لإنشاء دليل خلال ثوانٍ.",cont:"تابع الاستكشاف",chooseDest:"🌍 اختر وجهة",askai:"✨ اسأل المساعد الذكي",q_plan:"خطط يومي",q_tickets:"التذاكر",q_map:"الخريطة",q_go:"كيف تصل",q_food:"الطعام",q_scan:"ترجمة",q_kit:"المال",q_group:"الأصدقاء",topThings:"أبرز الأنشطة",yourDay:"يومك مخطط لك",whereEat:"أين تأكل",dayTrips:"🧳 رحلات يومية",lastMin:"🔥 عروض اللحظة الأخيرة",guidesT:"مرشدون محليون",seeAll:"عرض الكل ←",view:"عرض",planDay:"خطط يومي",flights:"✈️ الطيران والإقامة",bestTime:"☀️ أفضل وقت للزيارة",costs:"💰 التكاليف المعتادة",safety:"🛡️ الأمان ونصائح محلية",around:"🚇 التنقل",fromW:"من",freeW:"مجاناً",viewDetails:"عرض التفاصيل",localTime:"بالتوقيت المحلي",freeThings:"أماكن مجانية",topRated:"الأعلى تقييماً",login:"تسجيل الدخول",signup:"إنشاء حساب",welcome:"مرحباً بعودتك 👋",startJ:"ابدأ رحلتك ✈️",email:"البريد الإلكتروني",password:"كلمة المرور",fullname:"الاسم الكامل",keep:"تذكرني",forgot:"نسيت كلمة المرور؟",headline:"سافر كأنك تعرف أحداً هناك.",s_explore:"استكشف",s_plan:"خطط",s_trip:"رحلتي",s_kit:"حقيبة السفر",s_partners:"الشركاء",cart:"التذاكر",local:"العملة المحلية",langBtn:"English"}
};
const KIT = {
  dubai:{emergency:[["Police","999"],["Ambulance","998"],["Fire","997"]],
    airport:[["🚇","Metro (Terminals 1 & 3)","Red Line to Downtown in about 30 min. Roughly AED 5–8 with a Nol card."],["🚕","Taxi","About 20–30 min to Downtown. Roughly AED 60–90."],["ℹ️","Terminal 2","No metro station — take a taxi or bus."]],
    phrases:{lang:"ar-AE",list:[["Hello","مرحبا","Marhaba"],["Thank you","شكراً","Shukran"],["Please","من فضلك","Min fadlak"],["How much?","بكم؟","Bikam?"],["Where is the metro?","وين المترو؟","Wein al-metro?"],["Excuse me","لو سمحت","Law samaht"],["Yes / No","نعم / لا","Na’am / La"],["Goodbye","مع السلامة","Ma’a as-salama"]]},
    tipping:[["Restaurants","10–15% if service isn’t already on the bill."],["Taxis","Round up to the next 5 AED."],["Tour guides","About 10% for a good tour."],["Hotels","AED 5–10 for porters."]],
    events:[{i:"🌍",n:"Global Village",when:"October – May",months:[9,10,11,0,1,2,3,4],d:"Pavilions, food and shows from around the world."},{i:"🏃",n:"Dubai Fitness Challenge",when:"November",months:[10],d:"Free group runs and rides, including on Sheikh Zayed Road."},{i:"🛍️",n:"Dubai Shopping Festival",when:"Mid-December – January",months:[11,0],d:"Big sales, raffles and fireworks."},{i:"🎆",n:"New Year’s Eve fireworks",when:"31 December",months:[11],d:"The Burj Khalifa show. Arrive by mid-afternoon."}],
    sim:"Some UAE carriers offer tourist SIMs at airport arrivals. An eSIM connects you the moment you land."},
  paris:{emergency:[["All emergencies","112"],["Ambulance (SAMU)","15"],["Police","17"],["Fire","18"]],
    airport:[["🚆","RER B from CDG","To Gare du Nord and Châtelet in about 35–45 min. Roughly €13."],["🚇","Métro Line 14 from Orly","To Châtelet in about 25 min."],["🚕","Taxi from CDG","Fixed fare: roughly €56 to the Right Bank, €65 to the Left Bank."]],
    phrases:{lang:"fr-FR",list:[["Hello","Bonjour","bon-ZHOOR"],["Thank you","Merci","mehr-SEE"],["Please","S’il vous plaît","seel voo PLEH"],["How much?","C’est combien ?","say kom-BYAN"],["Where is the metro?","Où est le métro ?","oo ay luh may-TROH"],["Excuse me","Excusez-moi","ex-kew-ZAY mwah"],["Yes / No","Oui / Non","wee / noh"],["Goodbye","Au revoir","oh ruh-VWAR"]]},
    tipping:[["Restaurants","Service is included. Leave small change, or up to 5–10% for great service."],["Cafés","Round up or leave €1."],["Taxis","Round up to the nearest euro."],["Tour guides","€5–10 per person for a good tour."]],
    events:[{i:"🎄",n:"Christmas markets",when:"Late November – December",months:[10,11],d:"Wooden chalets, mulled wine and crêpes."},{i:"✨",n:"Champs-Élysées lights",when:"Late November – early January",months:[10,11,0],d:"The whole avenue lit up for the holidays."},{i:"🎶",n:"Fête de la Musique",when:"21 June",months:[5],d:"Free concerts on street corners all over the city."},{i:"🎆",n:"Bastille Day",when:"14 July",months:[6],d:"Military parade and Eiffel Tower fireworks."}],
    sim:"French SIMs are sold in phone shops and some tobacco shops. An eSIM connects you the moment you land."},
  istanbul:{emergency:[["All emergencies","112"]],
    airport:[["🚇","Metro from IST","M11 to Gayrettepe, then M2 to Taksim. About 60–75 min."],["🚌","Havaist bus","To Taksim or Sultanahmet in about 60–90 min."],["🚕","Taxi","About 45–60 min to the centre, depending on traffic."],["🛫","From Sabiha Gökçen (SAW)","M4 metro to Kadıköy, then the ferry across to Eminönü."]],
    phrases:{lang:"tr-TR",list:[["Hello","Merhaba","mehr-ha-BA"],["Thank you","Teşekkür ederim","teh-shek-KEWR eh-deh-rim"],["Please","Lütfen","LEWT-fen"],["How much?","Ne kadar?","neh ka-DAR"],["Where is the metro?","Metro nerede?","MET-ro neh-reh-deh"],["Excuse me","Affedersiniz","af-feh-DER-see-niz"],["Yes / No","Evet / Hayır","eh-VET / HA-yuhr"],["Goodbye","Hoşça kalın","HOSH-cha ka-luhn"]]},
    tipping:[["Restaurants","Around 10% in cash, even if you pay by card."],["Taxis","Round up the fare."],["Tour guides","About 10% for a good tour."],["Hammams","10–15% for the attendant."]],
    events:[{i:"🌷",n:"Istanbul Tulip Festival",when:"April",months:[3],d:"Millions of tulips in Emirgan Park and Gülhane."},{i:"🎻",n:"Istanbul Music Festival",when:"June",months:[5],d:"Classical concerts in historic venues."},{i:"🎷",n:"Istanbul Jazz Festival",when:"July",months:[6],d:"Open-air and club concerts across the city."}],
    sim:"Tourist SIMs are sold at the airport and in phone shops. An eSIM connects you the moment you land."}
};

const COUNTRIES = {
  "United Arab Emirates":{iso:"AE",cities:["dubai"],capital:"Abu Dhabi",language:"Arabic (English widely spoken)",currency:"UAE dirham (AED)",plug:"Type G · 230 V",drive:"Right",visa:"Many passports get visa-free entry or a visa on arrival. Check the official UAE government portal for yours.",best:"November – March",blurb:"Desert, skyscrapers and Gulf beaches."},
  "France":{iso:"FR",cities:["paris"],capital:"Paris",language:"French",currency:"Euro (EUR)",plug:"Type C / E · 230 V",drive:"Right",visa:"Schengen rules apply. Check whether your passport needs a Schengen visa.",best:"April – June, September",blurb:"Art, food and café terraces."},
  "Turkey":{iso:"TR",cities:["istanbul"],capital:"Ankara",language:"Turkish",currency:"Turkish lira (TRY). Prices in this guide are shown in USD.",plug:"Type C / F · 230 V",drive:"Right",visa:"Many passports enter visa-free or with an e-Visa bought online. Check the official e-Visa site.",best:"April – May, September – October",blurb:"Where Europe meets Asia."}
};
const COUNTRY_LIST = "AF Afghanistan|AL Albania|DZ Algeria|AD Andorra|AO Angola|AG Antigua and Barbuda|AR Argentina|AM Armenia|AU Australia|AT Austria|AZ Azerbaijan|BS Bahamas|BH Bahrain|BD Bangladesh|BB Barbados|BY Belarus|BE Belgium|BZ Belize|BJ Benin|BT Bhutan|BO Bolivia|BA Bosnia and Herzegovina|BW Botswana|BR Brazil|BN Brunei|BG Bulgaria|BF Burkina Faso|BI Burundi|CV Cabo Verde|KH Cambodia|CM Cameroon|CA Canada|CF Central African Republic|TD Chad|CL Chile|CN China|CO Colombia|KM Comoros|CG Congo|CD Congo (DRC)|CR Costa Rica|CI Côte d’Ivoire|HR Croatia|CU Cuba|CY Cyprus|CZ Czechia|DK Denmark|DJ Djibouti|DM Dominica|DO Dominican Republic|EC Ecuador|EG Egypt|SV El Salvador|GQ Equatorial Guinea|ER Eritrea|EE Estonia|SZ Eswatini|ET Ethiopia|FJ Fiji|FI Finland|FR France|GA Gabon|GM Gambia|GE Georgia|DE Germany|GH Ghana|GR Greece|GD Grenada|GT Guatemala|GN Guinea|GW Guinea-Bissau|GY Guyana|HT Haiti|HN Honduras|HK Hong Kong|HU Hungary|IS Iceland|IN India|ID Indonesia|IR Iran|IQ Iraq|IE Ireland|IL Israel|IT Italy|JM Jamaica|JP Japan|JO Jordan|KZ Kazakhstan|KE Kenya|KI Kiribati|KW Kuwait|KG Kyrgyzstan|LA Laos|LV Latvia|LB Lebanon|LS Lesotho|LR Liberia|LY Libya|LI Liechtenstein|LT Lithuania|LU Luxembourg|MO Macau|MG Madagascar|MW Malawi|MY Malaysia|MV Maldives|ML Mali|MT Malta|MH Marshall Islands|MR Mauritania|MU Mauritius|MX Mexico|FM Micronesia|MD Moldova|MC Monaco|MN Mongolia|ME Montenegro|MA Morocco|MZ Mozambique|MM Myanmar|NA Namibia|NR Nauru|NP Nepal|NL Netherlands|NZ New Zealand|NI Nicaragua|NE Niger|NG Nigeria|KP North Korea|MK North Macedonia|NO Norway|OM Oman|PK Pakistan|PW Palau|PS Palestine|PA Panama|PG Papua New Guinea|PY Paraguay|PE Peru|PH Philippines|PL Poland|PT Portugal|PR Puerto Rico|QA Qatar|RO Romania|RU Russia|RW Rwanda|KN Saint Kitts and Nevis|LC Saint Lucia|VC Saint Vincent and the Grenadines|WS Samoa|SM San Marino|ST São Tomé and Príncipe|SA Saudi Arabia|SN Senegal|RS Serbia|SC Seychelles|SL Sierra Leone|SG Singapore|SK Slovakia|SI Slovenia|SB Solomon Islands|SO Somalia|ZA South Africa|KR South Korea|SS South Sudan|ES Spain|LK Sri Lanka|SD Sudan|SR Suriname|SE Sweden|CH Switzerland|SY Syria|TW Taiwan|TJ Tajikistan|TZ Tanzania|TH Thailand|TL Timor-Leste|TG Togo|TO Tonga|TT Trinidad and Tobago|TN Tunisia|TR Turkey|TM Turkmenistan|TV Tuvalu|UG Uganda|UA Ukraine|AE United Arab Emirates|GB United Kingdom|US United States|UY Uruguay|UZ Uzbekistan|VU Vanuatu|VA Vatican City|VE Venezuela|VN Vietnam|YE Yemen|ZM Zambia|ZW Zimbabwe".split("|").map(x=>({iso:x.slice(0,2), name:x.slice(3)}));
const POPULAR = ["Japan","Italy","Egypt","Saudi Arabia","Thailand","Morocco","Spain","United Kingdom","United States","India","Indonesia","Greece","Georgia","Maldives"];
const flagOf = iso => iso && /^[A-Za-z]{2}$/.test(iso) ? String.fromCodePoint(...iso.toUpperCase().split("").map(ch=>127397+ch.charCodeAt(0))) : "🌍";
const isoOf = name => (COUNTRIES[name]&&COUNTRIES[name].iso) || (COUNTRY_LIST.find(x=>x.name.toLowerCase()===String(name).toLowerCase())||{}).iso || "";
const countryOf = k => { const e = Object.entries(COUNTRIES).find(([,co])=>co.cities.includes(k)); return e ? {name:e[0], ...e[1], flag:flagOf(e[1].iso)} : null; };
const SECTIONS = [
  {k:"explore", icon:"🧭", tabs:["overview","places","map","food","local","guides"]},
  {k:"plan", icon:"🗓️", tabs:["plan","itin","rescue","swipe","deals"]},
  {k:"trip", icon:"🎫", tabs:["tickets","inbox","group","saved","passport","snaps","journal"]},
  {k:"kit", icon:"🧳", tabs:["kit","scan","halal","pack","money","quiz"]}
];
const SECTIONS_ALL = Object.fromEntries([...SECTIONS, {k:"partners", icon:"🤝", tabs:["biz"]}].map(x=>[x.k,x]));
const sectionOf = tab => { const f = Object.values(SECTIONS_ALL).find(x=>x.tabs.includes(tab)); return f ? f.k : null; };

const pad = n => String(n).padStart(2,"0");
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today = dstr(new Date());
const addDays = (ds,n) => { const d = new Date(ds+"T12:00"); d.setDate(d.getDate()+n); return dstr(d); };
