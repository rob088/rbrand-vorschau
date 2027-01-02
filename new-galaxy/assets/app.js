import * as THREE from "./vendor/three.module.min.js";
import { DISTRICTS, PRODUCTS, MANIFEST, UI, ROADMAP, OCEAN_DISTRICTS, PLANET_DISTRICTS } from "./content.js";
import { AMPEL, BUILD_PLANET, BUILD_OCEAN, BUILD_MOON, PHASE2_PLAN, SYSTEMS, DRIVES, ROUTES, RESOURCES, SPACE_POWER, ENERGY_NET, WATER_NET, MOON_DISTRICTS, COLONY_DISTRICTS, VENUS_DISTRICTS, VENUS_X_NAME, VISTA, GALACTIC, GALACTIC_NAME, POOL_DISTRICTS } from "./galaxy-content.js";
import { createAmbient } from "./audio.js";
import { createWorld, animateCharacter, heightAt as earthHeight, resolveMove as earthResolve, DISTRICT_POS } from "./world.js";
import { createStarMap, createOcean, createPlanet, createMoon, createColony, createVenus, createPool, createVista } from "./phase2.js";
import { applyDocumentLang, detectLang, fillLangSelect, loadPack, loc, rememberLang } from "./i18n.js";
import { applyWorldLocale } from "./world-locale.js";

const canvas = document.getElementById("view");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches || innerWidth < 820;
if(coarse) document.body.classList.add("touch");

const $ = (s) => document.querySelector(s);
let lang = "en";
let worldPack = null;
function L(obj){ return loc(obj, lang); }
function C(){ return lang; }
let quality = pickQuality();
let earth = null;
let active = null;
let worldId = "earth";
let renderer = null;
let camera = null;
let running = false;
let hidden = false;
let mode = "intro";
let introT = 0;
let fly = null;
let yaw = Math.PI;
let pitch = 0.22;
let camDist = 11;
const keys = Object.create(null);
const stick = { x: 0, y: 0, id: null };
const player = { x: 0, z: 16, yaw: Math.PI };
let currentDistrict = "agora";
let panelOpen = false;
let stationOpen = null;
let soundArmed = false;
let drive = "chem";
let build = null;
const ambient = createAmbient();
const clock = new THREE.Clock();
const cache = {};

function pickQuality(){
  const forced = new URLSearchParams(location.search).get("q");
  if(forced === "low" || forced === "medium" || forced === "high") return forced;
  const saved = localStorage.getItem("ng-quality");
  if(saved === "low" || saved === "medium" || saved === "high") return saved;
  if(coarse || Math.min(innerWidth, innerHeight) < 700) return "low";
  if(innerWidth < 1200) return "medium";
  return "high";
}
function dpr(){
  const cap = quality === "low" ? 1 : 1.5;
  return Math.min(window.devicePixelRatio || 1, cap);
}
function tUI(key){
  if(worldPack && worldPack.ui && worldPack.ui[key]) return worldPack.ui[key];
  return (UI[lang] && UI[lang][key]) || UI.en[key] || key;
}
function heightAt(x, z){ return worldId === "earth" ? earthHeight(x, z) : active.heightAt(x, z); }
function resolveMove(x, z){ return worldId === "earth" ? earthResolve(x, z) : active.resolveMove(x, z); }

function districtList(){
  if(worldId === "earth") return DISTRICTS;
  if(worldId === "ocean") return OCEAN_DISTRICTS;
  if(worldId === "mars") return PLANET_DISTRICTS;
  if(worldId === "moon") return MOON_DISTRICTS;
  if(worldId === "colony") return COLONY_DISTRICTS;
  if(worldId === "venus") return VENUS_DISTRICTS;
  if(worldId === "pool") return POOL_DISTRICTS;
  if(VISTA[worldId]){
    const v = VISTA[worldId][C()];
    return [{ id: "dome", key: "1", de: VISTA[worldId].de, en: VISTA[worldId].en, _v: v }];
  }
  return [];
}
function districtPos(id){
  if(worldId === "earth") return DISTRICT_POS[id];
  return active.districts && active.districts[id];
}

