import { SPACE_POWER, ENERGY_NET, WATER_NET, BUILD_MOON, PHASE2_PLAN, SHIELD, VENUS_X_NAME, GALACTIC } from "./galaxy-content.js";

const COPY = {
  de: {
    lang: "EN",
    enter: "3D-Welt betreten",
    heroKicker: "New Galaxy · Phase 1 Neue Welt",
    heroTitle: "Das neue Zeitalter beginnt",
    heroLead: "Zuerst wird diese Welt umgebaut. Die Neue Welt ist der Kern. New Galaxy bleibt der Gesamtname und der Ausblick.",
    visionT: "Vision",
    vision: "Alle Menschen sind gleichberechtigt. Ein bedingungsloses Grundeinkommen trägt das Leben. Arbeit ist freiwillig. Städte verschmelzen mit Natur und sauberer Energie. Die Vision ist an kein Land gebunden.",
    p1T: "Phase 1 · Neue Welt",
    p1: "Die Erdstadt ist der Einstieg: Kuppel-Agora, Grundeinkommen, freie Arbeit, Energie, Natur, kabellose Welt und die ersten eigenen Produkte.",
    p2T: "Phase 2 · New Galaxy",
    p2: "Danach der Ausblick. Zuerst die Mondstation am Südpol, dann Unterwasserstadt, Mars, Sternenkarte, Energie im All und Energie-Straßen. Science-Fiction bleibt als Vision markiert.",
    moonT: "Mondstation",
    moon: "Am Südpol, auf dem sonnigen Kraterrand neben dunklen Kratern mit Wassereis. Energie vom Reaktor, Klasse um 40 kW, plus Solar. Abwärme schmilzt das Eis. Schätzung: etwa 0,2 kWh pro kg zum Auftauen, grob 5 kWh pro kg für die Elektrolyse. New Galaxy ist Vision und Partner, keine Raumfahrtagentur.",
    moonEnter: "Mondstation betreten",
    colonyT: "Kolonie L5",
    colony: "Zwischenstation am Lagrange-Punkt L5 von Erde und Mond. Ein rotierender Zylinder erzeugt etwa 1 g. Innen liegen Landschaft, Wasser, Felder und eine Stadt. Die Bezeichnung Zweite Erde gehört jetzt zu Venus X Earth Living.",
    colonyAmp: "gelb bis rot",
    colonyEnter: "Kolonie betreten",
    planT: "Mond als Sprungbrett",
    waterNav: "Wasserstraßen",
    waterT: "Wasserstraßen im Sonnensystem",
    galNav: "Galactic Living",
    planNav: "Fahrplan",
    fahrT: "Missionsfahrplan",
    fahrMap: "Sternenkarte mit Zeitregler",
    shieldNav: "Schutzschild",
    shieldT: "Schutzschild Erde",
    spaceNav: "Energie im All",
    spaceT: "Energie im All",
    netNav: "Energienetz",
    netT: "Energie-Straßen im Sonnensystem",
    netAlso: "Solares Energienetz",
    illus: "Illustration",
    energyT: "Energie",
    energy: "Kleine modulare Reaktoren am Stadtrand als Grundlast, dazu Wind, Agri-PV, Speicher und Microgrids. Werte einer Beispielstadt wären Schätzungen. Elektrokalorische Kühlung ist Zukunftstechnik.",
    wireT: "Kabellose Welt",
    wire: "Nichts muss eingesteckt werden. Energie ist frei zugänglich. Geräte schweben auf Lade-Inseln. Eine Stadt ganz ohne jedes Kabel bleibt Vision.",
    chargeT: "Ladezonen",
    charge: "An Fernstraßen parkt man wenige Minuten auf einer leuchtenden Fläche. Das Auto lädt ohne Kabel, die Lounge lädt zum Ausruhen ein. Kabelloses Hochleistungsladen ist im Labor gezeigt, im Alltag in 5–10 Jahren. Die Batterie begrenzt die Zeit.",
    prodT: "Unsere Produkte",
    prod: "Der Umbau beginnt mit eigenen Produkten von My Galaxy: schwebendes Lade-Dock, elektrokalorische Kühlung ohne Kältemittel-Gas, kabellose Schnell-Ladezone. Keine Preise, keine Kaufaufforderung.",
    cableNav: "Cable Free Living",
    cableT: "Cable Free Living",
    prodDockN: "My Galaxy · Lade-Dock",
    prodDockT: "Das Handy schwebt wenige Zentimeter über der Insel und lädt ohne Kabel. Laptop und freie Neigung folgen.",
    prodCoolN: "Elektrokalorische Kühlung",
    prodCoolT: "Kühlung ohne Kältemittel-Gas, klar als Forschung und Vision markiert.",
    prodZoneN: "My Galaxy · Schnell-Ladezone",
    prodZoneT: "Kurz parken, entspannen, das Auto lädt ohne Einstecken.",
    buildT: "Aufbauprozesse",
    planetBtn: "Planet aufbauen",
    oceanBtn: "Unterwasserstadt aufbauen",
    roadT: "Roadmap",
    manT: "Manifest",
    joinT: "Build it with us",
    join: "Wir suchen Entwicklerinnen und Entwickler, Ingenieurinnen und Ingenieure, Designerinnen und Designer und Visionäre, die das gemeinsam umsetzen.",
    mail: "Schreiben an Robin",
    issues: "GitHub Issues",
    discussions: "GitHub Discussions",
    contrib: "CONTRIBUTING.md",
    ai: "KI-generiert",
    video: "Video abspielen"
  },
  en: {
    lang: "DE",
    enter: "Enter the 3D world",
    heroKicker: "New Galaxy · Phase 1 Neue Welt",
    heroTitle: "A new age begins",
    heroLead: "First this world is rebuilt. The Neue Welt is the core. New Galaxy remains the overall name and the outlook.",
    visionT: "Vision",
    vision: "All people stand as equals. An unconditional basic income carries life. Work is voluntary. Cities merge with nature and clean energy. The vision is bound to no country.",
    p1T: "Phase 1 · Neue Welt",
    p1: "The Earth city is the entry: dome agora, basic income, free work, energy, nature, the wireless world and the first products of our own.",
    p2T: "Phase 2 · New Galaxy",
    p2: "Then the outlook. First the Moon station at the south pole, then the underwater city, Mars, the star map, energy in space and energy roads. Science fiction stays marked as vision.",
    moonT: "Moon station",
    moon: "At the south pole, on the sunlit crater rim beside dark craters with water ice. Power from a reactor, 40 kW class, plus solar. Waste heat melts the ice. Estimate: about 0.2 kWh per kg to thaw, roughly 5 kWh per kg for electrolysis. New Galaxy is vision and partner, not a space agency.",
    moonEnter: "Enter the Moon station",
    colonyT: "Colony L5",
    colony: "Intermediate station at the Earth–Moon Lagrange point L5. A rotating cylinder produces about 1 g. Inside lie landscape, water, fields and a city. The name Second Earth now belongs to Venus X Earth Living.",
    colonyAmp: "yellow to red",
    colonyEnter: "Enter the colony",
    planT: "The Moon as a stepping stone",
    waterNav: "Water roads",
    waterT: "Water roads in the solar system",
    galNav: "Galactic Living",
    planNav: "Schedule",
    fahrT: "Mission schedule",
    fahrMap: "Star map with time slider",
    shieldNav: "Earth shield",
    shieldT: "Earth shield",
    spaceNav: "Energy in space",
    spaceT: "Energy in space",
    netNav: "Energy network",
    netT: "Energy roads in the solar system",
    netAlso: "Solar energy network",
    illus: "Illustration",
    energyT: "Energy",
    energy: "Small modular reactors at the city edge as baseload, with wind, agri-PV, storage and microgrids. Figures for an example city would be estimates. Electrocaloric cooling is future technology.",
    wireT: "Wireless world",
    wire: "Nothing needs to be plugged in. Energy is freely accessible. Devices float above charging islands. A city without any cable at all remains vision.",
    chargeT: "Charge zones",
    charge: "On long-distance roads one parks for a few minutes on a glowing pad. The car charges without a cable; the lounge invites rest. Wireless high-power charging has been shown in the lab, everyday use in 5–10 years. The battery limits the time.",
    prodT: "Our products",
    prod: "The rebuild begins with My Galaxy products: floating charge dock, electrocaloric cooling without refrigerant gas, wireless fast-charge zone. No prices, no invitation to buy.",
    cableNav: "Cable Free Living",
    cableT: "Cable Free Living",
    prodDockN: "My Galaxy · charge dock",
    prodDockT: "The phone floats a few centimeters above the island and charges without a cable. Laptop and free tilt follow.",
    prodCoolN: "Electrocaloric cooling",
    prodCoolT: "Cooling without refrigerant gas, clearly marked as research and vision.",
    prodZoneN: "My Galaxy · fast-charge zone",
    prodZoneT: "Park briefly, rest, the car charges without being plugged in.",
    buildT: "Build processes",
    planetBtn: "Build a planet",
    oceanBtn: "Build the underwater city",
    roadT: "Roadmap",
    manT: "Manifesto",
    joinT: "Build it with us",
    join: "We are looking for developers, engineers, designers and visionaries who want to build this together.",
    mail: "Write to Robin",
    issues: "GitHub Issues",
    discussions: "GitHub Discussions",
    contrib: "CONTRIBUTING.md",
    ai: "AI-generated",
    video: "Play video"
  }
};

