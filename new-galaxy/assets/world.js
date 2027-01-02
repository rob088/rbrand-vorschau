import * as THREE from "./vendor/three.module.min.js";
import { createWirelessWorld } from "./wireless.js";
import { createProducts } from "./products.js";

const WHITE = 0xf4f0e6;
const GOLD = 0xd4b36a;
const TEAL = 0x3ee0d0;
const ROCK = 0x6d5c4c;
const LEAF = 0x3d7a45;

export const DISTRICT_POS = {
  agora: { x: 0, z: 20, yaw: Math.PI },
  income: { x: 74, z: -4, yaw: -Math.PI / 2 },
  work: { x: -70, z: 2, yaw: Math.PI / 2 },
  energy: { x: 6, z: -78, yaw: 0 },
  nature: { x: 4, z: 72, yaw: Math.PI },
  wireless: { x: 36, z: -1, yaw: Math.PI * 0.92 },
  products: { x: -32, z: -31.5, yaw: Math.PI }
};

function rng(seed){
  let a = seed >>> 0;
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function mat(color, o = {}){
  return new THREE.MeshStandardMaterial(Object.assign({
    color, roughness: 0.42, metalness: 0.08
  }, o));
}

function goldMat(){
  return new THREE.MeshStandardMaterial({
    color: GOLD, roughness: 0.28, metalness: 0.86,
    emissive: 0x6a4e1c, emissiveIntensity: 0.18
  });
}

function glassMat(quality){
  if(quality === "high"){
    return new THREE.MeshPhysicalMaterial({
      color: 0xb9f3ff, roughness: 0.06, metalness: 0.05,
      transparent: true, opacity: 0.28, transmission: 0.55,
      thickness: 0.6, ior: 1.2, side: THREE.DoubleSide
    });
  }
  return new THREE.MeshStandardMaterial({
    color: 0xb7ecf6, roughness: 0.12, metalness: 0.15,
    transparent: true, opacity: 0.32, side: THREE.DoubleSide
  });
}

export function canalDist(x, z){
  // main canal: gentle S from south nature to north-east
  const cx = 10 + Math.sin(z * 0.035) * 16;
  const dMain = Math.abs(x - cx);
  // west branch toward work
  const wz = 6 + Math.sin(x * 0.04) * 8;
  const dWest = (x < 8 && x > -86) ? Math.abs(z - wz) : 99;
  // east branch toward income
  const ez = -2 + Math.sin(x * 0.03) * 6;
  const dEast = (x > 8 && x < 92) ? Math.abs(z - ez) : 99;
  // nature basin
  const basin = Math.hypot((x - 2) * 0.55, (z - 78) * 0.7);
  const dBasin = Math.abs(basin - 16);
  return Math.min(dMain, dWest, dEast, dBasin < 7 ? dBasin : 99);
}

export function heightAt(x, z){
  let h = 1.2 + Math.sin(x * 0.028) * 0.35 + Math.cos(z * 0.024) * 0.3;
  if(z < -62) h += Math.min(4.2, (-62 - z) * 0.08);
  if(x < -92) h += Math.min(26, (-92 - x) * 0.85);
  const cd = canalDist(x, z);
  if(cd < 7.2) h -= (1 - cd / 7.2) * 1.85;
  // keep plazas walkable
  const plazas = [[0, 8, 26], [74, -4, 16], [-70, 2, 16], [6, -80, 18], [2, 74, 18], [38, -6, 16], [-32, -38, 16]];
  for(const [px, pz, r] of plazas){
    const d = Math.hypot(x - px, z - pz);
    if(d < r) h = THREE.MathUtils.lerp(h, 1.35, 1 - d / r);
  }
  return h;
}

function onBridge(x, z){
  const bridges = [[10, 14], [18, 48], [8, -28], [-36, 8], [42, -2], [4, 70]];
  return bridges.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < 5.2);
}

export function resolveMove(x, z, r = 0.55){
  let nx = x, nz = z;
  const cd = canalDist(nx, nz);
  if(cd < 5.4 && !onBridge(nx, nz)){
    // push to nearer bank
    const cx = 10 + Math.sin(nz * 0.035) * 16;
    const side = nx >= cx ? 1 : -1;
    if(Math.abs(nx - cx) <= canalDist(nx, nz) + 0.01){
      nx = cx + side * 5.7;
    } else {
      nz += (nz > 0 ? 1 : -1) * 0.8;
    }
  }
  const blocks = [
    [0, 0, 3.2], [74, -4, 3.4], [-78, -8, 4], [6, -92, 5],
    [-108, -10, 10], [28, 22, 3], [-24, 24, 3], [48, 18, 2.6]
  ];
  for(const [bx, bz, br] of blocks){
    const dx = nx - bx, dz = nz - bz;
    const d = Math.hypot(dx, dz);
    if(d < br + r && d > 0.001){
      const k = (br + r) / d;
      nx = bx + dx * k;
      nz = bz + dz * k;
    }
  }
  nx = THREE.MathUtils.clamp(nx, -118, 118);
  nz = THREE.MathUtils.clamp(nz, -112, 112);
  return { x: nx, z: nz };
}

