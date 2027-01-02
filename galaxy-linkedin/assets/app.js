import { COMPANIES, SAMPLE_NOTE } from './data.js';
import { createGalaxy } from './scene.js';

const $ = s => document.querySelector(s);
const canvas = $('#scene');

const I18N = {
  de: {
    kicker: 'Pitch-Demo · Robin Brandt',
    title: 'Galaxy',
    subtitle: 'Jede Firma ein Sonnensystem',
    galaxy: 'Galaxie',
    pitch: 'Pitch',
    hintGalaxy: 'Sonnensystem antippen · ziehen zum Umschauen · scrollen zum Zoomen',
    hintSystem: 'Planet antippen, um das Team zu sehen · zurück zur Galaxie oben',
    hintPlanet: 'Kamera kreist um den Planeten · Reiter Live, Tools, Blog, Posts',
    introKicker: 'Konzept für LinkedIn',
    introTitle: 'Jede Firma ein Sonnensystem',
    introP1: 'Jede Firma, die auf LinkedIn existiert, erscheint als eigenes Sonnensystem. Die Sonne in der Mitte ist die Firma, die Planeten sind ihre Teams.',
    introP2: 'Wer einen Planeten anfliegt, sieht live, woran das Team arbeitet, welche Tools es nutzt, und kann Blogs und Posts lesen. Eine Galaxie-Übersicht macht den Wechsel zwischen Firmen leicht.',
    introP3: 'Für LinkedIn entsteht daraus ein räumlicher Einstieg in Employer Branding, Recruiting, echten Teameinblick und mehr Engagement. Mitglieder bleiben, weil Entdecken und Lesen zusammenkommen.',
    introP4: 'Diese Demo zeigt drei fiktive Beispielfirmen. Alle Inhalte sind als Beispieldaten gekennzeichnet. Preis nach Absprache.',
    enter: 'Galaxie betreten',
    deck: 'Zur Präsentation',
    fine: 'Entwurf · noindex · keine echten Firmen, keine Logos Dritter, keine echten Personen.',
    panelKicker: 'Team-Planet · Beispieldaten',
    live: 'Live',
    tools: 'Tools',
    blog: 'Blog',
    posts: 'Posts',
    liveNow: 'Simulierter Aktivitäts-Feed',
    close: 'Schließen',
    lang: 'EN'
  },
  en: {
    kicker: 'Pitch demo · Robin Brandt',
    title: 'Galaxy',
    subtitle: 'Every company a solar system',
    galaxy: 'Galaxy',
    pitch: 'Pitch',
    hintGalaxy: 'Tap a solar system · drag to look around · scroll to zoom',
    hintSystem: 'Tap a planet to see the team · return to the galaxy above',
    hintPlanet: 'Camera orbits the planet · tabs Live, Tools, Blog, Posts',
    introKicker: 'Concept for LinkedIn',
    introTitle: 'Every company a solar system',
    introP1: 'Every company that exists on LinkedIn appears as its own solar system. The sun at the centre is the company; the planets are its teams.',
    introP2: 'Fly to a planet to see what the team is working on, which tools it uses, and to read the team’s blogs and posts. A galaxy overview makes switching between companies easy.',
    introP3: 'For LinkedIn this becomes a spatial entry into employer branding, recruiting, real team insight and stronger engagement. Members stay because discovery and reading belong together.',
    introP4: 'This demo shows three fictional sample companies. All content is marked as sample data. Price on request.',
    enter: 'Enter the galaxy',
    deck: 'Open the presentation',
    fine: 'Draft · noindex · no real companies, no third-party logos, no real people.',
    panelKicker: 'Team planet · sample data',
    live: 'Live',
    tools: 'Tools',
    blog: 'Blog',
    posts: 'Posts',
    liveNow: 'Simulated activity feed',
    close: 'Close',
    lang: 'DE'
  }
};

let lang = localStorage.getItem('galaxy-linkedin-lang') === 'en' ? 'en' : 'de';
let tab = 'live';
let current = { company: null, team: null };
let liveTimer = 0;
let liveTick = 0;

function t(key){ return I18N[lang][key]; }
function loc(obj){ return obj?.[lang] ?? obj?.de ?? obj; }

