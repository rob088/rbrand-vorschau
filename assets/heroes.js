/* R.Brandt – original procedural heroes (Three.js primitives only, no external assets). */
import * as THREE from './three.module.min.js';
const LOW = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
const SEG = LOW ? 8 : 14;
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: .1 }, o));
const E = (c, i = 1.4) => M(c, { emissive: c, emissiveIntensity: i, roughness: .3 });
const METAL = (c, o = {}) => M(c, Object.assign({ metalness: .75, roughness: .28 }, o));
const sph = (r, m, sx = 1, sy = 1, sz = 1) => { const x = new THREE.Mesh(new THREE.SphereGeometry(r, SEG, Math.max(5, (SEG * .7) | 0)), m); x.scale.set(sx, sy, sz); return x; };
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (rt, rb, h, m, s = SEG) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m);
const cone = (r, h, m, s = SEG) => new THREE.Mesh(new THREE.ConeGeometry(r, h, s), m);
const tor = (R, t, m, arc = Math.PI * 2) => new THREE.Mesh(new THREE.TorusGeometry(R, t, 6, SEG * 2, arc), m);
const cap = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 3, SEG), m);
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const GOLD = '#D8C38A', GOLD2 = '#e6b84f', NAVY = '#1F2F5C', BORD = '#7B1E2B';

function rig(o) {
  o = Object.assign({ skin: '#e7bf98', torso: '#888', legs: '#444', boots: '#222', arms: null, tw: .42, th: .55, sw: .52, hr: .42, legR: .14, armR: .11, face: true, eyeC: '#1b1b1b' }, o);
  const g = new THREE.Group(), up = new THREE.Group(); g.add(up);
  const torso = cap(o.tw, o.th, M(o.torso)); torso.position.y = 1.05; up.add(torso);
  const head = new THREE.Group(); head.position.y = 1.85; up.add(head);
  const skull = sph(o.hr, M(o.skin, { roughness: .7 })); head.add(skull);
  if (o.face) for (const s of [-1, 1]) { const e = sph(.055, M(o.eyeC, { roughness: .2 })); e.position.set(s * .15, .05, o.hr * .9); head.add(e); }
  const legs = [], arms = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .2, .65, 0);
    const leg = cap(o.legR, .38, M(o.legs)); leg.position.y = -.3; hip.add(leg);
    const boot = box(.27, .16, .38, M(o.boots, { metalness: .3 })); boot.position.set(0, -.6, .05); hip.add(boot);
    g.add(hip); legs.push(hip);
    const sh = new THREE.Group(); sh.position.set(s * o.sw, 1.35, 0);
    const arm = cap(o.armR, .42, M(o.arms || o.torso)); arm.position.y = -.3; sh.add(arm);
    const hand = sph(.1, M(o.skin)); hand.position.y = -.6; sh.add(hand);
    sh.userData.hand = hand; sh.userData.base = 0;
    up.add(sh); arms.push(sh);
  }
  return { g, up, torso, head, skull, legs, arms, o, extras: [] };
}
function cape(r, color, w = .95, h = 1.5, y = 1.7, z = -.42) {
  const geo = new THREE.BoxGeometry(w, h, .05); geo.translate(0, -h / 2, 0);
  const c = new THREE.Mesh(geo, M(color, { side: THREE.DoubleSide, roughness: .8 })); c.position.set(0, y, z); r.up.add(c);
  r.extras.push((dt, t, st) => { c.rotation.x = .1 + Math.min(1, st.speed / 6) * .45 + Math.sin(t * 3 + st.speed) * .04 + (st.air ? .3 : 0); });
  return c;
}
function orderBadge(r, x, y, z) {
  const b = new THREE.Group();
  const ring = cyl(.15, .15, .04, METAL(GOLD, { emissive: '#4a3a10', emissiveIntensity: .5 }), 16); ring.rotation.x = Math.PI / 2;
  const core = cyl(.115, .115, .05, M(NAVY, { roughness: .4 }), 16); core.rotation.x = Math.PI / 2; core.position.z = .005;
  const star = cone(.07, .12, E(GOLD, .9), 5); star.rotation.x = Math.PI / 2; star.position.z = .04; // tiny crest
  b.add(ring, core, star); b.position.set(x, y, z); r.up.add(b); return b;
}
function finish(r, id, color, kind) {
  const g = r.g, ud = g.userData; ud.color = color; ud.kind = kind; ud.id = id; let ph = 0;
  ud.tick = (dt, t, st) => {
    st = st || {}; const speed = st.speed || 0, k = Math.min(1, speed / 5); ph += dt * (3 + speed * 1.15);
    const sw = Math.sin(ph) * .85 * k, ab = st.ab > 0 ? Math.sin(Math.min(1, st.ab) * Math.PI) : 0;
    r.legs[0].rotation.x = sw; r.legs[1].rotation.x = -sw;
    r.arms.forEach((a, i) => {
      const f = a.userData.sw === undefined ? 1 : a.userData.sw;
      a.rotation.x = a.userData.base + (i ? sw : -sw) * .9 * f + Math.sin(t * 1.8 + i) * .03 * (1 - k);
      a.rotation.z = (i ? 1 : -1) * (.05 + ab * .5);
    });
    r.up.position.y = Math.abs(Math.sin(ph)) * .08 * k + Math.sin(t * 2.2) * .014 * (1 - k);
    r.up.rotation.x = k * .1; r.head.rotation.y = Math.sin(t * .7) * .12 * (1 - k);
    if (st.air) { r.legs[0].rotation.x = -.55; r.legs[1].rotation.x = .4; r.arms.forEach(a => a.rotation.x = -1.6); }
    if (ab > 0) { r.arms.forEach(a => a.rotation.x = -2.5 * ab + a.userData.base * (1 - ab)); r.up.position.y += ab * .12; }
    r.extras.forEach(f => f(dt, t, { speed, air: !!st.air, ab }));
  };
  r.arms.forEach(a => { a.userData.base = a.userData.base || 0; });
  return g;
}

