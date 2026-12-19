// Galaxy Two v7.3 – Echte große 3D-Planetenkugeln mit Hügeln & Topographie, Voll-Umrundung bis zur Rückseite,
// Heidelberg-Rundgang + RTS-Zeltlager auf der Erde, 3D-Coaches, WELTVISION Blitzlicht & gedämpftes Mobile-D-Pad.
// 100% eigener prozeduraler Code + lokales Three.js (MIT, ../../assets), keine CDNs, 100% eigene prozedurale Assets.
import * as THREE from '../../assets/three.module.min.js';
import { buildHero } from '../../assets/heroes.js';
import { makeHeidelbergTopo, buildHeidelbergWorld } from './heidelberg3d.js';

const HEROES = [
  { id:'leo', name:'Leo', role:'Löwenritter · goldgerüsteter Wächter des Ordens', color:'#f2c75a' },
  { id:'simon', name:'Simon', role:'Film- & Visionskrieger · welTVision', color:'#7fe7ff' },
  { id:'doris', name:'Doris Mayer', role:'Mindset- & Business-Coach · Vision & Flow', color:'#ffd980' },
  { id:'lara', name:'Lara', role:'Kriegerin · starke Kämpferin des Ordens', color:'#ff5a6e' },
  { id:'tek', name:'Tek', role:'Tech-Ingenieur · baut Tools für R.Brandt Solutions', color:'#6fd3ff' },
  { id:'mira', name:'Mira', role:'Fülle-Magierin · lila-rosa Magie', color:'#ff9ad5' },
  { id:'bit', name:'Bit', role:'Kleiner Roboter-Begleiter · neugierig, piept gern', color:'#5fe3ff' },
  { id:'alisha', name:'Alisha', role:'Rap-Artist · Spielgalaxie · Beats & Freestyle', color:'#38bdf8', portrait:'assets/alisha-portrait.jpg' }
];
const KEY = 'rb-hero';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer:coarse)').matches;
const LOW = coarse || Math.min(innerWidth, innerHeight) < 600;
const $ = s => document.querySelector(s);
const V3 = THREE.Vector3;
const Q4 = THREE.Quaternion;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

let renderer = null, camera = null, S = null, active = false, raf = 0, last = 0, opts = null;
let choiceOpen = false;
const keys = {};
// Gedämpftes Mobile-D-Pad (Zielwert vs. weich geglätteter Wert)
const dpadRaw = { x: 0, y: 0 };
const dpadSmooth = { x: 0, y: 0 };
let dpadPtr = null;

function savedHero(){ try { const h = localStorage.getItem(KEY); return HEROES.some(x => x.id === h) ? h : null; } catch(e){ return null; } }
function heroInfo(id){ return HEROES.find(h => h.id === id) || HEROES[0]; }
function webglOK(){ try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch(e){ return false; } }
function hashStr(s){ let h = 2166136261; for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
function rng(seed){ let a = seed || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function col(c, fb){ try { return new THREE.Color(c || fb); } catch(e){ return new THREE.Color(fb); } }
function mat(c, o = {}){ return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.72, metalness: 0.12 }, o)); }

// ---------- Prozedurale 3D-Sphären-Topographie (echte Hügel, Täler, Grate, Plateaus) ----------
function makeTopo(p){
  if(p && p.isEarth) return makeHeidelbergTopo();
  const seed = (hashStr(p.name || 'planet') % 997) * 0.13;
  const isEarth = !!p.isEarth;
  const amp = isEarth ? 4.4 : (p.globeR > 100 ? 4.2 : 3.2);
  return function topoH(nx, ny, nz){
    const w1 = Math.sin(nx * 5.2 + seed) * Math.cos(nz * 4.8 - seed * 0.7) * Math.sin(ny * 4.1 + 0.6);
    const w2 = Math.sin(nx * 11.4 - ny * 8.6 + seed * 1.4) * Math.cos(nz * 10.2 + seed);
    const w3 = Math.cos((nx + nz) * 18.0 + ny * 14.0 + seed);
    let h = w1 * amp + w2 * (amp * 0.36) + w3 * (amp * 0.12);
    // Start-Plateau um den Nordpol (0,1,0) sanft begehbar halten
    const north = Math.max(0, ny);
    if(isEarth){
      // Neckartal-Rinne entlang z ≈ 0.08 auf der Nordhalbkugel + Königstuhl-Schlosshügel bei x > 0.12, z < -0.05
      const riverDist = Math.abs(nz - 0.09 - Math.sin(nx * 5.5) * 0.035);
      if(ny > 0.72 && riverDist < 0.065) {
        const k = 1 - riverDist / 0.065;
        h = h * (1 - k * 0.7) - k * 1.9;
      }
      const hillDist = Math.hypot(nx - 0.22, nz + 0.14);
      if(ny > 0.65 && hillDist < 0.22) {
        const hk = Math.cos((hillDist / 0.22) * Math.PI * 0.5);
        h += hk * hk * 5.4;
      }
      // Sanfter Lagerplatz direkt bei (0, 1, 0)
      const campDist = Math.hypot(nx, nz);
      if(ny > 0.9 && campDist < 0.075) h *= (campDist / 0.075);
    } else if(north > 0.96) {
      h *= (1 - (north - 0.96) / 0.04) * 0.6 + 0.4;
    }
    return h;
  };
}

// Hilfsfunktion: Objekt bündig auf die Kugeloberfläche samt lokaler Normale setzen
function orientOnSphere(obj, normal, radius, h, yawAngle = 0){
  const n = normal.clone().normalize();
  obj.position.copy(n).multiplyScalar(radius + h);
  const qUp = new Q4().setFromUnitVectors(new V3(0, 1, 0), n);
  if(yawAngle){
    const qYaw = new Q4().setFromAxisAngle(new V3(0, 1, 0), yawAngle);
    qUp.multiply(qYaw);
  }
  obj.quaternion.copy(qUp);
}

// ---------- UI aufbauen (inkl. offen sichtbarem Webseiten-Link, Blitzlicht/Lager-Buttons & Mobile-D-Pad) ----------
function buildUI(){
  if($('#w3d')) return;
  const root = document.createElement('div');
  root.id = 'w3d';
  root.hidden = true;
  root.innerHTML =
    '<canvas id="w3dCanvas" tabindex="0" aria-label="3D-Planetenoberfläche: über die gekrümmte 3D-Kugel laufen"></canvas>'+
    '<div class="w3Top">'+
      '<button id="w3Back" type="button">🚀 Zurück ins Raumschiff</button>'+
      '<span id="w3Title"></span>'+
      '<a id="w3WebLink" class="w3WebLink" href="#" target="_blank" rel="noopener" hidden>🌐 Webseite ↗</a>'+
      '<div class="w3ViewSeg" role="group" aria-label="Ansicht wechseln">'+
        '<button type="button" class="vsBtn on" data-vmode="3d">🪐 3D</button>'+
        '<button type="button" class="vsBtn" data-vmode="web">🌐 Webseite</button>'+
      '</div>'+
      '<button id="w3Special" type="button" hidden></button>'+
      '<button id="w3TalkBtn" type="button" hidden>💬 Dialog</button>'+
      '<button id="w3Hero" type="button">Held wechseln</button>'+
    '</div>'+
    '<p id="w3Hint"></p>'+
    '<div id="w3Compass" class="w3CompassBar" aria-live="polite"></div>'+
    '<div id="w3Dpad" class="dpad" aria-label="Steuerkreuz: Vorne, Unten, Links, Rechts">'+
      '<button type="button" class="dpBtn dpUp" data-dx="0" data-dy="-1" aria-label="Vorne"><span>▲</span><small>Vorne</small></button>'+
      '<button type="button" class="dpBtn dpLeft" data-dx="-1" data-dy="0" aria-label="Links"><span>◀</span><small>Links</small></button>'+
      '<button type="button" class="dpBtn dpRight" data-dx="1" data-dy="0" aria-label="Rechts"><span>▶</span><small>Rechts</small></button>'+
      '<button type="button" class="dpBtn dpDown" data-dx="0" data-dy="1" aria-label="Unten"><span>▼</span><small>Unten</small></button>'+
    '</div>'+
    '<button id="w3Act" type="button" hidden></button>'+
    '<button id="w3Jump" type="button" aria-label="Springen">⤒<small>JUMP</small></button>'+
    '<button id="w3Power" type="button" aria-label="Helden-Fähigkeit">✨<small>Power</small></button>'+
    '<div id="w3Cap" aria-live="polite"></div>'+
    '<div id="w3Take" hidden></div>'+
    '<section id="campPanel" class="campPanel" hidden aria-label="Heidelberg RTS-Lager Menü"></section>'+
    '<section id="w3Dialogue" class="w3Dialogue" hidden aria-label="Charakter-Dialog"></section>'+
    '<section id="landChoice" class="glass" hidden aria-label="Wie möchtest du den Planeten erkunden?">'+
      '<p class="lcKick" id="lcKick"></p><h2 id="lcTitle"></h2>'+
      '<div class="lcBtns">'+
        '<button type="button" id="lcPlanet">🪐 Planetarisch darstellen<small>Auf der 3D-Planetenkugel herumlaufen</small></button>'+
        '<button type="button" id="lcWeb">🌐 Direkt zur Webseite<small id="lcWebSub">Öffnet die echte Webseite in einem neuen Tab</small></button>'+
      '</div>'+
      '<button type="button" id="lcBack" class="lcBack">↩ Zurück ins All</button>'+
    '</section>'+
    '<section id="w3Pick" hidden aria-label="Held wählen"><div class="w3Card"><p class="w3Kick">Select your Character</p><h2>Wähle deinen Helden</h2><div id="w3Heroes"></div><p class="w3Sub">Deine Wahl gilt auf allen Planeten.</p></div></section>';
  document.body.appendChild(root);

  $('#w3Heroes').innerHTML = HEROES.map(h => '<button type="button" data-hero="'+h.id+'">'+(h.portrait?'<img class="heroThumb" src="'+h.portrait+'" alt="'+esc(h.name)+'">':'<i style="background:'+h.color+'"></i>')+'<b>'+esc(h.name)+'</b><span>'+esc(h.role)+'</span></button>').join('');
  $('#w3Heroes').addEventListener('click', e => { const b = e.target.closest('button[data-hero]'); if(b) pickHero(b.dataset.hero); });
  $('#w3Back').onclick = () => leave();
  $('#w3Hero').onclick = () => openPick();
  const tb = $('#w3TalkBtn'); if(tb) tb.onclick = () => { if(S && S.dialogues && S.dialogues.length) openDialogue(S.dialogues[0]); };
  $('#w3Jump').onclick = () => jump();
  $('#w3Power').onclick = () => ability();
  $('#w3Act').onclick = () => { if(S && S.near) openSt(S.near); };
  root.querySelectorAll('.w3ViewSeg .vsBtn').forEach(b => b.onclick = () => {
    if(window.V73Portal) window.V73Portal.setViewMode(b.dataset.vmode);
  });
  $('#lcPlanet').onclick = () => { hideChoice(); if(S && !savedHero()) openPick(); const cv = $('#w3dCanvas'); if(cv && !coarse) cv.focus({ preventScroll: true }); };
  $('#lcWeb').onclick = e => { const u = e.currentTarget.dataset.url; if(u) window.open(u, '_blank', 'noopener'); };
  $('#lcBack').onclick = () => { hideChoice(); leave(); };
  $('#w3Hint').textContent = coarse ? 'Steuerkreuz: direkt laufen · Wischen: Kamera drehen · Antippen: sprechen / öffnen' : 'WASD / Pfeile: direkt laufen (kamerarelativ) · Ziehen: Kamera · Leertaste: Sprung · E: Dialog/Station · T: Raumschiff';

  // Ergonomisches Mobile-D-Pad mit Press-and-Hold + Daumen-Slide (Multi-Direction)
  const dp = $('#w3Dpad');
  const setFromEl = el => {
    const btn = el && el.closest && el.closest('#w3Dpad .dpBtn');
    dp.querySelectorAll('.dpBtn').forEach(b => b.classList.toggle('on', b === btn));
    if(btn){ dpadRaw.x = +btn.dataset.dx; dpadRaw.y = +btn.dataset.dy; }
    else { dpadRaw.x = 0; dpadRaw.y = 0; }
  };
  dp.addEventListener('pointerdown', e => {
    dpadPtr = e.pointerId;
    dp.setPointerCapture(e.pointerId);
    setFromEl(e.target);
    e.preventDefault();
  });
  dp.addEventListener('pointermove', e => {
    if(e.pointerId !== dpadPtr) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    setFromEl(hit);
    e.preventDefault();
  });
  const endDp = e => {
    if(e.pointerId !== dpadPtr) return;
    dpadPtr = null;
    dpadRaw.x = 0; dpadRaw.y = 0;
    dp.querySelectorAll('.dpBtn').forEach(b => b.classList.remove('on'));
  };
  dp.addEventListener('pointerup', endDp);
  dp.addEventListener('pointercancel', endDp);

  // Canvas Drag (Kamera drehen) & Tap (hinlaufen / Station oder Sammelpunkt)
  const cv = $('#w3dCanvas');
  let pd = null;
  cv.addEventListener('pointerdown', e => { pd = { x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, drag: false }; });
  cv.addEventListener('pointermove', e => {
    if(!pd || !S) return;
    if(Math.abs(e.clientX - pd.x) > 10) pd.drag = true;
    if(pd.drag && !coarse) turnPlayer(-(e.clientX - pd.lx) * 0.0055);
    pd.lx = e.clientX;
  });
  cv.addEventListener('pointerup', e => {
    if(!pd) return;
    const p = pd; pd = null;
    if(p.drag || performance.now() - p.t > 450) return;
    tapAt(e.clientX, e.clientY);
  });

  addEventListener('resize', () => { if(renderer && active) size(); });
  addEventListener('keydown', onKey, true);
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; }, true);
  document.addEventListener('visibilitychange', () => { if(!document.hidden && active) last = performance.now(); });
  addEventListener('blur', () => { for(const k in keys) keys[k] = false; dpadRaw.x = dpadRaw.y = 0; });
}

