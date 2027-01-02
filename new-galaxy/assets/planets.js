import * as THREE from "./vendor/three.module.min.js";

const loader = new THREE.TextureLoader();
const cache = new Map();

function sizeTag(lite){
  return lite || innerWidth < 700 ? "1k" : "2k";
}

export function loadMap(name, lite){
  const tag = sizeTag(lite);
  const key = name + "-" + tag;
  if(cache.has(key)) return cache.get(key);
  const url = "assets/textures/" + name + "-" + tag + ".webp";
  const pending = new Promise((resolve, reject) => {
    loader.load(url, tex => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = lite ? 1 : 4;
      resolve(tex);
    }, undefined, reject);
  });
  cache.set(key, pending);
  return pending;
}

function sphere(radius, lite){
  return new THREE.SphereGeometry(radius, lite ? 32 : 64, lite ? 20 : 40);
}

export function makeAtmosphere(radius, color, lite, power = 2.4, strength = 0.9){
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uPower: { value: power },
      uStrength: { value: strength }
    },
    vertexShader: "varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vP = mv.xyz; gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 uColor; uniform float uPower; uniform float uStrength; varying vec3 vN; varying vec3 vP; void main(){ float rim = pow(1.0 - abs(dot(normalize(vN), normalize(-vP))), uPower); gl_FragColor = vec4(uColor, rim * uStrength); }"
  });
  return new THREE.Mesh(sphere(radius, lite), mat);
}

