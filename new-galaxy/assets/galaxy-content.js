export const VENUS_X_NAME = "Venus X Earth Living";

export const AMPEL = {
  de: { today: "heute", soon: "in 10–30 Jahren", vision: "Vision" },
  en: { today: "today", soon: "in 10–30 years", vision: "Vision" }
};

export const BUILD_PLANET = {
  de: {
    title: "Wie wir einen Planeten aufbauen",
    lead: "Schritt für Schritt. Echte Physik bleibt der Maßstab. Was heute Science-Fiction ist, steht als Vision."
  },
  en: {
    title: "How we build a planet",
    lead: "Step by step. Real physics remains the measure. What is science fiction today is marked as vision."
  },
  steps: [
    {
      id: "explore",
      ampel: "today",
      de: { name: "Erkundung", text: "Sonden und Teleskope kartieren Boden, Eis, Strahlung und Landeplätze. Das geschieht heute bei Mond und Mars. Ohne diese Karte beginnt kein Aufbau." },
      en: { name: "Exploration", text: "Probes and telescopes map ground, ice, radiation and landing sites. This happens today for the Moon and Mars. No build begins without that map." }
    },
    {
      id: "land",
      ampel: "soon",
      de: { name: "Landung und Basis", text: "Ein Schiff landet, eine kleine Basis mit Luftschleuse und Schutz vor Strahlung entsteht. Robotische Landungen gibt es heute. Eine dauerhaft bewohnte Basis auf Mond oder Mars liegt in 10–30 Jahren, wenn Start, Landung und Versorgung tragen." },
      en: { name: "Landing and base", text: "A ship lands; a small base with airlock and radiation shelter appears. Robotic landings exist today. A permanently inhabited base on the Moon or Mars lies in 10–30 years, if launch, landing and supply hold." }
    },
    {
      id: "energy",
      ampel: "soon",
      de: { name: "Energie", text: "Zuerst Sonnenstrom, dann Speicher. Für die Mondnacht und staubige Marswinter braucht eine Basis eine wetterunabhängige Quelle, etwa einen kleinen Reaktor. Kleine Reaktoren für den Boden sind in Entwicklung, nicht Alltag." },
      en: { name: "Energy", text: "First solar power, then storage. For the lunar night and dusty Martian winters a base needs a weather-independent source, such as a small reactor. Small surface reactors are in development, not everyday use." }
    },
    {
      id: "habitat",
      ampel: "soon",
      de: { name: "Druckkuppeln und Habitat", text: "Menschen leben in dichten Modulen mit eigenem Luftdruck. Große Glaskuppeln über einer ganzen Stadt sind Vision. Zuerst kommen kleine, geprüfte Habitate." },
      en: { name: "Pressure domes and habitat", text: "People live in sealed modules with their own air pressure. Large glass domes over a whole city are vision. Small, tested habitats come first." }
    },
    {
      id: "water",
      ampel: "soon",
      de: { name: "Wasser", text: "Wassereis an Polen und im Boden kann gewonnen, gereinigt und gespalten werden. Der Nachweis von Eis ist heute da. Eine verlässliche Wasserwirtschaft vor Ort ist in 10–30 Jahren denkbar." },
      en: { name: "Water", text: "Water ice at the poles and in the ground can be mined, cleaned and split. Ice is confirmed today. A reliable local water economy is conceivable in 10–30 years." }
    },
    {
      id: "gardens",
      ampel: "vision",
      de: { name: "Atmosphäre und Gärten", text: "Gärten wachsen zuerst im Habitat, mit Licht, Wasser und geschlossenem Kreislauf. Eine ganze Planetenatmosphäre zu ändern, Terraforming, ist Vision und mit heutiger Physik kein naher Schritt. Mars hat zu wenig Masse und zu wenig Magnetfeld für eine dichte, dauerhafte Lufthülle ohne ständigen Nachschub." },
      en: { name: "Atmosphere and gardens", text: "Gardens grow first inside the habitat, with light, water and a closed loop. Changing a whole planetary atmosphere, terraforming, is vision and not a near step with today's physics. Mars has too little mass and too little magnetic field for a dense, lasting air without constant replenishment." }
    },
    {
      id: "city",
      ampel: "vision",
      de: { name: "Stadt", text: "Aus der Basis wird eine Stadt mit Wohnen, Werkstatt, Garten und Landeplatz. Eine solche Stadt auf einem anderen Planeten ist Vision. Die Neue Welt auf der Erde kommt zuerst." },
      en: { name: "City", text: "The base becomes a city with homes, workshop, garden and landing pad. Such a city on another planet is vision. The Neue Welt on Earth comes first." }
    },
    {
      id: "network",
      ampel: "soon",
      de: { name: "Vernetzung", text: "Funk, Relais und verzögerte Daten verbinden Basis, Orbit und Erde. Licht braucht zum Mars je nach Abstand etwa 3 bis 22 Minuten. Echtzeitgespräch über diese Distanz gibt es nicht. Ein dichtes Netz zwischen mehreren Welten ist Vision." },
      en: { name: "Networking", text: "Radio, relays and delayed data join base, orbit and Earth. Light needs about 3 to 22 minutes to Mars depending on distance. There is no real-time conversation across that gap. A dense network among many worlds is vision." }
    }
  ]
};

export const BUILD_OCEAN = {
  de: {
    title: "Wie wir eine Unterwasserstadt aufbauen",
    lead: "Auch die Stadt am Meeresgrund wächst in Schritten. Druck, Sauerstoff und Energie folgen der Physik des Wassers."
  },
  en: {
    title: "How we build an underwater city",
    lead: "The city on the sea floor also grows in steps. Pressure, oxygen and energy follow the physics of water."
  },
  steps: [
    {
      id: "site",
      ampel: "today",
      de: { name: "Standortwahl", text: "Tiefe, Strömung, Boden, Erdbeben und Nähe zur Küste werden gemessen. Kartierung des Meeresgrunds ist heute möglich. Ein Standort für eine Stadt braucht zusätzlich Recht, Ökologie und sichere Versorgung." },
      en: { name: "Site choice", text: "Depth, current, seabed, earthquakes and distance to the coast are measured. Mapping the sea floor is possible today. A city site also needs law, ecology and safe supply." }
    },
    {
      id: "modules",
      ampel: "soon",
      de: { name: "Druckmodule", text: "Dichte Module halten den Wasserdruck. Kleine Unterwasserhabitate und U-Boote gibt es heute. Große Wohnmodule am Grund für viele Menschen sind in 10–30 Jahren denkbar, eine ganze Stadt bleibt Vision." },
      en: { name: "Pressure modules", text: "Sealed modules hold back the water pressure. Small underwater habitats and submarines exist today. Large living modules on the floor for many people are conceivable in 10–30 years; a whole city remains vision." }
    },
    {
      id: "power",
      ampel: "soon",
      de: { name: "Energie aus Strömung und Wärme", text: "Meeresströmung kann Turbinen treiben, Wärmeunterschiede können zusätzlich tragen. Strömungskraftwerke gibt es heute in Pilot- und Küstenanlagen. Eine Stadt allein aus lokaler Strömung und Wärme zu versorgen, ist in 10–30 Jahren ein Ziel, kein fertiger Alltag." },
      en: { name: "Energy from current and heat", text: "Ocean current can drive turbines; temperature differences can add supply. Current plants exist today as pilots and coastal sites. Powering a city from local current and heat alone is a goal for 10–30 years, not finished daily life." }
    },
    {
      id: "air",
      ampel: "soon",
      de: { name: "Sauerstoff und Wasser", text: "Atemluft kommt aus Vorrat, Elektrolyse oder Kreislauf. Trinkwasser muss entsalzt oder vom Land gebracht werden. Für kleine Habitate ist das heute gelöst. Für eine Stadt braucht es geschlossene, wartbare Kreisläufe." },
      en: { name: "Oxygen and water", text: "Breathing air comes from stores, electrolysis or a loop. Drinking water must be desalinated or brought from land. For small habitats this is solved today. A city needs closed, maintainable loops." }
    },
    {
      id: "gardens",
      ampel: "soon",
      de: { name: "Gärten", text: "Algen und Korallen gehören zum Ort. Nutzpflanzen wachsen unter Kunstlicht in den Modulen, weil am tiefen Grund zu wenig Sonne ankommt. Kleine Anlagen sind heute möglich. Große Unterwassergärten für eine Stadt sind in 10–30 Jahren denkbar." },
      en: { name: "Gardens", text: "Algae and coral belong to the place. Food plants grow under artificial light inside the modules, because too little sun reaches the deep floor. Small systems are possible today. Large underwater gardens for a city are conceivable in 10–30 years." }
    },
    {
      id: "surface",
      ampel: "soon",
      de: { name: "Verbindung zur Oberfläche", text: "Kapseln, Schächte und Schiffe verbinden Grund und Küste. Kleine Verbindungen gibt es heute. Eine regelmäßige, sichere Verbindung für viele Menschen ist in 10–30 Jahren denkbar." },
      en: { name: "Link to the surface", text: "Capsules, shafts and ships join floor and coast. Small links exist today. A regular, safe link for many people is conceivable in 10–30 years." }
    },
    {
      id: "city",
      ampel: "vision",
      de: { name: "Stadt", text: "Kuppeln, Röhren, Gärten und ein öffentlicher Platz bilden die Unterwasserstadt. Das ist Vision. Zuerst wird die Erde an Land umgebaut." },
      en: { name: "City", text: "Domes, tubes, gardens and a public square form the underwater city. This is vision. First the Earth is rebuilt on land." }
    }
  ]
};