function inField(e){ const t = e.target; const tag = (t && t.tagName) || ''; return tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t && t.isContentEditable); }
function panelOpen(){ const p = $('#planetPanel'); const cp = $('#campPanel'); const dl = $('#w3Dialogue'); return (p && !p.hidden) || (cp && !cp.hidden) || (dl && !dl.hidden); }

function onKey(e){
  if(!active || inField(e)) return;
  if(choiceOpen){ if(e.key === 'Escape') hideChoice(); e.stopImmediatePropagation(); return; }
  const k = e.key.toLowerCase();
  if(!$('#w3Pick').hidden){
    if(k==='arrowleft'||k==='a'||k==='arrowright'||k==='d'){ e.preventDefault(); pickNav(k==='arrowleft'||k==='a'?-1:1); e.stopImmediatePropagation(); return; }
    if((k==='enter'||k===' ')&&!/BUTTON/.test((e.target&&e.target.tagName)||'')){ e.preventDefault(); pickHero(pickCur||savedHero()||'leo'); e.stopImmediatePropagation(); return; }
    if(k==='escape'&&savedHero()){ closePick(); e.stopImmediatePropagation(); }
    return;
  }
  if(k === 'escape' && $('#campPanel') && !$('#campPanel').hidden){ $('#campPanel').hidden = true; e.stopImmediatePropagation(); return; }
  const move = ['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'];
  if(move.includes(k)){ keys[k] = true; if(k.startsWith('arrow')) e.preventDefault(); e.stopImmediatePropagation(); return; }
  if(k === ' '){ e.preventDefault(); e.stopImmediatePropagation(); jump(); return; }
  if(k === 'e' || k === 'enter'){ e.stopImmediatePropagation(); if(S && S.near) openSt(S.near); else caption('Geh zu einer leuchtenden Station oder einem Coach.'); return; }
  if(k === 'q' || k === 'f'){ e.stopImmediatePropagation(); ability(); return; }
  if(k === 'h'){ e.stopImmediatePropagation(); openPick(); return; }
  if(k === 't'){ e.stopImmediatePropagation(); leave(); return; }
}

let pickCur = null;
function openPick(){ $('#w3Pick').hidden = false; pickCur = (S && S.heroId) || savedHero() || 'leo'; document.querySelectorAll('#w3Heroes button').forEach(b => b.classList.toggle('on', b.dataset.hero === pickCur)); }
function pickNav(d){ const i = Math.max(0, HEROES.findIndex(h => h.id === pickCur)); pickCur = HEROES[(i + d + HEROES.length) % HEROES.length].id; document.querySelectorAll('#w3Heroes button').forEach(b => b.classList.toggle('on', b.dataset.hero === pickCur)); }
function closePick(){ $('#w3Pick').hidden = true; }
function pickHero(id){
  try { localStorage.setItem(KEY, id); } catch(e){}
  closePick();
  if(!S) return;
  S.heroId = id;
  if(S.hero) S.player.remove(S.hero);
  stopRap();
  const built = makeHeroModel(id);
  S.hero = built.root;
  S.heroAnim = built.animate;
  const pb = $('#w3Power'); if(pb) pb.innerHTML = id === 'alisha' ? '🎤<small>Rap</small>' : '✨<small>Power</small>';
  S.player.add(S.hero);
  const h = heroInfo(id);
  caption('Held: ' + h.name + ' · ' + h.role);
}

let capT = 0;
function caption(t){ const el = $('#w3Cap'); if(!el) return; el.textContent = t; el.classList.add('show'); clearTimeout(capT); capT = setTimeout(() => el.classList.remove('show'), 2600); }
function jump(){ if(!S || S.jumpY > 0.05) return; S.vy = 9.4; }
let abT = 0, abCd = 0;
function ability(){
  if(!S) return;
  if(S.heroId === 'alisha'){ toggleAlishaRap(); return; }
  if(abCd > 0) return;
  abT = 0.9; abCd = 2.2;
  const h = heroInfo(S.heroId);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 1.3, 28), new THREE.MeshBasicMaterial({ color: h.color, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.25;
  S.player.add(ring);
  S.bursts.push({ mesh: ring, t: 0 });
  caption('✨ ' + h.name + ' wirkt Helden-Fähigkeit!');
}

// ---------- Prozedurale 3D-Bausteine (Raumschiff, Stationen, 3D-Coach-NPC, Heidelberg, RTS-Lager, WELTVISION) ----------

// ---------- Spielbare 3D-Figur: Alisha (kleines cooles Mädchen, dunkle Haut, Afro-Puffs, Streetwear, Mic & Rap-Beat) ----------
function buildAlisha3D(){
  const g = new THREE.Group();
  const skin = mat('#5c3317', { roughness: 0.55 });
  const hair = mat('#111318', { roughness: 0.85 });
  const hoodie = mat('#1e3a5f', { roughness: 0.48 });
  const cyan = mat('#38bdf8', { emissive: '#38bdf8', emissiveIntensity: 0.85 });
  const pants = mat('#1e293b', { roughness: 0.65 });
  const shoe = mat('#f8fafc', { roughness: 0.4 });
  const gold = mat('#f5c451', { metalness: 0.78, roughness: 0.25 });

  // Beine + Sneakers (kompakte, agile Größe ~0.86x)
  const legs = [];
  for(const s of [-1, 1]){
    const leg = new THREE.Group();
    leg.position.set(s * 0.13, 0.74, 0);
    const pant = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.42, 4, 10), pants);
    pant.position.y = -0.26; leg.add(pant);
    const snk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.3), shoe);
    snk.position.set(0, -0.58, 0.05); leg.add(snk);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.045, 0.24), cyan);
    stripe.position.set(0, -0.56, 0.04); leg.add(stripe);
    g.add(leg); legs.push(leg);
  }
  // Streetwear Hoodie + Gold-Chain
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.62, 12), hoodie);
  torso.position.y = 1.02; g.add(torso);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 16), hoodie);
  collar.rotation.x = Math.PI / 2; collar.position.y = 1.32; g.add(collar);
  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 6, 16), gold);
  chain.position.set(0, 1.18, 0.16); chain.rotation.x = 0.35; g.add(chain);
  const neckPhones = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.038, 8, 18), cyan); neckPhones.rotation.x = Math.PI/2; neckPhones.position.y = 1.35; g.add(neckPhones);

  // Kopf + coole schwarze Afro-Puffs
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), skin);
  head.position.y = 1.54; g.add(head);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), hair);
  hairCap.position.set(0, 1.58, -0.03); g.add(hairCap);
  for(const s of [-1, 1]){
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), hair);
    puff.position.set(s * 0.24, 1.74, -0.02); g.add(puff);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 6, 12), gold);
    tie.position.set(s * 0.19, 1.69, -0.02); tie.rotation.y = Math.PI / 2; g.add(tie);
  }
  // Augen-Glanz & Kopfhörer-Bügel
  for(const s of [-1, 1]){
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), mat('#0f172a', { roughness: 0.1 }));
    eye.position.set(s * 0.08, 1.56, 0.2); g.add(eye);
  }

  // Arme + Mikrofon in der rechten Hand
  const arms = [];
  for(const s of [-1, 1]){
    const arm = new THREE.Group();
    arm.position.set(s * 0.3, 1.24, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.36, 4, 8), hoodie);
    sleeve.position.y = -0.2; arm.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), skin);
    hand.position.y = -0.44; arm.add(hand);
    if(s === 1){
      const mic = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.22, 8), mat('#0f172a', { metalness: 0.7 }));
      const headMic = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), mat('#e2e8f0', { metalness: 0.85, emissive: '#f5c451', emissiveIntensity: 0.4 }));
      headMic.position.y = 0.12;
      mic.add(handle, headMic);
      mic.position.set(0, -0.44, 0.1);
      mic.rotation.x = Math.PI / 2.4;
      arm.add(mic);
      g.userData.mic = mic;
    }
    g.add(arm); arms.push(arm);
  }

  g.scale.setScalar(0.88);
  return {
    root: g,
    animate(mode, phase){
      const isRap = rapOn;
      const bounce = isRap ? Math.abs(Math.sin(phase * 1.4)) * 0.22 : (mode === 'walk' ? Math.abs(Math.sin(phase)) * 0.13 : Math.sin(phase) * 0.025);
      g.position.y = bounce;
      legs[0].rotation.x = mode === 'walk' ? Math.sin(phase) * 0.65 : 0;
      legs[1].rotation.x = mode === 'walk' ? -Math.sin(phase) * 0.65 : 0;
      arms[0].rotation.x = isRap ? -0.9 + Math.sin(phase * 2.2) * 0.45 : (mode === 'walk' ? -Math.sin(phase) * 0.5 : 0);
      arms[1].rotation.x = isRap ? -1.45 + Math.sin(phase * 1.8) * 0.2 : (mode === 'walk' ? Math.sin(phase) * 0.5 : -0.2);
    }
  };
}

const HERO_PALETTES = {
  alisha: { skin:'#5c3317', hair:'#111318', top:'#1e3a5f', trim:'#38bdf8', gold:'#f5c451', pants:'#1e293b', shoe:'#f8fafc', style:'alisha', scale:0.93 },
  leo:    { skin:'#e2b48d', hair:'#b45309', top:'#d4a23a', trim:'#fef08a', gold:'#f5c451', pants:'#334155', shoe:'#451a03', style:'knight', scale:1.04 },
  simon:  { skin:'#dfb089', hair:'#292524', top:'#0f4c5c', trim:'#7fe7ff', gold:'#38bdf8', pants:'#1e293b', shoe:'#0f172a', style:'director', scale:1.03 },
  doris:  { skin:'#e8be9a', hair:'#d97706', top:'#f5c451', trim:'#fffbeb', gold:'#fde68a', pants:'#475569', shoe:'#78350f', style:'flowing', scale:0.98 },
  lara:   { skin:'#e0b08a', hair:'#1c1917', top:'#be123c', trim:'#fda4af', gold:'#f5c451', pants:'#1e293b', shoe:'#0f172a', style:'ponytail', scale:0.99 },
  tek:    { skin:'#d8a882', hair:'#1e293b', top:'#0369a1', trim:'#6fd3ff', gold:'#38bdf8', pants:'#1f2937', shoe:'#334155', style:'short', scale:1.02 },
  mira:   { skin:'#e5ba96', hair:'#581c87', top:'#9333ea', trim:'#f0abfc', gold:'#fde68a', pants:'#312e81', shoe:'#4c1d95', style:'flowing', scale:0.98 },
  bit:    { skin:'#94a3b8', hair:'#38bdf8', top:'#1e293b', trim:'#5fe3ff', gold:'#38bdf8', pants:'#0f172a', shoe:'#38bdf8', style:'visor', scale:0.9 }
};

