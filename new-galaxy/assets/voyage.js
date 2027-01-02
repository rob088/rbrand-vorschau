import * as THREE from "./vendor/three.module.min.js";
import { makeDeepSky, makeMilkyWay, makeStarField } from "./sky.js";

const WHITE = 0xfffdf8;
const GOLD = 0xe4c98a;
const TEAL = 0x3ad7c8;

export const MISSIONS = ["earth", "home", "city", "flight", "moon", "roads", "l5", "venus"];

function mat(color, extra = {}){
  return new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.05, ...extra });
}
function gold(){
  return new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.28, metalness: 0.7, emissive: 0x5a4818, emissiveIntensity: 0.16 });
}
function glow(color, intensity = 0.8){
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.35 });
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

function dome(radius){
  const g = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xe7fbff, transparent: true, opacity: 0.22, roughness: 0.08, side: THREE.DoubleSide })
  );
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.08, 8, 40), gold());
  rim.rotation.x = Math.PI / 2;
  g.add(glass, rim);
  for(let i = 0; i < 6; i++){
    const rib = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.03, 6, 28, Math.PI), gold());
    rib.rotation.y = (i / 6) * Math.PI;
    g.add(rib);
  }
  return g;
}

function tree(x, z, s = 1){
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.3 * s, 6), mat(0x6b4a2a));
  trunk.position.y = 0.65 * s;
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.85 * s, 10, 8), mat(0x3f8a4a));
  crown.position.y = 1.55 * s;
  g.add(trunk, crown);
  g.position.set(x, 0, z);
  return g;
}

