/* R.Brandt – free-flight 3D preview. No network calls, no storage. */
import * as THREE from './three.module.min.js';
import { buildHero } from './heroes.js';

const DATA = window.RB_DATA;
const UI = window.RBUI;
const HEROES = window.RB_HEROES || [];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOW = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
const V3 = THREE.Vector3;

/* ---------------- renderer ---------------- */
const canvas = document.getElementById('game');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !LOW, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('no webgl');
} catch (e) { UI.noWebGL(); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LOW ? 1.25 : 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 4000);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

/* ---------------- textures ---------------- */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const dotTex = canvasTex(64, 64, (g, w) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});
const mistTex = canvasTex(128, 128, (g, w) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,250,235,.9)'); r.addColorStop(.5, 'rgba(255,240,205,.35)'); r.addColorStop(1, 'rgba(255,235,190,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function planetTex(p, seed) {
  const R = rng(seed);
  return canvasTex(LOW ? 256 : 512, LOW ? 128 : 256, (g, w, h) => {
    g.fillStyle = p.color; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {           // soft bands
      const y = R() * h, bh = 4 + R() * h * .12;
      g.fillStyle = (R() < .5 ? p.accent : '#ffffff'); g.globalAlpha = .08 + R() * .18;
      g.fillRect(0, y, w, bh);
    }
    for (let i = 0; i < 70; i++) {           // blotches
      const x = R() * w, y = R() * h, r = 3 + R() * 22;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, R() < .5 ? p.accent : '#ffffff'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = .12 + R() * .25; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  });
}
function glowTex(color) {
  return canvasTex(128, 128, (g, w) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, color); r.addColorStop(.35, color + '88'); r.addColorStop(1, color + '00');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
}
function ringTex(color) {
  return canvasTex(256, 256, (g, w) => {
    for (let i = 0; i < 40; i++) {
      const rr = 128 * (0.62 + i / 40 * 0.38);
      g.strokeStyle = color; g.globalAlpha = 0.15 + Math.random() * 0.45; g.lineWidth = 1 + Math.random() * 2.5;
      g.beginPath(); g.arc(128, 128, rr, 0, 7); g.stroke();
    }
  });
}
const galaxyTex = canvasTex(512, 512, (g, w) => {
  g.translate(256, 256);
  const core = g.createRadialGradient(0, 0, 0, 0, 0, 120);
  core.addColorStop(0, 'rgba(255,252,235,1)'); core.addColorStop(.25, 'rgba(255,230,170,.55)'); core.addColorStop(1, 'rgba(255,220,160,0)');
  g.fillStyle = core; g.fillRect(-256, -256, 512, 512);
  const R = rng(7);
  for (let i = 0; i < 5000; i++) {
    const arm = i % 2, r = Math.pow(R(), .7) * 240, a = r / 240 * 7 + arm * Math.PI + (R() + R() - 1) * (0.25 + r / 400);
    const x = Math.cos(a) * r, y = Math.sin(a) * r * .55;
    const col = r < 40 ? '255,248,225' : (R() < .5 ? '150,190,255' : (R() < .7 ? '246,222,160' : '190,140,110'));
    g.fillStyle = `rgba(${col},${(0.25 + R() * .6).toFixed(2)})`; g.fillRect(x, y, 1.4, 1.4);
  }
});

/* ---------------- shared helpers ---------------- */
function makeStars(count, radius, size, tint) {
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(count * 3); const col = new Float32Array(count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = radius * (0.55 + Math.random() * 0.45);
    const s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(th) * s * r, u * r, Math.sin(th) * s * r], i * 3);
    c.set(tint[Math.floor(Math.random() * tint.length)]); col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ size, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }));
}
function starfield(scene) {
  const tints = ['#ffffff', '#fff3d6', '#d6e6ff', '#ffe2b8'];
  const g = new THREE.Group();
  g.add(makeStars(LOW ? 900 : 2200, 1400, 4, tints));
  g.add(makeStars(LOW ? 350 : 800, 900, 7, tints));
  g.add(makeStars(LOW ? 60 : 140, 700, 14, tints));
  scene.add(g); return g;
}
function sprite(tex, scale, opacity = 1, color = 0xffffff) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.scale.set(scale, scale, 1); return s;
}
function mat(color, o = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .55, metalness: .1 }, o)); }
const seg = LOW ? 14 : 24;
function sph(r, m) { return new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * .7)), m); }
function eye(r) {
  const g = new THREE.Group();
  g.add(sph(r, mat('#ffffff', { roughness: .3 })));
  const p = sph(r * .5, mat('#111111', { roughness: .2 })); p.position.z = r * .62; g.add(p);
  const sh = sph(r * .16, mat('#ffffff', { emissive: '#ffffff' })); sh.position.set(r * .18, r * .2, r * .95); g.add(sh);
  return g;
}