function buildArticulatedHero(id){
  const pal = HERO_PALETTES[id] || HERO_PALETTES.alisha;
  const root = new THREE.Group();
  const skinM = mat(pal.skin, { roughness: 0.56, metalness: 0.04 });
  const hairM = mat(pal.hair, { roughness: 0.78, metalness: 0.06 });
  const topM = mat(pal.top, { roughness: 0.52, metalness: 0.14 });
  const trimM = mat(pal.trim, { roughness: 0.35, emissive: pal.trim, emissiveIntensity: 0.35 });
  const goldM = mat(pal.gold, { metalness: 0.82, roughness: 0.22 });
  const pantM = mat(pal.pants, { roughness: 0.68, metalness: 0.08 });
  const shoeM = mat(pal.shoe, { roughness: 0.42, metalness: 0.12 });
  const darkM = mat('#0f172a', { roughness: 0.25 });

  // Weicher geerdeter Kontaktschatten
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 20),
    new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.32, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03; root.add(shadow);

  // Becken / Hüfte (Hierarchie-Wurzel)
  const pelvis = new THREE.Group(); pelvis.position.y = 0.94; root.add(pelvis);
  const hipMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.14, 4, 12), pantM);
  hipMesh.rotation.z = Math.PI / 2; pelvis.add(hipMesh);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.07, 14), goldM);
  belt.position.y = 0.06; pelvis.add(belt);

  // Oberkörper (Torso mit Jacke/Hoodie, Kragen, Akzent-Streifen)
  const torso = new THREE.Group(); torso.position.y = 0.08; pelvis.add(torso);
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.19, 0.56, 14), topM);
  chest.scale.set(1.08, 1, 0.78); chest.position.y = 0.28; torso.add(chest);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.042, 8, 18), topM);
  collar.rotation.x = Math.PI / 2; collar.position.y = 0.56; torso.add(collar);
  const zip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.48, 0.04), trimM);
  zip.position.set(0, 0.28, 0.175); torso.add(zip);
  if(pal.style === 'alisha'){
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 6, 18), goldM);
    chain.position.set(0, 0.44, 0.14); chain.rotation.x = 0.4; torso.add(chain);
    const phones = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 8, 18), trimM);
    phones.rotation.x = Math.PI / 2; phones.position.y = 0.58; torso.add(phones);
  }

  // Hals + geformter Kopf mit Augen, Brauen, Lächeln & Frisur
  const headGrp = new THREE.Group(); headGrp.position.y = 0.62; torso.add(headGrp);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 10), skinM);
  neck.position.y = 0.04; headGrp.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.205, 16, 14), skinM);
  head.scale.set(0.95, 1.04, 0.96); head.position.y = 0.24; headGrp.add(head);

  // Augen + Glanzpunkt + Brauen + Lächeln
  for(const s of [-1, 1]){
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), mat('#ffffff', { roughness: 0.15 }));
    eyeW.position.set(s * 0.068, 0.255, 0.175); headGrp.add(eyeW);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), darkM);
    pupil.position.set(s * 0.068, 0.255, 0.198); headGrp.add(pupil);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.018), hairM);
    brow.position.set(s * 0.068, 0.305, 0.185); headGrp.add(brow);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.009, 6, 12, Math.PI), mat('#7c2d12'));
  smile.rotation.z = Math.PI; smile.position.set(0, 0.185, 0.188); headGrp.add(smile);

  // Frisur
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.214, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairM);
  cap.position.set(0, 0.26, -0.02); headGrp.add(cap);
  if(pal.style === 'alisha'){
    for(const s of [-1, 1]){
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), hairM);
      puff.position.set(s * 0.22, 0.41, -0.03); headGrp.add(puff);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.018, 6, 14), goldM);
      cuff.position.set(s * 0.175, 0.365, -0.03); cuff.rotation.y = Math.PI / 2; headGrp.add(cuff);
    }
  } else if(pal.style === 'flowing'){
    const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.24, 4, 10), hairM);
    back.position.set(0, 0.16, -0.14); headGrp.add(back);
  } else if(pal.style === 'knight'){
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.28), goldM);
    crest.position.set(0, 0.47, 0); headGrp.add(crest);
  }

  // Artikulierter linker & rechter Arm (Schulter -> Oberarm -> Ellbogen -> Unterarm -> Hand)
  const arms = [];
  for(const s of [-1, 1]){
    const sh = new THREE.Group(); sh.position.set(s * 0.29, 0.5, 0); torso.add(sh);
    const uArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.22, 4, 10), topM);
    uArm.position.y = -0.14; sh.add(uArm);
    const elbow = new THREE.Group(); elbow.position.y = -0.28; sh.add(elbow);
    const fArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.2, 4, 10), topM);
    fArm.position.y = -0.12; elbow.add(fArm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), skinM);
    hand.position.y = -0.26; elbow.add(hand);
    if(s === 1 && pal.style === 'alisha'){
      const mic = new THREE.Group();
      const mh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.2, 8), darkM);
      const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), mat('#e2e8f0', { metalness: 0.85, emissive: '#38bdf8', emissiveIntensity: 0.45 }));
      mHead.position.y = 0.11; mic.add(mh, mHead);
      mic.position.set(0, -0.26, 0.09); mic.rotation.x = Math.PI / 2.3; elbow.add(mic);
    }
    arms.push({ sh, elbow });
  }

  // Artikuliertes linkes & rechtes Bein (Hüfte -> Oberschenkel -> Knie -> Schienbein -> geformter Sneaker/Stiefel)
  const legs = [];
  for(const s of [-1, 1]){
    const hip = new THREE.Group(); hip.position.set(s * 0.12, -0.02, 0); pelvis.add(hip);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.3, 4, 10), pantM);
    thigh.position.y = -0.2; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -0.42; hip.add(knee);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.3, 4, 10), pantM);
    shin.position.y = -0.2; knee.add(shin);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.11, 0.29), shoeM);
    foot.position.set(0, -0.42, 0.06); knee.add(foot);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.038, 0.3), trimM);
    sole.position.set(0, -0.465, 0.06); knee.add(sole);
    legs.push({ hip, knee });
  }

  root.scale.setScalar(pal.scale);
  return {
    root,
    animate(mode, phase){
      const isRap = rapOn && id === 'alisha';
      const walk = mode === 'walk';
      const s = Math.sin(phase), c = Math.cos(phase);
      // Natürlicher Hüft-Bob & Oberkörper-Gegendrehung
      pelvis.position.y = 0.94 + (isRap ? Math.abs(Math.sin(phase * 1.4)) * 0.12 : walk ? Math.abs(s) * 0.075 : Math.sin(phase) * 0.018);
      torso.rotation.y = walk ? s * 0.12 : Math.sin(phase * 0.7) * 0.03;
      torso.rotation.x = walk ? 0.08 : (isRap ? 0.1 : 0);
      headGrp.rotation.x = isRap ? Math.sin(phase * 2.2) * 0.14 : Math.sin(phase * 0.8) * 0.03;
      // Echte Knie- & Ellbogenbeugung beim Gehen
      legs[0].hip.rotation.x = walk ? s * 0.62 : 0;
      legs[1].hip.rotation.x = walk ? -s * 0.62 : 0;
      legs[0].knee.rotation.x = walk ? Math.max(0, -c * 0.78) : 0.04;
      legs[1].knee.rotation.x = walk ? Math.max(0, c * 0.78) : 0.04;
      arms[0].sh.rotation.x = isRap ? -0.85 + Math.sin(phase * 2.2) * 0.45 : walk ? -s * 0.52 : 0.05;
      arms[1].sh.rotation.x = isRap ? -1.35 + Math.sin(phase * 1.6) * 0.22 : walk ? s * 0.52 : -0.05;
      arms[0].elbow.rotation.x = isRap ? -0.75 : walk ? -0.35 - Math.max(0, s * 0.38) : -0.18;
      arms[1].elbow.rotation.x = isRap ? -0.95 : walk ? -0.35 - Math.max(0, -s * 0.38) : -0.18;
    }
  };
}

function makeHeroModel(id){
  return buildArticulatedHero(id);
}

// ---------- Prozeduraler Web-Audio Boom-Bap Hip-Hop Beat + Freestyle-Bars für Alisha ----------
let rapOn = false, rapTimer = 0, rapStep = 0, rapCtx = null, rapBarIdx = 0;
const RAP_BARS = [
  '🎤 „Alisha am Mic – von Heidelberg hoch bis in die Galaxie!“',
  '🎤 „Sonne, Erde, Planeten – jeder Hügel unter meinen Sneakers lebt!“',
  '🎤 „Boom-Bap im Orbit, kein Limit, wir bauen unsere eigene Welt!“',
  '🎤 „Check den Flow, dreh die Runde bis zur Fernseite – Galaxy Two!“'
];
function playBeatStep(step){
  try {
    if(!rapCtx) rapCtx = new (window.AudioContext || window.webkitAudioContext)();
    if(rapCtx.state === 'suspended') rapCtx.resume();
    const now = rapCtx.currentTime;
    // Kick auf 0, 6, 8
    if(step % 8 === 0 || step % 8 === 5 || step % 16 === 10){
      const o = rapCtx.createOscillator(), g = rapCtx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(145, now); o.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      g.gain.setValueAtTime(0.32, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      o.connect(g); g.connect(rapCtx.destination); o.start(now); o.stop(now + 0.19);
    }
    // Snare auf 4, 12
    if(step % 8 === 4){
      const buf = rapCtx.createBuffer(1, rapCtx.sampleRate * 0.12, rapCtx.sampleRate);
      const d = buf.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1) * (1 - i/d.length);
      const n = rapCtx.createBufferSource(); n.buffer = buf;
      const g = rapCtx.createGain(); g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      n.connect(g); g.connect(rapCtx.destination); n.start(now);
    }
    // Hi-Hat auf jedem 2. Step
    if(step % 2 === 0){
      const o = rapCtx.createOscillator(), g = rapCtx.createGain();
      o.type = 'square'; o.frequency.setValueAtTime(step % 4 === 2 ? 7800 : 5400, now);
      g.gain.setValueAtTime(0.04, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      o.connect(g); g.connect(rapCtx.destination); o.start(now); o.stop(now + 0.04);
    }
  } catch(e){}
}
function stopRap(){
  rapOn = false;
  if(rapTimer){ clearInterval(rapTimer); rapTimer = 0; }
  const pb = $('#w3Power');
  if(pb && S && S.heroId === 'alisha') pb.innerHTML = '🎤<small>Rap</small>';
}
function toggleAlishaRap(){
  if(rapOn){ stopRap(); caption('🎤 Beat gestoppt'); return; }
  rapOn = true; rapStep = 0;
  const pb = $('#w3Power'); if(pb) pb.innerHTML = '⏹<small>Beat aus</small>';
  caption(RAP_BARS[rapBarIdx % RAP_BARS.length]); rapBarIdx++;
  rapTimer = setInterval(() => {
    if(!active || !S || S.heroId !== 'alisha'){ stopRap(); return; }
    playBeatStep(rapStep);
    if(rapStep > 0 && rapStep % 16 === 0){
      caption(RAP_BARS[rapBarIdx % RAP_BARS.length]); rapBarIdx++;
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 1.1, 24), new THREE.MeshBasicMaterial({ color: '#f43f5e', side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.22;
      S.player.add(ring); S.bursts.push({ mesh: ring, t: 0 });
    }
    rapStep++;
  }, 162); // ~92 BPM 16tel-Groove
}

function buildShip3D(c){
  const cfg = window.GALAXY_SHIP_CUSTOM || { hull: '#e2e8f0', accent: '#f5c451', thruster: '#38bdf8', canopy: '#7dd3fc' };
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 2.8, 4, 14), mat(cfg.hull, { metalness: 0.62, roughness: 0.26 }));
  body.rotation.x = Math.PI / 2; g.add(body);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), mat(cfg.canopy, { emissive: cfg.canopy, emissiveIntensity: 0.45, roughness: 0.1 }));
  glass.position.set(0, 0.46, 0.85); g.add(glass);
  const wingM = mat(cfg.accent || c, { metalness: 0.55, roughness: 0.32 });
  for(const s of [-1, 1]){
    const w = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.13, 1.4), wingM);
    w.position.set(s * 1.55, -0.08, -0.35); w.rotation.z = s * -0.1; g.add(w);
  }
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), mat(cfg.thruster, { emissive: cfg.thruster, emissiveIntensity: 2.1 }));
  glow.position.set(0, 0, -2.15); g.add(glow);
  return g;
}

