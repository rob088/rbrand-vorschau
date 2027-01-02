import * as THREE from "./vendor/three.module.min.js";
import { makeCharacter } from "./world.js";
import { SYSTEMS, ROUTES, ENERGY_NET, WATER_NET, GALACTIC } from "./galaxy-content.js";

const WHITE = 0xf4f0e6;
const GOLD = 0xd4b36a;
const TEAL = 0x3ee0d0;

function mat(color, o = {}){
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.4, metalness: 0.1 }, o));
}
function gold(){
  return new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.86, roughness: 0.26, emissive: 0x5a4014, emissiveIntensity: 0.16 });
}
function glass(quality, color = 0xb9f3ff){
  if(quality === "high"){
    return new THREE.MeshPhysicalMaterial({
      color, roughness: 0.06, metalness: 0.04, transparent: true, opacity: 0.26,
      transmission: 0.5, thickness: 0.5, side: THREE.DoubleSide
    });
  }
  return new THREE.MeshStandardMaterial({ color, roughness: 0.12, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false });
}

function dome(radius, quality, tint){
  const g = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    glass(quality, tint)
  );
  g.add(shell);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.1, 8, 40), gold());
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  return g;
}

function tube(len, quality){
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, len, 16, 1, true), glass(quality));
  body.rotation.z = Math.PI / 2;
  g.add(body);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.05, 6, 20), gold());
  rail.rotation.y = Math.PI / 2;
  g.add(rail);
  return g;
}

function plantCoral(color, h = 1.4){
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, h, 6), mat(color, { roughness: 0.7 }));
  stem.position.y = h * 0.5;
  g.add(stem);
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 0), mat(color, { roughness: 0.65 }));
  crown.position.y = h;
  g.add(crown);
  return g;
}

function capsule(){
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.3, 4, 10), mat(WHITE, { roughness: 0.28, metalness: 0.16 }));
  body.rotation.z = Math.PI / 2;
  g.add(body);
  const glassCab = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 12, 8),
    new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.45, roughness: 0.08 })
  );
  glassCab.position.set(0.35, 0.12, 0);
  g.add(glassCab);
  return g;
}

function lights(scene, sky, ground, sunColor, sunInt){
  scene.add(new THREE.HemisphereLight(sky, ground, 0.7));
  const sun = new THREE.DirectionalLight(sunColor, sunInt);
  sun.position.set(-30, 40, 18);
  scene.add(sun);
  const fill = new THREE.PointLight(0x7ef0e0, 1.05, 80, 2);
  fill.position.set(0, 8, 6);
  scene.add(fill);
}

