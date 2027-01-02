import * as THREE from "./vendor/three.module.min.js";
import { makeDeepSky, makeMilkyWay, makeStarField } from "./sky.js";
import { groundTexture, loadMap, makeEarth, makeIrregularMoon, makeSun, makeTexturedPlanet } from "./planets.js";

const WHITE = 0xfffdf8;
const GOLD = 0xe4c98a;
const TEAL = 0x2fd4c6;
const LEAF = 0x2f8a48;
const LEAF_DEEP = 0x246b38;

let LITE = false;
let leafMap = null;
let frondMap = null;
let rippleMap = null;
const rippleMaps = [];
const dummy = new THREE.Object3D();
const leafTint = new THREE.Color();

function canvasTexture(draw, w, h){
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function ensureArt(){
  if(leafMap) return;
  leafMap = canvasTexture((g, w, h) => {
    g.clearRect(0, 0, w, h);
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, "#d4f58a");
    grd.addColorStop(0.45, "#6fbf4e");
    grd.addColorStop(1, "#3d8f3a");
    g.fillStyle = grd;
    const leaf = (cx, cy, rw, rh, rot) => {
      g.save();
      g.translate(cx, cy);
      g.rotate(rot);
      g.beginPath();
      g.moveTo(0, -rh);
      g.bezierCurveTo(rw, -rh * 0.35, rw * 0.85, rh * 0.45, 0, rh);
      g.bezierCurveTo(-rw * 0.85, rh * 0.45, -rw, -rh * 0.35, 0, -rh);
      g.fill();
      g.restore();
    };
    leaf(w * 0.5, h * 0.52, w * 0.22, h * 0.42, 0);
    leaf(w * 0.28, h * 0.58, w * 0.16, h * 0.3, -0.7);
    leaf(w * 0.72, h * 0.56, w * 0.16, h * 0.3, 0.7);
    leaf(w * 0.5, h * 0.28, w * 0.14, h * 0.22, 0.1);
  }, 64, 64);
  frondMap = canvasTexture((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#2f8f45";
    g.beginPath();
    g.moveTo(w * 0.5, 2);
    g.quadraticCurveTo(w * 0.92, h * 0.35, w * 0.58, h - 2);
    g.quadraticCurveTo(w * 0.5, h * 0.7, w * 0.42, h - 2);
    g.quadraticCurveTo(w * 0.08, h * 0.35, w * 0.5, 2);
    g.fill();
    g.strokeStyle = "rgba(210,240,170,0.7)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(w * 0.5, 6);
    g.lineTo(w * 0.5, h - 6);
    g.stroke();
  }, 64, 128);
  rippleMap = canvasTexture((g, w, h) => {
    g.fillStyle = "#1aa8a4";
    g.fillRect(0, 0, w, h);
    for(let i = 0; i < 40; i++){
      g.strokeStyle = i % 2 ? "rgba(180,255,245,0.28)" : "rgba(8,90,100,0.22)";
      g.lineWidth = 2;
      g.beginPath();
      const y = (i / 40) * h;
      g.moveTo(0, y);
      for(let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.08 + i) * 4);
      g.stroke();
    }
  }, 256, 256);
  rippleMap.wrapS = rippleMap.wrapT = THREE.RepeatWrapping;
  rippleMap.repeat.set(3, 3);
  rippleMaps.push(rippleMap);
}

function leafMaterial(){
  return new THREE.MeshStandardMaterial({
    map: leafMap,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.62,
    metalness: 0,
    color: 0xffffff,
    emissive: 0x245c22,
    emissiveIntensity: 0.28
  });
}

export const MISSIONS = ["earth", "home", "city", "flight", "moon", "roads", "l5", "deimos", "mars", "venus"];

function mat(color, extra = {}){
  return new THREE.MeshStandardMaterial({ color, roughness: 0.34, metalness: 0.04, ...extra });
}
function gold(){
  return new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.26, metalness: 0.72, emissive: 0x5a4818, emissiveIntensity: 0.2 });
}
function glow(color, intensity = 0.8){
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.22 });
}
function glass(opacity = 0.42){
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(0xc9eef8) },
      uRim: { value: new THREE.Color(0xfff7ea) },
      uOpacity: { value: opacity }
    },
    vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 uColor; uniform vec3 uRim; uniform float uOpacity; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.45); float a = clamp(uOpacity * 0.62 + f * 0.55, 0.16, 0.86); vec3 c = mix(uColor, uRim, f * 0.85); gl_FragColor = vec4(c, a); }"
  });
}
function waterMat(){
  ensureArt();
  const map = rippleMap.clone();
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 4);
  map.needsUpdate = true;
  rippleMaps.push(map);
  return new THREE.MeshStandardMaterial({
    color: 0x3ee0d4,
    map,
    emissive: 0x0d7d78,
    emissiveIntensity: 0.22,
    roughness: 0.06,
    metalness: 0.28,
    transparent: true,
    opacity: 0.9
  });
}

function makeCharakter(){
  const g = new THREE.Group();
  const cloth = mat(WHITE);
  const skin = mat(0xe6c2a4);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.46, 4, 8), cloth);
  torso.position.y = 1.1;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), skin);
  head.position.y = 1.62;
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 6, 16), gold());
  sash.rotation.x = Math.PI / 2;
  sash.position.y = 1.02;
  g.add(torso, head, sash);
  const limbs = {};
  [["armL", -0.36, 1.12], ["armR", 0.36, 1.12], ["legL", -0.13, 0.4], ["legR", 0.13, 0.4]].forEach(([name, x, y]) => {
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38, 3, 6), cloth);
    limb.position.set(x, y, 0);
    g.add(limb);
    limbs[name] = limb;
  });
  g.userData.limbs = limbs;
  return g;
}

function dome(radius, opacity = 0.46){
  const g = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(radius, LITE ? 24 : 40, LITE ? 14 : 22, 0, Math.PI * 2, 0, Math.PI / 2),
    glass(Math.max(0.48, opacity))
  );
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.16, 8, 48), mat(WHITE, { roughness: 0.2, metalness: 0.06 }));
  rim.rotation.x = Math.PI / 2;
  const goldRim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.992, 0.04, 6, 40), gold());
  goldRim.rotation.x = Math.PI / 2;
  goldRim.position.y = 0.08;
  g.add(shell, rim, goldRim);
  const ribs = LITE ? 4 : 6;
  const ribMat = mat(WHITE, { roughness: 0.22, metalness: 0.05, emissive: 0xfff6ea, emissiveIntensity: 0.08 });
  for(let i = 0; i < ribs; i++){
    const rib = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.002, 0.055, 6, 28, Math.PI), ribMat);
    rib.rotation.y = (i / ribs) * Math.PI;
    g.add(rib);
  }
  const crown = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.08, 10, 8), gold());
  crown.position.y = radius;
  g.add(crown);
  return g;
}