const PLANET = [
  ["Erkundung", "heute", "today", "Sonden kartieren Boden, Eis und Landeplätze."],
  ["Landung und Basis", "in 10–30 Jahren", "soon", "Robotische Landung gibt es heute. Eine bewohnte Basis folgt später."],
  ["Energie", "in 10–30 Jahren", "soon", "Sonne zuerst, dazu Speicher und später eine wetterunabhängige Quelle."],
  ["Druckkuppeln und Habitat", "in 10–30 Jahren", "soon", "Zuerst kleine dichte Module. Eine Stadtkuppel ist Vision."],
  ["Wasser", "in 10–30 Jahren", "soon", "Wassereis ist nachgewiesen. Eine lokale Wasserwirtschaft folgt."],
  ["Atmosphäre und Gärten", "Vision", "vision", "Gärten im Habitat. Terraforming bleibt Vision."],
  ["Stadt", "Vision", "vision", "Eine Stadt auf einem anderen Planeten ist Ausblick."],
  ["Vernetzung", "in 10–30 Jahren", "soon", "Funk mit Lichtlaufzeit. Zum Mars etwa 3 bis 22 Minuten."]
];
const OCEAN = [
  ["Standortwahl", "heute", "today", "Tiefe, Strömung, Boden und Ökologie werden gemessen."],
  ["Druckmodule", "in 10–30 Jahren", "soon", "Kleine Habitate gibt es heute. Große Wohnmodule folgen."],
  ["Energie aus Strömung und Wärme", "in 10–30 Jahren", "soon", "Strömungskraft gibt es in Pilotanlagen."],
  ["Sauerstoff und Wasser", "in 10–30 Jahren", "soon", "Für kleine Habitate gelöst, für eine Stadt als Kreislauf."],
  ["Gärten", "in 10–30 Jahren", "soon", "Am tiefen Grund braucht es Kunstlicht."],
  ["Verbindung zur Oberfläche", "in 10–30 Jahren", "soon", "Kapseln und Schächte verbinden Grund und Küste."],
  ["Stadt", "Vision", "vision", "Die Unterwasserstadt ist Phase 2, nach dem Umbau der Erde."]
];
const ROAD = [
  ["Neue Welt heute", "Erste Produkte", "Lade-Dock, Kühlung, Schnell-Ladezone."],
  ["Nächste Jahre", "Orte der Neuen Welt", "Ladezonen und Bildschirme in Städten."],
  ["Umbau der Erde", "Phase 1 · Neue Welt", "Gleichheit, Grundeinkommen, freie Arbeit, Energie, kabellose Stadt."],
  ["Phase 2", "Energie", "Reaktor und Solar auf dem Mond."],
  ["Phase 2", "Rohstoffe", "Metalle, Sauerstoff und Wasser vor Ort."],
  ["Phase 2", "Roboter bauen Roboter", "3D-Druck aus Mondstaub. Volle Selbstreplikation bleibt Forschung."],
  ["Phase 2", "Mondorbit", "Versorgungsstationen mit Gewächshäusern."],
  ["Phase 2", "Werft", "Raumhafen auf dem Mond, dann Mars und die nächsten Welten."],
  ["New Galaxy", "Sternenkarte", "Mehrere Systeme. Der Gesamtname bleibt New Galaxy."]
];
const MANIFEST = [
  "Alle Menschen sind gleichberechtigt.",
  "Jeder Mensch erhält ein bedingungsloses Grundeinkommen.",
  "Arbeit ist freiwillig.",
  "Energie ist sauber und frei zugänglich.",
  "Nichts muss eingesteckt werden.",
  "Zuerst wird die Erde umgebaut. Danach öffnet New Galaxy den Ausblick."
];
const ROLES = [
  ["3D / WebGL", "Die begehbare Welt, Sternenkarte und ruhige Bildwirkung."],
  ["Hardware und Elektronik", "Lade-Dock, Ladezonen, Sensorik."],
  ["Energie", "Versorgung, Speicher, Wärme und ehrliche Machbarkeit."],
  ["Architektur", "Stadt, Habitat, Unterwasser und Planet."],
  ["KI", "Steuerung, die vorschlägt und nachvollziehbar bleibt."],
  ["Community", "Gespräch, Prüfung, Übersetzung, Mitbauen."]
];