function applyChrome(){
  document.documentElement.lang = lang;
  $('#kicker').textContent = t('kicker');
  $('#title').textContent = t('title');
  $('#subtitle').textContent = t('subtitle');
  $('#sampleBadge').textContent = SAMPLE_NOTE[lang];
  $('#langBtn').textContent = t('lang');
  $('#galaxyBtn').textContent = t('galaxy');
  $('#introBtn').textContent = t('pitch');
  $('#introKicker').textContent = t('introKicker');
  $('#introTitle').textContent = t('introTitle');
  $('#introP1').textContent = t('introP1');
  $('#introP2').textContent = t('introP2');
  $('#introP3').textContent = t('introP3');
  $('#introP4').textContent = t('introP4');
  $('#enterBtn').textContent = t('enter');
  $('#introFine').textContent = t('fine');
  document.querySelector('#intro a.btn').textContent = t('deck');
  $('#panelKicker').textContent = t('panelKicker');
  $('#closePanel').setAttribute('aria-label', t('close'));
  document.querySelectorAll('#tabs button').forEach(btn => {
    btn.textContent = t(btn.dataset.tab);
  });
  updateHint();
  renderDock();
  if(current.team) renderPanel();
}

function updateHint(){
  const mode = galaxy?.getState().mode || 'galaxy';
  $('#hint').textContent = mode === 'planet' ? t('hintPlanet') : mode === 'system' ? t('hintSystem') : t('hintGalaxy');
}

function companyById(id){ return COMPANIES.find(c => c.id === id); }
function teamById(company, id){ return company?.teams.find(tm => tm.id === id); }

function renderDock(){
  const dock = $('#dock');
  const st = galaxy?.getState();
  if(!st || st.mode === 'galaxy'){ dock.hidden = true; dock.innerHTML = ''; document.body.classList.remove('dock-open'); return; }
  document.body.classList.add('dock-open');
  const company = companyById(st.companyId);
  dock.hidden = false;
  dock.innerHTML = company.teams.map(tm =>
    `<button type="button" data-team="${tm.id}" aria-current="${tm.id === st.teamId}">${loc(tm.name)}</button>`
  ).join('');
}

function renderLabels(list){
  const root = $('#labels');
  const keep = new Set();
  list.forEach(item => {
    const id = item.kind === 'sun' ? `sun-${item.companyId}` : `tm-${item.companyId}-${item.teamId}`;
    keep.add(id);
    let el = root.querySelector(`[data-id="${id}"]`);
    if(!el){
      el = document.createElement('button');
      el.className = 'lbl ' + (item.kind === 'sun' ? 'sun' : 'team');
      el.dataset.id = id;
      el.type = 'button';
      el.addEventListener('click', () => {
        if(el.dataset.kind === 'sun') selectCompany(el.dataset.company);
        else selectPlanet(el.dataset.company, el.dataset.team);
      });
      root.appendChild(el);
    }
    el.dataset.kind = item.kind;
    el.dataset.company = item.companyId;
    el.dataset.team = item.teamId || '';
    const company = companyById(item.companyId);
    if(item.kind === 'sun'){
      el.innerHTML = `<b>${company.name}</b><small>${loc(company.sector)}</small>`;
    } else {
      const team = teamById(company, item.teamId);
      el.innerHTML = `<b>${loc(team.name)}</b>`;
    }
    const x = Math.max(56, Math.min(innerWidth - 56, item.x));
    const y = Math.max(96, Math.min(innerHeight - 120, item.y));
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.hidden = item.y < 78;
  });
  [...root.children].forEach(el => { if(!keep.has(el.dataset.id)) el.remove(); });
}

function feedItems(team){
  const items = loc(team.live).slice();
  if(liveTick % 2 === 1){
    items.unshift({
      t: lang === 'de' ? 'gerade eben' : 'just now',
      who: lang === 'de' ? 'Simulation' : 'Simulation',
      text: lang === 'de'
        ? `Neuer Beispielimpuls im Team ${loc(team.name)}. Keine echten Personen.`
        : `New sample pulse on the ${loc(team.name)} team. No real people.`
    });
  }
  return items;
}