/* mist (white-gold particles drifting around the camera) */
function makeMist(scene, n, spread, size, opacity) {
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); const vel = [];
  for (let i = 0; i < n; i++) { pos.set([(Math.random() - .5) * spread, (Math.random() - .5) * spread * .4, (Math.random() - .5) * spread], i * 3); vel.push(new V3((Math.random() - .3) * 1.4, (Math.random() - .5) * .3, (Math.random() - .5) * .8)); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: mistTex, color: '#fff1cc', transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.frustumCulled = false; scene.add(pts);
  return {
    pts, update(dt, center) {
      if (reduce) return;
      const a = geo.attributes.position.array, h = spread / 2;
      for (let i = 0; i < n; i++) {
        const k = i * 3; a[k] += vel[i].x * dt; a[k + 1] += vel[i].y * dt; a[k + 2] += vel[i].z * dt;
        for (let d = 0; d < 3; d++) {
          const c = d === 0 ? center.x : d === 1 ? center.y : center.z, hh = d === 1 ? h * .4 : h;
          if (a[k + d] < c - hh) a[k + d] += hh * 2; else if (a[k + d] > c + hh) a[k + d] -= hh * 2;
        }
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}

/* ---------------- characters (original designs) ---------------- */
function buildAstronaut() {
  const g = new THREE.Group();
  const suit = mat('#f4f1ea', { roughness: .6 }), gold = mat('#d8c38a', { metalness: .6, roughness: .3, emissive: '#3a2c10' });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.42, .55, 6, seg), suit); body.position.y = 1.05; g.add(body);
  const head = sph(.42, suit); head.position.y = 1.85; g.add(head);
  const visor = sph(.3, mat('#2b3a66', { metalness: .9, roughness: .1, emissive: '#d8c38a', emissiveIntensity: .25 })); visor.scale.set(1, .8, .7); visor.position.set(0, 1.86, .2); g.add(visor);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(.6, .7, .3), mat('#7B1E2B')); pack.position.set(0, 1.15, -.42); g.add(pack);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(.43, .05, 6, seg), gold); belt.rotation.x = Math.PI / 2; belt.position.y = .85; g.add(belt);
  const legs = [], arms = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .2, .65, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .4, 4, 10), suit); leg.position.y = -.3; hip.add(leg);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(.26, .14, .36), gold); boot.position.set(0, -.6, .05); hip.add(boot);
    g.add(hip); legs.push(hip);
    const sh = new THREE.Group(); sh.position.set(s * .52, 1.35, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .45, 4, 10), suit); arm.position.y = -.3; sh.add(arm);
    g.add(sh); arms.push(sh);
  }
  g.userData = { legs, arms };
  return g;
}
function buildChar(type) {
  const g = new THREE.Group(); const anim = {};
  if (type === 'blob') {
    const b = sph(1, mat('#a46bff', { roughness: .35 })); b.scale.set(1, .85, 1); b.position.y = .9; g.add(b);
    for (let i = -1; i <= 1; i++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .7, 6), mat('#a46bff')); st.position.set(i * .4, 1.95, .2); st.rotation.z = -i * .3; g.add(st);
      const e = eye(.22); e.position.set(i * .55, 2.3, .25); g.add(e);
    }
    const m = new THREE.Mesh(new THREE.TorusGeometry(.3, .06, 6, 16, Math.PI), mat('#3a1060')); m.position.set(0, .75, .92); m.rotation.z = Math.PI; g.add(m);
    anim.bounce = 1;
  } else if (type === 'noodle') {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(.45, 2.2, 6, seg), mat('#d6ff5a', { roughness: .4 })); b.position.y = 1.6; g.add(b);
    const e = eye(.4); e.position.set(0, 2.5, .35); g.add(e);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .8, 6), mat('#333')); ant.position.set(0, 3.4, 0); g.add(ant);
    const tip = sph(.12, mat('#ff6ad5', { emissive: '#ff6ad5', emissiveIntensity: 1.2 })); tip.position.y = 3.85; g.add(tip);
    anim.sway = 1;
  } else if (type === 'robot') {
    const m = mat('#b8c4d6', { metalness: .7, roughness: .3 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, .8), m); b.position.y = 1.2; g.add(b);
    const h = new THREE.Mesh(new THREE.BoxGeometry(.9, .7, .7), m); h.position.y = 2.25; g.add(h);
    for (const s of [-1, 1]) { const e = sph(.13, mat('#5fe3ff', { emissive: '#5fe3ff', emissiveIntensity: 1.5 })); e.position.set(s * .22, 2.3, .36); g.add(e); }
    const l = sph(.1, mat('#ff4040', { emissive: '#ff4040', emissiveIntensity: 2 })); l.position.y = 2.95; g.add(l); anim.blink = l;
    const a = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .35, 6), m); a.position.y = 2.75; g.add(a);
    for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(.3, .55, .3), m); leg.position.set(s * .3, .28, 0); g.add(leg); }
    const panel = new THREE.Mesh(new THREE.BoxGeometry(.6, .4, .05), mat('#D8C38A', { emissive: '#6a5320' })); panel.position.set(0, 1.25, .42); g.add(panel);
  } else if (type === 'cowboy') {
    const skin = mat('#e8b98e'), hat = mat('#7a4a22'), pon = mat('#c0602a');
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(.35, .3, .9, 10), mat('#2d4a7a')); legs.position.y = .45; g.add(legs);
    const poncho = new THREE.Mesh(new THREE.ConeGeometry(.85, 1.3, 10), pon); poncho.position.y = 1.45; g.add(poncho);
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(.28, .09, 6, 14), mat('#b3202a')); scarf.rotation.x = Math.PI / 2; scarf.position.y = 2.05; g.add(scarf);
    const head = sph(.4, skin); head.position.y = 2.4; g.add(head);
    const nose = sph(.11, skin); nose.position.set(0, 2.37, .4); g.add(nose);
    for (const s of [-1, 1]) { const e = sph(.06, mat('#111')); e.position.set(s * .14, 2.5, .36); g.add(e); }
    const stache = new THREE.Mesh(new THREE.TorusGeometry(.14, .045, 6, 12, Math.PI), mat('#3a2412')); stache.position.set(0, 2.27, .38); stache.rotation.z = Math.PI; g.add(stache);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, .06, 20), hat); brim.position.y = 2.72; g.add(brim);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(.36, .45, .5, 14), hat); top.position.y = 2.98; g.add(top);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.455, .455, .08, 14), mat('#D8C38A')); band.position.y = 2.8; g.add(band);
    // cactus + tumbleweed
    const cg = mat('#3f9b52');
    const cac = new THREE.Mesh(new THREE.CapsuleGeometry(.3, 1.8, 4, 10), cg); cac.position.set(2.2, 1.2, -1); g.add(cac);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.18, .6, 4, 8), cg); arm.position.set(2.6, 1.6, -1); arm.rotation.z = -.9; g.add(arm);
    const tw = new THREE.Mesh(new THREE.IcosahedronGeometry(.45, 1), new THREE.MeshStandardMaterial({ color: '#a8824a', wireframe: true })); tw.position.set(-1.6, .45, .6); g.add(tw); anim.roll = tw;
  } else if (type === 'fluff') {
    const c = ['#ff9ad5', '#9ad8ff', '#ffe08a', '#b6ff9a'][Math.floor(Math.random() * 4)];
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 1), mat(c, { flatShading: true, roughness: .9 })); b.position.y = .5; g.add(b);
    for (const s of [-1, 1]) { const e = eye(.13); e.position.set(s * .17, .62, .42); g.add(e); }
    anim.hop = 1;
  } else if (type === 'mozart' || type === 'beethoven') {
    const isM = type === 'mozart';
    const coat = mat(isM ? '#b3202a' : '#24382c'), skin = mat('#f0c9a5');
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.55, .85, 1.7, 14), coat); body.position.y = 1.0; g.add(body);
    for (let i = 0; i < 3; i++) { const bt = sph(.06, mat('#D8C38A', { metalness: .8 })); bt.position.set(0, 1.5 - i * .3, .62 + i * .04); g.add(bt); }
    const crav = new THREE.Mesh(new THREE.ConeGeometry(.22, .4, 8), mat('#ffffff')); crav.rotation.x = Math.PI; crav.position.set(0, 1.75, .45); g.add(crav);
    const head = sph(.55, skin); head.position.y = 2.35; g.add(head);
    const nose = sph(.12, skin); nose.position.set(0, 2.3, .55); g.add(nose);
    for (const s of [-1, 1]) { const e = sph(.07, mat('#1a1a1a')); e.position.set(s * .2, 2.45, .5); g.add(e); }
    if (isM) {
      const wig = mat('#f5f2ea', { roughness: .8 });
      const top = sph(.58, wig); top.scale.set(1, .6, 1); top.position.set(0, 2.62, -.05); g.add(top);
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const curl = new THREE.Mesh(new THREE.TorusGeometry(.13, .07, 6, 12), wig); curl.position.set(s * .56, 2.4 - k * .22, -.05); curl.rotation.y = Math.PI / 2; g.add(curl); }
      const tail = sph(.14, wig); tail.position.set(0, 2.15, -.6); g.add(tail);
      const bow = new THREE.Mesh(new THREE.BoxGeometry(.3, .12, .05), mat('#1a1a1a')); bow.position.set(0, 2.15, -.68); g.add(bow);
      const smile = new THREE.Mesh(new THREE.TorusGeometry(.13, .03, 6, 12, Math.PI), mat('#8a2a2a')); smile.position.set(0, 2.15, .5); smile.rotation.z = Math.PI; g.add(smile);
    } else {
      const hair = mat('#a9a9a9', { roughness: 1, flatShading: true });
      const R = rng(1770);
      for (let i = 0; i < 22; i++) {
        const a = R() * Math.PI * 2, el = R() * 1.1;
        const c = new THREE.Mesh(new THREE.ConeGeometry(.13, .45, 5), hair);
        const dir = new V3(Math.cos(a) * Math.cos(el), Math.sin(el) + .2, Math.sin(a) * Math.cos(el) - .25).normalize();
        c.position.set(0, 2.45, -.05).addScaledVector(dir, .55); c.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir); g.add(c);
      }
      const brow = new THREE.Mesh(new THREE.BoxGeometry(.5, .07, .07), mat('#555')); brow.position.set(0, 2.58, .5); brow.rotation.z = .05; g.add(brow);
      const mouth = new THREE.Mesh(new THREE.BoxGeometry(.22, .04, .04), mat('#6a2a2a')); mouth.position.set(0, 2.14, .53); g.add(mouth);
    }
    const sh = new THREE.Group(); sh.position.set(.62, 1.65, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.12, .55, 4, 8), coat); arm.position.y = -.35; sh.add(arm);
    const baton = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .7, 5), mat('#ffffff', { emissive: '#fff4cc' })); baton.position.set(0, -.75, .3); baton.rotation.x = Math.PI / 2.5; sh.add(baton);
    sh.rotation.x = -.6; g.add(sh); anim.conductArm = sh;
    // music stand
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.2, 6), mat('#333')); st.position.set(-.3, .6, 1.1); g.add(st);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(.7, .5, .04), mat('#5a3a20')); desk.position.set(-.3, 1.25, 1.05); desk.rotation.x = -.5; g.add(desk);
  }
  g.userData.anim = anim;
  return g;
}
function buildKiosk(color) {
  const g = new THREE.Group(); const c = new THREE.Color(color);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, .35, 24), mat('#20263a', { metalness: .6, roughness: .3 })); base.position.y = .17; g.add(base);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 3.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  beam.position.y = 1.9; g.add(beam);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.45), mat(color, { emissive: color, emissiveIntensity: 1.1, flatShading: true })); gem.position.y = 2.6; g.add(gem);
  for (let i = 0; i < 2; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.8 + i * .2, .03, 6, 32), new THREE.MeshBasicMaterial({ color: c })); r.rotation.x = Math.PI / 2; r.position.y = 1.2 + i * 1.3; g.add(r); }
  const glow = sprite(glowTex('#' + c.getHexString()), 4, .6); glow.position.y = 2.6; g.add(glow);
  g.userData.anim = { gem };
  return g;
}

