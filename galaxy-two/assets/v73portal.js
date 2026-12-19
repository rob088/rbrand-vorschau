// Galaxy Two v7.3 – Live-Planetenportale, Persistenter 3D⇄Webseite-Toggle, Bespoke LANDEN-Wordmark & Raumschiff-Hangar
// Keine Dummy-Beispiele, keine Formular-Widgets, ohne Zahlungslinks, keine externen CDNs.
(function(){
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const G = () => window.__GALAXY;

// ---------- 1. Raumschiff-Hangar / Customizer (localStorage, ohne Zahlungslinks) ----------
const SHIP_KEY = 'galaxyTwoShipCustomV73';
const SHIP_DEFAULTS = {
  hull: '#e2e8f0',
  wings: 'delta',     // standard | delta | twin | halo
  thruster: '#38bdf8',
  canopy: '#7dd3fc',
  accent: '#f5c451'
};
const SHIP_OPTS = {
  hull: [
    { id: '#e2e8f0', label: 'Titan-Silber' },
    { id: '#1e293b', label: 'Obsidian' },
    { id: '#2563eb', label: 'Kobalt-Blau' },
    { id: '#10b981', label: 'Smaragd' },
    { id: '#eab308', label: 'Sonnengold' },
    { id: '#dc2626', label: 'Karminrot' }
  ],
  wings: [
    { id: 'standard', label: 'Klassik' },
    { id: 'delta', label: 'Delta-Aero' },
    { id: 'twin', label: 'Doppel-Vektor' },
    { id: 'halo', label: 'Ring-Flügel' }
  ],
  thruster: [
    { id: '#38bdf8', label: 'Ionen-Cyan' },
    { id: '#f59e0b', label: 'Plasma-Gold' },
    { id: '#ec4899', label: 'Nova-Magenta' },
    { id: '#34d399', label: 'Smaragd-Puls' },
    { id: '#fb7185', label: 'Solar-Koralle' }
  ],
  canopy: [
    { id: '#7dd3fc', label: 'Kristall-Blau' },
    { id: '#fde68a', label: 'Gold-Visier' },
    { id: '#c4b5fd', label: 'Tiefsee-Violett' },
    { id: '#334155', label: 'Rauchglas' }
  ],
  accent: [
    { id: '#f5c451', label: 'Gold-Trim' },
    { id: '#38bdf8', label: 'Neon-Cyan' },
    { id: '#fb7185', label: 'Koralle' },
    { id: '#f8fafc', label: 'Platin' },
    { id: '#4ade80', label: 'Smaragd' }
  ]
};

function loadShipCustom(){
  try {
    const raw = localStorage.getItem(SHIP_KEY);
    return Object.assign({}, SHIP_DEFAULTS, raw ? JSON.parse(raw) : {});
  } catch(e){ return Object.assign({}, SHIP_DEFAULTS); }
}
function saveShipCustom(cfg){
  window.GALAXY_SHIP_CUSTOM = cfg;
  try { localStorage.setItem(SHIP_KEY, JSON.stringify(cfg)); } catch(e){}
}
window.GALAXY_SHIP_CUSTOM = loadShipCustom();

function shipPreviewSVG(c){
  const wingPath = c.wings === 'delta'
    ? '<polygon points="140,46 32,124 88,128 140,94 192,128 248,124" fill="'+c.hull+'" stroke="'+c.accent+'" stroke-width="2.5"/>'
    : c.wings === 'twin'
    ? '<polygon points="122,64 26,100 36,118 118,98" fill="'+c.hull+'" stroke="'+c.accent+'" stroke-width="2"/><polygon points="158,64 254,100 244,118 162,98" fill="'+c.hull+'" stroke="'+c.accent+'" stroke-width="2"/><polygon points="118,92 48,136 80,140 124,112" fill="'+c.accent+'" opacity=".85"/><polygon points="162,92 232,136 200,140 156,112" fill="'+c.accent+'" opacity=".85"/>'
    : c.wings === 'halo'
    ? '<ellipse cx="140" cy="100" rx="96" ry="26" fill="none" stroke="'+c.accent+'" stroke-width="6"/><ellipse cx="140" cy="100" rx="88" ry="20" fill="none" stroke="'+c.hull+'" stroke-width="2.5"/>'
    : '<polygon points="120,66 36,112 46,124 122,102" fill="'+c.hull+'" stroke="'+c.accent+'" stroke-width="2.2"/><polygon points="160,66 244,112 234,124 158,102" fill="'+c.hull+'" stroke="'+c.accent+'" stroke-width="2.2"/>';
  return '<svg viewBox="0 0 280 175" class="hangarSvg" aria-label="Raumschiff-Vorschau">'+
    '<defs><radialGradient id="hgGlow" cx="50%" cy="76%" r="48%"><stop offset="0%" stop-color="'+c.thruster+'" stop-opacity=".75"/><stop offset="100%" stop-color="'+c.thruster+'" stop-opacity="0"/></radialGradient></defs>'+
    '<rect width="280" height="175" rx="14" fill="#070d1d"/>'+
    '<ellipse cx="140" cy="138" rx="76" ry="30" fill="url(#hgGlow)"/>'+
    wingPath+
    '<path d="M140,18 C156,42 162,78 158,122 L122,122 C118,78 124,42 140,18 Z" fill="'+c.hull+'" stroke="'+c.accent+'" stroke-width="2.2"/>'+
    '<ellipse cx="140" cy="64" rx="11" ry="22" fill="'+c.canopy+'" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.5"/>'+
    '<line x1="140" y1="90" x2="140" y2="120" stroke="'+c.accent+'" stroke-width="3" stroke-linecap="round"/>'+
    '<ellipse cx="128" cy="130" rx="8" ry="18" fill="'+c.thruster+'" opacity=".92"/>'+
    '<ellipse cx="152" cy="130" rx="8" ry="18" fill="'+c.thruster+'" opacity=".92"/>'+
    '<ellipse cx="128" cy="128" rx="4" ry="9" fill="#ffffff"/>'+
    '<ellipse cx="152" cy="128" rx="4" ry="9" fill="#ffffff"/>'+
    '</svg>';
}

function openHangar(){
  let p = $('#hangarPanel');
  if(!p){
    p = document.createElement('section');
    p.id = 'hangarPanel';
    p.className = 'panel v73Modal';
    p.setAttribute('aria-label', 'Raumschiff-Hangar');
    p.innerHTML = '<button class="close" type="button" aria-label="Schließen">×</button><div class="body"></div>';
    document.body.appendChild(p);
    p.querySelector('.close').onclick = () => { p.hidden = true; if(window.GalaxyShip3D) window.GalaxyShip3D.setHangarMode(false); };
  }
  const render = () => {
    const c = window.GALAXY_SHIP_CUSTOM;
    const swatches = (key, title) => '<div class="hgRow"><span>'+title+'</span><div class="hgOpts">'+
      SHIP_OPTS[key].map(o => key === 'wings'
        ? '<button type="button" class="hgPill'+(c[key]===o.id?' on':'')+'" data-k="'+key+'" data-v="'+o.id+'">'+esc(o.label)+'</button>'
        : '<button type="button" class="hgSw'+(c[key]===o.id?' on':'')+'" data-k="'+key+'" data-v="'+o.id+'" title="'+esc(o.label)+'" style="background:'+o.id+'"></button>'
      ).join('') + '</div></div>';
    p.querySelector('.body').innerHTML =
      '<p class="v73Kick">Raumschiff-Hangar · Echtzeit-Anpassung</p>'+
      '<h2>Dein 3D-Raumschiff konfigurieren</h2>'+
      '<p class="sub">Alle Änderungen erscheinen sofort live an deinem sichtbaren Raumschiff im Flug und bleiben lokal gespeichert.</p>'+
      '<div class="hgGrid"><div class="hgStage">'+shipPreviewSVG(c)+'</div><div class="hgControls">'+
      swatches('hull','Rumpffarbe & Finish')+
      swatches('wings','Flügel-Kit / Aero')+
      swatches('thruster','Triebwerk-Glut')+
      swatches('canopy','Cockpit-Tönung')+
      swatches('accent','Akzent-Trim')+
      '</div></div>'+
      '<div class="v73Foot"><button type="button" class="tapBtn" id="hgReset">Standard wiederherstellen</button><button type="button" class="copyBtn" id="hgDone">Fertig & Weiterfliegen</button></div>';
    p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const next = Object.assign({}, window.GALAXY_SHIP_CUSTOM, { [b.dataset.k]: b.dataset.v });
      saveShipCustom(next);
      render();
    });
    const r = $('#hgReset'); if(r) r.onclick = () => { saveShipCustom(Object.assign({}, SHIP_DEFAULTS)); render(); };
    const d = $('#hgDone'); if(d) d.onclick = () => { p.hidden = true; if(window.GalaxyShip3D) window.GalaxyShip3D.setHangarMode(false); };
  };
  render();
  p.hidden = false;
  if(window.GalaxyShip3D) window.GalaxyShip3D.setHangarMode(true);
}

