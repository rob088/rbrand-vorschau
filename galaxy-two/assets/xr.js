// Galaxy Two – immersives WebXR (VR/AR) + iOS-Look-around.
// Lokales Three.js (MIT), keine CDNs. Controller/Hände: eigene lokale Geometrie, keine Modell-Downloads.
import * as THREE from '../../assets/three.module.min.js';

const $ = s => document.querySelector(s);
const coarse = matchMedia('(pointer:coarse)').matches;
const phone = coarse || Math.min(innerWidth, innerHeight) < 700;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const VR_SCALE = 0.16;
const AR_BASE = 0.0009;
const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _ray = new THREE.Raycaster();
const _euler = new THREE.Euler();

let renderer = null, scene = null, camera = null, canvas = null;
let inputReady = false;
let world = null, galaxyRoot = null, playerRig = null, shipMesh = null, charMesh = null;
let planetMeshes = [], sunMeshes = [], starPts = null, nebulaPts = null;
let infoPanel = null, reticle = null, hitSource = null, refSpace = null;
let controllers = [], hands = [], rays = [];
let session = null, sessionKind = null; // vr | ar | look
let active = false, placed = false, flying = true;
let lastT = 0, paused = false;
let support = { vr: false, ar: false, look: false };
let shipState = { pos: new THREE.Vector3(), yaw: 0, pitch: 0, speed: 0 };
let pinch = { on: false, x: 0, y: 0, id: null };
let twoHand = { dist: 0, scale: 1 };
let look = { yaw: 0, pitch: 0, alpha: 0, beta: 0, gamma: 0, ready: false };
let selected = null;
let lodTick = 0;
let helpLang = (navigator.language || 'de').toLowerCase().startsWith('en') ? 'en' : 'de';

const geoLow = new THREE.SphereGeometry(1, 10, 8);
const geoHi = new THREE.SphereGeometry(1, 20, 14);
const geoSun = new THREE.SphereGeometry(1, 16, 12);
const geoRing = new THREE.RingGeometry(1.35, 1.85, 28);
const matBasic = c => new THREE.MeshBasicMaterial({ color: c });
const matLambert = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));

function gApi(){ return window.__GALAXY; }
function planets(){ const g = gApi(); return (g && g.planets) || []; }
function galaxies(){ const g = gApi(); return (g && g.galaxies) || window.GALAXIES || []; }
function curChar(){ const g = gApi(); return g && g.curChar ? g.curChar() : { name: 'Charakter', color: '#1e3a8a', accent: '#f5c451' }; }
function shipCfg(){ return window.GALAXY_SHIP_CUSTOM || { hull: '#e2e8f0', wings: 'delta', thruster: '#38bdf8', canopy: '#7dd3fc', accent: '#f5c451' }; }

function toast(t){ const el = $('#toast'); if(!el) return; el.textContent = t; el.style.opacity = 1; clearTimeout(toast._t); toast._t = setTimeout(() => { el.style.opacity = 0; }, 2600); }

function ensureCanvas(){
  if(canvas) return canvas;
  canvas = document.createElement('canvas');
  canvas.id = 'xrCanvas';
  canvas.setAttribute('aria-label', 'Galaxy Two VR/AR');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:none;z-index:45;touch-action:none;';
  document.body.appendChild(canvas);
  return canvas;
}

function makeRenderer(alpha){
  ensureCanvas();
  if(renderer){
    renderer.setClearColor(0x000000, alpha ? 0 : 1);
    return renderer;
  }
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !phone, powerPreference: 'high-performance' });
  renderer.setClearColor(0x02030a, alpha ? 0 : 1);
  renderer.xr.enabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const dpr = phone ? Math.min(devicePixelRatio || 1, 1.5) : Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setSize(innerWidth, innerHeight, false);
  return renderer;
}

function buildCharakter(){
  const c = curChar();
  const g = new THREE.Group();
  g.name = 'charakter';
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.52, 4, 8), matLambert(c.color || '#1e3a8a'));
  body.position.y = 0.72;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), matLambert('#f1c8a5'));
  head.position.y = 1.28;
  const accent = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 16), matLambert(c.accent || '#f5c451'));
  accent.rotation.x = Math.PI / 2; accent.position.y = 1.02;
  g.add(body, head, accent);
  return g;
}

function buildShip(){
  const cfg = shipCfg();
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.35, 4, 10), matLambert(cfg.hull, { emissive: cfg.hull, emissiveIntensity: 0.08 }));
  hull.rotation.x = Math.PI / 2;
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), matLambert(cfg.canopy, { emissive: cfg.canopy, emissiveIntensity: 0.35 }));
  canopy.position.set(0, 0.18, -0.35);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.7), matLambert(cfg.accent));
  wing.position.set(0, -0.04, 0.25);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 8), new THREE.MeshBasicMaterial({ color: cfg.thruster }));
  flame.rotation.x = -Math.PI / 2; flame.position.z = 1.15;
  g.add(hull, canopy, wing, flame);
  g.userData.flame = flame;
  return g;
}