function buildKiosk(c, i, isFar){
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.5, 0.42, 20), mat('#141c33', { metalness: 0.55, roughness: 0.3 }));
  base.position.y = 0.21; g.add(base);
  const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 2.3, 14), mat('#e2e8f0', { metalness: 0.62, roughness: 0.25 }));
  pil.position.y = 1.45; g.add(pil);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.08, 8, 32), mat(c, { emissive: c, emissiveIntensity: 1.7 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.46; g.add(ring);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), mat(c, { emissive: c, emissiveIntensity: 1.35, flatShading: true }));
  gem.position.y = 3.1; g.add(gem);
  // Dezenter Lichtstrahl nach oben, damit Stationen über Hügel & auf der Fernseite sichtbar sind
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, isFar ? 18 : 11, 8, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: isFar ? 0.32 : 0.2, side: THREE.DoubleSide, depthWrite: false }));
  beam.position.y = isFar ? 11 : 7.5; g.add(beam);
  g.userData.gem = gem; g.userData.ring = ring; g.userData.phase = i * 1.3;
  return g;
}

function buildCoachNPC(color){
  const g = new THREE.Group();
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.15, 12), mat(color, { roughness: 0.45 }));
  robe.position.y = 0.62; g.add(robe);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), mat('#f1c8a5', { roughness: 0.5 }));
  head.position.y = 1.42; g.add(head);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 24), mat('#fde68a', { emissive: '#fde68a', emissiveIntensity: 1.6 }));
  halo.rotation.x = Math.PI / 2; halo.position.y = 1.82; g.add(halo);
  for(const s of [-1, 1]){
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.42, 3, 8), mat(color));
    arm.position.set(s * 0.38, 0.92, 0); arm.rotation.z = s * 0.22; g.add(arm);
  }
  g.userData.halo = halo;
  return g;
}

// 3D-Lager-Zelt (Zeltsymbol) & baubare RTS-Gebäude (100% prozedural/CC0)
function buildCampTent(scale = 1){
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.1 * scale, 2.5 * scale, 6), mat('#f5e6c8', { roughness: 0.78 }));
  cone.position.y = 1.25 * scale; g.add(cone);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(2.02 * scale, 0.1 * scale, 6, 18), mat('#d97706', { emissive: '#f59e0b', emissiveIntensity: 0.7 }));
  trim.rotation.x = Math.PI / 2; trim.position.y = 0.16 * scale; g.add(trim);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2 * scale, 8), mat('#78350f'));
  pole.position.y = 1.6 * scale; g.add(pole);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.95 * scale, 0.45 * scale, 0.06), mat('#f5c451', { emissive: '#f5c451', emissiveIntensity: 0.9 }));
  flag.position.set(0.48 * scale, 2.95 * scale, 0); g.add(flag);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.5 * scale, 0.08, 8, 28), mat('#fde68a', { emissive: '#fde68a', emissiveIntensity: 1.5 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.12; g.add(ring);
  g.userData.ring = ring;
  return g;
}

function buildRTSBuilding(kind){
  const g = new THREE.Group();
  if(kind === 'zeltlager'){
    g.add(buildCampTent(0.9));
  } else if(kind === 'werkstatt'){
    const wall = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 2.2), mat('#b45309', { roughness: 0.8 }));
    wall.position.y = 0.9; g.add(wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.2, 4), mat('#9a3412', { roughness: 0.75 }));
    roof.rotation.y = Math.PI / 4; roof.position.y = 2.4; g.add(roof);
    const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 1.3, 8), mat('#64748b'));
    chim.position.set(0.8, 2.5, 0.4); g.add(chim);
  } else if(kind === 'marktplatz'){
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.3, 18), mat('#d6d3d1'));
    base.position.y = 0.15; g.add(base);
    for(let i=0;i<3;i++){
      const a = (i / 3) * Math.PI * 2;
      const stall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 0.9), mat('#fef3c7'));
      stall.position.set(Math.cos(a)*1.3, 0.65, Math.sin(a)*1.3); g.add(stall);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 1.05), mat(i===0?'#dc2626':i===1?'#2563eb':'#16a34a'));
      top.position.set(Math.cos(a)*1.3, 1.45, Math.sin(a)*1.3); g.add(top);
    }
  } else { // aussichtsturm
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 4.6, 10), mat('#c28562', { roughness: 0.78 }));
    tower.position.y = 2.3; g.add(tower);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.95, 0.8, 10), mat('#78350f'));
    top.position.y = 4.9; g.add(top);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), mat('#fde68a', { emissive: '#fde68a', emissiveIntensity: 1.8 }));
    beacon.position.y = 5.6; g.add(beacon);
  }
  return g;
}

function buildHelperFigure(idx){
  const colors = ['#38bdf8', '#f59e0b', '#34d399', '#fb7185', '#a78bfa'];
  const c = colors[idx % colors.length];
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.72, 10), mat(c));
  body.position.y = 0.72; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mat('#f1c8a5'));
  head.position.y = 1.24; g.add(head);
  const legs = [];
  for(const s of [-1, 1]){
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.14), mat('#334155'));
    leg.position.set(s * 0.1, 0.22, 0); g.add(leg); legs.push(leg);
  }
  g.userData.legs = legs;
  return g;
}

function buildWeltvisionStudio(){
  const g = new THREE.Group();
  // Studio-Kamera + Blitzlicht-Linse
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.65, 1.8, 10), mat('#1e293b', { metalness: 0.7 }));
  stand.position.y = 0.9; g.add(stand);
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 1.1), mat('#0f172a', { metalness: 0.65, roughness: 0.25 }));
  camBody.position.y = 2.15; g.add(camBody);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.55, 16), mat('#34d399', { emissive: '#34d399', emissiveIntensity: 1.8 }));
  lens.rotation.x = Math.PI / 2; lens.position.set(0, 2.15, 0.7); g.add(lens);
  const flash = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.32, 0.28), mat('#ffffff', { emissive: '#fde68a', emissiveIntensity: 2.2 }));
  flash.position.set(0, 2.85, 0.2); g.add(flash);
  // Schwebende 3D-Format-Vorschau-Screens im Halbkreis
  const scrCols = ['#f5c451', '#fb923c', '#34d399', '#38bdf8', '#f0abfc'];
  for(let i = 0; i < 5; i++){
    const a = (i - 2) * 0.52;
    const scr = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.35, 0.12), mat(scrCols[i], { emissive: scrCols[i], emissiveIntensity: 0.65, roughness: 0.2 }));
    scr.position.set(Math.sin(a) * 5.2, 2.5 + (i % 2) * 0.35, -Math.cos(a) * 3.8);
    scr.rotation.y = -a;
    g.add(scr);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.08, 8, 32), mat('#34d399', { emissive: '#34d399', emissiveIntensity: 1.6 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.2; g.add(ring);
  g.userData.ring = ring; g.userData.gem = flash; g.userData.phase = 0;
  return g;
}

// Heidelberg 3D-Wahrzeichen (Schloss, Alte Brücke, Altstadt, Kirche, Bäume) auf der gekrümmten Erde
function addHeidelbergLandmarks(scene, R, topoH){
  const addAt = (obj, nx, ny, nz, yaw = 0, yOff = 0) => {
    const n = new V3(nx, ny, nz).normalize();
    orientOnSphere(obj, n, R, topoH(n.x, n.y, n.z) + yOff, yaw);
    scene.add(obj);
    return n;
  };
  // 1. Heidelberger Schloss (roter Neckar-Sandstein auf dem Königstuhl-Hügel)
  const schloss = new THREE.Group();
  const sand = mat('#b85d43', { roughness: 0.82 });
  const roofM = mat('#7c2d12', { roughness: 0.78 });
  const main = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 4.2), sand); main.position.y = 1.8; schloss.add(main);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.0, 4), roofM); roof.rotation.y = Math.PI/4; roof.position.y = 4.5; schloss.add(roof);
  const turm = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.45, 5.2, 12), sand); turm.position.set(4.1, 2.6, -0.5); schloss.add(turm);
  const turmDach = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.8, 12), roofM); turmDach.position.set(4.1, 6.0, -0.5); schloss.add(turmDach);
  const flugel = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 2.6), sand); flugel.position.set(-4.6, 1.3, 1.2); schloss.add(flugel);
  addAt(schloss, 0.22, 0.96, -0.14, -0.5, -0.3);

  // 2. Alte Brücke (Sandsteinbögen + Doppelturm-Brückentor über dem Neckar)
  const bruecke = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.55, 2.4), sand); deck.position.y = 1.8; bruecke.add(deck);
  for(let i = -4; i <= 4; i += 2.6){
    const pfeiler = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.2, 2.5), sand);
    pfeiler.position.set(i, 0.9, 0); bruecke.add(pfeiler);
  }
  for(const s of [-0.95, 0.95]){
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 4.4, 10), mat('#e7e5e4', { roughness: 0.7 }));
    bt.position.set(-4.8, 2.2, s); bruecke.add(bt);
    const bd = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.5, 10), mat('#334155'));
    bd.position.set(-4.8, 5.1, s); bruecke.add(bd);
  }
  addAt(bruecke, -0.04, 0.99, 0.09, 0.15, -0.4);

  // 3. Altstadt-Häuser & Heiliggeistkirche entlang Hauptstraße
  const houseCols = ['#f5e6d3', '#fde68a', '#fed7aa', '#e2e8f0', '#fecaca'];
  for(let i = 0; i < 12; i++){
    const a = (i / 12) * Math.PI * 2;
    const rad = 0.14 + (i % 3) * 0.045;
    const hx = Math.cos(a) * rad - 0.05;
    const hz = Math.sin(a) * rad - 0.04;
    if(Math.abs(hz - 0.09) < 0.045) continue;
    const house = new THREE.Group();
    const w = 2.0 + (i % 3) * 0.5, h = 2.0 + (i % 2) * 0.8;
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2.0), mat(houseCols[i % houseCols.length], { roughness: 0.82 }));
    box.position.y = h / 2; house.add(box);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 1.2, 4), roofM);
    rf.rotation.y = Math.PI / 4; rf.position.y = h + 0.55; house.add(rf);
    addAt(house, hx, Math.sqrt(Math.max(0.1, 1 - hx*hx - hz*hz)), hz, a, -0.2);
  }

  // 4. Bäume rund um Neckarwiesen & Hügel (auch auf der Fernseite!)
  const Rnd = rng(4217);
  for(let i = 0; i < (LOW ? 44 : 88); i++){
    const u = Rnd() * 2 - 1, a = Rnd() * Math.PI * 2, sr = Math.sqrt(1 - u*u);
    const nx = Math.cos(a) * sr, ny = u, nz = Math.sin(a) * sr;
    if(ny > 0.94 && Math.hypot(nx, nz) < 0.07) continue;
    const tr = new THREE.Group();
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.6, 6), mat('#6b4426')); st.position.y = 0.8; tr.add(st);
    const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 + Rnd()*0.5, 0), mat(i%3===0?'#2f855a':'#3f8a3d', { roughness: 0.85 }));
    cr.position.y = 2.3; tr.add(cr);
    addAt(tr, nx, ny, nz, Rnd()*6, -0.15);
  }
}

