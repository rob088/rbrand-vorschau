import { SPACE_POWER, ENERGY_NET, WATER_NET, BUILD_MOON, PHASE2_PLAN, SHIELD, VENUS_X_NAME, GALACTIC } from "./galaxy-content.js";
import { STATIONS, createJourney } from "./journey.js";
import { applyDocumentLang, detectLang, fillLangSelect, loadPack, rememberLang } from "./i18n.js";
import { crawlCopy, mountCrawl } from "./crawl.js";
import { createVoyage } from "./voyage.js";
import { CHAPTERS, chapterCopy } from "./voyage-copy.js";
import { MISSIONS } from "./voyage.js";
import { applyWorldLocale } from "./world-locale.js";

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
    journeyNav: "Reise",
    journeyKicker: "Galaktische Reise",
    journeyLite: "Lite-Ansicht: die Reise bleibt als Text lesbar.",
    journeyLiteBtn: "Lite",
    whyT: "Warum das wichtig ist und warum jetzt",
    togetherT: "Gemeinsam, über Ländergrenzen",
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
    journeyNav: "Journey",
    journeyKicker: "Galactic journey",
    journeyLite: "Lite view: the journey stays readable as text.",
    journeyLiteBtn: "Lite",
    whyT: "Why this matters, and why now",
    togetherT: "Together, across borders",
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

let lang = "en";
let pack = null;
let lastVoyageState = { mission: 0 };
function L(obj){ return (obj && (obj[lang] || obj.en || obj.de)) || {}; }
function C(){ return lang; }
let buildKind = "planet";
let buildStep = 0;
let netStation = 0;
let moonStep = 0;

function t(key){
  if(pack && pack.ui && pack.ui[key]) return pack.ui[key];
  return (COPY[lang] && COPY[lang][key]) || COPY.en[key] || key;
}

function apply(){
  applyDocumentLang(lang);
  document.querySelectorAll("[data-i]").forEach(el => { el.textContent = t(el.dataset.i); });
  fillLangSelect(document.getElementById("btnLang"), lang);
  const issue = document.getElementById("joinIssue");
  if(issue) issue.href = "https://github.com/rob088/rbrand-vorschau/issues/new?template=join-new-galaxy.yml";
  renderBuild();
  document.getElementById("roadList").innerHTML = ROAD.map(s => `<li><small>${s[0]}</small><strong>${s[1]}</strong><p>${s[2]}</p></li>`).join("");
  document.getElementById("manList").innerHTML = MANIFEST.map(i => `<li>${i}</li>`).join("");
  const roles = (pack && pack.roles) || ROLES.map(r => ({ name: r[0], text: r[1], role: r[0] }));
  document.getElementById("roleList").innerHTML = roles.map(r => `<article class="card"><h3>${r.name}</h3><p>${r.text}</p><p><a class="btn" href="https://github.com/rob088/rbrand-vorschau/issues/new?template=join-new-galaxy.yml&role=${encodeURIComponent(r.role)}">${t("joinApply")}</a></p></article>`).join("");
  renderSpace();
  renderNet();
  renderMoon();
  renderPlan();
  renderShield();
  renderWater();
  renderGalactic();
  renderFahrplan();
  renderCable();
  renderJourney();
  renderWhy();
  renderStand();
  renderCost();
  document.getElementById("venusTitle").textContent = VENUS_X_NAME;
  document.getElementById("venusEnter").textContent = lang === "de" ? VENUS_X_NAME + " betreten" : "Enter " + VENUS_X_NAME;
  document.getElementById("venusLead").textContent = lang === "de"
    ? "Die Venus wird die zweite Erde. Stufe 1 ist die Wolkenstadt in etwa 50 km Höhe, mit Ballon-Windturbinen. Stufe 2 ist Terraforming über Jahrhunderte: Sonnenschirme am L1, CO₂ binden, Wasser über die Wasserstraße. Rot, Fernziel. Säurewolken und eine extrem heiße Oberfläche bleiben die ehrliche Grenze."
    : "Venus becomes the second Earth. Stage 1 is the cloud city at about 50 km, with balloon wind turbines. Stage 2 is terraforming over centuries: sunshades at L1, binding CO₂, water by the water road. Red, far goal. Acid clouds and an extremely hot surface remain the honest limit.";
}