function makeInfoPanel(){
  const c = document.createElement('canvas');
  c.width = 512; c.height = 320;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.72), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
  mesh.visible = false;
  mesh.userData.canvas = c;
  mesh.userData.tex = tex;
  return mesh;
}

function paintPanel(p){
  if(!infoPanel || !p) return;
  const c = infoPanel.userData.canvas, ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(8,12,24,0.92)';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = p.galaxy && p.galaxy.color ? p.galaxy.color : '#d8c38a';
  ctx.lineWidth = 6; ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '600 28px system-ui,sans-serif';
  ctx.fillText(p.name || 'Planet', 28, 52);
  ctx.fillStyle = '#9ecbff';
  ctx.font = '400 18px system-ui,sans-serif';
  ctx.fillText((p.galaxy && p.galaxy.name) || '', 28, 82);
  ctx.fillStyle = '#e8eefc';
  ctx.font = '400 16px system-ui,sans-serif';
  wrapText(ctx, p.desc || '', 28, 118, 456, 22);
  const sts = (p.stations || []).slice(0, 6).map(s => s.title).filter(Boolean);
  ctx.fillStyle = '#d8c38a';
  ctx.font = '400 15px system-ui,sans-serif';
  wrapText(ctx, sts.length ? ('Stationen: ' + sts.join(' · ')) : '', 28, 230, 456, 20);
  infoPanel.userData.tex.needsUpdate = true;
}

function wrapText(ctx, text, x, y, maxW, lh){
  const words = String(text).split(/\s+/);
  let line = '', yy = y;
  for(const w of words){
    const t = line ? line + ' ' + w : w;
    if(ctx.measureText(t).width > maxW){ ctx.fillText(line, x, yy); line = w; yy += lh; if(yy > y + lh * 4) break; }
    else line = t;
  }
  if(line) ctx.fillText(line, x, yy);
}

function worldPos(p, scale, origin){
  return _v.set(
    (p.pos[0] - origin[0]) * scale,
    (p.pos[1] - origin[1]) * scale,
    (p.pos[2] - origin[2]) * scale
  );
}

function nearestGalaxy(){
  const gals = galaxies();
  const g = gApi();
  const ship = g && g.ship ? g.ship.pos : [0, 0, 0];
  let best = gals[0], bd = 1e18;
  for(const gal of gals){
    const c = gal.center || [0, 0, 0];
    const d = Math.hypot(c[0] - ship[0], c[1] - ship[1], c[2] - ship[2]);
    if(d < bd){ bd = d; best = gal; }
  }
  return best || { center: [0, 420, -2250], maxOrbit: 400 };
}
function galaxyOrigin(){
  const gal = nearestGalaxy();
  return gal && gal.center ? gal.center : [0, 0, 0];
}

function buildWorld(scale){
  if(world){
    scene.remove(world);
    world.traverse(o => { if(o.geometry && o.geometry !== geoLow && o.geometry !== geoHi && o.geometry !== geoSun && o.geometry !== geoRing) o.geometry.dispose(); });
  }
  world = new THREE.Group();
  galaxyRoot = new THREE.Group();
  world.add(galaxyRoot);
  planetMeshes = []; sunMeshes = [];
  const origin = [0, 0, 0];
  const pls = planets();
  for(let i = 0; i < pls.length; i++){
    const p = pls[i];
    const mesh = new THREE.Mesh(geoLow, matLambert(p.color || '#88aaff', { emissive: p.color || '#88aaff', emissiveIntensity: 0.18 }));
    mesh.userData.planet = p;
    mesh.userData.hi = false;
    galaxyRoot.add(mesh);
    planetMeshes.push(mesh);
    if(p.ring){
      const ring = new THREE.Mesh(geoRing, new THREE.MeshBasicMaterial({ color: p.color2 || p.color || '#fff', side: THREE.DoubleSide, transparent: true, opacity: 0.55 }));
      ring.rotation.x = Math.PI / 2.4;
      mesh.add(ring);
      mesh.userData.ring = ring;
    }
  }
  for(const gal of galaxies()){
    const sun = new THREE.Mesh(geoSun, new THREE.MeshBasicMaterial({ color: gal.color || '#ffe9b0' }));
    sun.userData.galaxy = gal;
    galaxyRoot.add(sun);
    sunMeshes.push(sun);
  }
  const starN = phone ? 280 : 520;
  const spos = new Float32Array(starN * 3);
  let s = 4242;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for(let i = 0; i < starN; i++){
    spos[i * 3] = (rnd() - 0.5) * 80;
    spos[i * 3 + 1] = (rnd() - 0.5) * 40;
    spos[i * 3 + 2] = (rnd() - 0.5) * 80;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(spos, 3));
  starPts = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dbeafe', size: 0.045, sizeAttenuation: true }));
  world.add(starPts);

  const npos = [], ncol = [];
  for(const gal of galaxies()){
    const neb = gal.nebula || [];
    const step = Math.max(1, Math.floor(neb.length / 40));
    const col = new THREE.Color(gal.color || '#88aaff');
    for(let i = 0; i < neb.length; i += step){
      npos.push(neb[i][0] * scale, neb[i][1] * scale, neb[i][2] * scale);
      ncol.push(col.r, col.g, col.b);
    }
  }
  if(npos.length){
    const ng = new THREE.BufferGeometry();
    ng.setAttribute('position', new THREE.Float32BufferAttribute(npos, 3));
    ng.setAttribute('color', new THREE.Float32BufferAttribute(ncol, 3));
    nebulaPts = new THREE.Points(ng, new THREE.PointsMaterial({ vertexColors: true, size: 0.08, transparent: true, opacity: 0.7, depthWrite: false }));
    galaxyRoot.add(nebulaPts);
  }

  shipMesh = buildShip();
  charMesh = buildCharakter();
  galaxyRoot.add(shipMesh);
  world.add(charMesh);
  infoPanel = makeInfoPanel();
  world.add(infoPanel);
  scene.add(world);
  syncWorld(scale, origin, 0);
}