/* ---------------- ship ---------------- */
function buildShip() {
  const g = new THREE.Group();
  const white = mat('#eef0f5', { metalness: .5, roughness: .3 }), gold = mat('#D8C38A', { metalness: .8, roughness: .25, emissive: '#2e2410' });
  const body = new THREE.Mesh(new THREE.ConeGeometry(.9, 4.4, 18), white); body.rotation.x = -Math.PI / 2; g.add(body);
  const cock = sph(.62, mat('#1F2F5C', { metalness: .9, roughness: .05, emissive: '#3b5aa8', emissiveIntensity: .35 })); cock.scale.set(1, .7, 1.7); cock.position.set(0, .42, -.2); g.add(cock);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(4.6, .12, 1.5), gold); wing.position.set(0, -.12, 1); g.add(wing);
  for (const s of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(.3, .5, 1.2), mat('#7B1E2B', { metalness: .4 })); tip.position.set(s * 2.3, .05, 1.1); g.add(tip);
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(.28, .34, 1.1, 14), white); eng.rotation.x = Math.PI / 2; eng.position.set(s * .9, -.1, 1.9); g.add(eng);
  }
  const fin = new THREE.Mesh(new THREE.BoxGeometry(.1, .9, 1.1), gold); fin.position.set(0, .55, 1.5); g.add(fin);
  const flames = [];
  for (const s of [-1, 1]) {
    const f = sprite(glowTex('#ffd98a'), 1.6, .9); f.position.set(s * .9, -.1, 2.6); g.add(f); flames.push(f);
    const f2 = sprite(glowTex('#7fc4ff'), 1.0, .9); f2.position.set(s * .9, -.1, 2.5); g.add(f2); flames.push(f2);
  }
  g.userData.flames = flames;
  return g;
}
function buildUFO(variant) {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.6, .55, 28), mat(variant ? '#c9b6ff' : '#bfe9d8', { metalness: .8, roughness: .25 })); g.add(disc);
  const under = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.2, .35, 28), mat('#6e7a90', { metalness: .7 })); under.position.y = -.42; g.add(under);
  const lights = ['#ff6ad5', '#ffe066', '#5fe3ff', '#9dff8a'];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const l = sph(.12, mat(lights[i % 4], { emissive: lights[i % 4], emissiveIntensity: 2 })); l.position.set(Math.cos(a) * 2.35, -.15, Math.sin(a) * 2.35); g.add(l); }
  const alien = new THREE.Group();
  const head = sph(.55, mat(variant ? '#ff9ad5' : '#7dff9a', { roughness: .4 })); alien.add(head);
  const n = variant ? 1 : 3;
  for (let i = 0; i < n; i++) { const e = eye(n === 1 ? .28 : .16); e.position.set((i - (n - 1) / 2) * .3, .1, .42); alien.add(e); }
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .5, 6), mat('#333')); ant.position.y = .7; alien.add(ant);
  const tip = sph(.09, mat('#ffe066', { emissive: '#ffe066', emissiveIntensity: 2 })); tip.position.y = .98; alien.add(tip);
  alien.position.y = .65; g.add(alien);
  const dome = sph(1.0, new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: .28, metalness: .2, roughness: .05 })); dome.scale.set(1, .85, 1); dome.position.y = .55; g.add(dome);
  const beam = sprite(glowTex('#9ff5ff'), 4, .35); beam.position.y = -.9; g.add(beam);
  return g;
}

/* ================= SPACE SCENE ================= */
const space = new THREE.Scene();
space.background = new THREE.Color('#05060f');
space.fog = new THREE.FogExp2('#070a18', 0.0016);
const spaceStars = starfield(space);
space.add(new THREE.AmbientLight('#4a5578', .7));
space.add(new THREE.HemisphereLight('#bcd4ff', '#3a2a18', .5));
const sun = new THREE.DirectionalLight('#fff1d6', 2.0); sun.position.set(120, 90, 80); space.add(sun);
const galaxy = sprite(galaxyTex, 900, .85); galaxy.position.set(60, 140, -1300); space.add(galaxy);
[['#ff7ac0', -500, 60, -900, 700], ['#6fa8ff', -700, -80, -500, 600], ['#c9a0ff', 600, 40, -700, 650], ['#ffcc80', 700, -60, -300, 500]].forEach(n => {
  const s = sprite(glowTex(n[0]), n[4], .16); s.position.set(n[1], n[2], n[3]); space.add(s);
});
const spaceMist = makeMist(space, LOW ? 110 : 260, 160, 26, .07);

const planets = DATA.map((p, i) => {
  const g = new THREE.Group(); g.position.fromArray(p.pos);
  const m = new THREE.Mesh(new THREE.SphereGeometry(p.r, LOW ? 32 : 64, LOW ? 20 : 40), mat('#ffffff', { map: planetTex(p, i * 97 + 3), roughness: .75, emissive: p.color, emissiveIntensity: .06 }));
  g.add(m);
  const glow = sprite(glowTex(p.color), p.r * 3.6, .55); g.add(glow);
  if (p.ring) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(p.r * 1.35, p.r * 2.1, 64), new THREE.MeshBasicMaterial({ map: ringTex(p.color), transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5 }));
    ring.rotation.x = Math.PI / 2.4; ring.rotation.y = .3; g.add(ring);
  }
  // holographic satellites (small floating icons)
  const sats = [];
  for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(p.r * .09), mat(p.color, { emissive: p.color, emissiveIntensity: 1.2, flatShading: true })); g.add(s); sats.push(s); }
  space.add(g);
  return { data: p, group: g, mesh: m, sats, pos: g.position };
});

const ship = buildShip(); space.add(ship);
const S = { pos: new V3(0, 0, 34), yaw: 0, vel: new V3(), bank: 0 };

