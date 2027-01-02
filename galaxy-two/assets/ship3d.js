// Galaxy Two v7.3 – Echtes Echtzeit-Three.js-3D-Raumschiff (inspiriert von Take a Free Flight)
// Lokales Three.js (MIT, ../../assets/three.module.min.js), keine CDNs, DPR <= 1.5, Pause bei Landung/Webseite/hidden.
import * as THREE from '../../assets/three.module.min.js';

const $ = s => document.querySelector(s);
let renderer = null, scene = null, camera = null;
let shipRoot = null, wingGroup = null, flames = [], particles = [], keyLight = null, rimLight = null;
let lastCfgKey = '', hangarMode = false, raf = 0, lastT = 0;

function getCfg(){
  return window.GALAXY_SHIP_CUSTOM || { hull:'#e2e8f0', wings:'delta', thruster:'#38bdf8', canopy:'#7dd3fc', accent:'#f5c451' };
}
function mat(c, o = {}){
  return new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: 0.62, roughness: 0.28 }, o));
}

function buildWings(kind, hullCol, accCol){
  const g = new THREE.Group();
  const hullM = mat(hullCol, { metalness: 0.65, roughness: 0.26 });
  const accM = mat(accCol, { metalness: 0.82, roughness: 0.22, emissive: accCol, emissiveIntensity: 0.14 });

  if(kind === 'halo'){
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.14, 12, 42), accM);
    ring.rotation.x = Math.PI / 2; ring.scale.set(1.0, 0.48, 1.0); ring.position.set(0, -0.05, 0.65);
    g.add(ring);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.06, 8, 36), hullM);
    inner.rotation.x = Math.PI / 2; inner.scale.set(1.0, 0.48, 1.0); inner.position.set(0, -0.05, 0.65);
    g.add(inner);
    for(const s of [-1, 1]){
      const strut = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 0.55), hullM);
      strut.position.set(s * 1.15, -0.06, 0.65); g.add(strut);
    }
  } else if(kind === 'twin'){
    for(const s of [-1, 1]){
      const upper = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.1, 1.15), hullM);
      upper.position.set(s * 1.45, 0.14, 0.65); upper.rotation.z = s * 0.14; upper.rotation.y = s * -0.22; g.add(upper);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.09, 0.95), accM);
      lower.position.set(s * 1.25, -0.24, 0.92); lower.rotation.z = s * -0.18; lower.rotation.y = s * -0.18; g.add(lower);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.58, 0.85), accM);
      tip.position.set(s * 2.52, -0.02, 0.92); g.add(tip);
    }
  } else if(kind === 'delta'){
    const shape = new THREE.Shape();
    shape.moveTo(0, -1.75);
    shape.lineTo(2.75, 1.25);
    shape.lineTo(1.55, 1.45);
    shape.lineTo(0, 0.58);
    shape.lineTo(-1.55, 1.45);
    shape.lineTo(-2.75, 1.25);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
    geo.rotateX(Math.PI / 2);
    const delta = new THREE.Mesh(geo, hullM);
    delta.position.set(0, -0.06, 0.32);
    g.add(delta);
    for(const s of [-1, 1]){
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 1.25), accM);
      trim.position.set(s * 2.66, 0.1, 1.15); trim.rotation.z = s * -0.12; g.add(trim);
    }
  } else {
    // standard (klassische Take-a-Free-Flight-Proportionen, geschärft in 3D)
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.13, 1.42), hullM);
    wing.position.set(0, -0.1, 0.85); g.add(wing);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.05, 0.24), accM);
    bar.position.set(0, -0.03, 1.42); g.add(bar);
    for(const s of [-1, 1]){
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 1.15), accM);
      tip.position.set(s * 2.38, 0.08, 0.95); g.add(tip);
    }
  }
  return g;
}