let lang = "de";
let buildKind = "planet";
let buildStep = 0;
let netStation = 0;
let moonStep = 0;

function t(key){ return COPY[lang][key]; }

function apply(){
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i]").forEach(el => { el.textContent = t(el.dataset.i); });
  document.getElementById("btnLang").textContent = t("lang");
  document.getElementById("mail").href = "mailto:brandtrobin1007@gmail.com?subject=" + encodeURIComponent("New Galaxy – Ich will mitbauen");
  renderBuild();
  document.getElementById("roadList").innerHTML = ROAD.map(s => `<li><small>${s[0]}</small><strong>${s[1]}</strong><p>${s[2]}</p></li>`).join("");
  document.getElementById("manList").innerHTML = MANIFEST.map(i => `<li>${i}</li>`).join("");
  document.getElementById("roleList").innerHTML = ROLES.map(r => `<article class="card"><h3>${r[0]}</h3><p>${r[1]}</p></article>`).join("");
  renderSpace();
  renderNet();
  renderMoon();
  renderPlan();
  renderShield();
  renderWater();
  renderGalactic();
  renderFahrplan();
  renderCable();
  document.getElementById("venusTitle").textContent = VENUS_X_NAME;
  document.getElementById("venusEnter").textContent = lang === "de" ? VENUS_X_NAME + " betreten" : "Enter " + VENUS_X_NAME;
  document.getElementById("venusLead").textContent = lang === "de"
    ? "Die Venus wird die zweite Erde. Stufe 1 ist die Wolkenstadt in etwa 50 km Höhe, mit Ballon-Windturbinen. Stufe 2 ist Terraforming über Jahrhunderte: Sonnenschirme am L1, CO₂ binden, Wasser über die Wasserstraße. Rot, Fernziel. Säurewolken und eine extrem heiße Oberfläche bleiben die ehrliche Grenze."
    : "Venus becomes the second Earth. Stage 1 is the cloud city at about 50 km, with balloon wind turbines. Stage 2 is terraforming over centuries: sunshades at L1, binding CO₂, water by the water road. Red, far goal. Acid clouds and an extremely hot surface remain the honest limit.";
}

