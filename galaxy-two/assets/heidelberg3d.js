// Galaxy Two – Heidelberg Open-World 3D Scene (Erwachsenenversion, Iteration 2)
// 100% prozedurale 3D-Geometrie & Canvas-Texturen, keine externen CDNs/Assets, energiesparend (InstancedMesh).
import * as THREE from '../../assets/three.module.min.js';

const V3 = THREE.Vector3;
const Q4 = THREE.Quaternion;

function rng(seed){
  let a = seed || 1;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const texCache = {};
function cachedTex(key, w, h, draw, repeatX = 1, repeatY = 1){
  if(texCache[key]) return texCache[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  if(THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
  texCache[key] = t;
  return t;
}

function getSandstoneTex(){
  return cachedTex('sandstone_v2', 256, 256, (g, w, h) => {
    g.fillStyle = '#c97b58'; g.fillRect(0, 0, w, h);
    const R = rng(7102);
    const rows = 14, rh = h / rows;
    for(let r = 0; r < rows; r++){
      const y = r * rh, off = (r % 2) * 20;
      let x = -off;
      while(x < w){
        const bw = 24 + R() * 24;
        const s = (R() - 0.5) * 28;
        const cr = Math.min(255, Math.max(120, 204 + s));
        const cg = Math.min(255, Math.max(70, 126 + s * 0.7));
        const cb = Math.min(255, Math.max(50, 92 + s * 0.55));
        g.fillStyle = `rgb(${cr|0},${cg|0},${cb|0})`;
        g.fillRect(x + 1, y + 1, bw - 2, rh - 2);
        g.strokeStyle = 'rgba(72,38,24,0.34)';
        g.lineWidth = 1.2;
        g.strokeRect(x + 0.5, y + 0.5, bw - 1, rh - 1);
        x += bw;
      }
    }
  }, 2, 2);
}

function getCobbleTex(){
  return cachedTex('cobble_v2', 256, 256, (g, w, h) => {
    g.fillStyle = '#6f614f'; g.fillRect(0, 0, w, h);
    const R = rng(3311);
    for(let r = 0; r < 16; r++){
      const y = r * 16, off = (r % 2) * 10;
      for(let c = -1; c < 14; c++){
        const x = c * 20 + off;
        const v = 138 + (R() - 0.5) * 44;
        g.fillStyle = `rgb(${(v * 1.12)|0},${(v * 1.0)|0},${(v * 0.84)|0})`;
        g.fillRect(x + 1.5, y + 1.5, 17, 13);
      }
    }
  }, 3, 6);
}

function getRoofTex(){
  return cachedTex('roof_v2', 128, 128, (g, w, h) => {
    g.fillStyle = '#b44d2e'; g.fillRect(0, 0, w, h);
    const R = rng(9013);
    for(let y = 0; y < h; y += 8){
      for(let x = 0; x < w; x += 12){
        const s = (R() - 0.5) * 30;
        g.fillStyle = `rgb(${(184 + s)|0},${(82 + s * 0.55)|0},${(52 + s * 0.4)|0})`;
        g.fillRect(x + (y % 16 ? 0 : 5), y, 11, 7);
      }
    }
  }, 2, 2);
}

function getFacadeTex(variant){
  const palettes = ['#f5e8d4', '#f7dfb8', '#eed4b7', '#efe9de', '#f2d7ae'];
  const base = palettes[variant % palettes.length];
  return cachedTex('fac2_' + (variant % palettes.length), 128, 128, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const R = rng(4401 + variant * 97);
    g.fillStyle = 'rgba(104,68,42,0.18)';
    g.fillRect(0, 42, w, 3); g.fillRect(0, 84, w, 3);
    for(let row = 0; row < 3; row++){
      for(let col = 0; col < 4; col++){
        const wx = 10 + col * 30, wy = 10 + row * 40;
        const lit = R() < 0.52;
        g.fillStyle = lit ? '#ffd984' : '#313d4f';
        g.fillRect(wx, wy, 14, 20);
        g.strokeStyle = '#6b4a33'; g.lineWidth = 1.5;
        g.strokeRect(wx, wy, 14, 20);
      }
    }
  }, 1, 1);
}

function getWaterTex(){
  return cachedTex('water_v2', 256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#2a6f97');
    gr.addColorStop(0.5, '#4192b8');
    gr.addColorStop(1, '#2f7ca3');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const R = rng(8822);
    for(let i = 0; i < 200; i++){
      const x = R() * w, y = R() * h, len = 12 + R() * 34;
      g.fillStyle = i % 2 === 0 ? 'rgba(255,224,158,0.34)' : 'rgba(195,235,255,0.24)';
      g.fillRect(x, y, len, 2.0);
    }
  }, 2, 10);
}

function getSpaceSkyTex(){
  // Nahtloser Himmelsverlauf: tiefes Sternen-Nachtblau oben -> sanfter hellblauer/goldener Horizont -> warmes Tal-Leuchten (ohne harte Kante!)
  return cachedTex('hd_sky_v2', 1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0.00, '#020511');
    gr.addColorStop(0.22, '#051028');
    gr.addColorStop(0.36, '#0b1e44');
    gr.addColorStop(0.455, '#1c4278');
    gr.addColorStop(0.505, '#6cb4ec');
    gr.addColorStop(0.538, '#e8f6ff');
    gr.addColorStop(0.568, '#ffe9be');
    gr.addColorStop(0.625, '#c9bea8');
    gr.addColorStop(0.73, '#4c6d8c');
    gr.addColorStop(1.00, '#060f20');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);

    // Zarte beleuchtete Wolkenbänder entlang des Horizonts (y = 0.54..0.64)
    const R = rng(5521);
    for(let i = 0; i < 120; i++){
      const x = R() * w, y = h * (0.54 + R() * 0.11);
      const cw = 45 + R() * 110, ch = 4 + R() * 9;
      const cg = g.createRadialGradient(x, y, 2, x, y, cw * 0.5);
      cg.addColorStop(0, 'rgba(255,248,232,0.34)');
      cg.addColorStop(1, 'rgba(255,248,232,0)');
      g.fillStyle = cg;
      g.fillRect(x - cw * 0.5, y - ch, cw, ch * 2);
    }

    // Warmes Golden-Hour-Sonnenleuchten am linken Horizont
    const sunG = g.createRadialGradient(w * 0.18, h * 0.58, 8, w * 0.18, h * 0.58, 240);
    sunG.addColorStop(0, 'rgba(255,232,168,0.72)');
    sunG.addColorStop(0.4, 'rgba(255,186,102,0.32)');
    sunG.addColorStop(1, 'rgba(255,160,80,0)');
    g.fillStyle = sunG; g.fillRect(0, 0, w, h);
  }, 1, 1);
}