export async function makeEarth(lite){
  const group = new THREE.Group();
  const [day, night, clouds, normal] = await Promise.all([
    loadMap("earth-day", lite),
    loadMap("earth-night", lite),
    loadMap("earth-clouds", lite),
    loadMap("earth-normal", lite)
  ]);
  normal.colorSpace = THREE.NoColorSpace;
  clouds.colorSpace = THREE.NoColorSpace;
  const globe = new THREE.Mesh(sphere(18, lite), new THREE.ShaderMaterial({
    uniforms: {
      dayMap: { value: day },
      nightMap: { value: night },
      normalMap: { value: normal },
      sunDirection: { value: new THREE.Vector3(-0.86, 0.28, 0.42).normalize() }
    },
    vertexShader: "varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `
      uniform sampler2D dayMap;
      uniform sampler2D nightMap;
      uniform sampler2D normalMap;
      uniform vec3 sunDirection;
      varying vec2 vUv;
      varying vec3 vN;
      void main(){
        vec3 nTex = texture2D(normalMap, vUv).xyz * 2.0 - 1.0;
        vec3 n = normalize(vN + vec3(nTex.x, nTex.y, 0.0) * 0.45);
        float light = dot(n, normalize(sunDirection));
        float dayMix = smoothstep(-0.12, 0.32, light);
        vec3 day = texture2D(dayMap, vUv).rgb;
        vec3 night = texture2D(nightMap, vUv).rgb;
        float shade = 0.16 + 0.84 * max(light, 0.0);
        vec3 color = mix(night * 1.85, day * shade, dayMix);
        gl_FragColor = vec4(color, 1.0);
      }
    `
  }));
  const cloudMesh = new THREE.Mesh(sphere(18.22, lite), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      clouds: { value: clouds },
      sunDirection: { value: new THREE.Vector3(-0.86, 0.28, 0.42).normalize() }
    },
    vertexShader: "varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `
      uniform sampler2D clouds;
      uniform vec3 sunDirection;
      varying vec2 vUv;
      varying vec3 vN;
      void main(){
        float cover = texture2D(clouds, vUv).r;
        float alpha = smoothstep(0.16, 0.68, cover);
        float light = 0.28 + 0.72 * max(dot(normalize(vN), normalize(sunDirection)), 0.0);
        gl_FragColor = vec4(vec3(0.97, 0.98, 1.0) * light, alpha * 0.94);
      }
    `
  }));
  cloudMesh.name = "clouds";
  group.add(globe, cloudMesh, makeAtmosphere(18.48, 0x8fd4ff, lite, 3.4, 0.72));
  group.userData.globe = globe;
  group.userData.spin = cloudMesh;
  return group;
}

export async function makeTexturedPlanet(kind, radius, lite){
  const map = await loadMap(kind, lite);
  const group = new THREE.Group();
  let mesh;
  if(kind === "venus"){
    mesh = new THREE.Mesh(sphere(radius, lite), new THREE.ShaderMaterial({
      uniforms: {
        map: { value: map },
        sunDirection: { value: new THREE.Vector3(-0.86, 0.28, 0.42).normalize() }
      },
      vertexShader: "varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `
        uniform sampler2D map;
        uniform vec3 sunDirection;
        varying vec2 vUv;
        varying vec3 vN;
        void main(){
          vec3 tex = texture2D(map, vUv).rgb;
          tex = (tex - 0.5) * 1.85 + 0.56;
          tex = mix(tex, vec3(0.98, 0.9, 0.68), 0.08);
          float light = dot(normalize(vN), normalize(sunDirection));
          float shade = 0.42 + 0.58 * max(light, 0.0);
          float limb = pow(1.0 - max(dot(normalize(vN), vec3(0.0, 0.0, 1.0)), 0.0), 1.7);
          vec3 color = tex * shade + vec3(1.0, 0.96, 0.84) * limb * 0.28;
          gl_FragColor = vec4(color, 1.0);
        }
      `
    }));
  } else {
    const material = new THREE.MeshStandardMaterial({
      map,
      roughness: kind === "sun" ? 1 : 0.9,
      metalness: 0,
      emissive: kind === "sun" ? 0xffc978 : 0x000000,
      emissiveMap: kind === "sun" ? map : null,
      emissiveIntensity: kind === "sun" ? 1.25 : 0
    });
    if(kind === "moon" || kind === "mars"){
      const bump = await loadMap(kind + "-bump", lite);
      bump.colorSpace = THREE.NoColorSpace;
      material.bumpMap = bump;
      material.bumpScale = kind === "moon" ? 0.12 : 0.08;
    }
    mesh = new THREE.Mesh(sphere(radius, lite), material);
  }
  group.add(mesh);
  if(kind === "mars") group.add(makeAtmosphere(radius * 1.04, 0xe7b08a, lite, 2.8, 0.55));
  if(kind === "venus") group.add(makeAtmosphere(radius * 1.07, 0xf6e2b0, lite, 1.8, 1.05));
  if(kind === "sun") group.add(makeAtmosphere(radius * 1.18, 0xffc978, lite, 1.5, 0.7));
  group.userData.globe = mesh;
  return group;
}

export async function makeSun(radius, lite){
  const map = await loadMap("sun", lite);
  map.offset.set(0, 0.16);
  map.repeat.set(1, 0.68);
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(sphere(radius, lite), new THREE.MeshBasicMaterial({
    map,
    color: 0xfff4d2
  }));
  const corona = new THREE.Mesh(sphere(radius * 1.42, lite), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: { uColor: { value: new THREE.Color(0xffc978) } },
    vertexShader: "varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vP = mv.xyz; gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 uColor; varying vec3 vN; varying vec3 vP; void main(){ float rim = pow(1.0 - abs(dot(normalize(vN), normalize(-vP))), 1.7); gl_FragColor = vec4(uColor, rim * 0.62); }"
  }));
  group.add(mesh, corona);
  group.userData.globe = mesh;
  return group;
}

export async function makeIrregularMoon(lite, stretch){
  const map = await loadMap("moon", lite);
  const bump = await loadMap("moon-bump", lite);
  bump.colorSpace = THREE.NoColorSpace;
  const geo = sphere(1, lite);
  const pos = geo.attributes.position;
  for(let i = 0; i < pos.count; i++){
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = 1
      + 0.11 * Math.sin(x * 3.4 + stretch * 2.0)
      + 0.08 * Math.cos(y * 4.2 + stretch)
      + 0.06 * Math.sin(z * 5.1)
      + 0.04 * Math.sin((x + z) * 8.0);
    pos.setXYZ(i, x * n * (1.28 + stretch * 0.12), y * n * 0.86, z * n * 1.02);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map,
    roughness: 0.96,
    bumpMap: bump,
    bumpScale: 0.06
  }));
}

export async function groundTexture(kind, lite){
  const map = await loadMap(kind, lite);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  return map;
}