let missionData = null;
fetch("assets/mission-windows.json").then(r => r.json()).then(data => { missionData = data; renderFahrplan(); }).catch(() => {});

let costData = null;
fetch("assets/mission-cost.json").then(r => r.json()).then(data => { costData = data; renderCost(); const card = document.getElementById("voyageCard"); if(card && card.childNodes.length) renderVoyageCard(lastVoyageState); }).catch(() => {});

function costCopy(){
  if(pack && pack.cost) return pack.cost;
  return lang === "de" ? COST_DE : COST_EN;
}

function costNum(value){
  const text = String(value);
  return lang === "de" ? text.replace(".", ",") : text;
}

function costMoney(triple){
  const c = costCopy();
  if(!triple) return c.pending;
  return triple.map(part => {
    if(part && typeof part === "object"){
      const unit = part.unit === "m" ? c.million : c.bn;
      return costNum(part.value) + " " + unit;
    }
    return costNum(part) + " " + c.bn;
  }).join(" / ");
}

function costDate(iso){
  if(!iso) return "";
  const date = new Date(iso + "T00:00:00Z");
  return new Intl.DateTimeFormat(lang === "zh" ? "zh-Hans" : lang, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

function costYears(stage){
  const c = costCopy();
  const w = stage.window;
  if(!w) return c.windowOpen;
  if(w.best) return c.windowBest.replace("{from}", costDate(w.from)).replace("{to}", costDate(w.to)).replace("{best}", costDate(w.best)).replace("{arrive}", costDate(w.arrive));
  if(w.flyby) return c.windowFlyby.replace("{depart}", costDate(w.from)).replace("{flyby}", costDate(w.flyby)).replace("{arrive}", costDate(w.arrive));
  if(w.to) return c.windowSpan.replace("{from}", costDate(w.from)).replace("{to}", costDate(w.to));
  return costDate(w.from);
}

function costWindow(stage){
  return costYears(stage);
}

function renderCost(){
  const root = document.getElementById("costStages");
  if(!root || !costData) return;
  const c = costCopy();
  const model = costData.model;
  document.getElementById("costBadge").textContent = c.badge;
  document.getElementById("costTitle").textContent = c.title;
  document.getElementById("costLead").textContent = c.lead;
  document.getElementById("costGoalT").textContent = c.goalT;
  document.getElementById("costGoal").textContent = c.goal;
  document.getElementById("costModelT").textContent = c.modelT;
  document.getElementById("costModel").textContent = c.model
    .replace("{leo}", model.leoUsdPerKg.map(costNum).join(" / "))
    .replace("{hw}", model.hardwareUsdPerKg.map(costNum).join(" / "))
    .replace("{ops}", model.opsPercent.map(costNum).join(" / "))
    .replace("{shareA}", costNum((model.hardwareShareMidPercent || [58, 58])[0]))
    .replace("{shareB}", costNum((model.hardwareShareMidPercent || [58, 58])[1]))
    .replace("{off}", costNum(costData.offEarthPercent))
    .replace("{cap}", costNum(costData.capBnEur));
  document.getElementById("costStagesT").textContent = c.stagesT;
  document.getElementById("costRoute").textContent = c.route;
  root.innerHTML = costData.stages.map(stage => {
    const copy = c.stages[stage.id] || {};
    const kpis = (stage.kpis || []).map(kpi => {
      const label = (c.kpis && c.kpis[kpi.id]) || kpi.id;
      const value = kpi.value == null ? "" : costNum(kpi.value);
      return `<li>${label.replace("{v}", value)}</li>`;
    }).join("");
    return `<article class="cost-stage" id="kosten-${stage.id}"><p class="kicker">${c.badge}</p><h3>${copy.name || stage.id}</h3><p>${copy.goal || ""}</p><div class="cost-meta"><p><strong>${c.yearsT}</strong><br>${costYears(stage)}</p><p><strong>${c.costT}</strong><br>${costMoney(stage.cost)}</p><p><strong>${c.payersT}</strong><br>${copy.payers || c.pending}</p></div><p><strong>${c.targetsT}</strong></p><ul class="cost-kpis">${kpis}</ul></article>`;
  }).join("");
  document.getElementById("costTotalT").textContent = c.totalT;
  document.getElementById("costTotal").textContent = c.total
    .replace("{cost}", costMoney(costData.total))
    .replace("{cap}", costNum(costData.capBnEur))
    .replace("{off}", costNum(costData.offEarthPercent))
    .replace("{reserve}", costNum(costData.reserveBnEur));
  document.getElementById("costPrevious").innerHTML = "";
  document.getElementById("costFundT").textContent = c.fundT;
  document.getElementById("costFund").textContent = c.fund.replace("{esa}", costNum(costData.earthFundEur.esaBicBw));
  document.getElementById("costNote").textContent = c.note;
}

const COST_DE = { badge: "Grobe Schätzung · vorläufig", title: "Missionskosten", pending: "Vorläufig, Zahl folgt", bn: "Mrd. €" };
const COST_EN = { badge: "Rough estimate · preliminary", title: "Mission cost", pending: "Preliminary, figure to follow", bn: "bn €" };

let journey = null;
let journeyLite = localStorage.getItem("ng-journey-lite") === "1" || matchMedia("(prefers-reduced-motion: reduce)").matches;

function renderJourney(){
  const nav = document.getElementById("journeyNav");
  const stops = document.getElementById("journeyStops");
  if(!nav || !stops) return;
  nav.innerHTML = STATIONS.map((s, i) => `<button type="button" data-stop="${i}">${(s[C()] || s.en).name}</button>`).join("");
  stops.innerHTML = STATIONS.map((s, i) => `<article class="journey-stop" data-stop="${i}"><div class="journey-card"><p class="kicker">Station ${i + 1}</p><h3>${(s[C()] || s.en).name}</h3><p>${(s[C()] || s.en).build}</p><p>${(s[C()] || s.en).live}</p></div></article>`).join("");
  nav.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    const i = Number(b.dataset.stop);
    if(journey) journey.go(i);
    stops.querySelector(`[data-stop="${i}"]`).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }));
}