export const SYSTEMS = [
  {
    id: "sol",
    real: true,
    de: { name: "Sonnensystem", note: "Mondstation, Kolonie am L5, dann Venus X Earth Living und Mars." },
    en: { name: "Solar System", note: "Moon station, colony at L5, then Venus X Earth Living and Mars." },
    bodies: [
      { id: "moon", world: "moon", color: 0xe8e2d4, r: 1.6, x: -22, z: 1, de: "Mondstation", en: "Moon station" },
      { id: "earth", world: "earth", color: 0x6ec8a0, r: 3.2, x: -18, z: 4, de: "Erde · Neue Welt", en: "Earth · Neue Welt" },
      { id: "ocean", world: "ocean", color: 0x3ec8d8, r: 1.5, x: -14, z: 8, de: "Unterwasserstadt", en: "Underwater city" },
      { id: "colony", world: "colony", color: 0xf4f0e6, r: 1.8, x: -16, z: -6, de: "Kolonie L5", en: "Colony L5" },
      { id: "venus", world: "venus", color: 0xe0c07a, r: 2.0, x: -28, z: 6, de: "Venus X Earth Living", en: "Venus X Earth Living" },
      { id: "mars", world: "mars", color: 0xc46a48, r: 2.2, x: -10, z: -2, de: "Mars", en: "Mars" }
    ]
  },
  {
    id: "lyra",
    real: false,
    de: { name: "System Lyra", note: "Fiktives Nachbarsystem. Nur Ausblick." },
    en: { name: "Lyra system", note: "Fictional neighboring system. Outlook only." },
    bodies: [
      { id: "haven", world: "haven", color: 0x8eb7ff, r: 2.4, x: 16, z: -10, de: "Haven", en: "Haven" },
      { id: "nima", world: "nima", color: 0xd8c48a, r: 1.2, x: 20, z: -6, de: "Mond Nima", en: "Moon Nima" }
    ]
  },
  {
    id: "orun",
    real: false,
    de: { name: "System Orun", note: "Fiktives fernes System. Reise dorthin ist Vision." },
    en: { name: "Orun system", note: "Fictional distant system. Travel there is vision." },
    bodies: [
      { id: "orun", world: "orun", color: 0xc9a0ff, r: 2.6, x: 8, z: 16, de: "Orun", en: "Orun" }
    ]
  }
];

export const DRIVES = [
  {
    id: "chem",
    ampel: "today",
    de: { name: "Chemisch", text: "Heutige Raketen. Hoher Schub, viel Treibstoff. Erde–Mond etwa 3 Tage. Erde–Mars auf einer sparsamen Bahn etwa 7 bis 9 Monate, nur im Startfenster." },
    en: { name: "Chemical", text: "Today's rockets. High thrust, much propellant. Earth–Moon about 3 days. Earth–Mars on a spare trajectory about 7 to 9 months, only in the launch window." }
  },
  {
    id: "nep",
    ampel: "soon",
    de: { name: "Nuklear-elektrisch", text: "Ein Reaktor speist Ionen- oder Plasmatriebwerke. Sehr sparsam, wenig Schub. Sonden fliegen so schon. Für schwere bemannte Schiffe braucht es viel mehr Leistung. Reisezeit oft Monate, nicht Tage. Kein Überlicht." },
    en: { name: "Nuclear-electric", text: "A reactor feeds ion or plasma thrusters. Very efficient, low thrust. Probes already fly this way. Heavy crewed ships need far more power. Travel time often months, not days. No faster-than-light." }
  },
  {
    id: "fusion",
    ampel: "vision",
    de: { name: "Fusion", text: "Ein Fusionsantrieb könnte hohen Schub und hohe Effizienz verbinden. Er ist nicht gebaut. Genannte Reisezeiten wären Vision, keine Messung. Physik erlaubt keinen Flug schneller als Licht." },
    en: { name: "Fusion", text: "A fusion drive could join high thrust and high efficiency. It is not built. Any quoted travel times would be vision, not measurement. Physics allows no flight faster than light." }
  },
  {
    id: "sail",
    ampel: "vision",
    de: { name: "Lichtsegel", text: "Licht drückt auf ein großes, leichtes Segel. Kleine Sonnensegel sind erprobt. Ein starkes Lasersegel für schnelle Fernreisen ist Vision. Im Sonnensystem bleibt die Reisezeit lang, weil der Schub klein ist." },
    en: { name: "Light sail", text: "Light pushes a large, light sail. Small solar sails have been tested. A strong laser sail for fast distant travel is vision. Inside the solar system travel stays long because thrust is small." }
  }
];

export const ROUTES = [
  { from: "earth", to: "moon", chem: "etwa 3 Tage", nep: "Wochen bis Monate", fusion: "Vision, kürzer denkbar", sail: "Monate, wenig Schub" },
  { from: "earth", to: "mars", chem: "etwa 7–9 Monate", nep: "Monate, oft länger als chemisch", fusion: "Vision", sail: "Jahre, Vision für kurze Zeit" },
  { from: "earth", to: "haven", chem: "nicht erreichbar in einem Leben mit Chemie allein über interstellare Distanz", nep: "Vision, Jahrtausende bei nahen Sternen", fusion: "Vision", sail: "Vision, Jahrzehnte bis Jahrhunderte je nach Ziel und Segel" },
  { from: "haven", to: "orun", chem: "Vision / außerhalb heutiger Reichweite", nep: "Vision", fusion: "Vision", sail: "Vision" }
];

export const RESOURCES = [
  {
    id: "ice",
    ampel: "soon",
    de: { name: "Wassereis", where: "Mondpole, Marsboden", text: "Eis ist nachgewiesen. Es kann Wasser, Sauerstoff und Treibstoff liefern. Der Abbau vor Ort ist in 10–30 Jahren denkbar." },
    en: { name: "Water ice", where: "Lunar poles, Martian ground", text: "Ice is confirmed. It can yield water, oxygen and propellant. Local mining is conceivable in 10–30 years." }
  },
  {
    id: "he3",
    ampel: "vision",
    de: { name: "Helium-3", where: "Mondregolith", text: "Helium-3 steckt in sehr geringer Menge im Mondstaub, vom Sonnenwind eingetragen. Es als Brennstoff zu fördern und in einem Fusionskraftwerk zu nutzen, ist Vision. Ein solches Kraftwerk gibt es nicht." },
    en: { name: "Helium-3", where: "Lunar regolith", text: "Helium-3 sits in very small amounts in lunar dust, implanted by the solar wind. Mining it as fuel and using it in a fusion plant is vision. No such plant exists." }
  },
  {
    id: "fission",
    ampel: "soon",
    de: { name: "Uran und Thorium", where: "Erde heute, Mond und Mars nur Spuren bzw. ungesichert", text: "Spaltreaktoren nutzen Uran, Thorium ist ein möglicher Brennstoff. Auf der Erde ist das heute Technik. Auf Mond und Mars sind abbauwürdige Vorkommen nicht gesichert. Reaktoren dort würden zuerst Brennstoff von der Erde brauchen." },
    en: { name: "Uranium and thorium", where: "Earth today; Moon and Mars only traces or unconfirmed", text: "Fission reactors use uranium; thorium is a possible fuel. On Earth this is technology today. Mineable deposits on the Moon and Mars are not confirmed. Reactors there would first need fuel from Earth." }
  },
  {
    id: "sun",
    ampel: "today",
    de: { name: "Sonnenenergie", where: "Erde, Mond, Mars, Orbit", text: "Photovoltaik arbeitet heute im All. Auf dem Mond dauert die Nacht etwa 14 Erdtage. Auf dem Mars ist das Licht schwächer, Staub mindert die Leistung. Speicher oder eine zweite Quelle bleiben nötig." },
    en: { name: "Solar energy", where: "Earth, Moon, Mars, orbit", text: "Photovoltaics work in space today. On the Moon the night lasts about 14 Earth days. On Mars the light is weaker and dust cuts output. Storage or a second source remains necessary." }
  }
];