function applyLang(){
  applyDocumentLang(lang);
  fillLangSelect($("#btnLang"), lang);
  $("#btnPhone").textContent = tUI("placePhone");
  $("#btnLaptop").textContent = tUI("placeLaptop");
  $("#btnSkip").textContent = tUI("skip");
  $("#btnManifest").textContent = tUI("manifesto");
  $("#btnRoadmap").textContent = tUI("roadmap");
  $("#btnOutlook").textContent = tUI("outlook");
  $("#btnEarth").textContent = tUI("earth");
  $("#btnBuildMoon").textContent = tUI("buildMoon");
  $("#btnBuildPlanet").textContent = tUI("buildPlanet");
  $("#btnBuildOcean").textContent = tUI("buildOcean");
  $("#btnTravel").textContent = tUI("travel");
  $("#btnResources").textContent = tUI("resources");
  $("#btnSpace").textContent = tUI("space");
  $("#btnPage").textContent = tUI("page");
  $("#btnSound").textContent = ambient.isMuted() || !ambient.isStarted() ? tUI("soundOn") : tUI("soundOff");
  $("#btnQuality").textContent = tUI("quality") + " · " + (quality === "high" ? tUI("high") : quality === "medium" ? tUI("mid") : tUI("low"));
  $("#hint").textContent = mode === "map" ? tUI("hintMap") : (coarse ? tUI("hintTouch") : tUI("hintDesk"));
  $("#loadText").textContent = tUI("loading");
  $("#introLine").textContent = tUI("introLine");
  $("#introSub").textContent = tUI("introSub");
  $("#introPhase").textContent = tUI("introPhase");
  $("#manifestClose").textContent = tUI("close");
  $("#roadmapClose").textContent = tUI("close");
  $("#panelClose").setAttribute("aria-label", tUI("close"));
  $("#mapTitle").textContent = tUI("mapTitle");
  $("#mapLead").textContent = lang === "de" ? GALACTIC.de.motto : GALACTIC.en.motto;
  $("#mapPlan").innerHTML = PHASE2_PLAN.steps.map(s => `<li><small>${s[C()].label}</small><strong>${s[C()].name}</strong></li>`).join("");
  $("#waterStages").innerHTML = WATER_NET.stages.map(s => `<button class="btn" type="button" data-stage="${s.n}">${s[C()]}</button>`).join("");
  $("#waterStages").querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    if(worldId !== "map") enterWorld("map");
    if(active.setWaterStage) active.setWaterStage(Number(b.dataset.stage));
  }));
  $("#phaseLabel").textContent = worldId === "earth" ? tUI("phase1") : tUI("phase2");
  renderDistricts();
  renderMapNav();
  if(stationOpen) showStation(stationOpen);
  else if(panelOpen) showPanel(currentDistrict);
  renderManifest();
  renderRoadmap();
  if(build) renderBuild();
  if($("#spacePower").classList.contains("show")) renderSpacePower();
  const list = districtList();
  const d = list.find(x => x.id === currentDistrict);
  if(d) $("#placeLabel").textContent = d[C()].name;
}

function renderDistricts(){
  const nav = $("#districts");
  nav.innerHTML = "";
  districtList().forEach(d => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.id = d.id;
    b.className = d.id === currentDistrict ? "on" : "";
    b.innerHTML = `<small>${d[C()].kicker}</small><strong>${d[C()].name}</strong>`;
    b.addEventListener("click", () => flyTo(d.id));
    nav.appendChild(b);
  });
}

let mission = null;
let epochIndex = 0;
fetch("../assets/mission-windows.json").then(r => r.json()).then(data => {
  mission = data;
  const slider = $("#epoch");
  if(slider){
    slider.max = String(data.track.length - 1);
    slider.value = "0";
  }
  applyEpoch(0);
  const pending = new URLSearchParams(location.search).get("epoch");
  if(pending){
    const i = mission.track.findIndex(s => s.date >= pending);
    if(worldId !== "map") enterWorld("map");
    applyEpoch(i < 0 ? 0 : i);
    if($("#epoch")) $("#epoch").value = String(epochIndex);
  }
}).catch(() => {});

function depotLon(date){
  if(!mission) return 0;
  const start = Date.parse(mission.track[0].date);
  const days = (Date.parse(date) - start) / 86400000;
  return mission.depot.lon0Deg + days / mission.depot.periodDays * 360;
}

function applyEpoch(index){
  if(!mission) return;
  epochIndex = Math.max(0, Math.min(mission.track.length - 1, index));
  const sample = mission.track[epochIndex];
  if(active && active.setEpoch) active.setEpoch(sample, depotLon(sample.date));
  const label = $("#epochLabel");
  if(label) label.textContent = sample.date;
  const note = $("#epochNote");
  if(!note) return;
  const hit = [];
  const near = (list, name) => list.forEach(w => {
    const d = Math.abs(Date.parse(w.depart) - Date.parse(sample.date)) / 86400000;
    if(d <= 12) hit.push(name + " " + w.depart);
  });
  near(mission.windows.earthMars, lang === "de" ? "Erde→Mars" : "Earth→Mars");
  near(mission.windows.earthVenus, lang === "de" ? "Erde→Venus" : "Earth→Venus");
  near(mission.windows.marsVenus, lang === "de" ? "Mars→Venus" : "Mars→Venus");
  note.textContent = hit.length
    ? ((lang === "de" ? "Fenster, Näherung: " : "Window, approximation: ") + hit.join(" · "))
    : (lang === "de" ? "Kein Startfenster in diesen 20 Tagen. Stellung aus der Ephemeride, flach gezeichnet." : "No launch window within these 20 days. Positions from the ephemeris, drawn flat.");
}