function renderWhy(){
  const de = lang === "de";
  const tx = (pack && pack.text) || {};
  document.getElementById("whyLead").textContent = tx.whyLead || (de
    ? "Es ist jetzt dran. Nicht als Drohung, sondern weil Energie, Schutz und ein fairer Zugang zum All heute entschieden werden."
    : "The time is now. Not as a threat, but because energy, protection and fair access to space are being decided today.");
  const items = de ? [
    ["Energie", "Saubere Energie auf der Erde und Relais im All. Power Beaming über kurze Strecken ist der erste Schritt. Weite Strecken bleiben schwer, weil sich der Strahl aufweitet."],
    ["Schutz der Erde", "Asteroiden früh erkennen und ablenken. Ablenken statt sprengen. Der Schutz gilt der ganzen Erde."],
    ["Ressourcen ohne Raubbau", "Eis, Metalle und Treibstoff sollen aus Mond, Asteroiden und späteren Depots kommen, damit die Erde nicht weiter ausgebeutet wird."],
    ["Startfenster und Artemis", "Die Startfenster auf dieser Seite sind eine Näherung. NASA zielt auf die erste Artemis-Mondlandung Anfang 2028. Eine Mondbasis soll ab Ende 2028 wachsen. Der realistische Zeitstrahl und der Vision-Sprint bleiben beide stehen."]
  ] : [
    ["Energy", "Clean energy on Earth and relays in space. Power beaming over short distances is the first step. Long distances stay hard because the beam spreads."],
    ["Protecting Earth", "Detect asteroids early and deflect them. Deflect rather than destroy. The protection is for the whole Earth."],
    ["Resources without stripping Earth", "Ice, metals and propellant should come from the Moon, asteroids and later depots, so Earth is not exploited further."],
    ["Launch windows and Artemis", "The launch windows on this page are an approximation. NASA targets the first Artemis lunar landing in early 2028. A Moon base is expected to grow from late 2028. Both the realistic timeline and the vision sprint remain."]
  ];
  document.getElementById("whyList").innerHTML = items.map(i => `<article class="card"><h3>${i[0]}</h3><p>${i[1]}</p></article>`).join("");
  document.getElementById("whyNow").textContent = tx.whyNow || (de
    ? "Der Vision-Sprint bleibt Robins Spur. Die realistische Spur folgt den Agenturplänen und braucht länger. Beides steht im Missionsfahrplan, gekennzeichnet als Näherung bzw. als heutiger Planungsstand."
    : "The vision sprint remains Robin's track. The realistic track follows agency plans and takes longer. Both stand in the mission schedule, marked as approximation or as today's planning status.");
  document.getElementById("togetherLead").textContent = tx.togetherLead || (de
    ? "Diese Reise gehört niemandem allein. Egal ob Chinese oder Amerikaner, egal aus welchem Land: Wer mitbauen will, ist eingeladen. Zusammenarbeit über Grenzen ist der Weg, nicht der Wettbewerb um Besitz."
    : "This journey belongs to no one alone. Whether Chinese or American, from any country: whoever wants to build along is invited. Cooperation across borders is the way, not a contest of ownership.");
  document.getElementById("togetherTreaty").textContent = tx.togetherTreaty || (de
    ? "Der Weltraumvertrag von 1967 sagt: Die Erforschung und Nutzung des Weltraums ist Sache der ganzen Menschheit. New Galaxy folgt diesem Prinzip. Quelle: UNOOSA, Weltraumvertrag, Artikel I."
    : "The Outer Space Treaty of 1967 says the exploration and use of outer space is the province of all mankind. New Galaxy follows that principle. Source: UNOOSA, Outer Space Treaty, Article I.");
}