function syncWorld(scale, origin, t){
  const pls = planets();
  for(let i = 0; i < planetMeshes.length; i++){
    const p = pls[i]; if(!p) continue;
    const m = planetMeshes[i];
    m.position.set((p.pos[0] - origin[0]) * scale, (p.pos[1] - origin[1]) * scale, (p.pos[2] - origin[2]) * scale);
    const r = Math.max(sessionKind === 'ar' ? 0.016 : 0.55, (p.r || 30) * scale);
    m.scale.setScalar(r);
    m.rotation.y = t * 0.15 + i;
  }
  const gals = galaxies();
  for(let i = 0; i < sunMeshes.length; i++){
    const gal = gals[i]; if(!gal) continue;
    sunMeshes[i].position.set((gal.center[0] - origin[0]) * scale, (gal.center[1] - origin[1]) * scale, (gal.center[2] - origin[2]) * scale);
    sunMeshes[i].scale.setScalar(Math.max(sessionKind === 'ar' ? 0.018 : 1.6, 70 * scale));
  }
}

function updateLOD(camPos){
  lodTick++;
  if(lodTick % 8 !== 0) return;
  for(const m of planetMeshes){
    const d = m.position.distanceTo(camPos);
    const wantHi = d < (sessionKind === 'ar' ? 0.45 : 18);
    if(wantHi !== m.userData.hi){
      m.geometry = wantHi ? geoHi : geoLow;
      m.userData.hi = wantHi;
    }
    if(m.userData.ring) m.userData.ring.visible = d < (sessionKind === 'ar' ? 0.8 : 40);
  }
}

function makeLocalController(color){
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.11, 8), matLambert(color));
  body.rotation.x = Math.PI / 2;
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), matLambert('#e2e8f0'));
  tip.position.z = -0.06;
  g.add(body, tip);
  const rayGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
  const ray = new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: 0.85 }));
  ray.scale.z = 8;
  g.add(ray);
  g.userData.ray = ray;
  return g;
}

function makeLocalHand(){
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), matLambert('#f1c8a5'));
  g.add(palm);
  return g;
}

function setupXRInput(){
  if(inputReady) return;
  inputReady = true;
  controllers = []; hands = []; rays = [];
  for(let i = 0; i < 2; i++){
    const ctrl = renderer.xr.getController(i);
    const grip = renderer.xr.getControllerGrip(i);
    const hand = renderer.xr.getHand(i);
    const vis = makeLocalController(i ? '#38bdf8' : '#f5c451');
    grip.add(vis);
    const hv = makeLocalHand();
    hand.add(hv);
    ctrl.addEventListener('selectstart', onSelectStart);
    ctrl.addEventListener('selectend', onSelectEnd);
    ctrl.addEventListener('squeezestart', () => { flying = !flying; toast(flying ? 'Schiff steuern' : 'Charakter bewegen'); });
    playerRig.add(ctrl); playerRig.add(grip); playerRig.add(hand);
    controllers.push(ctrl); hands.push(hand); rays.push(vis.userData.ray);
  }
}

function onSelectStart(ev){
  const ctrl = ev.target;
  pinch.on = true;
  pinch.id = ctrl;
  const hit = pickFromController(ctrl);
  if(sessionKind === 'ar' && !placed){
    placeAR();
    return;
  }
  if(hit){
    openPlanet(hit);
    return;
  }
  if(infoPanel && infoPanel.visible && pickObject(ctrl, infoPanel)){
    infoPanel.visible = false;
    selected = null;
  }
}

function onSelectEnd(){
  pinch.on = false;
  pinch.id = null;
}

function pickObject(ctrl, obj){
  ctrl.getWorldPosition(_v);
  ctrl.getWorldDirection(_v2);
  _ray.set(_v, _v2.negate());
  const hits = _ray.intersectObject(obj, true);
  return hits.length ? hits[0] : null;
}

function pickFromController(ctrl){
  ctrl.getWorldPosition(_v);
  ctrl.getWorldDirection(_v2);
  _ray.set(_v, _v2.negate());
  _ray.far = sessionKind === 'ar' ? 4 : 80;
  const hits = _ray.intersectObjects(planetMeshes, false);
  return hits.length ? hits[0].object.userData.planet : null;
}