export const SPACE_POWER = {
  de: {
    title: "Energie im All",
    lead: "Phase 2 braucht Energie fern der Erde. Die Ampel folgt derselben Ordnung wie bei den Reisen: heute, in 10–30 Jahren oder langfristig, und Vision. Es gibt keine erfundenen Leistungswerte.",
    windTitle: "Wind",
    wind: "Im leeren All gibt es keinen Wind, der Rotorblätter drehen könnte. Auf dem Mars weht Wind, die Atmosphäre ist aber sehr dünn und bringt nur wenig. Venus und Titan sind andere Fälle und stehen unten in der Liste.",
    gridTitle: "Verteilung",
    grid: "Gedacht ist die Verteilung über Energie-Relais-Satelliten und lokale Netze in jeder Kuppelstadt, im Alltag ohne Kabel. Die kleine drahtlose Übertragung ist gezeigt. Ein Netz, das Städte versorgt, ist Vision.",
    mapAlt: "Karte: Energiequellen im Sonnensystem, von der Sonne bis Titan",
    sources: "Quellen und die Einordnung der Abstände stehen in KONZEPT.md."
  },
  en: {
    title: "Energy in space",
    lead: "Phase 2 needs energy far from Earth. The rating follows the same order as travel: today, in 10–30 years or long-term, and vision. No invented power figures.",
    windTitle: "Wind",
    wind: "In empty space there is no wind that could turn rotor blades. Mars has wind, but the atmosphere is very thin and yields little. Venus and Titan are different cases and appear in the list below.",
    gridTitle: "Distribution",
    grid: "Distribution is conceived through energy relay satellites and local grids in each dome city, without cables in everyday life. Small wireless transfer has been shown. A network that supplies cities is vision.",
    mapAlt: "Map: energy sources in the solar system, from the Sun to Titan",
    sources: "Sources and the note on distances are in KONZEPT.md."
  },
  items: [
    {
      id: "solar",
      ampel: "today",
      de: { label: "heute", name: "Weltraum-Solar", text: "Im freien Raum, außerhalb des Planetenschattens, gibt es keine Nacht und keine Atmosphäre. Die Sonnenstrahlung liegt in Erdnähe bei etwa 1.361 W/m² und wird näher an der Sonne stärker. Die Übertragung per Mikrowelle oder Laser an Empfangsstationen wurde demonstriert: Caltech SSPD-1/MAPLE 2023 im Orbit, dazu Forschung der JAXA. Ein Kraftwerk, das eine Stadt versorgt, ist damit noch nicht gebaut." },
      en: { label: "today", name: "Space solar", text: "In free space, outside a planet's shadow, there is no night and no atmosphere. Solar irradiance near Earth is about 1,361 W/m² and is stronger closer to the Sun. Transfer by microwave or laser to receiving stations has been demonstrated: Caltech SSPD-1/MAPLE in orbit in 2023, and JAXA research. A plant that supplies a city is not yet built." }
    },
    {
      id: "fission",
      ampel: "mixed",
      de: { label: "heute / in 10–30 Jahren", name: "Kleine Kernreaktoren", text: "Für Mond, Mars und das äußere Sonnensystem, weil Solarstrom dort schwächer wird oder die lange Nacht überbrückt werden muss. NASA Kilopower/KRUSTY hat 2018 am Boden gezeigt, dass ein kleiner Spaltreaktor Strom erzeugen kann. Ein Reaktor im Flug auf Mond oder Mars ist der nächste Schritt, kein Alltag." },
      en: { label: "today / in 10–30 years", name: "Small nuclear reactors", text: "For the Moon, Mars and the outer solar system, because solar power weakens there or the long night must be bridged. NASA Kilopower/KRUSTY showed on the ground in 2018 that a small fission reactor can make electricity. A reactor flying to the Moon or Mars is the next step, not everyday use." }
    },
    {
      id: "asteroid",
      ampel: "mixed",
      de: { label: "heute / in 10–30 Jahren", name: "Asteroiden und Meteoriten als Rohstoff", text: "Asteroiden und Meteoriten sind Rohstoff, keine Energiequelle. Sie können Metalle liefern und Wassereis, aus dem sich Wasserstoff als Treibstoff gewinnen lässt. Probenrückführung gibt es heute. Abbau und Treibstoffwirtschaft im All liegen in 10–30 Jahren." },
      en: { label: "today / in 10–30 years", name: "Asteroids and meteorites as resources", text: "Asteroids and meteorites are resources, not an energy source. They can yield metals and water ice, from which hydrogen can be made as propellant. Sample return exists today. Mining and a propellant economy in space lie in 10–30 years." }
    },
    {
      id: "he3",
      ampel: "soon",
      de: { label: "langfristig", name: "Fusion mit Helium-3 vom Mond", text: "Helium-3 steckt nur in sehr geringer Menge im Mondstaub. Ein Fusionskraftwerk, das damit Städte versorgt, gibt es nicht. Das bleibt ein langfristiger Weg, kein naher Schritt." },
      en: { label: "long-term", name: "Fusion with helium-3 from the Moon", text: "Helium-3 sits in lunar dust only in very small amounts. No fusion plant that supplies cities with it exists. This remains a long-term path, not a near step." }
    },
    {
      id: "tether",
      ampel: "soon",
      de: { label: "in 10–30 Jahren", name: "Elektrodynamische Seile", text: "Ein leitendes Seil, das sich durch ein Magnetfeld bewegt, kann Spannung erzeugen. Das Prinzip wurde 1996 bei TSS-1R im Erdorbit gezeigt. Um Jupiter ist das Magnetfeld ein denkbarer Ort. Ein Seil, das dort dauerhaft Strom liefert, ist nicht gebaut." },
      en: { label: "in 10–30 years", name: "Electrodynamic tethers", text: "A conducting tether moving through a magnetic field can generate voltage. The principle was shown in Earth orbit in 1996 by TSS-1R. Around Jupiter the magnetic field is a conceivable place. A tether that supplies power there continuously is not built." }
    },
    {
      id: "worldwind",
      ampel: "soon",
      de: { label: "in 10–30 Jahren", name: "Wind auf anderen Welten", text: "Auf der Venus wehen in den Wolkenschichten Winde um 100 m/s. Schwebende Ballon-Turbinen könnten sie nutzen. Auf dem Saturnmond Titan ist die Atmosphäre dichter als auf der Erde, dort könnten schon schwache Winde Turbinen antreiben. Beides ist ein Konzept, keine laufende Anlage." },
      en: { label: "in 10–30 years", name: "Wind on other worlds", text: "On Venus, winds in the cloud layers blow at around 100 m/s. Floating balloon turbines could use them. On Saturn's moon Titan the atmosphere is denser than Earth's, so even weak winds could drive turbines. Both are concepts, not operating plants." }
    },
    {
      id: "dyson",
      ampel: "vision",
      de: { label: "Fernziel", name: "Dyson-Schwarm", text: "Ein Schwarm von Solarkollektoren um die Sonne ist theoretisch denkbar. Er ist nicht gebaut und bleibt ein Fernziel." },
      en: { label: "far goal", name: "Dyson swarm", text: "A swarm of solar collectors around the Sun is theoretically conceivable. It is not built and remains a far goal." }
    },
    {
      id: "blackhole",
      ampel: "vision",
      de: { label: "Fernziel", name: "Energie aus schwarzen Löchern", text: "Der Penrose-Prozess und der Blandford-Znajek-Mechanismus beschreiben, wie einem rotierenden schwarzen Loch Energie entzogen werden könnte. Das ist Theorie. Gaia BH1 liegt etwa 1.560 Lichtjahre entfernt. Spätere Gaia-Auswertungen nennen nähere Kandidaten, darunter Gaia BH21 in etwa 650 Lichtjahren. Ein Preprint nennt Gaia BH27 in etwa 420 Lichtjahren, noch ohne Journalprüfung. Selbst das nähere Objekt bleibt unerreichbar als Kraftwerk." },
      en: { label: "far goal", name: "Energy from black holes", text: "The Penrose process and the Blandford-Znajek mechanism describe how energy might be drawn from a rotating black hole. This is theory. Gaia BH1 lies about 1,560 light-years away. Later Gaia analyses name nearer candidates, including Gaia BH21 at about 650 light-years. A preprint names Gaia BH27 at about 420 light-years, not yet journal-reviewed. Even the nearer object remains unreachable as a power plant." }
    },
    {
      id: "cosmic",
      ampel: "vision",
      de: { label: "ungeeignet", name: "Kosmische Strahlung", text: "Ihr Energiefluss ist winzig, um Größenordnungen kleiner als Sonnenlicht. Sie eignet sich nicht zur Energiegewinnung." },
      en: { label: "unsuitable", name: "Cosmic rays", text: "Their energy flux is tiny, orders of magnitude smaller than sunlight. They are not suitable for power generation." }
    },
    {
      id: "impact",
      ampel: "vision",
      de: { label: "ungeeignet", name: "Meteoriten als Energiequelle", text: "Ihre Bewegungsenergie wird nur beim Einschlag frei und ist dann zerstörerisch. Als Energiequelle taugen sie nicht." },
      en: { label: "unsuitable", name: "Meteorites as an energy source", text: "Their kinetic energy is released only on impact, and then it is destructive. They are not a usable energy source." }
    },
    {
      id: "harrop",
      ampel: "vision",
      de: { label: "Fernziel", name: "Sonnenwind mit Dyson-Harrop-Satelliten", text: "Das Einsammeln des Sonnenwinds mit solchen Satelliten ist ein rein spekulatives Konzept. Es ist nicht gebaut." },
      en: { label: "far goal", name: "Solar wind with Dyson-Harrop satellites", text: "Collecting the solar wind with such satellites is a purely speculative concept. It is not built." }
    },
    {
      id: "spacewind",
      ampel: "vision",
      de: { label: "ungeeignet", name: "Windturbinen im leeren All", text: "Der Sonnenwind ist zu dünn, in Erdnähe nur wenige Teilchen pro cm³, typisch etwa 5. Er kann keine Rotorblätter drehen." },
      en: { label: "unsuitable", name: "Wind turbines in empty space", text: "The solar wind is too thin, near Earth only a few particles per cm³, typically about 5. It cannot turn rotor blades." }
    }
  ]
};