function renderMapNav(){
  const box = $("#mapWorlds");
  box.innerHTML = "";
  const poolBtn = document.createElement("button");
  poolBtn.className = "btn";
  poolBtn.type = "button";
  poolBtn.textContent = lang === "de" ? "Galaktischer Pool" : "Galactic pool";
  poolBtn.addEventListener("click", () => enterWorld("pool"));
  box.appendChild(poolBtn);
  GALACTIC.nodes.forEach(node => {
    const b = document.createElement("button");
    b.className = "btn";
    b.type = "button";
    b.textContent = node[C()].name;
    b.addEventListener("click", () => showCommunity(node.id));
    box.appendChild(b);
  });
  SYSTEMS.forEach(sys => {
    const h = document.createElement("p");
    h.className = "sys";
    h.textContent = sys[C()].name + " · " + sys[C()].note;
    box.appendChild(h);
    sys.bodies.forEach(body => {
      const b = document.createElement("button");
      b.className = "btn";
      b.type = "button";
      b.textContent = typeof body === "string" ? body : (body[C()] || body.en || body.de);
      b.addEventListener("click", () => enterWorld(body.world));
      box.appendChild(b);
    });
  });
}

function renderManifest(){
  const m = MANIFEST[C()];
  $("#manifestTitle").textContent = m.title;
  $("#manifestLead").textContent = m.lead;
  $("#manifestList").innerHTML = m.items.map(i => `<li>${i}</li>`).join("");
  $("#fbLead").textContent = tUI("fallback");
  $("#fbBody").innerHTML = `<h2>${m.title}</h2><ol>${m.items.map(i => `<li>${i}</li>`).join("")}</ol>` +
    DISTRICTS.map(d => `<article><h3>${d[C()].name}</h3><p>${d[C()].body}</p></article>`).join("");
}

function renderRoadmap(){
  const r = ROADMAP[C()];
  $("#roadmapTitle").textContent = r.title;
  $("#roadmapLead").textContent = r.lead;
  $("#roadmapList").innerHTML = r.steps.map(s => `<li><small>${s.when}</small><strong>${s.title}</strong><p>${s.text}</p></li>`).join("");
}

function showPanel(id){
  const d = districtList().find(x => x.id === id);
  if(!d) return;
  currentDistrict = id;
  panelOpen = true;
  document.body.classList.add("panel-open");
  $("#panel").classList.add("show");
  $("#panelKicker").textContent = d[C()].kicker;
  $("#panelTitle").textContent = d[C()].title;
  $("#panelBody").textContent = d[C()].body;
  $("#placeLabel").textContent = d[C()].name;
  const cards = $("#productCards");
  if(worldId === "earth" && id === "products"){
    cards.classList.add("show");
    cards.innerHTML = PRODUCTS.map(p => `<article><h3>${p[C()].name}</h3><p>${p[C()].text}</p></article>`).join("");
  } else {
    cards.classList.remove("show");
    cards.innerHTML = "";
  }
  renderDistricts();
}
function hidePanel(){
  panelOpen = false;
  stationOpen = null;
  document.body.classList.remove("panel-open");
  $("#panel").classList.remove("show");
}

function showCommunity(id){
  const node = GALACTIC.nodes.find(n => n.id === id);
  if(!node) return;
  stationOpen = id;
  panelOpen = true;
  document.body.classList.add("panel-open");
  $("#panel").classList.add("show");
  $("#panelKicker").textContent = GALACTIC_NAME + " · " + node[C()].label;
  $("#panelTitle").textContent = node[C()].name;
  $("#panelBody").textContent = (lang === "de"
    ? node[C()].example + ". Vibe: " + node[C()].vibe + " Energie: " + node[C()].energy + " Wasser: " + node[C()].water + " " + node[C()].text
    : node[C()].example + ". Vibe: " + node[C()].vibe + " Energy: " + node[C()].energy + " Water: " + node[C()].water + " " + node[C()].text);
  $("#placeLabel").textContent = node[C()].name;
  $("#productCards").classList.remove("show");
  $("#productCards").innerHTML = "";
}

function showStation(id){
  const water = WATER_NET.nodes.find(s => s.id === id);
  const st = water || ENERGY_NET.stations.find(s => s.id === id);
  if(!st) return;
  stationOpen = id;
  panelOpen = true;
  document.body.classList.add("panel-open");
  $("#panel").classList.add("show");
  $("#panelKicker").textContent = (water ? WATER_NET[C()].title : ENERGY_NET[C()].also) + " · " + st[C()].label;
  $("#panelTitle").textContent = st[C()].name;
  $("#panelBody").textContent = st[C()].text;
  $("#placeLabel").textContent = st[C()].name;
  $("#productCards").classList.remove("show");
  $("#productCards").innerHTML = "";
}