let missionData = null;
fetch("assets/mission-windows.json").then(r => r.json()).then(data => { missionData = data; renderFahrplan(); }).catch(() => {});

function renderCable(){
  const de = lang === "de";
  document.getElementById("cableLead").textContent = de
    ? "Im Haus stehen Waschmaschine, Ofen und Küchengeräte sowie der Glastür-Kühlschrank My Fridge, My Ice Portal Edition, auf einer Ladefläche im Boden oder in der Arbeitsplatte. Am Gerät gibt es keine Steckdose und kein Kabel. Die Ladeprodukte dafür tragen die Marke My Galaxy."
    : "In the home, the washing machine, oven and kitchen appliances, and the glass-door fridge My Fridge, My Ice Portal Edition, stand on a pad in the floor or the countertop. The appliance has no socket and no cable. The charging products for this carry the My Galaxy brand.";
  const cards = de ? [
    ["Waschmaschine", "Steht auf einer Fläche im Boden. Feste Position, nahes induktives Koppeln."],
    ["Ofen und Küche", "Die Fläche liegt in der Arbeitsplatte. Heizgeräte brauchen dieselbe feste Nähe."],
    ["My Fridge", "My Ice Portal Edition, Glastür. Der Kühlschrank steht auf der Fläche, ohne Kabel am Gerät."]
  ] : [
    ["Washing machine", "Stands on a pad in the floor. Fixed position, close inductive coupling."],
    ["Oven and kitchen", "The pad sits in the countertop. Heating appliances need the same close, fixed placement."],
    ["My Fridge", "My Ice Portal Edition, glass door. The fridge stands on the pad, with no cable on the appliance."]
  ];
  document.getElementById("cableCards").innerHTML = cards.map(c => `<article class="card"><h3>${c[0]}</h3><p>${c[1]}</p></article>`).join("");
  document.getElementById("cableKi").textContent = de
    ? "Quelle: Der Standard Ki Cordless Kitchen des Wireless Power Consortium überträgt bis 2200 Watt induktiv. Das Gerät steht über dem Sender. Wird es weggenommen, schaltet die Leistung ab. Im Mai 2025 hatten die ersten Ki-Produkte die Zertifizierungsprüfung bestanden. Die Leistung kam zuerst in Induktionskochfelder oder eigenständige Einheiten. Unter der Arbeitsplatte verdeckte Sender waren damals als nächste Stufe in Entwicklung."
    : "Source: the Wireless Power Consortium standard Ki Cordless Kitchen transfers up to 2200 watts inductively. The appliance sits above the transmitter. If it is removed, power switches off. In May 2025 the first Ki products had passed certification testing. Power first came in induction cooktops or standalone units. Transmitters concealed under the countertop were then in development as the next step.";
  const scene = de ? {
    wash: "Waschmaschine", washSub: "Ladefläche im Boden · feste Position",
    oven: "Ofen und Küchengeräte", ovenSub: "Fläche in der Arbeitsplatte · nahes Koppeln",
    fridge: "My Fridge", fridgeSub: "My Ice Portal Edition · Glastür"
  } : {
    wash: "Washing machine", washSub: "Pad in the floor · fixed position",
    oven: "Oven and kitchen appliances", ovenSub: "Pad in the countertop · close coupling",
    fridge: "My Fridge", fridgeSub: "My Ice Portal Edition · glass door"
  };
  document.querySelectorAll("[data-scene]").forEach(el => { el.textContent = scene[el.dataset.scene]; });
  document.getElementById("cableHonest").textContent = de
    ? "Ehrlich: Für Geräte mit Heizleistung wie Ofen oder Waschmaschine braucht es nahes induktives Koppeln und eine feste Position. Ki nennt bis 2,2 kW. Ein Gerät, das mehr braucht, liegt außerhalb dieser veröffentlichten Grenze. Die Ladezonen im Haus folgen derselben Einordnung wie die Kabellose Welt und Cities without cables: keine Fantasiewerte. Der Netzanschluss im Gebäude bleibt eine Leitung. Eine Wohnung ganz ohne jede Leitung bleibt Vision."
    : "Honestly: appliances with heating power, such as an oven or washing machine, need close inductive coupling and a fixed position. Ki states up to 2.2 kW. An appliance that needs more sits outside that published limit. Charging zones in the home follow the same assessment as the wireless world and Cities without cables: no fantasy figures. The building's grid connection remains a cable. A home without any cable at all remains vision.";
}