function getCurvedHorizonTex(){
  // Weicher, komplett ausgefederter gekrümmter Erdatmosphären-Saum (0 harte Kanten!)
  return cachedTex('hd_atmo_v2', 512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0.0, 'rgba(80,150,240,0)');
    gr.addColorStop(0.32, 'rgba(130,200,255,0.12)');
    gr.addColorStop(0.48, 'rgba(215,240,255,0.44)');
    gr.addColorStop(0.56, 'rgba(255,235,195,0.48)');
    gr.addColorStop(0.72, 'rgba(180,210,240,0.14)');
    gr.addColorStop(1.0, 'rgba(100,140,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, 1, 1);
}

function getCrispStarTex(){
  return cachedTex('hd_star_v2', 32, 32, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = g.createRadialGradient(16, 16, 0, 16, 16, 14);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.28, 'rgba(230,244,255,0.85)');
    r.addColorStop(0.65, 'rgba(160,210,255,0.18)');
    r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  }, 1, 1);
}

// ---------- Neckar-S-Kurve & Heidelberger Tal-Topographie ----------
export function riverCenterX(nz){
  return -0.075 + Math.max(0, nz - 0.05) * 0.68 + Math.sin((nz - 0.16) * 9.2) * 0.024;
}

export function makeHeidelbergTopo(){
  return function topoH(nx, ny, nz){
    const w1 = Math.sin(nx * 5.6 + 0.9) * Math.cos(nz * 5.0 - 0.5) * Math.sin(ny * 4.0 + 0.7);
    const w2 = Math.sin(nx * 12.5 - ny * 8.0 + 1.2) * Math.cos(nz * 11.0 + 0.4);
    let h = w1 * 3.0 + w2 * 0.95;

    if(ny > 0.50){
      const rcx = riverCenterX(nz);
      const rDist = Math.abs(nx - rcx);
      const inValleyZ = nz > -0.04 && nz < 0.66;

      // 1. Breites, klar sichtbares Neckartal
      if(inValleyZ && rDist < 0.125){
        const riverHalf = 0.052;
        if(rDist < riverHalf){
          h = -3.6 - (1 - rDist / riverHalf) * 0.75;
        } else {
          const bk = 1 - (rDist - riverHalf) / (0.125 - riverHalf);
          h = h * (1 - bk * 0.88) - bk * 1.35 + 0.45 * (1 - bk);
        }
      }

      // 2. Erhöhter Philosophenweg-Aussichtspunkt im Vordergrund (freier Panoramablick ins Tal!)
      const overDist = Math.hypot(nx - 0.008, nz + 0.004);
      if(overDist < 0.088){
        const ok = Math.cos((overDist / 0.088) * Math.PI * 0.5);
        h = h * (1 - ok * ok) + 6.2 * (ok * ok);
      }

      // 3. Bewaldeter Königstuhl-Hang rechts (-X) mit Schloss-Plateau bei (-0.205, 0.275)
      if(nx < rcx - 0.085 && nz > 0.07 && nz < 0.58){
        const slope = Math.min(1, (-nx + rcx - 0.085) / 0.25);
        const zEnv = Math.sin(Math.min(1, Math.max(0, (nz - 0.07) / 0.51)) * Math.PI);
        h += slope * slope * zEnv * 13.5;
      }
      const castleDist = Math.hypot(nx + 0.205, nz - 0.275);
      if(castleDist < 0.072){
        const ck = Math.cos((castleDist / 0.072) * Math.PI * 0.5);
        h = h * (1 - ck * ck * 0.85) + 11.4 * (ck * ck * 0.85);
      }

      // 4. Linker bewaldeter Hang (Heiligenberg / Odenwald, +X)
      if(nx > rcx + 0.095 && nz > -0.02 && nz < 0.60){
        const slopeL = Math.min(1, (nx - rcx - 0.095) / 0.26);
        const zEnvL = Math.sin(Math.min(1, Math.max(0, (nz + 0.02) / 0.62)) * Math.PI);
        h += slopeL * slopeL * zEnvL * 10.8;
      }

      // 5. Sanfte ferne Bergketten hinter dem Neckartal (rahmende Silhouette vor dem leuchtenden Horizont!)
      if(nz > 0.34 && nz < 0.68){
        const mEnv = Math.sin(((nz - 0.34) / 0.34) * Math.PI);
        h += mEnv * (4.8 + Math.sin(nx * 12.5 + 0.4) * 2.1 + Math.cos(nx * 22) * 0.9);
      }
    }
    return h;
  };
}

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