export const ENERGY_NET = {
  de: {
    title: "Energie-Straßen im Sonnensystem",
    also: "Solares Energienetz",
    lead: "Jeder Planet und Mond liefert die Energie, die er am besten kann. Orbitale Relais leiten sie per Laser oder Mikrowelle weiter. Zuerst im Erde-Mond-System, dann Schritt für Schritt nach außen. Das ist interplanetar. Intergalaktisch bleibt Fernvision.",
    honest: "Über interplanetare Entfernungen weitet sich jeder Strahl stark auf. Deshalb braucht es riesige Empfänger und viele Relais, und die Verluste sind hoch. Laser eignen sich auf große Distanz besser als Mikrowellen, weil die kürzere Wellenlänge den Strahl enger hält. Ergänzend kann Energie als gespeicherter Treibstoff reisen: Wasserstoff oder Methan aus Eis bzw. CO₂, per Frachter.",
    hint: "Station anklicken für Erklärung und Ampel.",
    sources: "Die Beugung des Strahls und die Quellen stehen in KONZEPT.md."
  },
  en: {
    title: "Energy roads in the solar system",
    also: "Solar energy network",
    lead: "Each planet and moon supplies the energy it can provide best. Orbital relays pass it on by laser or microwave. First in the Earth–Moon system, then step by step outward. This is interplanetary. Intergalactic remains a far vision.",
    honest: "Over interplanetary distances every beam spreads widely. That needs huge receivers and many relays, and losses are high. Lasers suit long distances better than microwaves, because the shorter wavelength keeps the beam tighter. In addition, energy can travel as stored propellant: hydrogen or methane from ice or CO₂, by freighter.",
    hint: "Click a station for the explanation and the rating.",
    sources: "Beam diffraction and the sources are in KONZEPT.md."
  },
  stations: [
    {
      id: "cislunar",
      ampel: "soon",
      x: -20, y: 5.4, z: 2.2,
      de: { label: "in 10–30 Jahren", name: "Erde–Mond", text: "Hier beginnt das Netz, mit der Mondstation als erster Relais-Station. Erde und Mond sind nah genug, dass ein Relais und ein Empfänger noch denkbar sind. Kleine drahtlose Übertragung ist gezeigt. Ein Netz, das Basen versorgt, ist der erste Bauschritt, kein heutiger Alltag." },
      en: { label: "in 10–30 years", name: "Earth–Moon", text: "The network begins here. Earth and Moon are close enough that a relay and a receiver remain conceivable. Small wireless transfer has been shown. A network that supplies bases is the first building step, not everyday life today." }
    },
    {
      id: "sunward",
      ampel: "soon",
      x: -30, y: 6.2, z: -4,
      de: { label: "in 10–30 Jahren", name: "Sonnennahe Orbits", text: "Näher an der Sonne ist die Sonnenstrahlung stärker, ohne Nacht und ohne Atmosphäre. Diese Station speist das Netz aus Solarstrom und kann unterwegs nachladen. Die Ernte ist heute Physik. Die Weiterleitung über Planetenabstände ist der schwere Teil." },
      en: { label: "in 10–30 years", name: "Near-Sun orbits", text: "Closer to the Sun, solar irradiance is stronger, with no night and no atmosphere. This station feeds the network from solar power and can recharge along the way. Harvesting is physics today. Passing power across planetary distances is the hard part." }
    },
    {
      id: "venus",
      ampel: "vision",
      x: -27, y: 4.6, z: 7,
      de: { label: "Vision", name: "Venus", text: "Die Venus liefert Wind. In den Wolkenschichten wehen um 100 m/s, denkbar für schwebende Ballon-Turbinen. Den Strom von dort zur Erde zu schicken, ist Vision: der Strahl weitet sich, Empfänger und Relais müssten riesig sein." },
      en: { label: "Vision", name: "Venus", text: "Venus supplies wind. In the cloud layers, winds blow at around 100 m/s, conceivable for floating balloon turbines. Sending that power to Earth is vision: the beam spreads, and receivers and relays would have to be huge." }
    },
    {
      id: "relay",
      ampel: "vision",
      x: -23.5, y: 7.2, z: 5.2,
      de: { label: "Vision", name: "Relais Venus–Erde", text: "Eine orbitale Station zwischen Venus und Erde/Mond. Sie empfängt den Strahl, lädt aus der lokalen Quelle nach und sendet weiter. Über diese Distanz sind Verluste hoch. Laser sind hier geeigneter als Mikrowellen. Viele solcher Relais wären nötig." },
      en: { label: "Vision", name: "Relay Venus–Earth", text: "An orbital station between Venus and Earth/Moon. It receives the beam, recharges from the local source and sends onward. Over this distance losses are high. Lasers suit this better than microwaves. Many such relays would be needed." }
    },
    {
      id: "mars",
      ampel: "vision",
      x: -12.5, y: 5.8, z: -5.5,
      de: { label: "Vision", name: "Mars", text: "Der Mars liefert zusätzlich Solarstrom an der Oberfläche, schwächer als an der Erde und gemindert durch Staub. Die Leitung von Erde/Mond zum Mars ist interplanetar und deshalb Vision. Lokal kann die Station nachladen." },
      en: { label: "Vision", name: "Mars", text: "Mars additionally supplies solar power at the surface, weaker than at Earth and reduced by dust. The link from Earth/Moon to Mars is interplanetary and therefore vision. Locally the station can recharge." }
    },
    {
      id: "outer",
      ampel: "vision",
      x: -2, y: 6.4, z: -12,
      de: { label: "Vision", name: "Äußere Monde", text: "Weit draußen wird Solarstrom schwach. Äußere Monde liefern eher Reaktorstrom oder Strom aus Magnetfeld-Seilen, etwa um Jupiter. Die Weiterleitung bis dorthin braucht noch mehr Relais und bleibt Vision." },
      en: { label: "Vision", name: "Outer moons", text: "Far out, solar power grows weak. Outer moons supply reactor power or power from magnetic-field tethers, for instance around Jupiter. Carrying power that far needs still more relays and remains vision." }
    },
    {
      id: "freight",
      ampel: "soon",
      x: -16, y: 8.2, z: 0,
      de: { label: "in 10–30 Jahren", name: "Frachter mit Treibstoff", text: "Nicht jede Energie muss als Strahl reisen. Wasserstoff oder Methan aus Eis bzw. CO₂ speichert Energie und kann per Frachter transportiert werden. Das ergänzt das Netz, besonders wo der Strahl zu stark aufweitet." },
      en: { label: "in 10–30 years", name: "Propellant freighters", text: "Not all energy has to travel as a beam. Hydrogen or methane from ice or CO₂ stores energy and can be carried by freighter. This complements the network, especially where the beam spreads too widely." }
    }
  ],
  links: [
    ["sunward", "venus"],
    ["venus", "relay"],
    ["relay", "cislunar"],
    ["cislunar", "mars"],
    ["mars", "outer"],
    ["freight", "cislunar"]
  ]
};

export const PHASE2_PLAN = {
  de: {
    title: "Mond als Sprungbrett",
    lead: "Die Kette beginnt auf dem Mond. Wiederverwendbare Raketen wie Starship senken die Transportkosten von der Erde in den Orbit drastisch. SpaceX ist dafür ein natürlicher Transportpartner. New Galaxy bleibt Vision und Partner, keine Raumfahrtagentur."
  },
  en: {
    title: "The Moon as a stepping stone",
    lead: "The chain begins on the Moon. Reusable rockets such as Starship sharply lower the cost of transport from Earth to orbit. SpaceX is a natural transport partner for that. New Galaxy remains vision and partner, not a space agency."
  },
  steps: [
    {
      ampel: "soon",
      de: { label: "in 10–30 Jahren", name: "Energie", text: "Reaktor und Solar. Kleine Reaktoren zuerst, modular ausgebaut, dazu Solarfelder auf den Kraterrändern." },
      en: { label: "in 10–30 years", name: "Energy", text: "Reactor and solar. Small reactors first, expanded in modules, plus solar arrays on the crater rims." }
    },
    {
      ampel: "soon",
      de: { label: "in 10–30 Jahren", name: "Rohstoffe vor Ort", text: "Aus Mondboden, Asteroiden und Meteoriten: Metalle, Sauerstoff und Wasser. Das heißt In-Situ Resource Utilization. Proben gibt es heute, der Abbau folgt." },
      en: { label: "in 10–30 years", name: "Local resources", text: "From lunar soil, asteroids and meteorites: metals, oxygen and water. This is in-situ resource utilization. Samples exist today; mining follows." }
    },
    {
      ampel: "soon",
      de: { label: "teilweise gelb, voll rot", name: "Roboter bauen Roboter", text: "Fertigung vor Ort per 3D-Druck aus Mondstaub. Teilweise Selbstreplikation ist in 10–30 Jahren denkbar. Volle Selbstreplikation ist Forschung und Vision." },
      en: { label: "partial yellow, full red", name: "Robots build robots", text: "Local manufacturing by 3D printing from lunar dust. Partial self-replication is conceivable in 10–30 years. Full self-replication is research and vision." }
    },
    {
      ampel: "soon",
      de: { label: "in 10–30 Jahren", name: "Versorgung im Mondorbit", text: "Raumstationen im Mondorbit mit Gewächshäusern und Food-Farmen. Gelb: denkbar, nicht gebaut." },
      en: { label: "in 10–30 years", name: "Supply in lunar orbit", text: "Space stations in lunar orbit with greenhouses and food farms. Yellow: conceivable, not built." }
    },
    {
      ampel: "vision",
      de: { label: "Vision", name: "Werft und Raumhafen", text: "Den Mond ausbauen und eine Werft bzw. einen Raumhafen errichten. Starts vom Mond brauchen weniger Energie als von der Erde: Die Schwerkraft beträgt etwa ein Sechstel, eine nennenswerte Atmosphäre fehlt. Der Mond muss zuerst von der Erde erreicht werden." },
      en: { label: "Vision", name: "Shipyard and spaceport", text: "Develop the Moon and build a shipyard or spaceport. Launches from the Moon need less energy than from Earth: gravity is about one sixth, and there is no appreciable atmosphere. The Moon still has to be reached from Earth first." }
    },
    {
      ampel: "vision",
      de: { label: "Vision", name: "Weiter zum Mars", text: "Vom Mond zum Mars, von dort zu den nächsten Welten. Entlang der Route entstehen die Energiestrahl-Relais. Jede Station bleibt Wohnort, Energiespeicher und Schutzknoten." },
      en: { label: "Vision", name: "Onward to Mars", text: "From the Moon to Mars, then to the next worlds. Energy-beam relays are built along the route. Each station remains a home, an energy store and a protection node." }
    }
  ]
};

