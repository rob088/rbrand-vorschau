import * as THREE from "./vendor/three.module.min.js";
import { makePhone, makeLaptop } from "./wireless.js";

const WHITE = 0xf4f0e6;
const GOLD = 0xd4b36a;
const TEAL = 0x3ee0d0;

function mat(color, o = {}){
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.36, metalness: 0.12 }, o));
}
function gold(){
  return new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.86, roughness: 0.26, emissive: 0x5a4014, emissiveIntensity: 0.18 });
}
function glow(color, intensity = 1.1){
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.28 });
}

function pedestal(r = 1.7){
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.18, 0.28, 28), mat(WHITE, { roughness: 0.32 }));
  base.position.y = 0.14;
  g.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r - 0.08, 0.035, 8, 32), gold());
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.3;
  g.add(ring);
  return g;
}

function makeDock(){
  const g = new THREE.Group();
  g.add(pedestal(1.85));
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.05, 12), mat(WHITE));
  stem.position.y = 0.78;
  g.add(stem);
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.72, 0.18, 28), mat(WHITE, { roughness: 0.26 }));
  dish.position.y = 1.36;
  g.add(dish);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.04, 8, 32), gold());
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.48;
  g.add(rim);
  const field = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.78, 0.04, 24),
    new THREE.MeshBasicMaterial({ color: 0x9ffff2, transparent: true, opacity: 0.35 })
  );
  field.position.y = 1.5;
  g.add(field);

  const phone = makePhone();
  phone.scale.setScalar(1.15);
  phone.position.set(-0.38, 1.72, 0.05);
  g.add(phone);
  const laptop = makeLaptop();
  laptop.scale.setScalar(0.72);
  laptop.position.set(0.42, 1.68, -0.02);
  g.add(laptop);

  const phoneRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 8, 24), new THREE.MeshBasicMaterial({ color: 0x9ffff2 }));
  phoneRing.rotation.x = Math.PI / 2;
  phoneRing.position.copy(phone.position);
  g.add(phoneRing);
  const lapRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.02, 8, 24), new THREE.MeshBasicMaterial({ color: 0x9ffff2 }));
  lapRing.rotation.x = Math.PI / 2;
  lapRing.position.copy(laptop.position);
  g.add(lapRing);

  g.userData.floaters = [
    { mesh: phone, ring: phoneRing, y: 1.72, spin: 0.35 },
    { mesh: laptop, ring: lapRing, y: 1.68, spin: -0.22 }
  ];
  return g;
}

function makeCooler(){
  const g = new THREE.Group();
  g.add(pedestal(1.7));
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.15, 1.05), mat(WHITE, { roughness: 0.28, metalness: 0.16 }));
  body.position.y = 1.38;
  g.add(body);
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 1.85, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.38, roughness: 0.08, metalness: 0.1 })
  );
  door.position.set(0, 1.38, 0.54);
  g.add(door);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 1.12), gold());
  trim.position.y = 2.48;
  g.add(trim);
  const trim2 = trim.clone();
  trim2.position.y = 0.34;
  g.add(trim2);

  const stack = new THREE.Group();
  for(let i = 0; i < 7; i++){
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.045, 0.62), glow(i % 2 ? 0x7ec8ff : 0x9fe8ff, 0.55 + i * 0.05));
    plate.position.y = 0.72 + i * 0.16;
    stack.add(plate);
  }
  g.add(stack);

  const cold = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x9ad7ff, transparent: true, opacity: 0.18 })
  );
  cold.position.set(0, 1.4, 0.1);
  g.add(cold);

  const kitchen = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.7), mat(0xf7f3ea, { roughness: 0.4 }));
  kitchen.position.set(0, 0.42, 1.15);
  g.add(kitchen);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.12, 12), mat(0xe8e2d6));
  bowl.position.set(-0.4, 0.54, 1.15);
  g.add(bowl);

  g.userData.stack = stack;
  g.userData.cold = cold;
  return g;
}

function makeChargeCar(){
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.35, 4, 10), mat(WHITE, { roughness: 0.28, metalness: 0.18 }));
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.58;
  g.add(body);
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.34, 0.74),
    new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.42, roughness: 0.08 })
  );
  cabin.position.y = 0.92;
  g.add(cabin);
  for(const [x, z] of [[-0.58, 0.4], [0.58, 0.4], [-0.58, -0.4], [0.58, -0.4]]){
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 10), mat(0x243040, { roughness: 0.6 }));
    w.rotation.x = Math.PI / 2;
    w.position.set(x, 0.22, z);
    g.add(w);
  }
  return g;
}