export function createStarMap(quality){
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04060e);
  scene.fog = new THREE.FogExp2(0x04060e, 0.012);
  lights(scene, 0x9bb6ff, 0x101018, 0xffe2c0, 0.55);

  const count = quality === "low" ? 1800 : 4200;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for(let i = 0; i < count; i++){
    const r = 18 + Math.random() * 90;
    const a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 2] = Math.sin(a) * r * 0.7;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xfff1c9, size: 0.35, transparent: true, opacity: 0.85, depthWrite: false
  }));
  scene.add(stars);

  const markers = [];
  const byId = {};
  for(const sys of SYSTEMS){
    for(const w of sys.bodies){
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(w.r, 28, 18),
        new THREE.MeshStandardMaterial({ color: w.color, roughness: 0.45, metalness: 0.08, emissive: w.color, emissiveIntensity: 0.12 })
      );
      mesh.position.set(w.x, 2.2, w.z);
      mesh.userData.world = w.world;
      scene.add(mesh);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(w.r + 0.45, 0.05, 8, 32), gold());
      halo.position.copy(mesh.position);
      halo.rotation.x = Math.PI / 2.4;
      scene.add(halo);
      const mark = { mesh, halo, id: w.world, body: w.id };
      markers.push(mark);
      byId[w.id] = mark;
    }
  }
  const routeLines = [];
  for(const route of ROUTES){
    const a = byId[route.from], b = byId[route.to];
    if(!a || !b) continue;
    const mid = a.mesh.position.clone().add(b.mesh.position).multiplyScalar(0.5);
    mid.y += 4;
    const curve = new THREE.QuadraticBezierCurve3(a.mesh.position.clone(), mid, b.mesh.position.clone());
    const line = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.045, 5, false),
      new THREE.MeshBasicMaterial({ color: 0x7ef0e0, transparent: true, opacity: 0.55 })
    );
    line.userData.route = route;
    scene.add(line);
    routeLines.push(line);
  }
  function setDrive(id){
    const colors = { chem: 0xffe2a8, nep: 0x7ef0e0, fusion: 0xc9a0ff, sail: 0x9ad7ff };
    routeLines.forEach(line => { line.material.color.setHex(colors[id] || 0x7ef0e0); });
  }

  const stations = [];
  const stationById = {};
  for(const st of ENERGY_NET.stations){
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.72, 0),
      new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xe4c98a, emissiveIntensity: 0.7, roughness: 0.3, metalness: 0.4 })
    );
    mesh.position.set(st.x, st.y, st.z);
    mesh.userData.station = st.id;
    scene.add(mesh);
    const mark = { mesh, id: st.id };
    stations.push(mark);
    stationById[st.id] = mark;
  }
  const energyCurves = [];
  const pulses = [];
  for(const [from, to] of ENERGY_NET.links){
    const a = stationById[from], b = stationById[to];
    if(!a || !b) continue;
    const mid = a.mesh.position.clone().add(b.mesh.position).multiplyScalar(0.5);
    mid.y += 2.4;
    const curve = new THREE.QuadraticBezierCurve3(a.mesh.position.clone(), mid, b.mesh.position.clone());
    const line = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 28, 0.055, 6, false),
      new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.8 })
    );
    scene.add(line);
    energyCurves.push(curve);
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x7ef0e0 })
    );
    scene.add(bead);
    pulses.push({ bead, curve, offset: pulses.length * 0.17 });
  }

  const waterNodes = [];
  const waterById = {};
  for(const node of WATER_NET.nodes){
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0x7ef0e0, emissive: 0x1a8f86, emissiveIntensity: 0.8, roughness: 0.25, metalness: 0.2 })
    );
    mesh.position.set(node.x, node.y, node.z);
    mesh.userData.water = node.id;
    mesh.userData.stage = node.stage || 4;
    scene.add(mesh);
    const mark = { mesh, id: node.id, stage: node.stage || 4 };
    waterNodes.push(mark);
    waterById[node.id] = mark;
  }
  const waterPulses = [];
  const waterLinks = [];
  for(const link of WATER_NET.links){
    const a = waterById[link.from], b = waterById[link.to];
    if(!a || !b) continue;
    const mid = a.mesh.position.clone().add(b.mesh.position).multiplyScalar(0.5);
    mid.y += 1.6;
    const curve = new THREE.QuadraticBezierCurve3(a.mesh.position.clone(), mid, b.mesh.position.clone());
    const line = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.045, 6, false),
      new THREE.MeshBasicMaterial({ color: 0x3ee0d0, transparent: true, opacity: 0.85 })
    );
    scene.add(line);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd7fbff }));
    scene.add(bead);
    waterLinks.push({ line, bead, curve, stage: link.stage || 4 });
    waterPulses.push({ bead, curve, offset: waterPulses.length * 0.2, stage: link.stage || 4 });
  }
  let waterStage = 4;
  function setWaterStage(n){
    waterStage = THREE.MathUtils.clamp(n, 1, 4);
    waterNodes.forEach(node => { node.mesh.visible = node.stage <= waterStage; });
    waterLinks.forEach(link => {
      const on = link.stage <= waterStage;
      link.line.visible = on;
      link.bead.visible = on;
    });
  }
  setWaterStage(1);

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(1.6, 20, 14),
    new THREE.MeshBasicMaterial({ color: 0xfff1c9 })
  );
  sun.visible = false;
  scene.add(sun);
  const orbitLines = [];
  for(const radius of [11, 16, 23]){
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.03, 6, 80),
      new THREE.MeshBasicMaterial({ color: 0xe4c98a, transparent: true, opacity: 0.35 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 2.2;
    ring.visible = false;
    scene.add(ring);
    orbitLines.push(ring);
  }
  const depot = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.7, 0),
    new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xe4c98a, emissiveIntensity: 0.8 })
  );
  depot.visible = false;
  depot.userData.depot = true;
  scene.add(depot);

  const communities = [];
  const home = { moon: [-22, 1], mars: [-10, -2], venus: [-28, 6], jupiter: [6, -16], saturn: [14, 8] };
  GALACTIC.nodes.forEach((node, i) => {
    const base = home[node.follow] || [0, 0];
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xf4f0e6, emissive: 0x7ef0e0, emissiveIntensity: 0.45, roughness: 0.3 })
    );
    mesh.position.set(base[0] + (i % 3) * 1.3 - 1.2, 3.4, base[1] + Math.floor(i / 3) * 1.1);
    mesh.userData.community = node.id;
    scene.add(mesh);
    communities.push({ mesh, id: node.id, follow: node.follow, ox: (i % 3) * 1.3 - 1.2, oz: Math.floor(i / 3) * 1.1 });
  });

  const orbitR = { venus: 11, earth: 16, mars: 23 };
  function placeBody(id, lonDeg, radius){
    const mark = byId[id];
    if(!mark) return;
    const a = lonDeg * Math.PI / 180;
    const x = Math.cos(a) * radius;
    const z = Math.sin(a) * radius;
    mark.mesh.position.x = x;
    mark.mesh.position.z = z;
    mark.halo.position.x = x;
    mark.halo.position.z = z;
  }
  function setEpoch(sample, depotLon){
    sun.visible = true;
    depot.visible = true;
    orbitLines.forEach(r => { r.visible = true; });
    routeLines.forEach(line => { line.visible = false; });
    stations.forEach(s => { s.mesh.visible = false; });
    waterNodes.forEach(n => { n.mesh.visible = false; });
    waterLinks.forEach(link => { link.line.visible = false; link.bead.visible = false; });
    placeBody("venus", sample.venus, orbitR.venus);
    placeBody("earth", sample.earth, orbitR.earth);
    placeBody("mars", sample.mars, orbitR.mars);
    const earth = byId.earth;
    const moonA = sample.moon * Math.PI / 180;
    if(byId.moon && earth){
      byId.moon.mesh.position.x = earth.mesh.position.x + Math.cos(moonA) * 2.4;
      byId.moon.mesh.position.z = earth.mesh.position.z + Math.sin(moonA) * 2.4;
      byId.moon.halo.position.x = byId.moon.mesh.position.x;
      byId.moon.halo.position.z = byId.moon.mesh.position.z;
    }
    if(byId.ocean && earth){
      byId.ocean.mesh.position.x = earth.mesh.position.x + 1.6;
      byId.ocean.mesh.position.z = earth.mesh.position.z + 1.4;
      byId.ocean.halo.position.x = byId.ocean.mesh.position.x;
      byId.ocean.halo.position.z = byId.ocean.mesh.position.z;
    }
    if(byId.colony && earth){
      byId.colony.mesh.position.x = earth.mesh.position.x - 1.8;
      byId.colony.mesh.position.z = earth.mesh.position.z - 1.5;
      byId.colony.halo.position.x = byId.colony.mesh.position.x;
      byId.colony.halo.position.z = byId.colony.mesh.position.z;
    }
    const da = depotLon * Math.PI / 180;
    depot.position.set(Math.cos(da) * 17.2, 2.6, Math.sin(da) * 17.2);
    const parents = {
      moon: byId.moon, mars: byId.mars, venus: byId.venus,
      jupiter: { mesh: { position: { x: 8, z: -18 } } },
      saturn: { mesh: { position: { x: 16, z: 10 } } }
    };
    communities.forEach(c => {
      const p = parents[c.follow];
      if(!p) return;
      c.mesh.position.x = p.mesh.position.x + c.ox;
      c.mesh.position.z = p.mesh.position.z + c.oz;
    });
  }

  const character = makeCharacter();
  character.visible = false;
  scene.add(character);

  return {
    kind: "map",
    scene, character, markers, routeLines, stations, waterNodes, communities, depot, setDrive, setWaterStage, setEpoch,
    heightAt(){ return 0; },
    resolveMove(x, z){ return { x, z }; },
    spawn: { x: 0, z: 36, yaw: Math.PI },
    update(t){
      stars.rotation.y = t * 0.02;
      markers.forEach((m, i) => {
        m.mesh.rotation.y = t * 0.15;
        m.halo.rotation.z = t * 0.2 + i;
        m.mesh.position.y = 2.2 + Math.sin(t * 0.8 + i) * 0.25;
        m.halo.position.y = m.mesh.position.y;
      });
      stations.forEach(s => { s.mesh.rotation.y = t * 0.6; });
      pulses.forEach(p => {
        const u = (t * 0.18 + p.offset) % 1;
        p.bead.position.copy(p.curve.getPoint(u));
      });
      waterPulses.forEach(p => {
        if(p.stage > waterStage) return;
        const u = (t * 0.14 + p.offset) % 1;
        p.bead.position.copy(p.curve.getPoint(u));
      });
    }
  };
}

