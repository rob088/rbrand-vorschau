// Galaxy Two v7.3 – Eigenes Sonnensystem (Start mit Erde/Heidelberg), Coaches & Live-Planetenportale
// Lizenzsauber: keine externen CDNs, 100% eigene prozedurale Bausteine, nur Maya als Meister, ohne Zahlungslinks.
(function(){
'use strict';
const GAL = window.GALAXIES;
if(!Array.isArray(GAL)) return;

// ---------- 1. Eigenes Start-Sonnensystem mit der Erde ----------
const solar = {
  id: 'sonnensystem',
  name: 'Unser Sonnensystem',
  short: 'Sonnensystem · Erde',
  color: '#38bdf8',
  color2: '#f5c451',
  center: [0, 340, 1450],
  desc: 'Dein Startpunkt im All: Von der Sonne und der Erde (Heidelberg-Rundgang & 3D-Lager) startest du mit deinem Raumschiff in alle Galaxien.',
  isHomeSolar: true,
  planets: [
    {
      name: 'Erde · Heidelberg',
      color: '#38bdf8',
      color2: '#4ade80',
      isEarth: true,
      heidelberg: true,
      globeR: 138,
      webUrl: 'https://rob088.github.io/universal/',
      desc: 'Unsere Heimatwelt: Universal Heidelberg-Rundgang mit 3D-Schloss, Alter Brücke, Neckar, 3D-Charakter-Animation und interaktivem RTS-Zeltlager.',
      v73Coach: {
        name: 'Maya',
        role: 'Meister · Heidelberg-Führung & Lagerbau',
        color: '#f5c451',
        greeting: 'Willkommen auf der Erde in Heidelberg! Geh über die Hügel zum Schloss, zur Alten Brücke oder tippe das Zeltsymbol an, um dein Lager aufzubauen.',
        tips: [
          'Klicke das goldene Zeltlager (oder ⛺ Lager bauen), um Gebäude zu errichten und Helfer zu entsenden.',
          'Setze einen Sammelpunkt (🚩), damit deine animierten Helfer über die Hügel dorthin marschieren.',
          'Laufe weiter über die Bergkuppen bis auf die Rückseite der Erde – die gesamte Kugel ist begehbar.'
        ]
      },
      stations: [
        { title: '⛺ Zeltlager (RTS-Aufbau)', text: 'Errichte Zeltlager, Werkstatt, Marktplatz und Aussichtsturm, sammle Ressourcen, setze Sammelpunkte und entsende animierte Helfer.', v73Portal: 'heidelberg-camp' },
        { title: 'Heidelberger Schloss', text: 'Wahrzeichen auf dem Königstuhl-Hügel über dem Neckartal – begehbarer Aussichtspunkt im 3D-Rundgang.', link: 'https://rob088.github.io/universal/', v73Portal: 'heidelberg-info', spot: 'schloss' },
        { title: 'Alte Brücke & Neckar', text: 'Rote Sandsteinbögen und Brückentor über dem Neckar – zentraler Knotenpunkt der Altstadt-Promenade.', link: 'https://de.wikipedia.org/wiki/Alte_Br%C3%BCcke_(Heidelberg)', v73Portal: 'wikipedia-live', wikiTopic: 'Heidelberg' },
        { title: 'Hauptstraße & Marktplatz', text: 'Lebendige Altstadt-Meile mit Universal-Funktionen und direktem Start in die anderen Galaxien.', link: 'https://rob088.github.io/universal/', v73Portal: 'heidelberg-info', spot: 'altstadt' },
        { title: '🌍 Fernseite · Sternwarte Königstuhl', text: 'Auf der gegenüberliegenden Erdhalbkugel: Ausblick ins tiefe All und Direkt-Warp zu allen Galaxien.', v73Portal: 'solar-warp' }
      ]
    },
    {
      name: 'Sonne · Start-Hub',
      color: '#f5c451',
      color2: '#fb923c',
      globeR: 132,
      webUrl: 'https://rob088.github.io/rbrand-vorschau/',
      desc: 'Das leuchtende Zentrum unseres Sonnensystems – Warp-Tor in alle 26+ Galaxien von Galaxy Two.',
      v73Coach: {
        name: 'Nova',
        role: 'Navigations-Guide · Sonnensystem',
        color: '#fde68a',
        greeting: 'Von hier erreichst du jede Galaxie im Universum – oder lande direkt nebenan auf der Erde in Heidelberg.',
        tips: [
          'Öffne oben jederzeit den 🚀 Hangar, um dein Raumschiff optisch anzupassen.',
          'Nutze den Umschalter 3D-Ansicht ⇄ Webseite, um nahtlos zwischen Planet und Live-Seite zu wechseln.'
        ]
      },
      stations: [
        { title: '🌌 Galaxien-Warp-Tor', text: 'Direktsprung zu YouTube, Wikipedia, welTVision, R.Brandt Solutions, Coachings, DIP und den Holdings.', v73Portal: 'solar-warp' },
        { title: '🚀 Raumschiff-Hangar', text: 'Passe Rumpffarbe, Flügel-Kit, Triebwerk-Glut und Cockpit-Tönung deines sichtbaren 3D-Raumschiffs an.', v73Portal: 'hangar-open' },
        { title: 'Sonnensystem-Wissen (Live)', text: 'Live-Artikel aus der Wikipedia über unser Sonnensystem (CC BY-SA 4.0).', link: 'https://de.wikipedia.org/wiki/Sonnensystem', v73Portal: 'wikipedia-live', wikiTopic: 'Sonnensystem' }
      ]
    },
    {
      name: 'Merkur',
      color: '#cbd5e1',
      color2: '#94a3b8',
      globeR: 60,
      webUrl: 'https://de.wikipedia.org/wiki/Merkur_(Planet)',
      desc: 'Der innerste, kraterreiche Planet – kompakte 3D-Kugel mit klar sichtbarer Horizontkrümmung.',
      v73Coach: { name: 'Orbis', role: 'Planeten-Guide', color: '#cbd5e1', greeting: 'Merkur ist kompakt – hier spürst du die echte Kugelkrümmung nach wenigen Schritten.' },
      stations: [
        { title: 'Merkur Live-Fakten', text: 'Live-Zusammenfassung über den sonnennächsten Planeten.', link: 'https://de.wikipedia.org/wiki/Merkur_(Planet)', v73Portal: 'wikipedia-live', wikiTopic: 'Merkur_(Planet)' },
        { title: 'Krater-Observatorium (Rückseite)', text: 'Schnellsprung zurück zur Erde oder in andere Galaxien.', v73Portal: 'solar-warp' }
      ]
    },
    {
      name: 'Venus',
      color: '#fbbf24',
      color2: '#fde68a',
      globeR: 84,
      webUrl: 'https://de.wikipedia.org/wiki/Venus_(Planet)',
      desc: 'Goldene Wolkenwelt mit leuchtender Atmosphäre und hügeligen Vulkan-Plateaus.',
      v73Coach: { name: 'Aurelia', role: 'Atmosphären-Guide', color: '#fde68a', greeting: 'Willkommen über den goldenen Hügeln der Venus!' },
      stations: [
        { title: 'Venus Live-Fakten', text: 'Live-Artikel der Wikipedia über die Venus (CC BY-SA 4.0).', link: 'https://de.wikipedia.org/wiki/Venus_(Planet)', v73Portal: 'wikipedia-live', wikiTopic: 'Venus_(Planet)' },
        { title: 'Wolken-Aussichtspunkt', text: 'Weiterflug zu anderen Welten.', v73Portal: 'solar-warp' }
      ]
    },
    {
      name: 'Mars',
      color: '#ef4444',
      color2: '#fb923c',
      globeR: 76,
      webUrl: 'https://de.wikipedia.org/wiki/Mars_(Planet)',
      desc: 'Der Rote Planet mit zerklüfteten Hügeln, Tälern und Pionier-Außenposten.',
      v73Coach: { name: 'Ares-Guide', role: 'Mars-Pionier', color: '#fb923c', greeting: 'Erkunde die roten Hügelkette bis zur gegenüberliegenden Mars-Hemisphäre.' },
      stations: [
        { title: 'Mars Live-Fakten', text: 'Live-Wissen über den Mars direkt aus Wikipedia.', link: 'https://de.wikipedia.org/wiki/Mars_(Planet)', v73Portal: 'wikipedia-live', wikiTopic: 'Mars_(Planet)' },
        { title: 'Olympus-Grat (Rückseite)', text: 'Warp-Verbindung zur Erde und ins tiefe All.', v73Portal: 'solar-warp' }
      ]
    },
    {
      name: 'Jupiter',
      color: '#f59e0b',
      color2: '#fde68a',
      globeR: 136,
      webUrl: 'https://de.wikipedia.org/wiki/Jupiter_(Planet)',
      desc: 'Der größte Planet des Sonnensystems – weiter Horizont und majestätische Wolkenbänder.',
      v73Coach: { name: 'Jovis', role: 'Riesenplaneten-Guide', color: '#fbbf24', greeting: 'Auf Jupiter ist der Horizont riesig – perfekt für lange Erkundungstouren.' },
      stations: [
        { title: 'Jupiter Live-Fakten', text: 'Live-Artikel über den Gasriesen Jupiter.', link: 'https://de.wikipedia.org/wiki/Jupiter_(Planet)', v73Portal: 'wikipedia-live', wikiTopic: 'Jupiter_(Planet)' },
        { title: 'Großer Sturm-Aussichtspunkt', text: 'Direktflug zu allen Galaxien.', v73Portal: 'solar-warp' }
      ]
    },
    {
      name: 'Saturn',
      color: '#eab308',
      color2: '#fef08a',
      globeR: 126,
      webUrl: 'https://de.wikipedia.org/wiki/Saturn_(Planet)',
      desc: 'Ringplanet am Rand des Sonnensystems – Sprungbrett in die äußeren Internet-Galaxien.',
      v73Coach: { name: 'Kronos-Guide', role: 'Ring-Navigator', color: '#fef08a', greeting: 'Von den Ringen des Saturn geht es direkt hinaus in die großen Galaxien.' },
      stations: [
        { title: 'Saturn Live-Fakten', text: 'Live-Artikel über Saturn und sein Ringsystem.', link: 'https://de.wikipedia.org/wiki/Saturn_(Planet)', v73Portal: 'wikipedia-live', wikiTopic: 'Saturn_(Planet)' },
        { title: 'Äußeres Sprungtor', text: 'Starte in jedes beliebige Sonnensystem.', v73Portal: 'solar-warp' }
      ]
    }
  ]
};

if(!GAL.some(g => g.id === 'sonnensystem')) {
  GAL.unshift(solar);
}

// ---------- 2. Planeten aller Universen mit Coaches, Live-Portalen & direkten Webseiten-URLs anreichern ----------
const GAL_DEFAULTS = {
  brandt: {
    webUrl: 'https://rob088.github.io/rbrand-vorschau/',
    portal: 'tools-live',
    coach: { name: 'Tek', role: 'Brand & Tool-Coach · R.Brandt Solutions', color: '#38bdf8', greeting: 'Willkommen bei R.Brandt Solutions! Starte unsere Business-Tools und Strategien direkt hier auf dem Planeten.' }
  },
  coachings: {
    webUrl: 'https://rob088.github.io/rbrand-vorschau/',
    portal: 'coaching-live',
    coach: { name: 'Doris Mayer', role: 'Mindset- & Business-Coach', color: '#f5c451', greeting: 'Hol dir jetzt deinen Live-Coaching-Impuls – klar, direkt umsetzbar und ohne Umwege.' }
  },
  universal: {
    webUrl: 'https://rob088.github.io/universal/',
    portal: 'tools-live',
    coach: { name: 'Maya', role: 'Meister · Universal Solutions', color: '#a855f7', greeting: 'Universal verbindet Business-Tools, Franchising und Erlebnisse auf einer klaren Plattform.' }
  },
  weltvision: {
    webUrl: 'https://www.youtube.com/@welTVision',
    portal: 'weltvision-blitzlicht',
    isWeltvision: true,
    coach: { name: 'Simon', role: 'Film- & Format-Director · welTVision', color: '#34d399', greeting: 'Tippe auf das Blitzlicht-Portal! Dort warten alle welTVision-Formate: Filme, Serien wie TRUE STORY, Musikvideos, Dokus und Social Media.' }
  },
  truestory: {
    webUrl: 'https://www.youtube.com/@welTVision',
    portal: 'weltvision-blitzlicht',
    isWeltvision: true,
    coach: { name: 'Simon', role: 'Showrunner · TRUE STORY', color: '#fb923c', greeting: 'TRUE STORY im 3D-Medienportal: Schau direkt in die Formate und Episoden-Vorschauen.' }
  },
  dip: {
    webUrl: 'https://rob088.github.io/rbrand-vorschau/',
    portal: 'dip-live',
    coach: { name: 'Klara', role: 'Programm-Guide · DIP-Partei', color: '#f8fafc', greeting: 'Entdecke die Kernthemen der Dynamischen Innovationspartei – Bildung & KI, digitale Verwaltung und nachhaltige Wirtschaft.' }
  },
  youtube: {
    webUrl: 'https://www.youtube.com/',
    portal: 'youtube-top10',
    coach: { name: 'Creator-Coach', role: 'Top-10 YouTuber, Playlists & Livestreams', color: '#ff0033', greeting: 'Auf diesem Planeten laufen die 10 größten YouTuber (inkl. MrBeast), kuratierte Playlists und Livestreams direkt abspielbar!' }
  },
  wikipedia: {
    webUrl: 'https://de.wikipedia.org/',
    portal: 'wikipedia-live',
    coach: { name: 'Lexa', role: 'Wissens-Guide · Wikipedia (CC BY-SA 4.0)', color: '#e2e8f0', greeting: 'Suche und lies echte Live-Artikel direkt aus der deutschsprachigen Wikipedia – mit sauberer CC-BY-SA-Quellenangabe.' }
  },
  spotify: {
    webUrl: 'https://open.spotify.com/',
    portal: 'spotify-live',
    coach: { name: 'Beat-Guide', role: 'Musik- & Playlist-Kurator', color: '#4ade80', greeting: 'Starte Fokus-Playlists, Podcasts oder Soundtracks direkt aus dem Spotify-Portal.' }
  },
  netflix: {
    webUrl: 'https://www.netflix.com/',
    portal: 'weltvision-blitzlicht',
    coach: { name: 'Cine-Guide', role: 'Serien- & Film-Guide', color: '#ef4444', greeting: 'Entdecke Serien-, Film- und Doku-Empfehlungen direkt im Medienportal.' }
  },
  greenearth: {
    webUrl: 'https://rob088.github.io/green-earth-holding/',
    portal: 'holding-live',
    coach: { name: 'Gaia-Guide', role: 'Holding-Navigator · Green Earth', color: '#46d68c', greeting: 'Green Earth Holding mit allen 10 Tochter-Universen – direkt hier oder auf der eigenständigen Webseite.' }
  },
  mayadevi: {
    webUrl: 'https://rob088.github.io/maya-devi-holding/',
    portal: 'holding-live',
    coach: { name: 'Maya', role: 'Meister · Maya Devi Holding', color: '#8ec5ff', greeting: 'Maya Devi Holding mit fünf Säulen und Coin-Ebene – komplett erkundbar im 3D-System und auf der Holding-Seite.' }
  }
};

GAL.forEach(g => {
  const def = GAL_DEFAULTS[g.id];
  (g.planets || []).forEach((p, idx) => {
    if(!p.globeR) {
      p.globeR = Math.round(Math.min(130, Math.max(62, 66 + (idx === 0 ? 34 : (idx % 3) * 14))));
    }
    if(!p.webUrl) {
      const extLink = (p.stations || []).map(s => s.link).find(u => u && /^https?:\/\//.test(u) && !/galaxy-two\/?(\?|$)/.test(u));
      p.webUrl = extLink || g.holdingUrl || (def && def.webUrl) || 'https://rob088.github.io/rbrand-vorschau/';
    }
    if(def) {
      if(!p.v73Coach) p.v73Coach = def.coach;
      if(def.isWeltvision) p.isWeltvision = true;
      p.stations = p.stations || [];
      // Primäre Live-Portal-Station sicherstellen
      const hasPortal = p.stations.some(s => s.v73Portal);
      if(!hasPortal) {
        if(def.portal === 'youtube-top10') {
          p.stations.unshift({
            title: '▶ Top 10 YouTuber, Playlists & Livestreams',
            text: 'MrBeast, T-Series, Cocomelon, SET India, Vlad & Niki, Kids Diana Show, Like Nastya, Stokes Twins, Zee Music & PewDiePie – direkt abspielbar.',
            link: 'https://www.youtube.com/',
            v73Portal: 'youtube-top10',
            focusCreator: p.name
          });
        } else if(def.portal === 'wikipedia-live') {
          p.stations.unshift({
            title: '📖 Wikipedia Live-Suche & Artikel-Leser',
            text: 'Suche und lies echte Live-Zusammenfassungen aus der Wikipedia (CC BY-SA 4.0).',
            link: 'https://de.wikipedia.org/',
            v73Portal: 'wikipedia-live',
            wikiTopic: p.name === 'Hauptseite' || p.name === 'Suche' ? 'Galaxie' : p.name
          });
        } else if(def.portal === 'weltvision-blitzlicht') {
          p.stations.unshift({
            title: '📸 Blitzlicht · welTVision Medienportal',
            text: 'Kamerablitz auslösen und alle welTVision-Formate direkt erkunden: Filme, Serien (TRUE STORY), Musikvideos, Dokus & Social Media.',
            link: 'https://www.youtube.com/@welTVision',
            v73Portal: 'weltvision-blitzlicht'
          });
        } else if(def.portal === 'coaching-live') {
          p.stations.unshift({
            title: '✨ Live-Coaching-Impuls & Session-Player',
            text: 'Wähle deinen Fokus (Klarheit, Positionierung, Fokus-Sprint oder Energie) und starte sofort deine 3-Schritte-Session.',
            v73Portal: 'coaching-live',
            coachName: p.name
          });
        } else if(def.portal === 'tools-live') {
          p.stations.unshift({
            title: '🛠️ Live Tool- & Business-Launcher',
            text: 'Direktzugriff auf die echten R.Brandt- & Universal-Tools, Repositories und Live-Vorschauen.',
            link: p.webUrl,
            v73Portal: 'tools-live'
          });
        } else if(def.portal === 'dip-live') {
          p.stations.unshift({
            title: '🏛️ DIP-Partei · Themen & Programm-Explorer',
            text: 'Interaktive Übersicht der Kernthemen: Bildung & KI, Digitale Verwaltung, Nachhaltige Wirtschaft & Bürgerbeteiligung.',
            v73Portal: 'dip-live'
          });
        } else if(def.portal === 'spotify-live') {
          p.stations.unshift({
            title: '🎵 Spotify Live-Playlists & Audio-Hub',
            text: 'Kuratierte Fokus-, Deep-Work- & Creative-Playlists direkt öffnen oder anhören.',
            link: 'https://open.spotify.com/',
            v73Portal: 'spotify-live'
          });
        } else if(def.portal === 'holding-live') {
          p.stations.unshift({
            title: '🌐 Holding-Portal & Live-Übersicht',
            text: 'Direkte Übersicht dieser Holding-Ebene und Sprung zur eigenständigen Holding-Webseite.',
            link: p.webUrl,
            v73Portal: 'holding-live'
          });
        }
      }
      // Immer eine interessante Station auf der Rückseite (Fernseite) sicherstellen
      if(p.stations.length < 3) {
        p.stations.push({
          title: '🌌 Fernseite · Galaxien-Aussichtspunkt',
          text: 'Du hast die andere Seite des Planeten erreicht! Von hier kannst du direkt in jede andere Galaxie warpen.',
          v73Portal: 'solar-warp'
        });
      }
    } else if(!p.v73Coach) {
      p.v73Coach = {
        name: 'Guide',
        role: g.short + ' · Planeten-Begleiter',
        color: g.color || '#38bdf8',
        greeting: 'Willkommen auf ' + p.name + '! Erkunde die hügelige 3D-Kugel und ihre Stationen bis auf die Rückseite.'
      };
    }
  });
});

// Expose YouTube Top 10 & WELTVISION Formate data cleanly for v73portal.js
window.V73_CONTENT = {
  youtubeTop10: [
    { rank: 1, name: 'MrBeast', handle: '@MrBeast', subs: '380M+ Abos', category: 'Challenges & Philanthropie', videoId: '0e3GPea1Tyg', url: 'https://www.youtube.com/@MrBeast', desc: 'Die weltweit größten Challenge-, Abenteuer- und Philanthropie-Produktionen.' },
    { rank: 2, name: 'T-Series', handle: '@tseries', subs: '290M+ Abos', category: 'Musik & Film', videoId: 'BddP6PYo2gs', url: 'https://www.youtube.com/@tseries', desc: 'Indiens größtes Musiklabel & Filmstudio mit täglichen Releases.' },
    { rank: 3, name: 'Cocomelon', handle: '@CoComelon', subs: '190M+ Abos', category: 'Animation & Familie', videoId: 'e_04ZrNroTo', url: 'https://www.youtube.com/@CoComelon', desc: '3D-animierte Lern- und Familienlieder für Kinder weltweit.' },
    { rank: 4, name: 'SET India', handle: '@SETIndia', subs: '182M+ Abos', category: 'TV & Entertainment', videoId: 'jNQXAC9IVRw', url: 'https://www.youtube.com/@SETIndia', desc: 'Sony Entertainment Television – Shows, Drama und Live-Highlights.' },
    { rank: 5, name: 'Vlad and Niki', handle: '@VladandNiki', subs: '136M+ Abos', category: 'Familie & Abenteuer', videoId: 'kJQP7kiw5Fk', url: 'https://www.youtube.com/@VladandNiki', desc: 'Fantasievolle Familien-Abenteuer und kreative Kurzgeschichten.' },
    { rank: 6, name: 'Kids Diana Show', handle: '@KidsDianaShow', subs: '132M+ Abos', category: 'Familie & Spielwelt', videoId: '9bZkp7q19f0', url: 'https://www.youtube.com/@KidsDianaShow', desc: 'Bunte Spiel- und Lernabenteuer rund um die Welt.' },
    { rank: 7, name: 'Like Nastya', handle: '@LikeNastyaofficial', subs: '126M+ Abos', category: 'Familie & Stories', videoId: 'JGwWNGJdvx8', url: 'https://www.youtube.com/@LikeNastyaofficial', desc: 'Geschichten, Musik und Familien-Vlogs in mehreren Sprachen.' },
    { rank: 8, name: 'Stokes Twins', handle: '@StokesTwins', subs: '120M+ Abos', category: 'Entertainment & Challenges', videoId: 'dQw4w9WgXcQ', url: 'https://www.youtube.com/@StokesTwins', desc: 'Schnelle Entertainment-Challenges und Comedy-Formate.' },
    { rank: 9, name: 'Zee Music Company', handle: '@zeemusiccompany', subs: '115M+ Abos', category: 'Musikvideos', videoId: 'OPf0YbXqDm0', url: 'https://www.youtube.com/@zeemusiccompany', desc: 'Soundtracks, Musikvideos und Live-Sessions.' },
    { rank: 10, name: 'PewDiePie', handle: '@PewDiePie', subs: '110M+ Abos', category: 'Gaming & Vlogs', videoId: '6Dh-RL__uN4', url: 'https://www.youtube.com/@PewDiePie', desc: 'YouTube-Pionier für Gaming, Kultur-Kommentare und Japan-Vlogs.' }
  ],
  youtubePlaylists: [
    { title: 'Creator-Wachstum & Storytelling', desc: 'Wie große Creator Hooks, Pacing und Retention aufbauen.', url: 'https://www.youtube.com/results?search_query=YouTube+Creator+Storytelling+Strategy', videoId: '0e3GPea1Tyg' },
    { title: 'Fokus & Deep Work Soundtracks', desc: 'Instrumentale Sessions für konzentriertes Bauen & Arbeiten.', url: 'https://www.youtube.com/results?search_query=deep+focus+ambient+music+playlist', videoId: 'jfKfPfyJRdk' },
    { title: 'KI, Tech & Zukunft 2026', desc: 'Aktuelle Tech-Keynotes, AI-Tools und Zukunfts-Demos.', url: 'https://www.youtube.com/results?search_query=AI+technology+keynote+2026', videoId: '5qap5aO4i9A' }
  ],
  youtubeLivestreams: [
    { title: 'Lofi Girl · 24/7 Fokus-Livestream', badge: 'LIVE 24/7', videoId: 'jfKfPfyJRdk', url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk', desc: 'Ruhige Beats zum Arbeiten, Coden und Lernen.' },
    { title: 'NASA Live · Erde aus dem All (ISS)', badge: 'LIVE SPACE', videoId: 'P9C25Un7xaM', url: 'https://www.youtube.com/@NASA/streams', desc: 'Echte Live-Ansichten der Erde und Missionen aus dem Orbit.' },
    { title: 'YouTube Live Hub · Aktuelle Streams', badge: 'LIVE HUB', videoId: '21X5lGlDOfg', url: 'https://www.youtube.com/live', desc: 'Direkt ins offizielle YouTube-Live-Verzeichnis.' }
  ],
  weltvisionFormats: [
    {
      cat: 'filme', label: 'Filme', icon: '🎬',
      items: [
        { title: 'AUF!leuchten – Kino-Kurzfilm', tag: 'Spielfilm · 4K', gradient: 'linear-gradient(135deg,#0f2942,#1e6b7b 55%,#f5c451)', desc: 'Visuell starkes Drama über Aufbruch, Mut und den Moment, in dem eine neue Perspektive alles verändert.', url: 'https://www.youtube.com/@welTVision', previewNote: 'Regie & Kamera: welTVision Kollektiv' },
        { title: 'Märchen aus Flowtopia', tag: 'Fantasie & Vision', gradient: 'linear-gradient(135deg,#2b1055,#753a88 55%,#f0abfc)', desc: 'Poetische Bildwelten zwischen Traum, Musik und moderner Erzählkunst.', url: 'https://www.youtube.com/@welTVision', previewNote: 'Kreativ-Format · welTVision' }
      ]
    },
    {
      cat: 'serien', label: 'Serien (TRUE STORY)', icon: '📺',
      items: [
        { title: 'TRUE STORY – Die Serie', tag: 'Flaggschiff-Serie', gradient: 'linear-gradient(135deg,#3b0d11,#b91c1c 52%,#fb923c)', desc: 'Echte Lebensgeschichten, ungeschönt und filmisch inszeniert – jede Folge begleitet Menschen an entscheidenden Wendepunkten.', url: 'https://www.youtube.com/@welTVision', previewNote: 'Staffel-Konzept · Mehrere Episoden' },
        { title: 'AUF!tauen – Episodenreihe', tag: 'Gesprächs-Serie', gradient: 'linear-gradient(135deg,#0c2d48,#145374 55%,#38bdf8)', desc: 'Tiefe Begegnungen, ehrliche Perspektiven und inspirierende Wendepunkte.', url: 'https://www.youtube.com/@welTVision', previewNote: 'Studio & On-Location' }
      ]
    },
    {
      cat: 'musikvideos', label: 'Musikvideos', icon: '🎵',
      items: [
        { title: 'Show!UP – Live & Music Visuals', tag: 'Musikvideo · Performance', gradient: 'linear-gradient(135deg,#0b251c,#059669 52%,#a7f3d0)', desc: 'Dynamische Kameraarbeit, Licht-Choreografie und eigenständige Ästhetik für Künstlerinnen und Künstler.', url: 'https://www.youtube.com/@welTVision', previewNote: 'High-Contrast Cinema Look' },
        { title: 'Khali Records × welTVision Sessions', tag: 'Studio-Session', gradient: 'linear-gradient(135deg,#1e1b4b,#4f46e5 55%,#38bdf8)', desc: 'Intime Live-Recordings und cineastische Musik-Clips aus dem Kreativ-Netzwerk.', url: 'https://www.youtube.com/@welTVision', previewNote: 'Audio & Video Produktion' }
      ]
    },
    {
      cat: 'dokus', label: 'Dokumentationen', icon: '🎥',
      items: [
        { title: 'Aufstand der Jugend', tag: 'Doku-Format', gradient: 'linear-gradient(135deg,#1f2937,#475569 52%,#f5c451)', desc: 'Junge Stimmen, gesellschaftlicher Wandel und neue Lebensentwürfe nah und authentisch begleitet.', url: 'https://www.youtube.com/@welTVision', previewNote: 'Dokumentarfilm · welTVision' },
        { title: 'Bildungsgang – Zukunft des Lernens', tag: 'Reportage', gradient: 'linear-gradient(135deg,#0f172a,#0284c7 55%,#7dd3fc)', desc: 'Wie moderne Lernorte, Mentoren und Technologie Bildung neu denken.', url: 'https://www.youtube.com/@welTVision', previewNote: 'Bildungs-Doku' }
      ]
    },
    {
      cat: 'social', label: 'Social Media', icon: '📱',
      items: [
        { title: 'Blitz!Licht – Vertical Highlights', tag: 'Reels & Shorts', gradient: 'linear-gradient(135deg,#311042,#db2777 52%,#fde68a)', desc: 'Schnelle, pointierte 9:16-Impulse, Behind-the-Scenes und prägnante Statements aus dem welTVision-Kosmos.', url: 'https://www.youtube.com/@welTVision', previewNote: '9:16 Social Cutdowns' },
        { title: 'RealTalk & Up!Date Clips', tag: 'Community-Format', gradient: 'linear-gradient(135deg,#064e3b,#10b981 55%,#fef08a)', desc: 'Kurze, echte Gespräche direkt aus dem Netzwerk – klar geschnitten für maximale Reichweite.', url: 'https://www.youtube.com/@welTVision', previewNote: 'Multi-Plattform' }
      ]
    }
  ]
};
})();

// ---------- 3. Neue spielbare Figur: Alisha (Rap-Fähigkeit) ----------
if(Array.isArray(window.CHARACTERS) && !window.CHARACTERS.some(c => c.id === 'alisha')){
  window.CHARACTERS.push({
    id: 'alisha',
    name: 'Alisha',
    role: 'Rap-Artist · Beats & Freestyle',
    color: '#f43f5e',
    accent: '#f5c451',
    hair: '#111318',
    skin: '#5c3317',
    ability: 'Freestyle-Rap & Boom-Bap Beat'
  });
}

// ---------- 4. Offizielle Alphabet / Google Markenfarben für Planeten, Orbit-Satelliten & Portal ----------
const GOOGLE_BRAND_COLORS = {
  'Google Suche': { color: '#4285F4', color2: '#EA4335', badge: 'Suche', url: 'https://www.google.com/' },
  'Drive': { color: '#4285F4', color2: '#34A853', accent: '#FBBC05', badge: 'Drive', url: 'https://drive.google.com/' },
  'Docs': { color: '#4285F4', color2: '#93C5FD', badge: 'Docs', url: 'https://docs.google.com/document/' },
  'Sheets': { color: '#0F9D58', color2: '#34A853', badge: 'Sheets', url: 'https://docs.google.com/spreadsheets/' },
  'Slides': { color: '#F4B400', color2: '#FBBC05', badge: 'Slides', url: 'https://docs.google.com/presentation/' },
  'Gmail': { color: '#EA4335', color2: '#FCA5A5', badge: 'Gmail', url: 'https://mail.google.com/' },
  'Kalender': { color: '#1A73E8', color2: '#60A5FA', badge: 'Kalender', url: 'https://calendar.google.com/' },
  'Maps': { color: '#34A853', color2: '#4285F4', badge: 'Maps', url: 'https://maps.google.com/' },
  'Fotos': { color: '#4285F4', color2: '#EA4335', badge: 'Fotos', url: 'https://photos.google.com/' },
  'Gemini': { color: '#9B72CB', color2: '#D96570', grad: 'linear-gradient(135deg,#4285F4,#9B72CB 52%,#D96570)', badge: 'Gemini AI', url: 'https://gemini.google.com/' }
};
const alphaGal = (window.GALAXIES || []).find(g => g.id === 'alphabet');
if(alphaGal){
  alphaGal.planets.forEach(p => {
    const b = GOOGLE_BRAND_COLORS[p.name];
    if(b){
      p.color = b.color;
      p.color2 = b.color2;
      p.webUrl = b.url;
      p.v73Coach = { name: 'Google-Guide', role: 'Alphabet / Google · ' + b.badge, color: b.color, greeting: 'Alle Google-Dienste in ihren offiziellen Markenfarben – direkt hier startbar.' };
      p.stations = p.stations || [];
      if(!p.stations.some(s => s.v73Portal === 'alphabet-live')){
        p.stations.unshift({ title: '🎨 Google-Dienste Hub (' + p.name + ')', text: 'Direktstart aller Google-Dienste in offiziellen Markenfarben (Drive, Docs, Sheets, Slides, Gmail, Kalender, Maps, YouTube & Gemini).', link: b.url, v73Portal: 'alphabet-live' });
      }
    }
  });
}
window.V73_GOOGLE_BRANDS = GOOGLE_BRAND_COLORS;

// ---------- 5. Spielgalaxie: Featured Alisha (Original-Portrait) + prominenter Kids/Spiele-Hub ----------
const spielGal = (window.GALAXIES || []).find(g => g.id === 'spiel');
if(spielGal){
  spielGal.planets.forEach(p => {
    p.v73Coach = {
      name: 'Alisha',
      role: 'Featured Rap-Artist · Spielgalaxie & Kids-Hub',
      color: '#38bdf8',
      portrait: 'assets/alisha-portrait.jpg',
      greeting: 'Yo! Willkommen in der Spielgalaxie – starte direkt in die Kids- & Spiele-Welten oder wähle mich in der Charakter-Auswahl für meinen Freestyle-Rap!'
    };
    p.stations = p.stations || [];
    if(!p.stations.some(s => s.v73Portal === 'spiel-live')){
      p.stations.unshift({
        title: '🎮 Spielgalaxie & Kids-Hub (mit Alisha)',
        text: 'Direktstart zu Universal Kids, Universal-Welten (Steinzeit, Athen, Heidelberg, Weltraum) & Alisha als spielbarer Figur.',
        link: 'https://rob088.github.io/universal-kids/',
        v73Portal: 'spiel-live'
      });
    }
  });
}

// ---------- 6. Spielgalaxie: Planet "Eigene Welt & Galaxie bauen" + Laden gespeicherter Nutzer-Galaxien ----------
if(spielGal && !spielGal.planets.some(p => p.name === 'Eigene Welt & Galaxie bauen')){
  spielGal.planets.unshift({
    name: 'Eigene Welt & Galaxie bauen',
    color: '#38bdf8',
    color2: '#f5c451',
    globeR: 94,
    webUrl: 'https://rob088.github.io/universal-kids/',
    desc: 'Baue deine eigene durchsuchbare Galaxie mit eigenen Planeten – für Kinder kostenlos.',
    v73Coach: {
      name: 'Alisha',
      role: 'Featured Rap-Artist · Spielgalaxie & Galaxie-Bauer',
      color: '#38bdf8',
      portrait: 'assets/alisha-portrait.jpg',
      greeting: 'Bau dir hier deine eigene Galaxie mit eigenen Planeten – sie ist sofort über „Spring hin“ suchbar und anfliegbar!'
    },
    stations: [
      { title: '✨ Eigene Welt & Galaxie bauen', text: 'Erstelle deine eigene durchsuchbare, anfliegbare Galaxie mit eigenem Namen, Farbe und Planeten.', v73Portal: 'world-builder' },
      { title: '🎮 Spielgalaxie & Kids-Hub (mit Alisha)', text: 'Direktstart zu Universal Kids, Universal-Welten & Alisha als spielbarer Figur.', link: 'https://rob088.github.io/universal-kids/', v73Portal: 'spiel-live' }
    ]
  });
}
try {
  const savedGals = JSON.parse(localStorage.getItem('galaxyTwoCustomGalaxiesV73') || '[]');
  if(Array.isArray(savedGals)){
    savedGals.forEach((cg, idx) => {
      if(cg && cg.name && !window.GALAXIES.some(g => g.id === cg.id)){
        window.GALAXIES.push({
          id: cg.id || ('custom-' + idx),
          name: cg.name,
          short: cg.name,
          color: cg.color || '#38bdf8',
          color2: '#f5c451',
          center: [(-2400 + idx * 1800), 1400, -10800 - idx * 900],
          desc: cg.tagline || 'Eigene erstellte Galaxie in Galaxy Two.',
          planets: (cg.planets || ['Heimatwelt']).map(pn => ({
            name: pn,
            color: cg.color || '#38bdf8',
            globeR: 88,
            desc: cg.tagline || ('Eigener Planet in ' + cg.name),
            v73Coach: { name: 'Alisha', role: 'Welt-Guide', color: cg.color || '#38bdf8', greeting: 'Willkommen auf deinem eigenen Planeten ' + pn + '!' },
            stations: [{ title: '✨ ' + pn + ' · Eigene Welt', text: cg.tagline || 'Dein eigener begehbarer 3D-Planet in Galaxy Two.', v73Portal: 'solar-warp' }]
          }))
        });
      }
    });
  }
} catch(e){}

// Dezenter Buch-Planet im Start-Sonnensystem: öffnet nur auf Antippen das bestehende Info-Panel.
(function(){
const home=(window.GALAXIES||[]).find(g=>g.id==='sonnensystem');
if(!home||home.planets.some(p=>p.infoOnly))return;
const desc='WORK 2030 – Vom Cockpit in die Freiheit. Finde deinen Engpass mit dem kostenlosen Engpass-Scanner und hol dir das Buch.';
home.planets.push({
 name:'Work 2030',color:'#f5c451',color2:'#ffe9b0',desc,infoOnly:true,
 initialAngle:1.4,initialY:160,
 stations:[{title:'Work 2030',text:desc,link:'https://rob088.github.io/engpass-scanner/'}]
});
})();
