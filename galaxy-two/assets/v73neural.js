// Galaxy Two v7.3 – 5-Punkte Stichwort-Filter & Neurales Projektnetzwerk
// Prototyp: Maya Devi Holding · Architektur: gesamte Galaxie
// 1) Auto-Extraktion + Bot-kuratierte Stichwörter
// 2) Kein Match: Ähnliche Knoten + 2-Klick-Wikipedia + Lokaler Knoten-Entwurf
// 3) 3-Ebenen-Drilldown Default (Galaxie -> Planet -> kurzes Projekt/Text)
// 4) Lokal (aktuelles Universum, energiesparend) Default + "Galactic Search"-Toggle
// 5) Dezente Hintergrund-Verknüpfungen (ohne Label-Überladung) + einfacher Ausschalter
(function(){
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const G = () => window.__GALAXY;
const DRAFT_KEY = 'galaxyTwoNeuralDraftsV73';

// Stoppwörter für saubere automatische Stichwort-Extraktion (DE/EN)
const STOP = new Set([
  'und','der','die','das','mit','für','von','auf','ein','eine','einer','einem','einen','als','ist','sind','oder',
  'über','bei','dem','den','des','sich','auch','zur','zum','wie','wir','uns','hier','mehr','alle','noch','nur',
  'kann','wird','werden','ihre','ihr','ihren','nicht','nach','aus','vor','bis','unter','durch','dazu','sowie',
  'sehr','ohne','allem','seine','seiner','diese','dieser','dieses','über','eigenständige','seite','eigenem',
  'the','and','for','with','from','this','that','your','into','have','has','are','was','were','all','not','you',
  'säule','ebenfalls','optional','perspektivisch','vorgesehen','aufnahme','teil','dach','direkt','weiter'
]);

// Bot-kuratierte Stichwörter pro Galaxie (Maya Devi Holding Prototyp prominent mit Marketing)
const CURATED_GALAXY_TAGS = {
  mayadevi: ['Marketing','Holding','KI','Vertrieb','Events','Coaching','Medien','Immobilien','Personal','Solutions','Coins','Strategie'],
  sonnensystem: ['Erde','Heidelberg','Start','Sonne','Lager','Universal','Nachhaltigkeit','Wissen','Wikipedia'],
  brandt: ['Marketing','Brand','Vertrieb','Strategie','Tools','Business','KI','Web','Kunden','Medien'],
  coachings: ['Coaching','Mindset','Führung','Klarheit','Energie','Business','Marketing','Wissen'],
  universal: ['Universal','Tools','Franchising','Business','Heidelberg','KI','Marketing','Nachhaltigkeit','Vertrieb'],
  weltvision: ['Medien','Film','Serie','Musik','Doku','Social','Marketing','Storytelling','Video','Events'],
  truestory: ['Medien','Film','Serie','Storytelling','Doku','Weltvision'],
  dip: ['Politik','KI','Bildung','Verwaltung','Nachhaltigkeit','Gemeinwohlökonomie','Zukunft'],
  spiel: ['Spiel','Kids','Alisha','Rap','Musik','Heidelberg','Universal','Kreativ','Events'],
  youtube: ['Medien','Video','Creator','MrBeast','Musik','Livestream','Marketing','Film','Social'],
  wikipedia: ['Wissen','Wikipedia','Lexikon','Forschung','Geschichte','KI','Nachhaltigkeit','Bildung'],
  alphabet: ['KI','Gemini','Marketing','Suche','Drive','Docs','Tools','Business'],
  apple: ['Design','Tools','Musik','Medien','Business','Kreativ'],
  spotify: ['Musik','Audio','Podcast','Marketing','Playlists','Alisha','Medien'],
  netflix: ['Medien','Film','Serie','Doku','Storytelling','Video'],
  github: ['Code','KI','Tools','Open-Source','Web','Business','Entwicklung'],
  meta: ['Marketing','Social','Video','Reels','Brand','Medien','Community'],
  amazon: ['Commerce','Marketing','Vertrieb','Business','Produkte','Video'],
  shoppy: ['Marketing','Commerce','Vertrieb','Mode','Marken','Business'],
  greenearth: ['Nachhaltigkeit','Holding','Immobilien','Gemeinwohlökonomie','Ökologie','Marketing','Mikrohaus','Erde','Zukunft'],
  hdl: ['Bewusstsein','Weisheit','Coaching','Gemeinschaft','Licht','Events']
};

// Bot-kuratierte Stichwörter auf Planeten-Ebene (insb. Maya Devi Holding Prototyp)
const CURATED_PLANET_TAGS = {
  'maya devi holding': ['Marketing','Holding','Vertrieb','Events','Medien','Immobilien','Coaching','KI'],
  'myworld': ['Marketing','Community','Events','Medien','Vertrieb','App'],
  'internationale personalvermittlung': ['Personal','Coaching','Immobilien','Vertrieb','Holding','Wohnung'],
  'zeitarbeit mit springer-pool-app': ['Personal','KI','Vertrieb','App','Holding','Pflege'],
  'r.brandt solutions (holding)': ['Marketing','Vertrieb','KI','Medien','Brand','Coaching'],
  'ultimate / universal solutions': ['KI','Vertrieb','Coaching','Marketing','Events','Tools'],
  'universal coin': ['Holding','Coins','Marketing','Ökosystem'],
  'myworld coin': ['Holding','Coins','Community','Ökosystem'],
  'green earth holding': ['Holding','Nachhaltigkeit','Immobilien','Marketing'],
  'green earth living': ['Immobilien','Nachhaltigkeit','Mikrohaus','Village'],
  'green earth housing': ['Immobilien','Nachhaltigkeit','Wohnen']
};

const MAYA_QUICK_CHIPS = ['Marketing','Holding','KI','Vertrieb','Events','Coaching','Medien','Immobilien'];
const DEFAULT_QUICK_CHIPS = ['Marketing','KI','Medien','Coaching','Holding','Vertrieb','Wikipedia','Nachhaltigkeit'];

function norm(s){
  return String(s || '').toLowerCase()
    .replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss')
    .replace(/[^a-z0-9]+/g,' ').trim();
}
function low(s){ return String(s || '').toLowerCase().trim(); }

function extractAutoKeywords(text, limit){
  const counts = new Map();
  const raw = String(text || '').toLowerCase().replace(/[^a-zäöüß0-9-]+/g, ' ').split(/\s+/);
  for(const tok of raw){
    const w = tok.replace(/^-+|-+$/g, '');
    if(w.length < 3 || /^\d+$/.test(w) || STOP.has(w)) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)
    .slice(0, limit || 10)
    .map(([w]) => w.charAt(0).toUpperCase() + w.slice(1));
}

function getStations(p){
  const raw = p.stations || [];
  return raw.map((st, idx) => {
    if(Array.isArray(st)){
      return { id: idx, title: st[0] || ('Projekt ' + (idx + 1)), text: st[1] || '', link: st[2] || '' };
    }
    return { id: idx, title: st.title || st.name || ('Projekt ' + (idx + 1)), text: st.text || st.desc || '', link: st.link || st.url || '' };
  });
}

function shortText(s, max){
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  if(!t) return 'Kompakter Knoten im Netzwerk.';
  return t.length <= (max || 155) ? t : t.slice(0, (max || 155) - 1).trim() + '…';
}

function levenshtein(a, b){
  if(a === b) return 0;
  if(!a.length) return b.length;
  if(!b.length) return a.length;
  const v0 = new Array(b.length + 1), v1 = new Array(b.length + 1);
  for(let i = 0; i <= b.length; i++) v0[i] = i;
  for(let i = 0; i < a.length; i++){
    v1[0] = i + 1;
    for(let j = 0; j < b.length; j++){
      const cost = a[i] === b[j] ? 0 : 1;
      v1[j + 1] = Math.min(v1[j] + 1, v0[j + 1] + 1, v0[j] + cost);
    }
    for(let j = 0; j <= b.length; j++) v0[j] = v1[j];
  }
  return v0[b.length];
}

function simScore(qNorm, candidate){
  const c = norm(candidate);
  if(!qNorm || !c) return 0;
  if(c === qNorm) return 1;
  if(c.includes(qNorm) || qNorm.includes(c)) return 0.78;
  const qToks = qNorm.split(' '), cToks = c.split(' ');
  let best = 0;
  for(const qt of qToks){
    if(qt.length < 2) continue;
    for(const ct of cToks){
      if(ct.length < 2) continue;
      if(ct.startsWith(qt.slice(0, 3)) && qt.length >= 3) best = Math.max(best, 0.58);
      const d = levenshtein(qt, ct);
      const maxL = Math.max(qt.length, ct.length);
      const s = 1 - d / maxL;
      if(s > best) best = s;
    }
  }
  return best;
}

// ---------- State ----------
let galMeta = [];
let globalEdges = [];
let localEdgesByGal = new Map();
let localDrafts = [];
let query = '';
let scope = 'local'; // 'local' (energiesparend, aktuelles Universum) | 'global' (Galactic Search)
let bgLinesOn = true; // Punkt 5: dezente Hintergrund-Linien standardmäßig an, einfach ausschaltbar
let activeGalaxyId = null;
let manualGalaxyId = null;
let matchedGalIds = new Set();
let matchedPlanetKeys = new Set();
let topHubId = null;
let lastResult = { scope: 'local', galaxyId: null, galaxies: [], planets: [], globalMatchCount: 0 };

// 3-Ebenen-Drilldown State: level 1 = Galaxie, level 2 = Planet, level 3 = kurzes Projekt/Text
let drill = { level: 1, galId: null, planetKey: null, projectIdx: null };
let netOpen = false;
let netRaf = 0;
let netNodes = [];
let netEdges = [];
let wikiCache = new Map();

function loadDrafts(){
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if(raw){
      const arr = JSON.parse(raw);
      if(Array.isArray(arr)) localDrafts = arr;
    }
  } catch(e){}
}
function saveDrafts(){
  try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(localDrafts)); } catch(e){}
}