export function createOcean(quality){
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04202c);
  scene.fog = new THREE.FogExp2(0x063044, quality === "low" ? 0.028 : 0.02);
  lights(scene, 0x7ad0d8, 0x0a3040, 0x9ad7ff, 0.7);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(70, 40), mat(0x1d4a52, { roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const path = new THREE.Mesh(new THREE.CylinderGeometry(16, 16.4, 0.22, 36), mat(0xe8e2d6, { roughness: 0.42 }));
  path.position.y = 0.12;
  scene.add(path);

  const main = dome(14, quality, 0xb9f3ff);
  main.position.y = 0.2;
  scene.add(main);
  const sideA = dome(7.2, quality, 0xc8f6ff);
  sideA.position.set(-20, 0.2, -6);
  scene.add(sideA);
  const sideB = dome(6.4, quality, 0xc8f6ff);
  sideB.position.set(18, 0.2, 8);
  scene.add(sideB);

  const t1 = tube(12, quality);
  t1.position.set(-10, 2.1, -3);
  t1.rotation.y = 0.28;
  scene.add(t1);
  const t2 = tube(11, quality);
  t2.position.set(9.5, 2.1, 4);
  t2.rotation.y = -0.4;
  scene.add(t2);

  const shield = new THREE.Mesh(
    new THREE.SphereGeometry(16.5, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x7ef0e0, transparent: true, opacity: 0.06, side: THREE.DoubleSide })
  );
  shield.position.y = 0.2;
  scene.add(shield);

  const gardens = [];
  for(let i = 0; i < (quality === "low" ? 10 : 18); i++){
    const a = i * 0.7;
    const c = plantCoral(i % 2 ? 0xd4786a : 0x3f8f78, 1.1 + (i % 3) * 0.25);
    c.position.set(Math.cos(a) * (20 + (i % 4)), 0, Math.sin(a) * (18 + (i % 5)));
    scene.add(c);
    gardens.push(c);
  }
  for(let i = 0; i < 8; i++){
    const kelp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 4.5, 5), mat(0x2f7a58, { roughness: 0.8 }));
    kelp.position.set(-8 + i * 2.2, 2.2, 22);
    scene.add(kelp);
    gardens.push(kelp);
  }

  const turbine = new THREE.Group();
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.4, 10), gold());
  turbine.add(hub);
  for(let i = 0; i < 3; i++){
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.28), mat(WHITE));
    blade.position.y = 1.2;
    const arm = new THREE.Group();
    arm.rotation.z = i * (Math.PI * 2 / 3);
    arm.add(blade);
    turbine.add(arm);
  }
  turbine.position.set(24, 3.2, -10);
  scene.add(turbine);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 3.2, 8), mat(WHITE));
  mast.position.set(24, 1.6, -10);
  scene.add(mast);

  const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.3, 1.4, 10), mat(0x3a4a48));
  vent.position.set(-24, 0.7, 12);
  scene.add(vent);
  const heat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.7, 3.2, 8),
    new THREE.MeshBasicMaterial({ color: 0xffc978, transparent: true, opacity: 0.35 })
  );
  heat.position.set(-24, 2.6, 12);
  scene.add(heat);

  const stream = new THREE.Mesh(
    new THREE.TorusGeometry(9, 0.08, 6, 40),
    new THREE.MeshBasicMaterial({ color: 0x7ef0e0, transparent: true, opacity: 0.7 })
  );
  stream.rotation.x = Math.PI / 2;
  stream.position.y = 1.4;
  scene.add(stream);

  const capsules = [];
  for(let i = 0; i < 3; i++){
    const c = capsule();
    scene.add(c);
    capsules.push({ mesh: c, a: i * 2.1, r: 11 + i });
  }

  const character = makeCharacter();
  scene.add(character);

  function heightAt(){ return 0.22; }
  function resolveMove(x, z){
    const d = Math.hypot(x, z);
    if(d > 15.2){
      const k = 15.2 / d;
      return { x: x * k, z: z * k };
    }
    return { x, z };
  }

  return {
    kind: "ocean",
    scene, character, heightAt, resolveMove,
    setStage(n){
      const show = (obj, from) => { obj.visible = n == null || n >= from; };
      show(main, 1);
      show(turbine, 2); show(mast, 2); show(vent, 2); show(heat, 2);
      show(stream, 3);
      gardens.forEach(g => show(g, 4));
      show(t1, 5); show(t2, 5);
      capsules.forEach(c => show(c.mesh, 5));
      show(sideA, 6); show(sideB, 6); show(shield, 6);
    },
    spawn: { x: 0, z: 8, yaw: Math.PI },
    districts: {
      dome: { x: 0, z: 6, yaw: Math.PI },
      tubes: { x: -6, z: 0, yaw: 1.2 },
      garden: { x: 4, z: -6, yaw: 0.2 },
      current: { x: 8, z: 2, yaw: -1.2 }
    },
    update(t){
      turbine.rotation.z = t * 0.8;
      stream.rotation.z = t * 0.25;
      heat.material.opacity = 0.25 + Math.sin(t * 2) * 0.1;
      capsules.forEach((c) => {
        c.a += 0.008;
        c.mesh.position.set(Math.cos(c.a) * c.r, 2.4 + Math.sin(t + c.a) * 0.2, Math.sin(c.a) * c.r * 0.7);
        c.mesh.rotation.y = -c.a;
      });
    }
  };
}