function renderGalactic(){
  const g = GALACTIC[lang];
  document.getElementById("heroMotto").textContent = g.motto;
  document.getElementById("galMotto").textContent = g.motto;
  document.getElementById("galLead").textContent = g.lead;
  document.getElementById("galChoice").textContent = g.choice;
  document.getElementById("galStandard").textContent = g.standard;
  document.getElementById("galEnter").textContent = g.enter;
  document.getElementById("galList").innerHTML = GALACTIC.nodes.map(n => `<article class="card"><p class="amp ${n.ampel}">${n[lang].label}</p><h3>${n[lang].name}</h3><p class="note">${n[lang].example}</p><p>${n[lang].vibe}</p><p>${n[lang].energy}</p><p>${n[lang].water}</p><p>${n[lang].text}</p></article>`).join("");
}

function renderFahrplan(){
  const de = lang === "de";
  document.getElementById("fahrLead").textContent = de
    ? "Zwei Spuren. Der Vision-Sprint folgt Robins Jahren: 1–3 Mond, 4–6 Mars, 7–11 Mittelstation, danach Venus X Earth Living. Die realistische Spur folgt den heutigen Agenturplänen."
    : "Two tracks. The vision sprint follows Robin's years: 1–3 Moon, 4–6 Mars, 7–11 midpoint station, then Venus X Earth Living. The realistic track follows today's agency plans.";
  document.getElementById("fahrMethod").textContent = de
    ? "Näherung: astronomy-engine, ekliptikale Länge, kreisförmige Hohmann-Bahn. Keine Missionsplanung. Erde–Mars-Fenster kurz vor dem Zeitraum: 4. Dezember 2026. Das nächste liegt am 6. Januar 2029."
    : "Approximation: astronomy-engine, ecliptic longitude, circular Hohmann arc. Not a mission design. Earth–Mars window just before the span: 4 December 2026. The next is 6 January 2029.";
  document.getElementById("fahrTracks").innerHTML = de
    ? `<article class="card"><h3>Vision-Sprint</h3><p>Jahre 1–3 Mond. Jahre 4–6 Mars. Jahre 7–11 Depot im Sonnenorbit zwischen Mars und Venus. Danach Flug Richtung Venus X Earth Living, wenn das Fenster passt.</p></article><article class="card"><h3>Realistisch</h3><p>NASA zielt auf die erste Artemis-Mondlandung Anfang 2028. Mit Artemis V soll Ende 2028 der Bau einer Mondbasis beginnen. Ein festes Jahr für die erste bemannte Marslandung nennt die Architektur vom Dezember 2026 nicht. Mond und Mars brauchen eher Jahrzehnte.</p></article>`
    : `<article class="card"><h3>Vision sprint</h3><p>Years 1–3 Moon. Years 4–6 Mars. Years 7–11 a depot in solar orbit between Mars and Venus. Then flight toward Venus X Earth Living when the window fits.</p></article><article class="card"><h3>Realistic</h3><p>NASA targets the first Artemis lunar landing in early 2028. With Artemis V, Moon-base construction is expected to begin in late 2028. The December 2026 architecture names no fixed year for the first crewed Mars landing. Moon and Mars take decades rather than a few years.</p></article>`;
  document.getElementById("fahrSprint").innerHTML = de
    ? `<li><small>2029 und 2031</small><strong>Mars</strong><p>Fracht im Fenster 6. Januar 2029, am Ende der Mondjahre. Crew im Fenster 9. Februar 2031, dem einzigen Erde–Mars-Fenster der Jahre 4–6. Ankunft jeweils nach etwa 259 Tagen, Näherung.</p></li><li><small>2033–2037</small><strong>Mittelstation</strong><p>Kein fester Punkt zwischen den Planeten. Das Depot läuft auf einer Sonnenbahn. Versorgung über die Mars–Venus-Fenster, etwa alle 334 Tage.</p></li><li><small>ab 2038</small><strong>Venus X Earth Living</strong><p>Nächstes Mars–Venus-Fenster am 1. Juni 2038. Nächstes Erde–Venus-Fenster am 16. Mai 2039.</p></li>`
    : `<li><small>2029 and 2031</small><strong>Mars</strong><p>Cargo in the 6 January 2029 window, at the end of the Moon years. Crew in the 9 February 2031 window, the only Earth–Mars window in years 4–6. Arrival after about 259 days, approximation.</p></li><li><small>2033–2037</small><strong>Midpoint station</strong><p>No fixed point between the planets. The depot rides a solar orbit. Supply uses the Mars–Venus windows, about every 334 days.</p></li><li><small>from 2038</small><strong>Venus X Earth Living</strong><p>Next Mars–Venus window on 1 June 2038. Next Earth–Venus window on 16 May 2039.</p></li>`;
  if(!missionData){ document.getElementById("fahrWindows").innerHTML = ""; return; }
  const card = (title, list) => `<article class="card"><h3>${title}</h3><p>${list.map(w => w.depart).join(" · ")}</p></article>`;
  document.getElementById("fahrWindows").innerHTML =
    card(de ? "Erde → Mars" : "Earth → Mars", missionData.windows.earthMars) +
    card(de ? "Erde → Venus" : "Earth → Venus", missionData.windows.earthVenus) +
    card(de ? "Mars → Venus" : "Mars → Venus", missionData.windows.marsVenus);
}