function nearestDistrict(){
  let best = districtList()[0] ? districtList()[0].id : "agora", bd = 1e9;
  for(const d of districtList()){
    const p = districtPos(d.id);
    if(!p) continue;
    const dist = Math.hypot(player.x - p.x, player.z - p.z);
    if(dist < bd){ bd = dist; best = d.id; }
  }
  return { id: best, dist: bd };
}

function flyTo(id){
  if(mode === "intro") finishIntro();
  const p = districtPos(id);
  if(!p) return;
  fly = { t: 0, dur: reduce ? 0.2 : 2.2, from: { x: player.x, z: player.z }, to: { x: p.x, z: p.z }, id };
  mode = "fly";
  hidePanel();
}

function finishIntro(){
  mode = "walk";
  document.body.classList.remove("mode-intro");
  document.body.classList.add("mode-walk", "world-earth");
  $("#intro").classList.add("hide");
  if(earth) earth.setGalaxyVisible(false);
  player.x = DISTRICT_POS.agora.x;
  player.z = DISTRICT_POS.agora.z;
  yaw = DISTRICT_POS.agora.yaw;
  snapCamera();
  showPanel("agora");
}

function snapCamera(){
  if(!camera || !active) return;
  const y = heightAt(player.x, player.z);
  camera.position.set(player.x - Math.sin(yaw) * camDist, y + 3.1 + pitch * 4, player.z - Math.cos(yaw) * camDist);
  camera.lookAt(player.x, y + 1.6, player.z);
}

function introCamera(t){
  const k = Math.min(1, t);
  const ease = k * k * (3 - 2 * k);
  if(k < 0.28){
    const u = k / 0.28;
    camera.position.set(Math.sin(u * 0.8) * 70, 390 - u * 24, 150 - u * 20);
    camera.lookAt(0, 300, 20);
  } else if(k < 0.62){
    const u = (k - 0.28) / 0.34;
    const e = u * u * (3 - 2 * u);
    camera.position.set(THREE.MathUtils.lerp(20, 8, e), THREE.MathUtils.lerp(310, 70, e), THREE.MathUtils.lerp(180, 90, e));
    camera.lookAt(0, THREE.MathUtils.lerp(240, 8, e), THREE.MathUtils.lerp(40, 10, e));
  } else {
    const u = (k - 0.62) / 0.38;
    const e = u * u * (3 - 2 * u);
    camera.position.set(THREE.MathUtils.lerp(8, 0, e), THREE.MathUtils.lerp(70, 10, e), THREE.MathUtils.lerp(90, 28, e));
    camera.lookAt(0, THREE.MathUtils.lerp(8, 3, e), 4);
  }
  if(k > 0.08) $("#intro").classList.add("showtext");
  if(earth) earth.galaxy.scale.setScalar(1 - ease * 0.15);
  if(k >= 1) finishIntro();
}

function ensureWorld(id){
  if(id === "earth") return earth;
  if(cache[id]) return cache[id];
  let w = null;
  if(id === "map") w = createStarMap(quality);
  else if(id === "ocean") w = createOcean(quality);
  else if(id === "mars") w = createPlanet(quality);
  else if(id === "moon") w = createMoon();
  else if(id === "colony") w = createColony();
  else if(id === "venus") w = createVenus();
  else if(id === "pool") w = createPool(quality);
  else if(VISTA[id]) w = createVista(id);
  if(w){
    cache[id] = w;
    if(w.setStage) w.setStage(null);
  }
  return w;
}

function enterWorld(id){
  if(mode === "intro") finishIntro();
  const next = ensureWorld(id);
  if(!next) return;
  worldId = id;
  active = next;
  document.body.classList.remove("world-earth", "world-ocean", "world-mars", "world-moon", "world-colony", "world-venus", "world-pool", "world-map");
  document.body.classList.add("world-" + id);
  build = null;
  $("#process").classList.remove("show");
  if(id === "map"){
    mode = "map";
    document.body.classList.add("mode-map");
    document.body.classList.remove("mode-walk");
    hidePanel();
    camera.position.set(0, 28, 42);
    camera.lookAt(0, 2, 0);
    $("#phaseLabel").textContent = tUI("phase2");
    $("#placeLabel").textContent = tUI("mapTitle");
    $("#hint").textContent = tUI("hintMap");
    if(active.setDrive) active.setDrive(drive);
    applyEpoch(epochIndex);
    return;
  }
  mode = "walk";
  document.body.classList.remove("mode-map");
  document.body.classList.add("mode-walk");
  const spawn = id === "earth" ? DISTRICT_POS.agora : active.spawn;
  player.x = spawn.x; player.z = spawn.z; yaw = spawn.yaw;
  if(active.setStage) active.setStage(null);
  if(id === "pool"){ camDist = 8.4; pitch = 0.08; }
  snapCamera();
  const first = districtList()[0];
  if(first) showPanel(first.id);
  $("#phaseLabel").textContent = id === "earth" ? tUI("phase1") : tUI("phase2");
  $("#hint").textContent = coarse ? tUI("hintTouch") : tUI("hintDesk");
  applyLang();
}