/* UFO fly-bys */
let ufos = [], nextUfo = 6;
function spawnUfo() {
  const u = buildUFO(Math.random() < .5 ? 1 : 0);
  const fwd = new V3(-Math.sin(S.yaw), 0, -Math.cos(S.yaw)), right = new V3(Math.cos(S.yaw), 0, -Math.sin(S.yaw));
  const dir = Math.random() < .5 ? 1 : -1;
  const start = S.pos.clone().addScaledVector(fwd, 28 + Math.random() * 16).addScaledVector(right, -70 * dir).add(new V3(0, 4 + Math.random() * 8, 0));
  const end = start.clone().addScaledVector(right, 140 * dir).add(new V3(0, (Math.random() - .5) * 10, 0));
  u.position.copy(start); u.scale.setScalar(1.7); space.add(u);
  ufos.push({ obj: u, start, end, t: 0, dur: 8 + Math.random() * 4 });
}

/* ================= SURFACE SCENE ================= */
let surf = null; // {scene, planet, player, interact[], mist, ...}
function groundH(x, z) {
  const d = Math.hypot(x, z), flat = Math.min(1, Math.max(0, (d - 7) / 10));
  return (Math.sin(x * .11) * Math.cos(z * .09) * 1.1 + Math.sin(x * .29 + z * .21) * .35) * flat;
}
function buildSurface(pl) {
  const p = pl.data;
  const scene = new THREE.Scene();
  const sky = new THREE.Color(p.accent).multiplyScalar(.18);
  scene.background = sky; scene.fog = new THREE.Fog(sky, 35, 120);
  starfield(scene);
  const gs = sprite(galaxyTex, 500, .6); gs.position.set(-120, 160, -380); scene.add(gs);
  const moon = sprite(glowTex(p.side === 'gold' ? '#8fd3ff' : '#f5cd73'), 90, .5); moon.position.set(140, 90, -260); scene.add(moon);
  scene.add(new THREE.HemisphereLight('#ffffff', p.ground, 1.1));
  const dl = new THREE.DirectionalLight('#fff1d6', 2.0); dl.position.set(30, 50, 20); scene.add(dl);
  // ground
  const geo = new THREE.CircleGeometry(90, LOW ? 56 : 110, 0, Math.PI * 2); geo.rotateX(-Math.PI / 2);
  const posA = geo.attributes.position, cols = new Float32Array(posA.count * 3);
  const c1 = new THREE.Color(p.ground), c2 = new THREE.Color(p.color), cc = new THREE.Color();
  for (let i = 0; i < posA.count; i++) {
    const x = posA.getX(i), z = posA.getZ(i); posA.setY(i, groundH(x, z));
    cc.copy(c1).lerp(c2, (Math.sin(x * .2) * Math.cos(z * .17) + 1) * .22); cols.set([cc.r, cc.g, cc.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geo.computeVertexNormals();
  scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .95 })));
  // decorations
  const R = rng(p.id.length * 131 + 7);
  const decoMat = mat(p.accent, { flatShading: true, roughness: .8 }), crystal = mat(p.color, { emissive: p.color, emissiveIntensity: .7, flatShading: true });
  const nDeco = LOW ? 26 : 55;
  for (let i = 0; i < nDeco; i++) {
    const a = R() * Math.PI * 2, d = 18 + R() * 60, x = Math.cos(a) * d, z = Math.sin(a) * d;
    let o;
    if (p.side === 'abundance' && R() < .6) { // flowers
      o = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.4, 5), mat('#5fbf7a')); st.position.y = .7; o.add(st);
      const fl = sph(.4, mat(R() < .5 ? '#ff9ad5' : '#e3a8ff', { emissive: '#ff8fc8', emissiveIntensity: .4 })); fl.position.y = 1.5; o.add(fl);
    } else if (p.side === 'comic' && R() < .5) { // candy mushrooms
      o = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(.25, .35, 1.2, 8), mat('#fff6e0')); st.position.y = .6; o.add(st);
      const cap = sph(.9, mat(['#ff5aa5', '#ffd23f', '#5ad1ff'][Math.floor(R() * 3)])); cap.scale.y = .55; cap.position.y = 1.3; o.add(cap);
    } else if (p.side === 'composer' && R() < .5) { // floating notes / columns
      o = new THREE.Group();
      if (R() < .5) { const col = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 4, 12), mat('#e9e4d8')); col.position.y = 2; o.add(col); }
      else { const h = sph(.35, mat('#D8C38A', { emissive: '#D8C38A', emissiveIntensity: .6 })); h.scale.set(1.3, 1, 1); h.position.y = 2.5; o.add(h); const s = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.4, .08), h.material); s.position.set(.4, 3.2, 0); o.add(s); o.userData.float = true; }
    } else if (R() < .35) {
      o = new THREE.Mesh(new THREE.OctahedronGeometry(.5 + R() * 1.1), crystal); o.position.y = .8;
    } else {
      o = new THREE.Mesh(new THREE.IcosahedronGeometry(.6 + R() * 1.6, 0), decoMat); o.position.y = .3;
    }
    const wrap = new THREE.Group(); wrap.add(o); wrap.position.set(x, groundH(x, z), z); wrap.rotation.y = R() * 6; scene.add(wrap);
  }
  // landing pad + parked ship
  const pad = new THREE.Mesh(new THREE.RingGeometry(2.4, 3, 40), new THREE.MeshBasicMaterial({ color: '#D8C38A', side: THREE.DoubleSide, transparent: true, opacity: .8 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(-4, .05, 3); scene.add(pad);
  const parked = buildShip(); parked.position.set(-4, 1.2, 3); parked.rotation.y = .8; scene.add(parked);
  // stations
  const interact = []; const st = p.stations;
  st.forEach((s, i) => {
    const a = -Math.PI / 2 + (i - (st.length - 1) / 2) * (st.length > 2 ? .75 : 1.0);
    const d = 11 + (i % 2) * 2;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const obj = s.kind === 'char' ? buildChar(s.char) : buildKiosk(p.color);
    obj.position.set(x, groundH(x, z), z); obj.lookAt(0, obj.position.y, 0); scene.add(obj);
    interact.push({ s, obj, pos: obj.position, r: s.kind === 'char' ? 3.6 : 3.2, label: s.title, kind: s.kind });
  });
  // extra wandering fluffs on the comic planet + a parked UFO
  const wanderers = [];
  if (p.side === 'comic') {
    for (let i = 0; i < (LOW ? 6 : 10); i++) {
      const f = buildChar('fluff'); const a = R() * 6.28, d = 6 + R() * 18; f.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); scene.add(f);
      wanderers.push({ obj: f, tgt: new V3(), t: 0 });
    }
    const u = buildUFO(1); u.position.set(8, 6, 6); scene.add(u); wanderers.push({ obj: u, ufo: true });
  }
  const player = buildHero(G.hero || 'leo'); player.position.set(0, groundH(0, 4), 4); scene.add(player);
  const mist = makeMist(scene, LOW ? 60 : 140, 70, 9, .08);
  return { scene, planet: pl, player, jy: 0, vy: 0, abT: 0, abCd: 0, parked, yaw: Math.PI, interact, wanderers, mist, active: null, intro: reduce ? 1 : 0 };
}
function disposeScene(sc) {
  sc.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map && m.map !== dotTex && m.map !== mistTex && m.map !== galaxyTex) m.map.dispose(); m.dispose(); }); }
  });
}