// ---------- Szene bauen: echte große 3D-Kugel mit Hügeln, Atmosphäre & Fernseiten-Stationen ----------

// Pre-baked glowing star sprite (radial halo + soft 4-point sparkle) — baked ONCE for maximum energy efficiency
let _starTex = null, _nebulaTex = null;
function getStarTex(){
  if(_starTex) return _starTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  rad.addColorStop(0, 'rgba(255,255,255,1)');
  rad.addColorStop(0.22, 'rgba(255,255,255,0.85)');
  rad.addColorStop(0.55, 'rgba(200,225,255,0.22)');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rad; g.fillRect(0, 0, 64, 64);
  // Subtle 4-point sparkle rays
  g.fillStyle = 'rgba(255,255,255,0.65)';
  g.fillRect(31, 6, 2, 52); g.fillRect(6, 31, 52, 2);
  _starTex = new THREE.CanvasTexture(c);
  return _starTex;
}
function getNebulaTex(){
  if(_nebulaTex) return _nebulaTex;
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#02030a'; g.fillRect(0, 0, 512, 256);
  const clouds = [
    [130, 95, 130, 'rgba(67,56,202,0.16)'],
    [355, 145, 150, 'rgba(29,78,216,0.14)'],
    [250, 75, 110, 'rgba(126,34,206,0.11)'],
    [430, 65, 95, 'rgba(14,116,144,0.11)']
  ];
  for(const [x, y, r, col] of clouds){
    const gr = g.createRadialGradient(x, y, 4, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(2,3,10,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  }
  _nebulaTex = new THREE.CanvasTexture(c);
  return _nebulaTex;
}

function buildScene(p){
  const R = p.globeR || Math.round(Math.min(130, Math.max(62, 58 + (p.r || 32) * 1.5)));
  const isEarth = !!p.isEarth;
  const c = col(p.color, '#38bdf8');
  const gc = col(p.galaxy && p.galaxy.color, '#f5c451');
  const topoH = makeTopo(p);

  const scene = new THREE.Scene();
  const Rnd = rng(hashStr(p.name) + 19);
  let heidelbergWorld = null;
  if(!isEarth){
    scene.background = new THREE.Color('#02030a');
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(R * 5.2 + 220, 24, 16), new THREE.MeshBasicMaterial({ map: getNebulaTex(), side: THREE.BackSide, depthWrite: false }));
    scene.add(skyDome);
    const N = LOW ? 650 : 1350;
    const pos = new Float32Array(N * 3), scol = new Float32Array(N * 3);
    const starPalette = [[1,1,1],[0.78,0.9,1],[0.64,0.95,1],[1,0.88,0.65],[0.88,0.84,1]];
    for(let i = 0; i < N; i++){
      const u = Rnd() * 2 - 1, a = Rnd() * Math.PI * 2, sr = Math.sqrt(1 - u*u), d = R * 4.4 + 150;
      pos.set([Math.cos(a)*sr*d, u*d, Math.sin(a)*sr*d], i * 3);
      const sp = starPalette[Math.floor(Rnd() * starPalette.length)];
      const br = 0.65 + Rnd() * 0.35;
      scol.set([sp[0]*br, sp[1]*br, sp[2]*br], i * 3);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sg.setAttribute('color', new THREE.BufferAttribute(scol, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ map: getStarTex(), vertexColors: true, size: LOW ? 7.5 : 8.5, sizeAttenuation: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
    scene.add(new THREE.HemisphereLight('#f0f7ff', c.clone().multiplyScalar(0.55), 1.15));
    const keyLight = new THREE.DirectionalLight('#fff4de', 2.0);
    keyLight.position.set(R * 1.8, R * 2.4, R * 1.4);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(gc, 0.85);
    rimLight.position.set(-R * 2.0, -R * 0.6, -R * 1.8);
    scene.add(rimLight);
    const skyOrb = new THREE.Mesh(new THREE.SphereGeometry(22, 24, 16), new THREE.MeshBasicMaterial({ color: gc, transparent: true, opacity: 0.85 }));
    skyOrb.position.set(-R * 2.1, R * 2.3, -R * 2.8);
    scene.add(skyOrb);
  }

  // Echte 3D-Planetenkugel mit vertex-verschobener Topographie & Höhen-/Biom-Farben
  const segW = isEarth ? (LOW ? 64 : 110) : (LOW ? 48 : 76), segH = isEarth ? (LOW ? 48 : 80) : (LOW ? 34 : 54);
  const geo = new THREE.SphereGeometry(R, segW, segH);
  const pa = geo.attributes.position;
  const cols = new Float32Array(pa.count * 3);
  const cc = new THREE.Color();
  const lowC = isEarth ? new THREE.Color('#2a5d78') : c.clone().multiplyScalar(0.38);
  const midC = isEarth ? new THREE.Color('#648f3d') : c.clone().multiplyScalar(0.76);
  const highC = isEarth ? new THREE.Color('#4b7532') : c.clone().lerp(gc, 0.45);
  const peakC = isEarth ? new THREE.Color('#809c4d') : new THREE.Color('#f8fafc');
  const v = new V3();

  for(let i = 0; i < pa.count; i++){
    v.set(pa.getX(i), pa.getY(i), pa.getZ(i)).normalize();
    const h = topoH(v.x, v.y, v.z);
    const rr = R + h;
    pa.setXYZ(i, v.x * rr, v.y * rr, v.z * rr);
    if(isEarth){
      if(h < -0.55) cc.copy(lowC);
      else if(h < 2.2) cc.copy(midC).lerp(highC, Math.max(0, (h + 0.55) / 3.4));
      else if(h < 5.0) cc.copy(highC).lerp(peakC, (h - 2.2) / 4.2);
      else cc.copy(peakC);
    } else {
      const t = Math.max(0, Math.min(1, (h + 4) / 8));
      cc.copy(lowC).lerp(midC, Math.min(1, t * 1.4)).lerp(highC, Math.max(0, (t - 0.55) * 1.8));
    }
    cols.set([cc.r, cc.g, cc.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const globe = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0.06 }));
  scene.add(globe);

  if(!isEarth){
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.055, 42, 28),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.13, side: THREE.BackSide, depthWrite: false })
    );
    scene.add(atmo);
  }

  // Natürliche Felsen / Kristalle rund um die gesamte Kugel (beide Hemisphären!)
  if(!isEarth){
    const nRocks = LOW ? 38 : 76;
    const rockGeo = new THREE.DodecahedronGeometry(1.1, 0);
    const rockMat = mat(c.clone().multiplyScalar(0.68), { flatShading: true, roughness: 0.85 });
    const im = new THREE.InstancedMesh(rockGeo, rockMat, nRocks);
    const m4 = new THREE.Matrix4(), q = new Q4(), sc = new V3();
    for(let i = 0; i < nRocks; i++){
      const u = Rnd() * 2 - 1, a = Rnd() * Math.PI * 2, sr = Math.sqrt(1 - u*u);
      const n = new V3(Math.cos(a)*sr, u, Math.sin(a)*sr);
      if(n.y > 0.96) continue;
      const s = 0.6 + Rnd() * 1.5;
      q.setFromUnitVectors(new V3(0,1,0), n);
      sc.set(s, s * (0.7 + Rnd()*0.7), s);
      m4.compose(n.clone().multiplyScalar(R + topoH(n.x, n.y, n.z) + s * 0.25), q, sc);
      im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true;
    scene.add(im);
  } else {
    heidelbergWorld = buildHeidelbergWorld(scene, R, topoH, LOW);
  }

  // Raumschiff hinter dem Landeplatz (auf der Nordhalbkugel)
  const ship = buildShip3D(p.color);
  const shipN = isEarth ? new V3(0.055, 0.992, -0.105).normalize() : new V3(0, 0.992, -0.125).normalize();
  orientOnSphere(ship, shipN, R, topoH(shipN.x, shipN.y, shipN.z) + 1.0, 0);
  scene.add(ship);

  // Stationen auf Vorder- UND Rückseite (Fernseite) platzieren
  const interact = [];
  const sts = (p.stations && p.stations.length) ? p.stations : [{ title: p.name, text: p.desc || '' }];
  sts.forEach((st, i) => {
    const isFar = (i === sts.length - 1 && sts.length >= 3) || /Fernseite|Rückseite/i.test(st.title);
    let n;
    if(isEarth && st.v73Portal === 'heidelberg-camp'){
      n = new V3(0.075, 0.995, -0.045).normalize();
    } else if(isEarth && !isFar){
      const eSpots = [[0.095, -0.035], [-0.145, 0.155], [-0.195, 0.245], [-0.088, 0.145]];
      const sp = eSpots[i % eSpots.length];
      n = new V3(sp[0], Math.sqrt(Math.max(0.1, 1 - sp[0]*sp[0] - sp[1]*sp[1])), sp[1]).normalize();
    } else if(isFar){
      // Gegenüberliegende Hemisphäre (Fernseite)!
      n = new V3(0.15, -0.96, 0.22).normalize();
    } else {
      const ang = (i / Math.max(1, sts.length - 1)) * Math.PI * 1.65 - 0.8;
      const distRad = 0.11 + (i % 2) * 0.065;
      n = new V3(Math.sin(ang) * distRad, Math.cos(distRad), Math.cos(ang) * distRad).normalize();
    }
    let mesh;
    if(isEarth && st.v73Portal === 'heidelberg-camp'){
      mesh = buildCampTent(1.15);
    } else if(p.isWeltvision && st.v73Portal === 'weltvision-blitzlicht'){
      mesh = buildWeltvisionStudio();
    } else if(isEarth){
      // Geerdeter Heidelberger Holz-/Sandstein-Wegweiser statt Sci-Fi-Laserstrahl
      const sign = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.2, 8), mat('#6b472b', { roughness: 0.88 }));
      post.position.y = 1.1; sign.add(post);
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.62, 0.14), mat('#d9b682', { roughness: 0.82 }));
      board.position.y = 2.05; sign.add(board);
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mat('#ffe094', { emissive: '#ffba42', emissiveIntensity: 0.9 }));
      lantern.position.y = 2.55; sign.add(lantern);
      sign.userData.gem = lantern; sign.userData.phase = i * 1.1;
      mesh = sign;
    } else {
      mesh = buildKiosk(i === 0 ? (p.color || '#38bdf8') : (p.color2 || p.color || '#f5c451'), i, isFar);
    }
    orientOnSphere(mesh, n, R, topoH(n.x, n.y, n.z), i * 0.7);
    scene.add(mesh);
    interact.push({ st, label: st.title, normal: n, mesh, isFar });
  });

  // 3D-Coach- & Charakter-NPCs mit Live-Sprechblasen-Dialogen
  const dialogues = [];
  let coachNpc = null;
  if(isEarth){
    const hdNpcs = [
      {
        id: 'maya', name: 'Maya', role: 'Meister · Heidelberg-Führung & Lagerbau', color: '#f5c451',
        nx: -0.038, nz: 0.028, yaw: -0.45,
        greeting: 'Willkommen am Philosophenweg über Heidelberg! Vor dir liegen der Neckar, die 3D Alte Brücke und oben am Königstuhl das Heidelberger Schloss.',
        nodes: {
          start: [
            { label: 'Zeig mir die Alte Brücke & Altstadt', reply: 'Direkt unter uns spannt sich die Alte Brücke aus rotem Neckar-Sandstein mit ihren offenen Bögen und dem weißen Brückentor. Lauf einfach geradeaus hinunter!', next: 'bridge' },
            { label: 'Wie baue ich mein RTS-Lager auf?', reply: 'Tippe auf „⛺ Lager bauen“ oder geh zum Zeltlager am Hang. Dort errichtest du Werkstätten, Marktplatz und Aussichtsturm und schickst Helfer los.', action: 'camp', next: 'camp' },
            { label: 'Wen kann ich hier noch treffen?', reply: 'Am Ufer wartet Alisha mit ihrem Freestyle-Beat, und an der Altstadt-Promenade berät dich Doris Mayer zu Fokus und Business-Flow.', next: 'people' }
          ],
          bridge: [
            { label: 'Was sieht man oben am Königstuhl?', reply: 'Dort thront das Heidelberger Schloss im warmen Golden-Hour-Licht – umgeben vom dichten Odenwald. Und dahinter siehst du die echte Erdkrümmung ins All!', next: 'start' },
            { label: 'Mit Doris Mayer sprechen', reply: 'Ich verbinde dich direkt zu Doris Mayer an der Neckar-Promenade.', switchTo: 'doris' }
          ],
          camp: [
            { label: '⛺ Lager-Menü jetzt öffnen', reply: 'Auf geht’s – dein Heidelberger Zeltlager wartet!', triggerCamp: true },
            { label: 'Zurück zu den Heidelberg-Tipps', reply: 'Sehr gern – frag mich jederzeit nach der Stadt oder den Galaxien.', next: 'start' }
          ],
          people: [
            { label: '🎤 Direkt mit Alisha sprechen', reply: 'Alisha steht gleich links am Aussichtspunkt – ich hol sie rüber!', switchTo: 'alisha' },
            { label: '✨ Direkt mit Doris Mayer sprechen', reply: 'Doris Mayer freut sich auf das Gespräch mit dir!', switchTo: 'doris' }
          ]
        }
      },
      {
        id: 'doris', name: 'Doris Mayer', role: 'Mindset- & Business-Coach · Vision & Flow', color: '#ffd980',
        nx: -0.052, nz: 0.088, yaw: 0.25,
        greeting: 'Schön, dass du da bist! Ich bin Doris Mayer. Von hier überblickst du das ganze Neckartal – genau diese Klarheit holen wir jetzt auch in dein nächstes Projekt.',
        nodes: {
          start: [
            { label: 'Was ist mein klarster nächster Schritt?', reply: 'Wähle heute genau EINE Sache mit größter Hebelwirkung und bring sie in 25 Minuten fokussiert ins Rollen – ohne Nebengeräusche.', next: 'focus' },
            { label: 'Wie halte ich im Alltag den Flow?', reply: 'Kurze bewusste Pausen wie dieser Blick über Heidelberg halten deinen Kopf frei. Erst Klarheit, dann Tempo.', next: 'focus' },
            { label: 'Zurück zu Maya wechseln', reply: 'Maya wartet direkt oben am Aussichtspfad auf dich!', switchTo: 'maya' }
          ],
          focus: [
            { label: 'Danke Doris Mayer, ich setze es um!', reply: 'Stark! Wenn du bereit bist, heb mit T wieder ins Raumschiff ab oder erkunde das Heidelberger Schloss.', next: 'start' },
            { label: '🎤 Mit Alisha einen Beat starten', reply: 'Gute Energie! Ich schalte rüber zu Alisha.', switchTo: 'alisha' }
          ]
        }
      },
      {
        id: 'alisha', name: 'Alisha', role: 'Rap-Artist · Beats & Freestyle', color: '#38bdf8',
        portrait: 'assets/alisha-portrait.jpg',
        nx: 0.036, nz: 0.048, yaw: 0.45,
        greeting: 'Yo! Ich bin Alisha – krasser Ausblick über den Neckar und das Schloss im Sonnenuntergang, oder? Lust auf einen kurzen Heidelberg-Freestyle?',
        nodes: {
          start: [
            { label: '🎤 Drop den Heidelberg-Beat!', reply: 'Beat läuft! „Rote Steine, Alte Brücke, Golden Hour überm Tal – von Heidelberg ins ganze All!“', triggerRap: true, next: 'beat' },
            { label: 'Wie funktioniert die direkte Steuerung?', reply: 'Super direkt: Hoch, Runter, Links, Rechts bewegen dich sofort genau so, wie deine Kamera schaut – ganz ohne umständliches Vorher-Drehen!', next: 'beat' },
            { label: 'Mit Maya sprechen', reply: 'Maya steht direkt neben dem Aussichtspfad – viel Spaß beim Erkunden!', switchTo: 'maya' }
          ],
          beat: [
            { label: '🔥 Noch eine Line!', reply: '„Königstuhl im Abendgold, Sterne überm Horizont – neues Kapitel, voller Fokus, wir sind am Start!“', next: 'start' },
            { label: '✨ Mit Doris Mayer sprechen', reply: 'Ich gebe rüber an Doris Mayer!', switchTo: 'doris' }
          ]
        }
      }
    ];
    for(const npc of hdNpcs){
      const mesh = npc.id === 'alisha' ? buildAlisha3D().root : buildCoachNPC(npc.color);
      const ny = Math.sqrt(Math.max(0.1, 1 - npc.nx * npc.nx - npc.nz * npc.nz));
      const cn = new V3(npc.nx, ny, npc.nz).normalize();
      orientOnSphere(mesh, cn, R, topoH(cn.x, cn.y, cn.z), npc.yaw);
      scene.add(mesh);
      if(!coachNpc) coachNpc = mesh;
      dialogues.push(npc);
      interact.push({
        st: { title: '💬 ' + npc.name + ' (' + npc.role + ')', text: npc.greeting, dialogueNpc: npc },
        label: 'Mit ' + npc.name + ' sprechen',
        normal: cn,
        mesh,
        isCoach: true,
        dialogueNpc: npc
      });
    }
  } else if(p.v73Coach){
    coachNpc = buildCoachNPC(p.v73Coach.color || '#f5c451');
    const cn = new V3(-0.075, 0.995, 0.065).normalize();
    orientOnSphere(coachNpc, cn, R, topoH(cn.x, cn.y, cn.z), 0.5);
    scene.add(coachNpc);
    const genericNpc = {
      id: 'coach', name: p.v73Coach.name, role: p.v73Coach.role, color: p.v73Coach.color || '#f5c451',
      greeting: p.v73Coach.greeting,
      nodes: {
        start: [
          { label: 'Was kann ich auf diesem Planeten entdecken?', reply: (p.v73Coach.tips && p.v73Coach.tips[0]) || ('Erkunde alle Stationen rund um ' + p.name + ' – auch auf der Fernseite!'), next: 'more' },
          { label: 'Hast du noch einen Tipp?', reply: (p.v73Coach.tips && p.v73Coach.tips[1]) || 'Du kannst jederzeit mit T abheben oder oben zwischen 3D und Webseite wechseln.', next: 'start' }
        ],
        more: [
          { label: 'Alles klar, danke!', reply: 'Viel Freude beim Erkunden von ' + p.name + '!', next: 'start' }
        ]
      }
    };
    dialogues.push(genericNpc);
    interact.push({
      st: { title: '💬 Coach ' + p.v73Coach.name + ' (' + p.v73Coach.role + ')', text: p.v73Coach.greeting, v73Portal: sts[0] && sts[0].v73Portal, dialogueNpc: genericNpc },
      label: 'Mit ' + p.v73Coach.name + ' sprechen',
      normal: cn,
      mesh: coachNpc,
      isCoach: true,
      dialogueNpc: genericNpc
    });
  }

  // Spieler-Container + 3D-Held
  const player = new THREE.Group();
  const heroId = savedHero() || 'leo';
  const built = makeHeroModel(heroId);
  const hero = built.root;
  const heroAnim = built.animate;
  player.add(hero);
  scene.add(player);

  // Startposition oben auf dem Philosophenweg-Aussichtspfad (0,1,0), Blickrichtung +Z ins Neckartal
  const up = new V3(0, 1, 0);
  const fwd = new V3(0, 0, 1);
  const camFwd = new V3(0, 0, 1);

  return {
    scene, globe, R, topoH, p, isEarth, heidelbergWorld, dialogues,
    player, hero, heroAnim, heroId,
    up, fwd, camFwd, jumpY: 0, vy: 0, walkPhase: 0,
    interact, coachNpc, near: null, goto: null, bursts: [],
    camp: {
      holz: 120, stein: 80, energie: 60,
      buildings: [], helpers: [], rallyNormal: null, rallyMesh: null,
      settingRally: false, resAcc: 0
    }
  };
}