function canopy(count, radius, height, y0){
  ensureArt();
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.15, 0.82), leafMaterial(), count);
  const greens = [0xb6e07a, 0x8fd46a, 0xd4f0a0, 0x6fbf55, 0xa8dc78, 0x7ec85c];
  for(let i = 0; i < count; i++){
    const a = i * 2.399963;
    const u = (i % 17) / 17;
    const r = radius * (0.12 + u * 0.9);
    dummy.position.set(Math.cos(a) * r, y0 + ((i * 13) % 11) / 11 * height, Math.sin(a) * r * 0.92);
    dummy.rotation.set(-0.35 + (i % 5) * 0.18, a, (i % 7) * 0.12 - 0.3);
    const sc = 0.95 + (i % 5) * 0.16;
    dummy.scale.set(sc, sc * 1.2, sc);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    leafTint.setHex(greens[i % greens.length]);
    mesh.setColorAt(i, leafTint);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if(mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

function tree(x, z, s = 1){
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.38 * s, 2.4 * s, 10), mat(0x6a4526, { roughness: 0.86 }));
  trunk.position.y = 1.15 * s;
  trunk.castShadow = !LITE;
  g.add(trunk);
  const roots = 5;
  for(let i = 0; i < roots; i++){
    const a = (i / roots) * Math.PI * 2;
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.12 * s, 0.9 * s, 5), mat(0x5c3b20, { roughness: 0.9 }));
    root.position.set(Math.cos(a) * 0.28 * s, 0.28 * s, Math.sin(a) * 0.28 * s);
    root.rotation.z = Math.cos(a) * 0.9;
    root.rotation.x = Math.sin(a) * 0.9;
    g.add(root);
  }
  for(let i = 0; i < 6; i++){
    const a = i * 1.05;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.09 * s, 1.35 * s, 5), mat(0x6a4526, { roughness: 0.84 }));
    branch.position.set(Math.cos(a) * 0.48 * s, (1.7 + (i % 3) * 0.22) * s, Math.sin(a) * 0.48 * s);
    branch.rotation.z = Math.cos(a) * 0.85;
    branch.rotation.x = Math.sin(a) * 0.85;
    g.add(branch);
  }
  const leaves = LITE ? (s > 1.6 ? 280 : 150) : (s > 1.6 ? 980 : 420);
  const crown = canopy(leaves, 2.05 * s, 2.35 * s, 1.25 * s);
  g.add(crown);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.72 * s, 10, 8), mat(0x2f7a3c, { roughness: 0.86, emissive: 0x1a4a22, emissiveIntensity: 0.12 }));
  core.position.y = 2.15 * s;
  core.scale.set(1.15, 0.9, 1.05);
  g.add(core);
  const bed = new THREE.Mesh(new THREE.CircleGeometry(1.15 * s, 16), mat(0x3d7a3a, { roughness: 0.9 }));
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = 0.03;
  g.add(bed);
  g.position.set(x, 0, z);
  return g;
}

function palm(x, z, s = 1){
  ensureArt();
  const g = new THREE.Group();
  const trunkMat = mat(0x8a6232, { roughness: 0.78 });
  for(let i = 0; i < 7; i++){
    const ring = new THREE.Mesh(new THREE.CylinderGeometry((0.07 - i * 0.004) * s, (0.09 - i * 0.004) * s, 0.42 * s, 7), trunkMat);
    ring.position.set(Math.sin(i * 0.18) * 0.04 * s, (0.22 + i * 0.4) * s, 0);
    ring.rotation.z = 0.08;
    g.add(ring);
  }
  const frondGeo = new THREE.PlaneGeometry(0.28 * s, 1.85 * s, 1, 4);
  const pos = frondGeo.attributes.position;
  for(let i = 0; i < pos.count; i++){
    const y = pos.getY(i);
    const t = (y + 0.925 * s) / (1.85 * s);
    pos.setZ(i, -t * t * 0.55 * s);
    pos.setX(i, pos.getX(i) * (1 - t * 0.72));
  }
  frondGeo.computeVertexNormals();
  const frondMat = new THREE.MeshStandardMaterial({ map: frondMap, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.68, color: 0x8fdf78 });
  const fronds = LITE ? 10 : 16;
  for(let i = 0; i < fronds; i++){
    const frond = new THREE.Mesh(frondGeo, frondMat);
    const a = (i / fronds) * Math.PI * 2;
    frond.position.set(Math.cos(a) * 0.08 * s, 2.85 * s, Math.sin(a) * 0.08 * s);
    frond.rotation.order = "YXZ";
    frond.rotation.y = -a;
    frond.rotation.x = -0.95;
    frond.castShadow = !LITE;
    g.add(frond);
  }
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 8, 6), mat(0x6a4526));
  crown.position.y = 2.82 * s;
  g.add(crown);
  g.position.set(x, 0, z);
  return g;
}

function bush(x, z, s = 1){
  const g = new THREE.Group();
  g.add(canopy(LITE ? 10 : 28, 0.55 * s, 0.45 * s, 0.12 * s));
  g.position.set(x, 0, z);
  return g;
}

function person(x, z){
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.28, 3, 6), mat(WHITE));
  body.position.y = 0.42;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(0xe6c2a4));
  head.position.y = 0.72;
  g.add(body, head);
  g.position.set(x, 0, z);
  return g;
}

function shellTower(x, z, h){
  const g = new THREE.Group();
  const body = mat(WHITE, { roughness: 0.16, metalness: 0.05, emissive: 0xfff6ea, emissiveIntensity: 0.1 });
  const profile = t => 0.34 + Math.sin(Math.min(1, t) * Math.PI) * 0.95 + (1 - t) * 0.22 + Math.sin(t * Math.PI * 3) * 0.06;
  const pts = [];
  for(let i = 0; i <= 28; i++){
    const t = i / 28;
    pts.push(new THREE.Vector2(profile(t), t * h));
  }
  const shell = new THREE.Mesh(new THREE.LatheGeometry(pts, LITE ? 18 : 32), body);
  shell.castShadow = !LITE;
  shell.receiveShadow = !LITE;
  g.add(shell);
  const petals = LITE ? 4 : 6;
  for(let p = 0; p < petals; p++){
    const petalPts = [];
    for(let i = 0; i <= 16; i++){
      const t = i / 16;
      const r = Math.sin(t * Math.PI) * (0.55 + (p % 2) * 0.1) + 0.05;
      petalPts.push(new THREE.Vector2(r, t * h * 0.98));
    }
    const petal = new THREE.Mesh(new THREE.LatheGeometry(petalPts, 10, 0, Math.PI * 0.72), body);
    petal.rotation.y = (p / petals) * Math.PI * 2 + 0.2;
    petal.rotation.z = 0.08;
    petal.castShadow = !LITE;
    g.add(petal);
  }
  const floors = Math.max(3, Math.round(h / 1.7));
  for(let i = 0; i < floors; i++){
    const t = (i + 0.85) / (floors + 0.6);
    const y = t * h;
    const reach = profile(t);
    const terrace = new THREE.Mesh(new THREE.TorusGeometry(reach + 0.08, 0.045, 6, 24), mat(WHITE, { roughness: 0.2 }));
    terrace.rotation.x = Math.PI / 2;
    terrace.position.y = y;
    const ledge = new THREE.Mesh(new THREE.TorusGeometry(reach + 0.1, 0.018, 5, 24), gold());
    ledge.rotation.x = Math.PI / 2;
    ledge.position.y = y + 0.04;
    const pane = new THREE.Mesh(new THREE.CylinderGeometry(reach * 0.98, reach * 1.01, 0.42, 20, 1, true), glass(0.42));
    pane.position.y = y + 0.28;
    g.add(terrace, ledge, pane);
    if(i % 2 === 0) g.add(canopy(LITE ? 5 : 12, reach * 0.55, 0.22, y + 0.02));
  }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), glass(0.32));
  cap.position.y = h * 0.97;
  g.add(cap);
  g.position.set(x, 0, z);
  return g;
}

function cloudBank(lite){
  const g = new THREE.Group();
  const cloud = new THREE.MeshStandardMaterial({
    color: 0xfff6e4,
    roughness: 1,
    metalness: 0,
    emissive: 0xf3d7a0,
    emissiveIntensity: 0.22,
    transparent: true,
    opacity: 0.9
  });
  const n = lite ? 12 : 26;
  for(let i = 0; i < n; i++){
    const a = i * 2.399;
    const r = 8 + (i % 7) * 3.4;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(3.2 + (i % 4) * 0.9, lite ? 8 : 12, lite ? 6 : 8), cloud);
    puff.scale.set(2.1, 0.55, 1.6);
    puff.position.set(Math.cos(a) * r, -2.4 - (i % 3) * 0.45, Math.sin(a) * r * 0.9);
    g.add(puff);
  }
  return g;
}