// ---------- 2. Bespoke Custom SVG Wordmark "LANDEN" ----------
const LANDEN_SVG = '<svg class="landenWordmark" viewBox="0 0 184 36" width="142" height="28" aria-hidden="true">'+
  '<defs><linearGradient id="landGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#ffffff"/><stop offset="100%" stop-color="#7dd3fc"/></linearGradient></defs>'+
  '<g fill="none" stroke="url(#landGrad)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">'+
  // L
  '<path d="M10,7 L10,29 L26,29"/>'+
  // A (bespoke chevron without crossbar break)
  '<path d="M35,29 L47,7 L59,29 M40,21 L54,21"/>'+
  // N
  '<path d="M68,29 L68,7 L87,29 L87,7"/>'+
  // D (geometric cut)
  '<path d="M98,7 L98,29 L111,29 C118,29 122,24 122,18 C122,12 118,7 111,7 Z"/>'+
  // E (futuristic floating bars)
  '<path d="M132,7 L150,7 M132,18 L146,18 M132,29 L150,29 M132,7 L132,29"/>'+
  // N
  '<path d="M159,29 L159,7 L177,29 L177,7"/>'+
  '</g></svg>';

function upgradeLandButton(){
  const lb = $('#landBtn');
  if(!lb || lb.dataset.wordmark) return;
  lb.dataset.wordmark = '1';
  lb.classList.add('landenBtn');
  lb.setAttribute('aria-label', 'Auf Planet LANDEN');
  lb.innerHTML = '<span class="landenGlow"></span>'+LANDEN_SVG+'<small>AUF PLANET</small>';
}

// ---------- 3. Persistenter View Toggle (3D-Ansicht ⇄ Webseite) ----------
let viewMode = '3d'; // '3d' | 'web'

function currentContext(){
  const g = G();
  const cp = g && g.currentPlanet;
  if(cp) return { title: cp.name, sub: cp.galaxy ? cp.galaxy.name : 'Planet', url: cp.webUrl || 'https://rob088.github.io/rbrand-vorschau/', planet: cp };
  const np = g && g.nearPlanet;
  if(np) return { title: np.name, sub: np.galaxy ? np.galaxy.name : 'In Reichweite', url: np.webUrl || 'https://rob088.github.io/rbrand-vorschau/', planet: np };
  const tg = g && g.target && g.target.ref;
  if(tg && tg.webUrl) return { title: tg.name, sub: tg.galaxy ? tg.galaxy.name : 'Ziel', url: tg.webUrl, planet: tg };
  if(tg && tg.planets && tg.planets[0]) return { title: tg.name, sub: 'Sonnensystem', url: tg.holdingUrl || tg.planets[0].webUrl || 'https://rob088.github.io/rbrand-vorschau/', planet: tg.planets[0] };
  return { title: 'Erde · Heidelberg (Sonnensystem)', sub: 'Galaxy Two v7.3', url: 'https://rob088.github.io/universal/', planet: (g && g.planets && g.planets[0]) || null };
}

function buildViewToggleHTML(){
  return '<div class="viewSeg" role="group" aria-label="Ansicht umschalten">'+
    '<button type="button" class="vsBtn'+(viewMode==='3d'?' on':'')+'" data-vmode="3d">🪐 3D-Ansicht</button>'+
    '<button type="button" class="vsBtn'+(viewMode==='web'?' on':'')+'" data-vmode="web">🌐 Webseite</button>'+
    '</div>';
}

