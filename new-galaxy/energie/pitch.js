import * as THREE from "../assets/vendor/three.module.min.js";
import { makeStarField, makeMilkyWay, makeDeepSky } from "../assets/sky.js";

const COPY = {
  de: {
    navOffer: "Angebot", navRoles: "Rollen", navPhases: "Phasen", navKpi: "Kennzahlen", navContact: "Kontakt",
    navRoads: "Straßen", navCost: "Kosten", navFuture: "Zukunft", navCert: "Zertifikate",
    ctaTalk: "Partner werden",
    roadsT: "Energie- und Handelsstraßen",
    roads: "Die erste Straße beginnt am Mond. Kernkraft und Wasser aus Mondeis speisen die Station. Relais tragen die Energie zur Erde. Danach läuft dieselbe Straße weiter: Marsmonde, Mars, Zwischenstation, Venus. Handel heißt hier Strom, Wasser und Wasserstoff, keine fertige Börse.",
    costT: "Kostenstruktur",
    costLead: "Die gesamte Mission ist auf 20 Mrd. € gedeckelt. Der mittlere Fall passt darunter: Keimstationen, 58 % Fertigung außerhalb der Erde, kleiner L5-Knoten. Jede Phase wird erst freigegeben, wenn die Prognose unter der Obergrenze bleibt.",
    spendT: "Wohin das Geld geht",
    futureT: "Warum das die Zukunft ist",
    future: "Energie, Wasser und der Weg nach außen hängen heute noch an Starts von der Erde. Wer am Mond Wasser und Kraftwerk zusammen baut, senkt die Masse, die später von der Erde kommen muss, und öffnet eine Handelsstraße statt einzelner Flüge. Die Erde bleibt der Anfang. Der Mond wird der Hafen.",
    certT: "Straßen-Zertifikate",
    cert: "Ein Straßen-Zertifikat ist hier nur eine unverbindliche Vorreservierung und Absichtserklärung. Es ist kein Kauf, kein Preis, keine Zahlung und keine zugesagte Rendite. Es hält fest, dass ein Unternehmen später über eine Etappe der Handelsstraße sprechen will.",
    certLegal: "Ein späteres Angebot, falls es kommt, folgt der jeweils geltenden Finanzaufsicht. Bis dahin gibt es auf dieser Seite nichts zu bezahlen.",
    certMail: "Vorreservierung per E-Mail",
    certIssue: "Absicht im GitHub-Formular",
    issue: "GitHub-Formular",
    kicker: "Grobe Erstprinzipien-Schätzung",
    title: "Der Mond wird zur Energiestation.",
    lead: "Wo wir auf dem Mond nach Wasser bohren, bauen wir zugleich kompakte Kernkraftwerke. Der Mond trägt den Weg weiter: Deimos, Mars, Zwischenstation, Venus. Die erste Sendung zur Erde ist ein Demonstrator.",
    cta: "Vorreservierung anfragen", costLink: "Zur Kostenschätzung",
    offerT: "Das Angebot",
    offer: "Für Energie- und Infrastrukturunternehmen: eine Partnerschaft, keine fertige Bestellung. Der Mond wird Standort für Wasser, Wasserstoff und Strom. Relais tragen die Energie Richtung Erde. Dieselbe Station versorgt die Route weiter hinaus.",
    offer1T: "Wasser und Werk", offer1: "Am Ort der Bohrung entsteht das Kraftwerk. Abwärme und Strom machen aus Mondeis Wasser und Wasserstoff.",
    offer2T: "Zuerst Weltraumkunden", offer2: "Das erste Geschäft ist Treibstoff, Wasser und Sauerstoff für Kunden im All. Die Lasersendung zur Erde ist zuerst ein Demonstrator.",
    offer3T: "Weg nach außen", offer3: "Treibstoff und Strom vom Mond tragen Marsmonde, Mars, die Zwischenstation und Venus.",
    rolesT: "Rollen in der Partnerschaft",
    phasesT: "Phasen", kpiT: "Kennzahlen",
    kpiNote: "Alle Werte sind Ziele oder Schätzungen einer groben Erstprinzipien-Rechnung.",
    nowT: "Warum jetzt",
    now: "Startkosten, Wasser und Kraftwerk gehören an denselben Ort. Wer das Fenster nutzt, baut die Energiestation, bevor die weiten Etappen beginnen. Erde–Mars öffnet sich etwa alle 26 Monate, Erde–Venus etwa alle 19 Monate.",
    contactT: "Investieren, beitragen oder Partner werden",
    contact: "Schreiben Sie, ob Sie investieren, beitragen oder Partner werden wollen. Die Vorreservierung bleibt unverbindlich. Keine Zahlung auf dieser Seite.",
    mail: "E-Mail an Robin",
    mailNote: "Die Nachricht geht an Robin. Das GitHub-Formular ist öffentlich. Es wird nichts automatisch versendet und nichts bezahlt.",
    roadsSteps: [
      ["Mond", "Kernkraft und Wasser aus Mondeis. Hier beginnt die Straße."],
      ["Relais zur Erde", "Die Energie geht über Relais Richtung Erde."],
      ["Deimos", "Deimos ist der Halt vor dem Mars. Phobos bleibt eine spätere Außenstelle."],
      ["Mars", "Strom und Treibstoff tragen den Keim auf dem Mars."],
      ["Zwischenstation", "Das Depot zwischen Mars und Venus."],
      ["Venus", "Die Wolkenstation als nächster Hafen."]
    ],
    legs: {
      moon: "Erde → Mond",
      nuclear: "Mond-Kernkraft",
      earthRoad: "Energiestraßen und L5",
      waterRoad: "Wasserstraßen",
      deimos: "Mond → Deimos",
      mars: "Deimos → Mars",
      hub: "Mars → Zwischenstation",
      venus: "Zwischenstation → Venus"
    },
    spend: [
      ["Start", "Masse, die noch von der Erde starten muss, zum geschätzten Preis je kg."],
      ["Hardware", "Kraftwerke, Wasseranlagen, Relais und Stationen. Im mittleren Fall der größte Anteil."],
      ["Betrieb", "Betrieb der Stationen und Straßen, als Aufschlag auf Start und Hardware."],
      ["Weiterweg", "Was die Etappen nach dem Mond brauchen, sobald die eigene Zahl steht."]
    ],
    modelLine: "Modell: Start {leo} $ je kg, Hardware {hw} $ je kg, Betrieb {ops} %. Etwa {off} % der Masse außerhalb der Erde.",
    rangeLabel: "niedrig / mittel / hoch",
    skyNote: "Sterne, Milchstraße und Galaxien sind auf dieser Seite gezeichnet.",
    cap: "Gesamte Mission, Obergrenze: {n} Mrd. €. Grobe Erstprinzipien-Schätzung.",
    pending: "Zahl folgt",
    roles: [
      ["Abnahme", "Strom und Wasserstoff abnehmen, sobald die erste Lieferung steht."],
      ["Netz und Empfang", "Empfangsstationen auf der Erde und die Einspeisung ins Netz."],
      ["Relais", "Die Energiestrecke zwischen Mond und Erde mit aufbauen und betreiben."],
      ["Kraftwerk und Wasser", "Kompakte Kernkraftwerke und die Wasseranlage am Bohrort."],
      ["Weiterweg", "Treibstoff und Strom für Marsmonde, Mars, Zwischenstation und Venus."],
      ["Finanzierung der Partnerschaft", "Phasenweise Mittel, ohne Zahlungslink auf dieser Seite."]
    ],
    phases: [
      ["Partnerschaft", "Rollen, Abnahme und die erste gemeinsame Phase festlegen."],
      ["Mondstation", "Wasser bohren und das kompakte Kraftwerk am selben Ort bauen."],
      ["Erste Lieferung", "Strom über Relais und Wasserstoff aus Mondeis, sobald die Kennzahlen stehen."],
      ["Weiterweg", "Dieselbe Energie trägt Marsmonde, Mars, die Zwischenstation und Venus."]
    ],
    kpiPower: "Nettoleistung am Mond, Zielwert",
    kpiWater: "Treibstoff, Zielwert",
    kpiBeam: "Laserweg zur Erde, etwa 12 % Wirkungsgrad",
    kpiH2: "Jahresenergie, Zielwert",
    kpiLeo: "Startpreis zur erdnahen Umlaufbahn",
    kpiCap: "Obergrenze der Mission",
    range: "Summe 2028–2036, niedrig / mittel / hoch: {total}. Obergrenze {cap} Mrd. €. Im mittleren Fall etwa {off} % der Masse außerhalb der Erde, Reserve {reserve} Mrd. €.",
    window: "Planungsfenster: Mond {moon}, Deimos {deimos}, Mars {mars}, Venus Abflug {venus}, Erdvorbeiflug {flyby}, Ankunft {arrive}.",
    unitMw: "MW", unitT: "t pro Jahr", unitKg: "$ / kg", unitBn: "Mrd. €", unitM: "Mio. €",
    entryT: "Einstieg für Partner",
    entry: [
      ["Modular einsteigen", "Zuerst ein Reaktor. Weitere Module folgen erst, wenn die Leistung nachgewiesen ist."],
      ["Erste Abnehmer", "Raumfahrtkunden nehmen zuerst Treibstoff, Wasser und Sauerstoff ab."],
      ["Mehrere Erlöse", "Treibstoff, Strom, Energie- und Datenrelais, dazu ein Netz für Telekom."],
      ["Technik für die Erde", "Netze, Elektrolyse und kabelloses Laden lassen sich auf die Erde übertragen."],
      ["Kleines Einstiegspaket", "Gemeinsame Machbarkeitsstudie und ein Demonstrator auf der Erde."]
    ]
  },
  en: {
    navOffer: "Offer", navRoles: "Roles", navPhases: "Phases", navKpi: "Measures", navContact: "Contact",
    navRoads: "Roads", navCost: "Cost", navFuture: "Future", navCert: "Certificates",
    ctaTalk: "Become a partner",
    roadsT: "Energy and trade roads",
    roads: "The first road begins on the Moon. Nuclear power and water from lunar ice feed the station. Relays carry the energy to Earth. The same road then continues: Mars moons, Mars, the intermediate station, Venus. Trade here means power, water and hydrogen, not a finished exchange.",
    costT: "Cost structure",
    costLead: "The whole mission is capped at 20 bn €. The mid case fits under it: seed stations, 58 % manufacturing off Earth, a small L5 node. Each phase is released only if the forecast stays under the cap.",
    spendT: "Where the money goes",
    futureT: "Why this is the future",
    future: "Energy, water and the way outward still depend on launches from Earth. Building water and the plant together on the Moon cuts the mass that later has to leave Earth, and opens a trade road instead of single flights. Earth remains the beginning. The Moon becomes the harbour.",
    certT: "Road certificates",
    cert: "A road certificate here is only a non-binding pre-reservation and letter of intent. It is not a purchase, not a price, not a payment and not a promised return. It records that a company wants to talk later about one leg of the trade road.",
    certLegal: "Any later offering, if it comes, will follow the applicable financial regulation. Until then there is nothing to pay on this page.",
    certMail: "Pre-reservation by email",
    certIssue: "Intent on the GitHub form",
    issue: "GitHub form",
    kicker: "Rough first-principles estimate",
    title: "The Moon becomes an energy station.",
    lead: "Where we drill for water on the Moon, we build compact nuclear plants at the same time. The Moon carries the route onward: Deimos, Mars, the intermediate station, Venus. The first beam to Earth is a demonstrator.",
    cta: "Request a pre-reservation", costLink: "Open the cost estimate",
    offerT: "The offer",
    offer: "For energy and infrastructure companies: a partnership, not a finished order. The Moon becomes a site for water, hydrogen and power. Relays carry the energy toward Earth. The same station supplies the route farther out.",
    offer1T: "Water and plant", offer1: "The plant rises where the drilling happens. Waste heat and power turn lunar ice into water and hydrogen.",
    offer2T: "Space customers first", offer2: "The first business is propellant, water and oxygen for customers in space. The laser beam to Earth is a demonstrator first.",
    offer3T: "The way onward", offer3: "Propellant and power from the Moon carry the Mars moons, Mars, the intermediate station and Venus.",
    rolesT: "Roles in the partnership",
    phasesT: "Phases", kpiT: "Measures",
    kpiNote: "Every value is a target or estimate from a rough first-principles calculation.",
    nowT: "Why now",
    now: "Launch cost, water and the plant belong in the same place. Whoever uses the window builds the energy station before the long legs begin. Earth–Mars opens about every 26 months, Earth–Venus about every 19 months.",
    contactT: "Invest, contribute or partner",
    contact: "Write whether you want to invest, contribute or become a partner. The pre-reservation stays non-binding. No payment on this page.",
    mail: "Email Robin",
    mailNote: "The message goes to Robin. The GitHub form is public. Nothing is sent automatically and nothing is paid.",
    roadsSteps: [
      ["Moon", "Nuclear power and water from lunar ice. The road begins here."],
      ["Relays to Earth", "The energy travels by relay toward Earth."],
      ["Deimos", "Deimos is the stop before Mars. Phobos stays a later outpost."],
      ["Mars", "Power and propellant carry the seed on Mars."],
      ["Intermediate station", "The depot between Mars and Venus."],
      ["Venus", "The cloud station as the next harbour."]
    ],
    legs: {
      moon: "Earth → Moon",
      nuclear: "Moon nuclear power",
      earthRoad: "Energy roads and L5",
      waterRoad: "Water roads",
      deimos: "Moon → Deimos",
      mars: "Deimos → Mars",
      hub: "Mars → intermediate station",
      venus: "Intermediate station → Venus"
    },
    spend: [
      ["Launch", "Mass that still has to leave Earth, at the estimated price per kg."],
      ["Hardware", "Plants, water works, relays and stations. The largest share in the mid case."],
      ["Operations", "Running the stations and roads, as a surcharge on launch and hardware."],
      ["Onward route", "What the legs after the Moon need, once each figure stands."]
    ],
    modelLine: "Model: launch {leo} $ per kg, hardware {hw} $ per kg, operations {ops} %. About {off} % of the mass is made off Earth.",
    rangeLabel: "low / mid / high",
    skyNote: "Stars, the Milky Way and galaxies are drawn on this page.",
    cap: "Whole mission, cap: {n} bn €. Rough first-principles estimate.",
    pending: "Figure to follow",
    roles: [
      ["Offtake", "Take power and hydrogen once the first delivery stands."],
      ["Grid and reception", "Receiving stations on Earth and feed-in to the grid."],
      ["Relays", "Build and operate the energy path between the Moon and Earth."],
      ["Plant and water", "Compact nuclear plants and the water plant at the drilling site."],
      ["Onward route", "Propellant and power for the Mars moons, Mars, the intermediate station and Venus."],
      ["Partnership finance", "Funding by phase, with no payment link on this page."]
    ],
    phases: [
      ["Partnership", "Set roles, offtake and the first shared phase."],
      ["Moon station", "Drill for water and build the compact plant at the same site."],
      ["First delivery", "Power by relay and hydrogen from lunar ice, once the measures stand."],
      ["Onward route", "The same energy carries the Mars moons, Mars, the intermediate station and Venus."]
    ],
    kpiPower: "Net power on the Moon, target",
    kpiWater: "Propellant, target",
    kpiBeam: "Laser path to Earth, about 12 % efficiency",
    kpiH2: "Yearly energy, target",
    kpiLeo: "Launch price to low Earth orbit",
    kpiCap: "Mission cap",
    range: "Total 2028–2036, low / mid / high: {total}. Cap {cap} bn €. In the mid case about {off} % of the mass is made off Earth, reserve {reserve} bn €.",
    window: "Planning windows: Moon {moon}, Deimos {deimos}, Mars {mars}, Venus departure {venus}, Earth flyby {flyby}, arrival {arrive}.",
    unitMw: "MW", unitT: "t per year", unitKg: "$ / kg", unitBn: "bn €", unitM: "m €",
    entryT: "Entry for partners",
    entry: [
      ["Enter in modules", "Start with one reactor. Further modules follow only after the power is shown."],
      ["First offtakers", "Space customers first take propellant, water and oxygen."],
      ["Several revenues", "Propellant, power, energy and data relays, plus a network for telecom."],
      ["Technology for Earth", "Grids, electrolysis and wireless charging can transfer to Earth."],
      ["Limited entry package", "A joint feasibility study and an Earth demonstrator."]
    ]
  }
};