function skyMaterial(){
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      uniform float uTime;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 zenith = vec3(0.03, 0.05, 0.12);
        vec3 mid = vec3(0.16, 0.22, 0.38);
        vec3 horizon = vec3(0.93, 0.62, 0.38);
        vec3 col = mix(horizon, mid, smoothstep(0.42, 0.62, h));
        col = mix(col, zenith, smoothstep(0.62, 0.95, h));
        vec3 sunDir = normalize(vec3(-0.35, 0.18, 0.55));
        float sun = pow(max(dot(d, sunDir), 0.0), 180.0);
        col += vec3(1.0, 0.82, 0.55) * sun * 1.6;
        col += vec3(1.0, 0.7, 0.4) * pow(max(dot(d, sunDir), 0.0), 8.0) * 0.18;
        float stars = step(0.993, hash(floor(d * 180.0)));
        stars *= smoothstep(0.15, 0.55, d.y);
        col += vec3(0.85, 0.9, 1.0) * stars * (0.55 + 0.45 * sin(uTime * 1.7 + hash(d) * 20.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

function waterMaterial(){
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(0x046e78) },
      uLite: { value: new THREE.Color(0x3cf0dc) }
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorld;
      varying vec3 vN;
      void main(){
        vec3 p = position;
        float w = sin(p.x * 0.35 + uTime * 0.9) * 0.07 + cos(p.z * 0.28 + uTime * 0.7) * 0.05;
        p.y += w;
        vec4 world = modelMatrix * vec4(p, 1.0);
        vWorld = world.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uLite;
      varying vec3 vWorld;
      varying vec3 vN;
      void main(){
        vec3 view = normalize(cameraPosition - vWorld);
        float fres = pow(1.0 - max(dot(view, normalize(vN)), 0.0), 2.2);
        float spark = pow(max(sin(vWorld.x * 1.7 + uTime) * cos(vWorld.z * 1.4 - uTime * 0.8), 0.0), 12.0);
        vec3 col = mix(uDeep, uLite, 0.35 + fres * 0.5);
        col += vec3(0.55, 1.0, 0.92) * spark * 0.65;
        col += vec3(0.2, 0.85, 0.8) * 0.18;
        gl_FragColor = vec4(col, 0.88);
      }
    `
  });
}

function makeTerrain(){
  const geo = new THREE.PlaneGeometry(280, 260, 110, 100);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = [];
  const cGrass = new THREE.Color(0x3f7a42);
  const cPath = new THREE.Color(0xd9d2c4);
  const cRock = new THREE.Color(0x7a6856);
  const cSand = new THREE.Color(0xcbb892);
  for(let i = 0; i < pos.count; i++){
    const x = pos.getX(i), z = pos.getZ(i);
    const h = heightAt(x, z);
    pos.setY(i, h);
    const cd = canalDist(x, z);
    let c = cGrass.clone();
    if(x < -92) c = cRock.clone();
    else if(cd < 8.5) c = cSand.clone();
    else if(Math.abs(x) < 7 && z > -20 && z < 30) c = cPath.clone();
    const shade = 0.86 + (h - 1.0) * 0.03;
    c.multiplyScalar(shade);
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.92, metalness: 0.02
  }));
  mesh.receiveShadow = true;
  return mesh;
}

function canalRibbon(points, width, waterMat){
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], 0.42, p[1])));
  const segs = 80;
  const frames = curve.computeFrenetFrames(segs, false);
  const pos = [], uv = [], idx = [];
  for(let i = 0; i <= segs; i++){
    const t = i / segs;
    const p = curve.getPointAt(t);
    const side = frames.normals[i] || new THREE.Vector3(1, 0, 0);
    const n = new THREE.Vector3(side.x, 0, side.z).normalize();
    pos.push(p.x - n.x * width, p.y, p.z - n.z * width);
    pos.push(p.x + n.x * width, p.y, p.z + n.z * width);
    uv.push(0, t, 1, t);
    if(i < segs){
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, waterMat);
  mesh.renderOrder = 2;
  return { mesh, curve };
}

function bankRibbon(curve, width, material){
  const segs = 70;
  const frames = curve.computeFrenetFrames(segs, false);
  const pos = [], idx = [];
  for(let i = 0; i <= segs; i++){
    const t = i / segs;
    const p = curve.getPointAt(t);
    const side = frames.normals[i] || new THREE.Vector3(1, 0, 0);
    const n = new THREE.Vector3(side.x, 0, side.z).normalize();
    const y = heightAt(p.x, p.z) + 0.04;
    pos.push(p.x - n.x * (width + 1.6), y, p.z - n.z * (width + 1.6));
    pos.push(p.x - n.x * width, 0.55, p.z - n.z * width);
    pos.push(p.x + n.x * width, 0.55, p.z + n.z * width);
    pos.push(p.x + n.x * (width + 1.6), y, p.z + n.z * (width + 1.6));
    if(i < segs){
      const a = i * 4;
      idx.push(a, a + 1, a + 4, a + 1, a + 5, a + 4);
      idx.push(a + 2, a + 3, a + 6, a + 3, a + 7, a + 6);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

function addGoldRing(group, radius, y, tube = 0.12){
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 48), goldMat());
  ring.rotation.x = Math.PI / 2;
  ring.position.y = y;
  group.add(ring);
  return ring;
}

function curvedShell(scale = 1){
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-6, 0);
  shape.quadraticCurveTo(-7.2, 4.5, -3.2, 8.2);
  shape.quadraticCurveTo(0, 10.4, 3.4, 8.0);
  shape.quadraticCurveTo(7.4, 4.2, 6.1, 0);
  shape.quadraticCurveTo(0, -1.4, -6, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 7.5, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.2, bevelSegments: 2, curveSegments: 16 });
  geo.rotateX(-Math.PI / 2);
  const body = new THREE.Mesh(geo, mat(WHITE, { roughness: 0.34 }));
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.1, 8, 40, Math.PI), goldMat());
  trim.rotation.x = Math.PI / 2;
  trim.position.set(0, 7.6, 3.6);
  g.add(trim);
  g.scale.setScalar(scale);
  return g;
}

function organicTower(h = 22){
  const g = new THREE.Group();
  const pts = [];
  for(let i = 0; i <= 16; i++){
    const t = i / 16;
    const y = t * h;
    const r = 3.4 * (1 - t * 0.55) + Math.sin(t * Math.PI) * 1.1;
    pts.push(new THREE.Vector2(r, y));
  }
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), mat(WHITE, { roughness: 0.3 }));
  mesh.castShadow = true;
  g.add(mesh);
  addGoldRing(g, 3.5, 0.3, 0.1);
  addGoldRing(g, 2.2, h * 0.72, 0.08);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 12), glassMat("medium"));
  cap.position.y = h + 0.4;
  g.add(cap);
  return g;
}

function glassDome(radius, quality){
  const g = new THREE.Group();
  const glass = glassMat(quality);
  glass.opacity = quality === "high" ? 0.34 : 0.42;
  glass.emissive = new THREE.Color(0x7ecfe0);
  glass.emissiveIntensity = 0.12;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(radius, quality === "low" ? 20 : 36, quality === "low" ? 12 : 20, 0, Math.PI * 2, 0, Math.PI / 2),
    glass
  );
  dome.position.y = 0.2;
  g.add(dome);
  for(let i = 0; i < 8; i++){
    const rib = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.09, 6, 40, Math.PI), goldMat());
    rib.rotation.y = (i / 8) * Math.PI;
    rib.rotation.x = Math.PI / 2;
    g.add(rib);
  }
  addGoldRing(g, radius, 0.25, 0.16);
  return g;
}

function glassArch(radius, quality){
  const g = new THREE.Group();
  const arch = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.55, 10, 36, Math.PI), glassMat(quality));
  arch.rotation.z = Math.PI;
  g.add(arch);
  const gold = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.1, 8, 36, Math.PI), goldMat());
  gold.rotation.z = Math.PI;
  g.add(gold);
  return g;
}

function makePod(quality){
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(3.1, 20, 14), glassMat(quality));
  shell.scale.set(1.35, 0.85, 1);
  shell.position.y = 2.3;
  g.add(shell);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.35, 20), mat(WHITE, { roughness: 0.3 }));
  base.position.y = 0.2;
  g.add(base);
  addGoldRing(g, 2.7, 0.4, 0.07);
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.7), mat(0xe8e0d0));
  desk.position.set(0, 1.15, 0.2);
  g.add(desk);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: 0x7ef0e0 }));
  glow.position.set(0.4, 1.4, 0.1);
  g.add(glow);
  return g;
}

function makeBoat(){
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 3.4, 6, 12), mat(WHITE, { roughness: 0.25, metalness: 0.2 }));
  hull.rotation.z = Math.PI / 2;
  hull.position.y = 0.7;
  g.add(hull);
  const cabin = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), glassMat("medium"));
  cabin.position.set(0.2, 1.15, 0);
  cabin.scale.set(1.4, 0.8, 1);
  g.add(cabin);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 6, 16), goldMat());
  trim.rotation.x = Math.PI / 2;
  trim.position.y = 0.55;
  g.add(trim);
  return g;
}

function makeDrone(){
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), mat(WHITE, { metalness: 0.35, roughness: 0.25 }));
  body.scale.set(1.6, 0.55, 1);
  g.add(body);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), glassMat("low"));
  canopy.position.y = 0.18;
  g.add(canopy);
  for(const s of [-1, 1]){
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.08), goldMat());
    arm.position.set(0, 0.05, s * 0.55);
    g.add(arm);
    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.03, 12), mat(0xdfe8ee, { transparent: true, opacity: 0.45 }));
    rotor.position.set(s * 0.7, 0.12, 0.55);
    g.add(rotor);
  }
  return g;
}

function makeTurbine(){
  const g = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.38, 14, 8), mat(WHITE, { roughness: 0.35 }));
  tower.position.y = 7;
  g.add(tower);
  const hub = new THREE.Group();
  hub.position.set(0, 14, 0.4);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), mat(WHITE));
  hub.add(nose);
  for(let i = 0; i < 3; i++){
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.4, 0.08), mat(0xf7f4ee, { roughness: 0.3 }));
    blade.position.y = 2.7;
    const arm = new THREE.Group();
    arm.rotation.z = (i / 3) * Math.PI * 2;
    arm.add(blade);
    hub.add(arm);
  }
  g.add(hub);
  g.userData.hub = hub;
  return g;
}

function makeReactor(){
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 3.2, 16), mat(WHITE, { roughness: 0.28, metalness: 0.2 }));
  body.position.y = 1.6;
  g.add(body);
  addGoldRing(g, 1.55, 2.4, 0.08);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.2, 16), new THREE.MeshStandardMaterial({
    color: TEAL, emissive: TEAL, emissiveIntensity: 1.4, roughness: 0.3
  }));
  core.position.y = 3.25;
  g.add(core);
  return g;
}

export function makeCharacter(){
  const g = new THREE.Group();
  const cloth = mat(0xf7f3ea, { roughness: 0.5 });
  const accent = goldMat();
  const skin = mat(0xe6c2a4, { roughness: 0.6 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.48, 4, 8), cloth);
  torso.position.y = 1.12;
  g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), skin);
  head.position.y = 1.64;
  g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 8), mat(0x3a2a22, { roughness: 0.7 }));
  hair.position.y = 1.7;
  hair.scale.set(1, 0.7, 1);
  g.add(hair);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 6, 16), accent);
  sash.rotation.x = Math.PI / 2;
  sash.position.y = 1.05;
  g.add(sash);
  const limbs = {};
  function limb(name, x, y){
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.42, 3, 6), cloth);
    m.position.set(x, y, 0);
    g.add(m);
    limbs[name] = m;
  }
  limb("armL", -0.38, 1.15);
  limb("armR", 0.38, 1.15);
  limb("legL", -0.14, 0.42);
  limb("legR", 0.14, 0.42);
  g.userData.limbs = limbs;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.62, 20), new THREE.MeshBasicMaterial({
    color: 0x7ef0e0, transparent: true, opacity: 0.55, side: THREE.DoubleSide
  }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  g.add(ring);
  return g;
}

function makeGalaxy(count){
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const rand = rng(42);
  for(let i = 0; i < count; i++){
    const arm = i % 4;
    const t = Math.pow(rand(), 0.72);
    const r = 6 + t * 118;
    const a = t * 7.2 + arm * (Math.PI * 0.5) + (rand() - 0.5) * (0.28 + t * 0.35);
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = (rand() - 0.5) * (10 * (1 - t) + 1.2);
    pos[i * 3 + 2] = Math.sin(a) * r * 0.72;
    const warm = rand();
    const core = 1 - t;
    col[i * 3] = 0.72 + warm * 0.28 + core * 0.2;
    col[i * 3 + 1] = 0.78 + warm * 0.16 + core * 0.12;
    col[i * 3 + 2] = 1.0;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const matP = new THREE.PointsMaterial({
    size: 1.8, vertexColors: true, transparent: true, opacity: 0.95,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false
  });
  const pts = new THREE.Points(geo, matP);
  const core = new THREE.Mesh(new THREE.SphereGeometry(7.5, 18, 14), new THREE.MeshBasicMaterial({
    color: 0xfff4d2, transparent: true, opacity: 0.95, fog: false
  }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(16, 18, 14), new THREE.MeshBasicMaterial({
    color: 0xffd9a0, transparent: true, opacity: 0.18, fog: false, blending: THREE.AdditiveBlending, depthWrite: false
  }));
  const g = new THREE.Group();
  g.add(pts);
  g.add(core);
  g.add(halo);
  return g;
}

function labelSprite(text, sub){
  const c = document.createElement("canvas");
  c.width = 512; c.height = 160;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(8,12,22,0.72)";
  g.strokeStyle = "rgba(228,201,138,0.8)";
  g.lineWidth = 4;
  g.beginPath();
  if(g.roundRect) g.roundRect(8, 8, 496, 144, 22);
  else g.rect(8, 8, 496, 144);
  g.fill();
  g.stroke();
  g.fillStyle = "#fff1c9";
  g.font = "42px Philosopher, serif";
  g.fillText(text, 28, 70);
  g.fillStyle = "#7ef0e0";
  g.font = "28px Philosopher, serif";
  g.fillText(sub || "", 28, 116);
  const tex = new THREE.CanvasTexture(c);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  spr.scale.set(8, 2.5, 1);
  return spr;
}

function makeReactorHall(){
  const g = new THREE.Group();
  const hall = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 5.2, 18), mat(WHITE, { roughness: 0.3, metalness: 0.16 }));
  hall.position.y = 2.6;
  hall.castShadow = true;
  g.add(hall);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf7f4ee, { roughness: 0.28 }));
  dome.position.y = 5.2;
  g.add(dome);
  addGoldRing(g, 3.5, 4.6, 0.08);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.18, 16), new THREE.MeshStandardMaterial({
    color: TEAL, emissive: TEAL, emissiveIntensity: 1.2, roughness: 0.3
  }));
  core.position.y = 8.5;
  g.add(core);
  return g;
}

function fenceRing(radius, y){
  const g = new THREE.Group();
  const posts = 28;
  for(let i = 0; i < posts; i++){
    const a = (i / posts) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 5), mat(0xd8d2c6));
    post.position.set(Math.cos(a) * radius, y + 0.7, Math.sin(a) * radius);
    g.add(post);
  }
  const rail = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.04, 5, 48), goldMat());
  rail.rotation.x = Math.PI / 2;
  rail.position.y = y + 1.15;
  g.add(rail);
  return g;
}

function pvRow(w, d){
  const g = new THREE.Group();
  const panel = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), new THREE.MeshStandardMaterial({
    color: 0x1c3d62, roughness: 0.28, metalness: 0.45, emissive: 0x0a2038, emissiveIntensity: 0.25
  }));
  panel.rotation.x = -0.45;
  panel.position.y = 1.5;
  g.add(panel);
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 0.08), mat(WHITE));
  leg.position.y = 0.75;
  g.add(leg);
  return g;
}

function batteryBank(){
  const g = new THREE.Group();
  for(let i = 0; i < 4; i++){
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 1.1), mat(0xe7eef2, { roughness: 0.35, metalness: 0.2 }));
    box.position.set((i % 2) * 2.7, 0.65, Math.floor(i / 2) * 1.4);
    g.add(box);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: 0x7ef0e0 }));
    led.position.set(box.position.x, 1.15, box.position.z + 0.56);
    g.add(led);
  }
  return g;
}

function heatTank(){
  const g = new THREE.Group();
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 4.2, 18), mat(WHITE, { roughness: 0.32, metalness: 0.18 }));
  tank.position.y = 2.1;
  g.add(tank);
  addGoldRing(g, 2.25, 3.4, 0.07);
  return g;
}

function coolingCell(){
  const g = new THREE.Group();
  const cell = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.6, 2.2), mat(0xf2f6f7, { roughness: 0.4 }));
  cell.position.y = 1.3;
  g.add(cell);
  const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 12), mat(0xd5dee4));
  fan.position.y = 2.7;
  g.add(fan);
  return g;
}

function microStation(){
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 1.6), mat(WHITE, { roughness: 0.34 }));
  body.position.y = 0.8;
  g.add(body);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0x7ef0e0 }));
  lamp.position.set(0.7, 1.7, 0.5);
  g.add(lamp);
  return g;
}

function chargingBus(){
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 3.6, 4, 10), mat(WHITE, { roughness: 0.28, metalness: 0.18 }));
  body.rotation.z = Math.PI / 2;
  body.position.y = 1.05;
  g.add(body);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.15), glassMat("low"));
  glass.position.y = 1.35;
  g.add(glass);
  return g;
}

function flowLine(points, color){
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])));
  return new THREE.Mesh(
    new THREE.TubeGeometry(curve, 48, 0.08, 5, false),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 })
  );
}

function makeParticles(count){
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const rand = rng(7);
  for(let i = 0; i < count; i++){
    pos[i * 3] = (rand() - 0.5) * 180;
    pos[i * 3 + 1] = 1 + rand() * 16;
    pos[i * 3 + 2] = (rand() - 0.5) * 180;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xffe6b0, size: 0.18, transparent: true, opacity: 0.75,
    depthWrite: false, blending: THREE.AdditiveBlending
  }));
  pts.userData.base = pos.slice();
  return pts;
}

function makeIncomeStreams(){
  const group = new THREE.Group();
  const curves = [];
  const targets = [[0, 8], [-70, 2], [6, -78], [2, 74], [40, 20], [-30, -20]];
  for(const [tx, tz] of targets){
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(74, 6.5, -4),
      new THREE.Vector3((74 + tx) * 0.5, 10 + Math.random() * 3, (-4 + tz) * 0.5),
      new THREE.Vector3(tx, 3.2, tz)
    ]);
    curves.push(curve);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 40, 0.07, 6, false),
      new THREE.MeshBasicMaterial({ color: 0x7ef0e0, transparent: true, opacity: 0.55 })
    );
    group.add(tube);
  }
  const n = 90;
  const pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const sparks = new THREE.Points(pgeo, new THREE.PointsMaterial({
    color: 0xfff1c0, size: 0.35, transparent: true, opacity: 0.95,
    depthWrite: false, blending: THREE.AdditiveBlending
  }));
  group.add(sparks);
  group.userData = { curves, sparks, n };
  return group;
}

function digitalRoad(points){
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], 1.38, p[1])));
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 60, 0.12, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x7ef0e0, emissive: 0x3ee0d0, emissiveIntensity: 1.3, roughness: 0.3 })
  );
  return mesh;
}

export function createWorld(quality = "high"){
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x1a2233, quality === "low" ? 0.012 : 0.0085);
  scene.background = new THREE.Color(0x0b1020);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(520, 24, 16), skyMaterial());
  scene.add(sky);

  const hemi = new THREE.HemisphereLight(0xffe2c0, 0x1a3040, 0.72);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffd2a0, 1.35);
  sun.position.set(-40, 55, 30);
  sun.castShadow = quality !== "low";
  if(sun.castShadow){
    sun.shadow.mapSize.set(quality === "high" ? 1536 : 1024, quality === "high" ? 1536 : 1024);
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 180;
    sun.shadow.camera.left = -90;
    sun.shadow.camera.right = 90;
    sun.shadow.camera.top = 90;
    sun.shadow.camera.bottom = -90;
  }
  scene.add(sun);
  const fill = new THREE.PointLight(0x7ef0e0, 1.1, 70, 2);
  fill.position.set(8, 6, 20);
  scene.add(fill);

  scene.add(makeTerrain());

  const waterMat = waterMaterial();
  const mainPts = [];
  for(let z = 100; z >= -40; z -= 8) mainPts.push([10 + Math.sin(z * 0.035) * 16, z]);
  const westPts = [];
  for(let x = 8; x >= -84; x -= 8) westPts.push([x, 6 + Math.sin(x * 0.04) * 8]);
  const eastPts = [];
  for(let x = 8; x <= 90; x += 8) eastPts.push([x, -2 + Math.sin(x * 0.03) * 6]);
  const canals = [
    canalRibbon(mainPts, 4.6, waterMat),
    canalRibbon(westPts, 3.6, waterMat),
    canalRibbon(eastPts, 3.6, waterMat)
  ];
  const bankMat = mat(0xe8e2d6, { roughness: 0.55 });
  for(const c of canals){
    scene.add(c.mesh);
    scene.add(bankRibbon(c.curve, 4.4, bankMat));
  }

  // nature basin water
  const basin = new THREE.Mesh(new THREE.CircleGeometry(18, 40), waterMat);
  basin.rotation.x = -Math.PI / 2;
  basin.position.set(2, 0.4, 78);
  scene.add(basin);

  // bridges
  const bridgeMat = mat(WHITE, { roughness: 0.32 });
  for(const [bx, bz, rot] of [[10, 14, 0.2], [18, 48, 0.1], [8, -28, 0], [-36, 8, 1.2], [42, -2, 1.1], [4, 70, 0.3]]){
    const b = new THREE.Mesh(new THREE.BoxGeometry(11, 0.28, 3.2), bridgeMat);
    b.position.set(bx, heightAt(bx, bz) + 0.2, bz);
    b.rotation.y = rot;
    b.castShadow = true;
    scene.add(b);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(11, 0.08, 0.08), goldMat());
    rail.position.set(bx, b.position.y + 0.45, bz + 1.4);
    rail.rotation.y = rot;
    scene.add(rail);
  }

  // agora
  const agora = new THREE.Group();
  agora.position.set(0, 1.35, 0);
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(24, 24.5, 0.35, 48), mat(0xece6da, { roughness: 0.4 }));
  plaza.receiveShadow = true;
  agora.add(plaza);
  agora.add(glassDome(22, quality));
  const oculus = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.2, 20), new THREE.MeshStandardMaterial({
    color: TEAL, emissive: TEAL, emissiveIntensity: 0.8
  }));
  oculus.position.y = 0.3;
  agora.add(oculus);
  scene.add(agora);

  // arches along canal
  for(let i = 0; i < (quality === "low" ? 4 : 7); i++){
    const z = 58 - i * 14;
    const x = 10 + Math.sin(z * 0.035) * 16;
    const arch = glassArch(8.5, quality);
    arch.position.set(x, 1.4, z);
    arch.rotation.y = Math.PI / 2;
    scene.add(arch);
  }

  // white shells and towers
  const shells = [
    [28, 22, 0.4, 1], [-24, 24, -0.5, 0.95], [48, 18, 0.8, 0.85],
    [-18, -22, 0.2, 1.05], [36, -28, -0.3, 0.9], [-40, 30, 1.1, 0.8]
  ];
  for(const [x, z, rot, sc] of shells){
    const s = curvedShell(sc);
    s.position.set(x, heightAt(x, z), z);
    s.rotation.y = rot;
    scene.add(s);
  }
  for(const [x, z, h] of [[-16, 36, 20], [22, -36, 24], [58, 8, 18], [-52, -24, 16]]){
    const t = organicTower(h);
    t.position.set(x, heightAt(x, z), z);
    scene.add(t);
  }

  // cliff terraces west
  const cliff = new THREE.Group();
  cliff.position.set(-112, 0, -8);
  const rock = new THREE.Mesh(new THREE.CylinderGeometry(16, 22, 34, 7), mat(ROCK, { roughness: 0.95 }));
  rock.position.y = 16;
  rock.rotation.y = 0.4;
  cliff.add(rock);
  for(let i = 0; i < 5; i++){
    const terrace = new THREE.Mesh(new THREE.BoxGeometry(14 - i, 0.5, 8), mat(WHITE, { roughness: 0.4 }));
    terrace.position.set(10, 4 + i * 4.2, 2 - i * 0.4);
    cliff.add(terrace);
    const garden = new THREE.Mesh(new THREE.SphereGeometry(1.4, 8, 6), mat(LEAF, { roughness: 0.8 }));
    garden.position.set(12, 5.2 + i * 4.2, 3);
    garden.scale.set(1.6, 0.6, 1.2);
    cliff.add(garden);
  }
  const cliffArch = glassArch(7, quality);
  cliffArch.position.set(14, 8, 0);
  cliff.add(cliffArch);
  scene.add(cliff);

  // income plaza
  const income = new THREE.Group();
  income.position.set(74, heightAt(74, -4), -4);
  const ip = new THREE.Mesh(new THREE.CylinderGeometry(14, 14.4, 0.3, 32), mat(0xece6da));
  income.add(ip);
  const source = new THREE.Mesh(new THREE.SphereGeometry(2.2, 18, 14), new THREE.MeshStandardMaterial({
    color: 0xfff1c0, emissive: 0xffd27a, emissiveIntensity: 1.1, roughness: 0.25
  }));
  source.position.y = 5.2;
  income.add(source);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 5, 10), mat(WHITE));
  pillar.position.y = 2.5;
  income.add(pillar);
  addGoldRing(income, 6.5, 0.3, 0.1);
  scene.add(income);
  const streams = makeIncomeStreams();
  scene.add(streams);

  // work forest pods
  const work = new THREE.Group();
  const podSpots = [[-70, 2], [-78, -8], [-62, -10], [-74, 12], [-58, 8], [-84, 4]];
  for(const [x, z] of podSpots){
    const pod = makePod(quality);
    pod.position.set(x, heightAt(x, z), z);
    work.add(pod);
  }
  const hall = curvedShell(1.15);
  hall.position.set(-66, heightAt(-66, 16), 16);
  work.add(hall);
  const kitchen = new THREE.Group();
  kitchen.position.set(-60, heightAt(-60, 18), 18);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 1.2), mat(WHITE, { roughness: 0.3 }));
  counter.position.y = 0.45;
  kitchen.add(counter);
  const cool = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.8), new THREE.MeshStandardMaterial({
    color: 0xd8f7ff, emissive: 0x7ad7ff, emissiveIntensity: 0.55, roughness: 0.2, transparent: true, opacity: 0.85
  }));
  cool.position.set(0.6, 1.25, 0);
  kitchen.add(cool);
  const coolLabel = labelSprite("Elektrokalorik", "Vision · Zukunftstechnik");
  coolLabel.position.set(0, 3.1, 0);
  kitchen.add(coolLabel);
  work.add(kitchen);
  scene.add(work);

  // energy campus: SMR baseload, wind, agri-PV, storage, microgrids, digital roads
  const energy = new THREE.Group();
  const campusY = heightAt(4, -100);
  for(const [x, z] of [[-6, -102], [6, -104], [0, -96]]){
    const r = makeReactorHall();
    r.position.set(x, heightAt(x, z), z);
    energy.add(r);
  }
  const fence = fenceRing(16, campusY);
  fence.position.set(0, 0, -100);
  energy.add(fence);
  const gate = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 8), mat(0xe8e2d6));
  gate.position.set(0, heightAt(0, -84) + 0.08, -84);
  energy.add(gate);
  for(const [x, z] of [[-12, -94], [12, -94]]){
    const c = coolingCell();
    c.position.set(x, heightAt(x, z), z);
    energy.add(c);
  }
  const yard = new THREE.Mesh(new THREE.BoxGeometry(6, 1.4, 3), mat(0xdfe6ea, { metalness: 0.25, roughness: 0.4 }));
  yard.position.set(14, heightAt(14, -90) + 0.7, -90);
  energy.add(yard);
  const batteries = batteryBank();
  batteries.position.set(-16, heightAt(-16, -88), -88);
  energy.add(batteries);
  for(const [x, z] of [[18, -98], [22, -94]]){
    const tank = heatTank();
    tank.position.set(x, heightAt(x, z), z);
    energy.add(tank);
  }
  const hydro = new THREE.Group();
  const hHall = new THREE.Mesh(new THREE.BoxGeometry(6, 2.6, 3.4), mat(WHITE, { roughness: 0.34 }));
  hHall.position.y = 1.3;
  hydro.add(hHall);
  for(let i = 0; i < 3; i++){
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.2, 10), mat(0xe8eef2, { metalness: 0.3 }));
    bottle.position.set(-1.6 + i * 1.5, 1.2, 2.4);
    hydro.add(bottle);
  }
  hydro.position.set(-22, heightAt(-22, -96), -96);
  energy.add(hydro);

  const turbines = [];
  for(const [x, z] of [[-34, -112], [-18, -118], [4, -122], [24, -116], [38, -104], [-42, -98]]){
    const t = makeTurbine();
    t.position.set(x, heightAt(x, z), z);
    energy.add(t);
    turbines.push(t);
  }
  for(let i = 0; i < 8; i++){
    const row = pvRow(5.2, 2.2);
    row.position.set(28 + (i % 4) * 6.2, heightAt(28, -78), -74 - Math.floor(i / 4) * 5);
    energy.add(row);
    const crop = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.25, 1.4), mat(0x5d8f3e, { roughness: 0.9 }));
    crop.position.set(row.position.x, row.position.y + 0.15, row.position.z + 1.6);
    energy.add(crop);
  }
  for(const [x, z] of [[-8, -70], [16, -68]]){
    const roof = pvRow(3.4, 1.6);
    roof.position.set(x, heightAt(x, z) + 2.4, z);
    energy.add(roof);
  }

  const board = labelSprite("Energiemix · Vision", "Beispielstadt nur Schätzung");
  board.position.set(6, heightAt(6, -78) + 4.2, -76);
  energy.add(board);
  const smrLabel = labelSprite("Modulare Reaktoren", "Grundlast · Abstand");
  smrLabel.position.set(0, campusY + 11, -100);
  energy.add(smrLabel);

  scene.add(energy);

  // district heating and power flows
  scene.add(flowLine([[0, campusY + 1.2, -96], [2, 3.2, -70], [4, 2.6, -30], [2, 2.4, 0]], 0xffc978));
  scene.add(flowLine([[6, campusY + 2, -100], [20, 6, -70], [40, 5, -30], [74, 4, -4]], 0x7ef0e0));
  scene.add(flowLine([[-16, 3, -88], [-8, 3.4, -40], [0, 3, 8]], 0x9ad7ff));

  scene.add(digitalRoad([[6, -78], [8, -50], [10, -20], [8, 8], [4, 40]]));
  scene.add(digitalRoad([[6, -78], [-20, -40], [-50, -10], [-70, 2]]));
  scene.add(digitalRoad([[6, -78], [30, -40], [55, -16], [74, -4]]));

  const stop = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.08, 2.2), new THREE.MeshStandardMaterial({
    color: 0x7ef0e0, emissive: 0x3ee0d0, emissiveIntensity: 1.1
  }));
  stop.position.set(8, heightAt(8, -48) + 0.06, -48);
  scene.add(stop);
  const bus = chargingBus();
  bus.position.set(8, heightAt(8, -48), -48);
  scene.add(bus);
  const stopLabel = labelSprite("Ladezone", "induktiv · im Stand");
  stopLabel.position.set(8, heightAt(8, -48) + 3.4, -48);
  scene.add(stopLabel);

  for(const [x, z] of [[0, 18], [70, 4], [-64, 10], [8, -70], [-6, 68]]){
    const m = microStation();
    m.position.set(x, heightAt(x, z), z);
    scene.add(m);
  }
  const control = curvedShell(0.7);
  control.position.set(16, heightAt(16, 6), 6);
  scene.add(control);
  const controlLabel = labelSprite("Leitstelle", "KI-Steuerung · Microgrids");
  controlLabel.position.set(16, heightAt(16, 6) + 8, 6);
  scene.add(controlLabel);

  // nature pavilion
  const pavilion = curvedShell(1.2);
  pavilion.position.set(-16, heightAt(-16, 78), 78);
  scene.add(pavilion);
  const pavilion2 = curvedShell(0.9);
  pavilion2.position.set(22, heightAt(22, 86), 86);
  pavilion2.rotation.y = -0.6;
  scene.add(pavilion2);

  // trees
  const treeCount = quality === "low" ? 90 : quality === "medium" ? 160 : 240;
  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.26, 2.2, 5);
  const crownGeo = new THREE.IcosahedronGeometry(1.45, 0);
  const trunkMesh = new THREE.InstancedMesh(trunkGeo, mat(0x6a4a32, { roughness: 0.9 }), treeCount);
  const crownMesh = new THREE.InstancedMesh(crownGeo, mat(LEAF, { roughness: 0.85 }), treeCount);
  const dummy = new THREE.Object3D();
  const rand = rng(99);
  let planted = 0;
  let guard = 0;
  while(planted < treeCount && guard < treeCount * 12){
    guard++;
    const x = (rand() - 0.5) * 200;
    const z = (rand() - 0.5) * 190;
    if(canalDist(x, z) < 9) continue;
    if(Math.hypot(x, z - 4) < 28) continue;
    if(Math.hypot(x - 74, z + 4) < 16) continue;
    if(Math.hypot(x - 6, z + 80) < 16) continue;
    if(Math.hypot(x + 32, z + 38) < 18) continue;
    if(Math.hypot(x - 38, z + 8) < 16) continue;
    if(Math.hypot(x, z - 22) < 10) continue;
    if(x < -96) continue;
    const y = heightAt(x, z);
    const sc = 0.75 + rand() * 0.8;
    dummy.position.set(x, y + 1.1 * sc, z);
    dummy.scale.setScalar(sc);
    dummy.rotation.y = rand() * Math.PI;
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(planted, dummy.matrix);
    dummy.position.y = y + 2.6 * sc;
    dummy.scale.set(sc * (0.9 + rand() * 0.3), sc * (0.8 + rand() * 0.4), sc);
    dummy.updateMatrix();
    crownMesh.setMatrixAt(planted, dummy.matrix);
    planted++;
  }
  trunkMesh.count = planted;
  crownMesh.count = planted;
  trunkMesh.castShadow = quality !== "low";
  crownMesh.castShadow = quality !== "low";
  scene.add(trunkMesh);
  scene.add(crownMesh);

  // palms near water
  const palmCount = quality === "low" ? 10 : 18;
  for(let i = 0; i < palmCount; i++){
    const z = 90 - i * 8;
    const x = 10 + Math.sin(z * 0.035) * 16 + (i % 2 ? 8.5 : -8.5);
    const palm = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 4.2, 6), mat(0x8a6844));
    trunk.position.y = 2.1;
    palm.add(trunk);
    for(let k = 0; k < 5; k++){
      const frond = new THREE.Mesh(new THREE.SphereGeometry(0.7, 6, 4), mat(0x4f8f45));
      frond.scale.set(1.8, 0.18, 0.45);
      frond.position.set(Math.cos(k) * 0.8, 4.2, Math.sin(k) * 0.8);
      palm.add(frond);
    }
    palm.position.set(x, heightAt(x, z), z);
    scene.add(palm);
  }

  // boats and drones
  const boats = [];
  for(let i = 0; i < 3; i++){
    const boat = makeBoat();
    scene.add(boat);
    boats.push({ mesh: boat, curve: canals[i % canals.length].curve, t: i * 0.28, speed: 0.018 + i * 0.004 });
  }
  const drones = [];
  for(let i = 0; i < (quality === "low" ? 2 : 4); i++){
    const d = makeDrone();
    scene.add(d);
    drones.push({ mesh: d, a: i * 1.4, r: 18 + i * 7, y: 9 + i, cx: i % 2 ? 20 : -10, cz: i * 8 });
  }

  const particles = makeParticles(quality === "low" ? 180 : quality === "medium" ? 360 : 560);
  scene.add(particles);

  const galaxy = makeGalaxy(quality === "low" ? 2200 : 6500);
  galaxy.position.set(0, 300, 20);
  galaxy.rotation.x = 0.55;
  scene.add(galaxy);

  const character = makeCharacter();
  scene.add(character);

  const wireless = createWirelessWorld(scene, heightAt, quality);
  const products = createProducts(scene, heightAt);

  // warm lamps
  const lampCount = quality === "low" ? 6 : 12;
  for(let i = 0; i < lampCount; i++){
    const z = 50 - i * 10;
    const x = 10 + Math.sin(z * 0.035) * 16 + 7.2;
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
    lamp.position.set(x, heightAt(x, z) + 2.4, z);
    scene.add(lamp);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.3, 6), mat(WHITE));
    pole.position.set(x, heightAt(x, z) + 1.15, z);
    scene.add(pole);
  }

  const api = {
    scene, sky, waterMat, streams, particles, galaxy, character, boats, drones, turbines, sun, wireless, products,
    quality,
    update(t, dt){
      sky.material.uniforms.uTime.value = t;
      waterMat.uniforms.uTime.value = t;
      galaxy.rotation.y = t * 0.03;
      for(const b of boats){
        b.t = (b.t + b.speed * dt) % 1;
        const p = b.curve.getPointAt(b.t);
        const p2 = b.curve.getPointAt((b.t + 0.01) % 1);
        b.mesh.position.set(p.x, 0.55 + Math.sin(t * 1.4 + b.t * 8) * 0.08, p.z);
        b.mesh.lookAt(p2.x, b.mesh.position.y, p2.z);
      }
      for(const d of drones){
        d.a += dt * 0.35;
        d.mesh.position.set(d.cx + Math.cos(d.a) * d.r, d.y + Math.sin(t + d.a) * 0.4, d.cz + Math.sin(d.a) * d.r * 0.6);
        d.mesh.rotation.y = -d.a;
      }
      for(const tb of turbines) tb.userData.hub.rotation.z += dt * 1.3;
      const attr = particles.geometry.attributes.position;
      const base = particles.userData.base;
      for(let i = 0; i < attr.count; i++){
        attr.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.6 + i) * 0.45;
      }
      attr.needsUpdate = true;
      const sp = streams.userData.sparks.geometry.attributes.position;
      const curves = streams.userData.curves;
      for(let i = 0; i < streams.userData.n; i++){
        const c = curves[i % curves.length];
        const u = (t * 0.12 + i * 0.07) % 1;
        const p = c.getPointAt(u);
        sp.array[i * 3] = p.x;
        sp.array[i * 3 + 1] = p.y;
        sp.array[i * 3 + 2] = p.z;
      }
      sp.needsUpdate = true;
      source.position.y = 5.2 + Math.sin(t * 1.3) * 0.15;
      source.material.emissiveIntensity = 0.9 + Math.sin(t * 2.0) * 0.25;
      wireless.update(t, dt);
      products.update(t, dt);
    },
    setGalaxyVisible(v){ galaxy.visible = v; }
  };
  return api;
}

export function animateCharacter(character, moving, t){
  const L = character.userData.limbs;
  const swing = moving ? Math.sin(t * 9) * 0.55 : 0;
  L.armL.rotation.x = swing;
  L.armR.rotation.x = -swing;
  L.legL.rotation.x = -swing;
  L.legR.rotation.x = swing;
}
