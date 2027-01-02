import * as THREE from "./vendor/three.module.min.js";
import { makeEarth, makeTexturedPlanet } from "./planets.js";

export const STATIONS = [
  {
    id: "earth", color: 0x6ec8a0, r: 2.6, pos: [0, 0, 0],
    de: { name: "Erde", build: "Hier beginnt der Umbau. My Galaxy lädt Geräte ohne Kabel. Die Straßen ins All starten mit Relais zwischen Erde und Mond.", live: "Die Neue Welt bleibt der erste Wohnort: gleiche Rechte, Grundeinkommen, freie Arbeit." },
    en: { name: "Earth", build: "The rebuild starts here. My Galaxy charges devices without cables. The roads into space begin with relays between Earth and the Moon.", live: "The Neue Welt remains the first home: equal rights, basic income, free work." }
  },
  {
    id: "moon", color: 0xe8e2d4, r: 1.3, pos: [7, 1.1, -12],
    de: { name: "Mond", build: "Am Südpol wird Eis zu Wasser und Treibstoff. Solar und ein kleiner Reaktor speisen die Station. Später folgen Depot, Roboter, die Roboter bauen, und eine Werft im Mondorbit.", live: "Galactic Living beginnt hier. Im Pool fällt das Wasser bei etwa einem Sechstel der Erdschwerkraft langsam." },
    en: { name: "Moon", build: "At the south pole, ice becomes water and propellant. Solar power and a small reactor feed the station. Later come a depot, robots that build robots, and a shipyard in lunar orbit.", live: "Galactic Living begins here. In the pool, water falls slowly at about one sixth of Earth's gravity." }
  },
  {
    id: "l5", color: 0xf4f0e6, r: 1.5, pos: [15, -0.4, -24],
    de: { name: "L5", build: "Am Lagrange-Punkt L5 liegt ein Depot für Energie und Wasser. Die Kolonie ist Zwischenstation, nicht die zweite Erde.", live: "Ein rotierender Zylinder erzeugt etwa 1 g. Menschen können hier wohnen und weiterziehen." },
    en: { name: "L5", build: "At Lagrange point L5 sits a depot for energy and water. The colony is an intermediate station, not the second Earth.", live: "A rotating cylinder produces about 1 g. People can live here and move on." }
  },
  {
    id: "mars", color: 0xc46a48, r: 1.9, pos: [5, 1.3, -38],
    de: { name: "Mars", build: "Relais nehmen die Energie-Straße auf. Wasser kommt aus Eis im Boden und an den Polen. Startfenster von der Erde öffnen sich etwa alle 26 Monate, als Näherung.", live: "Eine Gemeinschaft unter Kuppeln. Wem es nicht mehr gefällt, der zieht zu einer anderen Galactic-Living-Station." },
    en: { name: "Mars", build: "Relays take up the energy road. Water comes from ice in the ground and at the poles. Launch windows from Earth open about every 26 months, as an approximation.", live: "A community under domes. Whoever no longer feels at home moves to another Galactic Living station." }
  },
  {
    id: "ceres", color: 0xb7aa98, r: 1.15, pos: [-7, 0.2, -50],
    de: { name: "Ceres und Asteroiden", build: "Ceres und wasserhaltige Asteroiden sind Depots und Rohstoffquellen: Eis, Metalle, kein Raubbau auf der Erde. Der Abbau ist gelb, noch kein Alltag.", live: "Zuerst arbeiten Roboter. Eine dauerhafte Gemeinschaft folgt, wenn Wasser, Energie und Schutz tragen." },
    en: { name: "Ceres and asteroids", build: "Ceres and water-bearing asteroids are depots and sources of ice and metals, without stripping the Earth. Mining is yellow, not everyday work yet.", live: "Robots work first. A lasting community follows when water, energy and shelter hold." }
  },
  {
    id: "jupiter", color: 0xd8b48a, r: 2.8, pos: [-16, 1.6, -64],
    de: { name: "Jupitermonde", build: "Kallisto liegt außerhalb der stärksten Strahlung und hat Eis. Ganymed hat ein eigenes Magnetfeld, aber mehr Strahlung. Europa bleibt rot. Power Beaming über diese Distanz ist Vision.", live: "Kallisto ist der ehrlichste Kandidat für eine ferne Gemeinschaft. Europa ist zuerst ein Ort der Forschung." },
    en: { name: "Moons of Jupiter", build: "Callisto lies outside the strongest radiation and has ice. Ganymede has its own magnetic field, but more radiation. Europa stays red. Power beaming across this distance is vision.", live: "Callisto is the most honest candidate for a distant community. Europa is first a place of research." }
  },
  {
    id: "saturn", color: 0xe0d0a0, r: 2.3, pos: [-3, -1.1, -78],
    de: { name: "Saturnmonde", build: "Titan hat eine dichte Atmosphäre und ist sehr kalt. Enceladus ist klein und fern. Wasserstraßen dorthin sind ein Fernziel, kein naher Fahrplan.", live: "Eine Gemeinschaft auf Titan bräuchte Wärme, Schutz und einen eigenen Vibe. Enceladus bleibt rot als Wohnort." },
    en: { name: "Moons of Saturn", build: "Titan has a dense atmosphere and is very cold. Enceladus is small and far. Water roads there are a far goal, not a near schedule.", live: "A community on Titan would need heat, shelter and its own vibe. Enceladus stays red as a home." }
  },
  {
    id: "venus", color: 0xe0c07a, r: 2.1, pos: [11, 0.6, -92],
    de: { name: "Venus X Earth Living", build: "Die Wasserstraße soll bis zur Wolkenstadt reichen. Ballon-Windturbinen sind die lokale Energie. Terraforming bleibt rot und dauert Jahrhunderte.", live: "Venus X Earth Living ist die zweite Erde und eine Galactic-Living-Gemeinschaft. Menschen sollen dort leben und Familien gründen. Das ist Vision." },
    en: { name: "Venus X Earth Living", build: "The water road is meant to reach the cloud city. Balloon wind turbines are the local energy. Terraforming stays red and takes centuries.", live: "Venus X Earth Living is the second Earth and a Galactic Living community. People are meant to live there and raise families. That is vision." }
  }
];