function renderBuild(){
  if(!build) return;
  const spec = build.kind === "planet" ? BUILD_PLANET : build.kind === "moon" ? BUILD_MOON : BUILD_OCEAN;
  const step = spec.steps[build.step];
  $("#processTitle").textContent = spec[C()].title;
  $("#processLead").textContent = spec[C()].lead;
  $("#processName").textContent = (build.step + 1) + " / " + spec.steps.length + " · " + step[C()].name;
  $("#processText").textContent = step[C()].text;
  const amp = $("#processAmp");
  amp.className = "amp " + step.ampel;
  amp.textContent = AMPEL[C()][step.ampel];
  $("#processPrev").textContent = tUI("prev");
  $("#processNext").textContent = tUI("next");
  $("#processGrow").textContent = tUI("grow");
}

function openBuild(kind){
  const world = kind === "planet" ? "mars" : kind === "moon" ? "moon" : "ocean";
  enterWorld(world);
  build = { kind, step: 0 };
  $("#process").classList.add("show");
  if(active.setStage) active.setStage(0);
  renderBuild();
}
function stepBuild(dir){
  if(!build) return;
  const spec = build.kind === "planet" ? BUILD_PLANET : build.kind === "moon" ? BUILD_MOON : BUILD_OCEAN;
  build.step = THREE.MathUtils.clamp(build.step + dir, 0, spec.steps.length - 1);
  if(active.setStage) active.setStage(build.step);
  renderBuild();
}

function renderTravel(){
  $("#travelTitle").textContent = tUI("travel");
  $("#driveRow").innerHTML = DRIVES.map(d => `<button class="btn ${d.id === drive ? "pri" : ""}" data-drive="${d.id}" type="button">${d[C()].name}</button>`).join("");
  const chosen = DRIVES.find(d => d.id === drive);
  $("#driveText").textContent = chosen[C()].text;
  $("#driveAmp").className = "amp " + chosen.ampel;
  $("#driveAmp").textContent = AMPEL[C()][chosen.ampel];
  $("#routeList").innerHTML = ROUTES.map(r => {
    const time = r[drive] || r.chem;
    return `<li><strong>${r.from} → ${r.to}</strong><span>${time}</span></li>`;
  }).join("");
  $("#driveRow").querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    drive = b.dataset.drive;
    if(active && active.setDrive) active.setDrive(drive);
    renderTravel();
  }));
}

function renderResources(){
  $("#resourceTitle").textContent = tUI("resources");
  $("#resourceList").innerHTML = RESOURCES.map(r => `<article><p class="amp ${r.ampel}">${AMPEL[C()][r.ampel]}</p><h3>${r[C()].name}</h3><small>${r[C()].where}</small><p>${r[C()].text}</p></article>`).join("");
}

function renderSpacePower(){
  const copy = SPACE_POWER[C()];
  $("#spaceTitle").textContent = copy.title;
  $("#spaceLead").textContent = copy.lead;
  $("#spaceMap").alt = copy.mapAlt;
  $("#spaceWind").textContent = copy.windTitle + ". " + copy.wind;
  $("#spaceGrid").textContent = copy.gridTitle + ". " + copy.grid;
  $("#spaceSources").textContent = copy.sources;
  $("#spaceClose").textContent = tUI("close");
  $("#spaceList").innerHTML = SPACE_POWER.items.map(item => {
    const text = item[C()];
    return `<article><p class="amp ${item.ampel}">${text.label}</p><h3>${text.name}</h3><p>${text.text}</p></article>`;
  }).join("");
}