function getCurrentGalaxy(){
  const gApi = G();
  const gals = (gApi && gApi.galaxies) || window.GALAXIES || [];
  if(!gals.length) return null;
  if(manualGalaxyId){
    const hit = gals.find(g => g.id === manualGalaxyId);
    if(hit) return hit;
  }
  if(gApi && gApi.currentPlanet && gApi.currentPlanet.galaxy) return gApi.currentPlanet.galaxy;
  if(gApi && gApi.sel && gApi.sel.galaxy) return gApi.sel.galaxy;
  if(gApi && gApi.ship && gApi.ship.pos){
    const sp = gApi.ship.pos;
    let best = gals[0], bd = Infinity;
    for(const g of gals){
      const c = g.center || [0,0,0];
      const d = Math.hypot(sp[0]-c[0], sp[1]-c[1], sp[2]-c[2]);
      if(d < bd){ bd = d; best = g; }
    }
    return best;
  }
  return gals.find(g => g.id === 'mayadevi') || gals[0];
}

function buildGraph(){
  const gApi = G();
  const gals = (gApi && gApi.galaxies) || window.GALAXIES || [];
  galMeta = gals.map(g => {
    const curatedG = (CURATED_GALAXY_TAGS[g.id] || []).slice();
    const curatedSet = new Set(curatedG.map(low));
    const basePlanets = (g.planets || []).map((p, idx) => {
      const stations = getStations(p);
      const stationTxt = stations.map(st => st.title + ' ' + st.text).join(' ');
      const rawText = [p.name, p.desc || '', p.cat || '', stationTxt].join(' ');
      const pCurated = (CURATED_PLANET_TAGS[low(p.name)] || []).slice();
      const pCurSet = new Set(pCurated.map(low));
      const pAuto = extractAutoKeywords(rawText, 7).filter(t => !pCurSet.has(low(t)));
      const allTags = [...pCurated, ...pAuto];
      const allTagLow = new Set(allTags.map(low));
      const projects = stations.length
        ? stations.map(st => ({ title: st.title, text: shortText(st.text, 165), link: st.link || p.url || '' }))
        : [{ title: p.name + ' · Kurzprofil', text: shortText(p.desc, 165), link: p.url || g.holdingUrl || '' }];
      return {
        key: g.id + '::' + idx,
        galId: g.id,
        planet: p,
        name: p.name,
        color: p.color || g.color,
        desc: shortText(p.desc, 165),
        url: p.url || g.holdingUrl || '',
        curatedTags: pCurated,
        autoTags: pAuto,
        tags: allTags,
        tagLow: allTagLow,
        searchText: low(rawText + ' ' + allTags.join(' ')),
        searchNorm: norm(rawText + ' ' + allTags.join(' ')),
        projects,
        isLocalDraft: false
      };
    });

    // Lokale Entwurfs-Knoten dieser Galaxie ergänzen (nur Session, kein Remote-Write)
    const draftPlanets = localDrafts.filter(d => d.galId === g.id).map(d => {
      const dTags = (d.tags && d.tags.length ? d.tags : extractAutoKeywords(d.title + ' ' + d.desc, 5));
      return {
        key: g.id + '::draft::' + d.id,
        draftId: d.id,
        galId: g.id,
        planet: null,
        name: d.title,
        color: '#fde68a',
        desc: shortText(d.desc, 165),
        url: '',
        curatedTags: [],
        autoTags: dTags,
        tags: dTags,
        tagLow: new Set(dTags.map(low)),
        searchText: low(d.title + ' ' + d.desc + ' ' + dTags.join(' ')),
        searchNorm: norm(d.title + ' ' + d.desc + ' ' + dTags.join(' ')),
        projects: [{ title: 'Lokaler Entwurf · Notiz', text: shortText(d.desc, 165), link: '' }],
        isLocalDraft: true
      };
    });

    const planets = [...basePlanets, ...draftPlanets];
    const galRaw = g.name + ' ' + g.short + ' ' + (g.desc || '') + ' ' + planets.map(p => p.name + ' ' + p.desc).join(' ');
    const autoG = extractAutoKeywords(galRaw, 10).filter(t => !curatedSet.has(low(t)));
    const allGalTags = [...curatedG, ...autoG];
    const tagLow = new Set(allGalTags.map(low));
    planets.forEach(pm => pm.tagLow.forEach(t => tagLow.add(t)));

    // Lokale Kanten innerhalb dieser Galaxie (Planeten mit gemeinsamen Stichwörtern)
    const lEdges = [];
    for(let i = 0; i < planets.length; i++){
      for(let j = i + 1; j < planets.length; j++){
        const shared = [];
        planets[i].tagLow.forEach(t => { if(planets[j].tagLow.has(t)) shared.push(t); });
        if(shared.length >= 1){
          lEdges.push({ a: i, b: j, weight: Math.min(1, shared.length / 4), shared: shared.slice(0, 4) });
        }
      }
    }
    lEdges.sort((x, y) => y.weight - x.weight);
    localEdgesByGal.set(g.id, lEdges.slice(0, 28));

    return {
      g,
      curatedTags: curatedG,
      autoTags: autoG,
      tags: allGalTags,
      tagLow,
      planets,
      searchText: low(galRaw + ' ' + [...tagLow].join(' ')),
      searchNorm: norm(galRaw + ' ' + [...tagLow].join(' '))
    };
  });

  // Globale Kanten zwischen Galaxien (nur für Galactic Search & dezente Hintergrund-Ebene)
  globalEdges = [];
  for(let i = 0; i < galMeta.length; i++){
    for(let j = i + 1; j < galMeta.length; j++){
      const shared = [];
      galMeta[i].tagLow.forEach(t => { if(galMeta[j].tagLow.has(t)) shared.push(t); });
      if(shared.length >= 2){
        globalEdges.push({ a: i, b: j, weight: Math.min(1, shared.length / 5), shared: shared.slice(0, 4) });
      }
    }
  }
  globalEdges.sort((x, y) => y.weight - x.weight);
  globalEdges = globalEdges.slice(0, 60);
}