function pickFromGaze(){
  camera.getWorldPosition(_v);
  camera.getWorldDirection(_v2);
  _ray.set(_v, _v2);
  _ray.far = sessionKind === 'ar' ? 4 : 80;
  const hits = _ray.intersectObjects(planetMeshes, false);
  return hits.length ? hits[0].object.userData.planet : null;
}

function openPlanet(p){
  if(!p) return;
  selected = p;
  paintPanel(p);
  infoPanel.visible = true;
  toast(p.name);
}

function placePanelNear(p){
  if(!infoPanel || !infoPanel.visible) return;
  camera.getWorldPosition(_v);
  camera.getWorldDirection(_v2);
  const dist = sessionKind === 'ar' ? 0.42 : 1.55;
  infoPanel.position.copy(_v).addScaledVector(_v2, dist);
  infoPanel.position.y -= sessionKind === 'ar' ? 0.02 : 0.12;
  infoPanel.lookAt(_v);
  const s = sessionKind === 'ar' ? 0.16 : 1;
  infoPanel.scale.setScalar(s);
}

function readGamepadAxes(){
  const sess = renderer.xr.getSession();
  let lx = 0, ly = 0, rx = 0, ry = 0;
  if(!sess) return { lx, ly, rx, ry };
  for(const src of sess.inputSources){
    const gp = src.gamepad;
    if(!gp || !gp.axes) continue;
    const ax = gp.axes;
    const x = ax.length >= 4 ? ax[2] : ax[0] || 0;
    const y = ax.length >= 4 ? ax[3] : ax[1] || 0;
    if(src.handedness === 'left'){ lx = x; ly = y; }
    else { rx = x; ry = y; }
  }
  return { lx, ly, rx, ry };
}

function applyFlight(dt, axes, pinchDrag){
  const speed = sessionKind === 'ar' ? 0.08 : 14;
  let thrust = 0, yaw = 0, pitch = 0;
  if(axes){
    yaw -= axes.lx * 1.4 * dt;
    thrust += -axes.ly;
    pitch -= axes.ry * 1.1 * dt;
    yaw -= axes.rx * 1.2 * dt;
  }
  if(pinchDrag && pinch.on){
    yaw -= pinchDrag.dx * 0.004;
    pitch -= pinchDrag.dy * 0.003;
    thrust += 0.55;
  }
  shipState.yaw += yaw;
  shipState.pitch = Math.max(-1.1, Math.min(1.1, shipState.pitch + pitch));
  shipState.speed += (thrust * speed - shipState.speed) * Math.min(1, dt * 3);
  const cy = Math.cos(shipState.yaw), sy = Math.sin(shipState.yaw);
  const cp = Math.cos(shipState.pitch), sp = Math.sin(shipState.pitch);
  shipState.pos.x += sy * cp * shipState.speed * dt;
  shipState.pos.y += sp * shipState.speed * dt;
  shipState.pos.z += -cy * cp * shipState.speed * dt;
}

function updatePinchDrag(){
  if(!pinch.on || !pinch.id) return null;
  pinch.id.getWorldPosition(_v);
  if(pinch.x === 0 && pinch.y === 0){ pinch.x = _v.x; pinch.y = _v.y; return { dx: 0, dy: 0 }; }
  const dx = (_v.x - pinch.x) * 80, dy = (_v.y - pinch.y) * 80;
  pinch.x = _v.x; pinch.y = _v.y;
  return { dx, dy };
}

function updateTwoHandScale(){
  if(sessionKind !== 'ar' || !placed || controllers.length < 2) return;
  const sess = renderer.xr.getSession();
  if(!sess) return;
  const pinching = [...sess.inputSources].filter(s => s.gamepad && s.gamepad.buttons[1] && s.gamepad.buttons[1].pressed);
  const selecting = [...sess.inputSources].filter((_, i) => false);
  const handsNow = [];
  controllers.forEach(c => { if(c.visible !== false) handsNow.push(c); });
  if(handsNow.length < 2) { twoHand.dist = 0; return; }
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  controllers[0].getWorldPosition(a);
  controllers[1].getWorldPosition(b);
  const d = a.distanceTo(b);
  const squeezeBoth = sess.inputSources.length >= 2 && sess.inputSources.every(s => s.gamepad && ((s.gamepad.buttons[1] && s.gamepad.buttons[1].pressed) || (s.gamepad.buttons[0] && s.gamepad.buttons[0].pressed)));
  if(!squeezeBoth){ twoHand.dist = 0; return; }
  if(twoHand.dist > 0.02){
    const k = d / twoHand.dist;
    twoHand.scale = Math.max(0.35, Math.min(3.2, twoHand.scale * k));
    if(galaxyRoot) galaxyRoot.scale.setScalar(twoHand.scale);
  }
  twoHand.dist = d;
}