function bootJourney(){
  const canvas = document.getElementById("journey");
  const fallback = document.getElementById("journeyFallback");
  const liteBtn = document.getElementById("journeyLite");
  if(!canvas) return;
  const start = () => {
    if(journey) journey.destroy();
    journey = null;
    const useLite = journeyLite;
    if(useLite){
      canvas.hidden = true;
      fallback.hidden = false;
      return;
    }
    canvas.hidden = false;
    fallback.hidden = true;
    journey = createJourney(canvas, { lite: false });
    if(!journey){
      canvas.hidden = true;
      fallback.hidden = false;
    }
  };
  liteBtn.addEventListener("click", () => {
    journeyLite = !journeyLite;
    localStorage.setItem("ng-journey-lite", journeyLite ? "1" : "0");
    start();
  });
  const stops = document.getElementById("journeyStops");
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if(e.isIntersecting && journey) journey.go(Number(e.target.dataset.stop));
    });
  }, { threshold: 0.55 });
  stops.querySelectorAll(".journey-stop").forEach(el => io.observe(el));
  start();
}

function renderStand(){
  const tx = (pack && pack.text) || {};
  const phases = (pack && pack.phases) || [
    "Konzept", "Forschung und Machbarkeit", "Prototyp (My-Galaxy-Ladedock V0)", "Pilot", "Skalierung"
  ];
  document.getElementById("standLead").textContent = tx.standLead || "Wir stehen am Anfang. Das Konzept ist da. Jetzt geht es in Forschung, Machbarkeit und den ersten Prototyp.";
  document.getElementById("standBeam").innerHTML = phases.map((name, i) => {
    const state = i === 0 ? "now" : (i === 1 || i === 2) ? "next" : "";
    return `<li class="${state}">${name}</li>`;
  }).join("");
  document.getElementById("standNow").textContent = tx.standNow || "Aktuelle Phase: Konzept, Übergang zu Forschung und Prototyp. Als Nächstes prüfen wir, was sich bauen lässt, und bereiten das My-Galaxy-Ladedock V0 vor. Ein fertiges Seriengerät ist das noch nicht.";
  document.getElementById("standHelp").textContent = tx.standHelp || "Helfen kann, wer mitdenkt, mitbaut, übersetzt oder eine Fähigkeit einbringt. Der Einstieg steht im Bereich Mitmachen.";
  document.getElementById("standCollab").textContent = tx.standCollab || "Für Technikerinnen und Techniker kommt bald eine eigene Collab-App. Noch ohne Link.";
  if(document.getElementById("voyageCard")) renderVoyageCard();
}