function scorePlanet(pm, qLow, qNorm){
  let s = 0;
  if(pm.tagLow.has(qLow)) s += 10;
  pm.tagLow.forEach(t => {
    if(t !== qLow && (t.includes(qLow) || (qLow.length >= 4 && qLow.includes(t)))) s += 4;
  });
  if(low(pm.name).includes(qLow)) s += 7;
  if(pm.searchText.includes(qLow)) s += 4;
  else if(qNorm && pm.searchNorm.includes(qNorm)) s += 3;
  return s;
}

function scoreGalaxy(gm, qLow, qNorm){
  let s = 0;
  if(gm.tagLow.has(qLow)) s += 8;
  gm.tagLow.forEach(t => {
    if(t !== qLow && (t.includes(qLow) || (qLow.length >= 4 && qLow.includes(t)))) s += 3;
  });
  if(low(gm.g.name).includes(qLow) || low(gm.g.short).includes(qLow)) s += 6;
  if(gm.searchText.includes(qLow)) s += 3;
  else if(qNorm && gm.searchNorm.includes(qNorm)) s += 2;
  let planetHits = 0;
  for(const pm of gm.planets){
    if(scorePlanet(pm, qLow, qNorm) > 0) planetHits++;
  }
  s += planetHits * 2;
  return s;
}

function findSimilarNodes(qStr, limit){
  const qNorm = norm(qStr);
  if(!qNorm) return [];
  const items = [];
  for(const gm of galMeta){
    let gBest = Math.max(simScore(qNorm, gm.g.name), simScore(qNorm, gm.g.short));
    for(const t of gm.tags) gBest = Math.max(gBest, simScore(qNorm, t));
    if(gBest >= 0.34){
      items.push({ kind: 'galaxy', score: gBest, galId: gm.g.id, title: gm.g.short, sub: shortText(gm.g.desc, 78), color: gm.g.color });
    }
    for(const pm of gm.planets){
      let pBest = simScore(qNorm, pm.name);
      for(const t of pm.tags) pBest = Math.max(pBest, simScore(qNorm, t));
      if(pBest >= 0.36){
        items.push({ kind: 'planet', score: pBest, galId: gm.g.id, planetKey: pm.key, title: pm.name, sub: gm.g.short + ' · ' + pm.tags.slice(0, 3).join(', '), color: pm.color });
      }
    }
  }
  items.sort((a, b) => b.score - a.score);
  return items.slice(0, limit || 5);
}

function runFilter(){
  if(!galMeta.length) buildGraph();
  const curG = getCurrentGalaxy();
  activeGalaxyId = curG ? curG.id : (galMeta[0] && galMeta[0].g.id) || null;
  matchedGalIds.clear();
  matchedPlanetKeys.clear();
  topHubId = null;

  const qLow = low(query);
  const qNorm = norm(query);
  if(!qLow){
    lastResult = { scope, galaxyId: activeGalaxyId, galaxies: [], planets: [], globalMatchCount: 0 };
    syncControls();
    updateHubPill();
    if(netOpen){ layoutNetNodes(); renderInspector(); }
    return lastResult;
  }

  // Globale Trefferzahl leichtgewichtig zählen (für Hinweis im Lokal-Modus)
  const globalGals = [];
  for(const gm of galMeta){
    const sc = scoreGalaxy(gm, qLow, qNorm);
    if(sc > 0) globalGals.push({ gm, score: sc });
  }
  globalGals.sort((a, b) => b.score - a.score);

  if(scope === 'local'){
    const gm = galMeta.find(x => x.g.id === activeGalaxyId) || galMeta[0];
    const pHits = [];
    if(gm){
      for(const pm of gm.planets){
        const sc = scorePlanet(pm, qLow, qNorm);
        if(sc > 0){
          pHits.push({ pm, score: sc });
          matchedPlanetKeys.add(pm.key);
        }
      }
      pHits.sort((a, b) => b.score - a.score);
      if(pHits.length || scoreGalaxy(gm, qLow, qNorm) > 0){
        matchedGalIds.add(gm.g.id);
        topHubId = gm.g.id;
      }
    }
    lastResult = {
      scope: 'local',
      galaxyId: gm ? gm.g.id : null,
      galaxies: matchedGalIds.size && gm ? [{ gm, score: 10 }] : [],
      planets: pHits,
      globalMatchCount: globalGals.length
    };
  } else {
    const pHits = [];
    globalGals.forEach((x, idx) => {
      matchedGalIds.add(x.gm.g.id);
      if(idx === 0) topHubId = x.gm.g.id;
      for(const pm of x.gm.planets){
        const sc = scorePlanet(pm, qLow, qNorm);
        if(sc > 0){
          matchedPlanetKeys.add(pm.key);
          pHits.push({ pm, score: sc });
        }
      }
    });
    pHits.sort((a, b) => b.score - a.score);
    lastResult = {
      scope: 'global',
      galaxyId: topHubId || activeGalaxyId,
      galaxies: globalGals,
      planets: pHits,
      globalMatchCount: globalGals.length
    };
  }

  syncControls();
  updateHubPill();
  if(netOpen){
    if(scope === 'global' && topHubId){
      drill = { level: 1, galId: topHubId, planetKey: null, projectIdx: null };
    } else if(scope === 'local' && activeGalaxyId){
      drill = { level: 1, galId: activeGalaxyId, planetKey: null, projectIdx: null };
    }
    layoutNetNodes();
    renderInspector();
  }
  return lastResult;
}

function setQuery(q){
  query = (q || '').trim();
  const ms = $('#miniNetInput'); if(ms && ms.value !== query) ms.value = query;
  const ns = $('#nvSearch'); if(ns && ns.value !== query) ns.value = query;
  return runFilter();
}

function setScope(nextScope){
  scope = nextScope === 'global' ? 'global' : 'local';
  return runFilter();
}

function toggleGalacticSearch(){
  return setScope(scope === 'global' ? 'local' : 'global');
}

function toggleBgLines(force){
  bgLinesOn = typeof force === 'boolean' ? force : !bgLinesOn;
  syncControls();
  return bgLinesOn;
}

function selectGalaxy(galId, alsoFly){
  manualGalaxyId = galId || null;
  if(!galMeta.length) buildGraph();
  const gm = galMeta.find(x => x.g.id === galId);
  if(gm){
    drill = { level: 1, galId: gm.g.id, planetKey: null, projectIdx: null };
    if(alsoFly){
      const gApi = G();
      if(gApi && gApi.flyToGalaxy) gApi.flyToGalaxy(gm.g);
    }
  }
  runFilter();
  if(netOpen){ renderQuickChips(); layoutNetNodes(); renderInspector(); }
}

function syncControls(){
  const gBtn1 = $('#netScopeBtn'), gBtn2 = $('#nvScopeBtn');
  const isGlobal = scope === 'global';
  [gBtn1, gBtn2].forEach(b => {
    if(!b) return;
    b.setAttribute('aria-pressed', isGlobal ? 'true' : 'false');
    b.classList.toggle('on', isGlobal);
    b.textContent = isGlobal ? '🌌 Galactic Search: AN' : '⚡ Lokal · Galactic Search';
  });
  const bg1 = $('#netBgBtn'), bg2 = $('#nvBgBtn');
  [bg1, bg2].forEach(b => {
    if(!b) return;
    b.setAttribute('aria-pressed', bgLinesOn ? 'true' : 'false');
    b.classList.toggle('on', bgLinesOn);
    b.textContent = bgLinesOn ? '🧠 Linien: An' : '🧠 Linien: Aus';
  });
}