function placeAR(){
  placed = true;
  if(reticle && reticle.visible){
    galaxyRoot.position.copy(reticle.position);
    galaxyRoot.quaternion.copy(reticle.quaternion);
  } else {
    camera.getWorldPosition(_v);
    camera.getWorldDirection(_v2);
    galaxyRoot.position.copy(_v).addScaledVector(_v2, 0.85);
    galaxyRoot.position.y = Math.max(0.35, galaxyRoot.position.y - 0.25);
    galaxyRoot.quaternion.identity();
  }
  galaxyRoot.scale.setScalar(twoHand.scale);
  galaxyRoot.visible = true;
  if(reticle) reticle.visible = false;
  toast('Galaxy Two platziert');
}

async function setupHitTest(sess){
  hitSource = null;
  try {
    const viewer = await sess.requestReferenceSpace('viewer');
    hitSource = await sess.requestHitTestSource({ space: viewer });
  } catch(e){
    hitSource = null;
  }
}

function updateHitTest(frame){
  if(!hitSource || !frame || !reticle || placed) return;
  const hits = frame.getHitTestResults(hitSource);
  if(!hits.length){ reticle.visible = false; return; }
  const pose = hits[0].getPose(refSpace || renderer.xr.getReferenceSpace());
  if(!pose){ reticle.visible = false; return; }
  reticle.visible = true;
  reticle.matrix.fromArray(pose.transform.matrix);
  reticle.matrix.decompose(reticle.position, reticle.quaternion, reticle.scale);
}

function makeReticle(){
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.11, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f5c451' }));
  g.add(ring);
  g.matrixAutoUpdate = false;
  g.visible = false;
  return g;
}

function ensureScene(kind){
  makeRenderer(kind === 'ar');
  if(!scene){
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(70, innerWidth / Math.max(1, innerHeight), 0.05, 200);
    playerRig = new THREE.Group();
    playerRig.add(camera);
    scene.add(playerRig);
    scene.add(new THREE.HemisphereLight('#dbeafe', '#1e293b', 1.05));
    const key = new THREE.DirectionalLight('#fff4de', 1.35);
    key.position.set(4, 8, 3); scene.add(key);
  }
  if(kind === 'ar'){
    scene.background = null;
    renderer.setClearColor(0x000000, 0);
    camera.near = 0.01; camera.far = 20; camera.updateProjectionMatrix();
  } else {
    scene.background = new THREE.Color('#02030a');
    renderer.setClearColor(0x02030a, 1);
    camera.near = 0.05; camera.far = 220; camera.updateProjectionMatrix();
  }
}

function startLoop(){
  lastT = performance.now();
  renderer.setAnimationLoop(onFrame);
}

function stopLoop(){
  if(renderer) renderer.setAnimationLoop(null);
}

function onFrame(now, frame){
  if(paused || document.hidden) return;
  const t = now * 0.001;
  const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
  lastT = now;
  const scale = sessionKind === 'ar' ? AR_BASE : VR_SCALE;
  const origin = sessionKind === 'ar' ? [0, 0, 0] : galaxyOrigin();
  if(sessionKind === 'ar'){
    // AR: Galaxie bleibt um den Weltursprung der Daten, skaliert als Miniatur
    const gals = galaxies();
    const c0 = gals[0] ? gals[0].center : [0, 0, 0];
    syncWorld(scale, c0, t);
  } else {
    syncWorld(scale, origin, t);
  }

  if(sessionKind === 'ar'){
    if(frame) updateHitTest(frame);
    updateTwoHandScale();
    if(charMesh) charMesh.visible = false;
    if(shipMesh) shipMesh.visible = placed;
    if(placed && shipMesh){
      const orbitR = 0.16 * twoHand.scale;
      shipMesh.position.set(Math.cos(t * 0.7) * orbitR, 0.05 * twoHand.scale, Math.sin(t * 0.7) * orbitR);
      shipMesh.rotation.y = -t * 0.7 + Math.PI / 2;
      shipMesh.scale.setScalar(0.018 * twoHand.scale);
    }
  } else {
    if(shipMesh) shipMesh.visible = true;
    const axes = sessionKind === 'vr' ? readGamepadAxes() : { lx: 0, ly: sessionKind === 'look' ? 0 : 0, rx: 0, ry: 0 };
    const drag = sessionKind === 'vr' ? updatePinchDrag() : null;
    if(flying) applyFlight(dt, axes, drag);
    else {
      playerRig.position.x += (axes.lx || 0) * 1.6 * dt;
      playerRig.rotation.y -= (axes.rx || 0) * 1.2 * dt;
    }
    if(sessionKind === 'vr' || sessionKind === 'look'){
      playerRig.position.lerp(shipState.pos, flying ? 1 : 0.08);
      if(flying){
        playerRig.rotation.y = shipState.yaw;
      }
    }
    if(shipMesh){
      const yaw = shipState.yaw;
      const lookMode = sessionKind === 'look';
      shipMesh.position.set(
        shipState.pos.x + Math.sin(yaw) * 0.15,
        shipState.pos.y - (lookMode ? 1.55 : 0.95),
        shipState.pos.z - Math.cos(yaw) * (lookMode ? 3.4 : 1.8)
      );
      shipMesh.rotation.set(shipState.pitch, shipState.yaw, 0);
      shipMesh.scale.setScalar(lookMode ? 0.42 : 0.85);
      if(shipMesh.userData.flame) shipMesh.userData.flame.scale.setScalar(0.8 + Math.abs(shipState.speed) * 0.04);
    }
    if(charMesh){
      // First-Person: der Charakter steuert aus dem Schiff, der eigene Körper bleibt unter der Kamera.
      charMesh.visible = false;
    }
    if(sessionKind === 'look') updateLookCamera();
  }

  const camPos = camera.getWorldPosition(_v2);
  updateLOD(camPos);
  if(selected) placePanelNear(selected);
  renderer.render(scene, camera);
}