export const WATER_NET = {
  de: {
    title: "Wasserstraßen im Sonnensystem",
    lead: "Auf den Raumstationen soll Wasser fließen. Es kommt von den Wasserquellen, als Eis in Tank-Frachtern, nicht in Rohrleitungen.",
    loop: "Auf den Stationen läuft Wasser in geschlossenen Kreisläufen mit Recycling. Auf der ISS werden rund 98 % wiederverwertet. Wasser ist zugleich Trinkwasser, Sauerstoff, Strahlenschutz und Treibstoff.",
    hint: "Türkise Knoten auf der Sternenkarte anklicken."
  },
  en: {
    title: "Water roads in the solar system",
    lead: "Water is meant to flow on the space stations. It comes from the water sources, as ice in tank freighters, not in pipelines.",
    loop: "On the stations, water runs in closed loops with recycling. On the ISS, about 98% is recovered. Water is at once drinking water, oxygen, radiation shielding and propellant.",
    hint: "Click the turquoise nodes on the star map."
  },
  nodes: [
    {
      id: "moonice",
      ampel: "today",
      stage: 1,
      x: -24.5, y: 3.4, z: 3.2,
      de: { label: "heute erreichbar", name: "Mond-Pole", text: "Eis in dauerhaft dunklen Kratern. Erster Knoten der Wasserstraße. Der Nachweis ist da, Menge und Tiefe sind noch nicht überall gemessen." },
      en: { label: "reachable today", name: "Lunar poles", text: "Ice in permanently dark craters. First node of the water road. Ice is confirmed; amount and depth are not yet measured everywhere." }
    },
    {
      id: "l5",
      ampel: "soon",
      stage: 2,
      x: -16, y: 3.8, z: -4.2,
      de: { label: "in 10–30 Jahren", name: "Depot L5", text: "Wasserdepot, Tankstelle und Energie-Relais an der Kolonie L5. Die Wasserstraße wächst vom Mond hierher." },
      en: { label: "in 10–30 years", name: "Depot L5", text: "Water depot, filling stop and energy relay at the colony L5. The water road grows from the Moon to here." }
    },
    {
      id: "venus",
      ampel: "vision",
      stage: 4,
      x: -28, y: 4.4, z: 8,
      de: { label: "Fernziel", name: "Venus X Earth Living", text: "Die Wolkenstadt ist Stufe 1. Wasser kommt über die Wasserstraße. Jede Station ist Depot, Tankstelle und Energie-Relais." },
      en: { label: "far goal", name: "Venus X Earth Living", text: "The cloud city is stage 1. Water arrives by the water road. Each station is depot, filling stop and energy relay." }
    },
    {
      id: "mercury",
      ampel: "vision",
      stage: 4,
      x: -34, y: 3.8, z: -8,
      de: { label: "schwer erreichbar", name: "Merkur-Pole", text: "Eis in Schattenkratern, von MESSENGER bestätigt. So nah an der Sonne ist der Ort schwer erreichbar. Rot." },
      en: { label: "hard to reach", name: "Mercury poles", text: "Ice in shadowed craters, confirmed by MESSENGER. So close to the Sun, the place is hard to reach. Red." }
    },
    {
      id: "marsice",
      ampel: "soon",
      stage: 3,
      x: -8.5, y: 3.6, z: -1,
      de: { label: "in 10–30 Jahren", name: "Mars", text: "Polkappen und Eis unter der Oberfläche. Gelb: erreichbar nach dem Mond, noch keine Wasserstraße." },
      en: { label: "in 10–30 years", name: "Mars", text: "Polar caps and ice under the surface. Yellow: reachable after the Moon, not yet a water road." }
    },
    {
      id: "ceres",
      ampel: "soon",
      stage: 3,
      x: -4, y: 4.2, z: 10,
      de: { label: "in 10–30 Jahren", name: "Ceres", text: "Eisreicher Zwergplanet im Asteroidengürtel. Gilt als Tankstelle. Gelb." },
      en: { label: "in 10–30 years", name: "Ceres", text: "Ice-rich dwarf planet in the asteroid belt. Treated as a filling stop. Yellow." }
    },
    {
      id: "ctype",
      ampel: "soon",
      stage: 4,
      x: -7, y: 3.2, z: 14,
      de: { label: "in 10–30 Jahren", name: "C-Asteroiden und Kometen", text: "Kohlenstoffreiche Asteroiden und Kometen tragen Wasser. Gelb: Proben und Vorbeiflüge heute, Abbau später." },
      en: { label: "in 10–30 years", name: "C-type asteroids and comets", text: "Carbon-rich asteroids and comets carry water. Yellow: samples and flybys today, mining later." }
    },
    {
      id: "giants",
      ampel: "vision",
      stage: 4,
      x: 2, y: 4.6, z: -16,
      de: { label: "Fernziel", name: "Jupiter- und Saturnmonde", text: "Europa, Ganymed und Kallisto, dazu Enceladus und Titan: Wasser unter dem Eis. Bei Titan wird der innere Aufbau noch neu bewertet. Rot, Fernziel." },
      en: { label: "far goal", name: "Moons of Jupiter and Saturn", text: "Europa, Ganymede and Callisto, plus Enceladus and Titan: water under the ice. For Titan the interior is still being reassessed. Red, far goal." }
    }
  ],
  links: [
    { from: "moonice", to: "l5", stage: 2 },
    { from: "l5", to: "marsice", stage: 3 },
    { from: "marsice", to: "ceres", stage: 3 },
    { from: "ceres", to: "venus", stage: 4 },
    { from: "l5", to: "venus", stage: 4 },
    { from: "ceres", to: "ctype", stage: 4 },
    { from: "ceres", to: "giants", stage: 4 },
    { from: "mercury", to: "moonice", stage: 4 }
  ],
  stages: [
    { n: 1, de: "Stufe 1 · Mond", en: "Stage 1 · Moon" },
    { n: 2, de: "Stufe 2 · Mondorbit und L5", en: "Stage 2 · Lunar orbit and L5" },
    { n: 3, de: "Stufe 3 · Mars und Ceres", en: "Stage 3 · Mars and Ceres" },
    { n: 4, de: "Stufe 4 · Venus X Earth Living", en: "Stage 4 · Venus X Earth Living" }
  ]
};

export const SHIELD = {
  de: {
    title: "Schutzschild Erde",
    lead: "Planetare Verteidigung heißt zuerst sehen, dann ablenken. New Galaxy setzt auf Ablenken statt Sprengen."
  },
  en: {
    title: "Earth shield",
    lead: "Planetary defence means seeing first, then deflecting. New Galaxy chooses deflection over blasting."
  },
  items: [
    {
      ampel: "today",
      de: { label: "heute", name: "Früherkennung", text: "Teleskop-Netze suchen Asteroiden und Meteoriten. ESA Flyeye hatte 2025 sein erstes Licht und soll Teil eines Netzes werden. NASA NEO Surveyor ist ein Infrarot-Teleskop, Start nicht vor September 2027." },
      en: { label: "today", name: "Early warning", text: "Telescope networks search for asteroids and meteorites. ESA Flyeye had first light in 2025 and is meant to become part of a network. NASA NEO Surveyor is an infrared telescope, launch no earlier than September 2027." }
    },
    {
      ampel: "today",
      de: { label: "heute", name: "Kinetischer Impaktor", text: "Ablenken statt zerstören. NASA DART hat das 2022 am Asteroiden Dimorphos gezeigt und seine Umlaufzeit verkürzt. ESA Hera ist 2026 angekommen und untersucht den Einschlag." },
      en: { label: "today", name: "Kinetic impactor", text: "Deflect rather than destroy. NASA DART showed this in 2022 at the asteroid Dimorphos and shortened its orbit. ESA Hera arrived in 2026 and is studying the impact." }
    },
    {
      ampel: "soon",
      de: { label: "in 10–30 Jahren", name: "Laser-Ablation", text: "Ein Laser verdampft Material. Der Rückstoß lenkt den Brocken langsam ab. Das ist untersucht, aber keine erprobte Schutzmission." },
      en: { label: "in 10–30 years", name: "Laser ablation", text: "A laser vaporises material. The recoil slowly deflects the rock. This has been studied, but it is not a proven defence mission." }
    },
    {
      ampel: "soon",
      de: { label: "in 10–30 Jahren", name: "Gravitationstraktor", text: "Ein schweres Raumschiff zieht den Asteroiden über lange Zeit mit seiner Schwerkraft zur Seite. Das Prinzip ist bekannt, eine solche Ablenkung ist nicht geflogen." },
      en: { label: "in 10–30 years", name: "Gravity tractor", text: "A heavy spacecraft slowly pulls the asteroid aside with its gravity. The principle is known; such a deflection has not been flown." }
    },
    {
      ampel: "vision",
      de: { label: "nur als Studie", name: "Nukleare Ablenkung", text: "Nur als Studie. Der Weltraumvertrag von 1967 verbietet, Atomwaffen im All zu stationieren. Zerstören kann gefährliche Trümmer erzeugen. Deshalb ablenken statt sprengen." },
      en: { label: "study only", name: "Nuclear deflection", text: "Study only. The Outer Space Treaty of 1967 forbids stationing nuclear weapons in space. Destroying a body can create dangerous debris. Therefore deflect rather than blast." }
    }
  ]
};