function resize(){
  if(!renderer || !camera) return;
  renderer.setPixelRatio(dpr());
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
function webglOK(){
  try{
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  }catch(e){ return false; }
}
async function armSound(){
  if(soundArmed) return;
  soundArmed = true;
  await ambient.start();
  ambient.setMuted(false);
  $("#btnSound").textContent = tUI("soundOff");
}

function setupInput(){
  addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if(e.code === "KeyM") $("#manifest").classList.toggle("show");
    if(e.code === "Escape"){
      $("#manifest").classList.remove("show");
      $("#roadmap").classList.remove("show");
      $("#travel").classList.remove("show");
      $("#resources").classList.remove("show");
      hidePanel();
    }
    if(mode === "intro" && (e.code === "Space" || e.code === "Enter" || e.code === "Escape")) finishIntro();
    if(worldId === "earth"){
      const n = { Digit1: "agora", Digit2: "income", Digit3: "work", Digit4: "energy", Digit5: "nature", Digit6: "wireless", Digit7: "products" }[e.code];
      if(n) flyTo(n);
    }
  });
  addEventListener("keyup", (e) => { keys[e.code] = false; });

  let drag = null;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function hitWireless(e){
    if(worldId !== "earth" || !earth || !camera) return null;
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const placed = earth.wireless.placedMesh();
    if(placed){
      const hits = raycaster.intersectObject(placed, true);
      if(hits.length) return { type: "device" };
    }
    const bowlHits = raycaster.intersectObjects(earth.wireless.bowls, true);
    if(bowlHits.length) return { type: "bowl" };
    return null;
  }
  function hitMap(e){
    if(worldId !== "map" || !active) return null;
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const communityHits = active.communities ? raycaster.intersectObjects(active.communities.map(s => s.mesh), false) : [];
    if(communityHits.length) return { community: communityHits[0].object.userData.community };
    const waterHits = active.waterNodes ? raycaster.intersectObjects(active.waterNodes.filter(s => s.mesh.visible).map(s => s.mesh), false) : [];
    if(waterHits.length) return { station: waterHits[0].object.userData.water };
    const stationHits = active.stations ? raycaster.intersectObjects(active.stations.map(s => s.mesh), false) : [];
    if(stationHits.length) return { station: stationHits[0].object.userData.station };
    const hits = raycaster.intersectObjects(active.markers.map(m => m.mesh), false);
    return hits.length ? { world: hits[0].object.userData.world } : null;
  }
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    if(coarse && e.clientX < innerWidth * 0.42 && mode !== "map") return;
    const hit = mode === "walk" ? hitWireless(e) : null;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, hit };
  });
  canvas.addEventListener("pointermove", (e) => {
    if(!drag || drag.id !== e.pointerId || mode === "intro") return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if(Math.hypot(dx, dy) > 3) drag.moved = true;
    drag.x = e.clientX; drag.y = e.clientY;
    if(drag.hit && drag.hit.type === "device"){
      earth.wireless.rotateDevice(dx, dy);
      return;
    }
    if(mode === "map"){
      camera.position.x -= dx * 0.04;
      camera.position.y = THREE.MathUtils.clamp(camera.position.y + dy * 0.03, 12, 48);
      camera.lookAt(0, 2, 0);
      return;
    }
    yaw -= dx * 0.005;
    pitch = THREE.MathUtils.clamp(pitch + dy * 0.004, -0.15, 0.7);
  });
  canvas.addEventListener("pointerup", (e) => {
    if(drag && !drag.moved && mode === "walk"){
      const hit = drag.hit || hitWireless(e);
      if(hit && hit.type === "bowl"){
        earth.wireless.placeDevice("phone");
        showPanel("wireless");
      }
    }
    if(drag && !drag.moved && mode === "map"){
      const hit = hitMap(e);
      if(hit && hit.community) showCommunity(hit.community);
      else if(hit && hit.station) showStation(hit.station);
      else if(hit && hit.world) enterWorld(hit.world);
    }
    drag = null;
  });
  canvas.addEventListener("wheel", (e) => {
    camDist = THREE.MathUtils.clamp(camDist + e.deltaY * 0.01, 4.2, 12);
  }, { passive: true });

  const el = $("#stick");
  const knob = el.querySelector("i");
  function setStick(e){
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 2 - 1;
    const y = (e.clientY - r.top) / r.height * 2 - 1;
    const l = Math.hypot(x, y) || 1;
    const m = Math.min(1, l);
    stick.x = x / l * m;
    stick.y = y / l * m;
    knob.style.transform = `translate(${stick.x * 28}px, ${stick.y * 28}px)`;
  }
  el.addEventListener("pointerdown", (e) => { stick.id = e.pointerId; el.setPointerCapture(e.pointerId); setStick(e); });
  el.addEventListener("pointermove", (e) => { if(stick.id === e.pointerId) setStick(e); });
  el.addEventListener("pointerup", () => { stick.id = null; stick.x = 0; stick.y = 0; knob.style.transform = ""; });

  $("#btnSkip").addEventListener("click", () => { armSound(); finishIntro(); });
  $("#btnLang").addEventListener("change", async () => {
    lang = $("#btnLang").value;
    rememberLang(lang);
    worldPack = await loadPack("world", lang);
    await applyWorldLocale(lang);
    applyLang();
  });
  $("#btnManifest").addEventListener("click", () => $("#manifest").classList.add("show"));
  $("#manifestClose").addEventListener("click", () => $("#manifest").classList.remove("show"));
  $("#btnRoadmap").addEventListener("click", () => { renderRoadmap(); $("#roadmap").classList.add("show"); });
  $("#roadmapClose").addEventListener("click", () => $("#roadmap").classList.remove("show"));
  $("#btnOutlook").addEventListener("click", () => enterWorld("map"));
  $("#btnEarth").addEventListener("click", () => enterWorld("earth"));
  $("#btnBuildMoon").addEventListener("click", () => openBuild("moon"));
  $("#btnBuildPlanet").addEventListener("click", () => openBuild("planet"));
  $("#btnBuildOcean").addEventListener("click", () => openBuild("ocean"));
  $("#btnTravel").addEventListener("click", () => { enterWorld("map"); renderTravel(); $("#travel").classList.add("show"); });
  $("#btnResources").addEventListener("click", () => { renderResources(); $("#resources").classList.add("show"); });
  $("#btnSpace").addEventListener("click", () => { enterWorld("map"); renderSpacePower(); $("#spacePower").classList.add("show"); });
  $("#spaceClose").addEventListener("click", () => $("#spacePower").classList.remove("show"));
  $("#processPrev").addEventListener("click", () => stepBuild(-1));
  $("#processNext").addEventListener("click", () => stepBuild(1));
  $("#processGrow").addEventListener("click", () => { if(active.setStage && build) active.setStage(build.step); });
  $("#processClose").addEventListener("click", () => { $("#process").classList.remove("show"); build = null; if(active.setStage) active.setStage(null); });
  $("#travelClose").addEventListener("click", () => $("#travel").classList.remove("show"));
  $("#resourceClose").addEventListener("click", () => $("#resources").classList.remove("show"));
  $("#panelClose").addEventListener("click", hidePanel);
  function placeAndShow(kind){
    if(worldId !== "earth") enterWorld("earth");
    if(mode === "intro") finishIntro();
    flyTo("wireless");
    earth.wireless.placeDevice(kind);
  }
  const epoch = $("#epoch");
  if(epoch) epoch.addEventListener("input", () => applyEpoch(Number(epoch.value)));
  $("#gravityDock").querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    if(worldId !== "pool") enterWorld("pool");
    if(active.setGravity) active.setGravity(Number(b.dataset.g));
  }));
  $("#btnPhone").addEventListener("click", () => placeAndShow("phone"));
  $("#btnLaptop").addEventListener("click", () => placeAndShow("laptop"));
  $("#btnSound").addEventListener("click", async () => {
    if(!ambient.isStarted()){ await armSound(); return; }
    ambient.setMuted(!ambient.isMuted());
    $("#btnSound").textContent = ambient.isMuted() ? tUI("soundOn") : tUI("soundOff");
  });
  $("#btnQuality").addEventListener("click", () => {
    quality = quality === "high" ? "medium" : quality === "medium" ? "low" : "high";
    localStorage.setItem("ng-quality", quality);
    location.reload();
  });
  addEventListener("pointerdown", () => { armSound(); }, { once: true });
}