function updateLookCamera(){
  if(!look.ready) return;
  const a = THREE.MathUtils.degToRad(look.alpha || 0);
  const b = THREE.MathUtils.degToRad(look.beta || 0);
  const g = THREE.MathUtils.degToRad(look.gamma || 0);
  _euler.set(b - Math.PI / 2, a, -g, 'YXZ');
  camera.quaternion.setFromEuler(_euler);
}

function onOrient(e){
  const beta = e.beta, gamma = e.gamma, alpha = e.alpha;
  if(beta == null && gamma == null && alpha == null) return;
  // Headless/Desktop feuert oft 0/0/0 – das würde die Kamera senkrecht nach unten kippen.
  if(Math.abs(beta || 0) < 1 && Math.abs(gamma || 0) < 1 && Math.abs(alpha || 0) < 1) return;
  look.alpha = alpha || 0;
  look.beta = beta || 0;
  look.gamma = gamma || 0;
  look.ready = true;
}

async function requestLookPermission(){
  try {
    if(typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function'){
      const r = await DeviceOrientationEvent.requestPermission();
      return r === 'granted';
    }
  } catch(e){ return false; }
  return true;
}

function bindLookInput(){
  canvas.onpointerdown = e => {
    pinch.on = true; pinch.x = e.clientX; pinch.y = e.clientY;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => {
    if(!pinch.on) return;
    const dx = e.clientX - pinch.x, dy = e.clientY - pinch.y;
    pinch.x = e.clientX; pinch.y = e.clientY;
    if(!look.ready){
      look.yaw -= dx * 0.005;
      look.pitch = Math.max(-1.2, Math.min(1.2, look.pitch - dy * 0.005));
      camera.rotation.set(look.pitch, look.yaw, 0, 'YXZ');
    }
    applyFlight(0.016, null, { dx, dy });
  };
  canvas.onpointerup = e => {
    const moved = Math.hypot((e.clientX || 0) - pinch.x, (e.clientY || 0) - pinch.y);
    pinch.on = false;
    if(moved < 8){
      const rect = canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      _ray.setFromCamera(ndc, camera);
      const hits = _ray.intersectObjects(planetMeshes, false);
      if(hits.length) openPlanet(hits[0].object.userData.planet);
    }
  };
}

function showHelp(kind){
  const box = $('#xrHelp');
  if(!box) return;
  const de = helpLang !== 'en';
  const blocks = {
    vr: de
      ? '<h3>Quest / VR</h3><p>Linker Stick: Schiff fliegen. Rechter Stick: drehen. Trigger oder Pinch: Planet wählen. Grip: zwischen Schiff und Charakter wechseln. Info-Tafel erscheint in 3D.</p><h3>Apple Vision Pro</h3><p>Anschauen + Pinch wählt Planeten. Pinch-ziehen fliegt das Schiff. Info-Tafeln öffnen sich in 3D vor dem Charakter.</p>'
      : '<h3>Quest / VR</h3><p>Left stick flies the ship. Right stick turns. Trigger or pinch selects a planet. Grip toggles ship vs Charakter. Info panels open in 3D.</p><h3>Apple Vision Pro</h3><p>Gaze + pinch selects planets. Pinch-drag flies the ship. Info panels open in 3D in front of the Charakter.</p>',
    ar: de
      ? '<h3>AR (Quest / Android)</h3><p>Auf eine Fläche zielen, tippen oder triggern: Miniatur platzieren. Zwei Hände pinchen: Größe ändern. Planeten antippen öffnet die Info. Das Raumschiff kreist um die Galaxie.</p>'
      : '<h3>AR (Quest / Android)</h3><p>Aim at a surface, tap or pull trigger to place the miniature. Two-hand pinch resizes. Tap a planet for info. The spaceship orbits the galaxy.</p>',
    look: de
      ? '<h3>iPhone / iPad Look-around</h3><p>Gerät drehen zum Umschauen. Wischen fliegt das Schiff. Planet antippen öffnet die Info. Beenden mit dem Button oben.</p>'
      : '<h3>iPhone / iPad look-around</h3><p>Turn the device to look around. Swipe to fly the ship. Tap a planet for info. Exit with the top button.</p>'
  };
  box.innerHTML = `<div class="xrHelpCard"><p class="setupKicker">Galaxy Two · VR/AR</p>
    <div class="xrLang"><button type="button" data-lang="de">Deutsch</button><button type="button" data-lang="en">English</button></div>
    <h2>${de ? 'Steuerung' : 'Controls'}</h2>
    ${blocks[kind] || blocks.vr}
    <p class="sub">${de ? 'Dein Charakter bleibt derselbe wie in der Galaxie. Bestehende Galaxy-Two-Funktionen laufen nach dem Beenden weiter.' : 'Your Charakter stays the same as in the galaxy. Existing Galaxy Two features continue after you exit.'}</p>
    <div class="setupBtns"><button type="button" class="primary" id="xrHelpOk">${de ? 'Verstanden' : 'Got it'}</button></div></div>`;
  box.hidden = false;
  box.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { helpLang = b.dataset.lang; showHelp(kind); });
  $('#xrHelpOk').onclick = () => { box.hidden = true; };
}