export const COLONY_DISTRICTS = [
  {
    id: "entry",
    key: "1",
      de: { name: "Einfahrt", kicker: "Kolonie L5", title: "Hinein in den Zylinder", body: "Die Kolonie am L5 ist ein rotierender Zylinder und bleibt Zwischenstation. Die Drehung erzeugt etwa 1 g. Schwerkraft entsteht durch Masse, nicht durch den Ort. Die Bezeichnung Zweite Erde gehört jetzt zu Venus X Earth Living." },
      en: { name: "Entry", kicker: "Colony L5", title: "Into the cylinder", body: "The colony at L5 is a rotating cylinder and remains an intermediate station. The spin produces about 1 g. Gravity comes from mass, not from place. The name Second Earth now belongs to Venus X Earth Living." }
  },
  {
    id: "fields",
    key: "2",
    de: { name: "Felder", kicker: "Landschaft", title: "Felder an der Innenwand", body: "Innen liegen Landschaft und Felder. Sie folgen der Krümmung des Zylinders. Wer dort steht, spürt die Drehung als Gewicht." },
    en: { name: "Fields", kicker: "Landscape", title: "Fields on the inner wall", body: "Inside lie landscape and fields. They follow the curve of the cylinder. Someone standing there feels the spin as weight." }
  },
  {
    id: "water",
    key: "3",
    de: { name: "Wasser", kicker: "Kreislauf", title: "Wasser im Zylinder", body: "Wasser läuft in einem geschlossenen Kreislauf, gespeist von den Wasserstraßen. Es ist Trinkwasser, Sauerstoff, Schutz und Treibstoff." },
    en: { name: "Water", kicker: "Loop", title: "Water in the cylinder", body: "Water runs in a closed loop, fed by the water roads. It is drinking water, oxygen, shielding and propellant." }
  },
  {
    id: "city",
    key: "4",
      de: { name: "Stadt", kicker: "Kolonie", title: "Stadt an der Krümmung", body: "Die Stadt folgt dem Stil Weiß, Gold, Glas und Grün. Die Kolonie steht am Lagrange-Punkt L5 von Erde und Mond und bleibt Zwischenstation auf dem Weg zur Venus. Ampel gelb bis rot: technisch verstanden, aber riesiger Bauaufwand." },
    en: { name: "City", kicker: "New Galaxy", title: "City on the curve", body: "The city follows the style of white, gold, glass and green. First the colony stands at the Earth–Moon Lagrange point L5. Later more follow on the way to Mars. Rating yellow to red: technically understood, but a huge construction effort, feasible only with resources from the Moon or asteroids." }
  }
];

export const VENUS_DISTRICTS = [
  {
    id: "cloud",
    key: "1",
    de: { name: "Wolkenstadt", kicker: "Venus X Earth Living", title: "Stadt in 50 km Höhe", body: "Stufe 1 von Venus X Earth Living. In etwa 50 km Höhe sind Druck und Schwerkraft fast wie auf der Erde, rund 0,9 g. Die Temperatur liegt dort bei etwa 75 °C, wärmer als auf der Erde. Die NASA-Studie HAVOC beschreibt schwebende Stationen in dieser Höhe. Ampel rot, Fernziel." },
    en: { name: "Cloud city", kicker: "Venus X Earth Living", title: "City at 50 km", body: "Stage 1 of Venus X Earth Living. At about 50 km, pressure and gravity are close to Earth, about 0.9 g. Temperature there is about 75 °C, warmer than on Earth. NASA's HAVOC study describes floating stations at this height. Rating red, far goal." }
  },
  {
    id: "wind",
    key: "2",
    de: { name: "Ballon-Wind", kicker: "Energie", title: "Windturbinen an Ballonen", body: "In den Wolkenschichten wehen starke Winde. Ballon-Turbinen können sie nutzen. Das ist ein Konzept, keine laufende Anlage." },
    en: { name: "Balloon wind", kicker: "Energy", title: "Wind turbines on balloons", body: "Strong winds blow in the cloud layers. Balloon turbines could use them. This is a concept, not an operating plant." }
  },
  {
    id: "acid",
    key: "3",
    de: { name: "Säure und Hitze", kicker: "Ehrlich", title: "Wolken aus Schwefelsäure", body: "Die Wolken enthalten Schwefelsäure. Die Oberfläche ist extrem heiß, rund 460 °C, und der Druck dort ist gewaltig. Deshalb schwebt die Stadt, statt zu landen." },
    en: { name: "Acid and heat", kicker: "Honest", title: "Clouds of sulfuric acid", body: "The clouds contain sulfuric acid. The surface is extremely hot, about 460 °C, and the pressure there is enormous. That is why the city floats instead of landing." }
  },
  {
    id: "form",
    key: "4",
    de: { name: "Terraforming", kicker: "Stufe 2", title: "Fernziel über Jahrhunderte", body: "Stufe 2 ist Terraforming. Sonnenschirme am Lagrange-Punkt L1 sollen den Planeten kühlen, CO₂ wird gebunden, Wasser kommt über die Wasserstraße. Das bleibt rot und ein Zeitrahmen von Jahrhunderten." },
    en: { name: "Terraforming", kicker: "Stage 2", title: "Far goal over centuries", body: "Stage 2 is terraforming. Sunshades at the Lagrange point L1 are meant to cool the planet, CO₂ is bound, and water arrives by the water road. This stays red, on a timescale of centuries." }
  }
];

export const BUILD_MOON = {
  de: {
    title: "Wie wir die Mondstation aufbauen",
    lead: "Südpol, Kraterrand im Licht, dunkler Krater mit Eis. New Galaxy ist Vision und Partner, keine Raumfahrtagentur."
  },
  en: {
    title: "How we build the Moon station",
    lead: "South pole, crater rim in the light, dark crater with ice. New Galaxy is vision and partner, not a space agency."
  },
  steps: [
    {
      id: "robot",
      ampel: "today",
      de: { name: "Robotik-Vorposten", text: "Roboter landen, kartieren den Kraterrand und den dunklen Krater und bereiten den Platz. Robotische Mondlandungen gibt es. Ein dauerhafter Vorposten am Südpol ist der nächste Schritt, noch kein Alltag." },
      en: { name: "Robotic outpost", text: "Robots land, map the crater rim and the dark crater, and prepare the site. Robotic lunar landings exist. A lasting outpost at the south pole is the next step, not yet everyday life." }
    },
    {
      id: "power",
      ampel: "soon",
      de: { name: "Energie und Eisabbau", text: "Solar auf dem Kraterrand, dazu ein kleiner Reaktor. NASA Fission Surface Power zielte auf die Klasse um 40 kW; modular geht es weiter. Die Abwärme schmilzt das Eis. Grobe Schätzung: Auftauen von etwa −230 °C kostet etwa 0,2 kWh pro kg Wasser. Die Elektrolyse zu Wasserstoff und Sauerstoff braucht grob 5 kWh pro kg Wasser. Elektrokalorik bleibt Zukunftsoption für das Habitat, nicht fürs Schmelzen." },
      en: { name: "Energy and ice mining", text: "Solar on the crater rim, plus a small reactor. NASA Fission Surface Power aimed at the 40 kW class; growth is modular. Waste heat melts the ice. Rough estimate: thawing from about −230 °C costs about 0.2 kWh per kg of water. Electrolysis to hydrogen and oxygen needs roughly 5 kWh per kg of water. Electrocaloric systems remain a future option for the habitat, not for melting." }
    },
    {
      id: "crew",
      ampel: "soon",
      de: { name: "Erste Crew-Habitate", text: "Kuppeln mit Regolith-Abschirmung, gedruckt aus Mondstaub, dazu ein Gewächshaus. Erste Crews können so geschützt leben. Das ist in 10–30 Jahren denkbar, keine Station von heute." },
      en: { name: "First crew habitats", text: "Domes with regolith shielding, printed from lunar dust, plus a greenhouse. First crews can live protected this way. This is conceivable in 10–30 years, not a station of today." }
    },
    {
      id: "relay",
      ampel: "vision",
      de: { name: "Dauerhafte Station und Relais", text: "Die Station bleibt besetzt, tankt Schiffe mit Wasserstoff und wird die erste Relais-Station im Energienetz Erde–Mond. Eine dauerhafte New-Galaxy-Station ist Vision. Artemis, ESA und die ILRS von China und Russland planen eigene Stationen in den 2030er-Jahren." },
      en: { name: "Permanent station and relay", text: "The station stays crewed, fuels ships with hydrogen and becomes the first relay in the Earth–Moon energy network. A permanent New Galaxy station is vision. Artemis, ESA and the ILRS of China and Russia plan their own stations in the 2030s." }
    }
  ]
};