export function createVoyage(canvas, options = {}){
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite = !!options.lite;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: false, powerPreference: "low-power" });
  } catch (err) {
    return null;
  }
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x02040a, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b1520, 0.012);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 600);
  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x1c3040, 0.95));
  const sun = new THREE.DirectionalLight(0xffe2b0, 1.2);
  sun.position.set(12, 18, 8);
  scene.add(sun);

  const stars = makeStarField(lite ? 800 : 2200, 360, dpr);
  scene.add(stars, makeMilkyWay(), makeDeepSky(lite));

  const earth = new THREE.Group();
  const globe = new THREE.Mesh(new THREE.SphereGeometry(18, 28, 18), glow(0x3f8f78, 0.18));
  const air = new THREE.Mesh(new THREE.SphereGeometry(18.6, 24, 16), new THREE.MeshBasicMaterial({ color: 0x9fe7ff, transparent: true, opacity: 0.12 }));
  earth.add(globe, air);
  for(let i = 0; i < 7; i++){
    const land = new THREE.Mesh(new THREE.SphereGeometry(3.2 + (i % 3), 10, 8), mat(0xd8c48a));
    const a = i * 0.9;
    land.position.set(Math.cos(a) * 15.2, Math.sin(a * 1.3) * 8, Math.sin(a) * 15.2);
    land.scale.set(1.4, 0.7, 1);
    earth.add(land);
  }
  earth.position.set(0, -6, -40);
  scene.add(earth);

  const home = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.BoxGeometry(14, 0.2, 12), mat(0xf4f0e6));
  const back = new THREE.Mesh(new THREE.BoxGeometry(14, 4.4, 0.2), mat(WHITE));
  back.position.set(0, 2.2, -6);
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.4, 12), mat(WHITE));
  left.position.set(-7, 2.2, 0);
  const right = left.clone();
  right.position.x = 7;
  const frontL = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.4, 0.2), mat(WHITE));
  frontL.position.set(-4.4, 2.2, 6);
  const frontR = frontL.clone();
  frontR.position.x = 4.4;
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 0.12), mat(0xf7f1e4));
  door.position.set(0, 1.6, 6);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.05, 6, 20, Math.PI), gold());
  trim.position.set(0, 3.1, 6.05);
  const windowPane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshStandardMaterial({ color: 0xbfefff, transparent: true, opacity: 0.35 }));
  windowPane.position.set(3.2, 2.3, -5.88);
  const island = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 0.16, 24), mat(WHITE));
  island.position.set(-2.2, 0.7, 0.2);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 24), glow(TEAL, 1.2));
  ring.rotation.x = Math.PI / 2;
  ring.position.set(-2.2, 0.82, 0.2);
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
  const plant = tree(-5.2, -4.2, 0.7);
  home.add(floor, back, left, right, frontL, frontR, door, trim, windowPane, island, ring, phone, kitchen, kitchenPad, washer, washerPad, plant);
  home.visible = false;
  scene.add(home);

  const city = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.CircleGeometry(36, 36), mat(0xe7f4ea));
  ground.rotation.x = -Math.PI / 2;
  city.add(ground, dome(8));
  const canal = new THREE.Mesh(new THREE.TorusGeometry(12, 1.1, 8, 40), glow(TEAL, 0.45));
  canal.rotation.x = Math.PI / 2;
  canal.position.y = 0.05;
  city.add(canal);
  for(let i = 0; i < (lite ? 6 : 10); i++){
    const a = (i / 10) * Math.PI * 2;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 5 + (i % 3), 12), mat(WHITE));
    tower.position.set(Math.cos(a) * 26, 2.6, Math.sin(a) * 22);
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 6, 16), gold());
    band.rotation.x = Math.PI / 2;
    band.position.copy(tower.position);
    band.position.y = 3.4;
    city.add(tower, band, tree(Math.cos(a + 0.3) * 14, Math.sin(a + 0.3) * 12, 0.9));
  }
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.2, 24), glow(0xfff1c9, 0.35));
  pad.position.set(0, 0.12, 18);
  const ship = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 2.4, 4, 10), mat(WHITE));
  hull.rotation.z = Math.PI / 2;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.2, 12), gold());
  nose.rotation.z = -Math.PI / 2;
  nose.position.x = 1.8;
  ship.add(hull, nose);
  ship.position.set(0, 1.1, 18);
  city.add(pad, ship);
  city.position.set(0, 0, 28);
  city.visible = false;
  scene.add(city);

  const moon = new THREE.Group();
  const moonGround = new THREE.Mesh(new THREE.CircleGeometry(20, 28), mat(0xd5cbb8));
  moonGround.rotation.x = -Math.PI / 2;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(3.4, 24), glow(TEAL, 0.4));
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.04;
  const moonDome = dome(7);
  const reactor = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, 1.6, 12), mat(WHITE));
  reactor.position.set(-5, 0.8, -2);
  const solar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.6), glow(0x9fd0ff, 0.3));
  solar.position.set(5, 0.8, -2);
  solar.rotation.x = -0.4;
  moon.add(moonGround, pool, moonDome, reactor, solar);
  moon.position.set(0, 0, -120);
  moon.visible = false;
  scene.add(moon);

  const roads = new THREE.Group();
  const roadPts = [new THREE.Vector3(-8, 1, -150), new THREE.Vector3(0, 2, -162), new THREE.Vector3(8, 1, -174)];
  const roadCurve = new THREE.CatmullRomCurve3(roadPts);
  roads.add(new THREE.Mesh(new THREE.TubeGeometry(roadCurve, 40, 0.08, 6, false), glow(0xffe2a8, 0.9)));
  const waterCurve = new THREE.CatmullRomCurve3(roadPts.map(p => p.clone().add(new THREE.Vector3(0, -0.6, 0))));
  roads.add(new THREE.Mesh(new THREE.TubeGeometry(waterCurve, 40, 0.07, 6, false), glow(TEAL, 0.9)));
  [[0, 1.4, -150], [8, 1, -174]].forEach(p => {
    const relay = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10), glow(WHITE, 0.3));
    relay.position.set(...p);
    roads.add(relay);
  });
  roads.visible = false;
  scene.add(roads);

  const l5 = new THREE.Group();
  const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 12, 20, 1, true), new THREE.MeshStandardMaterial({ color: WHITE, side: THREE.DoubleSide, roughness: 0.4 }));
  cylinder.rotation.z = Math.PI / 2;
  const l5rim = new THREE.Mesh(new THREE.TorusGeometry(4, 0.08, 8, 28), gold());
  l5rim.rotation.y = Math.PI / 2;
  l5rim.position.x = 6;
  l5.add(cylinder, l5rim);
  l5.position.set(0, 2, -200);
  l5.visible = false;
  scene.add(l5);

  const venus = new THREE.Group();
  const venusGlobe = new THREE.Mesh(new THREE.SphereGeometry(8, 22, 14), glow(0xe0c07a, 0.28));
  const cloud = dome(5);
  cloud.position.y = 6;
  venus.add(venusGlobe, cloud);
  venus.position.set(0, 0, -240);
  venus.visible = false;
  scene.add(venus);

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
  const cam = new THREE.Vector3(0, 16, 28);
  const look = new THREE.Vector3(0, 0, -20);

  function emit(){
    if(options.onUpdate) options.onUpdate({ mission, mode, charged, moonStep, missions: MISSIONS.length });
  }

  function showWorld(name){
    home.visible = name === "home";
    city.visible = name === "city" || name === "flight";
    moon.visible = name === "moon";
    roads.visible = name === "roads";
    l5.visible = name === "l5";
    venus.visible = name === "venus";
    earth.visible = name === "descent" || name === "flight";
    charakter.visible = name === "home" || name === "city" || name === "moon";
    if(name === "roads" || name === "l5" || name === "venus") charakter.visible = false;
  }

  function setMission(next){
    mission = Math.max(0, Math.min(MISSIONS.length - 1, next));
    const id = MISSIONS[mission];
    mode = id === "earth" ? "descent" : (id === "flight" ? "flight" : (id === "roads" || id === "l5" || id === "venus" ? "view" : "play"));
    flightT = 0;
    phaseStart = performance.now();
    if(id === "home"){ player.x = 0; player.z = 0.4; yaw = 0; cam.set(0, 3.2, -3.6); look.set(0, 1.3, 0.4); }
    if(id === "city"){ player.x = 0; player.z = 42; yaw = Math.PI; cam.set(0, 8, 52); look.set(0, 1.5, 36); }
    if(id === "moon"){ player.x = 2.4; player.z = -108; yaw = Math.PI; moonStep = 3; cam.set(6, 5.2, -100); look.set(0, 1.6, -118); }
    if(id === "roads"){ cam.set(8, 6, -142); look.set(0, 1.5, -162); }
    if(id === "l5"){ cam.set(12, 6, -188); look.set(0, 2, -200); }
    if(id === "venus"){ cam.set(8, 10, -220); look.set(0, 3, -240); }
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
      x /= len; z /= len;
      const speed = 6.4 * dt;
      player.x += x * speed;
      player.z += z * speed;
      yaw = Math.atan2(x, z);
    }
    const id = MISSIONS[mission];
    if(id === "home"){
      player.x = Math.max(-6.2, Math.min(6.2, player.x));
      player.z = Math.max(-5.2, Math.min(5.6, player.z));
    }
    if(id === "city"){
      const dx = player.x;
      const dz = player.z - 28;
      const d = Math.hypot(dx, dz);
      if(d > 30){ player.x = dx / d * 30; player.z = 28 + dz / d * 30; }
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
      goal.x = Math.max(-5.6, Math.min(5.6, goal.x));
      goal.z = Math.max(-5.1, Math.min(5.1, goal.z));
      goal.y = Math.min(goal.y, 3.4);
    }
    const aim = new THREE.Vector3(player.x, 1.3, player.z);
    cam.lerp(goal, 0.08);
    look.lerp(aim, 0.12);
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
      ship.position.set(0, 1.1 + u * 8, 18 - u * 40);
      earth.visible = u < 0.45;
      moon.visible = u > 0.55;
      const wp = ship.getWorldPosition(new THREE.Vector3());
      cam.lerp(new THREE.Vector3(wp.x + 5, wp.y + 2.4, wp.z + 8), 0.08);
      look.lerp(wp, 0.12);
      if(u >= 1) setMission(4);
    } else if(mode === "play"){
      walk(dt);
    }
    if(charged) phone.position.y = 1.18 + Math.sin(t * 0.003) * 0.03;
    if(moon.visible){
      reactor.visible = moonStep >= 1;
      solar.visible = moonStep >= 2;
      moonDome.visible = moonStep >= 2;
      pool.visible = moonStep >= 3;
    }
    if(l5.visible) l5.rotation.x = t * 0.0003;
    camera.position.copy(cam);
    camera.lookAt(look);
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