function setHud(on){
  document.body.classList.toggle('xr-active', on);
  const sky = $('#sky'), labels = $('#labels'), shipCv = $('#ship3dCanvas');
  if(sky) sky.style.visibility = on ? 'hidden' : '';
  if(labels) labels.style.visibility = on ? 'hidden' : '';
  if(shipCv) shipCv.style.display = on ? 'none' : '';
  if(canvas) canvas.style.display = on ? 'block' : 'none';
  const exit = $('#xrExit');
  if(exit) exit.hidden = !on || sessionKind === 'vr' || sessionKind === 'ar';
}

async function enterXR(kind){
  const g = gApi();
  if(g && g.setupOpen) g.closeSetup();
  if(g && g.mode === 'surface' && g.takeoff) g.takeoff();
  if(!navigator.xr) return false;
  const mode = kind === 'ar' ? 'immersive-ar' : 'immersive-vr';
  const opts = kind === 'ar'
    ? { requiredFeatures: ['hit-test'], optionalFeatures: ['local-floor', 'hand-tracking'] }
    : { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] };
  let sess;
  try { sess = await navigator.xr.requestSession(mode, opts); }
  catch(e){
    try { sess = await navigator.xr.requestSession(mode, kind === 'ar' ? { optionalFeatures: ['hit-test', 'local-floor'] } : {}); }
    catch(err){ toast(kind === 'ar' ? 'AR-Sitzung nicht möglich' : 'VR-Sitzung nicht möglich'); return false; }
  }
  session = sess; sessionKind = kind; active = true; placed = kind !== 'ar'; flying = true;
  selected = null; twoHand = { dist: 0, scale: 1 };
  ensureScene(kind);
  renderer.xr.setReferenceSpaceType(kind === 'ar' ? 'local' : 'local-floor');
  await renderer.xr.setSession(sess);
  try { if(renderer.xr.setFoveation) renderer.xr.setFoveation(1); } catch(e){}
  refSpace = renderer.xr.getReferenceSpace();
  const gal = nearestGalaxy();
  const orbit = ((gal && gal.maxOrbit) || 400) * VR_SCALE;
  const standZ = orbit + 16;
  shipState.pos.set(0, Math.max(7, orbit * 0.28), standZ);
  shipState.yaw = 0;
  shipState.pitch = -0.28; shipState.speed = 0;
  playerRig.position.copy(shipState.pos);
  playerRig.rotation.set(0, 0, 0);
  camera.position.set(0, 0, 0);
  buildWorld(kind === 'ar' ? AR_BASE : VR_SCALE);
  if(kind === 'ar'){
    galaxyRoot.position.set(0, 0, -0.8);
    galaxyRoot.visible = false;
    reticle = makeReticle();
    scene.add(reticle);
    await setupHitTest(sess);
    placed = false;
  } else {
    galaxyRoot.visible = true;
    if(reticle) reticle.visible = false;
  }
  setupXRInput();
  sess.addEventListener('end', onSessionEnd);
  sess.addEventListener('select', () => {
    if(sessionKind === 'ar' && !placed){ placeAR(); return; }
    const p = pickFromGaze();
    if(p) openPlanet(p);
  });
  sess.addEventListener('visibilitychange', () => { paused = sess.visibilityState === 'hidden' || sess.visibilityState === 'visible-blurred'; });
  setHud(true);
  showHelp(kind);
  startLoop();
  return true;
}

function onSessionEnd(){
  stopLoop();
  active = false; session = null; sessionKind = null; placed = false;
  hitSource = null;
  setHud(false);
  const box = $('#xrHelp'); if(box) box.hidden = true;
  if(renderer){ renderer.xr.enabled = true; }
}

