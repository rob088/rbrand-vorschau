/**
 * Uni-Netzwerk – zentrale Konfiguration
 *
 * Arbeitsnamen, Beitrag, Kontakt und Beispiel-Aufteilung stehen nur hier.
 * Schreibweise von „Uni AC“ und „Uni R1000“ ist noch unbestätigt.
 * Nach einer Änderung Seite neu laden.
 *
 * Keine Schlüssel, keine Zahlungslinks, kein Backend.
 */
window.UNI_CONFIG = {
  names: {
    network: "Uni-Netzwerk",
    city: "Uni AC",
    country: "Uni R1000",
    world: "Netzwerk-Welt",
    flowkeeper: "Flowkeeper",
    admin: "Verwaltung"
  },

  feeEuro: 10,
  targetMembers: 100000,
  milestones: [1000, 10000, 100000],

  contactEmail: "brandtrobin1007@gmail.com",
  mailtoSubjectDe: "Interesse am Uni-Netzwerk",
  mailtoSubjectEn: "Interest in the Uni network",

  /**
   * Beispiel-Aufteilung der 10 € (Summe muss 1 ergeben).
   * Klar als Beispiel kennzeichnen – keine beschlossene Haushaltsplanung.
   *
   * 1. meetings     – monatliche Treffen in Deutschland
   * 2. infra        – Plattform, Verwaltung, regionale Flowkeeper
   * 3. gatherings   – Gatherings und Retreats
   * 4. spaces       – gemeinsame Räume (Wohnen, Arbeit, Bildung)
   * 5. support      – Technik- und Förderbudget (Studium, Startkapital)
   */
  exampleSplit: [
    { id: "meetings", share: 0.15 },
    { id: "infra", share: 0.22 },
    { id: "gatherings", share: 0.13 },
    { id: "spaces", share: 0.35 },
    { id: "support", share: 0.15 }
  ],

  /**
   * Beispiel innerhalb der Infrastruktur: grobe Kosten einer
   * regionalen Flowkeeper-Stelle. Rein illustrativ.
   */
  flowkeeperExample: {
    monthlyCostEuro: 2800,
    membersPerKeeper: 2500
  }
};