function syncViewToggles(){
  document.querySelectorAll('.vsBtn').forEach(b => b.classList.toggle('on', b.dataset.vmode === viewMode));
}

function setViewMode(mode){
  viewMode = mode === 'web' ? 'web' : '3d';
  let shell = $('#webViewShell');
  if(!shell){
    shell = document.createElement('section');
    shell.id = 'webViewShell';
    shell.hidden = true;
    shell.setAttribute('aria-label', 'Webseiten-Ansicht');
    document.body.appendChild(shell);
  }
  if(viewMode === 'web'){
    const ctx = currentContext();
    const dom = ctx.url.replace(/^https?:\/\/(www\.)?/,'').split('/')[0];
    const embeddable = /rob088\.github\.io|wikipedia\.org/i.test(ctx.url);
    shell.innerHTML =
      '<header class="wvBar">'+
        '<div class="wvMeta"><b>'+esc(ctx.title)+'</b><span>'+esc(ctx.sub)+' · <a href="'+esc(ctx.url)+'" target="_blank" rel="noopener">'+esc(dom)+' ↗</a></span></div>'+
        '<div class="wvRight">'+buildViewToggleHTML()+'<a class="wvExt" href="'+esc(ctx.url)+'" target="_blank" rel="noopener">In neuem Tab öffnen ↗</a></div>'+
      '</header>'+
      '<div class="wvBody">'+
        (embeddable
          ? '<iframe class="wvFrame" src="'+esc(ctx.url)+'" title="'+esc(ctx.title)+'" loading="eager" referrerpolicy="no-referrer"></iframe>'
          : '<div class="wvCard"><h3>'+esc(ctx.title)+'</h3><p>Direktlink zur echten Live-Webseite von <b>'+esc(ctx.title)+'</b> ('+esc(dom)+'). Viele externe Plattformen erlauben keine Einbettung im Frame – öffne die Seite direkt oder wechsle jederzeit mit einem Klick zurück in die 3D-Ansicht.</p><p><a class="tapBtn" href="'+esc(ctx.url)+'" target="_blank" rel="noopener">🌐 '+esc(dom)+' jetzt öffnen ↗</a></p></div>'
        )+
      '</div>';
    shell.hidden = false;
    shell.querySelectorAll('.vsBtn').forEach(b => b.onclick = () => setViewMode(b.dataset.vmode));
  } else {
    shell.hidden = true;
  }
  syncViewToggles();
}

function mountTopBarControls(){
  const tb = $('#topBtns');
  if(!tb || $('#topViewToggle')) return;
  const wrap = document.createElement('div');
  wrap.id = 'topViewToggle';
  wrap.innerHTML = buildViewToggleHTML();
  tb.prepend(wrap);
  wrap.querySelectorAll('.vsBtn').forEach(b => b.onclick = () => setViewMode(b.dataset.vmode));

  const hb = document.createElement('button');
  hb.id = 'hangarBtn';
  hb.type = 'button';
  hb.textContent = '🚀 Hangar';
  hb.title = 'Raumschiff anpassen';
  hb.onclick = openHangar;
  tb.insertBefore(hb, tb.children[1] || null);

  const eb = document.createElement('button');
  eb.id = 'earthQuickBtn';
  eb.type = 'button';
  eb.textContent = '🌍 Erde';
  eb.title = 'Direkt zur Erde (Heidelberg-Rundgang) fliegen';
  eb.onclick = () => {
    const g = G(); if(!g) return;
    const earth = g.planets.find(p => p.isEarth);
    if(earth){ if(viewMode === 'web') setViewMode('3d'); g.flyToPlanet(earth); }
  };
  tb.insertBefore(eb, tb.children[2] || null);
}

// ---------- 4. WELTVISION Blitzlicht Flash-Effekt ----------
function triggerBlitzlichtFlash(){
  let fl = $('#blitzFlash');
  if(!fl){
    fl = document.createElement('div');
    fl.id = 'blitzFlash';
    document.body.appendChild(fl);
  }
  fl.classList.remove('fire');
  void fl.offsetWidth;
  fl.classList.add('fire');
}

// ---------- 5. Live-Planetenportale (OHNE Dummy-Beispiele & OHNE Formular-Widgets) ----------
function coachBanner(p){
  const c = p && p.v73Coach;
  if(!c) return '';
  return '<div class="v73Coach" style="--cc:'+esc(c.color || '#38bdf8')+'">'+
    '<div class="v73CoachDot" style="background:'+esc(c.color || '#38bdf8')+'"></div>'+
    '<div><b>'+esc(c.name)+'</b> <small>'+esc(c.role)+'</small><p>'+esc(c.greeting)+'</p></div>'+
  '</div>';
}

function webLinkBar(p){
  const u = (p && p.webUrl) || '';
  if(!u) return '';
  const dom = u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0];
  return '<div class="v73WebBar"><span>🌐 Direkte Webseite:</span> <a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(dom)+' ↗</a></div>';
}