/* ================= INPUT ================= */
const keys = {};
const joy = { x: 0, y: 0 };
addEventListener('keydown', e => {
  if (UI.isListOpen() || !G.started) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;
  const k = e.key.toLowerCase();
  if (G.selecting) {
    if (k === 'arrowleft' || k === 'a') { selNav(-1); e.preventDefault(); }
    else if (k === 'arrowright' || k === 'd') { selNav(1); e.preventDefault(); }
    else if ((k === 'enter' || k === ' ') && tag !== 'button') { selConfirm(); e.preventDefault(); }
    else if (k === 'escape') selCancel();
    return;
  }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keys[k] = true;
  if (k === 'e' || (k === 'enter' && tag !== 'button' && tag !== 'a')) action();
  if (k === ' ') { if (UI.conductActive()) UI.conduct(); else jump(); }
  if (k === 'q' || k === 'f') ability();
  if (k === 'h') openSelect();
  if (k === 't' && G.mode === 'surface') takeOff();
  if (k === 'v') toggleView();
  if (k === 'escape') UI.closePanel();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
function axis() {
  let x = 0, y = 0;
  if (keys['arrowleft'] || keys['a']) x -= 1; if (keys['arrowright'] || keys['d']) x += 1;
  if (keys['arrowup'] || keys['w']) y += 1; if (keys['arrowdown'] || keys['s']) y -= 1;
  x += joy.x; y += joy.y;
  return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
}
// thumb joystick
(function () {
  const pad = document.getElementById('stick'), knob = pad.querySelector('.knob');
  let id = null, cx = 0, cy = 0; const R = 46;
  function set(px, py) {
    let dx = px - cx, dy = py - cy; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; joy.x = dx / R; joy.y = -dy / R;
    if (Math.abs(joy.x) < .12) joy.x = 0; if (Math.abs(joy.y) < .12) joy.y = 0;
    if (joy.x || joy.y) G.autopilot = null;
  }
  pad.addEventListener('pointerdown', e => { id = e.pointerId; pad.setPointerCapture(id); const r = pad.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; set(e.clientX, e.clientY); e.preventDefault(); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === id) set(e.clientX, e.clientY); });
  const end = e => { if (e.pointerId !== id) return; id = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
})();

/* ================= GAME STATE ================= */
const G = { started: false, mode: 'space', view: 'chase', autopilot: null, near: null, landing: null, time: 0 };
window.RB = G; // debug hooks for testing

function toggleView() { if (G.mode !== 'space') return; G.view = G.view === 'chase' ? 'cockpit' : 'chase'; UI.setView(G.view); }
function nearestPlanet() {
  let best = null, bd = 1e9;
  for (const pl of planets) { const d = Math.hypot(S.pos.x - pl.pos.x, S.pos.z - pl.pos.z) - pl.data.r; if (d < bd) { bd = d; best = pl; } }
  return { pl: best, d: bd };
}
function action() {
  if (G.mode === 'space' && G.near) land(G.near);
  else if (G.mode === 'surface') {
    const it = surf && surf.near; if (it) openStation(it); else UI.toast('Walk up to a station or figure');
  }
}
function flyTo(id) {
  const pl = planets.find(p => p.data.id === id); if (!pl || G.mode !== 'space') return;
  G.autopilot = pl; UI.toast('Autopilot → ' + pl.data.name);
}
function land(pl) {
  if (G.landing) return;
  G.autopilot = null; UI.closePanel();
  const dir = S.pos.clone().sub(pl.pos); dir.y = 0; dir.normalize();
  G.landing = { pl, t: 0, from: S.pos.clone(), to: pl.pos.clone().addScaledVector(dir, pl.data.r + .6), camFrom: camera.position.clone() };
  UI.setMode('landing');
  if (reduce) G.landing.t = 1;
}
function enterSurface(pl) {
  surf = buildSurface(pl);
  G.mode = 'surface'; G.landing = null;
  UI.setMode('surface', pl.data);
  UI.say('Landed on ' + pl.data.name + '. Walk to the glowing stations' + (pl.data.side === 'comic' || pl.data.side === 'composer' ? ' and the figures' : '') + ' to learn more.', { title: pl.data.name, brief: true });
  camera.position.set(6, 18, 18);
}
function takeOff() {
  if (G.mode !== 'surface') return;
  UI.closePanel(); UI.stopMusic();
  const pl = surf.planet;
  UI.fade(true);
  setTimeout(() => {
    disposeScene(surf.scene); surf = null;
    const dir = S.pos.clone().sub(pl.pos); dir.y = 0; if (dir.lengthSq() < .01) dir.set(0, 0, 1); dir.normalize();
    S.pos.copy(pl.pos).addScaledVector(dir, pl.data.r + 20); S.pos.y = 0;
    S.yaw = Math.atan2(-dir.x, -dir.z); // face away from planet
    S.vel.set(-Math.sin(S.yaw), 0, -Math.cos(S.yaw)).multiplyScalar(14);
    G.mode = 'space'; UI.setMode('space'); UI.fade(false);
    camera.position.copy(S.pos).add(new V3(0, 6, 0));
  }, reduce ? 10 : 500);
}
function openStation(it) {
  if (!surf) return;
  surf.active = it;
  UI.openPanel(it.s, surf.planet.data, {
    onConduct: () => { const a = it.obj.userData.anim; if (a && a.conductArm) a.conductArm.userData.kick = 1; },
  });
}
G.flyTo = flyTo; G.land = id => { const pl = planets.find(p => p.data.id === id); if (pl) land(pl); };
G.takeOff = takeOff; G.spawnUfo = spawnUfo; G.action = action; G.toggleView = toggleView;
G.teleport = id => { const pl = planets.find(p => p.data.id === id); if (!pl) return; S.pos.set(pl.pos.x, 0, pl.pos.z + pl.data.r + 13); S.yaw = 0; S.vel.set(0, 0, 0); camera.position.copy(S.pos).add(new V3(0, 5, 14)); };
G.walkTo = i => { if (!surf) return; const it = surf.interact[i]; const p = it.pos.clone(); const dir = p.clone().normalize(); surf.player.position.copy(p).addScaledVector(dir, -3.1); surf.yaw = Math.atan2(dir.x, dir.z); };
G.start = () => { G.started = true; UI.setMode('space'); };
UI.bindGame(G);

/* ================= LABELS ================= */
const labelLayer = document.getElementById('labels');
let labels = [];
function setLabels(list) {
  labelLayer.innerHTML = ''; labels = list.map(l => {
    const el = document.createElement(l.onClick ? 'button' : 'div'); el.className = 'plabel ' + (l.cls || ''); el.innerHTML = l.html;
    if (l.onClick) { el.type = 'button'; el.addEventListener('click', l.onClick); }
    labelLayer.appendChild(el); return Object.assign({ el }, l);
  });
}
const tmp = new V3();
function updateLabels() {
  const w = innerWidth, h = innerHeight;
  for (const l of labels) {
    tmp.copy(l.pos()).project(camera);
    const vis = tmp.z < 1 && tmp.z > -1 && Math.abs(tmp.x) < 1.15 && Math.abs(tmp.y) < 1.15;
    if (!vis) { l.el.style.display = 'none'; continue; }
    l.el.style.display = ''; l.el.style.transform = `translate(-50%,-100%) translate(${(tmp.x * .5 + .5) * w}px,${(-tmp.y * .5 + .5) * h}px)`;
    if (l.dist) l.el.style.opacity = Math.max(.35, Math.min(1, 1.6 - l.dist() / 220)).toFixed(2);
  }
}
function spaceLabels() {
  setLabels(planets.map(pl => ({
    html: `<span class="dot"></span>${pl.data.name}`, cls: 's-' + pl.data.side,
    pos: () => tmp.copy(pl.pos).add(new V3(0, pl.data.r * 1.25 + 2, 0)),
    dist: () => S.pos.distanceTo(pl.pos), onClick: () => flyTo(pl.data.id)
  })));
}
function surfaceLabels() {
  setLabels(surf.interact.map(it => ({
    html: it.label, cls: 'st ' + 's-' + surf.planet.data.side,
    pos: () => tmp.copy(it.pos).add(new V3(0, it.kind === 'char' ? 4.2 : 3.8, 0)), onClick: null
  })));
}

/* ================= MINIMAP ================= */
const mm = document.getElementById('minimap'), mctx = mm.getContext('2d');
const MMS = 0.42;
function drawMinimap() {
  const W = mm.width, H = mm.height; mctx.clearRect(0, 0, W, H);
  mctx.save(); mctx.translate(W / 2, H / 2);
  mctx.strokeStyle = 'rgba(216,195,138,.35)'; mctx.beginPath(); mctx.arc(0, 0, W / 2 - 2, 0, 7); mctx.stroke();
  const cx = S.pos.x, cz = S.pos.z;
  for (const pl of planets) {
    const x = (pl.pos.x - cx) * MMS, y = (pl.pos.z - cz) * MMS; const d = Math.hypot(x, y), lim = W / 2 - 6;
    const k = d > lim ? lim / d : 1;
    mctx.fillStyle = pl.data.color; mctx.globalAlpha = k < 1 ? .5 : 1;
    mctx.beginPath(); mctx.arc(x * k, y * k, Math.max(2.5, pl.data.r * MMS * .7), 0, 7); mctx.fill();
  }
  mctx.globalAlpha = 1; mctx.rotate(-S.yaw);
  mctx.fillStyle = '#ffffff'; mctx.beginPath(); mctx.moveTo(0, -7); mctx.lineTo(5, 6); mctx.lineTo(-5, 6); mctx.closePath(); mctx.fill();
  mctx.restore();
}

/* ================= HERO: effects, select, jump ================= */
let bursts = [];
function makeBurst(scene, pos, hex, kind) {
  const n = LOW ? 28 : 56, col = new THREE.Color(hex);
  const geo = new THREE.BufferGeometry(); const arr = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: kind === 'petals' ? 1.0 : .8, map: dotTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  pts.frustumCulled = false; scene.add(pts);
  const o = pos.clone(); const P = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, rise = kind === 'flow' || kind === 'petals';
    P.push({ a, sp: rise ? .8 + Math.random() * 1.6 : 3 + Math.random() * 5, up: rise ? 2 + Math.random() * 3 : 1 + Math.random() * 4, w: kind === 'flow' ? 2.5 : 0 });
  }
  let ring = null;
  if (kind === 'roar' || kind === 'shock' || kind === 'beep' || kind === 'spark') {
    ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1.0, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.rotation.x = -Math.PI / 2; ring.position.copy(o).add(new V3(0, .15, 0)); scene.add(ring);
  }
  let flash = null;
  if (kind === 'flash') { flash = sprite(glowTex(hex), 6, .9); flash.position.copy(o).add(new V3(0, 1.4, 0)); scene.add(flash); }
  const b = { scene, pts, ring, flash, t: 0, dur: 1.5, update(dt) {
    this.t += dt; const t = this.t, k = t / this.dur;
    for (let i = 0; i < n; i++) {
      const p = P[i], a = p.a + p.w * t, r = p.sp * Math.min(t, .9);
      arr[i * 3] = o.x + Math.cos(a) * r; arr[i * 3 + 1] = o.y + 1 + p.up * t - 4 * t * t * (kind === 'flow' || kind === 'petals' ? .1 : 1); arr[i * 3 + 2] = o.z + Math.sin(a) * r;
    }
    geo.attributes.position.needsUpdate = true; pts.material.opacity = Math.max(0, 1 - k);
    if (ring) { const s = 1 + t * 7; ring.scale.set(s, s, 1); ring.material.opacity = Math.max(0, .9 * (1 - k)); }
    if (flash) { flash.scale.setScalar(6 + t * 10); flash.material.opacity = Math.max(0, .9 * (1 - k * 1.5)); }
    return t < this.dur;
  }, dispose() { scene.remove(pts); geo.dispose(); pts.material.dispose(); if (ring) { scene.remove(ring); ring.geometry.dispose(); ring.material.dispose(); } if (flash) { scene.remove(flash); flash.material.dispose(); } } };
  bursts.push(b); return b;
}
function updateBursts(dt) { bursts = bursts.filter(b => { if (b.update(dt)) return true; b.dispose(); return false; }); }
function jump() {
  if (G.mode !== 'surface' || !surf || surf.intro < 1 || G.selecting) return;
  if (surf.jy <= .001) { surf.vy = 8.5; }
}
function ability() {
  if (G.mode !== 'surface' || !surf || surf.intro < 1 || G.selecting || surf.abCd > 0) return;
  surf.abCd = 1.4; surf.abT = .001;
  makeBurst(surf.scene, surf.player.position, surf.player.userData.color, surf.player.userData.kind);
}
function swapPlayer() {
  if (!surf) return; const old = surf.player, nu = buildHero(G.hero || 'leo');
  nu.position.copy(old.position); nu.rotation.copy(old.rotation); surf.scene.add(nu); surf.scene.remove(old); disposeScene(old); surf.player = nu;
}
let pv = null;
function buildPreview() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#070a18'); scene.fog = new THREE.Fog('#070a18', 14, 40);
  starfield(scene);
  scene.add(new THREE.HemisphereLight('#bcd4ff', '#3a2a18', .9));
  const key = new THREE.DirectionalLight('#fff1d6', 2.4); key.position.set(4, 7, 6); scene.add(key);
  const rim = new THREE.PointLight('#ffffff', 40, 20); rim.position.set(-4, 3, -4); scene.add(rim);
  const ped = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, .3, 40), mat('#1a2140', { metalness: .6, roughness: .35 })); base.position.y = -.15; ped.add(base);
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.55, .05, 8, 64), mat('#D8C38A', { emissive: '#D8C38A', emissiveIntensity: .8 })); r1.rotation.x = Math.PI / 2; r1.position.y = .02; ped.add(r1);
  const gl = sprite(glowTex('#D8C38A'), 9, .35); gl.position.y = .2; ped.add(gl);
  scene.add(ped);
  const mist = makeMist(scene, LOW ? 40 : 90, 24, 5, .09);
  pv = { scene, rim, gl, hero: null, mist, t: 0, next: 1.6, spin: 0 };
  return pv;
}
function showPreviewHero(i) {
  if (!pv) buildPreview();
  if (pv.hero) { pv.scene.remove(pv.hero); disposeScene(pv.hero); }
  const h = HEROES[i]; pv.hero = buildHero(h.id); pv.hero.position.set(0, 0, 0); pv.scene.add(pv.hero);
  pv.rim.color.set(h.color); pv.gl.material.color.set(h.color); pv.next = 1.2; pv.ab = 0;
}
function updatePreview(dt, t) {
  pv.spin += dt * .7; pv.hero.rotation.y = pv.spin;
  pv.next -= dt; if (pv.next <= 0) { pv.next = 4.5; pv.ab = .001; makeBurst(pv.scene, new V3(0, 0, 0), pv.hero.userData.color, pv.hero.userData.kind); }
  if (pv.ab > 0) { pv.ab += dt / .9; if (pv.ab >= 1) pv.ab = 0; }
  pv.hero.userData.tick(dt, t, { speed: 0, ab: pv.ab });
  updateBursts(dt); pv.mist.update(dt, new V3(0, 2, 0));
  const portrait = innerHeight > innerWidth * 1.05;
  if (portrait) { camera.position.set(0, 2.2, 8.6); camera.up.set(0, 1, 0); camera.lookAt(0, .75, 0); }
  else { camera.position.set(-2.4, 2.0, 5.2); camera.up.set(0, 1, 0); camera.lookAt(-2.4, 1.2, 0); }
}
function openSelect() {
  if (G.selecting || !G.started || G.landing || (G.mode !== 'space' && G.mode !== 'surface') || (G.mode === 'surface' && surf && surf.intro < 1)) return;
  G.selecting = true; document.body.classList.add('selecting'); UI.closePanel(); UI.stopMusic();
  G.selIdx = Math.max(0, HEROES.findIndex(h => h.id === (G.hero || 'leo')));
  for (const k in keys) keys[k] = false;
  bursts.forEach(b => b.dispose()); bursts = [];
  showPreviewHero(G.selIdx); UI.showSelect(true, G.selIdx);
}
function selSet(i) { G.selIdx = (i + HEROES.length) % HEROES.length; showPreviewHero(G.selIdx); UI.showSelect(true, G.selIdx); }
function selNav(d) { selSet(G.selIdx + d); }
function closeSelect() {
  G.selecting = false; document.body.classList.remove('selecting'); UI.showSelect(false);
  bursts.forEach(b => b.dispose()); bursts = [];
  if (pv && pv.hero) { pv.scene.remove(pv.hero); disposeScene(pv.hero); pv.hero = null; }
}
function selConfirm() {
  const h = HEROES[G.selIdx]; G.hero = h.id;
  try { localStorage.setItem('rb-hero', h.id); } catch (e) {}
  closeSelect(); if (surf) swapPlayer(); UI.toast('Held gewählt: ' + h.name);
  if (surf) setTimeout(ability, 350);
}
function selCancel() { closeSelect(); }
try { const sv = localStorage.getItem('rb-hero'); if (sv && HEROES.some(h => h.id === sv)) G.hero = sv; } catch (e) {}
G.openSelect = openSelect; G.selSet = selSet; G.selNav = selNav; G.selConfirm = selConfirm; G.selCancel = selCancel; G.jump = jump; G.ability = ability;