function renderWater(){
  const copy = WATER_NET[lang];
  document.getElementById("waterLead").textContent = copy.lead;
  document.getElementById("waterLoop").textContent = copy.loop;
  document.getElementById("waterHint").textContent = copy.hint;
  document.getElementById("waterList").innerHTML = WATER_NET.nodes.map(n => `<article class="card"><p class="amp ${n.ampel}">${n[lang].label}</p><h3>${n[lang].name}</h3><p>${n[lang].text}</p></article>`).join("");
  document.getElementById("waterStageRow").innerHTML = WATER_NET.stages.map(s => `<a class="btn" href="world/?skip=1&view=map&waterstage=${s.n}">${s[lang]}</a>`).join("");
}

function renderPlan(){
  document.getElementById("planLead").textContent = PHASE2_PLAN[lang].lead;
  document.getElementById("planList").innerHTML = PHASE2_PLAN.steps.map(s => `<li><small>${s[lang].label}</small><strong>${s[lang].name}</strong><p>${s[lang].text}</p></li>`).join("");
}

function renderShield(){
  document.getElementById("shieldLead").textContent = SHIELD[lang].lead;
  document.getElementById("shieldList").innerHTML = SHIELD.items.map(item => `<article class="card"><p class="amp ${item.ampel}">${item[lang].label}</p><h3>${item[lang].name}</h3><p>${item[lang].text}</p></article>`).join("");
}