export function createPlanet(quality){
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2a1410);
  scene.fog = new THREE.FogExp2(0x3a1c16, quality === "low" ? 0.02 : 0.014);
  lights(scene, 0xffc8a0, 0x4a2418, 0xffd2a0, 1.05);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(80, 40), mat(0x8a4634, { roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(15, 15.4, 0.22, 36), mat(0xece6da, { roughness: 0.4 }));
  plaza.position.y = 0.12;
  scene.add(plaza);

  const main = dome(13.5, quality, 0xd7f0ff);
  main.position.y = 0.2;
  scene.add(main);
  const shield = new THREE.Mesh(
    new THREE.SphereGeometry(16.2, 24, 14),
    new THREE.MeshBasicMaterial({ color: 0x9ad7ff, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false })
  );
  shield.position.y = 1.2;
  scene.add(shield);
  const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(16.2, 0.05, 6, 40), new THREE.MeshBasicMaterial({ color: 0x7ef0e0, transparent: true, opacity: 0.45 }));
  shieldRing.rotation.x = Math.PI / 2;
  shieldRing.position.y = 0.4;
  scene.add(shieldRing);

  const side = dome(6.5, quality);
  side.position.set(-18, 0.2, 8);
  scene.add(side);

  const pad = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.4, 0.18, 24), mat(0xd9d2c4, { roughness: 0.45 }));
  pad.position.set(22, 0.1, -8);
  scene.add(pad);
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.08, 8, 28), gold());
  padRing.rotation.x = Math.PI / 2;
  padRing.position.set(22, 0.22, -8);
  scene.add(padRing);

  const ship = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 3.4, 4, 10), mat(WHITE, { roughness: 0.28, metalness: 0.2 }));
  hull.rotation.z = Math.PI / 2;
  hull.position.y = 1.5;
  ship.add(hull);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.6, 12), mat(0xf7f3ea));
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(2.6, 1.5, 0);
  ship.add(nose);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 1.6), gold());
  fin.position.set(-1.6, 2.1, 0);
  ship.add(fin);
  ship.position.set(22, 0.2, -8);
  scene.add(ship);

  const rocks = [];
  for(let i = 0; i < 7; i++){
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 + (i % 3) * 0.4, 0), mat(0x6a3428, { roughness: 0.9 }));
    rock.position.set(-28 + i * 3.4, 0.6, -22 - (i % 2) * 3);
    scene.add(rock);
    rocks.push(rock);
  }
  const beds = [];
  for(const [x, z] of [[-4, 4], [5, -3], [2, 6]]){
    const bed = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.3, 10), mat(0x3f8a48, { roughness: 0.8 }));
    bed.position.set(x, 0.28, z);
    scene.add(bed);
    beds.push(bed);
  }
  const solar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.6), mat(0x1c3a62, { metalness: 0.4, roughness: 0.3 }));
  solar.position.set(-8, 1.1, -6);
  solar.rotation.x = -0.4;
  scene.add(solar);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.6, 12), mat(WHITE));
  tank.position.set(6, 0.9, 6);
  scene.add(tank);
  const link = new THREE.Mesh(
    new THREE.TorusGeometry(10, 0.05, 6, 32),
    new THREE.MeshBasicMaterial({ color: 0x7ef0e0, transparent: true, opacity: 0.7 })
  );
  link.rotation.x = Math.PI / 2;
  link.position.y = 3.2;
  scene.add(link);

  const character = makeCharacter();
  scene.add(character);

  function heightAt(){ return 0.22; }
  function resolveMove(x, z){
    const d = Math.hypot(x, z);
    if(d > 14.4){
      const k = 14.4 / d;
      return { x: x * k, z: z * k };
    }
    return { x, z };
  }

  return {
    kind: "planet",
    scene, character, heightAt, resolveMove,
    setStage(n){
      const show = (obj, from) => { obj.visible = n == null || n >= from; };
      rocks.forEach(r => show(r, 0));
      show(pad, 1); show(padRing, 1); show(ship, 1);
      show(solar, 2);
      show(main, 3); show(plaza, 3);
      show(tank, 4);
      beds.forEach(b => show(b, 5));
      show(shield, 5); show(shieldRing, 5);
      show(side, 6);
      show(link, 7);
    },
    spawn: { x: 0, z: 7, yaw: Math.PI },
    districts: {
      dome: { x: 0, z: 5, yaw: Math.PI },
      port: { x: 8, z: -2, yaw: -1.1 },
      shield: { x: -4, z: -4, yaw: 0.4 }
    },
    update(t){
      shield.material.opacity = 0.05 + Math.sin(t * 1.2) * 0.025;
      shieldRing.rotation.z = t * 0.15;
      link.rotation.z = t * 0.2;
    }
  };
}