const canvas = document.getElementById("sky");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
const pixelRatio = Math.min(devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(pixelRatio);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 800);
camera.position.z = 8;
const lite = matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth < 700;
const stars = makeStarField(lite ? 900 : 2200, 420, pixelRatio);
const milky = makeMilkyWay();
const deep = makeDeepSky(lite);
scene.add(stars, milky, deep);

let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "de";
let data = null;
let hidden = document.hidden;
let running = true;

function t(){ return COPY[lang]; }
function num(value){
  const text = String(value);
  return lang === "de" ? text.replace(".", ",") : text;
}
function triple(values){
  return values.map(num).join(" / ");
}
function money(parts){
  const c = t();
  return parts.map(part => num(part.value) + " " + (part.unit === "m" ? c.unitM : c.unitBn)).join(" / ");
}

function apply(){
  const c = t();
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i]").forEach(el => { if(c[el.dataset.i]) el.textContent = c[el.dataset.i]; });
  document.getElementById("langBtn").textContent = lang === "de" ? "EN" : "DE";
  document.getElementById("roleList").innerHTML = c.roles.map(role => `<article class="card"><h3>${role[0]}</h3><p>${role[1]}</p></article>`).join("");
  document.getElementById("phaseList").innerHTML = c.phases.map(phase => `<li><strong>${phase[0]}</strong><p>${phase[1]}</p></li>`).join("");
  document.getElementById("roadList").innerHTML = c.roadsSteps.map(step => `<li><strong>${step[0]}</strong><p>${step[1]}</p></li>`).join("");
  document.getElementById("spendList").innerHTML = c.spend.map(item => `<article class="card"><h3>${item[0]}</h3><p>${item[1]}</p></article>`).join("");
  document.getElementById("entryList").innerHTML = c.entry.map(item => `<article class="card"><h3>${item[0]}</h3><p>${item[1]}</p></article>`).join("");
  if(!data) return;
  document.getElementById("capLine").textContent = c.cap.replace("{n}", num(data.capBnEur));
  document.getElementById("legList").innerHTML = data.legs.map(leg => {
    return `<article class="card"><p class="note">${c.rangeLabel}</p><h3>${c.legs[leg.id] || leg.id}</h3><p>${money(leg.cost)}</p></article>`;
  }).join("");
  document.getElementById("modelLine").textContent = c.modelLine
    .replace("{leo}", triple(data.model.leoUsdPerKg))
    .replace("{hw}", triple(data.model.hardwareUsdPerKg))
    .replace("{ops}", triple(data.model.opsPercent))
    .replace("{off}", num(data.offEarthPercent));
  const k = data.kpis;
  document.getElementById("kpiList").innerHTML = [
    [c.kpiPower, num(k.powerMwe) + " MWe"],
    [c.kpiWater, num(k.propellantTpy) + " " + c.unitT],
    [c.kpiBeam, num(k.beamInputMw) + " MW → " + num(k.beamKw) + " kW"],
    [c.kpiH2, num(k.energyGwh) + " GWh"],
    [c.kpiLeo, triple(data.model.leoUsdPerKg) + " " + c.unitKg],
    [c.kpiCap, money(data.total)]
  ].map(row => `<article class="card"><p class="note">${row[0]}</p><h3>${row[1]}</h3></article>`).join("");
  document.getElementById("rangeLine").textContent = c.range
    .replace("{total}", money(data.total))
    .replace("{cap}", num(data.capBnEur))
    .replace("{off}", num(data.offEarthPercent))
    .replace("{reserve}", num(data.reserveBnEur));
  document.getElementById("windowLine").textContent = c.window
    .replace("{moon}", data.windows.moon)
    .replace("{deimos}", data.windows.deimos)
    .replace("{mars}", data.windows.mars)
    .replace("{venus}", data.windows.venusDepart)
    .replace("{flyby}", data.windows.venusFlyby)
    .replace("{arrive}", data.windows.venusArrive);
  const subject = encodeURIComponent(lang === "de" ? "New Galaxy Mondenergie" : "New Galaxy Moon energy");
  const certSubject = encodeURIComponent(lang === "de" ? "Straßen-Zertifikat Vorreservierung" : "Road certificate pre-reservation");
  const mail = document.getElementById("mailBtn");
  mail.textContent = c.mail;
  mail.href = "mailto:" + data.contactMailto + "?subject=" + subject;
  const certMail = document.getElementById("certMail");
  certMail.textContent = c.certMail;
  certMail.href = "mailto:" + data.contactMailto + "?subject=" + certSubject;
  document.getElementById("certIssue").href = data.issueForm;
  document.getElementById("certIssue").textContent = c.certIssue;
  document.getElementById("issueBtn").href = data.issueForm;
  document.getElementById("issueBtn").textContent = c.issue;
}

function resize(){
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
function frame(time){
  if(!running) return;
  requestAnimationFrame(frame);
  if(hidden) return;
  stars.material.uniforms.uTime.value = time * 0.001;
  deep.children.forEach((sprite, i) => { sprite.material.rotation = time * 0.00002 * (i + 1); });
  camera.position.x = Math.sin(time * 0.00005) * 0.4;
  camera.lookAt(0, 0, -40);
  renderer.render(scene, camera);
}

document.getElementById("langBtn").addEventListener("click", () => {
  lang = lang === "de" ? "en" : "de";
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
  apply();
});
addEventListener("resize", resize);
document.addEventListener("visibilitychange", () => { hidden = document.hidden; });
resize();
apply();
fetch("pitch-data.json").then(r => r.json()).then(json => { data = json; apply(); }).catch(() => {});
requestAnimationFrame(frame);