function renderPanel(){
  const { company, team } = current;
  if(!company || !team) return;
  $('#panel').hidden = false;
  $('#panelTitle').textContent = loc(team.name);
  $('#panelSub').textContent = `${company.name} · ${SAMPLE_NOTE[lang]}`;
  document.querySelectorAll('#tabs button').forEach(btn => {
    btn.setAttribute('aria-selected', btn.dataset.tab === tab ? 'true' : 'false');
  });
  const body = $('#panelBody');
  if(tab === 'live'){
    body.innerHTML = `<p class="panel-sub"><span class="live-dot"></span>${t('liveNow')}</p><div class="feed">${
      feedItems(team).map(it => `<article class="card"><div class="meta"><span>${it.who}</span><span>${it.t}</span></div><p>${it.text}</p></article>`).join('')
    }</div>`;
  } else if(tab === 'tools'){
    body.innerHTML = `<div class="tools">${loc(team.tools).map(x => `<span>${x}</span>`).join('')}</div>`;
  } else if(tab === 'blog'){
    body.innerHTML = `<div class="feed">${loc(team.blog).map(x => `<article class="card"><h3>${x.title}</h3><p>${x.excerpt}</p></article>`).join('')}</div>`;
  } else {
    body.innerHTML = `<div class="feed">${loc(team.posts).map(x => `<article class="card"><h3>${x.title}</h3><p>${x.text}</p></article>`).join('')}</div>`;
  }
}

function closePanel(){
  $('#panel').hidden = true;
  current = { company: null, team: null };
  clearInterval(liveTimer);
}

function selectCompany(id, snap){
  closePanel();
  galaxy.enterSystem(id, snap);
  renderDock();
  updateHint();
}

function selectPlanet(companyId, teamId, snap){
  const company = companyById(companyId);
  const team = teamById(company, teamId);
  current = { company, team };
  tab = 'live';
  galaxy.enterPlanet(companyId, teamId, snap);
  renderDock();
  updateHint();
  renderPanel();
  clearInterval(liveTimer);
  liveTimer = setInterval(() => {
    if(document.hidden || tab !== 'live' || !current.team) return;
    liveTick += 1;
    renderPanel();
  }, 7000);
}

let galaxy;
try {
  galaxy = createGalaxy(canvas, {
    onSelectCompany: selectCompany,
    onSelectPlanet: selectPlanet,
    onLabels: renderLabels
  });
} catch (err) {
  $('#fallback').classList.add('show');
  console.error(err);
}

$('#enterBtn').addEventListener('click', () => { $('#intro').hidden = true; document.body.classList.remove('intro-open'); });
$('#introBtn').addEventListener('click', () => { $('#intro').hidden = false; document.body.classList.add('intro-open'); });
$('#galaxyBtn').addEventListener('click', () => {
  closePanel();
  galaxy?.enterGalaxy();
  renderDock();
  updateHint();
});
$('#closePanel').addEventListener('click', () => {
  closePanel();
  if(galaxy?.getState().companyId) galaxy.enterSystem(galaxy.getState().companyId);
  updateHint();
});
$('#langBtn').addEventListener('click', () => {
  lang = lang === 'de' ? 'en' : 'de';
  localStorage.setItem('galaxy-linkedin-lang', lang);
  applyChrome();
  document.body.classList.toggle('intro-open', !$('#intro').hidden);
});
$('#tabs').addEventListener('click', ev => {
  const btn = ev.target.closest('button[data-tab]');
  if(!btn) return;
  tab = btn.dataset.tab;
  renderPanel();
});
$('#dock').addEventListener('click', ev => {
  const btn = ev.target.closest('button[data-team]');
  if(!btn) return;
  const st = galaxy.getState();
  selectPlanet(st.companyId, btn.dataset.team);
});

const params = new URLSearchParams(location.search);
if(params.has('embed') || params.has('company') || params.has('planet')){
  $('#intro').hidden = true;
  document.body.classList.remove('intro-open');
}
if(params.has('embed')) document.body.classList.add('embed');
applyChrome();
if(params.get('company') && galaxy){
  const companyId = params.get('company');
  const planetId = params.get('planet');
  if(planetId) selectPlanet(companyId, planetId, true);
  else selectCompany(companyId, true);
}
window.__GALAXY_LINKEDIN = {
  getState: () => galaxy?.getState(),
  selectCompany,
  selectPlanet,
  setLang: code => { lang = code === 'en' ? 'en' : 'de'; applyChrome(); }
};