function rebuildShipMesh(){
  const cfg = getCfg();
  lastCfgKey = JSON.stringify(cfg);
  if(shipRoot){
    scene.remove(shipRoot);
    shipRoot.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); });
  }
  const g = new THREE.Group();
  const hullM = mat(cfg.hull, { metalness: 0.68, roughness: 0.24 });
  const darkM = mat('#111827', { metalness: 0.78, roughness: 0.32 });
  const accM = mat(cfg.accent, { metalness: 0.84, roughness: 0.2, emissive: cfg.accent, emissiveIntensity: 0.16 });
  const canopyM = new THREE.MeshPhysicalMaterial({
    color: cfg.canopy, metalness: 0.15, roughness: 0.06, clearcoat: 1.0, clearcoatRoughness: 0.05,
    emissive: cfg.canopy, emissiveIntensity: 0.32, transparent: true, opacity: 0.92
  });
  const glowM = new THREE.MeshBasicMaterial({ color: cfg.thruster, transparent: true, opacity: 0.92 });
  const coreM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95 });

  // Geformter 3D-Rumpf + Nase
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.76, 3.1, 20), hullM);
  nose.rotation.x = -Math.PI / 2; nose.position.set(0, 0.02, -1.55); g.add(nose);
  const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.88, 2.15, 20), hullM);
  mid.rotation.x = Math.PI / 2; mid.position.set(0, 0.02, 0.95); g.add(mid);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 2.8), accM);
  spine.position.set(0, 0.68, 0.45); g.add(spine);

  // Reflektierende Glaskuppel (Cockpit)
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 14), canopyM);
  canopy.scale.set(0.95, 0.65, 1.85); canopy.position.set(0, 0.46, -0.35); g.add(canopy);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.04, 8, 20), darkM);
  frame.rotation.x = Math.PI / 2.2; frame.scale.set(0.96, 1.78, 1); frame.position.set(0, 0.34, -0.35); g.add(frame);

  // Leitwerk (Heckflosse)
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 1.25), accM);
  fin.position.set(0, 0.85, 1.55); fin.rotation.x = -0.25; g.add(fin);

  // Flügel-Kit (standard | delta | twin | halo)
  wingGroup = buildWings(cfg.wings, cfg.hull, cfg.accent);
  g.add(wingGroup);

  // Zwillings-Triebwerksgondeln + versenkte Düsen + animierte 3D-Plasmakonen
  flames = [];
  for(const s of [-1, 1]){
    const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 1.55, 16), hullM);
    nac.rotation.x = Math.PI / 2; nac.position.set(s * 0.86, -0.06, 1.48); g.add(nac);
    const intake = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.045, 8, 18), accM);
    intake.position.set(s * 0.86, -0.06, 0.72); g.add(intake);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.36, 16), darkM);
    nozzle.rotation.x = Math.PI / 2; nozzle.position.set(s * 0.86, -0.06, 2.32); g.add(nozzle);

    // Äußerer & innerer 3D-Plasmakegel
    const fOuter = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.85, 14), glowM);
    fOuter.rotation.x = Math.PI / 2; fOuter.position.set(s * 0.86, -0.06, 3.25); g.add(fOuter);
    const fInner = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.2, 12), coreM);
    fInner.rotation.x = Math.PI / 2; fInner.position.set(s * 0.86, -0.06, 2.95); g.add(fInner);
    flames.push({ outer: fOuter, inner: fInner, side: s });
  }

  // Dynamisches Triebwerks-Punktlicht am Heck
  const pLight = new THREE.PointLight(cfg.thruster, 2.4, 8);
  pLight.position.set(0, 0, 2.8); g.add(pLight);

  shipRoot = g;
  scene.add(shipRoot);
}

function init(){
  if(renderer) return true;
  let cv = $('#ship3dCanvas');
  if(!cv){
    cv = document.createElement('canvas');
    cv.id = 'ship3dCanvas';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;';
    const sky = $('#sky');
    if(sky && sky.parentElement) sky.parentElement.insertBefore(cv, sky.nextSibling);
    else document.body.appendChild(cv);
  }
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
  } catch(e){ return false; }

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(46, innerWidth / Math.max(1, innerHeight), 0.1, 100);
  camera.position.set(0, 2.35, 8.2);
  camera.lookAt(0, 0.15, -2.5);

  // 3-Punkt-Weltraumbeleuchtung (Metall-Glanzlichter wie Take a Free Flight)
  scene.add(new THREE.HemisphereLight('#dbeafe', '#1e293b', 0.95));
  keyLight = new THREE.DirectionalLight('#fff3d6', 2.6);
  keyLight.position.set(8, 12, 6); scene.add(keyLight);
  rimLight = new THREE.DirectionalLight('#38bdf8', 1.45);
  rimLight.position.set(-9, -2, -8); scene.add(rimLight);

  // 3D-Abgas-Partikel-Pool (wiederverwendet, 0 Per-Frame-Allokationen)
  const pGeo = new THREE.SphereGeometry(0.09, 6, 6);
  for(let i = 0; i < 24; i++){
    const pm = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0 }));
    pm.visible = false;
    scene.add(pm);
    particles.push({ mesh: pm, life: 0, vx: 0, vy: 0, vz: 0 });
  }

  rebuildShipMesh();
  resize();
  addEventListener('resize', resize);
  lastT = performance.now();
  raf = requestAnimationFrame(tick);
  return true;
}