/* ---------- 1 · Leo – Löwenritter (gold-armored lion knight) ---------- */
function leo() {
  const r = rig({ skin: '#e0b25c', torso: GOLD2, legs: '#2a3560', boots: '#c9a24a', arms: GOLD2, tw: .46, th: .55, sw: .58, face: false });
  r.torso.material = METAL(GOLD2, { emissive: '#3a2c0c', emissiveIntensity: .3 });
  const tab = box(.5, .95, .06, M(NAVY)); tab.position.set(0, .95, .47); r.up.add(tab);
  const belt = tor(.46, .06, METAL(GOLD)); belt.rotation.x = Math.PI / 2; belt.position.y = .82; r.up.add(belt);
  // lion head: snout, mane cones (navy-violet & gold like the logo), ears, glowing eyes
  const h = r.head; h.remove(r.skull); const skull = sph(.44, M('#e0b25c')); h.add(skull);
  const snout = sph(.22, M('#f1e2b8'), 1.1, .8, 1); snout.position.set(0, -.1, .42); h.add(snout);
  const nose = sph(.07, M('#2b1d3a')); nose.position.set(0, -.02, .6); h.add(nose);
  for (const s of [-1, 1]) {
    const e = sph(.075, E('#e3dcff', 1.6)); e.position.set(s * .17, .1, .38); h.add(e);
    const ear = sph(.12, M('#c9942e')); ear.position.set(s * .33, .38, -.02); h.add(ear);
  }
  const maneBase = sph(.66, M('#3f3566', { roughness: .9 }), 1, 1, .6); maneBase.position.set(0, -.02, -.2); h.add(maneBase);
  const n = LOW ? 12 : 18;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, col = i % 2 ? '#5a4d8c' : '#d9aa43';
    const c = cone(.14, .55, M(col, { flatShading: true }), 5);
    const dir = new THREE.Vector3(Math.sin(a), Math.cos(a), -.1).normalize();
    c.position.copy(dir).multiplyScalar(.62); c.position.z = -.05; c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); h.add(c);
  }
  const crest = cone(.1, .34, METAL(GOLD2), 4); crest.position.set(0, .62, .02); h.add(crest);
  // pauldrons, shield with lion disc, sword
  for (const s of [-1, 1]) { const p = sph(.24, METAL(GOLD2), 1, .6, 1); p.position.set(s * .6, 1.5, 0); r.up.add(p); }
  const sh = new THREE.Group(); const disc = cyl(.42, .42, .07, METAL('#d6aa43'), 20); disc.rotation.x = Math.PI / 2; sh.add(disc);
  const inner = cyl(.3, .3, .09, M(NAVY), 20); inner.rotation.x = Math.PI / 2; sh.add(inner);
  const gem = cone(.12, .26, E(GOLD, 1), 5); gem.rotation.x = Math.PI / 2; gem.position.z = .09; sh.add(gem);
  sh.position.set(-.06, -.5, .2); sh.rotation.y = -.5; r.arms[0].add(sh); r.arms[0].userData.sw = .4;
  const sw = new THREE.Group(); const bl = box(.09, 1.25, .03, METAL('#eef2fa', { roughness: .15 })); bl.position.y = .75; sw.add(bl);
  const gd = box(.4, .07, .07, METAL(GOLD2)); gd.position.y = .12; sw.add(gd); const gr = cyl(.035, .035, .25, M('#3a2a1a')); gr.position.y = -.02; sw.add(gr);
  sw.position.set(0, -.6, .05); sw.rotation.x = Math.PI / 2.6; r.arms[1].add(sw); r.arms[1].userData.sw = .5;
  cape(r, NAVY, 1.0, 1.55); orderBadge(r, 0, 1.35, .5);
  // mane glow pulse
  r.extras.push((dt, t) => { crest.material.emissiveIntensity = .2 + Math.sin(t * 2) * .1; });
  return finish(r, 'leo', '#f2c75a', 'roar');
}
/* ---------- 2 · Simon – Film & Vision warrior (WELTVISION) ---------- */
function simon() {
  const r = rig({ skin: '#dcae85', torso: '#1c2748', legs: '#151c33', boots: '#0e1222', arms: '#1c2748', tw: .44, sw: .56 });
  const hair = sph(.46, M('#1b1612', { roughness: .9 }), 1, .65, 1.02); hair.position.set(0, .12, -.04); r.head.add(hair);
  // film-lens monocle + visor glow
  const mono = tor(.1, .025, METAL(GOLD)); mono.position.set(.15, .06, .4); r.head.add(mono);
  const lens = sph(.075, E('#7fe7ff', 1.4), 1, 1, .4); lens.position.set(.15, .06, .41); r.head.add(lens);
  // golden coat trim + lens emblem on chest
  const coat = cone(.78, 1.0, M('#1c2748'), SEG); coat.position.y = .62; r.up.add(coat);
  const trim = tor(.74, .03, METAL(GOLD)); trim.rotation.x = Math.PI / 2; trim.position.y = .18; r.up.add(trim);
  const em = tor(.13, .03, METAL(GOLD)); em.position.set(0, 1.18, .45); r.up.add(em);
  const el = sph(.09, E('#7fe7ff', 1.2), 1, 1, .5); el.position.set(0, 1.18, .46); r.up.add(el);
  const sash = box(.12, 1.0, .04, M(GOLD2)); sash.position.set(0, 1.05, .46); sash.rotation.z = .55; r.up.add(sash);
  for (const s of [-1, 1]) { const p = box(.34, .1, .3, METAL(GOLD)); p.position.set(s * .6, 1.52, 0); r.up.add(p); }
  // film-reel shield on back
  const reel = new THREE.Group(); const rt = tor(.42, .06, METAL('#cfd6e6')); reel.add(rt);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const h = cyl(.09, .09, .1, M('#0e1222'), 10); h.rotation.x = Math.PI / 2; h.position.set(Math.cos(a) * .24, Math.sin(a) * .24, 0); reel.add(h); }
  const hub = cyl(.08, .08, .12, METAL(GOLD), 10); hub.rotation.x = Math.PI / 2; reel.add(hub); reel.position.set(0, 1.2, -.5); r.up.add(reel);
  r.extras.push((dt) => { reel.rotation.z += dt * .8; });
  // tripod staff with camera
  const st = new THREE.Group(); const pole = cyl(.03, .03, 2.2, METAL('#aab3c8'), 6); pole.position.y = .5; st.add(pole);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const leg = cyl(.02, .02, .7, METAL('#aab3c8'), 5); leg.position.set(Math.cos(a) * .2, -.45, Math.sin(a) * .2); leg.rotation.set(Math.sin(a) * .45, 0, -Math.cos(a) * .45); st.add(leg); }
  const cam = box(.34, .24, .26, M('#222b44', { metalness: .6 })); cam.position.y = 1.7; st.add(cam);
  const clens = cyl(.08, .1, .16, E('#7fe7ff', 1.1)); clens.rotation.x = Math.PI / 2; clens.position.set(0, 1.7, .2); st.add(clens);
  st.position.set(0, -.55, .05); r.arms[1].add(st); r.arms[1].userData.sw = .35;
  orderBadge(r, -.2, 1.4, .5);
  return finish(r, 'simon', '#7fe7ff', 'flash');
}
/* ---------- 3 · Doris – golden Vision & Flow sage ---------- */
function doris() {
  const r = rig({ skin: '#e8c3a0', torso: '#e9c875', legs: '#c9a24a', boots: '#b98d38', arms: '#f3dd9c', tw: .38, th: .5, sw: .48, hr: .4 });
  const hair = sph(.43, M('#f1ecdd', { roughness: .8 }), 1, .72, 1.02); hair.position.set(0, .12, -.05); r.head.add(hair);
  const bun = sph(.17, M('#f1ecdd')); bun.position.set(0, .5, -.2); r.head.add(bun);
  const halo = tor(.5, .028, E('#ffe7a0', 1.6)); halo.position.set(0, 1.9, -.4); r.up.add(halo);
  const robe = cone(.78, 1.15, M('#e9c875', { roughness: .6, metalness: .25 }), SEG * 2); robe.position.y = .72; r.up.add(robe);
  const hem = tor(.7, .03, METAL('#fff2c0')); hem.rotation.x = Math.PI / 2; hem.position.y = .16; r.up.add(hem);
  const sashes = [];
  for (const s of [-1, 1]) {
    const geo = new THREE.BoxGeometry(.16, 1.3, .03); geo.translate(0, -.65, 0);
    const rb = new THREE.Mesh(geo, M('#fff2c0', { side: THREE.DoubleSide, emissive: '#6a5320', emissiveIntensity: .3 })); rb.position.set(s * .26, 1.0, -.1); r.up.add(rb); sashes.push(rb);
  }
  r.extras.push((dt, t, st) => { sashes.forEach((s, i) => { s.rotation.x = .25 + Math.min(1, st.speed / 6) * .7 + Math.sin(t * 3 + i * 2) * .1; s.rotation.z = (i ? 1 : -1) * (.12 + Math.sin(t * 2 + i) * .05); }); });
  // staff with ring + orb
  const stf = new THREE.Group(); const pole = cyl(.03, .035, 2.5, METAL('#caa24a'), 6); pole.position.y = .6; stf.add(pole);
  const ring = tor(.22, .035, METAL(GOLD2)); ring.position.y = 1.95; stf.add(ring);
  const orb = sph(.13, E('#fff1b8', 2)); orb.position.y = 1.95; stf.add(orb);
  stf.position.set(0, -.55, .05); r.arms[1].add(stf); r.arms[1].userData.sw = .35;
  // orbiting flow lights
  const lights = [0, 1, 2].map(i => { const s = sph(.07, E('#ffe7a0', 2)); r.g.add(s); return s; });
  r.extras.push((dt, t) => { lights.forEach((s, i) => { const a = t * 1.2 + i * 2.09; s.position.set(Math.cos(a) * .85, 1.2 + Math.sin(t * 1.5 + i) * .3, Math.sin(a) * .85); }); ring.rotation.y += dt * 1.5; halo.rotation.z += dt * .3; });
  orderBadge(r, 0, 1.38, .44);
  return finish(r, 'doris', '#ffd980', 'flow');
}
/* ---------- 4 · Lara – Kriegerin (warrior) ---------- */
function lara() {
  const r = rig({ skin: '#c58b5f', torso: '#b9c2d6', legs: '#4a1620', boots: '#4a3a30', arms: '#8e98ad', tw: .45, th: .5, sw: .58, hr: .4 });
  r.torso.material = METAL('#b9c2d6');
  const hair = sph(.43, M('#2a1a14', { roughness: .9 }), 1, .7, 1.02); hair.position.set(0, .12, -.04); r.head.add(hair);
  const braid = [];
  for (let i = 0; i < 4; i++) { const b = sph(.12 - i * .012, M('#2a1a14')); b.position.set(0, .1 - i * .18, -.42 - i * .06); r.head.add(b); braid.push(b); }
  const circ = tor(.42, .025, METAL(GOLD)); circ.rotation.x = Math.PI / 2; circ.position.y = .2; r.head.add(circ);
  const tab = box(.55, .85, .06, M(BORD)); tab.position.set(0, .88, .46); r.up.add(tab);
  const belt = tor(.46, .06, METAL(GOLD)); belt.rotation.x = Math.PI / 2; belt.position.y = .85; r.up.add(belt);
  for (const s of [-1, 1]) { const p = sph(.27, METAL('#cdd5e6'), 1, .65, 1.05); p.position.set(s * .64, 1.52, 0); r.up.add(p); const br = cyl(.14, .13, .26, METAL('#aeb7cc')); br.position.set(s * .02, -.45, 0); r.arms[s < 0 ? 0 : 1].add(br); }
  cape(r, BORD, .9, 1.2, 1.65, -.45);
  // round shield + spear
  const sh = new THREE.Group(); const d = cyl(.45, .45, .07, METAL('#cdd5e6'), 20); d.rotation.x = Math.PI / 2; sh.add(d);
  const rim = tor(.45, .05, METAL(GOLD)); sh.add(rim); const bs = sph(.13, METAL(GOLD2)); bs.position.z = .06; sh.add(bs);
  sh.position.set(-.06, -.5, .22); sh.rotation.y = -.5; r.arms[0].add(sh); r.arms[0].userData.sw = .4;
  const sp = new THREE.Group(); const shaft = cyl(.03, .03, 2.5, M('#5a3a22'), 6); shaft.position.y = .7; sp.add(shaft);
  const tip = cone(.09, .4, METAL('#eef2fa', { roughness: .15 }), 5); tip.position.y = 2.15; sp.add(tip);
  const tas = cyl(.06, .02, .3, M(BORD), 6); tas.position.y = 1.9; sp.add(tas);
  sp.position.set(0, -.55, .05); r.arms[1].add(sp); r.arms[1].userData.sw = .35;
  r.extras.push((dt, t, st) => { braid.forEach((b, i) => { b.position.x = Math.sin(t * 4 - i * .7) * .05 * (.3 + Math.min(1, st.speed / 5)); }); });
  orderBadge(r, -.2, 1.4, .5);
  return finish(r, 'lara', '#ff5a6e', 'shock');
}
/* ---------- 5 · Tek – light-blue tech engineer ---------- */
function tek() {
  const r = rig({ skin: '#b9845f', torso: '#7fc8ff', legs: '#3f7fb8', boots: '#223a5e', arms: '#7fc8ff', tw: .42, sw: .52 });
  const cap_ = sph(.45, M('#e9f4ff'), 1, .62, 1.02); cap_.position.set(0, .13, -.02); r.head.add(cap_);
  for (const s of [-1, 1]) { const g_ = tor(.1, .03, METAL('#cfd9e8')); g_.position.set(s * .15, .27, .36); g_.rotation.x = .5; r.head.add(g_); const l = sph(.07, E('#5fe3ff', 1.3), 1, 1, .4); l.position.set(s * .15, .27, .37); l.rotation.x = .5; r.head.add(l); }
  const vest = box(.78, .6, .5, M('#e9f4ff')); vest.position.set(0, 1.1, 0); r.up.add(vest);
  const pack = box(.62, .8, .3, M('#2a4f80')); pack.position.set(0, 1.15, -.46); r.up.add(pack);
  const ant = cyl(.025, .025, .8, M('#333'), 5); ant.position.set(.2, 1.8, -.5); r.up.add(ant);
  const tipL = sph(.07, E('#ff6ad5', 2)); tipL.position.set(.2, 2.22, -.5); r.up.add(tipL);
  const holo = cyl(.22, .22, .02, new THREE.MeshBasicMaterial({ color: '#5fe3ff', transparent: true, opacity: .55, side: THREE.DoubleSide }), 6); holo.position.set(0, -.95, .35); r.arms[0].add(holo);
  const gaunt = box(.2, .22, .2, METAL('#cfd9e8')); gaunt.position.set(0, -.5, 0); r.arms[0].add(gaunt);
  const wr = new THREE.Group(); const sh = box(.07, .8, .05, METAL('#cfd9e8')); sh.position.y = .3; wr.add(sh); const hd = tor(.12, .04, METAL('#cfd9e8'), Math.PI * 1.5); hd.position.y = .78; wr.add(hd);
  wr.position.set(0, -.6, .08); wr.rotation.x = Math.PI / 3; r.arms[1].add(wr); r.arms[1].userData.sw = .5;
  r.extras.push((dt, t) => { holo.rotation.y += dt * 2; holo.position.y = -.95 + Math.sin(t * 3) * .05; tipL.material.emissiveIntensity = Math.sin(t * 6) > 0 ? 2.5 : .3; });
  return finish(r, 'tek', '#6fd3ff', 'spark');
}
/* ---------- 6 · Mira – lilac/pink abundance mage ---------- */
function mira() {
  const r = rig({ skin: '#f0cdb3', torso: '#ff9ad5', legs: '#b77ad6', boots: '#6a3f8f', arms: '#e3a8ff', tw: .38, th: .5, sw: .48, hr: .4 });
  const hair = sph(.43, M('#d894ff', { roughness: .8 }), 1, .75, 1.02); hair.position.set(0, .1, -.06); r.head.add(hair);
  const long = box(.5, .8, .12, M('#d894ff')); long.position.set(0, -.25, -.34); r.head.add(long);
  const crown = tor(.4, .04, M('#5fbf7a')); crown.rotation.x = Math.PI / 2; crown.position.y = .27; r.head.add(crown);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const f = sph(.075, E(i % 2 ? '#ffd1ec' : '#fff1b8', .6)); f.position.set(Math.cos(a) * .4, .29, Math.sin(a) * .4); r.head.add(f); }
  const robe = cone(.8, 1.1, M('#b77ad6', { roughness: .6 }), SEG * 2); robe.position.y = .72; r.up.add(robe);
  const hem = tor(.72, .03, M('#ffd1ec')); hem.rotation.x = Math.PI / 2; hem.position.y = .17; r.up.add(hem);
  const stf = new THREE.Group(); const pole = cyl(.03, .035, 2.4, M('#7a4a8f'), 6); pole.position.y = .55; stf.add(pole);
  const cr = new THREE.Mesh(new THREE.OctahedronGeometry(.2), E('#ff8fc8', 1.6)); cr.position.y = 1.95; cr.scale.y = 1.5; stf.add(cr);
  stf.position.set(0, -.55, .05); r.arms[1].add(stf); r.arms[1].userData.sw = .35;
  const petals = [0, 1, 2, 3, 4].map(() => { const p = sph(.09, E('#ffb3e0', .8), 1, .35, .6); r.g.add(p); return p; });
  r.extras.push((dt, t) => { cr.rotation.y += dt * 1.6; petals.forEach((p, i) => { const a = t * .9 + i * 1.256; p.position.set(Math.cos(a) * .95, 1.3 + Math.sin(t * 1.3 + i * 2) * .5, Math.sin(a) * .95); p.rotation.set(t + i, t * 1.3, 0); }); });
  return finish(r, 'mira', '#ff9ad5', 'petals');
}
/* ---------- 7 · Bit – little robot companion ---------- */
function bit() {
  const r = rig({ skin: '#eef2fa', torso: '#eef2fa', legs: '#cfd6e6', boots: '#D8C38A', arms: '#cfd6e6', tw: .36, th: .3, sw: .46, hr: .5, face: false, legR: .1, armR: .07 });
  r.torso.material = METAL('#eef2fa', { roughness: .3 });
  r.skull.material = METAL('#eef2fa', { roughness: .3 }); r.skull.scale.set(1.15, .95, 1);
  for (const s of [-1, 1]) { const e = sph(.14, E('#5fe3ff', 1.8), 1, 1, .5); e.position.set(s * .2, .05, .46); r.head.add(e); const ear = cyl(.08, .08, .08, METAL(GOLD), 10); ear.rotation.z = Math.PI / 2; ear.position.set(s * .55, 0, 0); r.head.add(ear); }
  const ant = cyl(.02, .02, .45, M('#333'), 5); ant.position.y = .65; r.head.add(ant);
  const tipB = sph(.08, E('#ff6ad5', 2)); tipB.position.y = .92; r.head.add(tipB);
  const disc = cyl(.14, .14, .04, METAL(GOLD), 12); disc.rotation.x = Math.PI / 2; disc.position.set(0, 1.05, .42); r.up.add(disc);
  const star = cone(.07, .1, E(NAVY, .2), 5); star.rotation.x = Math.PI / 2; star.position.set(0, 1.05, .46); r.up.add(star);
  r.extras.push((dt, t) => { tipB.material.emissiveIntensity = Math.sin(t * 5) > 0 ? 2.4 : .3; ant.rotation.z = Math.sin(t * 4) * .15; });
  r.g.scale.setScalar(.78);
  return finish(r, 'bit', '#5fe3ff', 'beep');
}
const BUILD = { leo, simon, doris, lara, tek, mira, bit };
export function buildHero(id) { return (BUILD[id] || leo)(); }
export const HERO_IDS = Object.keys(BUILD);
