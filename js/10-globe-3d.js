/* GuideMe City · Realistic 3D globe */
/* ---------- realistic 3D globe (NASA Blue Marble textures) ---------- */
const EARTH = {map:"assets/img/earth-map.jpg", bump:"assets/img/earth-bump.jpg", clouds:"assets/img/earth-clouds.jpg"};
let G3 = null;
function latLngVec(lat, lng, r){ const phi = (lng+180)/360*Math.PI*2, th = (90-lat)/180*Math.PI; return new THREE.Vector3(-Math.cos(phi)*Math.sin(th)*r, Math.cos(th)*r, Math.sin(phi)*Math.sin(th)*r); }
function initG3(){
  if (G3 !== null) return G3; G3 = false;
  if (!window.THREE) return false;
  try {
    const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2)); renderer.outputEncoding = THREE.sRGBEncoding;
    const el = renderer.domElement; el.id = "globe3d"; el.setAttribute("role","img"); el.setAttribute("aria-label","3D Earth. Drag to spin it."); el.style.touchAction = "pan-y";
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 100); camera.position.set(0,0,4.6);
    const ld = new THREE.TextureLoader(), map = ld.load(EARTH.map), bump = ld.load(EARTH.bump), cl = ld.load(EARTH.clouds);
    map.encoding = THREE.sRGBEncoding; map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const tilt = new THREE.Group(), spin = new THREE.Group(); tilt.add(spin); scene.add(tilt);
    spin.add(new THREE.Mesh(new THREE.SphereGeometry(1, 72, 72), new THREE.MeshPhongMaterial({map, bumpMap:bump, bumpScale:.035, specular:new THREE.Color(0x1d2b3a), shininess:12})));
    const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.013, 64, 64), new THREE.MeshLambertMaterial({color:0xffffff, alphaMap:cl, transparent:true, opacity:.8, depthWrite:false})); spin.add(clouds);
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.14, 64, 64), new THREE.ShaderMaterial({
      vertexShader:"varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader:"varying vec3 vN; void main(){ float i = pow(max(0.0, 0.7 - dot(vN, vec3(0.0,0.0,1.0))), 2.4); gl_FragColor = vec4(0.30,0.60,1.0,1.0)*i; }",
      side:THREE.BackSide, blending:THREE.AdditiveBlending, transparent:true, depthWrite:false})));
    scene.add(new THREE.AmbientLight(0x9aaacc, .5)); const sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.position.set(-3, 1.6, 3.4); scene.add(sun);
    const marks = new THREE.Group(); spin.add(marks);
    const pin = new THREE.Group(), ring = new THREE.Mesh(new THREE.RingGeometry(.03,.044,48), new THREE.MeshBasicMaterial({color:0xF2A900, transparent:true, side:THREE.DoubleSide}));
    pin.add(new THREE.Mesh(new THREE.SphereGeometry(.024,16,16), new THREE.MeshBasicMaterial({color:0xF2A900}))); pin.add(ring); pin.visible = false; spin.add(pin);
    G3 = {renderer, scene, camera, tilt, spin, clouds, marks, pin, ring, yaw:-0.6, pitch:.35, drag:null, raf:0, readyKey:"", size:0};
    el.addEventListener("pointerdown", e => { G3.drag = {x:e.clientX, y:e.clientY, yaw:G3.yaw, pitch:G3.pitch}; try { el.setPointerCapture(e.pointerId); } catch(x){} GLOBE.target = null; el.style.cursor = "grabbing"; });
    el.addEventListener("pointermove", e => { if (!G3.drag) return; G3.yaw = G3.drag.yaw + (e.clientX-G3.drag.x)*.008; G3.pitch = Math.max(-1.2, Math.min(1.2, G3.drag.pitch + (e.clientY-G3.drag.y)*.006)); });
    const end = () => { G3.drag = null; el.style.cursor = "grab"; }; el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
    return G3;
  } catch(e){ G3 = false; return false; }
}
function startGlobe(){
  const ph = $("#globe"); if (!ph) return;
  const g = initG3(); if (!g){ startDotGlobe(); return; }
  ph.replaceWith(g.renderer.domElement); cancelAnimationFrame(g.raf); clearTimeout(g.idle);
  const key = Object.values(COUNTRIES).map(c=>c.iso).join();
  if (key !== g.readyKey){ g.readyKey = key; while (g.marks.children.length) g.marks.remove(g.marks.children[0]);
    Object.values(COUNTRIES).forEach(co=>{ const c = CENTROIDS[co.iso] || CENTRE[co.cities[0]]; if (!c) return; const m = new THREE.Mesh(new THREE.SphereGeometry(.017,12,12), new THREE.MeshBasicMaterial({color:0x2EE6B8})); m.position.copy(latLngVec(c[0], c[1], 1.016)); g.marks.add(m); }); }
  const still = reduceMotion(), up = new THREE.Vector3(0,0,1);
  const loop = () => {
    const el = g.renderer.domElement; if (state.screen!=="home" || !el.isConnected) return;
    { const r = el.getBoundingClientRect(); if (document.hidden || r.bottom < 0 || r.top > innerHeight){ g.idle = setTimeout(()=>{ g.raf = requestAnimationFrame(loop); }, 500); return; } }
    const size = Math.min(window.innerWidth <= 760 ? 220 : 340, (el.parentElement && el.parentElement.clientWidth) || 300);
    if (g.size !== size){ g.size = size; g.renderer.setSize(size, size, false); el.style.width = el.style.height = size+"px"; }
    if (GLOBE.target && !g.drag){ const [lng,lat] = GLOBE.target, phi = (lng+180)/360*Math.PI*2, ty = -Math.atan2(-Math.cos(phi), Math.sin(phi)), tp = lat*Math.PI/180;
      const dy = ((ty-g.yaw)%(2*Math.PI) + 3*Math.PI)%(2*Math.PI) - Math.PI; g.yaw += still ? dy : dy*.06; g.pitch += still ? (tp-g.pitch) : (tp-g.pitch)*.06; }
    else if (!g.drag && !still) g.yaw += .0016;
    g.spin.rotation.y = g.yaw; g.tilt.rotation.x = g.pitch; if (!still) g.clouds.rotation.y += .00035;
    let c = GLOBE.hl && CENTROIDS[GLOBE.hl]; if (GLOBE.hl && !c){ const co = Object.values(COUNTRIES).find(x=>x.iso===GLOBE.hl); c = co && CENTRE[co.cities[0]]; }
    if (c){ const v = latLngVec(c[0], c[1], 1.022); g.pin.visible = true; g.pin.position.copy(v); g.pin.quaternion.setFromUnitVectors(up, v.clone().normalize()); const t = (performance.now()%1600)/1600; g.ring.scale.setScalar(1+t*1.8); g.ring.material.opacity = 1-t; } else g.pin.visible = false;
    g.renderer.render(g.scene, g.camera); g.raf = requestAnimationFrame(loop);
  };
  loop();
}