function updateWalk(dt, t){
  let ix = 0, iz = 0;
  if(keys.KeyW || keys.ArrowUp) iz -= 1;
  if(keys.KeyS || keys.ArrowDown) iz += 1;
  if(keys.KeyA || keys.ArrowLeft) ix -= 1;
  if(keys.KeyD || keys.ArrowRight) ix += 1;
  ix += stick.x; iz += stick.y;
  const moving = Math.hypot(ix, iz) > 0.08;
  if(moving){
    const len = Math.hypot(ix, iz);
    ix /= len; iz /= len;
    const speed = (keys.ShiftLeft || keys.ShiftRight) ? 11 : 6.2;
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    const rx = Math.cos(yaw), rz = -Math.sin(yaw);
    player.x += (fx * -iz + rx * ix) * speed * dt;
    player.z += (fz * -iz + rz * ix) * speed * dt;
    const resolved = resolveMove(player.x, player.z);
    player.x = resolved.x; player.z = resolved.z;
    player.yaw = Math.atan2(fx * -iz + rx * ix, fz * -iz + rz * ix);
  }
  const y = heightAt(player.x, player.z);
  active.character.position.set(player.x, y, player.z);
  active.character.rotation.y = player.yaw;
  animateCharacter(active.character, moving, t);
  const camX = player.x - Math.sin(yaw) * camDist;
  const camZ = player.z - Math.cos(yaw) * camDist;
  const camY = y + 3.1 + pitch * 4;
  camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 1 - Math.pow(0.0008, dt));
  camera.lookAt(player.x, y + 1.6, player.z);
  if(!build){
    const near = nearestDistrict();
    if(near.dist < 14 && near.id !== currentDistrict) showPanel(near.id);
    else if(near.dist < 14 && !panelOpen) showPanel(near.id);
  }
}