/* ================= LOOP ================= */
const clock = new THREE.Clock();
const camTarget = new V3(), look = new V3();
function angleDiff(a, b) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
let lastMode = null;

function updateSpace(dt, t) {
  let { x: turn, y: thrust } = axis();
  if (turn || thrust) G.autopilot = null;
  if (G.autopilot) {
    const tp = G.autopilot.pos; const want = Math.atan2(-(tp.x - S.pos.x), -(tp.z - S.pos.z));
    const da = angleDiff(want, S.yaw); turn = Math.max(-1, Math.min(1, -da * 2));
    const dist = Math.hypot(tp.x - S.pos.x, tp.z - S.pos.z) - G.autopilot.data.r;
    thrust = dist > 11 ? (Math.abs(da) < .8 ? 1 : .2) : 0;
    if (dist <= 11.5 && S.vel.length() < 3) G.autopilot = null;
    if (dist < 16) S.vel.multiplyScalar(Math.exp(-2.5 * dt));
  }
  S.yaw -= turn * 1.7 * dt;
  const fwd = new V3(-Math.sin(S.yaw), 0, -Math.cos(S.yaw));
  S.vel.addScaledVector(fwd, thrust * 30 * dt);
  // steer velocity toward heading (arcade feel)
  const sp = S.vel.length(); if (sp > .01) { const vd = S.vel.clone().normalize().lerp(thrust >= 0 ? fwd : fwd.clone().negate(), Math.min(1, dt * 2.2)).normalize(); S.vel.copy(vd.multiplyScalar(sp)); }
  S.vel.multiplyScalar(Math.exp(-(thrust ? .35 : .9) * dt));
  if (S.vel.length() > 40) S.vel.setLength(40);
  S.pos.addScaledVector(S.vel, dt);
  const lim = 230, r = Math.hypot(S.pos.x, S.pos.z + 70); if (r > lim) { const n = new V3(S.pos.x, 0, S.pos.z + 70).normalize(); S.pos.addScaledVector(n, -(r - lim)); S.vel.addScaledVector(n, -S.vel.dot(n) * 1.5); }
  for (const pl of planets) { // soft collision
    const d = new V3(S.pos.x - pl.pos.x, 0, S.pos.z - pl.pos.z); const L = d.length(), min = pl.data.r + 3;
    if (L < min) { d.normalize(); S.pos.addScaledVector(d, min - L); S.vel.addScaledVector(d, -Math.min(0, S.vel.dot(d))); }
  }
  S.bank += (-turn * .55 - S.bank) * Math.min(1, dt * 4);
  ship.position.copy(S.pos); ship.position.y += Math.sin(t * 1.6) * .25;
  ship.rotation.set(-thrust * .06, S.yaw, S.bank, 'YXZ');
  const fl = .7 + Math.max(0, thrust) * 1.2 + Math.sin(t * 40) * .08;
  ship.userData.flames.forEach((f, i) => f.scale.setScalar((i % 2 ? 1 : 1.6) * fl));
  // camera
  if (G.view === 'cockpit') {
    ship.visible = false;
    camTarget.copy(S.pos).addScaledVector(fwd, .8).add(new V3(0, .7, 0));
    camera.position.lerp(camTarget, 1 - Math.exp(-14 * dt));
    look.copy(S.pos).addScaledVector(fwd, 30).add(new V3(0, .3, 0));
    camera.up.set(Math.sin(S.bank) * .3 * Math.cos(S.yaw), 1, -Math.sin(S.bank) * .3 * Math.sin(S.yaw)).normalize();
  } else {
    ship.visible = true; camera.up.set(0, 1, 0);
    camTarget.copy(S.pos).addScaledVector(fwd, -13 - S.vel.length() * .08).add(new V3(0, 4.6, 0));
    camera.position.lerp(camTarget, 1 - Math.exp(-(reduce ? 20 : 4.5) * dt));
    look.copy(S.pos).addScaledVector(fwd, 9).add(new V3(0, 1, 0));
  }
  camera.lookAt(look);
  // planets
  planets.forEach((pl, i) => {
    pl.mesh.rotation.y += dt * .05;
    pl.sats.forEach((s, k) => { const a = t * .4 + k * 2.1 + i; s.position.set(Math.cos(a) * pl.data.r * 1.55, Math.sin(a * 1.3) * pl.data.r * .4, Math.sin(a) * pl.data.r * 1.55); s.rotation.y += dt; });
  });
  // near / landing prompt
  const n = nearestPlanet();
  G.near = n.d < 15 ? n.pl : null;
  UI.setNear(G.near ? G.near.data : null);
  // ufos
  if (!reduce) {
    nextUfo -= dt; if (nextUfo <= 0) { spawnUfo(); nextUfo = 14 + Math.random() * 12; }
    ufos = ufos.filter(u => {
      u.t += dt / u.dur; if (u.t >= 1) { space.remove(u.obj); disposeScene(u.obj); return false; }
      u.obj.position.lerpVectors(u.start, u.end, u.t); u.obj.position.y += Math.sin(u.t * 18) * .8;
      u.obj.rotation.y += dt * 2; u.obj.rotation.z = Math.sin(u.t * 9) * .25; return true;
    });
  }
  spaceMist.update(dt, camera.position);
  spaceStars.position.copy(camera.position).multiplyScalar(.9);
  drawMinimap();
}