function renderCable(){
  const de = lang === "de";
  const tx = (pack && pack.text) || {};
  document.getElementById("cableLead").textContent = tx.cableLead || (de
    ? "Im Haus stehen Waschmaschine, Ofen und Küchengeräte sowie der Glastür-Kühlschrank My Fridge, My Ice Portal Edition, auf einer Ladefläche im Boden oder in der Arbeitsplatte. Am Gerät gibt es keine Steckdose und kein Kabel. Die Ladeprodukte dafür tragen die Marke My Galaxy."
    : "In the home, the washing machine, oven and kitchen appliances, and the glass-door fridge My Fridge, My Ice Portal Edition, stand on a pad in the floor or the countertop. The appliance has no socket and no cable. The charging products for this carry the My Galaxy brand.");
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
  const g = L(GALACTIC);
  const motto = (pack && pack.text && pack.text.galMotto) || g.motto;
  document.getElementById("heroMotto").textContent = motto;
  document.getElementById("galMotto").textContent = motto;
  document.getElementById("galLead").textContent = g.lead;
  document.getElementById("galChoice").textContent = g.choice;
  document.getElementById("galStandard").textContent = g.standard;
  document.getElementById("galEnter").textContent = g.enter;
  document.getElementById("galList").innerHTML = GALACTIC.nodes.map(n => { const x = L(n); return `<article class="card"><p class="amp ${n.ampel}">${x.label}</p><h3>${x.name}</h3><p class="note">${x.example}</p><p>${x.vibe}</p><p>${x.energy}</p><p>${x.water}</p><p>${x.text}</p></article>`; }).join("");
}

function renderFahrplan(){
  const de = lang === "de";
  const tx = (pack && pack.text) || {};
  document.getElementById("fahrLead").textContent = tx.fahrLead || (de
    ? "Zwei Spuren. Der Vision-Sprint folgt Robins Jahren: 1–3 Mond, 4–6 Mars, 7–11 Mittelstation, danach Venus X Earth Living. Die realistische Spur folgt den heutigen Agenturplänen."
    : "Two tracks. The vision sprint follows Robin's years: 1–3 Moon, 4–6 Mars, 7–11 midpoint station, then Venus X Earth Living. The realistic track follows today's agency plans.");
  document.getElementById("fahrMethod").textContent = tx.fahrMethod || (de
    ? "Näherung: astronomy-engine, ekliptikale Länge, kreisförmige Hohmann-Bahn. Keine Missionsplanung. Erde–Mars-Fenster kurz vor dem Zeitraum: 4. Dezember 2026. Das nächste liegt am 6. Januar 2029."
    : "Approximation: astronomy-engine, ecliptic longitude, circular Hohmann arc. Not a mission design. Earth–Mars window just before the span: 4 December 2026. The next is 6 January 2029.");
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
  const copy = WATER_NET[C()];
  document.getElementById("waterLead").textContent = copy.lead;
  document.getElementById("waterLoop").textContent = copy.loop;
  document.getElementById("waterHint").textContent = copy.hint;
  document.getElementById("waterList").innerHTML = WATER_NET.nodes.map(n => `<article class="card"><p class="amp ${n.ampel}">${n[C()].label}</p><h3>${n[C()].name}</h3><p>${n[C()].text}</p></article>`).join("");
  document.getElementById("waterStageRow").innerHTML = WATER_NET.stages.map(s => `<a class="btn" href="world/?skip=1&view=map&waterstage=${s.n}">${s[C()]}</a>`).join("");
}