function waterRing(inner, outer, y = 0.08){
  const ring = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 40), waterMat());
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = y;
  return ring;
}

function canalRing(radius, tube = 0.28){
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 40), waterMat());
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.12;
  return ring;
}

function hangingGarden(radius, y){
  const g = new THREE.Group();
  const n = LITE ? 8 : 16;
  for(let i = 0; i < n; i++){
    const a = (i / n) * Math.PI * 2;
    const tuft = canopy(LITE ? 5 : 12, 0.28, 0.7, 0);
    tuft.position.set(Math.cos(a) * radius, y - (i % 3) * 0.18, Math.sin(a) * radius);
    const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.015, 0.85, 5), mat(LEAF_DEEP));
    vine.position.set(Math.cos(a) * radius, y - 0.5, Math.sin(a) * radius);
    g.add(tuft, vine);
  }
  return g;
}

function arcade(radius, count, y = 1.6){
  const g = new THREE.Group();
  for(let i = 0; i < count; i++){
    const a = (i / count) * Math.PI * 2;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.07, 7, 16, Math.PI), mat(WHITE, { roughness: 0.28 }));
    arch.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
    arch.rotation.y = -a + Math.PI / 2;
    const trim = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.025, 6, 16, Math.PI), gold());
    trim.position.copy(arch.position);
    trim.rotation.copy(arch.rotation);
    g.add(arch, trim);
  }
  return g;
}

function coral(x, y, z, color, s = 1){
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.28 * s, 8, 6), mat(color, { roughness: 0.7 }));
  base.scale.y = 0.7;
  g.add(base);
  for(let i = 0; i < 4; i++){
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.07 * s, 0.55 * s, 5), mat(color, { roughness: 0.65 }));
    arm.position.set((i - 1.5) * 0.12 * s, 0.28 * s, (i % 2) * 0.08 * s);
    arm.rotation.z = (i - 1.5) * 0.25;
    g.add(arm);
  }
  g.position.set(x, y, z);
  return g;
}

function fish(color){
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), glow(color, 0.25));
  body.scale.set(1.6, 0.7, 0.55);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 5), glow(color, 0.2));
  tail.rotation.z = Math.PI / 2;
  tail.position.x = -0.2;
  g.add(body, tail);
  return g;
}

function underwaterHabitat(lite){
  const g = new THREE.Group();
  const domeMesh = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 14, 0, Math.PI * 2, 0, Math.PI / 1.7), glass(0.3));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.08, 8, 24), gold());
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.15;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.1, 20), mat(0xf4efe4));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.04;
  g.add(domeMesh, rim, floor, tree(0, 0, 0.7), person(0.7, 0.4));
  const colors = [0xff7a59, 0xf2c14e, 0xd46ad8, 0x5ad0a8, 0xff9a62];
  colors.forEach((c, i) => g.add(coral(Math.cos(i) * 3.1, -0.15, Math.sin(i * 1.4) * 2.8, c, 0.9 + (i % 3) * 0.15)));
  const school = [];
  if(!lite){
    for(let i = 0; i < 8; i++){
      const f = fish(i % 2 ? 0xffb347 : 0x7ef0e0);
      f.position.set(Math.cos(i) * 2.6, 0.8 + (i % 3) * 0.25, Math.sin(i) * 2.2);
      g.add(f);
      school.push(f);
    }
  }
  g.userData.fish = school;
  return g;
}

function maglev(radius, name){
  const g = new THREE.Group();
  const rail = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.055, 6, 40), gold());
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 1.15;
  const pod = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.15, 4, 8), mat(WHITE, { metalness: 0.32, roughness: 0.2 }));
  body.rotation.z = Math.PI / 2;
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), glass(0.4));
  canopy.scale.set(1.4, 0.7, 0.9);
  canopy.position.y = 0.18;
  pod.add(body, canopy);
  pod.name = name;
  g.add(rail, pod);
  return g;
}

function cloudCity(lite){
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 12.6, 0.55, 40), mat(WHITE, { roughness: 0.22 }));
  deck.receiveShadow = !lite;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(11.6, 0.18, 8, 48), gold());
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.24;
  const under = new THREE.Mesh(new THREE.SphereGeometry(4.6, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(WHITE, { roughness: 0.28 }));
  under.position.y = -0.15;
  const walk = new THREE.Mesh(new THREE.RingGeometry(6.4, 7.6, 40), mat(WHITE, { roughness: 0.18 }));
  walk.rotation.x = -Math.PI / 2;
  walk.position.y = 0.3;
  g.add(deck, lip, under, walk, waterRing(4.2, 5.8, 0.3), waterRing(1.8, 2.8, 0.3), canalRing(5.1, 0.26));
  g.add(dome(6.4, 0.42), tree(0, 0, 2.3), hangingGarden(4.6, 3.4), hangingGarden(6.6, 2.6), arcade(6.8, lite ? 8 : 14, 1.45));
  g.add(shellTower(-6.4, 2.2, 6.2), shellTower(6.2, -2.6, 5.6), shellTower(-3.2, -6.2, 4.8), shellTower(4.0, 5.8, 5.1), shellTower(-7.2, -3.4, 4.4), shellTower(7.0, 2.4, 4.6));
  g.add(
    palm(4.2, 3.2, 0.95), palm(-4.6, 3.6, 0.88), palm(2.2, -4.6, 0.8), palm(-2.0, 5.0, 0.76), palm(5.6, 1.4, 0.72), palm(-5.4, -1.8, 0.7),
    tree(3.4, -2.2, 0.85), tree(-3.6, 2.4, 0.8), bush(1.6, 3.4, 1.1), bush(-2.8, -2.6, 1.0), bush(5.2, -0.6, 0.9)
  );
  const side = dome(2.2, 0.2);
  side.position.set(4.4, 0.25, 3.4);
  const sideB = dome(1.8, 0.22);
  sideB.position.set(-4.6, 0.25, -3.2);
  g.add(side, sideB);
  if(!lite){
    g.add(person(1.8, 2.2), person(-2.0, 1.6), person(0.6, -2.8), person(3.2, -0.6), person(-2.8, -1.4), person(2.4, 4.2), person(-4.2, 0.8));
  }
  g.add(maglev(8.4, "pod"));
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.2, 24), mat(WHITE));
  pad.position.set(9.6, -0.2, -4.2);
  g.add(pad, palm(10.2, -3.2, 0.62), bush(8.6, -5.0, 0.8));
  return g;
}