// ---------- Heidelberg RTS-Zeltlager Gameplay (100% original prozedural, 100% eigene Assets) ----------
const CAMP_DEFS = [
  { id: 'zeltlager', name: '⛺ Zeltlager', holz: 30, stein: 10, desc: 'Entsendet +2 animierte 3D-Helfer ins Lager' },
  { id: 'werkstatt', name: '🔨 Werkstatt', holz: 40, stein: 25, desc: '+4 Holz & +3 Stein pro Zyklus' },
  { id: 'marktplatz', name: '🏛️ Marktplatz', holz: 45, stein: 35, desc: '+5 Energie & belebter Handelsplatz' },
  { id: 'aussichtsturm', name: '🗼 Aussichtsturm', holz: 35, stein: 45, desc: 'Weitblick über Neckar, Schloss & Hügel' }
];

function spawnHelper(){
  if(!S) return;
  const idx = S.camp.helpers.length;
  const mesh = buildHelperFigure(idx);
  const a = idx * 1.4 + 0.4;
  const n = new V3(0.06 + Math.cos(a)*0.04, 0.99, 0.065 + Math.sin(a)*0.04).normalize();
  orientOnSphere(mesh, n, S.R, S.topoH(n.x, n.y, n.z), a);
  S.scene.add(mesh);
  S.camp.helpers.push({ mesh, normal: n, phase: idx * 1.1, orbitA: a });
}

function setRallyAt(normal){
  if(!S) return;
  const n = normal.clone().normalize();
  S.camp.rallyNormal = n;
  S.camp.settingRally = false;
  if(!S.camp.rallyMesh){
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), mat('#f8fafc')); pole.position.y = 1.6; g.add(pole);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.08), mat('#ef4444', { emissive: '#ef4444', emissiveIntensity: 1.2 }));
    flag.position.set(0.55, 2.85, 0); g.add(flag);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.07, 6, 24), mat('#fde68a', { emissive: '#fde68a', emissiveIntensity: 1.4 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.12; g.add(ring);
    S.camp.rallyMesh = g;
    S.scene.add(g);
  }
  orientOnSphere(S.camp.rallyMesh, n, S.R, S.topoH(n.x, n.y, n.z), 0);
  caption('🚩 Sammelpunkt gesetzt – Helfer marschieren über die Hügel dorthin!');
  if($('#campPanel') && !$('#campPanel').hidden) renderCampMenu();
}

function buildCampStructure(kind){
  if(!S) return;
  const def = CAMP_DEFS.find(d => d.id === kind);
  if(!def) return;
  const c = S.camp;
  if(c.holz < def.holz || c.stein < def.stein){
    caption('Zu wenig Ressourcen – klicke kurz auf ⛏ Sammeln!');
    return;
  }
  c.holz -= def.holz; c.stein -= def.stein;
  const idx = c.buildings.length;
  const a = idx * 1.15 + 0.35;
  const rad = 0.085 + (idx % 3) * 0.032;
  const n = new V3(S.up.x + Math.cos(a)*rad, S.up.y, S.up.z + Math.sin(a)*rad).normalize();
  const mesh = buildRTSBuilding(kind);
  orientOnSphere(mesh, n, S.R, S.topoH(n.x, n.y, n.z), a);
  S.scene.add(mesh);
  c.buildings.push({ kind, name: def.name, level: 1, normal: n, mesh });
  if(kind === 'zeltlager'){ spawnHelper(); spawnHelper(); }
  else if(c.helpers.length === 0){ spawnHelper(); }
  caption('✅ ' + def.name + ' im 3D-Heidelberg-Lager errichtet!');
  renderCampMenu();
}

