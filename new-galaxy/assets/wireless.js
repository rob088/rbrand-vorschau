import * as THREE from "./vendor/three.module.min.js";

const WHITE = 0xf4f0e6;
const GOLD = 0xd4b36a;
const TEAL = 0x3ee0d0;

function mat(color, o = {}){
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.38, metalness: 0.12 }, o));
}
function gold(){
  return new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.86, roughness: 0.26, emissive: 0x5a4014, emissiveIntensity: 0.16 });
}
function glow(color, intensity = 1.2){
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.28 });
}

export function makePhone(){
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.68, 0.045), mat(0x1b2430, { roughness: 0.32, metalness: 0.4 })));
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 0.01), new THREE.MeshBasicMaterial({ color: 0x9fe8ff }));
  screen.position.z = 0.028;
  g.add(screen);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 18), gold());
  ring.position.z = -0.03;
  g.add(ring);
  return g;
}

export function makeLaptop(){
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 0.62), mat(0xe8eef2, { metalness: 0.35, roughness: 0.3 })));
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.58, 0.03), mat(0xd5dee6, { metalness: 0.3 }));
  screen.position.set(0, 0.3, -0.3);
  screen.rotation.x = -0.55;
  g.add(screen);
  const glowScreen = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.46, 0.01), new THREE.MeshBasicMaterial({ color: 0x8fdfff }));
  glowScreen.position.set(0, 0.3, -0.28);
  glowScreen.rotation.x = -0.55;
  g.add(glowScreen);
  return g;
}

function makeBowl(scale = 1){
  const g = new THREE.Group();
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.72 * scale, 0.5 * scale, 0.16 * scale, 24), mat(WHITE, { roughness: 0.28 }));
  dish.position.y = 0.9 * scale;
  g.add(dish);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.14 * scale, 0.9 * scale, 10), mat(WHITE));
  stem.position.y = 0.45 * scale;
  g.add(stem);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62 * scale, 0.035 * scale, 8, 28), gold());
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.0 * scale;
  g.add(ring);
  g.userData.bowl = true;
  g.userData.top = 0.98 * scale;
  return g;
}

function makeCar(classic){
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(classic ? 0.55 : 0.48, classic ? 1.8 : 1.5, 4, 10),
    mat(classic ? 0xf3e6c8 : WHITE, { roughness: 0.3, metalness: 0.18 })
  );
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.66;
  g.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.4, 0.88), mat(0xcfefff, { transparent: true, opacity: 0.45, roughness: 0.08 }));
  cabin.position.y = 1.05;
  g.add(cabin);
  for(const [x, z] of [[-0.7, 0.48], [0.7, 0.48], [-0.7, -0.48], [0.7, -0.48]]){
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.16, 12), mat(0x243040, { roughness: 0.6 }));
    w.rotation.x = Math.PI / 2;
    w.position.set(x, 0.28, z);
    g.add(w);
  }
  return g;
}

function screenPlane(text){
  const c = document.createElement("canvas");
  c.width = 512; c.height = 288;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(8,18,28,0.88)";
  g.fillRect(0, 0, 512, 288);
  g.strokeStyle = "rgba(126,240,224,0.8)";
  g.lineWidth = 6;
  g.strokeRect(10, 10, 492, 268);
  g.fillStyle = "#fff1c9";
  g.font = "36px Philosopher, serif";
  g.fillText(text, 28, 80);
  g.fillStyle = "#7ef0e0";
  g.font = "26px Philosopher, serif";
  g.fillText("ohne Kabel · wenige Minuten", 28, 140);
  g.fillText("Energie frei zugänglich", 28, 186);
  const tex = new THREE.CanvasTexture(c);
  return new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.9), new THREE.MeshBasicMaterial({ map: tex }));
}

function seat(){
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 0.7), mat(WHITE, { roughness: 0.4 }));
  base.position.y = 0.42;
  g.add(base);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 0.12), mat(0xf7f3ea));
  back.position.set(0, 0.72, -0.3);
  g.add(back);
  return g;
}

function plant(){
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.35, 10), mat(WHITE));
  pot.position.y = 0.18;
  g.add(pot);
  const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), mat(0x3f8a48, { roughness: 0.8 }));
  leaf.position.y = 0.85;
  g.add(leaf);
  return g;
}

