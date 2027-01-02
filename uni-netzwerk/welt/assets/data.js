/** Beispieldaten für die Netzwerk-Welt. Kein Backend, keine echten Personen. */
window.WELT_DATA = {
  regions: [
    {
      id: "rnk",
      x: 210, y: 210, r: 34, color: "#7dba8a",
      de: { name: "Rhein-Neckar", blurb: "Beispiel-Cluster: Stadt-Wohnen, Coworking und ein naher Landort." },
      en: { name: "Rhine-Neckar", blurb: "Example cluster: city living, coworking and a nearby country site." },
      groups: {
        de: ["WG am Fluss (Beispiel)", "Lernkreis Bildung"],
        en: ["Riverside flatshare (example)", "Learning circle"]
      },
      meetings: {
        de: ["Monatstreffen, 2. Donnerstag", "Quartiertour am Samstag"],
        en: ["Monthly meeting, 2nd Thursday", "Neighbourhood tour on Saturday"]
      },
      events: {
        de: ["Seminar: Gemeinsam mieten", "Sport im Park", "Sommerfeier"],
        en: ["Seminar: renting together", "Sport in the park", "Summer gathering"]
      }
    },
    {
      id: "berlin",
      x: 430, y: 120, r: 28, color: "#d8c38a",
      de: { name: "Berlin", blurb: "Beispiel: mehrere Stadtstandorte, deshalb gemeinsame Arbeitsräume." },
      en: { name: "Berlin", blurb: "Example: several city locations, therefore shared work rooms." },
      groups: { de: ["Hausprojekt Nord", "Cowork-Kreis"], en: ["North house project", "Cowork circle"] },
      meetings: { de: ["Offenes Treffen am Montag"], en: ["Open meeting on Monday"] },
      events: { de: ["Workshop Raumnutzung", "Feier im Hof"], en: ["Workshop on shared rooms", "Courtyard celebration"] }
    },
    {
      id: "leipzig",
      x: 500, y: 250, r: 24, color: "#c4a484",
      de: { name: "Leipzig", blurb: "Beispiel: erste Wohngruppe und Interesse an einem Landort." },
      en: { name: "Leipzig", blurb: "Example: first living group and interest in a country site." },
      groups: { de: ["Startgruppe Ost"], en: ["East starter group"] },
      meetings: { de: ["Kennenlernen online und vor Ort"], en: ["Intro meeting online and on site"] },
      events: { de: ["Seminar Startkapital Bildung"], en: ["Seminar: seed capital for education"] }
    },
    {
      id: "freiburg",
      x: 160, y: 340, r: 26, color: "#8fb58a",
      de: { name: "Freiburg", blurb: "Beispiel: Land-Bildung nah an der Stadt, Sport und Workshops." },
      en: { name: "Freiburg", blurb: "Example: country learning near the city, sport and workshops." },
      groups: { de: ["Garten- und Baukreis"], en: ["Garden and building circle"] },
      meetings: { de: ["Flowkeeper-Besuch monatlich"], en: ["Monthly flowkeeper visit"] },
      events: { de: ["Retreat im Umland", "Laufgruppe"], en: ["Countryside retreat", "Running group"] }
    },
    {
      id: "hamburg",
      x: 330, y: 80, r: 22, color: "#e8d5a3",
      de: { name: "Hamburg", blurb: "Beispiel: Interessierte, noch kein fester Standort." },
      en: { name: "Hamburg", blurb: "Example: interested people, no fixed location yet." },
      groups: { de: ["Interessiertenkreis"], en: ["Interest circle"] },
      meetings: { de: ["Erstes Monatstreffen geplant"], en: ["First monthly meeting planned"] },
      events: { de: ["Infoabend"], en: ["Info evening"] }
    }
  ],
  seedPins: [
    { id: "p1", region: "rnk", kind: "event", de: "Beispiel: Wer kommt zur Quartiertour?", en: "Example: who is joining the neighbourhood tour?" },
    { id: "p2", region: "berlin", kind: "help", de: "Beispiel: Suche zwei Leute fürs Coworking.", en: "Example: looking for two people for coworking." },
    { id: "p3", region: "freiburg", kind: "learn", de: "Beispiel: Workshop Holz und Garten am Landort.", en: "Example: wood and garden workshop at the country site." }
  ]
};