export function createVoyage(canvas, options = {}){
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite = !!options.lite;
  LITE = lite;
  ensureArt();
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: false, powerPreference: "low-power" });
  } catch (err) {
    return null;
  }
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x02040a, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  if(!lite){
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x081018, 0.0045);
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 600);
  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x3a6a58, 1.05));
  const sun = new THREE.DirectionalLight(0xffe0b0, 2.05);
  sun.position.set(-18, 10, 8);
  sun.castShadow = !lite;
  if(!lite){
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 90;
    sun.shadow.camera.left = -36;
    sun.shadow.camera.right = 36;
    sun.shadow.camera.top = 36;
    sun.shadow.camera.bottom = -36;
    sun.shadow.bias = -0.0008;
  }
  scene.add(sun);
  scene.add(sun.target);
  const cyan = new THREE.PointLight(0x7ef0e0, 0.55, 28);
  cyan.position.set(0, 3.2, 2);
  scene.add(cyan);

  const stars = makeStarField(lite ? 800 : 2200, 360, dpr);
  const milky = makeMilkyWay();
  const deep = makeDeepSky(lite);
  scene.add(stars, milky, deep);

  const skyHome = new THREE.Mesh(
    new THREE.SphereGeometry(72, 28, 18),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      fog: false,
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec3 vP; void main(){ vec3 dir = normalize(vP); float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0); vec3 horizon = vec3(1.0, 0.78, 0.46); vec3 zenith = vec3(0.32, 0.64, 0.92); vec3 sky = mix(horizon, zenith, smoothstep(0.02, 0.62, h)); float sun = pow(max(dot(dir, normalize(vec3(-0.62, 0.28, 0.68))), 0.0), 28.0); sky += vec3(1.0, 0.86, 0.52) * sun * 0.85; gl_FragColor = vec4(sky, 1.0); }"
    })
  );
  const skyVenus = new THREE.Mesh(
    new THREE.SphereGeometry(72, 32, 20),
    new THREE.MeshBasicMaterial({ color: 0xe8c98a, side: THREE.BackSide, fog: false })
  );
  const skyMars = new THREE.Mesh(
    new THREE.SphereGeometry(72, 28, 18),
    new THREE.MeshBasicMaterial({ color: 0xd08968, side: THREE.BackSide, fog: false })
  );
  skyHome.visible = skyVenus.visible = skyMars.visible = false;
  scene.add(skyHome, skyVenus, skyMars);

  const earth = new THREE.Group();
  earth.position.set(0, -6, -40);
  scene.add(earth);
  const sunBody = new THREE.Group();
  sunBody.position.set(-46, 22, -70);
  scene.add(sunBody);

  const home = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.6, 0.22, 40), mat(0xf7f3ea, { roughness: 0.24 }));
  floor.position.y = 0.02;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(8.15, 0.08, 8, 40), gold());
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.14;
  const roof = new THREE.Mesh(new THREE.SphereGeometry(8.1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2.5), glass(0.5));
  const glassWall = new THREE.Mesh(new THREE.CylinderGeometry(8.02, 8.02, 3.45, 32, 1, true), glass(0.4));
  glassWall.position.y = 1.78;
  roof.position.y = 3.55;
  const roofRib = new THREE.Mesh(new THREE.TorusGeometry(7.7, 0.05, 8, 36), gold());
  roofRib.rotation.x = Math.PI / 2;
  roofRib.position.y = 3.55;
  for(let i = 0; i < 6; i++){
    const rib = new THREE.Mesh(new THREE.TorusGeometry(7.85, 0.018, 6, 24, Math.PI * 0.72), gold());
    rib.rotation.y = (i / 6) * Math.PI;
    rib.rotation.x = 0.35;
    rib.position.y = 3.7;
    home.add(rib);
  }
  const archA = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.1, 8, 24, Math.PI), mat(WHITE));
  archA.position.set(0, 2.35, -6.2);
  const archATrim = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.03, 6, 24, Math.PI), gold());
  archATrim.position.copy(archA.position);
  const archB = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.08, 8, 20, Math.PI), mat(WHITE));
  archB.position.set(-5.2, 2.1, 0.4);
  archB.rotation.y = Math.PI / 2;
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.0, 0.12), mat(0xf7f1e4));
  door.position.set(0, 1.5, 6.6);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 6, 20, Math.PI), gold());
  trim.position.set(0, 3.0, 6.65);
  const seaView = new THREE.Mesh(new THREE.CircleGeometry(42, 36), waterMat());
  seaView.rotation.x = -Math.PI / 2;
  seaView.position.set(0, -0.55, -22);
  const homeCliff = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 1.6, 28), mat(0xf4efe4));
  homeCliff.position.set(0, -1.15, -16);
  const island = new THREE.Mesh(new THREE.SphereGeometry(0.78, 18, 12), mat(WHITE, { roughness: 0.22 }));
  island.scale.set(1.15, 0.28, 0.85);
  island.position.set(-2.2, 0.72, 0.2);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 24), glow(TEAL, 1.2));
  ring.rotation.x = Math.PI / 2;
  ring.position.set(-2.2, 0.86, 0.2);
  const phone = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.52), mat(0x1b212b));
  phone.position.set(-3.4, 0.9, 1.3);
  const kitchen = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 0.8), mat(WHITE));
  kitchen.position.set(3.4, 0.55, -4.6);
  const kitchenPad = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.5), glow(TEAL, 0.5));
  kitchenPad.position.set(3.4, 1.02, -4.6);
  const washer = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.15, 0.8), mat(WHITE));
  washer.position.set(4.6, 0.7, 2.2);
  const washerPad = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.05, 18), glow(TEAL, 0.45));
  washerPad.position.set(4.6, 0.14, 2.2);
  const homeCanal = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.38, 8, 32, Math.PI * 1.35), waterMat());
  homeCanal.rotation.x = Math.PI / 2;
  homeCanal.rotation.z = 0.35;
  homeCanal.position.set(0.2, 0.16, 1.8);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.55, 24), waterMat());
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(2.5, 0.12, 3.4);
  const poolRim = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.06, 8, 24), gold());
  poolRim.rotation.x = Math.PI / 2;
  poolRim.position.set(2.5, 0.14, 3.4);
  const cliffFace = new THREE.Mesh(new THREE.CylinderGeometry(22, 26, 6.5, 28, 1, true), mat(0xe7d3b0, { roughness: 0.86, side: THREE.DoubleSide }));
  cliffFace.position.set(0, -3.4, -28);
  home.add(
    floor, lip, roof, glassWall, roofRib, archA, archATrim, archB, door, trim, seaView, homeCliff, cliffFace,
    island, ring, phone, kitchen, kitchenPad, washer, washerPad,
    homeCanal, pool, poolRim, hangingGarden(6.8, 3.35),
    palm(-5.6, 2.2, 1.15), palm(5.8, -3.6, 1.02), palm(-4.2, -5.2, 0.95), palm(6.2, -1.2, 0.9), palm(-6.6, -1.6, 0.86), palm(6.8, 1.4, 0.8),
    tree(-6.2, 3.8, 0.92), tree(-5.4, -3.6, 0.95), tree(4.6, -5.2, 0.88), tree(-4.8, -5.6, 0.84),
    bush(-1.4, 3.8, 1.1), bush(3.6, -2.2, 1.0), bush(-4.4, 1.2, 0.9),
    shellTower(-8.2, -10.5, 7.4), shellTower(8.6, -11.2, 6.6), shellTower(-13.2, -16.5, 8.6), shellTower(12.4, -17.8, 8.0), shellTower(-2.2, -18.5, 7.2), shellTower(3.4, -20.2, 9.0),
    arcade(6.4, 7, 1.55), person(-0.8, 2.4), person(1.6, -1.2)
  );
  home.visible = false;
  scene.add(home);

  const city = new THREE.Group();
  const sea = new THREE.Mesh(new THREE.CircleGeometry(52, 40), waterMat());
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -0.55;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(34, 40), mat(0xf4f1e6, { roughness: 0.4 }));
  ground.rotation.x = -Math.PI / 2;
  city.add(sea, ground, dome(12.4, 0.28), waterRing(12.2, 14.6, 0.1), waterRing(6.4, 8.2, 0.1), canalRing(13.2, 0.58), canalRing(7.2, 0.34));
  city.add(tree(0, 0, 2.9), hangingGarden(6.6, 4.6), hangingGarden(9.2, 3.4), arcade(10.4, lite ? 8 : 16, 1.7));
  const walkway = new THREE.Mesh(new THREE.RingGeometry(8.2, 9.6, 40), mat(WHITE, { roughness: 0.2 }));
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.y = 0.14;
  city.add(walkway);
  const terrace = new THREE.Mesh(new THREE.CylinderGeometry(16.8, 18.6, 0.42, 36), mat(WHITE));
  terrace.position.y = 0.08;
  const terrace2 = new THREE.Mesh(new THREE.CylinderGeometry(20.4, 22.2, 0.32, 36), mat(0xfffdf8));
  terrace2.position.y = -0.08;
  const cliff = new THREE.Mesh(new THREE.CylinderGeometry(24.5, 27.5, 1.8, 32), mat(0xf7f1e4));
  cliff.position.y = -0.85;
  const cliff2 = new THREE.Mesh(new THREE.CylinderGeometry(28.2, 31.4, 1.5, 32), mat(0xf3ead8));
  cliff2.position.y = -1.7;
  city.add(terrace, terrace2, cliff, cliff2);
  const towers = lite ? 7 : 14;
  for(let i = 0; i < towers; i++){
    const a = (i / towers) * Math.PI * 2;
    city.add(shellTower(Math.cos(a) * 25.5, Math.sin(a) * 21.5, 8.4 + (i % 3) * 1.6));
    city.add(palm(Math.cos(a + 0.28) * 15.4, Math.sin(a + 0.28) * 13.4, 1.28));
    city.add(tree(Math.cos(a + 0.6) * 18.2, Math.sin(a + 0.6) * 15.4, 1.2));
    city.add(palm(Math.cos(a + 0.9) * 22.4, Math.sin(a + 0.9) * 19.2, 1.05));
    city.add(bush(Math.cos(a + 0.15) * 11.2, Math.sin(a + 0.15) * 10.4, 1.15));
    if(!lite) city.add(person(Math.cos(a) * 8.6, Math.sin(a) * 8.6), person(Math.cos(a + 0.4) * 9.4, Math.sin(a + 0.4) * 9.1));
  }
  for(let i = 0; i < (lite ? 4 : 8); i++){
    const a = -0.9 + i * 0.28;
    city.add(shellTower(Math.cos(a) * 32, Math.sin(a) * 30 - 4, 10 + (i % 3) * 1.4));
  }
  city.add(maglev(10.2, "capsule"));
  const habitat = underwaterHabitat(lite);
  habitat.position.set(18.5, -1.05, 14.5);
  const reefWater = new THREE.Mesh(new THREE.CircleGeometry(7.5, 24), waterMat());
  reefWater.rotation.x = -Math.PI / 2;
  reefWater.position.set(18.5, -0.42, 14.5);
  city.add(reefWater);
  city.add(habitat);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.2, 24), glow(0xfff1c9, 0.35));
  pad.position.set(0, 0.12, 18);
  const ship = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 2.4, 4, 10), mat(WHITE));
  hull.rotation.z = Math.PI / 2;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.2, 12), gold());
  nose.rotation.z = -Math.PI / 2;
  nose.position.x = 1.8;
  ship.add(hull, nose);
  ship.position.set(0, 1.1, 46);
  ship.visible = false;
  city.add(pad);
  scene.add(ship);
  city.position.set(0, 0, 28);
  city.visible = false;
  scene.add(city);

  const moon = new THREE.Group();
  const moonGround = new THREE.Mesh(new THREE.CircleGeometry(18, 32), mat(0xd5cbb8));
  moonGround.rotation.x = -Math.PI / 2;
  const moonPool = new THREE.Mesh(new THREE.CircleGeometry(3.2, 24), waterMat());
  moonPool.rotation.x = -Math.PI / 2;
  moonPool.position.y = 0.05;
  const moonDome = dome(7.2, 0.24);
  const reactor = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, 1.6, 12), mat(WHITE));
  reactor.position.set(-5, 0.8, -2);
  const solar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.6), glow(0x9fd0ff, 0.3));
  solar.position.set(5, 0.8, -2);
  solar.rotation.x = -0.4;
  moon.add(
    moonGround, moonPool, moonDome, reactor, solar,
    waterRing(3.8, 4.8), canalRing(4.4, 0.18), tree(0, 0, 2.05), palm(-3.2, 3.6, 0.98), palm(3.4, 3.1, 0.9), palm(-2.4, -3.4, 0.84), palm(2.6, -3.2, 0.8),
    tree(-2.8, 1.4, 0.86), tree(2.4, 1.8, 0.82), bush(1.6, -1.4, 1.0), bush(-1.8, 2.6, 0.9),
    shellTower(-4.2, 2.2, 4.2), shellTower(4.0, -2.4, 3.8), hangingGarden(5.4, 3.8), arcade(5.6, 8, 1.4), person(1.3, 2.2), person(-1.1, 1.6), person(0.4, -2.2)
  );
  moon.position.set(0, 0, -120);
  moon.userData.home = moon.position.clone();
  moon.visible = false;
  scene.add(moon);
  const flightMoon = new THREE.Group();
  flightMoon.visible = false;
  scene.add(flightMoon);

  const roads = new THREE.Group();
  const roadPts = [new THREE.Vector3(-8, 1, -150), new THREE.Vector3(0, 2, -162), new THREE.Vector3(8, 1, -174)];
  const roadCurve = new THREE.CatmullRomCurve3(roadPts);
  roads.add(new THREE.Mesh(new THREE.TubeGeometry(roadCurve, 40, 0.08, 6, false), glow(0xffe2a8, 0.9)));
  const waterCurve = new THREE.CatmullRomCurve3(roadPts.map(p => p.clone().add(new THREE.Vector3(0, -0.6, 0))));
  roads.add(new THREE.Mesh(new THREE.TubeGeometry(waterCurve, 40, 0.07, 6, false), glow(TEAL, 0.9)));
  const roadMoon = new THREE.Group();
  roadMoon.position.set(-1.2, -0.4, -150);
  roads.add(roadMoon);
  const roadRelay = new THREE.Group();
  roadRelay.position.set(8, 1, -174);
  roads.add(roadRelay);
  roads.visible = false;
  scene.add(roads);

  const l5 = new THREE.Group();
  const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 12, 24, 1, true), glass(0.22));
  cylinder.rotation.z = Math.PI / 2;
  const l5rim = new THREE.Mesh(new THREE.TorusGeometry(4, 0.08, 8, 28), gold());
  l5rim.rotation.y = Math.PI / 2;
  l5rim.position.x = 6;
  const l5floor = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 11.4, 20, 1, true), mat(0xf4efe4, { side: THREE.BackSide }));
  l5floor.rotation.z = Math.PI / 2;
  const l5canal = canalRing(2.4, 0.16);
  l5canal.rotation.z = Math.PI / 2;
  l5.add(cylinder, l5rim, l5floor, l5canal, tree(0, 0, 1.2), palm(1.6, 0.4, 0.6), palm(-1.4, -0.3, 0.55), hangingGarden(2.6, 1.8));
  l5.position.set(0, 2, -200);
  l5.visible = false;
  scene.add(l5);

  const deimos = new THREE.Group();
  deimos.position.set(0, 1, -214);
  deimos.visible = false;
  scene.add(deimos);

  const mars = new THREE.Group();
  mars.position.set(0, 0, -228);
  mars.visible = false;
  scene.add(mars);
  const marsBase = new THREE.Group();
  const marsDeck = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.1, 0.28, 28), mat(WHITE));
  marsBase.add(
    marsDeck, dome(4.0, 0.16), waterRing(2.0, 3.2), canalRing(2.9, 0.16),
    tree(0, 0, 1.85), palm(2.6, 1.5, 0.86), palm(-2.3, 1.8, 0.8), palm(1.8, -2.2, 0.76), palm(-1.6, -2.0, 0.7),
    tree(2.2, 2.4, 0.82), tree(-2.4, -1.6, 0.76), bush(1.2, 2.6, 0.9), bush(-2.0, 0.6, 0.85),
    shellTower(3.6, -1.6, 4.8), shellTower(-3.4, -1.2, 4.2), hangingGarden(3.1, 2.4), arcade(3.3, 8, 1.3), person(0.8, 1.7), person(-1.1, 1.2), person(1.6, -0.4)
  );
  const marsDomeB = dome(2.6, 0.18);
  marsDomeB.position.set(-4.4, 0, 2.4);
  const marsDomeC = dome(2.1, 0.2);
  marsDomeC.position.set(4.6, 0, 2.2);
  marsBase.add(marsDomeB, marsDomeC, tree(-4.4, 2.4, 0.7), tree(4.6, 2.2, 0.66));
  marsBase.position.set(0, 0.16, 1.4);
  mars.add(marsBase);
  const marsPad = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.18, 24), mat(WHITE, { roughness: 0.3 }));
  marsPad.position.set(8.4, 0.08, 4.2);
  const marsShip = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.5, 4, 8), mat(WHITE, { metalness: 0.25, roughness: 0.22 }));
  marsShip.rotation.z = Math.PI / 2;
  marsShip.position.set(8.4, 0.7, 4.2);
  mars.add(marsPad, marsShip);
  const marsGround = new THREE.Mesh(new THREE.CircleGeometry(52, 48), mat(0xc46a42, { roughness: 0.92 }));
  marsGround.rotation.x = -Math.PI / 2;
  marsGround.position.y = -0.02;
  marsGround.receiveShadow = !lite;
  mars.add(marsGround);
  for(let i = 0; i < (lite ? 7 : 12); i++){
    const a = i * 0.72;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05 + (i % 4) * 0.28, 0), mat(i % 2 ? 0xb85a38 : 0x9a4630, { roughness: 0.95 }));
    rock.position.set(Math.cos(a) * (16 + (i % 5) * 2.4), 0.35, Math.sin(a) * (15 + (i % 4) * 2.0) - 1);
    rock.scale.set(1.4, 0.7 + (i % 3) * 0.16, 1.1);
    rock.rotation.set(i * 0.3, a, i * 0.2);
    mars.add(rock);
  }
  for(let i = 0; i < (lite ? 6 : 11); i++){
    const wall = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 + (i % 3) * 0.45, 0), mat(i % 2 ? 0xa34a32 : 0x8f3f2c, { roughness: 0.95 }));
    wall.position.set(-24 + i * 4.6, 1.6, -22 - (i % 3) * 1.8);
    wall.scale.set(1.8, 1.15 + (i % 2) * 0.25, 1.2);
    wall.rotation.set(0.2, i * 0.4, 0.1);
    mars.add(wall);
  }

  const venus = new THREE.Group();
  venus.position.set(0, 0, -258);
  venus.visible = false;
  scene.add(venus);
  const venusCity = cloudCity(lite);
  venusCity.position.set(0, 5.2, 1.6);
  venusCity.scale.setScalar(1.22);
  venus.add(venusCity);
  const cloudDeck = new THREE.Mesh(new THREE.CircleGeometry(920, 80), new THREE.MeshBasicMaterial({ color: 0xf3ddb0, fog: false }));
  cloudDeck.rotation.x = -Math.PI / 2;
  cloudDeck.position.y = 0.35;
  cloudDeck.name = "cloudDeck";
  venus.add(cloudDeck);
  const clouds = cloudBank(lite);
  clouds.position.y = 3.6;
  venus.add(clouds);

  const charakter = makeCharakter();
  charakter.visible = false;
  scene.add(charakter);

  const keys = new Set();
  const stick = { x: 0, y: 0 };
  let mission = 0;
  let mode = "descent";
  let hidden = false;
  let running = true;
  let charged = false;
  let yaw = 0;
  const player = { x: 0, z: 2 };
  let flightT = 0;
  let phaseStart = performance.now();
  let lastFrame = performance.now();
  let moonStep = 0;
  let scenic = false;
  const cam = new THREE.Vector3(0, 16, 28);
  const look = new THREE.Vector3(0, 0, -20);
  const loaded = {};

  function emit(){
    if(options.onUpdate) options.onUpdate({ mission, mode, charged, moonStep, missions: MISSIONS.length });
  }

  function ensure(kind){
    if(loaded[kind]) return;
    loaded[kind] = true;
    if(kind === "earth") makeEarth(lite).then(group => { earth.add(group); }).catch(() => {});
    if(kind === "sun") makeSun(4.2, lite).then(group => { sunBody.add(group); }).catch(() => {});
    if(kind === "moon"){
      groundTexture("moon", lite).then(map => { moonGround.material = new THREE.MeshStandardMaterial({ map, roughness: 0.95 }); }).catch(() => {});
      makeTexturedPlanet("moon", 16, lite).then(group => { group.position.y = -14.4; moon.add(group); }).catch(() => {});
      makeTexturedPlanet("moon", 6.4, lite).then(group => { flightMoon.add(group); }).catch(() => {});
    }
    if(kind === "roads"){
      makeTexturedPlanet("moon", 2.4, lite).then(group => { roadMoon.add(group); }).catch(() => {});
      makeIrregularMoon(lite, 0.4).then(mesh => { mesh.scale.setScalar(1.15); roadRelay.add(mesh); }).catch(() => {});
    }
    if(kind === "deimos"){
      makeIrregularMoon(lite, 0.15).then(mesh => { mesh.scale.setScalar(2.05); mesh.position.set(4.8, 0.35, 0.2); deimos.add(mesh); }).catch(() => {});
      makeIrregularMoon(lite, 0.85).then(mesh => { mesh.scale.setScalar(1.35); mesh.position.set(-5.1, 1.05, -0.4); deimos.add(mesh); }).catch(() => {});
    }
    if(kind === "mars"){
      makeTexturedPlanet("mars", 28, lite).then(group => { group.position.y = -28.6; mars.add(group); }).catch(() => {});
      groundTexture("mars", lite).then(map => {
        map.repeat.set(6, 6);
        const rock = new THREE.MeshStandardMaterial({ map, roughness: 0.92 });
        marsGround.material = rock;
      }).catch(() => {});
      loadMarsSky();
    }
    if(kind === "venus"){
      makeTexturedPlanet("venus", 36, lite).then(group => { group.position.y = -36.4; venus.add(group); }).catch(() => {});
      loadMap("venus", lite).then(map => {
        map.wrapS = map.wrapT = THREE.RepeatWrapping;
        map.repeat.set(5, 5);
        cloudDeck.material = new THREE.MeshStandardMaterial({ map, color: 0xfff4dc, roughness: 0.92, metalness: 0, emissive: 0xc9a46a, emissiveIntensity: 0.18 });
      }).catch(() => {});
      loadVenusSky();
    }
  }

  function loadVenusSky(){
    if(skyVenus.userData.mapped) return;
    skyVenus.userData.mapped = true;
    loadMap("venus", lite).then(map => {
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(3, 1.4);
      skyVenus.material = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        fog: false,
        uniforms: { map: { value: map } },
        vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: `
          uniform sampler2D map;
          varying vec3 vP;
          void main(){
            vec3 dir = normalize(vP);
            float u = atan(dir.z, dir.x) / 6.2831853 + 0.5;
            float v = asin(clamp(dir.y, -1.0, 1.0)) / 3.1415926 + 0.5;
            vec3 tex = texture2D(map, vec2(u * 1.4, v)).rgb;
            tex = (tex - 0.5) * 1.7 + 0.74;
            float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 zenith = vec3(1.0, 0.94, 0.78);
            vec3 horizon = vec3(0.98, 0.84, 0.55);
            vec3 sky = mix(horizon, zenith, smoothstep(0.08, 0.72, h));
            sky = mix(sky, tex, 0.86);
            float sun = pow(max(dot(dir, normalize(vec3(-0.5, 0.35, 0.7))), 0.0), 16.0);
            sky += vec3(1.0, 0.9, 0.62) * sun * 0.45;
            gl_FragColor = vec4(sky, 1.0);
          }
        `
      });
    }).catch(() => {});
  }

  function loadMarsSky(){
    if(skyMars.userData.mapped) return;
    skyMars.userData.mapped = true;
    skyMars.material = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      fog: false,
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec3 vP; void main(){ vec3 dir = normalize(vP); float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0); vec3 horizon = vec3(0.96, 0.62, 0.36); vec3 zenith = vec3(0.55, 0.38, 0.42); vec3 sky = mix(horizon, zenith, smoothstep(0.02, 0.78, h)); float sun = pow(max(dot(dir, normalize(vec3(-0.55, 0.32, 0.72))), 0.0), 18.0); sky += vec3(1.0, 0.84, 0.5) * sun * 0.85; gl_FragColor = vec4(sky, 1.0); }"
    });
  }

  function setMood(name){
    const space = name === "descent" || name === "flight" || name === "roads" || name === "l5" || name === "deimos" || name === "moon";
    stars.visible = space;
    milky.visible = space;
    deep.visible = space;
    skyHome.visible = name === "home" || name === "city";
    skyVenus.visible = name === "venus";
    skyMars.visible = name === "mars";
    const aim = name === "city" ? 28 : name === "moon" ? -120 : name === "mars" ? -228 : name === "venus" ? -256 : name === "l5" ? -200 : name === "deimos" ? -214 : name === "roads" ? -162 : 0;
    sun.position.set(-16, 12, aim + 10);
    sun.target.position.set(0, 0, aim);
    sun.target.updateMatrixWorld();
    cyan.position.set(0, 3.2, aim + 2);
    if(name === "home" || name === "city"){
      renderer.setClearColor(0x8ec4e4, 1);
      scene.fog.color.set(0xf3d7a8);
      scene.fog.density = 0.0034;
      sun.intensity = 2.15;
      cyan.intensity = 0.75;
    } else if(name === "venus"){
      renderer.setClearColor(0xf0c878, 1);
      scene.fog.color.set(0xf0d2a0);
      scene.fog.density = 0.0024;
      sun.intensity = 1.85;
    } else if(name === "mars"){
      renderer.setClearColor(0xd08968, 1);
      scene.fog.color.set(0xd08968);
      scene.fog.density = 0.0042;
      sun.intensity = 1.9;
    } else if(name === "moon"){
      renderer.setClearColor(0x05070d, 1);
      scene.fog.color.set(0x0a1018);
      scene.fog.density = 0.0022;
      sun.intensity = 1.7;
    } else {
      renderer.setClearColor(0x02040a, 1);
      scene.fog.color.set(0x081018);
      scene.fog.density = 0.0045;
      sun.intensity = 1.45;
      cyan.intensity = 0.35;
    }
  }

  function showWorld(name){
    home.visible = name === "home";
    city.visible = name === "city";
    moon.visible = name === "moon";
    flightMoon.visible = name === "flight";
    roads.visible = name === "roads";
    l5.visible = name === "l5";
    deimos.visible = name === "deimos";
    mars.visible = name === "mars";
    venus.visible = name === "venus";
    earth.visible = name === "descent" || name === "flight";
    sunBody.visible = name === "descent" || name === "flight" || name === "roads";
    ship.visible = name === "city" || name === "flight";
    charakter.visible = name === "home" || name === "city" || name === "moon";
    setMood(name);
    if(name === "descent" || name === "flight"){ ensure("earth"); ensure("sun"); }
    if(name === "flight" || name === "moon") ensure("moon");
    if(name === "roads") ensure("roads");
    if(name === "deimos") ensure("deimos");
    if(name === "mars") ensure("mars");
    if(name === "venus") ensure("venus");
  }

  function setMission(next){
    mission = Math.max(0, Math.min(MISSIONS.length - 1, next));
    const id = MISSIONS[mission];
    mode = id === "earth" ? "descent" : (id === "flight" ? "flight" : (id === "roads" || id === "l5" || id === "deimos" || id === "mars" || id === "venus" ? "view" : "play"));
    flightT = 0;
    phaseStart = performance.now();
    const narrow = innerWidth < 700;
    scenic = id === "home" || id === "city" || id === "moon" || id === "mars" || id === "venus";
    if(id === "home"){ player.x = 0.2; player.z = 1.1; yaw = Math.PI; cam.set(narrow ? 0.6 : 7.4, narrow ? 8.8 : 7.6, narrow ? 16.4 : 15.2); look.set(0, 1.6, -8); }
    if(id === "city"){ player.x = 0; player.z = 42; yaw = Math.PI; ship.position.set(0, 1.1, 46); cam.set(narrow ? 2.4 : 18, narrow ? 20 : 15.5, narrow ? 64 : 58); look.set(0, 3.2, 28); }
    if(id === "moon"){ moon.position.set(0, 0, -120); player.x = 1.4; player.z = -116.2; yaw = Math.PI; moonStep = 3; cam.set(narrow ? 1.2 : 11.4, narrow ? 9.2 : 6.4, narrow ? -94 : -102); look.set(0, 2.1, -120); }
    if(id === "roads"){ cam.set(narrow ? 2 : 10, narrow ? 7.5 : 5.2, narrow ? -128 : -140); look.set(1.2, 0.4, -162); }
    if(id === "l5"){ cam.set(narrow ? 6 : 16, narrow ? 8 : 7.2, narrow ? -176 : -182); look.set(0, 2, -200); }
    if(id === "deimos"){ cam.set(narrow ? 0.2 : 0.6, narrow ? 5.4 : 4.6, narrow ? -168 : -176); look.set(0, 0.7, -214); }
    if(id === "mars"){ cam.set(narrow ? 2.2 : 13.5, narrow ? 9.2 : 6.6, narrow ? -194 : -204); look.set(0.2, 2.2, -226); }
    if(id === "venus"){ cam.set(narrow ? 3.4 : 16, narrow ? 13.5 : 12.2, narrow ? -226 : -228); look.set(0, 4.8, -256); }
    showWorld(id === "earth" ? "descent" : id);
    emit();
  }

  function near(x, z, r){
    return Math.hypot(player.x - x, player.z - z) < r;
  }

  function interact(){
    const id = MISSIONS[mission];
    if(id === "home"){
      if(near(-2.2, 0.2, 2.4)){
        phone.position.set(-2.2, 1.22, 0.2);
        phone.scale.set(1.2, 1.2, 1.2);
        charged = true;
        ring.material.emissiveIntensity = 1.8;
        emit();
        return "phone";
      }
      if(near(3.4, -4.6, 1.8)) return "kitchen";
      if(near(4.6, 2.2, 1.6)) return "washer";
      if(near(0, 5.4, 1.8)){ setMission(2); return "door"; }
    }
    if(id === "city"){
      if(near(0, 46, 3.2)){ setMission(3); return "board"; }
      if(near(0, 28, 4)) return "agora";
      if(Math.hypot(player.x, player.z - 28) > 9 && Math.hypot(player.x, player.z - 28) < 14) return "canal";
    }
    if(id === "moon"){
      moonStep = Math.min(3, moonStep + 1);
      emit();
      return "moon";
    }
    return "";
  }

  function skip(){
    if(mode === "descent"){ setMission(1); return; }
    if(mission < MISSIONS.length - 1) setMission(mission + 1);
  }

  function resize(){
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.fov = w < 700 ? 64 : 52;
    camera.updateProjectionMatrix();
  }

  function walk(dt){
    let x = stick.x;
    let z = stick.y;
    if(keys.has("KeyA") || keys.has("ArrowLeft")) x -= 1;
    if(keys.has("KeyD") || keys.has("ArrowRight")) x += 1;
    if(keys.has("KeyW") || keys.has("ArrowUp")) z -= 1;
    if(keys.has("KeyS") || keys.has("ArrowDown")) z += 1;
    const len = Math.hypot(x, z);
    const moving = len > 0.08;
    if(moving){
      scenic = false;
      x /= len; z /= len;
      const speed = 6.4 * dt;
      player.x += x * speed;
      player.z += z * speed;
      yaw = Math.atan2(x, z);
    }
    const id = MISSIONS[mission];
    if(id === "home"){
      player.x = Math.max(-5.8, Math.min(5.8, player.x));
      player.z = Math.max(-5.0, Math.min(5.6, player.z));
    }
    if(id === "city"){
      const dx = player.x;
      const dz = player.z - 28;
      const d = Math.hypot(dx, dz);
      if(d > 30){ player.x = dx / d * 30; player.z = 28 + dz / d * 30; }
    }
    if(id === "moon"){
      const dx = player.x;
      const dz = player.z + 120;
      const d = Math.hypot(dx, dz);
      if(d > 6.2){ player.x = dx / d * 6.2; player.z = -120 + dz / d * 6.2; }
    }
    charakter.position.set(player.x, 0, player.z);
    canvas.dataset.pos = player.x.toFixed(2) + "," + player.z.toFixed(2);
    charakter.rotation.y = yaw;
    const limbs = charakter.userData.limbs;
    const swing = moving ? Math.sin(performance.now() * 0.012) * 0.5 : 0;
    limbs.armL.rotation.x = swing;
    limbs.armR.rotation.x = -swing;
    limbs.legL.rotation.x = -swing;
    limbs.legR.rotation.x = swing;
    const narrow = innerWidth < 700;
    const back = (MISSIONS[mission] === "city" ? 7 : 3.4) + (narrow ? 1.4 : 0);
    const goal = new THREE.Vector3(player.x - Math.sin(yaw) * back, (MISSIONS[mission] === "city" ? 4.2 : 2.6) + (narrow ? 0.8 : 0), player.z - Math.cos(yaw) * back);
    if(MISSIONS[mission] === "home"){
      goal.x = Math.max(-5.2, Math.min(5.2, goal.x));
      goal.z = Math.max(-4.8, Math.min(5.0, goal.z));
      goal.y = Math.min(goal.y, 3.2);
    }
    if(MISSIONS[mission] === "moon"){
      goal.y = Math.min(goal.y, 3.6);
    }
    const aim = new THREE.Vector3(player.x, 1.3, player.z);
    if(!scenic){
      cam.lerp(goal, 0.08);
      look.lerp(aim, 0.12);
    }
  }

  function frame(t){
    if(!running) return;
    requestAnimationFrame(frame);
    if(hidden) return;
    const now = performance.now();
    const dt = Math.min(0.08, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    stars.material.uniforms.uTime.value = t * 0.001;
    stars.material.uniforms.uTwinkle.value = lite || reduce ? 0 : 1;
    if(mode === "descent"){
      const u = Math.min(1, (performance.now() - phaseStart) / (reduce ? 200 : 7000));
      earth.position.z = -40 + u * 18;
      cam.lerp(new THREE.Vector3(0, 10 - u * 6, 16 - u * 10), 0.04);
      look.lerp(new THREE.Vector3(0, 0, -18), 0.05);
      if(u >= 1) setMission(1);
    } else if(mode === "flight"){
      const u = Math.min(1, (performance.now() - phaseStart) / (reduce ? 200 : 8000));
      ship.visible = true;
      ship.position.set(0, 2.4 + u * 6, 6 - u * 70);
      earth.visible = u < 0.62;
      flightMoon.visible = u > 0.34;
      earth.position.set(-10, -3, ship.position.z - 26);
      flightMoon.position.set(8, 1.2, ship.position.z - 34);
      const wp = ship.position;
      const narrowFlight = innerWidth < 700;
      cam.lerp(new THREE.Vector3(wp.x + (narrowFlight ? 5 : 9), wp.y + (narrowFlight ? 7 : 4.2), wp.z + (narrowFlight ? 24 : 14)), 0.08);
      look.lerp(new THREE.Vector3(wp.x - 1, wp.y, wp.z - 8), 0.12);
      if(u >= 1) setMission(MISSIONS.indexOf("moon"));
    } else if(mode === "play"){
      walk(dt);
    }
    if(charged) phone.position.y = 1.18 + Math.sin(t * 0.003) * 0.03;
    if(moon.visible){
      reactor.visible = moonStep >= 1;
      solar.visible = moonStep >= 2;
      moonDome.visible = moonStep >= 2;
      moonPool.visible = moonStep >= 3;
    }
    if(!reduce){
      const capsuleMesh = city.getObjectByName("capsule");
      if(capsuleMesh && city.visible){
        const a = t * 0.00045;
        capsuleMesh.position.set(Math.cos(a) * 10.2, 1.35, Math.sin(a) * 10.2);
        capsuleMesh.rotation.y = -a;
      }
      const pod = venusCity.getObjectByName("pod");
      if(pod && venus.visible){
        const a = t * 0.0007;
        pod.position.set(Math.cos(a) * 8.4, 0.85, Math.sin(a) * 8.4);
        pod.rotation.y = -a;
      }
      const school = habitat.userData.fish || [];
      school.forEach((f, i) => {
        const a = t * 0.0008 + i;
        f.position.x = Math.cos(a) * (2.4 + (i % 3) * 0.2);
        f.position.z = Math.sin(a * 1.1) * (2.1 + (i % 2) * 0.2);
        f.rotation.y = -a;
      });
    }
    if(l5.visible) l5.rotation.x = t * 0.0003;
    earth.rotation.y = t * 0.00004;
    const clouds = earth.getObjectByName("clouds");
    if(clouds) clouds.rotation.y = t * 0.00006;
    if(deimos.visible) deimos.rotation.y = t * 0.00008;
    const marsGlobe = mars.children.find(child => child.userData && child.userData.globe);
    if(marsGlobe) marsGlobe.rotation.y = t * 0.00005;
    const venusGlobe = venus.children.find(child => child.userData && child.userData.globe);
    if(venusGlobe) venusGlobe.rotation.y = t * 0.00004;
    if(sunBody.visible) sunBody.rotation.y = t * 0.00003;
    if(!reduce){
      rippleMaps.forEach((map, i) => {
        map.offset.x = t * 0.00003 * (i % 2 ? 1 : -1);
        map.offset.y = t * 0.00002;
      });
    }
    camera.position.copy(cam);
    camera.lookAt(look);
    skyHome.position.copy(camera.position);
    skyVenus.position.copy(camera.position);
    skyMars.position.copy(camera.position);
    renderer.render(scene, camera);
  }

  function onKey(e, down){
    if(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)){
      if(down) keys.add(e.code); else keys.delete(e.code);
      if(mode === "play") e.preventDefault();
    }
    if(down && (e.code === "KeyE" || e.code === "Enter")){
      const result = interact();
      canvas.dataset.act = result || "none";
    }
  }
  addEventListener("keydown", e => onKey(e, true));
  addEventListener("keyup", e => onKey(e, false));

  resize();
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => { hidden = document.hidden; });
  setMission(0);
  requestAnimationFrame(frame);

  return {
    setStick(x, y){ stick.x = x; stick.y = y; },
    interact,
    skip,
    setMission,
    getState(){ return { mission, mode, charged, moonStep }; },
    destroy(){ running = false; renderer.dispose(); }
  };
}