function updateHubPill(){
  const pill = $('#netHubPill');
  if(!pill) return;
  if(!query){
    pill.hidden = true;
    return;
  }
  const curGm = galMeta.find(x => x.g.id === activeGalaxyId);
  const hitCount = scope === 'local' ? lastResult.planets.length : lastResult.galaxies.length;
  pill.hidden = false;
  if(hitCount > 0){
    const label = scope === 'local'
      ? '⚡ Lokal (' + esc(curGm ? curGm.g.short : '') + '): <b>' + hitCount + ' Planeten</b> zu „' + esc(query) + '“'
      : '🌌 Galactic Search: <b>' + hitCount + ' Galaxien</b> · ' + lastResult.planets.length + ' Planeten zu „' + esc(query) + '“';
    pill.innerHTML = '<span>' + label + '</span>' +
      '<button type="button" id="nhOpenNet">🕸️ 3-Ebenen-Netz</button>' +
      (scope === 'local' ? '<button type="button" id="nhGoGlobal">🌌 Global</button>' : '<button type="button" id="nhGoLocal">⚡ Lokal</button>');
  } else {
    pill.innerHTML = '<span>Kein direkter Treffer zu „' + esc(query) + '“' +
      (scope === 'local' && lastResult.globalMatchCount ? ' · Global: ' + lastResult.globalMatchCount : '') + '</span>' +
      '<button type="button" id="nhOpenNet">🔍 Ähnliche &amp; Wikipedia</button>' +
      (scope === 'local' && lastResult.globalMatchCount ? '<button type="button" id="nhGoGlobal">🌌 Galactic Search</button>' : '');
  }
  const bOpen = $('#nhOpenNet'); if(bOpen) bOpen.onclick = () => openNetworkView();
  const bGlob = $('#nhGoGlobal'); if(bGlob) bGlob.onclick = () => setScope('global');
  const bLoc = $('#nhGoLocal'); if(bLoc) bLoc.onclick = () => setScope('local');
}