function normFromXZ(nx, nz){
  const ny = Math.sqrt(Math.max(0.05, 1 - nx * nx - nz * nz));
  return new V3(nx, ny, nz).normalize();
}

// ---------- 1. Vollwertige 3D Alte Brücke (hohe offene Sandsteinbögen, Pfeiler, Kopfsteinpflaster, Brückentor) ----------
function buildAlteBruecke3D(){
  const g = new THREE.Group();
  const sandMat = new THREE.MeshStandardMaterial({ map: getSandstoneTex(), color: '#e29670', roughness: 0.78, metalness: 0.05 });
  const sandDark = new THREE.MeshStandardMaterial({ map: getSandstoneTex(), color: '#b76a4a', roughness: 0.84, metalness: 0.05 });
  const cobbleMat = new THREE.MeshStandardMaterial({ map: getCobbleTex(), color: '#e4d4be', roughness: 0.88, metalness: 0.04 });
  const whitePlaster = new THREE.MeshStandardMaterial({ color: '#f3ebd8', roughness: 0.74, metalness: 0.04 });
  const slateMat = new THREE.MeshStandardMaterial({ color: '#2b3647', roughness: 0.52, metalness: 0.28 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#ffd066', roughness: 0.28, metalness: 0.82 });

  const spans = 5;
  const spanLen = 4.9;
  const totalLen = spans * spanLen; // 24.5m – spannt den ganzen Neckar!
  const bridgeW = 3.4;
  const deckY = 4.35;
  const archR = 2.02;
  const startX = -totalLen * 0.5;

  // Massive Sandstein-Pfeiler mit Strom-Eisbrechern
  for(let i = 0; i <= spans; i++){
    const px = startX + i * spanLen;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.16, deckY + 1.6, bridgeW + 0.36), sandMat);
    pier.position.set(px, (deckY - 1.6) * 0.5, 0);
    g.add(pier);

    for(const s of [-1, 1]){
      const cut = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.74, deckY + 0.8, 3), sandDark);
      cut.position.set(px, (deckY - 1.2) * 0.5, s * (bridgeW * 0.5 + 0.34));
      cut.rotation.y = s > 0 ? 0 : Math.PI;
      g.add(cut);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.82, 0.44), sandMat);
      post.position.set(px, deckY + 0.44, s * (bridgeW * 0.5 - 0.14));
      g.add(post);
    }
  }

  // 5 glatte, echte 3D-Rundbögen als präzise ausgeschnittene ExtrudeGeometry (keine Sägezähne, klarer Blick aufs Wasser!)
  const archBaseY = deckY - archR - 0.42;
  const wallShape = new THREE.Shape();
  wallShape.moveTo(startX, archBaseY);
  for(let i = 0; i < spans; i++){
    const cx = startX + (i + 0.5) * spanLen;
    wallShape.lineTo(cx - archR, archBaseY);
    wallShape.absarc(cx, archBaseY, archR, Math.PI, 0, true);
    wallShape.lineTo(startX + (i + 1) * spanLen, archBaseY);
  }
  wallShape.lineTo(startX + totalLen, deckY - 0.08);
  wallShape.lineTo(startX, deckY - 0.08);
  wallShape.closePath();
  const archWallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: bridgeW, bevelEnabled: false, curveSegments: 20 });
  archWallGeo.translate(0, 0, -bridgeW * 0.5);
  g.add(new THREE.Mesh(archWallGeo, sandMat));

  // Feiner dunklerer Sandstein-Bogenring (Archivolte) an beiden Brückenseiten
  for(let i = 0; i < spans; i++){
    const cx = startX + (i + 0.5) * spanLen;
    const ringGeo = new THREE.TorusGeometry(archR + 0.08, 0.14, 8, 22, Math.PI);
    for(const s of [-1, 1]){
      const ring = new THREE.Mesh(ringGeo, sandDark);
      ring.position.set(cx, archBaseY, s * (bridgeW * 0.5 - 0.02));
      g.add(ring);
    }
  }

  // Kopfsteinpflaster-Fahrbahn & Sandstein-Brüstungen
  const road = new THREE.Mesh(new THREE.BoxGeometry(totalLen + 1.8, 0.34, bridgeW), cobbleMat);
  road.position.set(0, deckY, 0);
  g.add(road);

  for(const s of [-1, 1]){
    const para = new THREE.Mesh(new THREE.BoxGeometry(totalLen + 1.8, 0.64, 0.28), sandMat);
    para.position.set(0, deckY + 0.36, s * (bridgeW * 0.5 - 0.14));
    g.add(para);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(totalLen + 1.9, 0.12, 0.36), sandDark);
    coping.position.set(0, deckY + 0.72, s * (bridgeW * 0.5 - 0.14));
    g.add(coping);
  }

  // Ikonisches Brückentor am Altstadt-Ende (x = startX - 0.2)
  const gate = new THREE.Group();
  const gateX = startX - 0.2;
  const gateTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.45, bridgeW + 0.35), sandMat);
  gateTop.position.set(0, 2.85, 0); gate.add(gateTop);
  const gateRoof = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.42, bridgeW + 0.55), slateMat);
  gateRoof.position.set(0, 3.7, 0); gate.add(gateRoof);

  for(const s of [-1, 1]){
    const tz = s * (bridgeW * 0.5 + 0.48);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.96, 2.0, 14), sandMat);
    plinth.position.set(0, 0.55, tz); gate.add(plinth);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.70, 0.78, 3.9, 14), whitePlaster);
    tower.position.set(0, 3.3, tz); gate.add(tower);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.74, 0.32, 14), sandDark);
    collar.position.set(0, 5.3, tz); gate.add(collar);
    const onion = new THREE.Mesh(new THREE.SphereGeometry(0.74, 14, 10), slateMat);
    onion.scale.set(1, 0.82, 1); onion.position.set(0, 5.85, tz); gate.add(onion);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.48, 2.0, 12), slateMat);
    spire.position.set(0, 7.0, tz); gate.add(spire);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), goldMat);
    finial.position.set(0, 8.05, tz); gate.add(finial);
  }
  gate.position.set(gateX, deckY, 0);
  g.add(gate);

  return g;
}