function updateLanding(dt, t) {
  const L = G.landing; L.t = Math.min(1, L.t + dt / 2.0);
  const e = L.t < .5 ? 2 * L.t * L.t : 1 - Math.pow(-2 * L.t + 2, 2) / 2;
  S.pos.lerpVectors(L.from, L.to, e);
  ship.position.copy(S.pos); ship.visible = true;
  const toP = L.pl.pos.clone().sub(S.pos).normalize();
  ship.lookAt(L.pl.pos); ship.rotateY(Math.PI); ship.scale.setScalar(1 - e * .5);
  const back = toP.clone().multiplyScalar(-1);
  camTarget.copy(S.pos).addScaledVector(back, 10 + (1 - e) * 6).add(new V3(0, 5 - e * 2, 0));
  camera.position.lerp(camTarget, 1 - Math.exp(-5 * dt)); camera.lookAt(L.pl.pos);
  if (L.t > .72 && !L.faded) { L.faded = true; UI.fade(true); }
  if (L.t >= 1) { ship.scale.setScalar(1); enterSurface(L.pl); setTimeout(() => UI.fade(false), 80); }
}

function updateSurface(dt, t) {
  if (surf.intro < 1) { // touchdown animation: ship descends onto the pad, astronaut steps out
    surf.intro = Math.min(1, surf.intro + dt / 2.2);
    const e = 1 - Math.pow(1 - surf.intro, 3);
    surf.parked.position.y = 1.2 + (1 - e) * 26; surf.parked.rotation.y = .8 + (1 - e) * 2.5;
    surf.parked.rotation.z = Math.sin(t * 3) * .05 * (1 - e);
    surf.player.visible = surf.intro > .85;
    camera.position.lerp(new V3(6, 6 + (1 - e) * 10, 16), 1 - Math.exp(-3 * dt)); camera.up.set(0, 1, 0);
    camera.lookAt(surf.parked.position.x, surf.parked.position.y * .7 + .5, surf.parked.position.z);
    surf.mist.update(dt, camera.position);
    return;
  }
  const P = surf.player; const { x: turn, y: fwdIn } = axis();
  surf.yaw -= turn * 2.6 * dt;
  const f = new V3(Math.sin(surf.yaw), 0, Math.cos(surf.yaw));
  const speed = fwdIn * (fwdIn > 0 ? (keys['shift'] ? 11 : 7) : 4);
  P.position.addScaledVector(f, speed * dt);
  const d = Math.hypot(P.position.x, P.position.z); if (d > 75) P.position.multiplyScalar(75 / d);
  for (const it of surf.interact) { const v = new V3(P.position.x - it.pos.x, 0, P.position.z - it.pos.z); const L = v.length(); if (L < 1.6) P.position.addScaledVector(v.normalize(), 1.6 - L); }
  // jump
  surf.vy -= 22 * dt; surf.jy += surf.vy * dt; if (surf.jy <= 0) { surf.jy = 0; surf.vy = 0; }
  P.position.y = groundH(P.position.x, P.position.z) + surf.jy;
  P.rotation.y = surf.yaw;
  // ability progress
  surf.abCd = Math.max(0, surf.abCd - dt);
  if (surf.abT > 0) { surf.abT += dt / .9; if (surf.abT >= 1) surf.abT = 0; }
  P.userData.tick(dt, t, { speed: Math.abs(speed), air: surf.jy > .08, ab: surf.abT });
  updateBursts(dt);
  if (!G.hero && !G.asked) { G.asked = true; openSelect(); return; }
  // camera third person
  const rgt = new V3(-f.z, 0, f.x).multiplyScalar(-1); // screen-right
  camTarget.copy(P.position).addScaledVector(f, -5.8).addScaledVector(rgt, 1.3).add(new V3(0, 4.0, 0));
  camera.position.lerp(camTarget, 1 - Math.exp(-(reduce ? 20 : 5) * dt));
  look.copy(P.position).addScaledVector(f, 5).add(new V3(0, 1.6, 0)); camera.up.set(0, 1, 0); camera.lookAt(look);
  // interactables
  let near = null, nd = 1e9;
  for (const it of surf.interact) {
    const dd = Math.hypot(P.position.x - it.pos.x, P.position.z - it.pos.z);
    if (dd < it.r && dd < nd) { near = it; nd = dd; }
    const a = it.obj.userData.anim || {};
    if (a.gem) { a.gem.rotation.y += dt * 1.5; a.gem.position.y = 2.6 + Math.sin(t * 2) * .15; }
    if (a.bounce) it.obj.children[0].scale.y = .85 + Math.sin(t * 5) * .06;
    if (a.sway) it.obj.rotation.z = Math.sin(t * 1.7) * .08;
    if (a.blink) a.blink.material.emissiveIntensity = (Math.sin(t * 6) > 0) ? 2.5 : .2;
    if (a.roll) { a.roll.rotation.z -= dt * 2; a.roll.position.x = -1.6 + Math.sin(t * .6) * 1.2; }
    if (a.conductArm) {
      const sh = a.conductArm; const playing = UI.isPlaying(it.s.widget);
      sh.userData.kick = Math.max(0, (sh.userData.kick || 0) - dt * 4);
      sh.rotation.x = -.6 + (playing ? Math.sin(t * 7) * .6 : 0) - sh.userData.kick * .8;
      sh.rotation.z = playing ? Math.sin(t * 3.5) * .3 : 0;
    }
    if (it.kind === 'char' && dd < 9) { // face the player
      const want = Math.atan2(P.position.x - it.pos.x, P.position.z - it.pos.z);
      it.obj.rotation.y += angleDiff(want, it.obj.rotation.y) * Math.min(1, dt * 3);
    }
  }
  if (near && surf.near !== near) { surf.near = near; if (surf.active !== near) openStation(near); }
  if (!near) surf.near = null;
  if (surf.active && Math.hypot(P.position.x - surf.active.pos.x, P.position.z - surf.active.pos.z) > 6.5) { surf.active = null; UI.closePanel(); UI.stopMusic(); }
  UI.setNearStation(near ? near.label : null);
  // wanderers
  for (const w of surf.wanderers) {
    if (w.ufo) { w.obj.position.y = 6 + Math.sin(t * 1.3) * .6; w.obj.rotation.y += dt; continue; }
    w.t -= dt; if (w.t <= 0) { const a = Math.random() * 6.28, dd = 5 + Math.random() * 20; w.tgt.set(Math.cos(a) * dd, 0, Math.sin(a) * dd); w.t = 3 + Math.random() * 4; }
    const v = w.tgt.clone().sub(w.obj.position); v.y = 0; if (v.length() > .3) { v.setLength(Math.min(v.length(), 2.2 * dt)); w.obj.position.add(v); w.obj.rotation.y = Math.atan2(v.x, v.z); }
    w.obj.position.y = groundH(w.obj.position.x, w.obj.position.z) + (reduce ? 0 : Math.abs(Math.sin(t * 6 + w.obj.id)) * .5);
  }
  surf.scene.traverse(o => { if (o.userData.float) o.position.y = 2.5 + Math.sin(t * 1.5 + o.parent.position.x) * .4; });
  surf.mist.update(dt, camera.position);
}