function renderMoon(){
  const row = document.getElementById("moonRow");
  row.innerHTML = BUILD_MOON.steps.map((s, i) => `<button type="button" class="${i === moonStep ? "on" : ""}" data-moon="${i}">${i + 1}</button>`).join("");
  const s = BUILD_MOON.steps[moonStep];
  document.getElementById("moonName").textContent = s[lang].name;
  document.getElementById("moonAmp").className = "amp " + s.ampel;
  document.getElementById("moonAmp").textContent = s[lang].label || ({ today: lang === "de" ? "heute" : "today", soon: lang === "de" ? "in 10–30 Jahren" : "in 10–30 years", vision: "Vision" })[s.ampel];
  document.getElementById("moonText").textContent = s[lang].text;
  row.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { moonStep = Number(b.dataset.moon); renderMoon(); }));
}

function renderNet(){
  const copy = ENERGY_NET[lang];
  document.getElementById("netLead").textContent = copy.lead;
  document.getElementById("netHonest").textContent = copy.honest;
  document.getElementById("netHint").textContent = copy.hint;
  document.getElementById("netSources").textContent = copy.sources;
  const row = document.getElementById("netStations");
  row.innerHTML = ENERGY_NET.stations.map((s, i) => `<button type="button" class="${i === netStation ? "on" : ""}" data-net="${i}">${s[lang].name}</button>`).join("");
  const s = ENERGY_NET.stations[netStation];
  document.getElementById("netName").textContent = s[lang].name;
  document.getElementById("netAmp").className = "amp " + s.ampel;
  document.getElementById("netAmp").textContent = s[lang].label;
  document.getElementById("netText").textContent = s[lang].text;
  row.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { netStation = Number(b.dataset.net); renderNet(); }));
}