async function enterLook(){
  const g = gApi();
  if(g && g.setupOpen) g.closeSetup();
  const ok = await requestLookPermission();
  if(!ok) toast('Bewegungssensor nicht freigegeben – Wischen zum Umschauen');
  sessionKind = 'look'; active = true; flying = true; selected = null;
  ensureScene('look');
  renderer.xr.enabled = false;
  const gal = nearestGalaxy();
  const orbit = ((gal && gal.maxOrbit) || 400) * VR_SCALE;
  const standZ = orbit + 16;
  shipState.pos.set(0, Math.max(7, orbit * 0.28), standZ);
  shipState.yaw = 0; shipState.pitch = -0.28; shipState.speed = 0;
  playerRig.position.copy(shipState.pos);
  playerRig.rotation.set(0, 0, 0);
  camera.position.set(0, 0, 0);
  camera.rotation.set(-0.28, 0, 0);
  buildWorld(VR_SCALE);
  bindLookInput();
  addEventListener('deviceorientation', onOrient);
  setHud(true);
  const exit = $('#xrExit'); if(exit) exit.hidden = false;
  showHelp('look');
  startLoop();
}

function exitLook(){
  if(sessionKind !== 'look') return;
  stopLoop();
  removeEventListener('deviceorientation', onOrient);
  active = false; sessionKind = null;
  if(renderer) renderer.xr.enabled = true;
  setHud(false);
  const box = $('#xrHelp'); if(box) box.hidden = true;
}

async function probe(){
  support = { vr: false, ar: false, look: false };
  if(navigator.xr && navigator.xr.isSessionSupported){
    try { support.vr = await navigator.xr.isSessionSupported('immersive-vr'); } catch(e){}
    try { support.ar = await navigator.xr.isSessionSupported('immersive-ar'); } catch(e){}
  }
  support.look = !support.vr && !support.ar && (isIOS || (phone && typeof DeviceOrientationEvent !== 'undefined'));
  const xrBtn = $('#xrBtn');
  const lookBtn = $('#xrLookBtn');
  const fab = $('#xrFab');
  if(xrBtn){
    xrBtn.hidden = !(support.vr || support.ar);
    xrBtn.textContent = 'In VR/AR ansehen';
  }
  if(lookBtn) lookBtn.hidden = !support.look;
  if(fab){
    fab.hidden = !(support.vr || support.ar || support.look);
    fab.textContent = (support.vr || support.ar) ? 'In VR/AR ansehen' : 'Im Raum umsehen';
  }
  return support;
}

function openChooser(){
  if(support.vr && support.ar){
    const box = $('#xrHelp');
    const de = helpLang !== 'en';
    box.innerHTML = `<div class="xrHelpCard"><p class="setupKicker">Galaxy Two · VR/AR</p>
      <h2>${de ? 'Wie möchtest du eintreten?' : 'How do you want to enter?'}</h2>
      <p class="sub">${de ? 'VR: Charakter steht in der Galaxie und fliegt das Schiff. AR: Miniatur in deinem Raum platzieren.' : 'VR: the Charakter stands inside the galaxy and flies the ship. AR: place a miniature in your room.'}</p>
      <div class="setupBtns">
        <button type="button" class="primary" id="xrPickVR">VR</button>
        <button type="button" class="primary" id="xrPickAR">AR</button>
        <button type="button" id="xrPickCancel">${de ? 'Abbrechen' : 'Cancel'}</button>
      </div></div>`;
    box.hidden = false;
    $('#xrPickVR').onclick = () => { box.hidden = true; enterXR('vr'); };
    $('#xrPickAR').onclick = () => { box.hidden = true; enterXR('ar'); };
    $('#xrPickCancel').onclick = () => { box.hidden = true; };
    return;
  }
  if(support.ar && (coarse || !support.vr)) enterXR('ar');
  else if(support.vr) enterXR('vr');
  else if(support.ar) enterXR('ar');
}

function onResize(){
  if(!renderer || !camera) return;
  if(sessionKind === 'vr' || sessionKind === 'ar') return;
  const dpr = phone ? Math.min(devicePixelRatio || 1, 1.5) : Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / Math.max(1, innerHeight);
  camera.updateProjectionMatrix();
}

function boot(){
  const xrBtn = $('#xrBtn');
  const lookBtn = $('#xrLookBtn');
  const fab = $('#xrFab');
  const exit = $('#xrExit');
  if(xrBtn) xrBtn.onclick = () => openChooser();
  if(lookBtn) lookBtn.onclick = () => enterLook();
  if(fab) fab.onclick = () => { if(support.vr || support.ar) openChooser(); else enterLook(); };
  if(exit) exit.onclick = () => { if(session) session.end(); else exitLook(); };
  addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    if(!document.hidden && active && sessionKind === 'look') lastT = performance.now();
  });
  const wait = () => { if(gApi()) probe(); else setTimeout(wait, 40); };
  wait();
}

window.GalaxyXR = {
  get active(){ return active; },
  get kind(){ return sessionKind; },
  get support(){ return support; },
  probe, enterXR, enterLook, exitLook, openPlanet,
  getState(){
    return {
      active, kind: sessionKind, placed, flying, selected: selected && selected.name,
      planets: planetMeshes.length, suns: sunMeshes.length,
      presenting: !!(renderer && renderer.xr && renderer.xr.isPresenting),
      foveation: renderer && renderer.xr && renderer.xr.getFoveation ? renderer.xr.getFoveation() : null,
      panel: !!(infoPanel && infoPanel.visible),
      scale: twoHand.scale
    };
  }
};

if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