function renderCampMenu(){
  const el = $('#campPanel');
  if(!el || !S) return;
  const c = S.camp;
  el.innerHTML =
    '<div class="campHead"><div><small>Heidelberg · RTS-Aufbaulager (100% prozedural)</small><h3>⛺ Lager- & Siedlungsbau</h3></div><button type="button" class="close" id="campClose">×</button></div>'+
    '<div class="campRes">'+
      '<span>🪵 Holz <b>'+Math.floor(c.holz)+'</b></span>'+
      '<span>🪨 Stein <b>'+Math.floor(c.stein)+'</b></span>'+
      '<span>✨ Energie <b>'+Math.floor(c.energie)+'</b></span>'+
      '<span>👥 Helfer <b>'+c.helpers.length+'</b></span>'+
    '</div>'+
    '<div class="campGrid">'+
      CAMP_DEFS.map(d => '<button type="button" class="campCard" data-cb="'+d.id+'"><b>'+d.name+'</b><small>'+d.desc+'</small><em>🪵 '+d.holz+' · 🪨 '+d.stein+'</em></button>').join('')+
    '</div>'+
    '<div class="campActs">'+
      '<button type="button" class="tapBtn" id="campGather">⛏ Ressourcen sammeln (+20)</button>'+
      '<button type="button" class="copyBtn" id="campRally">🚩 Sammelpunkt hier setzen</button>'+
      '<button type="button" class="copyBtn" id="campSpawn">👥 +1 Helfer entsenden</button>'+
    '</div>'+
    (c.buildings.length ? '<p class="campBuilt">Gebaut ('+c.buildings.length+'): '+c.buildings.map(b => b.name).join(' · ')+'</p>' : '<p class="campBuilt">Noch keine Gebäude platziert – baue dein erstes Zeltlager oder eine Werkstatt!</p>');
  $('#campClose').onclick = () => { el.hidden = true; };
  el.querySelectorAll('[data-cb]').forEach(b => b.onclick = () => buildCampStructure(b.dataset.cb));
  $('#campGather').onclick = () => { c.holz += 20; c.stein += 15; c.energie += 10; renderCampMenu(); };
  $('#campRally').onclick = () => { setRallyAt(S.up.clone().addScaledVector(S.fwd, 0.08).normalize()); };
  $('#campSpawn').onclick = () => { spawnHelper(); caption('👥 Neuer animierter Helfer im Lager!'); renderCampMenu(); };
}

function openCampMenu(){
  if(!S) return;
  const el = $('#campPanel');
  if(!el) return;
  renderCampMenu();
  el.hidden = false;
}

// ---------- Sphärische Steuerung (Voll-Umrundung bis zur Rückseite) ----------
function turnPlayer(angle){
  if(!S) return;
  S.fwd.applyAxisAngle(S.up, angle).normalize();
}

// Direkte kamerarelative Kugelbewegung (parallel-transportiert camFwd & richtet Charakter sanft in Laufrichtung aus)
function stepSphereDir(dir, dt, speed){
  if(!S || dir.lengthSq() < 1e-6) return;
  const d = dir.clone().normalize();
  const ang = (speed * dt) / S.R;
  const axis = new V3().crossVectors(S.up, d).normalize();
  S.up.applyAxisAngle(axis, ang).normalize();
  S.camFwd.applyAxisAngle(axis, ang);
  S.camFwd.addScaledVector(S.up, -S.camFwd.dot(S.up)).normalize();
  S.fwd.applyAxisAngle(axis, ang);
  S.fwd.lerp(d, Math.min(1, dt * 11));
  S.fwd.addScaledVector(S.up, -S.fwd.dot(S.up)).normalize();
}
function stepSphere(moveFwd, moveStrafe, dt, speed){
  if(!S) return;
  const camRight = new V3().crossVectors(S.camFwd, S.up).normalize();
  const dir = new V3();
  if(moveFwd) dir.addScaledVector(S.camFwd, moveFwd);
  if(moveStrafe) dir.addScaledVector(camRight, moveStrafe);
  stepSphereDir(dir, dt, speed);
}

function updatePlayerTransform(){
  if(!S) return;
  const h = S.topoH(S.up.x, S.up.y, S.up.z);
  S.player.position.copy(S.up).multiplyScalar(S.R + h + S.jumpY);
  const right = new V3().crossVectors(S.up, S.fwd).normalize();
  const m = new THREE.Matrix4().makeBasis(right, S.up, S.fwd);
  S.player.quaternion.setFromRotationMatrix(m);
}

function tapAt(cx, cy){
  if(!S || !camera || choiceOpen || panelOpen()) return;
  const rect = $('#w3dCanvas').getBoundingClientRect();
  const ndc = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
  const ray = new THREE.Raycaster();
  ray.setFromCamera(ndc, camera);
  // Stationen prüfen
  for(const it of S.interact){
    if(ray.intersectObject(it.mesh, true).length){
      openSt(it);
      return;
    }
  }
  // Boden auf der Kugel treffen -> hinlaufen (oder Sammelpunkt setzen)
  const hit = ray.intersectObject(S.globe, false);
  if(hit.length){
    const n = hit[0].point.clone().normalize();
    if(S.camp.settingRally){ setRallyAt(n); return; }
    S.goto = { normal: n };
  }
}

// ---------- Live Charakter-Dialoge (Sprechblasen + klickbare Antwort-Optionen) ----------
let activeDlg = null;
function closeDialogue(){
  activeDlg = null;
  const el = $('#w3Dialogue');
  if(el) el.hidden = true;
}
function renderDialogue(){
  const el = $('#w3Dialogue');
  if(!el || !activeDlg) return;
  const npc = activeDlg.npc;
  const optsList = (npc.nodes && npc.nodes[activeDlg.node]) || (npc.nodes && npc.nodes.start) || [];
  const portraitHtml = npc.portrait
    ? '<img class="w3DlgAv" src="' + esc(npc.portrait) + '" alt="' + esc(npc.name) + '">'
    : '<span class="w3DlgDot" style="background:' + esc(npc.color || '#f5c451') + '">' + esc(npc.name.charAt(0)) + '</span>';
  const bubblesHtml = activeDlg.history.map(m =>
    '<div class="w3Bubble ' + (m.from === 'player' ? 'me' : 'npc') + '">' +
      '<span class="w3BName">' + esc(m.speaker) + '</span>' +
      '<p>' + esc(m.text) + '</p>' +
    '</div>'
  ).join('');
  const btnsHtml = optsList.map((o, idx) =>
    '<button type="button" class="w3DlgOpt" data-opt="' + idx + '">' + esc(o.label) + '</button>'
  ).join('');
  el.innerHTML =
    '<div class="w3DlgCard">' +
      '<div class="w3DlgHead">' +
        portraitHtml +
        '<div class="w3DlgMeta"><strong>' + esc(npc.name) + '</strong><span>' + esc(npc.role) + '</span></div>' +
        '<button type="button" class="w3DlgClose" id="w3DlgClose" aria-label="Dialog schließen">×</button>' +
      '</div>' +
      '<div class="w3DlgFeed" id="w3DlgFeed">' + bubblesHtml + '</div>' +
      '<div class="w3DlgOpts">' + btnsHtml + '</div>' +
    '</div>';
  el.hidden = false;
  const feed = $('#w3DlgFeed');
  if(feed) feed.scrollTop = feed.scrollHeight;
  const cl = $('#w3DlgClose');
  if(cl) cl.onclick = () => closeDialogue();
  el.querySelectorAll('.w3DlgOpt').forEach(b => {
    b.onclick = () => {
      const choice = optsList[Number(b.dataset.opt)];
      if(!choice) return;
      const heroName = heroInfo(S && S.heroId).name;
      activeDlg.history.push({ from: 'player', speaker: heroName, text: choice.label });
      activeDlg.history.push({ from: 'npc', speaker: npc.name, text: choice.reply });
      if(choice.triggerRap) toggleAlishaRap();
      if(choice.triggerCamp){ closeDialogue(); openCampMenu(); return; }
      if(choice.switchTo && S && S.dialogues){
        const nextNpc = S.dialogues.find(d => d.id === choice.switchTo);
        if(nextNpc){ openDialogue(nextNpc); return; }
      }
      activeDlg.node = choice.next || 'start';
      renderDialogue();
    };
  });
}
function openDialogue(npc){
  if(!npc) return;
  activeDlg = {
    npc,
    node: 'start',
    history: [{ from: 'npc', speaker: npc.name, text: npc.greeting }]
  };
  renderDialogue();
}

function openSt(it){
  if(!S || !it) return;
  if(it.dialogueNpc || (it.st && it.st.dialogueNpc)){
    openDialogue(it.dialogueNpc || it.st.dialogueNpc);
    return;
  }
  if(window.V73Portal && it.st && it.st.v73Portal){
    if(window.V73Portal.open(S.p, it.st)) return;
  }
  if(opts && opts.openStation) opts.openStation(it.st);
}

function size(){
  if(!renderer || !camera) return;
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setSize(w, h, false);
  camera.aspect = w / Math.max(1, h);
  camera.updateProjectionMatrix();
}