function makeLounge(){
  const g = new THREE.Group();
  g.add(pedestal(2.15));
  const pad = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.08, 3.3), glow(0x49e0d2, 1.05));
  pad.position.set(0, 0.36, 0.15);
  g.add(pad);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.04, 3.5), gold());
  rim.position.set(0, 0.33, 0.15);
  g.add(rim);
  const car = makeChargeCar();
  car.position.set(0, 0.4, 0.15);
  g.add(car);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.38, 0.55, 10),
    new THREE.MeshBasicMaterial({ color: 0x9ffff2, transparent: true, opacity: 0.45 })
  );
  beam.position.set(0, 0.72, 0.15);
  g.add(beam);

  const seat = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.48), mat(WHITE));
  base.position.y = 0.42;
  seat.add(base);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.38, 0.08), mat(0xf7f3ea));
  back.position.set(0, 0.64, -0.2);
  seat.add(back);
  seat.position.set(-1.55, 0.28, -1.15);
  seat.rotation.y = 0.5;
  g.add(seat);

  const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.22, 8), mat(WHITE));
  plantPot.position.set(1.45, 0.42, -1.05);
  g.add(plantPot);
  const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), mat(0x3f8a48, { roughness: 0.8 }));
  leaf.position.set(1.45, 0.78, -1.05);
  g.add(leaf);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.64),
    new THREE.MeshBasicMaterial({ color: 0x123040 })
  );
  screen.position.set(1.35, 1.15, 1.15);
  screen.rotation.y = -0.6;
  g.add(screen);
  const screenGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 0.5),
    new THREE.MeshBasicMaterial({ color: 0x7ef0e0, transparent: true, opacity: 0.55 })
  );
  screenGlow.position.set(1.34, 1.15, 1.16);
  screenGlow.rotation.y = -0.6;
  g.add(screenGlow);

  g.userData.pad = pad;
  g.userData.beam = beam;
  return g;
}

export function createProducts(scene, heightAt){
  const root = new THREE.Group();
  const ox = -32, oz = -38;
  const y = heightAt(ox, oz);
  root.position.set(ox, y, oz);
  scene.add(root);

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 13.8, 0.28, 40), mat(0xece6da, { roughness: 0.4 }));
  plaza.position.y = 0.12;
  plaza.receiveShadow = true;
  root.add(plaza);
  const plazaRing = new THREE.Mesh(new THREE.TorusGeometry(12.6, 0.08, 8, 48), gold());
  plazaRing.rotation.x = Math.PI / 2;
  plazaRing.position.y = 0.28;
  root.add(plazaRing);

  const hall = new THREE.Mesh(
    new THREE.SphereGeometry(11.2, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xd7f6ff, transparent: true, opacity: 0.22, roughness: 0.08, side: THREE.DoubleSide })
  );
  hall.position.y = 0.2;
  root.add(hall);
  const rib = new THREE.Mesh(new THREE.TorusGeometry(11.2, 0.07, 8, 48, Math.PI), gold());
  rib.rotation.x = Math.PI / 2;
  root.add(rib);

  const dock = makeDock();
  dock.scale.setScalar(1.7);
  dock.position.set(-5.4, 0.26, 1.4);
  root.add(dock);
  const cooler = makeCooler();
  cooler.scale.setScalar(1.55);
  cooler.position.set(0.2, 0.26, -3.6);
  root.add(cooler);
  const lounge = makeLounge();
  lounge.scale.setScalar(1.45);
  lounge.position.set(5.5, 0.26, 1.6);
  root.add(lounge);

  const items = [
    { id: "dock", mesh: dock },
    { id: "cooler", mesh: cooler },
    { id: "lounge", mesh: lounge }
  ];

  function update(t){
    dock.userData.floaters.forEach((f, i) => {
      const bob = Math.sin(t * 1.4 + i) * 0.025;
      f.mesh.position.y = f.y + bob;
      f.mesh.rotation.y = t * f.spin;
      f.ring.position.y = f.mesh.position.y - 0.04;
      f.ring.rotation.z = t * 0.8;
    });
    cooler.userData.stack.children.forEach((plate, i) => {
      plate.material.emissiveIntensity = 0.45 + Math.sin(t * 2.2 + i * 0.4) * 0.25;
    });
    cooler.userData.cold.material.opacity = 0.12 + Math.sin(t * 1.6) * 0.06;
    lounge.userData.pad.material.emissiveIntensity = 0.85 + Math.sin(t * 2.1) * 0.22;
    lounge.userData.beam.material.opacity = 0.28 + Math.sin(t * 3) * 0.14;
  }

  return { root, items, update, origin: { x: ox, z: oz } };
}