function resize(){
  if(!renderer || !camera) return;
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setSize(w, h, false);
  camera.aspect = w / Math.max(1, h);
  camera.updateProjectionMatrix();
}

function tick(now){
  raf = requestAnimationFrame(tick);
  if(document.hidden) return;
  if(window.GalaxyXR && window.GalaxyXR.active){
    const hide = $('#ship3dCanvas');
    if(hide) hide.style.display = 'none';
    return;
  }
  const gApi = window.__GALAXY;
  const cv = $('#ship3dCanvas');
  if(!gApi || !cv || !renderer) return;

  const webOpen = window.V73Portal && window.V73Portal.viewMode === 'web';
  const showShip = !webOpen && gApi.mode === 'space' && document.body.classList.contains('view-ship');
  cv.style.display = showShip ? 'block' : 'none';
  if(!showShip) return;

  const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
  lastT = now;

  // Live-Sync mit Hangar-Konfiguration
  const cfg = getCfg();
  const cfgKey = JSON.stringify(cfg);
  if(cfgKey !== lastCfgKey) rebuildShipMesh();

  const ship = gApi.ship;
  const t = now * 0.001;
  const speedNorm = Math.min(1.4, Math.abs(ship.speed || 0) / 560 + Math.abs(ship.throttle || 0) * 0.35);

  if(hangarMode){
    // Sanfte 3D-Showcase-Drehung im Hangar
    shipRoot.position.set(0, -0.55 + Math.sin(t * 2.0) * 0.1, 0.8);
    shipRoot.rotation.set(0.18, t * 0.75, Math.sin(t * 1.1) * 0.08);
    camera.fov += (44 - camera.fov) * Math.min(1, dt * 6);
  } else {
    // 3D-Verfolgungs-Position unten im Blickfeld (fühlt sich echt in die 3D-Welt eingebettet an)
    const mob = innerWidth <= 760;
    const baseY = mob ? -1.45 : -1.55;
    const baseZ = mob ? 0.9 : 0.4;
    const inertiaX = Math.max(-0.85, Math.min(0.85, -(ship.turnVel || 0) * 0.55));
    const hoverY = Math.sin(t * 2.5) * 0.08 + Math.sin(t * 6.3) * 0.015 * speedNorm;
    const thrustKick = -speedNorm * 0.55;
    shipRoot.position.set(inertiaX, baseY + hoverY, baseZ + thrustKick);
    shipRoot.rotation.set(
      Math.max(-0.35, Math.min(0.35, (ship.pitch || 0) * 0.45 - speedNorm * 0.06)),
      Math.max(-0.28, Math.min(0.28, -(ship.turnVel || 0) * 0.22)),
      Math.max(-0.65, Math.min(0.65, (ship.roll || 0) * 1.15))
    );
    const wantFov = 46 + speedNorm * 7.5;
    camera.fov += (wantFov - camera.fov) * Math.min(1, dt * 4.5);
  }
  camera.updateProjectionMatrix();

  // Pulsierende 3D-Plasmakonen
  const pulse = 0.88 + Math.sin(t * 28) * 0.14;
  const fScale = (0.35 + speedNorm * 1.15) * pulse;
  for(const f of flames){
    f.outer.scale.set(1, fScale, 1);
    f.outer.position.z = 2.4 + fScale * 0.85;
    f.inner.scale.set(1, fScale * 0.85, 1);
    f.inner.position.z = 2.38 + fScale * 0.55;
  }

  // 3D-Abgaspartikel
  for(const pt of particles){
    if(pt.life > 0){
      pt.life -= dt * 2.2;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.material.opacity = Math.max(0, pt.life * 0.72);
      pt.mesh.scale.setScalar(Math.max(0.1, pt.life));
      if(pt.life <= 0) pt.mesh.visible = false;
    } else if(Math.random() < 0.18 + speedNorm * 0.35){
      const side = Math.random() < 0.5 ? -0.86 : 0.86;
      pt.mesh.position.set(shipRoot.position.x + side * 0.9, shipRoot.position.y - 0.05, shipRoot.position.z + 2.55);
      pt.vx = (Math.random() - 0.5) * 0.5;
      pt.vy = (Math.random() - 0.5) * 0.35;
      pt.vz = 4.5 + speedNorm * 6.0;
      pt.life = 0.65 + Math.random() * 0.35;
      pt.mesh.material.color.set(cfg.thruster);
      pt.mesh.visible = true;
    }
  }

  renderer.render(scene, camera);
}

window.GalaxyShip3D = {
  init,
  rebuild: rebuildShipMesh,
  setHangarMode(v){ hangarMode = !!v; },
  get active(){ return !!renderer; }
};

if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