export function createWirelessWorld(scene, heightAt, quality){
  const root = new THREE.Group();
  scene.add(root);

  // Long-distance road with the fast-charge lounge as the star
  const road = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.1, 70), mat(0xd5cfc3, { roughness: 0.6 }));
  road.position.set(52, 1.4, -8);
  root.add(road);

  // Small side element only: a short charge-lane strip, bus-lane width
  const sideLane = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 16), glow(TEAL, 0.7));
  sideLane.position.set(57.2, 1.46, 18);
  root.add(sideLane);

  const pads = [];
  const padCars = [];
  for(let i = 0; i < 3; i++){
    const z = -18 + i * 8;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 6.4), glow(0x49e0d2, 1.05));
    pad.position.set(46.2, 1.48, z);
    root.add(pad);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.04, 6.7), gold());
    rim.position.set(46.2, 1.46, z);
    root.add(rim);
    pads.push(pad);
    const car = makeCar(i === 1);
    car.position.set(46.2, 1.5, z);
    car.rotation.y = Math.PI / 2;
    root.add(car);
    padCars.push(car);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.55, 0.7, 10),
      new THREE.MeshBasicMaterial({ color: 0x9ffff2, transparent: true, opacity: 0.45 })
    );
    beam.position.set(46.2, 1.9, z);
    root.add(beam);
    pad.userData.beam = beam;
  }

  // Lounge
  const lounge = new THREE.Group();
  lounge.position.set(38.5, heightAt(38.5, -8), -8);
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.8, 0.22, 36), mat(0xf3eee4, { roughness: 0.4 }));
  floor.position.y = 0.12;
  lounge.add(floor);
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(8.2, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xd7f6ff, transparent: true, opacity: 0.28, roughness: 0.08, side: THREE.DoubleSide })
  );
  canopy.position.y = 0.2;
  lounge.add(canopy);
  const rib = new THREE.Mesh(new THREE.TorusGeometry(8.2, 0.08, 8, 40, Math.PI), gold());
  rib.rotation.x = Math.PI / 2;
  lounge.add(rib);
  for(const [x, z, r] of [[-3.2, 2.2, 0.4], [3.4, 1.6, -0.5], [-2.4, -2.8, 2.4], [2.8, -2.4, -2.2]]){
    const s = seat();
    s.position.set(x, 0.2, z);
    s.rotation.y = r;
    lounge.add(s);
  }
  for(const [x, z] of [[-5.5, 0], [5.2, 0.6], [0, 5.4], [-4.2, -4.6], [4.6, -4.2]]){
    const p = plant();
    p.position.set(x, 0.15, z);
    lounge.add(p);
  }
  const screen = screenPlane("Schnell-Ladezone");
  screen.position.set(0, 2.6, -6.2);
  lounge.add(screen);
  const screen2 = screenPlane("Lounge · entspannen");
  screen2.position.set(6.1, 2.4, 0.4);
  screen2.rotation.y = -Math.PI / 2;
  lounge.add(screen2);
  root.add(lounge);

  // magnetic charging islands, devices float a few centimeters above
  const bowls = [];
  const heroBowl = makeBowl(1.55);
  heroBowl.position.set(38.5, heightAt(38.5, -8), -5.2);
  root.add(heroBowl);
  bowls.push(heroBowl);
  for(const [x, z, s] of [[35.2, -10.5, 1.05], [41.6, -10.2, 1.05], [4, 30, 0.95], [-8, 18, 0.9], [68, 2, 0.95]]){
    const bowl = makeBowl(s);
    bowl.position.set(x, heightAt(x, z), z);
    root.add(bowl);
    bowls.push(bowl);
  }

  const phone = makePhone();
  const laptop = makeLaptop();
  phone.visible = false;
  laptop.visible = false;
  root.add(phone);
  root.add(laptop);

  const magnetRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 8, 28), gold());
  magnetRing.visible = false;
  root.add(magnetRing);
  const chargeRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.028, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0x9ffff2, transparent: true, opacity: 0.92 })
  );
  chargeRing.visible = false;
  root.add(chargeRing);

  const placeState = { active: false, kind: "phone", mesh: phone, yaw: 0, pitch: 0 };

  function hoverY(){
    return heroBowl.position.y + heroBowl.userData.top + 0.08;
  }

  function placeDevice(kind){
    placeState.active = true;
    placeState.kind = kind === "laptop" ? "laptop" : "phone";
    placeState.mesh = placeState.kind === "laptop" ? laptop : phone;
    placeState.yaw = 0;
    placeState.pitch = placeState.kind === "laptop" ? -0.25 : 0;
    phone.visible = placeState.kind === "phone";
    laptop.visible = placeState.kind === "laptop";
    placeState.mesh.position.set(heroBowl.position.x, hoverY(), heroBowl.position.z);
    placeState.mesh.rotation.set(placeState.pitch, 0, 0);
    chargeRing.visible = true;
    magnetRing.visible = true;
  }

  function rotateDevice(dx, dy){
    if(!placeState.active) return;
    placeState.yaw -= dx * 0.01;
    placeState.pitch = THREE.MathUtils.clamp(placeState.pitch + dy * 0.008, -0.85, 0.7);
  }

  function update(t){
    pads.forEach((pad, i) => {
      pad.material.emissiveIntensity = 0.85 + Math.sin(t * 2 + i) * 0.25;
      pad.userData.beam.material.opacity = 0.28 + Math.sin(t * 3 + i) * 0.16;
    });
    sideLane.material.emissiveIntensity = 0.45 + Math.sin(t * 1.6) * 0.12;
    if(placeState.active){
      const mesh = placeState.mesh;
      mesh.position.set(heroBowl.position.x, hoverY(), heroBowl.position.z);
      mesh.rotation.y = placeState.yaw;
      mesh.rotation.x = placeState.pitch;
      magnetRing.position.copy(mesh.position);
      magnetRing.position.y -= 0.05;
      magnetRing.rotation.x = Math.PI / 2;
      chargeRing.position.copy(mesh.position);
      chargeRing.rotation.set(Math.PI / 2 + placeState.pitch * 0.3, placeState.yaw, t * 0.6);
      const pulse = 1 + Math.sin(t * 2.2) * 0.04;
      chargeRing.scale.setScalar((placeState.kind === "laptop" ? 1.45 : 1) * pulse);
    }
  }

  return {
    root, bowls, heroBowl, placeDevice, rotateDevice, update,
    placedMesh(){ return placeState.active ? placeState.mesh : null; },
    isPlaced(){ return placeState.active; }
  };
}
