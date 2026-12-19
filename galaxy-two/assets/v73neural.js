// Galaxy Two v7.3 – Permanentes Neurales Hintergrund-Netzwerk, Mini-Suchleiste & Zoom-Out Netzwerk-Ansicht
// Ultra-leichtgewichtig (vorgeberechneter Graph + gebündelter Canvas-Pass, keine schweren Shader).
(function(){
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const G = () => window.__GALAXY;

// Themen-Tags pro Galaxie für Ähnlichkeits-Gewichtung & Cross-Galaxy-Suche
const TOPIC_MAP = {
  sonnensystem: ['erde','heidelberg','start','sonne','lager','universal','nachhaltigkeit','wissen','wikipedia'],
  brandt: ['marketing','brand','strategie','tools','business','ki','web','kunden','crm'],
  coachings: ['coaching','mindset','führung','klarheit','energie','business','marketing','wissen'],
  universal: ['universal','tools','franchising','business','heidelberg','ki','marketing','nachhaltigkeit'],
  weltvision: ['film','serie','musik','doku','social','media','marketing','storytelling','video','blitzlicht'],
  truestory: ['film','serie','storytelling','doku','media','weltvision'],
  dip: ['politik','ki','bildung','verwaltung','nachhaltigkeit','gemeinwohlökonomie','zukunft'],
  spiel: ['spiel','kids','alisha','rap','musik','heidelberg','universal','kreativ','welt'],
  youtube: ['video','creator','mrbeast','musik','livestream','marketing','film','media','social'],
  wikipedia: ['wissen','wikipedia','lexikon','forschung','geschichte','ki','nachhaltigkeit','bildung'],
  alphabet: ['ki','gemini','marketing','suche','drive','docs','sheets','slides','gmail','tools','business'],
  apple: ['design','tools','musik','tv','media','business','kreativ'],
  spotify: ['musik','audio','podcast','marketing','playlists','alisha','kreativ'],
  netflix: ['film','serie','doku','storytelling','media','video'],
  github: ['code','ki','tools','open-source','web','business','entwicklung'],
  meta: ['marketing','social','video','reels','brand','media','community'],
  amazon: ['commerce','marketing','business','produkte','video'],
  shoppy: ['marketing','commerce','mode','marken','business'],
  greenearth: ['nachhaltigkeit','gemeinwohlökonomie','ökologie','holding','marketing','mikrohaus','erde','zukunft'],
  mayadevi: ['holding','business','solutions','coins','zukunft','marketing','strategie'],
  hdl: ['bewusstsein','weisheit','coaching','gemeinschaft','licht']
};

let edges = [];
let galMeta = [];
let query = '';
let matchedIds = new Set();
let topHubId = null;
let netOpen = false;
let netRaf = 0;
let netNodes = [];
let selectedNode = null;

function buildGraph(){
  const gApi = G();
  const gals = (gApi && gApi.galaxies) || window.GALAXIES || [];
  galMeta = gals.map(g => {
    const base = TOPIC_MAP[g.id] || [];
    const text = (g.name + ' ' + g.short + ' ' + (g.desc || '') + ' ' + (g.planets || []).map(p => p.name + ' ' + (p.desc || '')).join(' ')).toLowerCase();
    const tags = new Set(base);
    ['marketing','ki','film','musik','coaching','wikipedia','nachhaltigkeit','gemeinwohlökonomie','business','tools','kids','video','holding','heidelberg','design','social'].forEach(t => {
      if(text.includes(t)) tags.add(t);
    });
    return { g, tags, text };
  });
  edges = [];
  for(let i = 0; i < galMeta.length; i++){
    for(let j = i + 1; j < galMeta.length; j++){
      const shared = [];
      galMeta[i].tags.forEach(t => { if(galMeta[j].tags.has(t)) shared.push(t); });
      if(shared.length >= 2){
        edges.push({ a: i, b: j, weight: Math.min(1, shared.length / 5), shared });
      }
    }
  }
  edges.sort((x, y) => y.weight - x.weight);
  edges = edges.slice(0, 65); // kompakt & energieeffizient
}

function setQuery(q){
  query = (q || '').trim().toLowerCase();
  matchedIds.clear();
  topHubId = null;
  if(!query){
    updateHubPill();
    return;
  }
  const scored = galMeta.map(m => {
    let score = 0;
    if(m.tags.has(query)) score += 6;
    m.tags.forEach(t => { if(t.includes(query) || query.includes(t)) score += 3; });
    if(m.text.includes(query)) score += 4;
    if(m.g.name.toLowerCase().includes(query)) score += 5;
    return { m, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);

  scored.forEach((x, idx) => {
    matchedIds.add(x.m.g.id);
    if(idx === 0) topHubId = x.m.g.id;
  });
  updateHubPill(scored);
}

function updateHubPill(scored){
  const pill = $('#netHubPill');
  if(!pill) return;
  if(!query || !scored || !scored.length){
    pill.hidden = true;
    return;
  }
  const top = scored[0].m.g;
  pill.hidden = false;
  pill.innerHTML = '<span>⚡ Knotenpunkt: <b style="color:'+esc(top.color)+'">'+esc(top.short)+'</b> ('+scored.length+' Galaxien verknüpft)</span>'+
    '<button type="button" id="nhOpenNet">🕸️ Netzwerk</button><button type="button" id="nhWarp">🚀 Reinzoomen</button>';
  $('#nhOpenNet').onclick = () => openNetworkView();
  $('#nhWarp').onclick = () => { const g = G(); if(g) g.flyToGalaxy(top); };
}

// ---------- 1. Permanenter subtiler Neural-Layer im 3D-Weltraum ----------
function drawSpaceLinks(ctx, project, b, cam, W, H){
  if(!galMeta.length) buildGraph();
  if(!edges.length) return;
  const now = performance.now() * 0.001;
  const hasQ = query.length > 0;
  ctx.save();
  ctx.lineCap = 'round';
  for(let i = 0; i < edges.length; i++){
    const e = edges[i];
    const ga = galMeta[e.a].g, gb = galMeta[e.b].g;
    const pa = project(ga.center, b, cam);
    const pb = project(gb.center, b, cam);
    if(!pa || !pb) continue;
    if((pa.x < -120 && pb.x < -120) || (pa.x > W + 120 && pb.x > W + 120)) continue;
    const hitA = matchedIds.has(ga.id), hitB = matchedIds.has(gb.id);
    const active = hasQ && (hitA && hitB);
    const partial = hasQ && (hitA || hitB);
    const alpha = active ? (0.45 + e.weight * 0.42) : partial ? 0.2 : hasQ ? 0.04 : (0.07 + e.weight * 0.09);
    const lw = active ? (1.6 + e.weight * 2.4) : (0.7 + e.weight * 0.8);
    ctx.strokeStyle = active ? '#7dd3fc' : ga.color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.stroke();
    // Subtiler Daten-Impuls entlang aktiver Verbindungen
    if(active || (!hasQ && i < 14)){
      const t = (now * (0.28 + e.weight * 0.35) + i * 0.17) % 1;
      const px = pa.x + (pb.x - pa.x) * t;
      const py = pa.y + (pb.y - pa.y) * t;
      ctx.globalAlpha = active ? 0.92 : 0.28;
      ctx.fillStyle = active ? '#fde68a' : '#7dd3fc';
      ctx.beginPath();
      ctx.arc(px, py, active ? 3.2 : 1.7, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- 2. Zoom-Out "Nur Verbindungen / Netzwerk" Ansicht ----------
function openNetworkView(){
  if(!galMeta.length) buildGraph();
  let sh = $('#netViewShell');
  if(!sh){
    sh = document.createElement('section');
    sh.id = 'netViewShell';
    sh.setAttribute('aria-label', 'Projekt-Netzwerk & Verbindungen');
    sh.innerHTML =
      '<header class="nvBar">'+
        '<div class="nvLeft"><b>🕸️ Neurales Projekt- & Wissensnetzwerk</b><input id="nvSearch" type="search" placeholder="Thema filtern (z. B. Marketing, KI, Film, Musik, Wikipedia) …"></div>'+
        '<div class="nvRight"><div class="nvQuick">' + ['Marketing','KI','Film','Musik','Coaching','Wikipedia','Nachhaltigkeit'].map(k => '<button type="button" class="hgPill" data-nk="'+k+'">'+k+'</button>').join('') + '</div><button type="button" class="tapBtn" id="nvClose">✕ Zurück ins All</button></div>'+
      '</header>'+
      '<div class="nvMain"><canvas id="nvCanvas"></canvas><aside id="nvInfo" class="nvInfo"><h3>Knoten oder Verbindung antippen</h3><p class="sub">Klicke auf einen Galaxie-Knoten oder gib oben ein Thema ein, um starke Verbindungen, gemeinsame Projekte und den Direkt-Warp anzuzeigen.</p></aside></div>';
    document.body.appendChild(sh);
    $('#nvClose').onclick = closeNetworkView;
    $('#nvSearch').oninput = e => { setQuery(e.target.value); const ms = $('#miniNetInput'); if(ms) ms.value = e.target.value; layoutNetNodes(); };
    sh.querySelectorAll('[data-nk]').forEach(b => b.onclick = () => {
      $('#nvSearch').value = b.dataset.nk;
      const ms = $('#miniNetInput'); if(ms) ms.value = b.dataset.nk;
      setQuery(b.dataset.nk);
      layoutNetNodes();
    });
    const cv = $('#nvCanvas');
    cv.addEventListener('click', onNetClick);
  }
  $('#nvSearch').value = query;
  sh.hidden = false;
  netOpen = true;
  layoutNetNodes();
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
  const W = Math.max(320, r.width || innerWidth - 300), H = Math.max(300, r.height || innerHeight - 70);
  const cx = W / 2, cy = H / 2;
  const radX = Math.min(W * 0.4, 380), radY = Math.min(H * 0.39, 270);
  netNodes = galMeta.map((m, i) => {
    const isTop = topHubId && m.g.id === topHubId;
    const isMatch = matchedIds.has(m.g.id);
    const a = (i / Math.max(1, galMeta.length)) * Math.PI * 2 - Math.PI / 2;
    const scale = isTop ? 0 : isMatch ? 0.52 : 0.96;
    return {
      idx: i, m, g: m.g, isTop, isMatch,
      x: cx + Math.cos(a) * radX * scale,
      y: cy + Math.sin(a) * radY * scale,
      r: isTop ? 20 : isMatch ? 13 : 8.5
    };
  });
  if(topHubId){
    const topN = netNodes.find(n => n.isTop);
    if(topN) showNodeInfo(topN);
  }
}

function showNodeInfo(n){
  selectedNode = n;
  const box = $('#nvInfo'); if(!box) return;
  const rel = edges.filter(e => e.a === n.idx || e.b === n.idx).map(e => {
    const other = galMeta[e.a === n.idx ? e.b : e.a].g;
    return { other, shared: e.shared, weight: e.weight };
  }).sort((a, b) => b.weight - a.weight).slice(0, 8);
  box.innerHTML =
    '<p class="v73Kick" style="color:'+esc(n.g.color)+'">'+(n.isTop?'⚡ Top-Knotenpunkt':'Galaxie-Knoten')+'</p>'+
    '<h3>'+esc(n.g.name)+'</h3>'+
    '<p class="sub">'+esc(n.g.desc || '')+'</p>'+
    '<p><button type="button" class="tapBtn" id="nvZoomIn">🚀 Reinzoomen & Anfliegen</button></p>'+
    '<div class="nvTags">'+[...n.m.tags].slice(0,8).map(t => '<span>#'+esc(t)+'</span>').join('')+'</div>'+
    '<h4 style="margin:12px 0 6px;font-size:12.5px;color:#cbd5e1">Verknüpfte Projekte & Welten ('+rel.length+')</h4>'+
    '<div class="nvLinks">'+rel.map(x => '<button type="button" class="nvLinkRow" data-g="'+esc(x.other.id)+'"><b style="color:'+esc(x.other.color)+'">'+esc(x.other.short)+'</b><small>'+esc(x.shared.join(' · '))+'</small></button>').join('')+'</div>';
  $('#nvZoomIn').onclick = () => { closeNetworkView(); const g = G(); if(g) g.flyToGalaxy(n.g); };
  box.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    const hit = netNodes.find(x => x.g.id === b.dataset.g);
    if(hit) showNodeInfo(hit);
  });
}

function onNetClick(e){
  const cv = $('#nvCanvas'); if(!cv) return;
  const r = cv.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  let best = null, bd = 26;
  for(const n of netNodes){
    const d = Math.hypot(n.x - x, n.y - y);
    if(d < bd){ bd = d; best = n; }
  }
  if(best) showNodeInfo(best);
}

function renderNetLoop(){
  if(!netOpen) return;
  netRaf = requestAnimationFrame(renderNetLoop);
  if(document.hidden) return;
  const cv = $('#nvCanvas'); if(!cv) return;
  const r = cv.getBoundingClientRect();
  const W = Math.max(320, Math.round(r.width)), H = Math.max(300, Math.round(r.height));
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

  // Verbindungen zeichnen
  for(let i = 0; i < edges.length; i++){
    const e = edges[i];
    const na = netNodes[e.a], nb = netNodes[e.b];
    if(!na || !nb) continue;
    const active = hasQ ? (na.isMatch && nb.isMatch) : (selectedNode && (selectedNode === na || selectedNode === nb));
    c.strokeStyle = active ? '#7dd3fc' : na.g.color;
    c.globalAlpha = active ? (0.52 + e.weight * 0.42) : hasQ ? 0.07 : (0.14 + e.weight * 0.22);
    c.lineWidth = active ? (1.8 + e.weight * 2.6) : (0.8 + e.weight * 1.1);
    c.beginPath(); c.moveTo(na.x, na.y); c.lineTo(nb.x, nb.y); c.stroke();
    if(active || (!hasQ && i < 16)){
      const t = (now * (0.3 + e.weight * 0.4) + i * 0.13) % 1;
      c.globalAlpha = active ? 0.95 : 0.4;
      c.fillStyle = active ? '#fde68a' : '#7dd3fc';
      c.beginPath(); c.arc(na.x + (nb.x - na.x)*t, na.y + (nb.y - na.y)*t, active ? 3.2 : 1.8, 0, 7); c.fill();
    }
  }
  c.globalAlpha = 1;

  // Knoten zeichnen
  c.font = '600 11.5px system-ui,sans-serif'; c.textAlign = 'center';
  for(const n of netNodes){
    const dim = hasQ && !n.isMatch;
    c.globalAlpha = dim ? 0.3 : 1;
    if(n.isTop || n.isMatch || selectedNode === n){
      const gr = c.createRadialGradient(n.x, n.y, 2, n.x, n.y, n.r * 2.5);
      gr.addColorStop(0, n.g.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr; c.beginPath(); c.arc(n.x, n.y, n.r * 2.5, 0, 7); c.fill();
    }
    c.fillStyle = n.g.color;
    c.beginPath(); c.arc(n.x, n.y, n.r, 0, 7); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = n.isTop ? 2.4 : 1; c.stroke();
    c.fillStyle = n.isTop ? '#fde68a' : '#f1f5f9';
    c.fillText(n.g.short, n.x, n.y + n.r + 13);
  }
  c.globalAlpha = 1;
}

// ---------- 3. Mini-Suchleiste & Netzwerk-Button in Top-Bar einhängen ----------
function mountMiniSearch(){
  const tb = $('#topBtns');
  if(!tb || $('#miniNetWrap')) return;
  const wrap = document.createElement('div');
  wrap.id = 'miniNetWrap';
  wrap.innerHTML = '<input id="miniNetInput" type="search" placeholder="Netzwerk-Suche (Marketing, KI, Film …)" aria-label="Mini-Suchleiste für Projekt-Netzwerk"><button type="button" id="netViewBtn" title="Zoom-Out Netzwerk-Ansicht">🕸️ Netzwerk</button>';
  tb.appendChild(wrap);
  const pill = document.createElement('div');
  pill.id = 'netHubPill';
  pill.className = 'hud';
  pill.hidden = true;
  document.body.appendChild(pill);

  $('#miniNetInput').oninput = e => setQuery(e.target.value);
  $('#miniNetInput').onkeydown = e => { if(e.key === 'Enter') openNetworkView(); };
  $('#netViewBtn').onclick = () => openNetworkView();
}

window.V73Neural = {
  drawSpaceLinks,
  setQuery,
  openNetworkView,
  closeNetworkView,
  get edgeCount(){ if(!edges.length) buildGraph(); return edges.length; }
};

function init(){ buildGraph(); mountMiniSearch(); }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