function renderPlan(){
  document.getElementById("planLead").textContent = PHASE2_PLAN[C()].lead;
  document.getElementById("planList").innerHTML = PHASE2_PLAN.steps.map(s => `<li><small>${s[C()].label}</small><strong>${s[C()].name}</strong><p>${s[C()].text}</p></li>`).join("");
}

function renderShield(){
  document.getElementById("shieldLead").textContent = SHIELD[C()].lead;
  document.getElementById("shieldList").innerHTML = SHIELD.items.map(item => `<article class="card"><p class="amp ${item.ampel}">${item[C()].label}</p><h3>${item[C()].name}</h3><p>${item[C()].text}</p></article>`).join("");
}

function renderMoon(){
  const row = document.getElementById("moonRow");
  row.innerHTML = BUILD_MOON.steps.map((s, i) => `<button type="button" class="${i === moonStep ? "on" : ""}" data-moon="${i}">${i + 1}</button>`).join("");
  const s = BUILD_MOON.steps[moonStep];
  document.getElementById("moonName").textContent = s[C()].name;
  document.getElementById("moonAmp").className = "amp " + s.ampel;
  document.getElementById("moonAmp").textContent = s[C()].label || ({ today: lang === "de" ? "heute" : "today", soon: lang === "de" ? "in 10–30 Jahren" : "in 10–30 years", vision: "Vision" })[s.ampel];
  document.getElementById("moonText").textContent = s[C()].text;
  row.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { moonStep = Number(b.dataset.moon); renderMoon(); }));
}

function renderNet(){
  const copy = ENERGY_NET[C()];
  document.getElementById("netLead").textContent = copy.lead;
  document.getElementById("netHonest").textContent = copy.honest;
  document.getElementById("netHint").textContent = copy.hint;
  document.getElementById("netSources").textContent = copy.sources;
  const row = document.getElementById("netStations");
  row.innerHTML = ENERGY_NET.stations.map((s, i) => `<button type="button" class="${i === netStation ? "on" : ""}" data-net="${i}">${s[C()].name}</button>`).join("");
  const s = ENERGY_NET.stations[netStation];
  document.getElementById("netName").textContent = s[C()].name;
  document.getElementById("netAmp").className = "amp " + s.ampel;
  document.getElementById("netAmp").textContent = s[C()].label;
  document.getElementById("netText").textContent = s[C()].text;
  row.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { netStation = Number(b.dataset.net); renderNet(); }));
}