function walkWorld(kind, scene, spawn, districts){
  const character = makeCharacter();
  scene.add(character);
  return {
    kind, scene, character,
    heightAt(){ return 0.22; },
    resolveMove(x, z){
      const d = Math.hypot(x, z);
      if(d > 14){ const k = 14 / d; return { x: x * k, z: z * k }; }
      return { x, z };
    },
    spawn, districts,
    update(){}
  };
}

export function createMoon(){
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05060a);
  scene.fog = new THREE.FogExp2(0x0c0e14, 0.01);
  lights(scene, 0xfff4dc, 0x2a2c30, 0xffe2b0, 1.2);
  const sun = new THREE.DirectionalLight(0xfff1d0, 1.4);
  sun.position.set(-30, 6, 8);
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(78, 40), mat(0x8d8a84, { roughness: 0.96 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(16, 2.4, 10, 40), mat(0xb7b1a6, { roughness: 0.9 }));
  rim.rotation.x = Math.PI / 2;
  rim.position.set(-18, 0.4, -10);
  scene.add(rim);
  const crater = new THREE.Mesh(new THREE.CircleGeometry(13.2, 32), mat(0x14161c, { roughness: 1 }));
  crater.rotation.x = -Math.PI / 2;
  crater.position.set(-18, 0.05, -10);
  scene.add(crater);
  const ice = new THREE.Mesh(new THREE.CircleGeometry(5.2, 22), mat(0xd7f3fb, { roughness: 0.22, metalness: 0.08, emissive: 0x1a3340, emissiveIntensity: 0.2 }));
  ice.rotation.x = -Math.PI / 2;
  ice.position.set(-18, 0.08, -10);
  scene.add(ice);

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.4, 0.2, 32), mat(0xe7e1d6, { roughness: 0.42 }));
  plaza.position.y = 0.1;
  scene.add(plaza);

  const robot = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 1.8), mat(WHITE, { roughness: 0.35 }));
  body.position.y = 0.7;
  robot.add(body);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), gold());
  mast.position.y = 1.5;
  robot.add(mast);
  robot.position.set(4, 0.2, 3);
  scene.add(robot);

  const pad = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.18, 24), mat(0xd9d2c4, { roughness: 0.4 }));
  pad.position.set(14, 0.12, -6);
  scene.add(pad);
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.08, 8, 28), gold());
  padRing.rotation.x = Math.PI / 2;
  padRing.position.set(14, 0.24, -6);
  scene.add(padRing);

  const energy = new THREE.Group();
  for(let i = 0; i < 4; i++){
    const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.4), mat(0x1a3358, { metalness: 0.5, roughness: 0.3 }));
    panel.position.set(-10 + i * 3.4, 1.3, -16);
    panel.rotation.x = -0.55;
    energy.add(panel);
  }
  const reactor = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 2.2, 14), mat(WHITE, { roughness: 0.32 }));
  reactor.position.set(8, 1.2, 11);
  energy.add(reactor);
  const reactorRing = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.06, 8, 20), gold());
  reactorRing.rotation.x = Math.PI / 2;
  reactorRing.position.set(8, 2.2, 11);
  energy.add(reactorRing);
  const plant = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 2.2), mat(0xf4f0e6, { roughness: 0.35 }));
  plant.position.set(-10, 0.9, -2);
  energy.add(plant);
  const waterTank = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.8, 14), mat(0xd7f3fb, { roughness: 0.25, metalness: 0.1 }));
  waterTank.position.set(-6.2, 1.0, 1.2);
  energy.add(waterTank);
  const electrolyzer = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.5, 1.6), mat(WHITE, { roughness: 0.32 }));
  electrolyzer.position.set(-2.4, 0.9, 3.4);
  energy.add(electrolyzer);
  const fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.1, 12), mat(0xe4c98a, { roughness: 0.35, metalness: 0.3 }));
  fuelTank.position.set(1.2, 1.15, 4.6);
  energy.add(fuelTank);
  const flowPts = [
    new THREE.Vector3(8, 1.6, 11),
    new THREE.Vector3(-10, 1.2, -2),
    new THREE.Vector3(-6.2, 1.4, 1.2),
    new THREE.Vector3(-2.4, 1.3, 3.4),
    new THREE.Vector3(1.2, 1.5, 4.6)
  ];
  const flowCurve = new THREE.CatmullRomCurve3(flowPts);
  const flowLine = new THREE.Mesh(
    new THREE.TubeGeometry(flowCurve, 48, 0.07, 6, false),
    new THREE.MeshBasicMaterial({ color: 0x7ef0e0, transparent: true, opacity: 0.85 })
  );
  energy.add(flowLine);
  const heatLine = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(8, 0.8, 11),
      new THREE.Vector3(-2, 0.7, 4),
      new THREE.Vector3(-10, 0.8, -2)
    ]), 24, 0.05, 5, false),
    new THREE.MeshBasicMaterial({ color: 0xffb15a, transparent: true, opacity: 0.8 })
  );
  energy.add(heatLine);
  const flowBeads = [];
  for(let i = 0; i < 5; i++){
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffe2a8 : 0x7ef0e0 }));
    energy.add(bead);
    flowBeads.push(bead);
  }
  scene.add(energy);

  const habitat = new THREE.Group();
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 6.2, 1.3, 20), mat(0x9a948a, { roughness: 0.95 }));
  shield.position.y = 0.7;
  habitat.add(shield);
  const shell = dome(4.4, "low", 0xd7f0ff);
  shell.position.y = 1.2;
  habitat.add(shell);
  const printA = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.18, 8, 28), mat(0xcfc6b6, { roughness: 0.8 }));
  printA.rotation.x = Math.PI / 2;
  printA.position.y = 1.5;
  habitat.add(printA);
  const house = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 3.2), glass("low", 0xc8f5d8));
  house.position.set(7.2, 1.3, 1.5);
  habitat.add(house);
  for(let i = 0; i < 5; i++){
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), mat(0x3f8f55, { roughness: 0.7 }));
    leaf.position.set(6.2 + (i % 3) * 0.7, 0.7, 1.1 + Math.floor(i / 3) * 0.7);
    habitat.add(leaf);
  }
  scene.add(habitat);

  const relay = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 6.2, 10), mat(WHITE, { metalness: 0.3 }));
  tower.position.y = 3.2;
  relay.add(tower);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10, 0, Math.PI), gold());
  dish.position.set(0, 6.1, 0.4);
  dish.rotation.x = -0.6;
  relay.add(dish);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0x7ef0e0, transparent: true, opacity: 0.7 }));
  beam.position.set(0, 8.4, 2.2);
  beam.rotation.x = 0.7;
  relay.add(beam);
  relay.position.set(-6, 0.2, 8);
  scene.add(relay);

  const second = dome(3.2, "low");
  second.position.set(-7, 0.2, -1);
  scene.add(second);

  function setStage(n){
    const stage = n == null ? 3 : n;
    robot.visible = true;
    pad.visible = true;
    energy.visible = stage >= 1;
    habitat.visible = stage >= 2;
    second.visible = stage >= 2;
    relay.visible = stage >= 3;
  }
  setStage(null);

  const character = makeCharacter();
  scene.add(character);
  return {
    kind: "moon",
    scene, character, setStage,
    heightAt(){ return 0.22; },
    resolveMove(x, z){
      const d = Math.hypot(x, z);
      if(d > 24){ const k = 24 / d; return { x: x * k, z: z * k }; }
      return { x, z };
    },
    spawn: { x: 0, z: 10, yaw: Math.PI },
    districts: {
      rim: { x: -8, z: -2, yaw: 2.4 },
      ice: { x: -12, z: -6, yaw: 2.2 },
      power: { x: 2, z: 8, yaw: 0.2 },
      habitat: { x: 0, z: 7, yaw: Math.PI },
      pad: { x: 10, z: -2, yaw: -0.6 },
      relay: { x: -3, z: 6, yaw: 2.6 }
    },
    update(t){
      dish.rotation.y = t * 0.3;
      beam.material.opacity = 0.4 + Math.sin(t * 2) * 0.25;
      flowBeads.forEach((bead, i) => {
        bead.position.copy(flowCurve.getPoint((t * 0.12 + i / flowBeads.length) % 1));
      });
    }
  };
}