function renderSpace(){
  const copy = SPACE_POWER[lang];
  document.getElementById("spaceLead").textContent = copy.lead;
  document.getElementById("spaceWind").innerHTML = `<strong>${copy.windTitle}.</strong> ${copy.wind}`;
  document.getElementById("spaceGrid").innerHTML = `<strong>${copy.gridTitle}.</strong> ${copy.grid}`;
  document.getElementById("spaceSources").textContent = copy.sources;
  document.querySelector("#energie-all img").alt = copy.mapAlt;
  document.getElementById("spaceList").innerHTML = SPACE_POWER.items.map(item => {
    const text = item[lang];
    return `<article class="card"><p class="amp ${item.ampel}">${text.label}</p><h3>${text.name}</h3><p>${text.text}</p></article>`;
  }).join("");
}

function renderBuild(){
  const steps = buildKind === "planet" ? PLANET : OCEAN;
  const row = document.getElementById("stepRow");
  row.innerHTML = steps.map((s, i) => `<button type="button" class="${i === buildStep ? "on" : ""}" data-step="${i}">${i + 1}</button>`).join("");
  const s = steps[buildStep];
  document.getElementById("stepName").textContent = s[0];
  document.getElementById("stepAmp").className = "amp " + s[2];
  document.getElementById("stepAmp").textContent = s[1];
  document.getElementById("stepText").textContent = s[3];
  row.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { buildStep = Number(b.dataset.step); renderBuild(); }));
}

function bindMedia(){
  document.querySelectorAll("[data-media]").forEach(fig => {
    const file = fig.dataset.media;
    if(!file.endsWith(".mp4")) return;
    const video = fig.querySelector("video");
    const btn = fig.querySelector("button");
    btn.addEventListener("click", () => {
      video.muted = true;
      video.src = "assets/media/" + file;
      video.play();
      btn.hidden = true;
    });
  });
}

function reveal(){
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if(e.isIntersecting) e.target.classList.add("in"); });
  }, { threshold: 0.02, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));
}

document.getElementById("btnLang").addEventListener("click", () => { lang = lang === "de" ? "en" : "de"; apply(); });
document.getElementById("btnPlanet").addEventListener("click", () => { buildKind = "planet"; buildStep = 0; renderBuild(); });
document.getElementById("btnOcean").addEventListener("click", () => { buildKind = "ocean"; buildStep = 0; renderBuild(); });
apply();
bindMedia();
reveal();