function glow(color){
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.1 });
}

export function createJourney(canvas, options = {}){
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const weak = options.lite || reduce || matchMedia("(pointer: coarse)").matches || innerWidth < 820;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !weak, alpha: false, powerPreference: "low-power" });
  } catch (err) {
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x04060d, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04060d, 0.012);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 240);
  scene.add(new THREE.AmbientLight(0xc5d0e4, 0.78));
  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x1a2233, 0.55));
  const sun = new THREE.DirectionalLight(0xfff1c9, 1.9);
  sun.position.set(6, 10, 8);
  scene.add(sun);

  const starCount = weak ? 700 : 1800;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  for(let i = 0; i < starCount; i++){
    starPos[i * 3] = (Math.random() - 0.5) * 160;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 90;
    starPos[i * 3 + 2] = -Math.random() * 140 + 20;
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff6dc, size: weak ? 0.28 : 0.38, transparent: true, opacity: 0.9, depthWrite: false }));
  scene.add(stars);

  const bodies = STATIONS.map(st => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(st.r, weak ? 16 : 28, weak ? 12 : 18), glow(st.color));
    mesh.position.set(...st.pos);
    scene.add(mesh);
    if(st.id === "earth") makeEarth(weak).then(group => { group.scale.setScalar(st.r / 18); mesh.visible = false; group.position.copy(mesh.position); scene.add(group); }).catch(() => {});
    if(st.id === "moon" || st.id === "mars" || st.id === "venus" || st.id === "jupiter" || st.id === "saturn" || st.id === "ceres" || st.id === "l5"){
      makeTexturedPlanet(st.id === "ceres" || st.id === "l5" ? "moon" : st.id, st.r, weak).then(group => {
        mesh.visible = false;
        group.position.copy(mesh.position);
        if(st.id === "saturn"){
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(st.r * 1.35, st.r * 2.15, weak ? 24 : 48),
            new THREE.MeshBasicMaterial({ color: 0xe8d7a8, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
          );
          ring.rotation.x = Math.PI / 2.4;
          group.add(ring);
        }
        scene.add(group);
      }).catch(() => {});
    }
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(st.r + 0.35, 0.035, 6, 40),
      new THREE.MeshBasicMaterial({ color: 0xfff1c9, transparent: true, opacity: 0.7 })
    );
    halo.position.copy(mesh.position);
    halo.rotation.x = Math.PI / 2.3;
    scene.add(halo);
    return { mesh, halo };
  });

  const points = STATIONS.map(st => new THREE.Vector3(...st.pos));
  function road(offsetY, color){
    const curve = new THREE.CatmullRomCurve3(points.map(p => p.clone().add(new THREE.Vector3(0, offsetY, 0))));
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, weak ? 48 : 120, 0.045, 6, false),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 })
    );
    scene.add(tube);
    return curve;
  }
  const energyCurve = road(0.55, 0xffe2a8);
  const waterCurve = road(-0.45, 0x7ef0e0);

  const sparks = [];
  const sparkCount = weak || reduce ? 0 : 28;
  for(let i = 0; i < sparkCount; i++){
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 6, 6),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0x7ef0e0 : 0xfff1c9 })
    );
    scene.add(bead);
    sparks.push({ bead, curve: i % 2 ? waterCurve : energyCurve, offset: i / sparkCount });
  }

  let index = 0;
  let target = 0;
  let hidden = false;
  let running = true;
  const cam = new THREE.Vector3();
  const look = new THREE.Vector3();

  function placeCamera(i, snap){
    const i0 = Math.max(0, Math.min(STATIONS.length - 1, Math.floor(i)));
    const i1 = Math.min(STATIONS.length - 1, i0 + 1);
    const f = Math.max(0, Math.min(1, i - i0));
    const a = STATIONS[i0].pos;
    const b = STATIONS[i1].pos;
    const pos = [
      a[0] + (b[0] - a[0]) * f,
      a[1] + (b[1] - a[1]) * f,
      a[2] + (b[2] - a[2]) * f
    ];
    const goal = new THREE.Vector3(pos[0] + 0.4, pos[1] + 1.8, pos[2] + 8.4);
    const aim = new THREE.Vector3(...pos);
    if(snap || reduce){
      cam.copy(goal);
      look.copy(aim);
    } else {
      cam.lerp(goal, 0.12);
      look.lerp(aim, 0.14);
    }
    camera.position.copy(cam);
    camera.lookAt(look);
  }

  function resize(){
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }

  function frame(t){
    if(!running) return;
    requestAnimationFrame(frame);
    if(hidden) return;
    const ease = reduce ? 1 : Math.min(1, Math.abs(target - index) + 0.02);
    index += (target - index) * (reduce ? 1 : 0.08);
    const i = Math.max(0, Math.min(STATIONS.length - 1, index));
    placeCamera(i, false);
    if(!reduce){
      stars.rotation.y = t * 0.00002;
      bodies.forEach((b, n) => { b.mesh.rotation.y = t * 0.00015; b.halo.rotation.z = t * 0.0002 + n; });
      scene.children.forEach(child => { if(child.userData && child.userData.globe) child.rotation.y = t * 0.00012; });
      sparks.forEach(s => {
        const u = (s.offset + t * 0.00008) % 1;
        s.bead.position.copy(s.curve.getPoint(u));
      });
    }
    renderer.render(scene, camera);
  }

  placeCamera(0, true);
  resize();
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => { hidden = document.hidden; });
  requestAnimationFrame(frame);

  return {
    go(i){ target = Math.max(0, Math.min(STATIONS.length - 1, i)); },
    destroy(){ running = false; renderer.dispose(); }
  };
}