function renderYouTubePortal(body, p, st){
  const C = window.V73_CONTENT;
  const list = C.youtubeTop10;
  let activeTab = 'top10';
  let ytLoaded = false;
  let cur = list.find(x => st.focusCreator && x.name.toLowerCase() === st.focusCreator.toLowerCase()) || list[0];

  const draw = () => {
    const embedUrl = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(cur.videoId) + '?rel=0';
    body.innerHTML =
      '<p class="v73Kick" style="color:#ff4d6d">YouTube Galaxie · '+esc(p.name)+'</p>'+
      '<h2>Top 10 YouTuber, Playlists & Livestreams</h2>'+
      coachBanner(p) + webLinkBar(p) +
      '<div class="v73Tabs">'+
        '<button type="button" class="'+(activeTab==='top10'?'on':'')+'" data-yt="top10">🏆 Top 10 Creator</button>'+
        '<button type="button" class="'+(activeTab==='playlists'?'on':'')+'" data-yt="playlists">📑 Playlists</button>'+
        '<button type="button" class="'+(activeTab==='live'?'on':'')+'" data-yt="live">🔴 Livestreams</button>'+
      '</div>'+
      '<div class="ytPlayerWrap">'+
        (ytLoaded ? '<iframe class="ytFrame" src="'+embedUrl+'" title="'+esc(cur.name || cur.title)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>' : '<div class="ytConsent"><strong>▶ '+esc(cur.name || cur.title)+'</strong><p>Datenschutzfreundliche 2-Klick-Vorschau: Externe YouTube-Einbettung (youtube-nocookie.com) wird erst nach deinem Klick geladen.</p><button type="button" class="tapBtn" id="ytConsentBtn">▶ Video jetzt laden</button></div>')+
        '<div class="ytNow"><div><b>'+esc(cur.name || cur.title)+'</b><span>'+esc(cur.subs || cur.badge || 'Playlist')+' · '+esc(cur.desc)+'</span></div><a class="tapBtn" href="'+esc(cur.url)+'" target="_blank" rel="noopener">Auf YouTube öffnen ↗</a></div>'+
      '</div>'+
      '<div class="ytGrid">'+
        (activeTab === 'top10'
          ? list.map((x,i) => '<button type="button" class="ytCard'+(cur===x?' on':'')+'" data-yi="'+i+'"><b>#'+x.rank+' '+esc(x.name)+'</b><small>'+esc(x.subs)+' · '+esc(x.category)+'</small></button>').join('')
          : activeTab === 'playlists'
          ? C.youtubePlaylists.map((x,i) => '<button type="button" class="ytCard'+(cur===x?' on':'')+'" data-pi="'+i+'"><b>📑 '+esc(x.title)+'</b><small>'+esc(x.desc)+'</small></button>').join('')
          : C.youtubeLivestreams.map((x,i) => '<button type="button" class="ytCard'+(cur===x?' on':'')+'" data-li="'+i+'"><b>🔴 '+esc(x.title)+'</b><small>'+esc(x.badge)+' · '+esc(x.desc)+'</small></button>').join('')
        )+
      '</div>';
    body.querySelectorAll('[data-yt]').forEach(b => b.onclick = () => {
      activeTab = b.dataset.yt;
      cur = activeTab === 'top10' ? list[0] : activeTab === 'playlists' ? C.youtubePlaylists[0] : C.youtubeLivestreams[0];
      draw();
    });
    const cb = $('#ytConsentBtn'); if(cb) cb.onclick = () => { ytLoaded = true; draw(); };
    body.querySelectorAll('[data-yi]').forEach(b => b.onclick = () => { cur = list[+b.dataset.yi]; draw(); });
    body.querySelectorAll('[data-pi]').forEach(b => b.onclick = () => { cur = C.youtubePlaylists[+b.dataset.pi]; draw(); });
    body.querySelectorAll('[data-li]').forEach(b => b.onclick = () => { cur = C.youtubeLivestreams[+b.dataset.li]; draw(); });
  };
  draw();
}

function renderWikipediaPortal(body, p, st){
  const topics = ['Heidelberg', 'Sonnensystem', 'Künstliche Intelligenz', 'Galaxie', 'Quantencomputer', 'Nachhaltigkeit'];
  const initial = st.wikiTopic || 'Galaxie';
  body.innerHTML =
    '<p class="v73Kick" style="color:#e2e8f0">Wikipedia · Live-Wissensportal</p>'+
    '<h2>Wikipedia Live-Suche & Artikel-Leser</h2>'+
    coachBanner(p) + webLinkBar(p) +
    '<div class="wikiBar"><input id="wikiQ" type="search" value="'+esc(initial)+'" placeholder="Artikel suchen (z. B. Heidelberg, Galaxie, KI) …"><button type="button" class="tapBtn" id="wikiGo">Live laden</button></div>'+
    '<div class="wikiPills">'+topics.map(t => '<button type="button" class="hgPill" data-wt="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div>'+
    '<div id="wikiRes" class="wikiRes"><div class="wikiCard"><div><h3>'+esc(initial)+'</h3><p>Datenschutzfreundlicher 2-Klick-Abruf: Klicke auf <b>Live laden</b> oder wähle ein Thema oben, um die Live-Zusammenfassung direkt aus der Wikipedia-API abzurufen.</p></div></div></div>'+
    '<p class="wikiAttr">Lizenz & Quelle: Deutschsprachige Wikipedia, veröffentlicht unter <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.de" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</p>';

  async function loadTopic(q){
    const box = $('#wikiRes'); if(!box) return;
    const clean = (q || '').trim() || 'Galaxie';
    box.innerHTML = '<p class="sub">Lade „'+esc(clean)+'“ live aus Wikipedia …</p>';
    try {
      const resp = await fetch('https://de.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(clean.replace(/ /g, '_')));
      if(!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json();
      const artUrl = (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) || ('https://de.wikipedia.org/wiki/' + encodeURIComponent(clean));
      box.innerHTML =
        '<div class="wikiCard">'+
          (data.thumbnail && data.thumbnail.source ? '<img class="wikiImg" src="'+esc(data.thumbnail.source)+'" alt="'+esc(data.title)+'">' : '')+
          '<div><h3>'+esc(data.title || clean)+'</h3>'+
          (data.description ? '<p class="wikiDesc">'+esc(data.description)+'</p>' : '')+
          '<p>'+esc(data.extract || 'Zusammenfassung geladen.')+'</p>'+
          '<p><a class="tapBtn" href="'+esc(artUrl)+'" target="_blank" rel="noopener">Vollständigen Artikel auf Wikipedia lesen ↗</a></p></div>'+
        '</div>';
    } catch(err){
      const fallbackUrl = 'https://de.wikipedia.org/wiki/' + encodeURIComponent(clean.replace(/ /g, '_'));
      box.innerHTML = '<div class="wikiCard"><div><h3>'+esc(clean)+'</h3><p>Direktabruf der Wikipedia-API aktuell offline/blockiert. Du kannst den Live-Artikel direkt öffnen:</p><p><a class="tapBtn" href="'+esc(fallbackUrl)+'" target="_blank" rel="noopener">Wikipedia: '+esc(clean)+' öffnen ↗</a></p></div></div>';
    }
  }
  $('#wikiGo').onclick = () => loadTopic($('#wikiQ').value);
  $('#wikiQ').onkeydown = e => { if(e.key === 'Enter') loadTopic($('#wikiQ').value); };
  body.querySelectorAll('[data-wt]').forEach(b => b.onclick = () => { $('#wikiQ').value = b.dataset.wt; loadTopic(b.dataset.wt); });
  // 2-Klick-Datenschutz: Abruf erst auf Nutzerklick
}

function renderWeltvisionPortal(body, p){
  triggerBlitzlichtFlash();
  const cats = window.V73_CONTENT.weltvisionFormats;
  let activeCat = cats[0].cat;
  const draw = () => {
    const cur = cats.find(c => c.cat === activeCat) || cats[0];
    body.innerHTML =
      '<p class="v73Kick" style="color:#34d399">welTVision · 3D-Medienportal · 📸 Blitzlicht aktiv</p>'+
      '<div class="wvHeadRow"><h2>welTVision Formate & Projekte</h2><button type="button" class="blitzBtn" id="blitzAgain">📸 Blitzlicht auslösen</button></div>'+
      coachBanner(p) + webLinkBar(p) +
      '<div class="v73Tabs">'+
        cats.map(c => '<button type="button" class="'+(c.cat===activeCat?'on':'')+'" data-wcat="'+c.cat+'">'+c.icon+' '+esc(c.label)+'</button>').join('')+
      '</div>'+
      '<div class="wvPosterGrid">'+
        cur.items.map(it =>
          '<article class="wvPoster">'+
            '<div class="wvThumb" style="background:'+it.gradient+'">'+
              '<span class="wvTag">'+esc(it.tag)+'</span>'+
              '<div class="wvPlayBadge">▶</div>'+
              '<strong>'+esc(it.title)+'</strong>'+
            '</div>'+
            '<div class="wvInfo">'+
              '<p>'+esc(it.desc)+'</p>'+
              '<small>'+esc(it.previewNote)+'</small>'+
              '<div class="wvActs"><a class="tapBtn" href="'+esc(it.url)+'" target="_blank" rel="noopener">Format ansehen ↗</a></div>'+
            '</div>'+
          '</article>'
        ).join('')+
      '</div>';
    body.querySelectorAll('[data-wcat]').forEach(b => b.onclick = () => { activeCat = b.dataset.wcat; draw(); });
    const ba = $('#blitzAgain'); if(ba) ba.onclick = () => triggerBlitzlichtFlash();
  };
  draw();
}

function renderCoachingPortal(body, p, st){
  const SESSIONS = {
    klarheit: { title: 'Klarheit & Priorität (10-Min-Impuls)', steps: ['Benenne das EINE Ergebnis, das heute den größten Hebel hat.', 'Streite alle Nebenaufgaben für die nächsten 90 Minuten aus dem Blickfeld.', 'Starte jetzt den ersten sichtbaren 5-Minuten-Schritt.'] },
    positionierung: { title: 'Brand-Positionierung schärfen', steps: ['Für wen genau löst du heute ein spürbares Problem?', 'Was unterscheidet deine Lösung in einem Satz von Standard-Angeboten?', 'Veröffentliche oder sende heute ein klares Praxisbeispiel dazu.'] },
    fokus: { title: 'Fokus-Sprint (25 Min Deep Work)', steps: ['Handy auf Flugmodus & Benachrichtigungen stumm schalten.', 'Ein klares Ziel für die nächsten 25 Minuten festhalten.', 'Ohne Tab-Wechsel am Kernstück bleiben, bis der Timer abläuft.'] },
    energie: { title: 'Energie, Gewohnheiten & Ernährung', steps: ['Großes Glas Wasser + 2 Minuten aufrechte Bewegung oder frische Luft.', 'Proteinreiche, frische nächste Mahlzeit fest einplanen.', 'Schlaf- und Erholungsfenster für heute Abend bewusst sichern.'] }
  };
  let key = 'klarheit';
  let timerSec = 0, timerId = null;
  const draw = () => {
    const s = SESSIONS[key];
    body.innerHTML =
      '<p class="v73Kick" style="color:#f5c451">R.Brandt Coachings · '+esc(st.coachName || p.name)+'</p>'+
      '<h2>Live-Coaching-Impuls & Session-Player</h2>'+
      coachBanner(p) + webLinkBar(p) +
      '<div class="v73Tabs">'+
        Object.keys(SESSIONS).map(k => '<button type="button" class="'+(k===key?'on':'')+'" data-ck="'+k+'">'+esc(SESSIONS[k].title.split(' ')[0])+'</button>').join('')+
      '</div>'+
      '<div class="v73Card"><h3>'+esc(s.title)+'</h3>'+
        '<div class="coachSteps">'+s.steps.map((t,i) => '<label class="cStep"><input type="checkbox"> <span><b>Schritt '+(i+1)+':</b> '+esc(t)+'</span></label>').join('')+'</div>'+
        '<div class="v73Foot"><button type="button" class="tapBtn" id="cTimerBtn">⏱ 5-Min-Fokus-Timer starten</button><span id="cTimerOut" class="sub"></span></div>'+
      '</div>';
    body.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => { if(timerId){clearInterval(timerId);timerId=null;} key = b.dataset.ck; draw(); });
    const tb = $('#cTimerBtn');
    if(tb) tb.onclick = () => {
      if(timerId){ clearInterval(timerId); timerId = null; tb.textContent = '⏱ 5-Min-Fokus-Timer starten'; return; }
      timerSec = 300; tb.textContent = '⏹ Timer stoppen';
      const upd = () => { const out = $('#cTimerOut'); if(!out){clearInterval(timerId);return;} const m=Math.floor(timerSec/60), sc=timerSec%60; out.textContent = 'Aktiv: '+m+':'+(sc<10?'0':'')+sc; };
      upd();
      timerId = setInterval(() => { timerSec--; if(timerSec<=0){clearInterval(timerId);timerId=null;const out=$('#cTimerOut');if(out)out.textContent='Sprint abgeschlossen!';return;} upd(); }, 1000);
    };
  };
  draw();
}

function renderToolsPortal(body, p){
  const tools = [
    { name: 'Universal Plattform (Heidelberg & App)', desc: 'Direkt zur Live-Vorschau der Universal-Plattform.', url: 'https://rob088.github.io/universal/' },
    { name: 'R.Brandt Solutions · Startseite', desc: 'Strategic Brand & Business Development – Live-Übersicht.', url: 'https://rob088.github.io/rbrand-vorschau/' },
    { name: 'Green Earth Holding', desc: 'Eigenständige Holding-Webseite mit 10 Tochter-Universen.', url: 'https://rob088.github.io/green-earth-holding/' },
    { name: 'Maya Devi Holding', desc: 'Eigenständige Holding-Webseite mit 5 Säulen & Coin-Ebene.', url: 'https://rob088.github.io/maya-devi-holding/' }
  ];
  body.innerHTML =
    '<p class="v73Kick" style="color:#38bdf8">'+esc(p.galaxy ? p.galaxy.name : 'Solutions')+' · '+esc(p.name)+'</p>'+
    '<h2>Live Tool- & Projekt-Launcher</h2>'+
    coachBanner(p) + webLinkBar(p) +
    '<div class="ytGrid">'+tools.map(t => '<a class="ytCard linkCard" href="'+esc(t.url)+'" target="_blank" rel="noopener"><b>🚀 '+esc(t.name)+'</b><small>'+esc(t.desc)+'</small></a>').join('')+'</div>';
}

function renderDipPortal(body, p){
  const pillars = [
    { id: 'ki', title: 'Bildung & KI-Kompetenz', text: 'Moderne Schulen, praxisnahe KI-Bildung für alle Generationen und offene digitale Lernräume.' },
    { id: 'verw', title: 'Digitale & schlanke Verwaltung', text: 'Bürgernahe Prozesse ohne Papierstau – transparente Anträge, schnelle Entscheidungen, offene Standards.' },
    { id: 'wirt', title: 'Nachhaltige Innovationswirtschaft', text: 'Gründungen erleichtern, Mittelstand stärken und ökologische Lösungen wirtschaftlich tragfähig machen.' },
    { id: 'buerger', title: 'Direkte Bürgerbeteiligung', text: 'Konstruktiver Dialog auf Augenhöhe mit verständlichen Projekt-Übersichten und echtem Feedback.' }
  ];
  body.innerHTML =
    '<p class="v73Kick" style="color:#f8fafc">DIP-Partei · Dynamische Innovationspartei</p>'+
    '<h2>Programmpunkte & Themen-Explorer</h2>'+
    coachBanner(p) + webLinkBar(p) +
    '<div class="ytGrid">'+pillars.map(x => '<div class="ytCard staticCard"><b>'+esc(x.title)+'</b><small>'+esc(x.text)+'</small></div>').join('')+'</div>';
}

function renderSpotifyPortal(body, p){
  const items = [
    { title: 'Deep Focus & Coding', desc: 'Ruhige elektronische & instrumentale Tracks für Flow.', url: 'https://open.spotify.com/search/deep%20focus' },
    { title: 'Creative & Film Soundtracks', desc: 'Atmosphärische Scores für Vision & Storytelling.', url: 'https://open.spotify.com/search/cinematic%20soundtrack' },
    { title: 'Business & Mindset Podcasts', desc: 'Ausgewählte Talks zu Strategie, Gründung & Klarheit.', url: 'https://open.spotify.com/search/business%20mindset%20podcast' }
  ];
  body.innerHTML =
    '<p class="v73Kick" style="color:#4ade80">Spotify Galaxie · '+esc(p.name)+'</p>'+
    '<h2>Playlists & Audio-Hub</h2>'+
    coachBanner(p) + webLinkBar(p) +
    '<div class="ytGrid">'+items.map(t => '<a class="ytCard linkCard" href="'+esc(t.url)+'" target="_blank" rel="noopener"><b>🎵 '+esc(t.title)+'</b><small>'+esc(t.desc)+'</small></a>').join('')+'</div>';
}

function renderSolarWarp(body, p){
  const g = G();
  const gals = (g && g.galaxies) || [];
  body.innerHTML =
    '<p class="v73Kick" style="color:#38bdf8">Galaxien-Warp-Tor · '+esc(p.name)+'</p>'+
    '<h2>Direkt in ein Sonnensystem starten</h2>'+
    coachBanner(p) +
    '<div class="ytGrid">'+gals.map((gal,i) => '<button type="button" class="ytCard" data-wg="'+i+'" style="border-left:3px solid '+esc(gal.color)+'"><b style="color:'+esc(gal.color)+'">'+esc(gal.short || gal.name)+'</b><small>'+gal.planets.length+' Planeten · Autopilot starten</small></button>').join('')+'</div>';
  body.querySelectorAll('[data-wg]').forEach(b => b.onclick = () => {
    const gal = gals[+b.dataset.wg];
    $('#planetPanel').hidden = true;
    if(g && gal) g.flyToGalaxy(gal);
  });
}


function renderAlphabetPortal(body, p){
  const items = [
    { name: 'Google Drive', color: '#4285F4', accent: '#34A853', url: 'https://drive.google.com/', desc: 'Cloud-Speicher & gemeinsame Ordner' },
    { name: 'Google Docs', color: '#4285F4', accent: '#93C5FD', url: 'https://docs.google.com/document/', desc: 'Dokumente live schreiben & teilen' },
    { name: 'Google Sheets', color: '#0F9D58', accent: '#34A853', url: 'https://docs.google.com/spreadsheets/', desc: 'Tabellen, Auswertungen & Kalkulationen' },
    { name: 'Google Slides', color: '#F4B400', accent: '#FBBC05', url: 'https://docs.google.com/presentation/', desc: 'Präsentationen & Pitch-Decks' },
    { name: 'Gmail', color: '#EA4335', accent: '#FCA5A5', url: 'https://mail.google.com/', desc: 'E-Mail-Postfach & Kommunikation' },
    { name: 'Google Calendar', color: '#1A73E8', accent: '#60A5FA', url: 'https://calendar.google.com/', desc: 'Termine, Wochenplan & Einladungen' },
    { name: 'Google Maps', color: '#34A853', accent: '#4285F4', url: 'https://maps.google.com/', desc: 'Karten, Routen & Orte weltweit' },
    { name: 'YouTube', color: '#FF0000', accent: '#FCA5A5', url: 'https://www.youtube.com/', desc: 'Videos, Creator, Playlists & Livestreams' },
    { name: 'Gemini', color: '#9B72CB', grad: 'linear-gradient(135deg,#4285F4,#9B72CB 52%,#D96570)', url: 'https://gemini.google.com/', desc: 'KI-Assistent von Google' }
  ];
  body.innerHTML =
    '<p class="v73Kick" style="color:#4285F4">Alphabet / Google · Offizielle Markenfarben</p>'+
    '<h2>Google-Dienste Portal</h2>'+
    coachBanner(p) + webLinkBar(p) +
    '<div class="ytGrid">'+
      items.map(it => '<a class="ytCard linkCard" href="'+esc(it.url)+'" target="_blank" rel="noopener" style="border-left:4px solid '+it.color+(it.grad?';background:'+it.grad:'')+'"><b>'+esc(it.name)+'</b><small style="'+(it.grad?'color:#fff':'')+'">'+esc(it.desc)+'</small></a>').join('')+
    '</div>';
}


function renderSpielPortal(body, p){
  const links = [
    { name: '🌟 Universal Kids / MyWorld Kids', badge: 'KIDS DIREKTSTART', color: '#38bdf8', url: 'https://rob088.github.io/universal-kids/', desc: 'Interaktive Kids-Spielewelt direkt im Browser öffnen – bunt, sicher und sofort spielbar.' },
    { name: '🌍 Universal · Heidelberg & Welten', badge: '3D-WELT', color: '#a78bfa', url: 'https://rob088.github.io/universal/', desc: 'Heidelberg-Rundgang, Steinzeit, Athen & Weltraum-Abenteuer direkt starten.' },
    { name: '✨ Eigene Welt & Galaxie bauen', badge: 'FÜR KINDER KOSTENLOS', color: '#4ade80', action: 'open-wb', desc: 'Erschaffe deine eigene durchsuchbare 3D-Galaxie mit eigenen Planeten!' },
    { name: '🎤 Alisha als Spielfigur wählen', badge: 'RAP-FÄHIGKEIT', color: '#f5c451', action: 'pick-alisha', desc: 'Sofort als Alisha mit Boom-Bap Beat & Freestyle-Rap auf allen Planeten herumlaufen!' }
  ];
  body.innerHTML =
    '<p class="v73Kick" style="color:#a78bfa">Spielgalaxie · Featured Character: Alisha</p>'+
    '<h2>Spielgalaxie & Kids-Portal</h2>'+
    '<div class="alishaHeroCard">'+
      '<img src="assets/alisha-portrait.jpg" alt="Alisha" class="alishaPortrait">'+
      '<div><span class="alishaBadge">🎤 FEATURED CHARACTER</span><h3>Alisha</h3><p>Deine neue spielbare Rap-Artistin in der Spielgalaxie und Charakter-Auswahl – mit eigenem Boom-Bap Beat, Mikrofon-Animation und Freestyle-Bars!</p><button type="button" class="tapBtn" id="pickAlishaNow">🎤 Jetzt als Alisha spielen</button></div>'+
    '</div>'+
    '<div class="ytGrid">'+
      links.map(l => l.action
        ? '<button type="button" class="ytCard" data-spact="'+l.action+'" style="border-left:4px solid '+l.color+'"><b>'+esc(l.name)+'</b><small>'+esc(l.desc)+'</small></button>'
        : '<a class="ytCard linkCard" href="'+esc(l.url)+'" target="_blank" rel="noopener" style="border-left:4px solid '+l.color+'"><b>'+esc(l.name)+' ↗</b><small>'+esc(l.desc)+'</small></a>'
      ).join('')+
    '</div>';
  const pick = () => {
    try { localStorage.setItem('rb-hero', 'alisha'); } catch(e){}
    if(window.GalaxyWalk3D && window.GalaxyWalk3D.pickHero) window.GalaxyWalk3D.pickHero('alisha');
    $('#planetPanel').hidden = true;
  };
  const b1 = $('#pickAlishaNow'); if(b1) b1.onclick = pick;
  body.querySelectorAll('[data-spact]').forEach(b => b.onclick = () => { if(b.dataset.spact === 'open-wb') renderWorldBuilder(body, p); else pick(); });
}


function renderWorldBuilder(body, p){
  const KEY = 'galaxyTwoCustomGalaxiesV73';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch(e){ return []; } };
  const draw = (msg) => {
    const list = load();
    body.innerHTML =
      '<p class="v73Kick" style="color:#38bdf8">Spielgalaxie · Eigene Welt & Galaxie bauen</p>'+
      '<div class="wvHeadRow"><h2>Eigene Galaxie erschaffen</h2><span class="alishaBadge">Für Kinder kostenlos · 2 Monate Gratis-Test (Pro-Galaxie in Vorbereitung)</span></div>'+
      '<div class="alishaHeroCard">'+
        '<img src="assets/alisha-portrait.jpg" alt="Alisha" class="alishaPortrait">'+
        '<div><h3>Bau deine eigene Galaxie</h3><p>Gib deiner Galaxie einen Namen, wähle deine Farbe und eigene Planeten. Sie wird sofort in Galaxy Two eingetragen – suchbar über „Spring hin“, anfliegbar und als 3D-Kugel begehbar!</p></div>'+
      '</div>'+
      '<div class="v73Card">'+
        '<div class="wbGrid">'+
          '<label><span>Name deiner Galaxie</span><input id="wbName" type="text" placeholder="z. B. Alishas Beat-Galaxie" value="Alishas Beat-Galaxie"></label>'+
          '<label><span>Akzentfarbe</span><input id="wbCol" type="color" value="#38bdf8"></label>'+
          '<label class="wbFull"><span>Kurzbeschreibung / Motto</span><input id="wbTag" type="text" placeholder="Worum geht es in deiner Welt?" value="Musik, Freestyle & kreative 3D-Welten"></label>'+
          '<label class="wbFull"><span>Deine Planeten (kommagetrennt)</span><input id="wbPl" type="text" value="Beat-Planet, Studio-Welt, Kids-Arena"></label>'+
        '</div>'+
        '<div class="v73Foot"><button type="button" class="tapBtn" id="wbCreate">✨ Galaxie jetzt erschaffen & anfliegen</button>'+(msg?'<span class="sub" style="color:#4ade80">'+esc(msg)+'</span>':'')+'</div>'+
      '</div>'+
      (list.length ? '<h3 style="margin:14px 0 8px">Deine erstellten Galaxien ('+list.length+')</h3><div class="ytGrid">'+list.map((g,i) => '<button type="button" class="ytCard" data-flycg="'+esc(g.id)+'" style="border-left:4px solid '+esc(g.color)+'"><b>🌌 '+esc(g.name)+'</b><small>'+esc((g.planets||[]).join(' · '))+'</small></button>').join('')+'</div>' : '');
    const btn = $('#wbCreate');
    if(btn) btn.onclick = () => {
      const name = ($('#wbName').value || '').trim();
      if(!name) return;
      const color = $('#wbCol').value || '#38bdf8';
      const tagline = ($('#wbTag').value || '').trim() || 'Eigene Galaxie in Galaxy Two';
      const pNames = ($('#wbPl').value || 'Heimatwelt').split(',').map(s => s.trim()).filter(Boolean);
      const id = 'custom-' + Date.now().toString(36);
      const rec = { id, name, color, tagline, planets: pNames.length ? pNames : ['Heimatwelt'] };
      const all = load(); all.push(rec);
      try { localStorage.setItem(KEY, JSON.stringify(all)); } catch(e){}
      const gApi = G();
      if(gApi && gApi.galaxies){
        const gi = gApi.galaxies.length;
        const newGal = {
          id, name, short: name, color, color2: '#f5c451',
          center: [(-2400 + (all.length - 1) * 1800), 1400, -10800 - (all.length - 1) * 900],
          desc: tagline, planets: []
        };
        rec.planets.forEach((pn, pi) => {
          const pl = {
            name: pn, color, globeR: 88, galaxy: newGal,
            orbitR: 215 + pi * 92, angle: pi * 1.6, orbitSpeed: 0.012, yOff: 0,
            pos: [newGal.center[0] + 215 + pi * 92, newGal.center[1], newGal.center[2]],
            r: pi === 0 ? 44 : 32, ring: pi === 1, seed: gi * 31 + pi * 7,
            desc: tagline,
            v73Coach: { name: 'Alisha', role: 'Welt-Guide', color, greeting: 'Willkommen auf deinem eigenen Planeten ' + pn + '!' },
            stations: [{ title: '✨ ' + pn + ' · Eigene Welt', text: tagline, v73Portal: 'solar-warp' }]
          };
          newGal.planets.push(pl);
          gApi.planets.push(pl);
        });
        newGal.maxOrbit = 215 + rec.planets.length * 92;
        gApi.galaxies.push(newGal);
        // Auch in die Galaxie-Navigation einhängen
        const nav = $('#galNav');
        if(nav){
          const nb = document.createElement('button');
          nb.type = 'button'; nb.dataset.gal = String(gi); nb.style.color = color;
          nb.innerHTML = '<i style="background:'+color+';color:'+color+'"></i>' + esc(name);
          nav.appendChild(nb);
        }
        $('#planetPanel').hidden = true;
        gApi.flyToGalaxy(newGal);
      } else {
        draw('Galaxie gespeichert!');
      }
    };
    body.querySelectorAll('[data-flycg]').forEach(b => b.onclick = () => {
      const gApi = G();
      const targetGal = gApi && gApi.galaxies.find(x => x.id === b.dataset.flycg);
      if(targetGal){ $('#planetPanel').hidden = true; gApi.flyToGalaxy(targetGal); }
    });
  };
  draw('');
}

function openV73Portal(p, st){
  const type = st && st.v73Portal;
  if(type === 'heidelberg-camp'){
    if(window.GalaxyWalk3D && window.GalaxyWalk3D.openCampMenu){
      window.GalaxyWalk3D.openCampMenu();
      return true;
    }
  }
  if(type === 'hangar-open'){
    openHangar();
    return true;
  }
  const panel = $('#planetPanel');
  const body = $('#planetPanel .body');
  if(!panel || !body) return false;
  if(type === 'youtube-top10'){ renderYouTubePortal(body, p, st); panel.hidden = false; return true; }
  if(type === 'wikipedia-live'){ renderWikipediaPortal(body, p, st); panel.hidden = false; return true; }
  if(type === 'weltvision-blitzlicht'){ renderWeltvisionPortal(body, p, st); panel.hidden = false; return true; }
  if(type === 'coaching-live'){ renderCoachingPortal(body, p, st); panel.hidden = false; return true; }
  if(type === 'tools-live'){ renderToolsPortal(body, p, st); panel.hidden = false; return true; }
  if(type === 'dip-live'){ renderDipPortal(body, p, st); panel.hidden = false; return true; }
  if(type === 'spotify-live'){ renderSpotifyPortal(body, p, st); panel.hidden = false; return true; }
  if(type === 'solar-warp'){ renderSolarWarp(body, p); panel.hidden = false; return true; }
  if(type === 'alphabet-live'){ renderAlphabetPortal(body, p); panel.hidden = false; return true; }
  if(type === 'spiel-live'){ renderSpielPortal(body, p); panel.hidden = false; return true; }
  if(type === 'world-builder'){ renderWorldBuilder(body, p); panel.hidden = false; return true; }
  if(type === 'holding-live' || type === 'heidelberg-info'){
    body.innerHTML =
      '<p class="v73Kick" style="color:'+esc(p.galaxy ? p.galaxy.color : '#38bdf8')+'">'+esc(p.galaxy ? p.galaxy.name : '')+' · '+esc(p.name)+'</p>'+
      '<h2>'+esc(st.title)+'</h2><p>'+esc(st.text)+'</p>'+
      coachBanner(p) + webLinkBar(p) +
      (st.link ? '<p><a class="tapBtn" href="'+esc(st.link)+'" target="_blank" rel="noopener">🌐 Direkt öffnen ↗</a></p>' : '');
    panel.hidden = false;
    return true;
  }
  return false;
}

window.V73Portal = {
  open: openV73Portal,
  openHangar,
  setViewMode,
  triggerBlitzlichtFlash,
  get viewMode(){ return viewMode; }
};

function init(){
  mountTopBarControls();
  upgradeLandButton();
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