// ---------- 2. Heidelberger Schloss (warmes Golden-Hour-Sandstein-Schloss auf dem Königstuhl) ----------
function buildSchloss3D(){
  const g = new THREE.Group();
  const sand = new THREE.MeshStandardMaterial({ map: getSandstoneTex(), color: '#e59a72', roughness: 0.74, metalness: 0.06 });
  const sandDark = new THREE.MeshStandardMaterial({ map: getSandstoneTex(), color: '#bf724e', roughness: 0.82, metalness: 0.05 });
  const slate = new THREE.MeshStandardMaterial({ color: '#2e3847', roughness: 0.54, metalness: 0.24 });
  const roofTerr = new THREE.MeshStandardMaterial({ map: getRoofTex(), color: '#b84c2d', roughness: 0.74 });
  const winGlow = new THREE.MeshStandardMaterial({ color: '#ffdb8c', emissive: '#ffba52', emissiveIntensity: 0.62, roughness: 0.28 });

  // Tief im Königstuhl verankerte Altan-Terrasse mit Strebepfeilern
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(19.4, 8.8, 12.0), sandDark);
  terrace.position.set(0, -0.7, 0); g.add(terrace);
  for(let bx = -7.5; bx <= 7.5; bx += 2.5){
    const butt = new THREE.Mesh(new THREE.BoxGeometry(0.88, 8.2, 1.55), sand);
    butt.position.set(bx, -0.4, -6.0); g.add(butt);
  }

  // Hauptpalast (Friedrichsbau + Ottheinrichsbau)
  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(13.8, 5.6, 4.6), sand);
  mainWing.position.set(0, 6.2, -1.6); g.add(mainWing);

  for(const gx of [-4.2, -1.4, 1.4, 4.2]){
    const gable = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.4, 4), sand);
    gable.rotation.y = Math.PI * 0.25;
    gable.scale.set(1.1, 1, 0.35);
    gable.position.set(gx, 10.0, -3.5); g.add(gable);
  }

  const mainRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 3.4, 14.0, 3), roofTerr);
  mainRoof.rotation.z = Math.PI * 0.5;
  mainRoof.scale.set(0.75, 1, 0.85);
  mainRoof.position.set(0, 9.8, -1.6); g.add(mainRoof);

  const westWing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.8, 7.2), sand);
  westWing.position.set(-6.0, 5.8, 2.0); g.add(westWing);
  const eastWing = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.1, 6.8), sand);
  eastWing.position.set(6.0, 5.95, 1.8); g.add(eastWing);

  for(let r = 0; r < 2; r++){
    for(let c = -5; c <= 5; c += 2){
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.05, 0.14), winGlow);
      w.position.set(c * 1.12, 5.2 + r * 2.05, -3.92); g.add(w);
    }
  }

  const towers = [
    [-7.8, 6.4, -3.2, 1.85, 8.8, true],
    [7.6, 6.8, -3.0, 1.55, 10.2, true],
    [-7.4, 5.5, 4.4, 1.65, 7.4, false],
    [7.2, 6.0, 4.2, 1.45, 8.6, true]
  ];
  for(const [tx, ty, tz, rad, th, hasSpire] of towers){
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.92, rad, th, 14), sand);
    cyl.position.set(tx, ty, tz); g.add(cyl);
    if(hasSpire){
      const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 1.06, 3.2, 14), slate);
      cap.position.set(tx, ty + th * 0.5 + 1.5, tz); g.add(cap);
    }
  }

  g.scale.setScalar(0.84);
  return g;
}