export function createColony(){
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x071018);
  scene.fog = new THREE.FogExp2(0x0c1a22, 0.012);
  lights(scene, 0xfff1d0, 0x1a3020, 0xffe2b0, 1.05);

  const radius = 16;
  const length = 54;
  const shell = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, length, 48, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x245338, roughness: 0.92, side: THREE.BackSide })
  );
  shell.rotation.x = Math.PI / 2;
  scene.add(shell);

  const land = new THREE.Group();
  for(let i = 0; i < 18; i++){
    const a = (i / 18) * Math.PI * 2;
    const field = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.25, 6.5),
      mat(i % 3 === 0 ? 0x3f8f55 : 0x2f6d42, { roughness: 0.85 })
    );
    field.position.set(Math.sin(a) * (radius - 0.4), Math.cos(a) * (radius - 0.4), -8 + (i % 5) * 4);
    field.rotation.z = -a;
    land.add(field);
  }
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(radius - 0.55, radius - 0.55, 10, 40, 1, true, Math.PI * 0.72, Math.PI * 0.28),
    new THREE.MeshStandardMaterial({ color: 0x3ec8d8, roughness: 0.15, metalness: 0.2, side: THREE.BackSide, transparent: true, opacity: 0.85 })
  );
  water.rotation.x = Math.PI / 2;
  water.position.z = 6;
  land.add(water);
  for(let i = 0; i < 7; i++){
    const a = -0.5 + i * 0.16;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 3.2 + (i % 3), 10), mat(WHITE, { roughness: 0.32 }));
    tower.position.set(Math.sin(a) * (radius - 2.1), Math.cos(a) * (radius - 2.1), 2 + i * 1.4);
    tower.rotation.z = -a;
    land.add(tower);
    const cap = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 6, 14), gold());
    cap.position.copy(tower.position);
    cap.rotation.z = -a;
    land.add(cap);
  }
  scene.add(land);

  const axis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.35, length - 4, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff1c9, transparent: true, opacity: 0.55 })
  );
  axis.rotation.x = Math.PI / 2;
  scene.add(axis);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.4, 0.18, 8, 40), gold());
  rim.position.z = length / 2 - 1;
  scene.add(rim);

  const character = makeCharacter();
  scene.add(character);
  return {
    kind: "colony",
    scene, character,
    heightAt(){ return -radius + 1.15; },
    resolveMove(x, z){
      return {
        x: THREE.MathUtils.clamp(x, -4.5, 4.5),
        z: THREE.MathUtils.clamp(z, -length / 2 + 3, length / 2 - 3)
      };
    },
    spawn: { x: 0, z: 18, yaw: Math.PI },
    districts: {
      entry: { x: 0, z: 16, yaw: Math.PI },
      fields: { x: 0, z: 4, yaw: Math.PI },
      water: { x: 0, z: -2, yaw: Math.PI },
      city: { x: 0, z: -10, yaw: Math.PI }
    },
    update(t){
      rim.rotation.z = t * 0.15;
    }
  };
}