function updateFly(dt){
  fly.t += dt;
  const u = Math.min(1, fly.t / fly.dur);
  const e = u * u * (3 - 2 * u);
  player.x = THREE.MathUtils.lerp(fly.from.x, fly.to.x, e);
  player.z = THREE.MathUtils.lerp(fly.from.z, fly.to.z, e);
  const y = heightAt(player.x, player.z);
  const arc = Math.sin(e * Math.PI) * 16;
  active.character.position.set(player.x, y, player.z);
  camera.position.set(player.x - Math.sin(yaw) * 10, y + 8 + arc, player.z - Math.cos(yaw) * 10);
  camera.lookAt(player.x, y + 2, player.z);
  if(u >= 1){
    mode = "walk";
    const id = fly.id;
    fly = null;
    showPanel(id);
  }
}

function frame(){
  if(!running) return;
  requestAnimationFrame(frame);
  if(hidden) return;
  const dt = Math.min(0.05, clock.getDelta());
  const t = clock.elapsedTime;
  if(earth) earth.update(t, dt);
  if(active && active !== earth) active.update(t, dt);
  if(mode === "intro"){
    introT += dt / (reduce ? 4 : 16);
    introCamera(introT);
    if(earth) earth.character.visible = false;
  } else if(mode === "map"){
    if(active.character) active.character.visible = false;
  } else {
    active.character.visible = true;
    if(mode === "fly") updateFly(dt);
    else updateWalk(dt, t);
  }
  renderer.render(active.scene, camera);
}

async function boot(){
  lang = detectLang();
  worldPack = await loadPack("world", lang);
  await applyWorldLocale(lang);
  applyLang();
  if(!webglOK()){
    document.body.classList.add("nogl");
    $("#load").classList.add("hide");
    return;
  }
  renderer = new THREE.WebGLRenderer({ canvas, antialias: quality !== "low", powerPreference: "high-performance" });
  renderer.setPixelRatio(dpr());
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = quality !== "low";
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 1200);
  earth = createWorld(quality);
  active = earth;
  worldId = "earth";
  try{
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.add(new THREE.HemisphereLight(0xffe2c0, 0x123040, 1));
    earth.scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
  }catch(e){}
  setupInput();
  resize();
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    hidden = document.hidden;
    if(!hidden) clock.getDelta();
  });
  $("#load").classList.add("hide");
  document.body.classList.add("mode-intro");
  const params = new URLSearchParams(location.search);
  if(reduce || params.has("skip")){
    finishIntro();
    const go = params.get("go");
    if(go && DISTRICT_POS[go]){
      player.x = DISTRICT_POS[go].x;
      player.z = DISTRICT_POS[go].z;
      yaw = DISTRICT_POS[go].yaw;
      if(go === "products") camDist = 7.2;
      snapCamera();
      showPanel(go);
    }
    const place = params.get("place");
    if(place === "phone" || place === "laptop") earth.wireless.placeDevice(place);
    const view = params.get("view");
    if(view === "map") enterWorld("map");
    const world = params.get("world");
    if(world) enterWorld(world);
    const buildKind = params.get("build");
    if(buildKind === "planet" || buildKind === "ocean" || buildKind === "moon"){
      openBuild(buildKind);
      const step = Number(params.get("step") || 0);
      if(build){ build.step = step; stepBuild(0); }
    }
    if(params.has("roadmap")) $("#roadmap").classList.add("show");
    if(params.has("travel")){ renderTravel(); $("#travel").classList.add("show"); }
    if(params.has("spacepower")){ enterWorld("map"); renderSpacePower(); $("#spacePower").classList.add("show"); }
    if(params.has("grid")){ enterWorld("map"); showStation(params.get("grid") || "cislunar"); }
    if(params.has("water")){ enterWorld("map"); showStation(params.get("water") || "moonice"); }
    if(params.has("waterstage")){ enterWorld("map"); if(active.setWaterStage) active.setWaterStage(Number(params.get("waterstage") || 1)); }
    if(params.has("community")){ enterWorld("map"); showCommunity(params.get("community")); }
    if(params.has("epoch") && mission){
      const i = mission.track.findIndex(s => s.date >= params.get("epoch"));
      enterWorld("map");
      applyEpoch(i < 0 ? 0 : i);
      if($("#epoch")) $("#epoch").value = String(epochIndex);
    }
    if(params.has("g") && active && active.setGravity) active.setGravity(Number(params.get("g")) || 1.62);
  }
  running = true;
  clock.start();
  frame();
  canvas.focus();
}

boot();