export const MOON_DISTRICTS = [
  {
    id: "rim",
    key: "1",
    de: { name: "Kraterrand", kicker: "Mondstation", title: "Licht auf dem Südpol", body: "Die Station steht am Rand dauerhaft dunkler Krater. Auf dem Kraterrand bleibt das Licht nahezu durchgehend, weil die Sonne dort kaum untergeht. Das ist die Artemis-Zielregion. New Galaxy zeigt die Station als Vision, nicht als eigene Raumfahrtbehörde." },
    en: { name: "Crater rim", kicker: "Moon station", title: "Light at the south pole", body: "The station stands at the rim of permanently dark craters. On the rim the light lasts almost continuously, because the Sun barely sets there. This is the Artemis target region. New Galaxy shows the station as vision, not as its own space agency." }
  },
  {
    id: "ice",
    key: "2",
    de: { name: "Eiskrater", kicker: "Wasser", title: "Eis im dunklen Krater", body: "Im dauerhaft dunklen Krater liegt Wassereis. Es wird zu Trinkwasser, Sauerstoff und Wasserstoff als Treibstoff. Menge und Tiefe sind noch nicht überall gemessen. So wird die Station zur ersten Tankstelle auf dem Weg zum Mars." },
    en: { name: "Ice crater", kicker: "Water", title: "Ice in the dark crater", body: "The permanently dark crater holds water ice. It becomes drinking water, oxygen and hydrogen as propellant. Amount and depth are not yet measured everywhere. In this way the station becomes the first filling stop on the way to Mars." }
  },
  {
    id: "power",
    key: "3",
    de: { name: "Energie", kicker: "Sonne und Reaktor", title: "Licht, Reaktor, Eis", body: "Energie kommt vom Reaktor und von Solarfeldern auf dem Kraterrand. Der Fluss in der Szene zeigt: Reaktor zu Strom und Abwärme, Abwärme schmilzt Eis, Wasser geht in die Elektrolyse, daraus werden Treibstoff und Sauerstoff. Auftauen ist die kleine Schätzung, etwa 0,2 kWh pro kg. Die Elektrolyse ist der große Posten, grob 5 kWh pro kg Wasser. Beides sind Schätzungen. Elektrokalorik, im Projekt mit Flaircon verbunden, ist Zukunftsoption für Wärmepumpen im Habitat, nicht zum Eisschmelzen." },
    en: { name: "Energy", kicker: "Sun and reactor", title: "Light, reactor, ice", body: "Energy comes from the reactor and from solar arrays on the crater rim. The flow in the scene shows: reactor to electricity and waste heat, waste heat melts ice, water goes to electrolysis, which yields propellant and oxygen. Thawing is the small estimate, about 0.2 kWh per kg. Electrolysis is the large item, roughly 5 kWh per kg of water. Both are estimates. Electrocaloric systems, linked in the project with Flaircon, are a future option for habitat heat pumps, not for melting ice." }
  },
  {
    id: "habitat",
    key: "4",
    de: { name: "Habitat", kicker: "Bauweise", title: "Kuppel, Staub, Garten", body: "Die Habitate tragen eine Abschirmung aus Regolith und sind aus Mondstaub gedruckt. Daneben steht ein Gewächshaus mit Pflanzen. Weiß, Gold, Glas und Grün bleiben der Stil, auch auf grauem Mondboden." },
    en: { name: "Habitat", kicker: "Construction", title: "Dome, dust, garden", body: "The habitats carry regolith shielding and are printed from lunar dust. Beside them stands a greenhouse with plants. White, gold, glass and green remain the style, even on grey lunar ground." }
  },
  {
    id: "pad",
    key: "5",
    de: { name: "Landeplatz", kicker: "Ankunft", title: "Plattform am Kraterrand", body: "Schiffe landen auf der hellen Plattform. Von hier beginnt der Weg weiter zum Mars, sobald Wasser und Treibstoff vor Ort entstehen. Die Landung selbst ist Technik von heute. Die Tankstelle ist der nächste Schritt." },
    en: { name: "Landing pad", kicker: "Arrival", title: "Pad on the crater rim", body: "Ships land on the bright pad. From here the road continues toward Mars, once water and propellant are made on site. Landing itself is technology of today. The filling stop is the next step." }
  },
  {
    id: "relay",
    key: "6",
    de: { name: "Relais", kicker: "Energienetz", title: "Erste Station Erde–Mond", body: "Die Mondstation soll später Energie im Netz Erde–Mond weitergeben. Über diese kurze Distanz ist das der erste Schritt. Interplanetare Straßen bleiben danach Vision." },
    en: { name: "Relay", kicker: "Energy network", title: "First Earth–Moon station", body: "The Moon station is later meant to pass energy onward in the Earth–Moon network. Over this short distance that is the first step. Interplanetary roads remain vision after that." }
  }
];

export const GALACTIC_NAME = "Galactic Living";