// ---------- 3. Altstadt-Kirche (Heiliggeistkirche / Jesuitenkirche) ----------
function buildChurch3D(scale = 1){
  const g = new THREE.Group();
  const sand = new THREE.MeshStandardMaterial({ map: getSandstoneTex(), color: '#db8c66', roughness: 0.78 });
  const wall = new THREE.MeshStandardMaterial({ color: '#e6c8a6', roughness: 0.8 });
  const slate = new THREE.MeshStandardMaterial({ color: '#2b3647', roughness: 0.54, metalness: 0.25 });

  const nave = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 6.4), wall);
  nave.position.set(0, 1.8, 0); g.add(nave);

  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 2.55, 6.6, 3), slate);
  roof.rotation.x = Math.PI * 0.5;
  roof.scale.set(0.88, 1, 0.78);
  roof.position.set(0, 4.6, 0); g.add(roof);

  const tBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 7.2, 2.1), sand);
  tBase.position.set(0, 3.6, -2.5); g.add(tBase);

  const tOct = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 1.02, 2.4, 8), sand);
  tOct.position.set(0, 8.3, -2.5); g.add(tOct);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.92, 10, 8), slate);
  dome.scale.set(1, 0.75, 1); dome.position.set(0, 9.75, -2.5); g.add(dome);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.42, 3.4, 8), slate);
  spire.position.set(0, 11.75, -2.5); g.add(spire);

  g.scale.setScalar(scale);
  return g;
}

function makeGableRoofGeo(){
  const shape = new THREE.Shape();
  shape.moveTo(-0.54, 0); shape.lineTo(0.54, 0); shape.lineTo(0, 0.62); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.04, bevelEnabled: false });
  geo.translate(0, 0, -0.52);
  return geo;
}