// ---------- 1. Dezenter Neural-Layer im 3D-Weltraum (ohne Label-Überladung) ----------
function drawSpaceLinks(ctx, project, b, cam, W, H){
  if(!bgLinesOn) return; // Punkt 5: einfacher Ausschalter spart sofort Renderzeit
  if(!galMeta.length) buildGraph();
  const now = performance.now() * 0.001;
  const hasQ = query.length > 0;
  ctx.save();
  ctx.lineCap = 'round';

  if(scope === 'local'){
    // Punkt 4: energiesparend – im Lokal-Modus nur Verbindungen rund um das aktive Universum zeichnen
    const curG = getCurrentGalaxy();
    const curId = curG ? curG.id : null;
    if(curId){
      const curIdx = galMeta.findIndex(m => m.g.id === curId);
      for(let i = 0; i < globalEdges.length; i++){
        const e = globalEdges[i];
        if(e.a !== curIdx && e.b !== curIdx) continue;
        const ga = galMeta[e.a].g, gb = galMeta[e.b].g;
        const pa = project(ga.center, b, cam), pb = project(gb.center, b, cam);
        if(!pa || !pb) continue;
        const active = hasQ && matchedGalIds.has(curId);
        ctx.strokeStyle = active ? '#7dd3fc' : ga.color;
        ctx.globalAlpha = active ? 0.36 : 0.1;
        ctx.lineWidth = active ? 1.5 : 0.8;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      }
      // Subtile Planeten-Verbindungen im aktuellen Sonnensystem
      const gm = galMeta[curIdx];
      const lEdges = localEdgesByGal.get(curId) || [];
      if(gm && lEdges.length){
        for(let i = 0; i < lEdges.length; i++){
          const e = lEdges[i];
          const pA = gm.planets[e.a], pB = gm.planets[e.b];
          if(!pA || !pB || !pA.planet || !pB.planet || !pA.planet.pos || !pB.planet.pos) continue;
          const pa = project(pA.planet.pos, b, cam), pb = project(pB.planet.pos, b, cam);
          if(!pa || !pb) continue;
          if((pa.x < -80 && pb.x < -80) || (pa.x > W + 80 && pb.x > W + 80)) continue;
          const hitA = matchedPlanetKeys.has(pA.key), hitB = matchedPlanetKeys.has(pB.key);
          const active = hasQ && (hitA || hitB);
          ctx.strokeStyle = active ? '#fde68a' : gm.g.color;
          ctx.globalAlpha = active ? (hitA && hitB ? 0.72 : 0.32) : hasQ ? 0.05 : 0.14;
          ctx.lineWidth = active ? 1.9 : 0.9;
          ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
        }
      }
    }
    ctx.restore();
    return;
  }

  // Global / Galactic Search: leuchtet über alle Galaxien
  for(let i = 0; i < globalEdges.length; i++){
    const e = globalEdges[i];
    const ga = galMeta[e.a].g, gb = galMeta[e.b].g;
    const pa = project(ga.center, b, cam), pb = project(gb.center, b, cam);
    if(!pa || !pb) continue;
    if((pa.x < -120 && pb.x < -120) || (pa.x > W + 120 && pb.x > W + 120)) continue;
    const hitA = matchedGalIds.has(ga.id), hitB = matchedGalIds.has(gb.id);
    const active = hasQ && (hitA && hitB);
    const partial = hasQ && (hitA || hitB);
    ctx.strokeStyle = active ? '#7dd3fc' : ga.color;
    ctx.globalAlpha = active ? (0.5 + e.weight * 0.42) : partial ? 0.22 : hasQ ? 0.04 : (0.08 + e.weight * 0.1);
    ctx.lineWidth = active ? (1.8 + e.weight * 2.3) : (0.7 + e.weight * 0.8);
    ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    if(active || (!hasQ && i < 12)){
      const t = (now * (0.28 + e.weight * 0.35) + i * 0.17) % 1;
      ctx.globalAlpha = active ? 0.95 : 0.3;
      ctx.fillStyle = active ? '#fde68a' : '#7dd3fc';
      ctx.beginPath();
      ctx.arc(pa.x + (pb.x - pa.x) * t, pa.y + (pb.y - pa.y) * t, active ? 3.2 : 1.7, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- 2. 2-Klick Wikipedia-Abfrage (streng NUR auf expliziten Klick!) ----------
async function fetchWikipedia(term){
  const q = String(term || '').trim();
  if(!q) return { ok: false, error: 'Bitte zuerst einen Begriff eingeben.' };
  const key = low(q);
  if(wikiCache.has(key)) return wikiCache.get(key);
  try {
    const res = await fetch('https://de.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(q), {
      headers: { 'Accept': 'application/json' }
    });
    if(res.ok){
      const data = await res.json();
      const out = {
        ok: true,
        title: data.title || q,
        extract: shortText(data.extract || 'Keine Kurzfassung verfügbar.', 280),
        url: (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) || ('https://de.wikipedia.org/wiki/' + encodeURIComponent(q))
      };
      wikiCache.set(key, out);
      return out;
    }
    // Fallback: Opensearch bei Tippfehler/anderer Schreibweise
    const os = await fetch('https://de.wikipedia.org/w/api.php?action=opensearch&search=' + encodeURIComponent(q) + '&limit=3&format=json&origin=*');
    if(os.ok){
      const arr = await os.json();
      if(Array.isArray(arr) && arr[1] && arr[1].length){
        const out = {
          ok: true,
          title: arr[1][0],
          extract: shortText((arr[2] && arr[2][0]) || ('Passende Wikipedia-Begriffe: ' + arr[1].join(', ')), 240),
          url: (arr[3] && arr[3][0]) || ('https://de.wikipedia.org/wiki/' + encodeURIComponent(arr[1][0]))
        };
        wikiCache.set(key, out);
        return out;
      }
    }
    return { ok: false, error: 'Kein passender Wikipedia-Artikel zu „' + q + '“ gefunden.' };
  } catch(err){
    return { ok: false, error: 'Wikipedia derzeit nicht erreichbar (offline oder blockiert).' };
  }
}

// ---------- 3. Lokaler Knoten-Entwurf (Session-only, kein Remote-Write) ----------
function createDraftNode(opts){
  const title = String(opts && opts.title || '').trim();
  const desc = String(opts && opts.desc || '').trim();
  const galId = (opts && opts.galId) || activeGalaxyId || 'mayadevi';
  const tagsRaw = String(opts && opts.tags || '').split(',').map(s => s.trim()).filter(Boolean);
  if(!title) return null;
  const draft = {
    id: 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    galId,
    title,
    desc: desc || ('Lokaler Konzept-Knoten in ' + galId + '.'),
    tags: tagsRaw.length ? tagsRaw : extractAutoKeywords(title + ' ' + desc, 4)
  };
  localDrafts.push(draft);
  saveDrafts();
  buildGraph();
  manualGalaxyId = galId;
  query = draft.title;
  const ms = $('#miniNetInput'); if(ms) ms.value = query;
  const ns = $('#nvSearch'); if(ns) ns.value = query;
  runFilter();
  drill = { level: 2, galId, planetKey: galId + '::draft::' + draft.id, projectIdx: null };
  if(netOpen){ layoutNetNodes(); renderInspector(); }
  return draft;
}

function removeDraftNode(draftId){
  localDrafts = localDrafts.filter(d => d.id !== draftId);
  saveDrafts();
  buildGraph();
  drill = { level: 1, galId: activeGalaxyId, planetKey: null, projectIdx: null };
  runFilter();
}

// ---------- 4. Zoom-Out & 3-Ebenen Netzwerk-Ansicht ----------
function renderQuickChips(){
  const box = $('#nvQuick');
  if(!box) return;
  const isMaya = activeGalaxyId === 'mayadevi';
  const curGm = galMeta.find(x => x.g.id === activeGalaxyId);
  const chips = isMaya
    ? MAYA_QUICK_CHIPS
    : (curGm && curGm.curatedTags.length >= 4 ? curGm.curatedTags.slice(0, 8) : DEFAULT_QUICK_CHIPS);
  box.innerHTML = chips.map((k, idx) =>
    '<button type="button" class="hgPill' + (low(query) === low(k) ? ' on' : '') + (isMaya && idx === 0 ? ' nvPromoChip' : '') + '" data-nk="' + esc(k) + '">' + esc(k) + '</button>'
  ).join('');
  box.querySelectorAll('[data-nk]').forEach(b => b.onclick = () => {
    setQuery(b.dataset.nk);
    renderQuickChips();
  });
}

function openNetworkView(opts){
  if(!galMeta.length) buildGraph();
  if(opts && opts.galaxyId) manualGalaxyId = opts.galaxyId;
  if(opts && opts.scope) scope = opts.scope;
  let sh = $('#netViewShell');
  if(!sh){
    sh = document.createElement('section');
    sh.id = 'netViewShell';
    sh.setAttribute('aria-label', 'Stichwort-Filter & Neurales Projektnetzwerk');
    sh.innerHTML =
      '<header class="nvBar">' +
        '<div class="nvLeft">' +
          '<b>🕸️ Neurales Projektnetzwerk</b>' +
          '<select id="nvGalSelect" aria-label="Aktives Universum wählen"></select>' +
          '<input id="nvSearch" type="search" placeholder="Stichwort filtern (z. B. Marketing, Holding, KI) …">' +
        '</div>' +
        '<div class="nvRight">' +
          '<button type="button" class="nvToggleBtn" id="nvScopeBtn" aria-pressed="false">⚡ Lokal · Galactic Search</button>' +
          '<button type="button" class="nvToggleBtn on" id="nvBgBtn" aria-pressed="true">🧠 Linien: An</button>' +
          '<button type="button" class="hgPill nvDemoBtn" id="nvMayaDemo" title="Prototyp: Maya Devi Holding mit Stichwort Marketing">★ Maya Devi: Marketing</button>' +
          '<button type="button" class="tapBtn" id="nvClose">✕ Zurück</button>' +
        '</div>' +
        '<div class="nvQuickRow"><span class="nvQuickLabel">Stichwörter:</span><div class="nvQuick" id="nvQuick"></div></div>' +
      '</header>' +
      '<div class="nvMain">' +
        '<div class="nvCanvasWrap"><canvas id="nvCanvas"></canvas><div class="nvLegend" id="nvLegend"></div></div>' +
        '<aside id="nvInfo" class="nvInfo"></aside>' +
      '</div>';
    document.body.appendChild(sh);
    $('#nvClose').onclick = closeNetworkView;
    $('#nvSearch').oninput = e => { setQuery(e.target.value); renderQuickChips(); };
    $('#nvScopeBtn').onclick = () => toggleGalacticSearch();
    $('#nvBgBtn').onclick = () => { toggleBgLines(); };
    $('#nvMayaDemo').onclick = () => {
      scope = 'local';
      selectGalaxy('mayadevi', false);
      setQuery('Marketing');
      renderQuickChips();
    };
    $('#nvGalSelect').onchange = e => selectGalaxy(e.target.value, false);
    $('#nvCanvas').addEventListener('click', onNetClick);
  }
  const sel = $('#nvGalSelect');
  sel.innerHTML = galMeta.map(m => '<option value="' + esc(m.g.id) + '">' + esc(m.g.short) + '</option>').join('');
  const curG = getCurrentGalaxy();
  activeGalaxyId = curG ? curG.id : (galMeta[0] && galMeta[0].g.id);
  sel.value = activeGalaxyId;
  if(!drill.galId || drill.galId !== activeGalaxyId){
    drill = { level: 1, galId: activeGalaxyId, planetKey: null, projectIdx: null };
  }
  if(opts && typeof opts.query === 'string') setQuery(opts.query);
  else runFilter();
  $('#nvSearch').value = query;
  sh.hidden = false;
  netOpen = true;
  renderQuickChips();
  syncControls();
  layoutNetNodes();
  renderInspector();
  renderNetLoop();
}

function closeNetworkView(){
  netOpen = false;
  cancelAnimationFrame(netRaf);
  const sh = $('#netViewShell');
  if(sh) sh.hidden = true;
}

function layoutNetNodes(){
  const cv = $('#nvCanvas'); if(!cv) return;
  const r = cv.getBoundingClientRect();
  const W = Math.max(300, r.width || innerWidth - 320);
  const H = Math.max(240, r.height || innerHeight - 120);
  const cx = W / 2, cy = H / 2;
  const radX = Math.min(W * 0.37, 340), radY = Math.min(H * 0.36, 235);
  netNodes = [];
  netEdges = [];

  if(scope === 'local'){
    const gm = galMeta.find(x => x.g.id === activeGalaxyId) || galMeta[0];
    if(!gm) return;
    // Zentrum: Aktive Galaxie (Ebene 1), Ring: Planeten dieser Galaxie (Ebene 2)
    netNodes.push({
      kind: 'galaxy', id: gm.g.id, galId: gm.g.id, label: gm.g.short,
      color: gm.g.color, x: cx, y: cy, r: 22, isTop: true,
      isMatch: !query || matchedGalIds.has(gm.g.id), gm
    });
    const list = gm.planets;
    list.forEach((pm, i) => {
      const a = (i / Math.max(1, list.length)) * Math.PI * 2 - Math.PI / 2;
      const hit = matchedPlanetKeys.has(pm.key);
      const scale = query ? (hit ? 0.68 : 0.98) : 0.84;
      netNodes.push({
        kind: 'planet', id: pm.key, galId: gm.g.id, planetKey: pm.key,
        label: pm.name, color: pm.color,
        x: cx + Math.cos(a) * radX * scale,
        y: cy + Math.sin(a) * radY * scale,
        r: hit ? 14 : (pm.isLocalDraft ? 12 : 10),
        isTop: false, isMatch: !query || hit, pm
      });
      // Speiche zur Galaxie
      netEdges.push({ a: 0, b: i + 1, weight: hit ? 0.9 : 0.35, active: query ? hit : true });
    });
    const lEdges = localEdgesByGal.get(gm.g.id) || [];
    for(const e of lEdges){
      const hitA = matchedPlanetKeys.has(gm.planets[e.a].key);
      const hitB = matchedPlanetKeys.has(gm.planets[e.b].key);
      netEdges.push({ a: e.a + 1, b: e.b + 1, weight: e.weight, active: query ? (hitA && hitB) : false });
    }
    const leg = $('#nvLegend');
    if(leg) leg.textContent = '⚡ Lokal (energiesparend): ' + gm.g.short + ' · ' + list.length + ' Planeten · 3-Ebenen-Drilldown';
  } else {
    // Global / Galactic Search: alle Galaxien
    netNodes = galMeta.map((gm, i) => {
      const isTop = topHubId && gm.g.id === topHubId;
      const isMatch = !query || matchedGalIds.has(gm.g.id);
      const a = (i / Math.max(1, galMeta.length)) * Math.PI * 2 - Math.PI / 2;
      const scale = isTop ? 0 : (query && isMatch ? 0.56 : 0.94);
      return {
        kind: 'galaxy', id: gm.g.id, galId: gm.g.id, label: gm.g.short,
        color: gm.g.color,
        x: cx + Math.cos(a) * radX * scale,
        y: cy + Math.sin(a) * radY * scale,
        r: isTop ? 20 : (query && isMatch ? 13 : 8.5),
        isTop, isMatch, gm
      };
    });
    netEdges = globalEdges.map(e => {
      const hitA = matchedGalIds.has(galMeta[e.a].g.id);
      const hitB = matchedGalIds.has(galMeta[e.b].g.id);
      return { a: e.a, b: e.b, weight: e.weight, active: query ? (hitA && hitB) : false };
    });
    const leg = $('#nvLegend');
    if(leg) leg.textContent = '🌌 Galactic Search: Alle ' + galMeta.length + ' Galaxien · ' + (query ? lastResult.galaxies.length + ' Treffer' : 'globales Netz');
  }
}

function onNetClick(e){
  const cv = $('#nvCanvas'); if(!cv) return;
  const r = cv.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  let best = null, bd = 28;
  for(const n of netNodes){
    const d = Math.hypot(n.x - x, n.y - y);
    if(d < bd){ bd = d; best = n; }
  }
  if(!best) return;
  if(best.kind === 'galaxy'){
    drill = { level: 1, galId: best.galId, planetKey: null, projectIdx: null };
  } else if(best.kind === 'planet'){
    drill = { level: 2, galId: best.galId, planetKey: best.planetKey, projectIdx: null };
  }
  renderInspector();
}

function renderInspector(){
  const box = $('#nvInfo'); if(!box) return;
  const hasQ = query.length > 0;
  const totalHits = scope === 'local' ? lastResult.planets.length : lastResult.galaxies.length;

  // Punkt 2: Kein Match -> Ähnliche Knoten + 2-Klick-Wikipedia + Lokaler Knoten-Entwurf
  if(hasQ && totalHits === 0){
    const similar = findSimilarNodes(query, 5);
    const cachedWiki = wikiCache.get(low(query));
    const galOptions = galMeta.map(m => '<option value="' + esc(m.g.id) + '"' + (m.g.id === activeGalaxyId ? ' selected' : '') + '>' + esc(m.g.short) + '</option>').join('');
    box.innerHTML =
      '<p class="v73Kick" style="color:#fbbf24">Kein direkter Treffer (' + (scope === 'local' ? 'Lokal' : 'Global') + ')</p>' +
      '<h3>„' + esc(query) + '“</h3>' +
      (scope === 'local' && lastResult.globalMatchCount > 0
        ? '<p class="sub">Im aktuellen Universum nicht gefunden – aber <b>' + lastResult.globalMatchCount + ' Galaxien</b> passen global.</p>' +
          '<p><button type="button" class="tapBtn" id="nvSwitchGlobal">🌌 Galactic Search aktivieren (' + lastResult.globalMatchCount + ')</button></p>'
        : '<p class="sub">Kein direkter Knoten gefunden. Hier sind ähnliche Knoten, 2-Klick-Wikipedia und ein lokaler Entwurf:</p>') +
      '<h4 class="nvSubHead">Ähnliche Knoten (' + similar.length + ')</h4>' +
      '<div class="nvLinks">' + (similar.length
        ? similar.map((s, idx) =>
            '<button type="button" class="nvLinkRow" data-sim="' + idx + '">' +
              '<b style="color:' + esc(s.color) + '">' + esc(s.title) + '</b>' +
              '<small>' + esc(s.sub) + '</small>' +
            '</button>'
          ).join('')
        : '<p class="sub">Keine eng verwandten Knoten vorhanden.</p>') + '</div>' +
      '<div class="nvBox" id="nvWikiBox">' +
        '<h4 class="nvSubHead" style="margin-top:0">🌐 Wikipedia-Wissen (2-Klick)</h4>' +
        '<p class="nvNote">Datenschutz-Hinweis: Erst nach deinem Klick wird eine Anfrage an <b>de.wikipedia.org</b> gesendet.</p>' +
        '<button type="button" class="tapBtn" id="nvWikiBtn">🌐 Wikipedia-Wissen zu „' + esc(query) + '“ laden</button>' +
        '<div id="nvWikiOut">' + (cachedWiki ? renderWikiHtml(cachedWiki) : '') + '</div>' +
      '</div>' +
      '<div class="nvBox" id="nvDraftBox">' +
        '<h4 class="nvSubHead" style="margin-top:0">➕ Neuen Knoten vorschlagen (lokaler Entwurf)</h4>' +
        '<p class="nvNote">Nur lokal in dieser Sitzung gespeichert – keine Veröffentlichung.</p>' +
        '<form id="nvDraftForm" class="nvDraftForm">' +
          '<input id="nvDraftTitle" type="text" required placeholder="Knoten-Titel" value="' + esc(query) + '">' +
          '<input id="nvDraftDesc" type="text" placeholder="Kurzer Satz (1–2 Zeilen)">' +
          '<input id="nvDraftTags" type="text" placeholder="Stichwörter (kommagetrennt)" value="' + esc(query) + '">' +
          '<select id="nvDraftGal" aria-label="Ziel-Galaxie">' + galOptions + '</select>' +
          '<button type="submit" class="tapBtn">✨ Lokalen Entwurf anlegen</button>' +
        '</form>' +
      '</div>';

    const sw = $('#nvSwitchGlobal');
    if(sw) sw.onclick = () => setScope('global');
    box.querySelectorAll('[data-sim]').forEach(b => b.onclick = () => {
      const item = similar[+b.dataset.sim];
      if(!item) return;
      manualGalaxyId = item.galId;
      query = '';
      const ms = $('#miniNetInput'); if(ms) ms.value = '';
      const ns = $('#nvSearch'); if(ns) ns.value = '';
      drill = item.kind === 'planet'
        ? { level: 2, galId: item.galId, planetKey: item.planetKey, projectIdx: null }
        : { level: 1, galId: item.galId, planetKey: null, projectIdx: null };
      runFilter();
    });
    const wb = $('#nvWikiBtn');
    if(wb) wb.onclick = async () => {
      wb.disabled = true;
      wb.textContent = '⏳ Lade von de.wikipedia.org …';
      const res = await fetchWikipedia(query);
      const out = $('#nvWikiOut');
      if(out) out.innerHTML = renderWikiHtml(res);
      wb.disabled = false;
      wb.textContent = '🌐 Erneut von Wikipedia laden';
    };
    const df = $('#nvDraftForm');
    if(df) df.onsubmit = ev => {
      ev.preventDefault();
      createDraftNode({
        title: $('#nvDraftTitle').value,
        desc: $('#nvDraftDesc').value,
        tags: $('#nvDraftTags').value,
        galId: $('#nvDraftGal').value
      });
    };
    return;
  }

  // Punkt 3: 3-Ebenen-Drilldown (1 Galaxie -> 2 Planet -> 3 kurzes Projekt/Text)
  const gm = galMeta.find(x => x.g.id === (drill.galId || activeGalaxyId)) || galMeta[0];
  if(!gm) return;
  const pm = drill.planetKey ? gm.planets.find(p => p.key === drill.planetKey) : null;
  const proj = (pm && drill.projectIdx != null) ? pm.projects[drill.projectIdx] : null;

  const crumb =
    '<nav class="nvCrumb" aria-label="3-Ebenen-Navigation">' +
      '<button type="button" class="' + (drill.level === 1 ? 'on' : '') + '" id="ncL1">1 · ' + esc(gm.g.short) + '</button>' +
      (pm ? '<span>›</span><button type="button" class="' + (drill.level === 2 ? 'on' : '') + '" id="ncL2">2 · ' + esc(pm.name) + '</button>' : '') +
      (proj ? '<span>›</span><button type="button" class="on" id="ncL3">3 · Projekt</button>' : '') +
    '</nav>';

  if(drill.level === 3 && pm && proj){
    box.innerHTML = crumb +
      '<p class="v73Kick" style="color:' + esc(pm.color) + '">Ebene 3 · Kurzes Projekt / Text' + (pm.isLocalDraft ? ' · LOKALER ENTWURF' : '') + '</p>' +
      '<h3>' + esc(proj.title) + '</h3>' +
      '<p class="nvShortCopy">' + esc(proj.text) + '</p>' +
      '<div class="nvActionRow">' +
        (pm.planet ? '<button type="button" class="tapBtn" id="nvFlyPlanet">🚀 Anfliegen</button>' : '') +
        (proj.link ? '<a class="tapBtn nvLinkA" href="' + esc(proj.link) + '" target="_blank" rel="noopener noreferrer">🌐 Webseite öffnen</a>' : '') +
        '<button type="button" class="hgPill" id="nvBackL2">← Ebene 2 (Planet)</button>' +
      '</div>';
    $('#ncL1').onclick = () => { drill = { level: 1, galId: gm.g.id, planetKey: null, projectIdx: null }; renderInspector(); };
    if($('#ncL2')) $('#ncL2').onclick = () => { drill = { level: 2, galId: gm.g.id, planetKey: pm.key, projectIdx: null }; renderInspector(); };
    if($('#nvBackL2')) $('#nvBackL2').onclick = () => { drill = { level: 2, galId: gm.g.id, planetKey: pm.key, projectIdx: null }; renderInspector(); };
    if($('#nvFlyPlanet') && pm.planet) $('#nvFlyPlanet').onclick = () => { closeNetworkView(); const gApi = G(); if(gApi) gApi.flyToPlanet(pm.planet); };
    return;
  }

  if(drill.level === 2 && pm){
    box.innerHTML = crumb +
      '<p class="v73Kick" style="color:' + esc(pm.color) + '">Ebene 2 · Planet' + (pm.isLocalDraft ? ' · LOKALER ENTWURF' : '') + '</p>' +
      '<h3>' + esc(pm.name) + '</h3>' +
      '<p class="sub">' + esc(pm.desc) + '</p>' +
      '<div class="nvActionRow">' +
        (pm.planet ? '<button type="button" class="tapBtn" id="nvFlyPlanet">🚀 Planet anfliegen</button>' : '') +
        (pm.url ? '<a class="tapBtn nvLinkA" href="' + esc(pm.url) + '" target="_blank" rel="noopener noreferrer">🌐 Webseite</a>' : '') +
        (pm.isLocalDraft ? '<button type="button" class="hgPill" id="nvDelDraft">🗑 Entwurf löschen</button>' : '') +
      '</div>' +
      '<div class="nvTags">' +
        pm.curatedTags.slice(0, 5).map(t => '<button type="button" class="nvTagBtn curated" data-tag="' + esc(t) + '">★ ' + esc(t) + '</button>').join('') +
        pm.autoTags.slice(0, 5).map(t => '<button type="button" class="nvTagBtn auto" data-tag="' + esc(t) + '">#' + esc(t) + '</button>').join('') +
      '</div>' +
      '<h4 class="nvSubHead">Ebene 3 · Projekte &amp; Kurztexte (' + pm.projects.length + ')</h4>' +
      '<div class="nvLinks">' + pm.projects.map((pr, idx) =>
        '<button type="button" class="nvLinkRow" data-pr="' + idx + '">' +
          '<b>' + esc(pr.title) + '</b>' +
          '<small>' + esc(shortText(pr.text, 92)) + '</small>' +
        '</button>'
      ).join('') + '</div>';
    $('#ncL1').onclick = () => { drill = { level: 1, galId: gm.g.id, planetKey: null, projectIdx: null }; renderInspector(); };
    if($('#nvFlyPlanet') && pm.planet) $('#nvFlyPlanet').onclick = () => { closeNetworkView(); const gApi = G(); if(gApi) gApi.flyToPlanet(pm.planet); };
    if($('#nvDelDraft') && pm.draftId) $('#nvDelDraft').onclick = () => removeDraftNode(pm.draftId);
    box.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => {
      drill = { level: 3, galId: gm.g.id, planetKey: pm.key, projectIdx: +b.dataset.pr };
      renderInspector();
    });
    box.querySelectorAll('[data-tag]').forEach(b => b.onclick = () => { setQuery(b.dataset.tag); renderQuickChips(); });
    return;
  }

  // Ebene 1: Galaxie
  const planetsSorted = gm.planets.slice().sort((a, b) => {
    const ha = matchedPlanetKeys.has(a.key) ? 1 : 0;
    const hb = matchedPlanetKeys.has(b.key) ? 1 : 0;
    return hb - ha;
  });
  const matchingCount = planetsSorted.filter(p => matchedPlanetKeys.has(p.key)).length;
  box.innerHTML = crumb +
    '<p class="v73Kick" style="color:' + esc(gm.g.color) + '">Ebene 1 · Galaxie' + (scope === 'local' ? ' (Lokal)' : ' (Galactic Search)') + '</p>' +
    '<h3>' + esc(gm.g.name) + '</h3>' +
    '<p class="sub">' + esc(shortText(gm.g.desc, 150)) + '</p>' +
    '<div class="nvActionRow"><button type="button" class="tapBtn" id="nvZoomGal">🚀 Galaxie anfliegen</button></div>' +
    '<div class="nvTags">' +
      gm.curatedTags.slice(0, 6).map(t => '<button type="button" class="nvTagBtn curated" data-tag="' + esc(t) + '">★ ' + esc(t) + '</button>').join('') +
      gm.autoTags.slice(0, 5).map(t => '<button type="button" class="nvTagBtn auto" data-tag="' + esc(t) + '">#' + esc(t) + '</button>').join('') +
    '</div>' +
    '<h4 class="nvSubHead">Ebene 2 · Planeten (' + (hasQ ? matchingCount + ' Treffer / ' : '') + planetsSorted.length + ')</h4>' +
    '<div class="nvLinks">' + planetsSorted.map(p => {
      const hit = hasQ && matchedPlanetKeys.has(p.key);
      return '<button type="button" class="nvLinkRow' + (hit ? ' hit' : '') + '" data-pk="' + esc(p.key) + '">' +
        '<b style="color:' + esc(p.color) + '">' + (hit ? '⚡ ' : '') + esc(p.name) + (p.isLocalDraft ? ' [ENTWURF]' : '') + '</b>' +
        '<small>' + esc(shortText(p.desc, 84)) + '</small>' +
      '</button>';
    }).join('') + '</div>';

  $('#nvZoomGal').onclick = () => { closeNetworkView(); const gApi = G(); if(gApi) gApi.flyToGalaxy(gm.g); };
  box.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => {
    drill = { level: 2, galId: gm.g.id, planetKey: b.dataset.pk, projectIdx: null };
    renderInspector();
  });
  box.querySelectorAll('[data-tag]').forEach(b => b.onclick = () => { setQuery(b.dataset.tag); renderQuickChips(); });
}

function renderWikiHtml(res){
  if(!res) return '';
  if(!res.ok) return '<p class="nvNote" style="color:#fca5a5">' + esc(res.error) + '</p>';
  return '<div class="nvWikiCard"><b>' + esc(res.title) + '</b><p>' + esc(res.extract) + '</p>' +
    '<a href="' + esc(res.url) + '" target="_blank" rel="noopener noreferrer">Auf de.wikipedia.org öffnen ↗</a></div>';
}

// ---------- 5. Canvas-Loop der Netzwerk-Ansicht (kollisionsfreie Labels, kein Clutter) ----------
function renderNetLoop(){
  if(!netOpen) return;
  netRaf = requestAnimationFrame(renderNetLoop);
  if(document.hidden) return;
  const cv = $('#nvCanvas'); if(!cv) return;
  const r = cv.getBoundingClientRect();
  const W = Math.max(300, Math.round(r.width)), H = Math.max(240, Math.round(r.height));
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  if(cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)){
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    layoutNetNodes();
  }
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = '#02030a'; c.fillRect(0, 0, W, H);
  const now = performance.now() * 0.001;
  const hasQ = query.length > 0;

  // Verbindungen zeichnen (nur wenn Hintergrund-Linien aktiv ODER aktive Suche)
  if(bgLinesOn || hasQ){
    for(let i = 0; i < netEdges.length; i++){
      const e = netEdges[i];
      const na = netNodes[e.a], nb = netNodes[e.b];
      if(!na || !nb) continue;
      if(!bgLinesOn && !e.active) continue;
      c.strokeStyle = e.active ? '#7dd3fc' : na.color;
      c.globalAlpha = e.active ? (0.55 + e.weight * 0.4) : hasQ ? 0.06 : (0.14 + e.weight * 0.18);
      c.lineWidth = e.active ? (1.8 + e.weight * 2.2) : (0.8 + e.weight * 0.9);
      c.beginPath(); c.moveTo(na.x, na.y); c.lineTo(nb.x, nb.y); c.stroke();
      if(e.active || (!hasQ && bgLinesOn && i < 12)){
        const t = (now * (0.28 + e.weight * 0.36) + i * 0.13) % 1;
        c.globalAlpha = e.active ? 0.95 : 0.35;
        c.fillStyle = e.active ? '#fde68a' : '#7dd3fc';
        c.beginPath(); c.arc(na.x + (nb.x - na.x) * t, na.y + (nb.y - na.y) * t, e.active ? 3 : 1.7, 0, 7); c.fill();
      }
    }
  }
  c.globalAlpha = 1;

  // Knoten + kollisionsgeprüfte Labels (keine Überlappung)
  c.font = '600 11px system-ui,sans-serif'; c.textAlign = 'center';
  const placedLabels = [];
  for(const n of netNodes){
    const sel = (n.kind === 'planet' && drill.planetKey === n.planetKey) || (n.kind === 'galaxy' && drill.level === 1 && drill.galId === n.galId);
    const dim = hasQ && !n.isMatch;
    c.globalAlpha = dim ? 0.25 : 1;
    if(n.isTop || (hasQ && n.isMatch) || sel){
      const gr = c.createRadialGradient(n.x, n.y, 2, n.x, n.y, n.r * 2.4);
      gr.addColorStop(0, n.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr; c.beginPath(); c.arc(n.x, n.y, n.r * 2.4, 0, 7); c.fill();
    }
    c.fillStyle = n.color;
    c.beginPath(); c.arc(n.x, n.y, n.r, 0, 7); c.fill();
    c.strokeStyle = sel ? '#fde68a' : '#ffffff'; c.lineWidth = (n.isTop || sel) ? 2.2 : 1; c.stroke();

    const lbl = n.label.length > 22 ? n.label.slice(0, 21) + '…' : n.label;
    const lw = c.measureText(lbl).width + 8;
    const lx = n.x - lw / 2, ly = n.y + n.r + 4, lh = 14;
    const collides = placedLabels.some(b => !(lx + lw < b.x || lx > b.x + b.w || ly + lh < b.y || ly > b.y + b.h));
    if(!collides || n.isTop || sel || (hasQ && n.isMatch)){
      placedLabels.push({ x: lx, y: ly, w: lw, h: lh });
      c.fillStyle = (n.isTop || sel) ? '#fde68a' : '#f1f5f9';
      c.fillText(lbl, n.x, ly + 10);
    }
  }
  c.globalAlpha = 1;
}

// ---------- 6. Mini-Suchleiste, Galactic-Search- & Linien-Toggle in Top-Bar ----------
function mountMiniSearch(){
  const tb = $('#topBtns');
  if(!tb || $('#miniNetWrap')) return;
  const wrap = document.createElement('div');
  wrap.id = 'miniNetWrap';
  wrap.innerHTML =
    '<input id="miniNetInput" type="search" placeholder="Filter (z. B. Marketing, KI …)" aria-label="Stichwort-Filter für Projekt-Netzwerk">' +
    '<button type="button" id="netScopeBtn" aria-pressed="false" title="Standard: Lokal im aktuellen Universum (energiesparend). Aktiv: Galactic Search über alle Galaxien.">⚡ Lokal · Galactic Search</button>' +
    '<button type="button" id="netBgBtn" class="on" aria-pressed="true" title="Dezente Hintergrund-Verknüpfungen ein-/ausschalten">🧠 Linien: An</button>' +
    '<button type="button" id="netViewBtn" title="3-Ebenen Projekt-Netzwerk öffnen">🕸️ Netzwerk</button>';
  tb.appendChild(wrap);

  const pill = document.createElement('div');
  pill.id = 'netHubPill';
  pill.className = 'hud';
  pill.hidden = true;
  document.body.appendChild(pill);

  $('#miniNetInput').oninput = e => setQuery(e.target.value);
  $('#miniNetInput').onkeydown = e => { if(e.key === 'Enter') openNetworkView(); };
  $('#netScopeBtn').onclick = () => toggleGalacticSearch();
  $('#netBgBtn').onclick = () => toggleBgLines();
  $('#netViewBtn').onclick = () => openNetworkView();
  syncControls();
}

window.V73Neural = {
  drawSpaceLinks,
  setQuery,
  setScope,
  toggleGalacticSearch,
  toggleBgLines,
  selectGalaxy,
  openNetworkView,
  closeNetworkView,
  createDraftNode,
  removeDraftNode,
  fetchWikipedia,
  getState(){
    return {
      query,
      scope,
      bgLinesOn,
      activeGalaxyId,
      drill: Object.assign({}, drill),
      edgeCount: globalEdges.length,
      localEdgeCount: (localEdgesByGal.get(activeGalaxyId) || []).length,
      matchedGalaxies: [...matchedGalIds],
      matchedPlanets: [...matchedPlanetKeys],
      draftCount: localDrafts.length
    };
  },
  get edgeCount(){ if(!globalEdges.length) buildGraph(); return globalEdges.length; }
};

function init(){
  loadDrafts();
  buildGraph();
  mountMiniSearch();
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
