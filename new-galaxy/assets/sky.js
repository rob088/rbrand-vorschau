import * as THREE from "./vendor/three.module.min.js";

function hash(n){
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

export function makeStarField(count, radius, pixelRatio){
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const phase = new Float32Array(count);
  for(let i = 0; i < count; i++){
    const u = hash(i + 1);
    const v = hash(i + 19);
    const w = hash(i + 47);
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = radius * (0.72 + w * 0.28);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.cos(phi);
    pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const temp = hash(i + 91);
    if(temp < 0.18){ col[i * 3] = 0.62; col[i * 3 + 1] = 0.76; col[i * 3 + 2] = 1; }
    else if(temp < 0.48){ col[i * 3] = 0.86; col[i * 3 + 1] = 0.92; col[i * 3 + 2] = 1; }
    else if(temp < 0.78){ col[i * 3] = 1; col[i * 3 + 1] = 0.96; col[i * 3 + 2] = 0.86; }
    else { col[i * 3] = 1; col[i * 3 + 1] = 0.82; col[i * 3 + 2] = 0.55; }
    const bright = hash(i + 7);
    size[i] = bright > 0.985 ? 3.4 : bright > 0.94 ? 2.1 : bright > 0.7 ? 1.25 : 0.7;
    phase[i] = hash(i + 3) * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uTwinkle: { value: 1 }
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 color;
      varying vec3 vColor;
      varying float vPhase;
      uniform float uPixelRatio;
      void main(){
        vColor = color;
        vPhase = aPhase;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (180.0 / max(40.0, -mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vPhase;
      uniform float uTime;
      uniform float uTwinkle;
      void main(){
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p);
        if(d > 0.5) discard;
        float core = smoothstep(0.5, 0.0, d);
        float glow = exp(-d * 7.0);
        float spike = exp(-abs(p.x) * 28.0) * exp(-abs(p.y) * 6.0)
                    + exp(-abs(p.y) * 28.0) * exp(-abs(p.x) * 6.0);
        float tw = 1.0 - uTwinkle * 0.28 * (0.5 + 0.5 * sin(uTime * 1.7 + vPhase));
        float a = (core * 0.85 + glow * 0.55 + spike * 0.35) * tw;
        gl_FragColor = vec4(vColor, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return points;
}

export function makeMilkyWay(){
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPos;
      void main(){
        vUv = uv;
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vPos;
      uniform float uTime;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p); vec2 f = fract(p);
        float a = hash(i); float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0)); float d = hash(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
      }
      void main(){
        vec3 n = normalize(vPos);
        float band = exp(-pow(n.y * 3.4, 2.0));
        float dust = noise(vUv * 8.0) * 0.55 + noise(vUv * 22.0) * 0.45;
        float lane = smoothstep(0.35, 0.72, noise(vUv * 5.0 + 2.0));
        float glow = band * (0.18 + dust * 0.42) * (1.0 - lane * 0.72);
        vec3 warm = vec3(1.0, 0.86, 0.62);
        vec3 cool = vec3(0.55, 0.7, 1.0);
        vec3 col = mix(cool, warm, noise(vUv * 3.0));
        gl_FragColor = vec4(col, glow * 0.85);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), mat);
  mesh.rotation.z = 0.55;
  mesh.rotation.x = 0.35;
  return mesh;
}

function paintGalaxy(kind){
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const g = c.getContext("2d");
  g.clearRect(0, 0, 256, 256);
  const cx = 128, cy = 128;
  if(kind === "spiral"){
    const grd = g.createRadialGradient(cx, cy, 4, cx, cy, 110);
    grd.addColorStop(0, "rgba(255,236,190,0.95)");
    grd.addColorStop(0.18, "rgba(255,210,140,0.45)");
    grd.addColorStop(1, "rgba(80,120,180,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(190,220,255,0.55)";
    g.lineWidth = 7;
    for(let arm = 0; arm < 2; arm++){
      g.beginPath();
      for(let t = 0; t < 80; t++){
        const a = arm * Math.PI + t * 0.16;
        const r = 8 + t * 1.15;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * 0.62;
        if(t === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
  } else if(kind === "elliptical"){
    const grd = g.createRadialGradient(cx, cy, 2, cx, cy, 100);
    grd.addColorStop(0, "rgba(255,228,180,0.9)");
    grd.addColorStop(0.4, "rgba(220,190,140,0.28)");
    grd.addColorStop(1, "rgba(120,100,80,0)");
    g.fillStyle = grd;
    g.beginPath();
    g.ellipse(cx, cy, 108, 62, 0.4, 0, Math.PI * 2);
    g.fill();
  } else {
    const colors = ["rgba(126,240,224,0.35)", "rgba(228,201,138,0.28)", "rgba(160,120,220,0.22)"];
    for(let i = 0; i < 18; i++){
      const x = 40 + hash(i + 2) * 176;
      const y = 50 + hash(i + 8) * 156;
      const r = 18 + hash(i + 4) * 36;
      const grd = g.createRadialGradient(x, y, 2, x, y, r);
      grd.addColorStop(0, colors[i % 3]);
      grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, 256, 256);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeDeepSky(lite){
  const group = new THREE.Group();
  const kinds = lite
    ? [["spiral", -180, 40, -260, 70], ["nebula", 160, -20, -300, 90]]
    : [
      ["spiral", -210, 50, -280, 86],
      ["elliptical", 190, 30, -320, 64],
      ["nebula", -40, -70, -340, 120],
      ["spiral", 80, 90, -360, 54],
      ["elliptical", -140, -40, -300, 48],
      ["nebula", 220, -60, -250, 100]
    ];
  kinds.forEach((item, i) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: paintGalaxy(item[0]),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: item[0] === "nebula" ? 0.7 : 0.9
    }));
    sprite.position.set(item[1], item[2], item[3]);
    sprite.scale.set(item[4], item[4] * (item[0] === "elliptical" ? 0.7 : 1), 1);
    sprite.userData.parallax = 0.15 + i * 0.04;
    group.add(sprite);
  });
  return group;
}
