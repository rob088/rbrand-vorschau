import * as THREE from './three.module.min.js';
import { COMPANIES } from './data.js';

const MAX_DPR = 1.5;

const NOISE = `
float hash(vec3 p){ p=fract(p*0.3183099+vec3(0.1,0.2,0.3)); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x), f.y), f.z);
}
float fbm(vec3 p){
  float v=0.0; float a=0.5;
  for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+vec3(1.7); a*=0.5; }
  return v;
}
`;

const planetVert = `
varying vec3 vN; varying vec3 vP; varying vec3 vW;
void main(){
  vN = normalize(normalMatrix * normal);
  vP = position;
  vec4 w = modelMatrix * vec4(position,1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const planetFrag = `
uniform vec3 uColor; uniform vec3 uAccent; uniform vec3 uLight; uniform float uTime; uniform float uKind;
varying vec3 vN; varying vec3 vP; varying vec3 vW;
${NOISE}
void main(){
  vec3 n = normalize(vN);
  vec3 p = normalize(vP);
  float n1 = fbm(p*3.2 + uTime*0.03);
  float n2 = fbm(p*7.0 - uTime*0.02);
  float bands = 0.5 + 0.5*sin(p.y*14.0 + n1*4.0);
  float tech = step(0.62, fract(p.x*8.0 + n2)) * step(0.55, fract(p.y*8.0));
  float ice = smoothstep(0.45, 0.8, n1);
  vec3 col = uColor;
  if(uKind < 0.5){ col = mix(uColor*0.45, uAccent, n1); col = mix(col, uColor, n2*0.4); }
  else if(uKind < 1.5){ col = mix(uColor*0.35, uAccent, bands); col += n2*0.12; }
  else if(uKind < 2.5){ col = mix(uColor*0.28, uAccent, ice); col += vec3(0.12,0.16,0.22)*n2; }
  else if(uKind < 3.5){ col = mix(uColor*0.32, uAccent, n1); col = mix(col, vec3(0.9,0.97,1.0), tech*0.55); }
  else { col = mix(uColor*0.4, uAccent, smoothstep(0.25,0.8,n1)); }
  vec3 l = normalize(uLight - vW);
  float diff = clamp(dot(n,l), 0.0, 1.0);
  float wrap = clamp(dot(n,l)*0.5+0.5, 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-l,n), normalize(-vW)),0.0,1.0), 28.0);
  vec3 lit = col * (0.16 + 0.84*diff) + uAccent*0.08*wrap + vec3(1.0)*spec*0.18;
  float rim = pow(1.0 - clamp(dot(n, normalize(-vW)),0.0,1.0), 2.4);
  lit += uAccent * rim * 0.35;
  gl_FragColor = vec4(lit, 1.0);
}
`;

const atmoVert = `
varying vec3 vN; varying vec3 vW;
void main(){
  vN = normalize(normalMatrix * normal);
  vec4 w = modelMatrix * vec4(position,1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const atmoFrag = `
uniform vec3 uColor; uniform vec3 uLight;
varying vec3 vN; varying vec3 vW;
void main(){
  vec3 n = normalize(vN);
  vec3 view = normalize(cameraPosition - vW);
  float fres = pow(1.0 - abs(dot(n, view)), 2.6);
  float lit = clamp(dot(n, normalize(uLight - vW))*0.5+0.55, 0.0, 1.0);
  gl_FragColor = vec4(uColor, fres * 0.85 * lit);
}
`;

const sunVert = atmoVert;
const sunFrag = `
uniform vec3 uColor; uniform float uTime;
varying vec3 vN; varying vec3 vW;
${NOISE}
void main(){
  vec3 p = normalize(vN);
  float n = fbm(p*4.0 + uTime*0.08);
  float corona = pow(1.0 - abs(dot(normalize(vN), normalize(cameraPosition-vW))), 1.6);
  vec3 col = mix(uColor, vec3(1.0,0.96,0.86), n*0.55) + corona*uColor*0.8;
  gl_FragColor = vec4(col, 1.0);
}
`;

const ringVert = `
varying vec2 vUv; varying vec3 vW;
void main(){
  vUv = uv;
  vec4 w = modelMatrix * vec4(position,1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const ringFrag = `
uniform vec3 uColor; uniform vec3 uLight;
varying vec2 vUv; varying vec3 vW;
void main(){
  float r = length(vUv-0.5)*2.0;
  float band = smoothstep(0.42,0.5,r) * (1.0-smoothstep(0.86,0.98,r));
  float gap = 0.55 + 0.45*sin(r*48.0);
  float lit = 0.45 + 0.55*clamp(dot(normalize(uLight-vW), vec3(0.0,1.0,0.0))*0.3+0.7,0.0,1.0);
  gl_FragColor = vec4(uColor, band * gap * 0.55 * lit);
}
`;

function kindOf(surface){
  return { rocky:0, banded:1, crystal:2, tech:3, soft:4 }[surface] ?? 0;
}

function easeInOut(t){
  return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
}

export function createGalaxy(canvas, hooks){
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x05070f, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05070f, 0.0065);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
  const clock = new THREE.Clock();

  const hemi = new THREE.HemisphereLight(0x9eb6ff, 0x1a1208, 0.35);
  scene.add(hemi);

  const starGeo = new THREE.BufferGeometry();
  const starCount = 1800;
  const starPos = new Float32Array(starCount * 3);
  const starSize = new Float32Array(starCount);
  for(let i=0;i<starCount;i++){
    const r = 80 + Math.random()*220;
    const theta = Math.random()*Math.PI*2;
    const phi = Math.acos(2*Math.random()-1);
    starPos[i*3] = r*Math.sin(phi)*Math.cos(theta);
    starPos[i*3+1] = r*Math.sin(phi)*Math.sin(theta);
    starPos[i*3+2] = r*Math.cos(phi);
    starSize[i] = 0.6 + Math.random()*1.8;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xf4efe2, size: 0.85, sizeAttenuation: true, transparent: true, opacity: 0.95, depthWrite: false
  }));
  scene.add(stars);

  const nebula = new THREE.Mesh(
    new THREE.SphereGeometry(160, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0x24365c, side: THREE.BackSide, transparent: true, opacity: 0.72 })
  );
  scene.add(nebula);

  const systems = [];
  const pickables = [];
  const labelAnchors = [];

  function makePlanet(team, sunPos){
    const group = new THREE.Group();
    const uniforms = {
      uColor: { value: new THREE.Color(team.color) },
      uAccent: { value: new THREE.Color(team.accent) },
      uLight: { value: sunPos.clone() },
      uTime: { value: 0 },
      uKind: { value: kindOf(team.surface) }
    };
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(team.radius, 48, 32),
      new THREE.ShaderMaterial({ uniforms, vertexShader: planetVert, fragmentShader: planetFrag })
    );
    mesh.userData = { type: 'planet', teamId: team.id };
    group.add(mesh);
    pickables.push(mesh);

    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(team.radius * 1.16, 32, 24),
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(team.accent) }, uLight: uniforms.uLight },
        vertexShader: atmoVert, fragmentShader: atmoFrag,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide
      })
    );
    group.add(atmo);

    if(team.rings){
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(team.radius*1.45, team.radius*2.25, 80),
        new THREE.ShaderMaterial({
          uniforms: { uColor: { value: new THREE.Color(team.accent) }, uLight: uniforms.uLight },
          vertexShader: ringVert, fragmentShader: ringFrag,
          transparent: true, side: THREE.DoubleSide, depthWrite: false
        })
      );
      ring.rotation.x = Math.PI/2.35;
      group.add(ring);
    }

    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(team.radius*1.55, 16, 12),
      new THREE.MeshBasicMaterial({ color: team.color, transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    group.add(glow);

    return { group, mesh, uniforms, team };
  }

  function makeSun(company){
    company.teams.forEach(team => { team.radius *= 1.18; });
    const sunPos = new THREE.Vector3(...company.position);
    const uniforms = { uColor: { value: new THREE.Color(company.sun.color) }, uTime: { value: 0 } };
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(company.sun.size, 48, 32),
      new THREE.ShaderMaterial({ uniforms, vertexShader: sunVert, fragmentShader: sunFrag })
    );
    mesh.position.copy(sunPos);
    mesh.userData = { type: 'sun', companyId: company.id };
    scene.add(mesh);
    pickables.push(mesh);

    const corona = new THREE.Mesh(
      new THREE.SphereGeometry(company.sun.size*1.55, 32, 24),
      new THREE.MeshBasicMaterial({ color: company.sun.glow, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    corona.position.copy(sunPos);
    scene.add(corona);

    const light = new THREE.PointLight(company.sun.color, 28, 90, 1.4);
    light.position.copy(sunPos);
    scene.add(light);

    const orbitRoot = new THREE.Group();
    orbitRoot.position.copy(sunPos);
    scene.add(orbitRoot);

    company.teams.forEach(team => {
      const curve = new THREE.EllipseCurve(0, 0, team.orbit, team.orbit, 0, Math.PI * 2, false, 0);
      const pts = curve.getPoints(96).map(p => new THREE.Vector3(p.x, 0, p.y));
      const orbit = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: team.color, transparent: true, opacity: 0.22 })
      );
      orbitRoot.add(orbit);
    });

    const haze = new THREE.Mesh(
      new THREE.SphereGeometry(company.sun.size * 4.2, 24, 16),
      new THREE.MeshBasicMaterial({ color: company.sun.glow, transparent: true, opacity: 0.018, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    haze.position.copy(sunPos);
    scene.add(haze);
    orbitRoot.userData.haze = haze;

    const planets = company.teams.map((team, i) => {
      const p = makePlanet(team, sunPos);
      p.angle = (i / company.teams.length) * Math.PI * 2;
      p.mesh.userData.companyId = company.id;
      orbitRoot.add(p.group);
      labelAnchors.push({ kind: 'planet', companyId: company.id, teamId: team.id, object: p.group, radius: team.radius });
      return p;
    });

    labelAnchors.push({ kind: 'sun', companyId: company.id, object: mesh, radius: company.sun.size });
    return { company, mesh, corona, light, orbitRoot, planets, sunPos, uniforms, haze };
  }

  COMPANIES.forEach(c => systems.push(makeSun(c)));
  const basePos = COMPANIES.map(c => c.position.slice());

  function layoutSystems(){
    const mobile = innerWidth < 760;
    systems.forEach((sys, i) => {
      const p = mobile ? [0, (1 - i) * 20, i === 1 ? 4 : -2] : basePos[i];
      sys.sunPos.set(p[0], p[1], p[2]);
      sys.mesh.position.copy(sys.sunPos);
      sys.corona.position.copy(sys.sunPos);
      sys.light.position.copy(sys.sunPos);
      sys.orbitRoot.position.copy(sys.sunPos);
      sys.haze.position.copy(sys.sunPos);
      sys.planets.forEach(pl => pl.uniforms.uLight.value.copy(sys.sunPos));
    });
  }

  const state = {
    mode: 'galaxy',
    companyId: null,
    teamId: null,
    flying: false,
    flyT: 0,
    flyStart: 0,
    flyDur: 1.7,
    fromPos: new THREE.Vector3(),
    fromLook: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    toLook: new THREE.Vector3(),
    look: new THREE.Vector3(0, 0, 0),
    yaw: 0.35,
    pitch: 0.28,
    dist: 48,
    orbitYaw: 0.6,
    paused: false,
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches
  };

  const desired = { pos: new THREE.Vector3(18, 28, 78), look: new THREE.Vector3(0, 0, 0) };
  camera.position.copy(desired.pos);
  camera.lookAt(desired.look);
  state.look.copy(desired.look);

  function galaxyPose(){
    const mobile = innerWidth < 760;
    const dist = mobile ? Math.max(state.dist, 72) : state.dist;
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    desired.pos.set(
      Math.sin(state.yaw) * dist * cp,
      12 + sp * dist * 0.5,
      Math.cos(state.yaw) * dist * cp
    );
    desired.look.set(0, 1, 0);
  }

  function systemPose(sys){
    const maxR = Math.max(...sys.company.teams.map(tm => tm.orbit)) + 5;
    const d = innerWidth < 760 ? maxR * 1.55 : maxR * 1.22;
    desired.pos.set(
      sys.sunPos.x + Math.sin(state.yaw) * d * 0.35,
      sys.sunPos.y + d * 0.42,
      sys.sunPos.z + Math.cos(state.yaw) * d
    );
    desired.look.copy(sys.sunPos);
  }

  function planetPose(sys, planet, t){
    const world = new THREE.Vector3();
    planet.mesh.getWorldPosition(world);
    const r = planet.team.radius * (innerWidth < 760 ? 6.4 : 5.1);
    const yaw = state.orbitYaw + t * 0.12;
    desired.pos.set(world.x + Math.sin(yaw)*r, world.y + planet.team.radius*1.15, world.z + Math.cos(yaw)*r);
    desired.look.copy(world);
  }

  function placePlanets(){
    systems.forEach(sys => {
      sys.planets.forEach(p => {
        p.group.position.set(Math.cos(p.angle)*p.team.orbit, Math.sin(p.angle*0.7)*p.team.tilt*4, Math.sin(p.angle)*p.team.orbit);
      });
    });
  }

  function applyVisibility(){
    systems.forEach(sys => {
      const dim = state.mode !== 'galaxy' && sys.company.id !== state.companyId;
      sys.mesh.visible = !dim;
      sys.corona.visible = !dim;
      sys.haze.visible = !dim;
      sys.orbitRoot.visible = !dim;
      sys.planets.forEach(p => {
        p.group.visible = !dim;
        p.group.scale.setScalar(state.mode === 'galaxy' ? 0.72 : 1);
      });
    });
  }

  function startFlight(toMode, companyId, teamId, snap){
    state.mode = toMode;
    state.companyId = companyId;
    state.teamId = teamId;
    applyVisibility();
    placePlanets();
    updateDesired(clock.elapsedTime);
    if(snap || state.reduced){
      state.flying = false;
      camera.position.copy(desired.pos);
      state.look.copy(desired.look);
      camera.lookAt(state.look);
      return;
    }
    state.flying = true;
    state.flyT = 0;
    state.flyStart = performance.now();
    state.flyDur = 1.65;
    state.fromPos.copy(camera.position);
    state.fromLook.copy(state.look);
    state.toPos.copy(desired.pos);
    state.toLook.copy(desired.look);
  }

  function updateDesired(time){
    if(state.mode === 'galaxy') galaxyPose();
    else {
      const sys = systems.find(s => s.company.id === state.companyId);
      if(!sys) galaxyPose();
      else if(state.mode === 'system') systemPose(sys);
      else {
        const planet = sys.planets.find(p => p.team.id === state.teamId);
        if(planet) planetPose(sys, planet, time);
        else systemPose(sys);
      }
    }
  }

  function resize(){
    const w = innerWidth, h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, MAX_DPR);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.fov = w < 760 ? 58 : 50;
    camera.updateProjectionMatrix();
    layoutSystems();
    placePlanets();
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let dragging = false, lastX = 0, lastY = 0, moved = 0;

  function setPointer(ev){
    const x = ev.clientX ?? ev.touches?.[0]?.clientX;
    const y = ev.clientY ?? ev.touches?.[0]?.clientY;
    pointer.x = (x / innerWidth) * 2 - 1;
    pointer.y = -(y / innerHeight) * 2 + 1;
    return { x, y };
  }

  function pick(ev){
    setPointer(ev);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false).filter(h => {
      let o = h.object;
      while(o){ if(!o.visible) return false; o = o.parent; }
      return true;
    });
    return hits[0]?.object || null;
  }

  canvas.addEventListener('pointerdown', ev => {
    dragging = true; moved = 0; lastX = ev.clientX; lastY = ev.clientY;
    canvas.setPointerCapture?.(ev.pointerId);
  });
  canvas.addEventListener('pointermove', ev => {
    if(!dragging) return;
    const dx = ev.clientX - lastX, dy = ev.clientY - lastY;
    lastX = ev.clientX; lastY = ev.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    if(state.mode === 'planet') state.orbitYaw -= dx * 0.005;
    else {
      state.yaw -= dx * 0.005;
      state.pitch = Math.max(-0.2, Math.min(0.85, state.pitch + dy * 0.004));
    }
  });
  canvas.addEventListener('pointerup', ev => {
    dragging = false;
    if(moved > 8) return;
    const obj = pick(ev);
    if(!obj) return;
    if(obj.userData.type === 'sun') hooks.onSelectCompany?.(obj.userData.companyId);
    if(obj.userData.type === 'planet') hooks.onSelectPlanet?.(obj.userData.companyId, obj.userData.teamId);
  });
  canvas.addEventListener('wheel', ev => {
    ev.preventDefault();
    if(state.mode === 'galaxy') state.dist = Math.max(42, Math.min(110, state.dist + ev.deltaY * 0.04));
  }, { passive: false });

  function projectLabels(){
    const out = [];
    const v = new THREE.Vector3();
    labelAnchors.forEach(a => {
      const sys = systems.find(s => s.company.id === a.companyId);
      const visible = state.mode === 'galaxy' ? a.kind === 'sun'
        : a.companyId === state.companyId && (state.mode === 'system' || a.teamId === state.teamId || a.kind === 'sun');
      if(!visible) return;
      a.object.getWorldPosition(v);
      v.y += a.radius * 1.35;
      v.project(camera);
      if(v.z > 1) return;
      out.push({
        ...a,
        x: (v.x * 0.5 + 0.5) * innerWidth,
        y: (-v.y * 0.5 + 0.5) * innerHeight
      });
    });
    hooks.onLabels?.(out);
  }

  let raf = 0;
  function frame(){
    raf = 0;
    if(state.paused || document.hidden) return;
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    systems.forEach(sys => {
      sys.uniforms.uTime.value = t;
      sys.mesh.rotation.y += dt * 0.08;
      sys.planets.forEach(p => {
        p.angle += dt * p.team.speed * (state.reduced ? 0.15 : 1);
        p.group.position.set(Math.cos(p.angle)*p.team.orbit, Math.sin(p.angle*0.7)*p.team.tilt*4, Math.sin(p.angle)*p.team.orbit);
        p.group.rotation.y += dt * 0.25;
        p.uniforms.uTime.value = t;
        p.uniforms.uLight.value.copy(sys.sunPos);
      });
      const dim = state.mode !== 'galaxy' && sys.company.id !== state.companyId;
      sys.mesh.visible = !dim;
      sys.corona.visible = !dim;
      sys.haze.visible = !dim;
      sys.orbitRoot.visible = !dim;
      sys.planets.forEach(p => {
        p.group.visible = !dim;
        p.group.scale.setScalar(state.mode === 'galaxy' ? 0.72 : 1);
      });
    });

    updateDesired(t);
    if(state.flying){
      state.flyT = (performance.now() - state.flyStart) / (state.flyDur * 1000);
      const k = easeInOut(Math.min(1, state.flyT));
      state.toPos.copy(desired.pos);
      state.toLook.copy(desired.look);
      camera.position.lerpVectors(state.fromPos, state.toPos, k);
      state.look.lerpVectors(state.fromLook, state.toLook, k);
      if(state.flyT >= 1){
        state.flying = false;
        camera.position.copy(desired.pos);
        state.look.copy(desired.look);
      }
    } else {
      camera.position.lerp(desired.pos, 1 - Math.pow(0.0008, dt));
      state.look.lerp(desired.look, 1 - Math.pow(0.0008, dt));
    }
    camera.lookAt(state.look);
    stars.rotation.y += dt * 0.004;
    renderer.render(scene, camera);
    projectLabels();
    raf = requestAnimationFrame(frame);
  }

  function play(){
    if(raf || state.paused || document.hidden) return;
    clock.getDelta();
    raf = requestAnimationFrame(frame);
  }
  function pause(){
    state.paused = true;
    if(raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  function resume(){
    state.paused = false;
    play();
  }

  document.addEventListener('visibilitychange', () => {
    if(document.hidden){
      if(raf) cancelAnimationFrame(raf);
      raf = 0;
    } else if(!state.paused) play();
  });

  addEventListener('resize', resize);
  resize();
  layoutSystems();
  placePlanets();
  play();

  return {
    enterGalaxy(snap){ startFlight('galaxy', null, null, snap); },
    enterSystem(companyId, snap){ startFlight('system', companyId, null, snap); },
    enterPlanet(companyId, teamId, snap){ startFlight('planet', companyId, teamId, snap); },
    getState(){ return { mode: state.mode, companyId: state.companyId, teamId: state.teamId, dpr: renderer.getPixelRatio() }; },
    pause, resume, resize
  };
}