function loop() {
  requestAnimationFrame(loop);
  if (document.hidden || UI.isListOpen()) { clock.getDelta(); return; }
  const dt = Math.min(.05, clock.getDelta()); G.time += dt; const t = G.time;
  const mode = G.landing ? 'landing' : G.mode;
  if (mode !== lastMode) { if (mode === 'space') spaceLabels(); else if (mode === 'surface') surfaceLabels(); else setLabels([]); lastMode = mode; }
  if (!G.started) { // idle cinematic before start
    S.yaw = Math.sin(t * .1) * .15; ship.position.copy(S.pos); ship.position.y = Math.sin(t * 1.6) * .25; ship.rotation.set(0, S.yaw, 0);
    camera.position.set(S.pos.x + Math.sin(t * .15) * 6, 4.5, S.pos.z + 14); camera.lookAt(S.pos.x, 1, S.pos.z - 20);
    spaceMist.update(dt, camera.position); renderer.render(space, camera); updateLabels(); return;
  }
  if (G.selecting && pv && pv.hero) { updatePreview(dt, t); renderer.render(pv.scene, camera); return; }
  if (mode === 'landing') { updateLanding(dt, t); renderer.render(space, camera); }
  else if (mode === 'surface' && surf) { updateSurface(dt, t); renderer.render(surf.scene, camera); }
  else { updateSpace(dt, t); renderer.render(space, camera); }
  updateLabels();
}
UI.ready();
loop();