// ---------- Haupt-Builder: Komplettes Heidelberg-Open-World-Tal (Iteration 2) ----------
export function buildHeidelbergWorld(scene, R, topoH, LOW){
  const Rnd = rng(20261220);
  const root = new THREE.Group();
  root.name = 'HeidelbergOpenWorld';

  // 1. Tiefer Sternenhimmel + nahtloser leuchtender Horizont + sanfter goldener Tal-Dunst
  scene.background = new THREE.Color('#040b1a');
  scene.fog = new THREE.FogExp2('#6e89a8', 0.00125);

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(R * 4.8 + 180, 36, 26),
    new THREE.MeshBasicMaterial({ map: getSpaceSkyTex(), side: THREE.BackSide, depthWrite: false, fog: false })
  );
  skyDome.rotation.y = Math.PI * 0.25;
  scene.add(skyDome);

  // Gestochen scharfe Sterne im oberen Nachthimmel (echte Points-Sprites, nicht unscharf skaliert!)
  const nStars = LOW ? 550 : 1200;
  const sPos = new Float32Array(nStars * 3), sCol = new Float32Array(nStars * 3);
  const sPal = [[1,1,1],[0.82,0.92,1],[1,0.9,0.72],[0.74,0.88,1]];
  for(let i = 0; i < nStars; i++){
    const u = 0.22 + Rnd() * 0.78; // oberer Nachthimmel über dem Horizont
    const a = Rnd() * Math.PI * 2;
    const sr = Math.sqrt(1 - u * u);
    const d = R * 4.4 + 140;
    sPos.set([Math.cos(a) * sr * d, u * d, Math.sin(a) * sr * d], i * 3);
    const sp = sPal[i % sPal.length];
    const br = 0.55 + Rnd() * 0.45;
    sCol.set([sp[0] * br, sp[1] * br, sp[2] * br], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    map: getCrispStarTex(),
    vertexColors: true,
    size: LOW ? 3.8 : 4.4,
    sizeAttenuation: false,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  })));

  // Sanfter gekrümmter Erdatmosphären-Horizontsaum (komplett ohne harte Kante!)
  const atmoLimb = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.062, 56, 36),
    new THREE.MeshBasicMaterial({
      map: getCurvedHorizonTex(),
      transparent: true,
      opacity: 0.94,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  scene.add(atmoLimb);

  // Warme Golden-Hour-Sonne tief links (+X, +Y, +Z)
  const sunGroup = new THREE.Group();
  const sunCore = new THREE.Mesh(new THREE.SphereGeometry(12, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff6d6', fog: false }));
  const sunHalo = new THREE.Mesh(new THREE.SphereGeometry(36, 20, 14), new THREE.MeshBasicMaterial({ color: '#ffc266', transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  sunGroup.add(sunCore, sunHalo);
  sunGroup.position.set(R * 2.1, R * 0.85, R * 1.45);
  scene.add(sunGroup);

  // 2. Satte Golden-Hour-Beleuchtung (warmes goldenes Sonnenlicht von links + freundliches Tal-Umgebungslicht!)
  const hemi = new THREE.HemisphereLight('#ffebd0', '#3d5836', 1.45);
  scene.add(hemi);

  const goldenSun = new THREE.DirectionalLight('#ffc97a', 2.85);
  goldenSun.position.set(R * 2.0, R * 1.15, R * 1.35);
  scene.add(goldenSun);

  const warmFill = new THREE.DirectionalLight('#ffe4b8', 0.92);
  warmFill.position.set(R * 0.4, R * 1.6, -R * 1.2);
  scene.add(warmFill);

  const twilightRim = new THREE.DirectionalLight('#8bc4ff', 0.75);
  twilightRim.position.set(-R * 1.8, R * 1.1, -R * 1.4);
  scene.add(twilightRim);

  // 3. Reflektierender blau-goldener Neckar
  const waterTex = getWaterTex();
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    color: '#468eb8',
    roughness: 0.09,
    metalness: 0.48,
    emissive: '#1e5273',
    emissiveIntensity: 0.30
  });
  const segsZ = 48;
  const wPos = [], wUv = [], wIdx = [];
  for(let i = 0; i <= segsZ; i++){
    const t = i / segsZ;
    const nz = -0.02 + t * 0.62;
    const rcx = riverCenterX(nz);
    const halfW = 0.056 + Math.sin(t * Math.PI) * 0.010;
    for(let side = 0; side < 2; side++){
      const nx = rcx + (side === 0 ? -halfW : halfW);
      const n = normFromXZ(nx, nz);
      const rr = R - 2.15;
      wPos.push(n.x * rr, n.y * rr, n.z * rr);
      wUv.push(side, t * 9);
    }
    if(i < segsZ){
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      wIdx.push(a, c, b, b, c, d);
    }
  }
  const waterGeo = new THREE.BufferGeometry();
  waterGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
  waterGeo.setAttribute('uv', new THREE.Float32BufferAttribute(wUv, 2));
  waterGeo.setIndex(wIdx);
  waterGeo.computeVertexNormals();
  root.add(new THREE.Mesh(waterGeo, waterMat));

  // Stein-Uferpromenaden links & rechts entlang der Altstadt
  const bankMat = new THREE.MeshStandardMaterial({ map: getSandstoneTex(), color: '#c9a07e', roughness: 0.85 });
  for(let i = 0; i < 24; i++){
    const nz = 0.06 + i * 0.017;
    const rcx = riverCenterX(nz);
    for(const s of [-1, 1]){
      const nx = rcx + s * 0.058;
      const n = normFromXZ(nx, nz);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.4, 2.7), bankMat);
      orientOnSphere(wall, n, R, -1.65, 0.42);
      root.add(wall);
    }
  }

  // 4. Bodenschmiegender Kopfsteinpflaster-Aussichtspfad (Philosophenweg, direkt unter dem Helden!)
  const pathMat = new THREE.MeshStandardMaterial({ map: getCobbleTex(), color: '#e2cea8', roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1 });
  const pPos = [], pUv = [], pIdx = [];
  const pSegs = 22;
  for(let i = 0; i <= pSegs; i++){
    const t = i / pSegs;
    const pz = -0.05 + t * 0.125;
    const px = 0.014 - t * 0.032 + Math.sin(t * 2.6) * 0.006;
    const halfPW = 0.019 + (1 - t) * 0.005;
    for(let side = 0; side < 2; side++){
      const nx = px + (side === 0 ? -halfPW : halfPW);
      const n = normFromXZ(nx, pz);
      const h = topoH(n.x, n.y, n.z) + 0.08;
      pPos.push(n.x * (R + h), n.y * (R + h), n.z * (R + h));
      pUv.push(side, t * 5);
    }
    if(i < pSegs){
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      pIdx.push(a, c, b, b, c, d);
    }
  }
  const pathGeo = new THREE.BufferGeometry();
  pathGeo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
  pathGeo.setAttribute('uv', new THREE.Float32BufferAttribute(pUv, 2));
  pathGeo.setIndex(pIdx);
  pathGeo.computeVertexNormals();
  root.add(new THREE.Mesh(pathGeo, pathMat));

  // Natursteine am Rand des Aussichtspfads
  const rockMat = new THREE.MeshStandardMaterial({ color: '#8a7e6d', roughness: 0.92, flatShading: true });
  for(let i = 0; i < 10; i++){
    const side = i % 2 === 0 ? 1 : -1;
    const rx = side * (0.024 + Rnd() * 0.024);
    const rz = -0.012 + Rnd() * 0.045;
    const n = normFromXZ(rx, rz);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + Rnd() * 0.32, 0), rockMat);
    rock.scale.set(1.25, 0.58, 1.0);
    orientOnSphere(rock, n, R, topoH(n.x, n.y, n.z) + 0.04, Rnd() * 6);
    root.add(rock);
  }

  // 5. Vollwertige 3D Alte Brücke über den Neckar (zentral & frei sichtbar!)
  const bridge = buildAlteBruecke3D();
  const bZ = 0.165;
  const bX = riverCenterX(bZ);
  const bN = normFromXZ(bX, bZ);
  orientOnSphere(bridge, bN, R, -2.55, 0.18);
  root.add(bridge);

  // Zweite ferne Neckarbrücke weiter flussaufwärts
  const farBridge = new THREE.Group();
  const fbSand = new THREE.MeshStandardMaterial({ color: '#c4aa96', roughness: 0.84 });
  const fbDeck = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.45, 1.7), fbSand);
  fbDeck.position.y = 2.0; farBridge.add(fbDeck);
  for(let k = -6; k <= 6; k += 2.4){
    const fp = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.2, 1.8), fbSand);
    fp.position.set(k, 0.9, 0); farBridge.add(fp);
  }
  const fbZ = 0.355;
  const fbN = normFromXZ(riverCenterX(fbZ), fbZ);
  orientOnSphere(farBridge, fbN, R, -2.4, -0.18);
  root.add(farBridge);

  // 6. Grandioses 3D Heidelberger Schloss auf dem rechten Königstuhl-Hang!
  const schloss = buildSchloss3D();
  const sN = normFromXZ(-0.205, 0.275);
  orientOnSphere(schloss, sN, R, topoH(sN.x, sN.y, sN.z) - 1.1, 0.48);
  root.add(schloss);

  // 7. Altstadt-Kirchen (Heiliggeistkirche rechts, Jesuitenkirche links)
  const kircheR = buildChurch3D(1.0);
  const krN = normFromXZ(-0.122, 0.175);
  orientOnSphere(kircheR, krN, R, topoH(krN.x, krN.y, krN.z) - 0.3, 0.35);
  root.add(kircheR);

  const kircheL = buildChurch3D(0.95);
  const klN = normFromXZ(0.118, 0.252);
  orientOnSphere(kircheL, klN, R, topoH(klN.x, klN.y, klN.z) - 0.3, -0.45);
  root.add(kircheL);

  // 8. Dichte 3D-Altstadt auf beiden Neckarufern
  const gableGeo = makeGableRoofGeo();
  const roofMat = new THREE.MeshStandardMaterial({ map: getRoofTex(), color: '#d4623c', roughness: 0.76 });
  const roofMatAlt = new THREE.MeshStandardMaterial({ map: getRoofTex(), color: '#ae472b', roughness: 0.80 });
  const facMats = [0, 1, 2, 3, 4].map(v => new THREE.MeshStandardMaterial({ map: getFacadeTex(v), roughness: 0.80 }));

  const houseCount = LOW ? 52 : 90;
  for(let i = 0; i < houseCount; i++){
    const side = i % 3 === 0 ? 1 : -1;
    const nz = 0.095 + Rnd() * 0.295;
    const rcx = riverCenterX(nz);
    const bankDist = 0.066 + Rnd() * (side < 0 ? 0.088 : 0.072);
    const nx = rcx + side * bankDist;
    if(Math.hypot(nx - bX, nz - bZ) < 0.042) continue;
    if(Math.hypot(nx + 0.122, nz - 0.175) < 0.026) continue;
    if(Math.hypot(nx - 0.118, nz - 0.252) < 0.024) continue;

    const n = normFromXZ(nx, nz);
    const h = topoH(n.x, n.y, n.z);
    if(h < -1.8 || h > 6.2) continue;

    const w = 1.6 + Rnd() * 1.45;
    const hh = 1.6 + Rnd() * 1.5;
    const d = 1.5 + Rnd() * 1.2;
    const house = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), facMats[i % facMats.length]);
    box.position.y = hh * 0.5; house.add(box);
    const roof = new THREE.Mesh(gableGeo, i % 2 === 0 ? roofMat : roofMatAlt);
    roof.scale.set(w, hh * 0.65, d); roof.position.y = hh; house.add(roof);

    orientOnSphere(house, n, R, h - 0.35, (Rnd() - 0.5) * 0.55 + (side < 0 ? 0.22 : -0.22));
    root.add(house);
  }

  // 9. Bewaldeter Königstuhl & Heiligenberg (dichte, sonnenbeschienene Laubbaum-Kronen als InstancedMesh!)
  const nTrees = LOW ? 210 : 380;
  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.35, 6);
  const crownGeo = new THREE.IcosahedronGeometry(1.05, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c3c24', roughness: 0.92 });
  const crownMats = [
    new THREE.MeshStandardMaterial({ color: '#42732d', roughness: 0.88, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#6e9438', roughness: 0.84, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#2d5724', roughness: 0.90, flatShading: true })
  ];
  const trunkIM = new THREE.InstancedMesh(trunkGeo, trunkMat, nTrees);
  const crownIMs = crownMats.map(m => new THREE.InstancedMesh(crownGeo, m, nTrees * 3));
  const crownIdx = [0, 0, 0];
  const m4 = new THREE.Matrix4(), q = new Q4(), sc = new V3(), pos = new V3();

  let placed = 0;
  for(let tries = 0; tries < nTrees * 3 && placed < nTrees; tries++){
    let nx, nz, ny;
    if(placed < nTrees * 0.82){
      nz = 0.01 + Rnd() * 0.56;
      const rcx = riverCenterX(nz);
      const side = Rnd() < 0.64 ? -1 : 1;
      nx = rcx + side * (0.105 + Rnd() * 0.36);
      const n = normFromXZ(nx, nz);
      nx = n.x; ny = n.y; nz = n.z;
    } else {
      const u = Rnd() * 2 - 1, a = Rnd() * Math.PI * 2, sr = Math.sqrt(1 - u * u);
      nx = Math.cos(a) * sr; ny = u; nz = Math.sin(a) * sr;
    }
    if(ny > 0.88 && Math.hypot(nx, nz) < 0.072) continue; // Freie Sicht vom Aussichtspunkt!
    if(ny > 0.55 && Math.abs(nx - riverCenterX(nz)) < 0.068) continue;
    if(ny > 0.55 && Math.hypot(nx + 0.205, nz - 0.275) < 0.064) continue;

    const h = topoH(nx, ny, nz);
    if(h < -1.2) continue;

    const n = new V3(nx, ny, nz).normalize();
    const s = 0.9 + Rnd() * 1.25;
    q.setFromUnitVectors(new V3(0, 1, 0), n);

    pos.copy(n).multiplyScalar(R + h + 0.52 * s);
    sc.set(s, s, s);
    m4.compose(pos, q, sc);
    trunkIM.setMatrixAt(placed, m4);

    // 3-stufige organische Laub-Cluster pro Baum für dichten, strukturierten Odenwald-Look
    const tAxis = new V3(1, 0, 0).cross(n);
    if(tAxis.lengthSq() < 0.01) tAxis.set(0, 0, 1).cross(n);
    tAxis.normalize();
    const bAxis = new V3().crossVectors(n, tAxis).normalize();
    const clusters = [
      [0, 0, 1.45, 1.05, 0.78, placed % 3],
      [0.48, 0.32, 1.95, 0.76, 0.68, (placed + 1) % 3],
      [-0.42, -0.28, 1.85, 0.72, 0.64, (placed + 2) % 3]
    ];
    for(const [ox, oz, oy, sx, sy, ci] of clusters){
      pos.copy(n).multiplyScalar(R + h + oy * s)
        .addScaledVector(tAxis, ox * s)
        .addScaledVector(bAxis, oz * s);
      sc.set(s * (sx + Rnd() * 0.22), s * (sy + Rnd() * 0.18), s * (sx + Rnd() * 0.22));
      m4.compose(pos, q, sc);
      if(crownIdx[ci] < nTrees * 3) crownIMs[ci].setMatrixAt(crownIdx[ci]++, m4);
    }
    placed++;
  }
  trunkIM.count = placed;
  trunkIM.instanceMatrix.needsUpdate = true;
  root.add(trunkIM);
  crownIMs.forEach((im, i) => { im.count = crownIdx[i]; im.instanceMatrix.needsUpdate = true; root.add(im); });

  // 10. Schlanke dunkle Zypressen als natürlicher Bildrahmen ganz links & rechts (blockieren NICHT die Brücke!)
  const cypMat = new THREE.MeshStandardMaterial({ color: '#2d5727', roughness: 0.85 });
  const cypCoords = [
    [0.072, 0.036, 1.35], [0.088, 0.058, 1.18],
    [-0.068, 0.068, 1.32], [-0.086, 0.062, 1.45], [-0.105, 0.044, 1.55]
  ];
  for(const [cx, cz, cs] of cypCoords){
    const n = normFromXZ(cx, cz);
    const cyp = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.1, 6), trunkMat);
    tr.position.y = 0.55; cyp.add(tr);
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.72, 3.8, 8), cypMat);
    f1.position.y = 2.6; cyp.add(f1);
    const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.52, 2.8, 8), cypMat);
    f2.position.y = 4.2; cyp.add(f2);
    cyp.scale.setScalar(cs);
    orientOnSphere(cyp, n, R, topoH(n.x, n.y, n.z) - 0.15, Rnd() * 6);
    root.add(cyp);
  }

  scene.add(root);

  return {
    root,
    update(t, dt){
      waterTex.offset.y = (t * 0.035) % 1;
      void dt;
    }
  };
}