export function createVenus(){
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc9a15a);
  scene.fog = new THREE.FogExp2(0xd7b56a, 0.012);
  lights(scene, 0xfff1d0, 0x8a6230, 0xffe2b0, 1.15);

  const surface = new THREE.Mesh(new THREE.CircleGeometry(70, 36), mat(0x8a3a18, { roughness: 0.95, emissive: 0x4a1408, emissiveIntensity: 0.35 }));
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = -18;
  scene.add(surface);

  for(let i = 0; i < 10; i++){
    const cloud = new THREE.Mesh(
      new THREE.SphereGeometry(4 + (i % 3), 12, 8),
      new THREE.MeshStandardMaterial({ color: 0xf0d9a0, transparent: true, opacity: 0.28, roughness: 1 })
    );
    cloud.position.set(-24 + i * 5.2, -2 + (i % 2), -10 - (i % 3) * 3);
    cloud.scale.y = 0.45;
    scene.add(cloud);
  }

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9, 0.4, 28), mat(0xf4f0e6, { roughness: 0.35 }));
  deck.position.y = 0.2;
  scene.add(deck);
  const deckRing = new THREE.Mesh(new THREE.TorusGeometry(8.6, 0.1, 8, 32), gold());
  deckRing.rotation.x = Math.PI / 2;
  deckRing.position.y = 0.45;
  scene.add(deckRing);

  const city = dome(4.2, "low", 0xfff4dc);
  city.position.y = 0.4;
  scene.add(city);

  const balloons = [];
  for(let i = 0; i < 3; i++){
    const g = new THREE.Group();
    const balloon = new THREE.Mesh(new THREE.SphereGeometry(1.6, 14, 10), mat(0xfff6dc, { roughness: 0.4 }));
    balloon.scale.y = 1.25;
    balloon.position.y = 4.2;
    g.add(balloon);
    const rotor = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.18), gold());
    rotor.position.y = 2.4;
    g.add(rotor);
    g.position.set(-10 + i * 10, 0.2, -8);
    scene.add(g);
    balloons.push(rotor);
  }

  const character = makeCharacter();
  scene.add(character);
  return {
    kind: "venus",
    scene, character,
    heightAt(){ return 0.42; },
    resolveMove(x, z){
      const d = Math.hypot(x, z);
      if(d > 8){ const k = 8 / d; return { x: x * k, z: z * k }; }
      return { x, z };
    },
    spawn: { x: 0, z: 6, yaw: Math.PI },
    districts: {
      cloud: { x: 0, z: 5, yaw: Math.PI },
      wind: { x: 0, z: -4, yaw: 0.2 },
      acid: { x: 4, z: 1, yaw: -1 },
      form: { x: -4, z: 1, yaw: 1 }
    },
    update(t){
      balloons.forEach((rotor, i) => { rotor.rotation.z = t * (1.2 + i * 0.2); });
    }
  };
}