// ---------- Hauptschleife ----------
function tick(now){
  if(!active || !S) return;
  raf = requestAnimationFrame(tick);
  if(document.hidden || (window.V73Portal && window.V73Portal.viewMode === 'web')) return;
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;

  // Sanftes Exponential-Damping für Mobile-D-Pad (~200ms Anlauf, weiches Auslaufen, ~60% ruhigere Drehung)
  const ramp = 1 - Math.exp(-dt * (Math.abs(dpadRaw.x) + Math.abs(dpadRaw.y) > 0 ? 5.2 : 6.8));
  dpadSmooth.x += (dpadRaw.x - dpadSmooth.x) * ramp;
  dpadSmooth.y += (dpadRaw.y - dpadSmooth.y) * ramp;
  if(Math.abs(dpadSmooth.x) < 0.01) dpadSmooth.x = 0;
  if(Math.abs(dpadSmooth.y) < 0.01) dpadSmooth.y = 0;

  let moving = false;
  if(!choiceOpen && !panelOpen() && $('#w3Pick').hidden){
    // Direkte kamerarelative Richtungssteuerung (kein Tank-Steuern / kein Vorher-Drehen!)
    const keyFwd = (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 1 : 0);
    const keyStrafe = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
    const run = keys['shift'] ? 1.55 : 1.0;

    const fwdAmt = Math.max(-1, Math.min(1, keyFwd + (-dpadSmooth.y)));
    const strafeAmt = Math.max(-1, Math.min(1, keyStrafe + dpadSmooth.x));
    if(Math.hypot(fwdAmt, strafeAmt) > 0.02){
      stepSphere(fwdAmt, strafeAmt, dt, 14.2 * run);
      S.goto = null;
      moving = true;
    } else if(S.goto){
      const toGoal = S.goto.normal.clone().sub(S.up);
      if(toGoal.length() < 0.022){ S.goto = null; }
      else {
        const tang = toGoal.addScaledVector(S.up, -toGoal.dot(S.up)).normalize();
        stepSphereDir(tang, dt, 13.5);
        moving = true;
      }
    }
  }

  // Sprung-Physik
  if(S.jumpY > 0 || S.vy !== 0){
    S.jumpY += S.vy * dt;
    S.vy -= 22 * dt;
    if(S.jumpY <= 0){ S.jumpY = 0; S.vy = 0; }
  }

  // 3D-Charakter-Animation (flüssiger Gang, Arm-/Beinschwung, Idle-Atmen)
  if(moving) S.walkPhase += dt * (keys['shift'] ? 12 : 8.5);
  else S.walkPhase += dt * 1.6;
  if(S.heroAnim){
    try { S.heroAnim(moving ? 'walk' : 'idle', S.walkPhase); } catch(e){}
  } else if(S.hero){
    S.hero.position.y = moving ? Math.abs(Math.sin(S.walkPhase)) * 0.16 : Math.sin(S.walkPhase) * 0.03;
    S.hero.rotation.z = moving ? Math.sin(S.walkPhase) * 0.05 : 0;
  }

  updatePlayerTransform();

  // Third-Person-Kamera (Open-World-Aussichtswinkel: Held leicht links-mittig, Alte Brücke, Neckar & Schloss komplett frei!)
  const camRightVec = new V3().crossVectors(S.camFwd, S.up).normalize();
  const camUpOff = S.isEarth ? 3.85 : 5.2;
  const camBackOff = S.isEarth ? -7.6 : -11.8;
  const camSideOff = S.isEarth ? 2.65 : 0;
  const camTargetPos = S.player.position.clone()
    .addScaledVector(S.up, camUpOff)
    .addScaledVector(S.camFwd, camBackOff)
    .addScaledVector(camRightVec, camSideOff);
  camera.position.lerp(camTargetPos, Math.min(1, dt * 8.0));
  camera.up.lerp(S.up, Math.min(1, dt * 8.0)).normalize();
  const lookAtPt = S.player.position.clone()
    .addScaledVector(S.up, S.isEarth ? 0.55 : 1.8)
    .addScaledVector(S.camFwd, S.isEarth ? 28 : 12)
    .addScaledVector(camRightVec, S.isEarth ? 2.95 : 0);
  camera.lookAt(lookAtPt);
  if(S.heidelbergWorld && S.heidelbergWorld.update) S.heidelbergWorld.update(now * 0.001, dt);

  // Stationen, Coach-Halo & Helden-Fähigkeit animieren
  const t = now * 0.001;
  let near = null, bestAng = 0.085;
  for(const it of S.interact){
    const ud = it.mesh.userData || {};
    if(ud.gem) ud.gem.rotation.y = t * 1.2 + (ud.phase || 0);
    if(ud.ring) ud.ring.scale.setScalar(1 + Math.sin(t * 2.4 + (ud.phase || 0)) * 0.06);
    if(ud.halo) ud.halo.position.y = 1.82 + Math.sin(t * 2.8) * 0.07;
    const ang = S.up.angleTo(it.normal);
    if(ang < bestAng){ bestAng = ang; near = it; }
  }
  S.near = near;
  const actBtn = $('#w3Act');
  if(actBtn){
    if(near){ actBtn.hidden = false; actBtn.textContent = '✨ ' + near.label + ' öffnen'; }
    else { actBtn.hidden = true; }
  }

  // Minimalistische Kompass-Leiste oben Mitte (wie im Heidelberg-Zielbild)
  const comp = $('#w3Compass');
  if(comp){
    const deg = ((Math.round(Math.atan2(-S.camFwd.x, S.camFwd.z) * 180 / Math.PI) % 360) + 360) % 360;
    const dirs = ['S','SW','W','NW','N','NO','O','SO'];
    const dLab = dirs[Math.round(deg / 45) % 8];
    comp.innerHTML = S.isEarth
      ? '<span class="cTick"></span><span class="cMark">🌉 Alte Brücke</span><span class="cCenter">▾ ' + dLab + ' · Heidelberg</span><span class="cMark">🏰 Schloss</span><span class="cTick"></span>'
      : '<span class="cTick"></span><span class="cCenter">▾ ' + dLab + ' · ' + (S.up.y >= 0 ? 'Nord' : 'Fernseite') + '</span><span class="cTick"></span>';
  }

  // RTS-Lager Ressourcen & animierte 3D-Helfer auf der Kugel
  if(S.isEarth && S.camp){
    S.camp.resAcc += dt;
    if(S.camp.resAcc >= 2.0){
      S.camp.resAcc = 0;
      const ws = S.camp.buildings.filter(b => b.kind === 'werkstatt').length;
      const mk = S.camp.buildings.filter(b => b.kind === 'marktplatz').length;
      S.camp.holz += 1 + ws * 4;
      S.camp.stein += 0.5 + ws * 3;
      S.camp.energie += 1 + mk * 5;
    }
    const rally = S.camp.rallyNormal;
    for(const h of S.camp.helpers){
      h.phase += dt * 7.5;
      const goal = rally || new V3(0.06 + Math.cos(t * 0.4 + h.orbitA) * 0.06, 0.99, 0.065 + Math.sin(t * 0.4 + h.orbitA) * 0.06).normalize();
      const diff = goal.clone().sub(h.normal);
      if(diff.length() > 0.015){
        h.normal.addScaledVector(diff.normalize(), dt * 0.045).normalize();
      }
      orientOnSphere(h.mesh, h.normal, S.R, S.topoH(h.normal.x, h.normal.y, h.normal.z), Math.atan2(diff.x, diff.z));
      const legs = h.mesh.userData.legs;
      if(legs){ legs[0].rotation.x = Math.sin(h.phase) * 0.55; legs[1].rotation.x = -Math.sin(h.phase) * 0.55; }
    }
  }

  // Ability-Ringe
  if(abCd > 0) abCd = Math.max(0, abCd - dt);
  for(let i = S.bursts.length - 1; i >= 0; i--){
    const b = S.bursts[i]; b.t += dt;
    b.mesh.scale.setScalar(1 + b.t * 5.2);
    b.mesh.material.opacity = Math.max(0, 0.9 - b.t * 1.1);
    if(b.t > 0.85){ S.player.remove(b.mesh); b.mesh.geometry.dispose(); b.mesh.material.dispose(); S.bursts.splice(i, 1); }
  }

  renderer.render(sceneOrNull(), camera);
}
function sceneOrNull(){ return S ? S.scene : null; }

function planetUrl(p){
  if(p && p.webUrl) return p.webUrl;
  const own = /galaxy-two\/?(\?|$)/;
  const l = ((p && p.stations) || []).map(x => x.link).filter(Boolean).filter(u => /^https?:\/\//.test(u));
  return l.find(u => !own.test(u)) || null;
}

function showChoice(p){
  const c = $('#landChoice'); if(!c) return;
  choiceOpen = true; c.hidden = false;
  $('#lcKick').textContent = (p.galaxy ? p.galaxy.name + ' · ' : '') + 'Gelandet';
  $('#lcTitle').textContent = p.name + ' – wie möchtest du ihn erkunden?';
  const u = planetUrl(p), wb = $('#lcWeb');
  wb.disabled = !u; wb.dataset.url = u || '';
  $('#lcWebSub').textContent = u ? ('Öffnet ' + u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0] + ' in einem neuen Tab') : 'Keine eigene Webseite hinterlegt';
}
function hideChoice(){ choiceOpen = false; const c = $('#landChoice'); if(c) c.hidden = true; }

function disposeObj(o){
  if(!o) return;
  o.traverse(n => {
    if(n.geometry) n.geometry.dispose();
    if(n.material){ (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => m.dispose()); }
  });
}

function leave(){
  exit();
  if(opts && opts.takeoff) opts.takeoff();
}

function enter(p, o){
  if(new URLSearchParams(location.search).get('walk') === '2d' || !webglOK()) return false;
  try {
    buildUI();
    if(!renderer){
      renderer = new THREE.WebGLRenderer({ canvas: $('#w3dCanvas'), antialias: !LOW, powerPreference: 'high-performance' });
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.26;
      camera = new THREE.PerspectiveCamera(56, innerWidth / Math.max(1, innerHeight), 0.25, 1600);
    }
    if(S) disposeObj(S.scene);
    opts = o || {};
    S = buildScene(p);
    // Starte auf der Erde gleich mit 2 animierten Lager-Helfern für lebendiges Heidelberg!
    if(S.isEarth){ spawnHelper(); spawnHelper(); }

    $('#w3Title').textContent = (p.galaxy ? p.galaxy.short + ' · ' : '') + p.name;
    // Offen sichtbarer direkter Webseiten-Link in der Surface-HUD
    const wl = $('#w3WebLink');
    const url = planetUrl(p);
    if(wl){
      if(url){
        const dom = url.replace(/^https?:\/\/(www\.)?/,'').split('/')[0];
        wl.href = url;
        wl.textContent = '🌐 ' + dom + ' ↗';
        wl.hidden = false;
      } else {
        wl.hidden = true;
      }
    }
    // Spezial-Button für Erde (⛺ Lager bauen) oder WELTVISION (📸 Blitzlicht)
    const sp = $('#w3Special');
    if(sp){
      if(p.isEarth){
        sp.hidden = false; sp.textContent = '⛺ Lager bauen';
        sp.onclick = () => openCampMenu();
      } else if(p.isWeltvision){
        sp.hidden = false; sp.textContent = '📸 Blitzlicht';
        sp.onclick = () => { if(window.V73Portal) window.V73Portal.open(p, { title: '📸 Blitzlicht', v73Portal: 'weltvision-blitzlicht' }); };
      } else {
        sp.hidden = true; sp.onclick = null;
      }
    }

    const r = $('#w3d'); r.hidden = false;
    document.body.classList.add('walk3d');
    size();
    active = true; last = performance.now();
    // Kamera sofort sauber positionieren
    updatePlayerTransform();
    const initR = new V3().crossVectors(S.camFwd, S.up).normalize();
    camera.position.copy(S.player.position).addScaledVector(S.up, S.isEarth ? 3.85 : 5.2).addScaledVector(S.camFwd, S.isEarth ? -7.6 : -11.8).addScaledVector(initR, S.isEarth ? 2.65 : 0);
    camera.up.copy(S.up);
    camera.lookAt(S.player.position.clone().addScaledVector(S.up, S.isEarth ? 0.55 : 1.8).addScaledVector(S.camFwd, S.isEarth ? 28 : 12).addScaledVector(initR, S.isEarth ? 2.95 : 0));
    const tb = $('#w3TalkBtn');
    if(tb) tb.hidden = !(S.dialogues && S.dialogues.length);
    const pb = $('#w3Power'); if(pb) pb.innerHTML = S.heroId === 'alisha' ? '🎤<small>Rap</small>' : '✨<small>Power</small>';
    showChoice(p);
    raf = requestAnimationFrame(tick);
    return true;
  } catch(err){
    console.warn('walk3d fallback:', err);
    return false;
  }
}

function exit(){
  stopRap();
  if(!S && !active) return;
  active = false; cancelAnimationFrame(raf);
  const r = $('#w3d'); if(r) r.hidden = true;
  const cp = $('#campPanel'); if(cp) cp.hidden = true;
  closeDialogue();
  if($('#w3Pick')) closePick();
  document.body.classList.remove('walk3d');
  for(const k in keys) keys[k] = false;
  dpadRaw.x = dpadRaw.y = dpadSmooth.x = dpadSmooth.y = 0; dpadPtr = null;
  hideChoice();
  if(S){ disposeObj(S.scene); S = null; }
}

function showChoice2D(p, o){
  try { buildUI(); } catch(e){ return false; }
  const c = $('#landChoice'); if(!c) return false;
  if(c.parentElement !== document.body) document.body.appendChild(c);
  c.classList.add('on2d');
  opts = Object.assign({}, o || {});
  showChoice(p);
  return true;
}

document.addEventListener('visibilitychange', () => {
  if(!active) return;
  if(document.hidden){ cancelAnimationFrame(raf); raf = 0; }
  else if(!raf){ last = performance.now(); raf = requestAnimationFrame(tick); }
});
window.GalaxyWalk3D = {
  openDialogueById(id){
    if(!S || !S.dialogues) return false;
    const npc = id ? S.dialogues.find(d => d.id === id) : S.dialogues[0];
    if(!npc) return false;
    openDialogue(npc); return true;
  },
  getState(){
    if(!S) return null;
    return {
      up: S.up.toArray(),
      fwd: S.fwd.toArray(),
      camFwd: S.camFwd.toArray(),
      dpr: renderer ? renderer.getPixelRatio() : 0,
      heroId: S.heroId,
      isEarth: S.isEarth
    };
  },
  enter, exit, showChoice2D, openCampMenu, hideChoice, pickHero,
  get active(){ return active; },
  openCoachDialogue(){ if(S.dialogues && S.dialogues.length){ openDialogue(S.dialogues[0]); } },
  HEROES,
  get state(){
    return S ? {
      x: S.player.position.x, y: S.player.position.y, z: S.player.position.z,
      globeR: S.R, hemi: S.up.y >= 0 ? 'north' : 'south',
      hero: S.heroId, near: S.near && S.near.label,
      stations: S.interact.length, picking: !$('#w3Pick').hidden,
      campBuildings: S.camp ? S.camp.buildings.length : 0,
      campHelpers: S.camp ? S.camp.helpers.length : 0
    } : null;
  },
  walkTo(i){
    if(!S) return;
    const it = S.interact[i];
    if(it){ S.goto = { normal: it.normal.clone() }; }
  },
  teleportFarSide(){
    if(!S) return;
    S.up.set(0.12, -0.98, 0.14).normalize();
    S.fwd.set(1, 0, 0).addScaledVector(S.up, -S.up.x).normalize();
    updatePlayerTransform();
  }
};