function renderSpace(){
  const copy = SPACE_POWER[C()];
  document.getElementById("spaceLead").textContent = copy.lead;
  document.getElementById("spaceWind").innerHTML = `<strong>${copy.windTitle}.</strong> ${copy.wind}`;
  document.getElementById("spaceGrid").innerHTML = `<strong>${copy.gridTitle}.</strong> ${copy.grid}`;
  document.getElementById("spaceSources").textContent = copy.sources;
  document.querySelector("#energie-all img").alt = copy.mapAlt;
  document.getElementById("spaceList").innerHTML = SPACE_POWER.items.map(item => {
    const text = item[C()];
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

document.getElementById("btnLang").addEventListener("change", async () => {
  lang = document.getElementById("btnLang").value;
  rememberLang(lang);
  pack = await loadPack("landing", lang);
  await applyWorldLocale(lang);
  apply();
});
document.getElementById("btnPlanet").addEventListener("click", () => { buildKind = "planet"; buildStep = 0; renderBuild(); });
document.getElementById("btnOcean").addEventListener("click", () => { buildKind = "ocean"; buildStep = 0; renderBuild(); });
let voyage = null;
let voyageLite = localStorage.getItem("ng-voyage-lite") === "1" || matchMedia("(prefers-reduced-motion: reduce)").matches;
let voyageIndex = 0;
lang = detectLang();
pack = await loadPack("landing", lang);
await applyWorldLocale(lang);
apply();
bindMedia();
reveal();
bootJourney();
bootVoyage();
bootCrawl();

function missionCopy(){
  const tx = (pack && pack.missions) || null;
  if(tx) return tx;
  const de = lang === "de";
  return {
    earth: [de ? "Erde" : "Earth", de ? "Die Kamera sinkt zur Erde und in die Neue Welt." : "The camera descends to Earth and into the New World."],
    home: [de ? "Wohnung" : "Home", de ? "Du bist der Charakter. Geh zur Lade-Insel und lege das Handy ab. Küche und Waschmaschine laden ohne Kabel. Die Tür führt in die Stadt." : "You are the Charakter. Walk to the charging island and set the phone down. Kitchen and washing machine charge without a cable. The door leads into the city."],
    city: [de ? "Neue Welt" : "New World", de ? "Kanäle, Glaskuppel und Agora. Am Startplatz besteigst du das Schiff." : "Canals, glass dome and agora. At the launch pad you board the ship."],
    flight: [de ? "Flug" : "Flight", de ? "Das Schiff fliegt zum Mond." : "The ship flies to the Moon."],
    moon: [de ? "Mond" : "Moon", de ? "Die Station wächst Schritt für Schritt: erst der Boden, dann Reaktor und Solar, dann Kuppel und Pool." : "The station grows step by step: first the ground, then reactor and solar, then dome and pool."],
    roads: [de ? "Straßen" : "Roads", de ? "Goldene Energiebahnen und türkise Wasserbahnen laufen über Relais." : "Golden energy paths and turquoise water paths run through relays."],
    l5: ["L5", de ? "Die Kolonie am L5 ist die Zwischenstation." : "The colony at L5 is the intermediate station."],
    deimos: ["Deimos", de ? "Deimos und Phobos sind die unregelmäßigen Haltmonde vor dem Mars." : "Deimos and Phobos are the irregular stop before Mars."],
    mars: ["Mars", de ? "Die Marsbasis steht unter Glaskuppeln, mit Gärten und Wasser." : "The Mars base stands under glass domes, with gardens and water."],
    venus: ["Venus X Earth Living", de ? "Die zweite Erde beginnt als Wolkenstadt über den goldenen Wolken." : "The second Earth begins as a cloud city above the golden clouds."]
  };
}

function renderVoyageCard(state){
  if(state) lastVoyageState = state;
  const copy = missionCopy();
  const id = MISSIONS[(lastVoyageState && lastVoyageState.mission) || 0];
  const item = copy[id] || ["", ""];
  const card = document.getElementById("voyageCard");
  const costAnchor = { moon: "kosten-moon", roads: "kosten-energy", l5: "kosten-energy", venus: "kosten-venus" }[id];
  const costLink = costAnchor ? ` <a href="#${costAnchor}">${(pack && pack.ui && pack.ui.costLink) || (lang === "de" ? "Zur groben Schätzung" : "Open the rough estimate")}</a>` : "";
  const marsLink = id === "l5" ? ` <a href="#kosten-deimos">Deimos</a> <a href="#kosten-mars">Mars</a> <a href="#kosten-hub">${(pack && pack.cost && pack.cost.stages && pack.cost.stages.hub && pack.cost.stages.hub.name) || "Zwischenstation"}</a>` : "";
  if(card) card.innerHTML = `<p class="kicker">${item[0]}</p><h3>${item[0]}</h3><p>${item[1]}${costLink}${marsLink}</p>`;
  const bar = document.getElementById("missionBar");
  if(bar) bar.innerHTML = MISSIONS.map((m, i) => `<span class="${lastVoyageState && i === lastVoyageState.mission ? "on" : ""}">${(copy[m] || [m])[0]}</span>`).join("");
}

function bootVoyage(){
  const canvas = document.getElementById("voyageCanvas");
  const fallback = document.getElementById("voyageFallback");
  if(!canvas) return;
  const start = () => {
    if(voyage) voyage.destroy();
    voyage = null;
    document.body.classList.toggle("voyage-lite", voyageLite);
    document.body.classList.toggle("voyage-on", true);
    canvas.hidden = false;
    fallback.hidden = true;
    voyage = createVoyage(canvas, {
      lite: voyageLite || innerWidth < 700,
      onUpdate(state){ renderVoyageCard(state); }
    });
    if(!voyage){
      canvas.hidden = true;
      fallback.hidden = false;
      const copy = missionCopy();
      fallback.innerHTML = MISSIONS.map(id => `<article class="wrap"><h3>${copy[id][0]}</h3><p>${copy[id][1]}</p></article>`).join("");
      renderVoyageCard({ mission: 0 });
      return;
    }
    renderVoyageCard(voyage.getState());
  };
  document.getElementById("voyageLite").addEventListener("click", () => {
    voyageLite = !voyageLite;
    localStorage.setItem("ng-voyage-lite", voyageLite ? "1" : "0");
    start();
  });
  document.getElementById("voyageSkip").addEventListener("click", () => { if(voyage) voyage.skip(); });
  document.getElementById("voyageAct").addEventListener("click", () => { if(voyage) voyage.interact(); });
  const stick = document.getElementById("voyageStick");
  if(stick){
    const knob = stick.querySelector("i");
    const setStick = (e) => {
      const r = stick.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 2 - 1;
      const y = (e.clientY - r.top) / r.height * 2 - 1;
      const l = Math.hypot(x, y) || 1;
      const m = Math.min(1, l);
      const sx = x / l * m, sy = y / l * m;
      knob.style.transform = `translate(${sx * 28}px, ${sy * 28}px)`;
      if(voyage) voyage.setStick(sx, sy);
    };
    stick.addEventListener("pointerdown", e => { stick.setPointerCapture(e.pointerId); setStick(e); });
    stick.addEventListener("pointermove", e => { if(stick.hasPointerCapture(e.pointerId)) setStick(e); });
    stick.addEventListener("pointerup", () => { knob.style.transform = ""; if(voyage) voyage.setStick(0, 0); });
  }
  const navMission = { vision: 0, phase1: 2, cablefree: 1, phase2: 4, reise: 5, galactic: 4, fahrplan: 3, "energie-all": 5, energienetz: 5, wasser: 5, schutzschild: 0, stand: 0, join: 9 };
  document.querySelectorAll("header nav a[href^='#']").forEach(a => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      if(id === "kosten") return;
      if(!(id in navMission) || !voyage) return;
      e.preventDefault();
      voyage.setMission(navMission[id]);
    });
  });
  start();
}

function bootCrawl(){
  const root = document.getElementById("crawl");
  const replay = document.getElementById("crawlReplay");
  if(!root) return;
  const copy = crawlCopy(lang, pack);
  replay.textContent = copy.replay;
  replay.hidden = false;
  const play = () => {
    replay.hidden = true;
    mountCrawl(root, crawlCopy(lang, pack), () => { replay.hidden = false; });
  };
  replay.addEventListener("click", play);
  if(sessionStorage.getItem("ng-crawl-seen") === "1" || new URLSearchParams(location.search).get("intro") === "0"){
    root.hidden = true;
    return;
  }
  sessionStorage.setItem("ng-crawl-seen", "1");
  play();
}

function jumpHash(){
  if(!location.hash) return;
  const el = document.querySelector(location.hash);
  if(!el) return;
  const html = document.documentElement;
  const prev = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  el.scrollIntoView({ behavior: "auto", block: "start" });
  html.style.scrollBehavior = prev;
}
jumpHash();
addEventListener("load", jumpHash);
setTimeout(jumpHash, 400);
setTimeout(jumpHash, 1400);
document.querySelectorAll("img").forEach(img => img.addEventListener("load", jumpHash));