export function createPool(quality){
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x071018);
  scene.fog = new THREE.FogExp2(0x0a1820, 0.006);
  lights(scene, 0xfff4dc, 0x1a3030, 0xffe2b0, 1.05);
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(6.2, 28, 18),
    new THREE.MeshStandardMaterial({ color: 0x6ec8a0, roughness: 0.45, emissive: 0x1d6a48, emissiveIntensity: 0.55 })
  );
  planet.position.set(0, 4.2, -15.5);
  scene.add(planet);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(12, 36), mat(0xf4f0e6, { roughness: 0.45 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const wood = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.6, 0.18, 28), mat(0x8a6238, { roughness: 0.7 }));
  wood.position.y = 0.1;
  scene.add(wood);
  const shell = dome(9.2, quality, 0xd8f6ff);
  shell.position.y = 0.15;
  scene.add(shell);
  const pool = new THREE.Mesh(
    new THREE.CylinderGeometry(3.1, 3.1, 0.28, 28),
    new THREE.MeshStandardMaterial({ color: 0x3ec8d8, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.86 })
  );
  pool.position.set(0, 0.28, 1.2);
  scene.add(pool);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.08, 8, 32), gold());
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 0.42, 1.2);
  scene.add(rim);
  const cliff = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.2, 1.1), mat(0xf7f3ea, { roughness: 0.35 }));
  cliff.position.set(0, 1.7, -3.2);
  scene.add(cliff);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.4), gold());
  lip.position.set(0, 3.3, -2.7);
  scene.add(lip);
  for(let i = 0; i < 6; i++){
    const plant = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), mat(0x3f8f58, { roughness: 0.8 }));
    plant.position.set(-5 + i * 2, 0.55, 4.6);
    scene.add(plant);
  }
  const fallCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 3.25, -2.7),
    new THREE.Vector3(0, 3.6, -0.4),
    new THREE.Vector3(0, 0.45, 1.1)
  );
  const fallRibbon = new THREE.Mesh(
    new THREE.TubeGeometry(fallCurve, 24, 0.28, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xb9f3ff, transparent: true, opacity: 0.55 })
  );
  scene.add(fallRibbon);
  const drops = [];
  for(let i = 0; i < 36; i++){
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), new THREE.MeshBasicMaterial({ color: 0xe7fbff }));
    scene.add(drop);
    drops.push({ drop, u: i / 36, rise: i % 3 === 0 });
  }
  let gravity = 1.62;
  const gEarth = 9.81;
  return {
    kind: "pool",
    scene,
    character: (() => { const c = makeCharacter(); scene.add(c); return c; })(),
    heightAt(){ return 0.22; },
    resolveMove(x, z){
      const d = Math.hypot(x, z);
      if(d > 8){ const k = 8 / d; return { x: x * k, z: z * k }; }
      return { x, z };
    },
    spawn: { x: 0, z: 5.4, yaw: Math.PI },
    districts: {
      pool: { x: 0, z: 3.6, yaw: Math.PI },
      fall: { x: 0, z: 0.2, yaw: Math.PI },
      loop: { x: 3.4, z: 1.4, yaw: -1.2 },
      view: { x: -3.2, z: 4.8, yaw: 0.4 }
    },
    setGravity(g){ gravity = g; },
    update(t){
      const slow = Math.sqrt(gEarth / gravity);
      drops.forEach(item => {
        const u = (item.u + t * 0.12 / slow) % 1;
        if(item.rise){
          item.drop.position.set(2.4, 0.4 + u * 2.9, -2.2 + u * 0.4);
        } else {
          item.drop.position.copy(fallCurve.getPoint(u));
        }
      });
      pool.position.y = 0.28 + Math.sin(t * 0.8 / slow) * 0.02;
    }
  };
}

export function createVista(kind){
  const scene = new THREE.Scene();
  const palette = {
    haven: { sky: 0x102038, ground: 0x3d6a78, fog: 0x163044 },
    nima: { sky: 0x141820, ground: 0x9aa3ad, fog: 0x1c222c },
    orun: { sky: 0x241428, ground: 0x6a4a78, fog: 0x2a1830 }
  }[kind] || { sky: 0x102038, ground: 0x3d6a78, fog: 0x163044 };
  scene.background = new THREE.Color(palette.sky);
  scene.fog = new THREE.FogExp2(palette.fog, 0.016);
  lights(scene, 0xffe2c0, palette.ground, 0xfff1c9, 0.9);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 32), mat(palette.ground, { roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const shell = dome(8, "low");
  shell.position.y = 0.2;
  scene.add(shell);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.2, 0.16, 16), mat(0xe8e2d6));
  pad.position.set(12, 0.1, -3);
  scene.add(pad);
  return walkWorld(kind, scene, { x: 0, z: 7, yaw: Math.PI }, {
    dome: { x: 0, z: 5, yaw: Math.PI }
  });
}