export const GALACTIC = {
  de: {
    title: "Galactic Living",
    motto: "Wir leben in einem ganzen Sonnensystem – es ist Platz für alle.",
    lead: "Die freien Gemeinschaften im Sonnensystem heißen Galactic Living. Venus X Earth Living bleibt der Name der zweiten Erde und ist eine dieser Gemeinschaften. Menschen leben dort, gründen Familien und ziehen von Station zu Station.",
    choice: "Wem es auf dem Mars oder auf dem Mond nicht mehr gefällt, der zieht zu einer Gemeinschaft, die zu ihm passt. Jede Gemeinschaft betreibt eigene Energiespeicher und trägt zum Energie- und Wassernetz bei. Es gelten dieselben Grundwerte: gleiche Rechte, Grundeinkommen, freie Arbeit.",
    standard: "Wo es etwas Schwerkraft gibt, gehört zu jeder Station ein galaktischer Pool mit Wasserfall unter der Glaskuppel. Wasser kommt von der Wasserstraße, läuft im geschlossenen Kreislauf und fällt bei niedriger Schwerkraft langsam und in großen Bögen. Dazu Energie vor Ort und eine Gemeinschaft.",
    example: "Beispielname, keine beschlossene Siedlung",
    enter: "Galaktischen Pool betreten"
  },
  en: {
    title: "Galactic Living",
    motto: "We live in a whole solar system — there is room for everyone.",
    lead: "The free communities in the solar system are called Galactic Living. Venus X Earth Living remains the name of the second Earth and is one of these communities. People live there, raise families and move from station to station.",
    choice: "Whoever no longer feels at home on Mars or the Moon moves to a community that fits. Each community runs its own energy storage and contributes to the energy and water network. The same core values apply: equal rights, basic income, free work.",
    standard: "Where there is some gravity, each station includes a galactic pool with a waterfall under the glass dome. Water comes from the water road, runs in a closed loop and, in low gravity, falls slowly in wide arcs. Local energy and a community belong with it.",
    example: "Example name, not a decided settlement",
    enter: "Enter the galactic pool"
  },
  nodes: [
    {
      id: "moonhome", world: "pool", follow: "moon", ampel: "today",
      de: { name: "Erdmond", example: "Beispielname: Kraterrand", vibe: "Ruhig, nah an der Erde, langer Blick auf die blaue Welt.", energy: "Solar auf dem Kraterrand, kleiner Reaktor für die Mondnacht.", water: "Wassereis in den dunklen Polkratern.", label: "grün", text: "Erster Wohnort von Galactic Living. Schwerkraft etwa ein Sechstel der Erde, deshalb fällt das Poolwasser langsam. Grün als nächster Schritt, nicht als fertige Stadt." },
      en: { name: "Earth's Moon", example: "Example name: Crater Rim", vibe: "Quiet, close to Earth, a long view of the blue world.", energy: "Solar on the crater rim, a small reactor for the lunar night.", water: "Water ice in the dark polar craters.", label: "green", text: "First home of Galactic Living. Gravity is about one sixth of Earth's, so the pool water falls slowly. Green as the next step, not as a finished city." }
    },
    {
      id: "phobos", follow: "mars", ampel: "soon",
      de: { name: "Phobos", example: "Beispielname: Stickney", vibe: "Kleine Station, Mars füllt den Himmel.", energy: "Solar, dazu später ein kleiner Speicher.", water: "Wasser kommt zuerst vom Mars oder als Eis-Fracht. Eigenes Eis ist nicht gesichert.", label: "gelb", text: "NASA-Studien sehen Phobos als Sprungbrett vor einer Marslandung. Die Schwerkraft ist sehr gering, etwa ein Zweihundertstel der Erde. Ein Pool ist dort kaum sinnvoll. Gelb." },
      en: { name: "Phobos", example: "Example name: Stickney", vibe: "A small station, Mars fills the sky.", energy: "Solar, later a small store.", water: "Water first comes from Mars or as ice freight. Local ice is not confirmed.", label: "yellow", text: "NASA studies treat Phobos as a stepping stone before a Mars landing. Gravity is very low, about one two-hundredth of Earth's. A pool there hardly makes sense. Yellow." }
    },
    {
      id: "marsheim", world: "mars", follow: "mars", ampel: "soon",
      de: { name: "Mars", example: "Beispielname: Kuppelgarten", vibe: "Weite, rote Landschaft, Arbeit in der Kuppel.", energy: "Solar und ein kleiner Reaktor, weil Staub die Sonne nimmt.", water: "Eis im Boden und an den Polen.", label: "gelb", text: "Eine Gemeinschaft unter Druckkuppeln. Wer bleiben will, bleibt. Wer weiterzieht, nimmt die Route zur nächsten Station. Gelb, nach dem Mond." },
      en: { name: "Mars", example: "Example name: Dome Garden", vibe: "Wide red land, work inside the dome.", energy: "Solar and a small reactor, because dust takes the Sun.", water: "Ice in the ground and at the poles.", label: "yellow", text: "A community under pressure domes. Whoever wants to stay, stays. Whoever moves on takes the route to the next station. Yellow, after the Moon." }
    },
    {
      id: "venushome", world: "venus", follow: "venus", ampel: "vision",
      de: { name: "Venus X Earth Living", example: "Zweite Erde", vibe: "Familien, Wolkenlicht, fast irdische Schwerkraft.", energy: "Ballon-Windturbinen in den Wolken.", water: "Wasser über die Wasserstraße. Die Venus selbst ist trocken.", label: "rot", text: "Die zweite Erde und eine Galactic-Living-Gemeinschaft. Stufe 1 ist die Wolkenstadt. Familien und Umzüge sind Vision. Rot, Fernziel." },
      en: { name: "Venus X Earth Living", example: "Second Earth", vibe: "Families, cloud light, gravity close to Earth's.", energy: "Balloon wind turbines in the clouds.", water: "Water by the water road. Venus itself is dry.", label: "red", text: "The second Earth and a Galactic Living community. Stage 1 is the cloud city. Families and moves are vision. Red, far goal." }
    },
    {
      id: "callisto", follow: "jupiter", ampel: "soon",
      de: { name: "Kallisto", example: "Beispielname: Eishafen", vibe: "Eis, Krater, Jupiter weit genug entfernt.", energy: "Kleiner Reaktor, weil die Sonne schwach ist.", water: "Eis in der Kruste.", label: "gelb", text: "Liegt außerhalb der stärksten Strahlung Jupiters und hat Eis. Die NASA-Studie HOPE wählte Kallisto als Ziel für bemannte Erkundung jenseits des Mars, Start 2045 oder später. Gelb." },
      en: { name: "Callisto", example: "Example name: Ice Harbor", vibe: "Ice, craters, Jupiter far enough away.", energy: "A small reactor, because sunlight is weak.", water: "Ice in the crust.", label: "yellow", text: "It lies outside Jupiter's strongest radiation and has ice. The NASA HOPE study chose Callisto as the destination for crewed exploration beyond Mars, launch 2045 or later. Yellow." }
    },
    {
      id: "ganymede", follow: "jupiter", ampel: "mixed",
      de: { name: "Ganymed", example: "Beispielname: Polarlicht", vibe: "Großer Mond, eigenes Magnetfeld, Polarlicht.", energy: "Kleiner Reaktor.", water: "Eis und ein vermuteter Ozean unter der Kruste.", label: "gelb bis rot", text: "Einziger Mond mit eigenem Magnetfeld. Die Strahlung ist niedriger als auf Europa, aber höher als auf Kallisto. Gelb bis rot." },
      en: { name: "Ganymede", example: "Example name: Aurora", vibe: "A large moon, its own magnetic field, aurora.", energy: "A small reactor.", water: "Ice and a suspected ocean under the crust.", label: "yellow to red", text: "The only moon known to have its own magnetic field. Radiation is lower than on Europa, but higher than on Callisto. Yellow to red." }
    },
    {
      id: "europa", follow: "jupiter", ampel: "vision",
      de: { name: "Europa", example: "Beispielname: unter dem Eis", vibe: "Stille über einem verborgenen Ozean.", energy: "Reaktor, stark abgeschirmt.", water: "Ozean unter dem Eis.", label: "rot", text: "Starke Strahlung im Jupiterfeld. Eine Gemeinschaft an der Oberfläche ist rot. Forschung ja, Wohnort erst mit schwerem Schutz." },
      en: { name: "Europa", example: "Example name: Under the Ice", vibe: "Stillness above a hidden ocean.", energy: "A reactor, heavily shielded.", water: "An ocean under the ice.", label: "red", text: "Strong radiation in Jupiter's field. A surface community is red. Research yes; a home only with heavy shielding." }
    },
    {
      id: "titan", follow: "saturn", ampel: "mixed",
      de: { name: "Titan", example: "Beispielname: Dünenrand", vibe: "Goldener Dunst, dichte Luft, fremde Seen.", energy: "Wind in der dichten Atmosphäre, dazu ein Reaktor.", water: "Wassereis als Gestein. Die Seen sind Methan und Ethan, kein Trinkwasser.", label: "gelb bis rot", text: "Die dichte Atmosphäre schützt. Die Oberfläche ist sehr kalt, etwa −179 °C. Gelb bis rot." },
      en: { name: "Titan", example: "Example name: Dune Edge", vibe: "Golden haze, dense air, strange lakes.", energy: "Wind in the dense atmosphere, plus a reactor.", water: "Water ice as rock. The lakes are methane and ethane, not drinking water.", label: "yellow to red", text: "The dense atmosphere protects. The surface is very cold, about −179 °C. Yellow to red." }
    },
    {
      id: "enceladus", follow: "saturn", ampel: "vision",
      de: { name: "Enceladus", example: "Beispielname: Gischt", vibe: "Klein, hell, Fontänen aus Eis.", energy: "Reaktor.", water: "Ozean unter dem Eis, Fontänen am Südpol.", label: "rot", text: "Klein, etwa 500 km Durchmesser, und fern. Rot als Wohnort. Das Wasser ist wissenschaftlich kostbar." },
      en: { name: "Enceladus", example: "Example name: Spray", vibe: "Small, bright, fountains of ice.", energy: "A reactor.", water: "An ocean under the ice, fountains at the south pole.", label: "red", text: "Small, about 500 km across, and far away. Red as a home. The water is scientifically precious." }
    }
  ]
};

export const POOL_DISTRICTS = [
  {
    id: "pool",
    de: { name: "Galaktischer Pool", kicker: "Galactic Living", title: "Wasser unter der Glaskuppel", body: "Der Pool ist der Standard-Baustein einer Station mit Schwerkraft. Weiß, Gold, Glas, Grün und Holz. Draußen steht der Planet. Das Wasser kommt von der Wasserstraße." },
    en: { name: "Galactic pool", kicker: "Galactic Living", title: "Water under the glass dome", body: "The pool is the standard piece of a station with gravity. White, gold, glass, green and wood. The planet stands outside. The water comes from the water road." }
  },
  {
    id: "fall",
    de: { name: "Wasserfall", kicker: "Schwerkraft", title: "Langsam, in großen Bögen", body: "Auf dem Mond ist die Fallbeschleunigung etwa 1,62 m/s², auf der Erde etwa 9,81 m/s². Dieselbe Fallhöhe dauert auf dem Mond rund 2,5-mal so lang. Das Bild zeigt diese Zeitlupe. Es ist eine Darstellung, keine Messung vor Ort." },
    en: { name: "Waterfall", kicker: "Gravity", title: "Slow, in wide arcs", body: "On the Moon, gravitational acceleration is about 1.62 m/s²; on Earth about 9.81 m/s². The same drop takes about 2.5 times as long on the Moon. The picture shows that slow motion. It is a depiction, not a local measurement." }
  },
  {
    id: "loop",
    de: { name: "Kreislauf", kicker: "Wasserstraße", title: "Geschlossener Lauf", body: "Das Wasser fällt in den Pool und wird zurück zur Quelle gepumpt. Nichts läuft offen davon. Auf der ISS werden rund 98 % des Wassers wiederverwertet. Der Pool zeigt diesen Kreislauf." },
    en: { name: "Loop", kicker: "Water road", title: "Closed run", body: "Water falls into the pool and is pumped back to the source. Nothing runs off openly. On the ISS about 98% of water is recovered. The pool shows that loop." }
  },
  {
    id: "view",
    de: { name: "Blick", kicker: "Gemeinschaft", title: "Planet vor dem Glas", body: "Jede Gemeinschaft hat ihren eigenen Vibe. Wer bleiben will, bleibt. Wer weiterziehen will, findet eine andere Station. Gleiche Rechte, Grundeinkommen und freie Arbeit gelten überall." },
    en: { name: "View", kicker: "Community", title: "Planet beyond the glass", body: "Each community has its own vibe. Whoever wants to stay, stays. Whoever wants to move finds another station. Equal rights, basic income and free work apply everywhere." }
  }
];

export const VISTA = {
  haven: {
    de: { name: "Haven", kicker: "System Lyra · fiktiv", title: "Anflug auf eine fremde Welt", body: "Haven ist ein fiktiver Planet im System Lyra. Man kann ihn anfliegen und die Landeschale sehen. Eine echte Reise zu einem anderen Stern ist mit heutiger Physik eine Frage von Jahrzehnten bis Jahrtausenden und hier klar Vision." },
    en: { name: "Haven", kicker: "Lyra system · fictional", title: "Approach to another world", body: "Haven is a fictional planet in the Lyra system. One can fly there and see the landing shell. A real journey to another star is, with today's physics, a matter of decades to millennia and is clearly vision here." }
  },
  nima: {
    de: { name: "Nima", kicker: "Mond · fiktiv", title: "Kleiner Mond über Haven", body: "Nima ist ein fiktiver Mond. Die Szene zeigt Eis, Fels und eine kleine Station. Sie ist Ausblick, keine Karte eines bekannten Ortes." },
    en: { name: "Nima", kicker: "Moon · fictional", title: "Small moon above Haven", body: "Nima is a fictional moon. The scene shows ice, rock and a small station. It is an outlook, not a map of a known place." }
  },
  orun: {
    de: { name: "Orun", kicker: "System Orun · fiktiv", title: "Fernes Licht", body: "Orun liegt im fiktiven System Orun. Der Anflug zeigt eine Welt unter fremdem Licht. Interstellare Städte und Reisen bleiben Vision." },
    en: { name: "Orun", kicker: "Orun system · fictional", title: "Distant light", body: "Orun lies in the fictional Orun system. The approach shows a world under foreign light. Interstellar cities and travel remain vision." }
  }
};
