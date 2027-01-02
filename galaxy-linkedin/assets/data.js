/** Galaxy LinkedIn – fiktive Beispieldaten. Keine echten Firmen, Personen oder Marken. */
export const SAMPLE_NOTE = {
  de: 'Beispieldaten · fiktive Firmen · keine echten Profile',
  en: 'Sample data · fictional companies · no real profiles'
};

export const COMPANIES = [
  {
    id: 'nordlicht',
    name: 'Nordlicht Robotics',
    sector: { de: 'Robotik & autonome Systeme', en: 'Robotics & autonomous systems' },
    tagline: {
      de: 'Beispielunternehmen aus der Robotik. Sonne = Firma, Planeten = Teams.',
      en: 'Sample robotics company. Sun = company, planets = teams.'
    },
    sun: { color: '#7ec8ff', glow: '#3a8dff', size: 3.1 },
    position: [-26, 3, -4],
    teams: [
      {
        id: 'engineering',
        name: { de: 'Engineering', en: 'Engineering' },
        color: '#4ea2ff',
        accent: '#b9dcff',
        surface: 'tech',
        rings: true,
        radius: 1.18,
        orbit: 8.4,
        speed: 0.18,
        tilt: 0.18,
        live: {
          de: [
            { t: 'vor 2 Min.', who: 'Schichtleitung Halle B', text: 'Kalibrierung der Greifarme an Linie 3 läuft. Abweichung unter der Beispielschwelle.' },
            { t: 'vor 11 Min.', who: 'Firmware-Kreis', text: 'Nachtlauf der Bewegungsplanung abgeschlossen. Drei Beispiel-Tickets zur Nachschau.' },
            { t: 'vor 24 Min.', who: 'Qualität', text: 'Stichprobe der Gelenksensoren: 48 von 48 im grünen Bereich (Simulation).' }
          ],
          en: [
            { t: '2 min ago', who: 'Hall B shift lead', text: 'Gripper calibration on line 3 is running. Deviation below the sample threshold.' },
            { t: '11 min ago', who: 'Firmware circle', text: 'Night run of motion planning finished. Three sample tickets for review.' },
            { t: '24 min ago', who: 'Quality', text: 'Joint-sensor sample: 48 of 48 in range (simulation).' }
          ]
        },
        tools: {
          de: ['Bahnplanung Nordlicht', 'Sensor-Labor', 'Schichtbuch Halle', 'Firmware-Werkbank'],
          en: ['Nordlicht path planner', 'Sensor lab', 'Hall shift log', 'Firmware bench']
        },
        blog: {
          de: [
            { title: 'Warum wir Greifer zuerst im Schatten testen', excerpt: 'Beispieltext: Bevor ein Arm in die Halle geht, läuft er eine Woche in der Simulation gegen bekannte Störfälle.' },
            { title: 'Kleine Lose, ruhige Nächte', excerpt: 'Beispieltext: Wie das Engineering-Team Wartungsfenster so legt, dass die Frühschicht ohne Überraschung startet.' }
          ],
          en: [
            { title: 'Why we test grippers in the shade first', excerpt: 'Sample text: Before an arm enters the hall, it runs a week of simulated fault cases.' },
            { title: 'Small batches, quiet nights', excerpt: 'Sample text: How engineering places maintenance windows so the morning shift starts without surprises.' }
          ]
        },
        posts: {
          de: [
            { title: 'Offene Werkbank am Donnerstag', text: 'Beispiel-Post: Besuchende sehen die Kalibrierstrecke, keine echten Kundendaten.' },
            { title: 'Wir suchen eine Person für Bewegungsplanung', text: 'Beispiel-Post: Rolle im fiktiven Team Engineering, Standort Nordlicht-Campus.' }
          ],
          en: [
            { title: 'Open bench on Thursday', text: 'Sample post: visitors see the calibration track, no real customer data.' },
            { title: 'We are hiring for motion planning', text: 'Sample post: role on the fictional Engineering team, Nordlicht campus.' }
          ]
        }
      },
      {
        id: 'design',
        name: { de: 'Design', en: 'Design' },
        color: '#c9a6ff',
        accent: '#efe4ff',
        surface: 'crystal',
        rings: false,
        radius: 0.92,
        orbit: 11.2,
        speed: 0.14,
        tilt: -0.22,
        live: {
          de: [
            { t: 'vor 6 Min.', who: 'Leitstand Form', text: 'Neue Gehäusekante für den Beispiel-Cobot liegt in der Review.' },
            { t: 'vor 19 Min.', who: 'Interface', text: 'Haptisches Feedback der Teach-Konsole: zwei Varianten im Vergleich.' }
          ],
          en: [
            { t: '6 min ago', who: 'Form desk', text: 'New housing edge for the sample cobot is in review.' },
            { t: '19 min ago', who: 'Interface', text: 'Haptic feedback on the teach console: two variants in comparison.' }
          ]
        },
        tools: {
          de: ['Formenatlas', 'Lichttisch', 'Prototypenregal', 'Lesbarkeitsprüfung'],
          en: ['Form atlas', 'Light table', 'Prototype shelf', 'Readability check']
        },
        blog: {
          de: [
            { title: 'Maschinen, die man gern anfasst', excerpt: 'Beispieltext: Design bei Nordlicht heißt, Gewicht, Wärme und Griff in einem Blick lesbar zu machen.' }
          ],
          en: [
            { title: 'Machines people want to touch', excerpt: 'Sample text: Design at Nordlicht means making weight, heat and grip readable at a glance.' }
          ]
        },
        posts: {
          de: [
            { title: 'Skizzen aus der Halle', text: 'Beispiel-Post: Drei Gehäusevarianten, alle fiktiv, zur internen Abstimmung.' }
          ],
          en: [
            { title: 'Sketches from the hall', text: 'Sample post: three housing variants, all fictional, for internal alignment.' }
          ]
        }
      },
      {
        id: 'sales',
        name: { de: 'Sales', en: 'Sales' },
        color: '#f0b45a',
        accent: '#ffe2b0',
        surface: 'banded',
        rings: true,
        radius: 1.05,
        orbit: 14.1,
        speed: 0.11,
        tilt: 0.08,
        live: {
          de: [
            { t: 'vor 4 Min.', who: 'Region Nord', text: 'Beispiel-Gespräch mit einem fiktiven Werk über eine Pilotzelle.' },
            { t: 'vor 31 Min.', who: 'Angebotswesen', text: 'Zwei Musterangebote liegen zur internen Freigabe.' }
          ],
          en: [
            { t: '4 min ago', who: 'Region North', text: 'Sample conversation with a fictional plant about a pilot cell.' },
            { t: '31 min ago', who: 'Quotations', text: 'Two sample offers are waiting for internal release.' }
          ]
        },
        tools: {
          de: ['Gesprächsleitfaden', 'Pilotplaner', 'Referenzmappe (fiktiv)', 'Tourenbuch'],
          en: ['Conversation guide', 'Pilot planner', 'Reference folio (fictional)', 'Tour book']
        },
        blog: {
          de: [
            { title: 'Was ein Werk vor dem ersten Besuch wissen will', excerpt: 'Beispieltext: Sales erklärt Taktzeit, Sicherheit und Schulung, bevor Zahlen fallen.' }
          ],
          en: [
            { title: 'What a plant wants to know before the first visit', excerpt: 'Sample text: Sales explains cycle time, safety and training before any figures appear.' }
          ]
        },
        posts: {
          de: [
            { title: 'Pilotwoche in der Beispielhalle', text: 'Beispiel-Post: Drei Tage Begleitung, danach ein gemeinsames Protokoll.' }
          ],
          en: [
            { title: 'Pilot week in the sample hall', text: 'Sample post: three days of accompaniment, then a shared protocol.' }
          ]
        }
      },
      {
        id: 'people',
        name: { de: 'People & Kultur', en: 'People & Culture' },
        color: '#ff8fb3',
        accent: '#ffd0e0',
        surface: 'soft',
        rings: false,
        radius: 0.88,
        orbit: 16.8,
        speed: 0.09,
        tilt: 0.31,
        live: {
          de: [
            { t: 'vor 8 Min.', who: 'Onboarding', text: 'Zwei Beispiel-Charaktere starten Montag in Engineering und Design.' },
            { t: 'vor 40 Min.', who: 'Lernwerkstatt', text: 'Sicherheitsmodul für die Halle ist in der neuen Sprache verfügbar.' }
          ],
          en: [
            { t: '8 min ago', who: 'Onboarding', text: 'Two sample characters start Monday in Engineering and Design.' },
            { t: '40 min ago', who: 'Learning workshop', text: 'Hall safety module is available in the new language.' }
          ]
        },
        tools: {
          de: ['Willkommenspfad', 'Schichtkalender', 'Lernkarten', 'Gesprächsraum'],
          en: ['Welcome path', 'Shift calendar', 'Learning cards', 'Conversation room']
        },
        blog: {
          de: [
            { title: 'Wie ein erster Tag in der Halle aussieht', excerpt: 'Beispieltext: People zeigt den Weg vom Tor bis zur ersten begleiteten Schicht.' }
          ],
          en: [
            { title: 'What a first day on the hall looks like', excerpt: 'Sample text: People shows the path from the gate to the first accompanied shift.' }
          ]
        },
        posts: {
          de: [
            { title: 'Mentorinnen und Mentoren gesucht', text: 'Beispiel-Post: fiktives Programm, vier Stunden im Monat.' }
          ],
          en: [
            { title: 'Mentors wanted', text: 'Sample post: fictional programme, four hours a month.' }
          ]
        }
      },
      {
        id: 'field',
        name: { de: 'Field Service', en: 'Field Service' },
        color: '#6ee0c4',
        accent: '#c9fff0',
        surface: 'rocky',
        rings: false,
        radius: 1.0,
        orbit: 19.4,
        speed: 0.075,
        tilt: -0.12,
        live: {
          de: [
            { t: 'vor 3 Min.', who: 'Einsatz Nordsee', text: 'Beispiel-Technikerin ist an einer fiktiven Anlage. Ersatzteil unterwegs.' },
            { t: 'vor 27 Min.', who: 'Leitwarte', text: 'Fernwartung an Zelle 12 abgeschlossen, Protokoll liegt bereit.' }
          ],
          en: [
            { t: '3 min ago', who: 'North Sea dispatch', text: 'Sample technician is at a fictional site. Spare part on the way.' },
            { t: '27 min ago', who: 'Control room', text: 'Remote service on cell 12 finished, protocol is ready.' }
          ]
        },
        tools: {
          de: ['Einsatzkarte', 'Teilelager', 'Fernblick', 'Übergabeprotokoll'],
          en: ['Dispatch map', 'Parts store', 'Remote view', 'Handover protocol']
        },
        blog: {
          de: [
            { title: 'Warum Field Service zur Produktentwicklung gehört', excerpt: 'Beispieltext: Jede Rückmeldung aus dem Feld landet als Notiz am nächsten Gehäuse.' }
          ],
          en: [
            { title: 'Why field service belongs to product development', excerpt: 'Sample text: every field note lands on the next housing revision.' }
          ]
        },
        posts: {
          de: [
            { title: 'Nachtfahrt zur Beispielanlage', text: 'Beispiel-Post: Ankunft, Prüfung, Freigabe – ohne Kundennamen.' }
          ],
          en: [
            { title: 'Night run to the sample site', text: 'Sample post: arrival, check, release — without customer names.' }
          ]
        }
      }
    ]
  },
  {
    id: 'helio',
    name: 'Helio Foods',
    sector: { de: 'Lebensmittel & Manufaktur', en: 'Food & manufacture' },
    tagline: {
      de: 'Beispielunternehmen aus der Lebensmittelherstellung. Alle Inhalte sind Simulation.',
      en: 'Sample food-manufacturing company. All content is simulation.'
    },
    sun: { color: '#ffd27a', glow: '#ff9a3c', size: 2.9 },
    position: [0, -1, 8],
    teams: [
      {
        id: 'product',
        name: { de: 'Produktentwicklung', en: 'Product Development' },
        color: '#ffb347',
        accent: '#ffe0a8',
        surface: 'banded',
        rings: false,
        radius: 1.12,
        orbit: 8.1,
        speed: 0.17,
        tilt: 0.14,
        live: {
          de: [
            { t: 'vor 5 Min.', who: 'Versuchsküche', text: 'Charge 14 der Beispiel-Suppe: Salz und Röstaroma im Vergleich.' },
            { t: 'vor 22 Min.', who: 'Sensorik', text: 'Blindprobe mit dem fiktiven Panel ist ausgewertet.' }
          ],
          en: [
            { t: '5 min ago', who: 'Pilot kitchen', text: 'Batch 14 of the sample soup: salt and roast aroma in comparison.' },
            { t: '22 min ago', who: 'Sensory', text: 'Blind tasting with the fictional panel is evaluated.' }
          ]
        },
        tools: {
          de: ['Rezeptbuch Helio', 'Chargenwaage', 'Aromarad', 'Freigabejournal'],
          en: ['Helio recipe book', 'Batch scale', 'Aroma wheel', 'Release journal']
        },
        blog: {
          de: [
            { title: 'Weniger Zucker, gleiche Wärme', excerpt: 'Beispieltext: Produktentwicklung beschreibt, wie Röstaromen Süße tragen können.' }
          ],
          en: [
            { title: 'Less sugar, same warmth', excerpt: 'Sample text: product development describes how roast aromas can carry sweetness.' }
          ]
        },
        posts: {
          de: [
            { title: 'Offene Probe am Freitag', text: 'Beispiel-Post: Mitarbeitende kosten drei Varianten, keine Marktstudie.' }
          ],
          en: [
            { title: 'Open tasting on Friday', text: 'Sample post: employees taste three variants, not a market study.' }
          ]
        }
      },
      {
        id: 'marketing',
        name: { de: 'Marketing', en: 'Marketing' },
        color: '#ff7a59',
        accent: '#ffd0c2',
        surface: 'soft',
        rings: true,
        radius: 0.96,
        orbit: 10.9,
        speed: 0.13,
        tilt: -0.2,
        live: {
          de: [
            { t: 'vor 7 Min.', who: 'Redaktion', text: 'Saisonkarte Wintersonne liegt im Entwurf, Fotos sind Platzhalter.' },
            { t: 'vor 29 Min.', who: 'Handel', text: 'Beispiel-Regalgespräch für die fiktive Kette „Korn & Kelle“.' }
          ],
          en: [
            { t: '7 min ago', who: 'Editorial', text: 'Winter-sun season card is in draft, photos are placeholders.' },
            { t: '29 min ago', who: 'Trade', text: 'Sample shelf conversation for the fictional chain “Korn & Kelle”.' }
          ]
        },
        tools: {
          de: ['Saisonplaner', 'Textwerkstatt', 'Regalraster', 'Freigabestrecke'],
          en: ['Season planner', 'Text workshop', 'Shelf grid', 'Release track']
        },
        blog: {
          de: [
            { title: 'Herkunft erzählen, ohne zu übertreiben', excerpt: 'Beispieltext: Marketing zeigt Felder, Kessel und Menschen als Rollen, nicht als echte Profile.' }
          ],
          en: [
            { title: 'Telling origin without overclaiming', excerpt: 'Sample text: Marketing shows fields, kettles and people as roles, not real profiles.' }
          ]
        },
        posts: {
          de: [
            { title: 'Neue Beispielverpackung', text: 'Beispiel-Post: ruhigere Typografie, gleiche Rezeptur.' }
          ],
          en: [
            { title: 'New sample packaging', text: 'Sample post: quieter type, same recipe.' }
          ]
        }
      },
      {
        id: 'supply',
        name: { de: 'Lieferkette', en: 'Supply Chain' },
        color: '#8fbf6a',
        accent: '#d7f0c0',
        surface: 'rocky',
        rings: false,
        radius: 1.08,
        orbit: 13.7,
        speed: 0.1,
        tilt: 0.09,
        live: {
          de: [
            { t: 'vor 1 Min.', who: 'Wareneingang', text: 'Beispiel-Lieferung Linsen aus dem fiktiven Hof Lindenau ist geprüft.' },
            { t: 'vor 18 Min.', who: 'Disposition', text: 'Kühlkette Tour 4 hält die Solltemperatur (Simulation).' }
          ],
          en: [
            { t: '1 min ago', who: 'Goods in', text: 'Sample lentil delivery from fictional farm Lindenau is checked.' },
            { t: '18 min ago', who: 'Planning', text: 'Cold chain tour 4 holds target temperature (simulation).' }
          ]
        },
        tools: {
          de: ['Hofregister', 'Tourenband', 'Kühlprotokoll', 'Engpassliste'],
          en: ['Farm register', 'Tour belt', 'Cold log', 'Bottleneck list']
        },
        blog: {
          de: [
            { title: 'Kurze Wege, klare Lose', excerpt: 'Beispieltext: Lieferkette erklärt, warum Helio kleine Höfe in festen Fenstern anfährt.' }
          ],
          en: [
            { title: 'Short routes, clear lots', excerpt: 'Sample text: supply chain explains why Helio visits small farms in fixed windows.' }
          ]
        },
        posts: {
          de: [
            { title: 'Erntefenster Linsen', text: 'Beispiel-Post: zwei Wochen, drei Höfe, alles fiktiv.' }
          ],
          en: [
            { title: 'Lentil harvest window', text: 'Sample post: two weeks, three farms, all fictional.' }
          ]
        }
      },
      {
        id: 'quality',
        name: { de: 'Qualität', en: 'Quality' },
        color: '#7ad0ff',
        accent: '#d4f1ff',
        surface: 'crystal',
        rings: false,
        radius: 0.9,
        orbit: 16.4,
        speed: 0.085,
        tilt: 0.26,
        live: {
          de: [
            { t: 'vor 9 Min.', who: 'Labor', text: 'Beispielprobe Charge 14: Keimzahl im erwarteten Band.' },
            { t: 'vor 36 Min.', who: 'Linie 2', text: 'Metalldetektor-Test mit Prüfkörper bestanden (Simulation).' }
          ],
          en: [
            { t: '9 min ago', who: 'Lab', text: 'Sample batch 14: count within the expected band.' },
            { t: '36 min ago', who: 'Line 2', text: 'Metal-detector test with dummy passed (simulation).' }
          ]
        },
        tools: {
          de: ['Prüfplan', 'Rückstellmuster', 'Linienfreigabe', 'Abweichungsbuch'],
          en: ['Test plan', 'Retain samples', 'Line release', 'Deviation book']
        },
        blog: {
          de: [
            { title: 'Qualität ist ein Gespräch zwischen Küche und Labor', excerpt: 'Beispieltext: Warum Freigaben bei Helio immer zwei Unterschriften tragen.' }
          ],
          en: [
            { title: 'Quality is a conversation between kitchen and lab', excerpt: 'Sample text: why releases at Helio always carry two signatures.' }
          ]
        },
        posts: {
          de: [
            { title: 'Tag der offenen Probe', text: 'Beispiel-Post: Besuchende sehen das Labor durch Glas, keine echten Chargen.' }
          ],
          en: [
            { title: 'Open sample day', text: 'Sample post: visitors see the lab through glass, no real batches.' }
          ]
        }
      },
      {
        id: 'people-helio',
        name: { de: 'People', en: 'People' },
        color: '#e8a0c8',
        accent: '#ffd6ea',
        surface: 'soft',
        rings: false,
        radius: 0.84,
        orbit: 18.9,
        speed: 0.07,
        tilt: -0.16,
        live: {
          de: [
            { t: 'vor 12 Min.', who: 'Schichtbüro', text: 'Beispiel-Dienstplan für die Wochenendproduktion ist ausgehängt.' },
            { t: 'vor 44 Min.', who: 'Ausbildung', text: 'Zwei fiktive Auszubildende rotieren in die Versuchsküche.' }
          ],
          en: [
            { t: '12 min ago', who: 'Shift office', text: 'Sample roster for weekend production is posted.' },
            { t: '44 min ago', who: 'Apprenticeships', text: 'Two fictional apprentices rotate into the pilot kitchen.' }
          ]
        },
        tools: {
          de: ['Schichttafel', 'Lernküche', 'Gesprächszeiten', 'Sicherheitsbrief'],
          en: ['Shift board', 'Learning kitchen', 'Office hours', 'Safety brief']
        },
        blog: {
          de: [
            { title: 'Frühschicht mit Zeit zum Ankommen', excerpt: 'Beispieltext: People beschreibt die ersten zwanzig Minuten vor Linienstart.' }
          ],
          en: [
            { title: 'Early shift with time to arrive', excerpt: 'Sample text: People describes the first twenty minutes before line start.' }
          ]
        },
        posts: {
          de: [
            { title: 'Ausbildung Küche & Technik', text: 'Beispiel-Post: fiktive Plätze, Bewerbung über den Demo-Hinweis.' }
          ],
          en: [
            { title: 'Apprenticeship kitchen & tech', text: 'Sample post: fictional seats, apply via the demo notice.' }
          ]
        }
      }
    ]
  },
  {
    id: 'aurora',
    name: 'Aurora Health',
    sector: { de: 'Gesundheit & Versorgung', en: 'Health & care' },
    tagline: {
      de: 'Beispielunternehmen aus der Gesundheitsversorgung. Keine echten Patientendaten.',
      en: 'Sample health-care company. No real patient data.'
    },
    sun: { color: '#9af0d8', glow: '#3ecfb0', size: 3.0 },
    position: [26, 4, -10],
    teams: [
      {
        id: 'care',
        name: { de: 'Versorgung', en: 'Care Delivery' },
        color: '#3ecfb0',
        accent: '#c8fff0',
        surface: 'soft',
        rings: false,
        radius: 1.14,
        orbit: 8.3,
        speed: 0.16,
        tilt: 0.11,
        live: {
          de: [
            { t: 'vor 2 Min.', who: 'Station Morgenrot', text: 'Beispiel-Übergabe: drei fiktive Fälle, keine Klarnamen.' },
            { t: 'vor 16 Min.', who: 'Ambulanz', text: 'Sprechstundenfenster am Nachmittag ist zur Hälfte belegt (Simulation).' }
          ],
          en: [
            { t: '2 min ago', who: 'Ward Morgenrot', text: 'Sample handover: three fictional cases, no real names.' },
            { t: '16 min ago', who: 'Outpatient', text: 'Afternoon clinic window is half booked (simulation).' }
          ]
        },
        tools: {
          de: ['Übergabebuch', 'Stationsplan', 'Wegezeiten', 'Angehörigenhinweis'],
          en: ['Handover book', 'Ward plan', 'Travel times', 'Family note']
        },
        blog: {
          de: [
            { title: 'Was eine ruhige Übergabe braucht', excerpt: 'Beispieltext: Versorgung zeigt, wie Informationen ohne Hetze weitergegeben werden.' }
          ],
          en: [
            { title: 'What a calm handover needs', excerpt: 'Sample text: care delivery shows how information moves without rush.' }
          ]
        },
        posts: {
          de: [
            { title: 'Neue Beispiel-Sprechstunde', text: 'Beispiel-Post: längere Gespräche, kleinere Slots.' }
          ],
          en: [
            { title: 'New sample clinic', text: 'Sample post: longer conversations, smaller slots.' }
          ]
        }
      },
      {
        id: 'research',
        name: { de: 'Forschung', en: 'Research' },
        color: '#7aa7ff',
        accent: '#d6e4ff',
        surface: 'crystal',
        rings: true,
        radius: 1.02,
        orbit: 11.4,
        speed: 0.125,
        tilt: -0.19,
        live: {
          de: [
            { t: 'vor 10 Min.', who: 'Studienbüro', text: 'Beispiel-Protokoll Version 3 liegt zur internen Lesung.' },
            { t: 'vor 33 Min.', who: 'Datenraum', text: 'Nur synthetische Datensätze, gekennzeichnet als Simulation.' }
          ],
          en: [
            { t: '10 min ago', who: 'Study office', text: 'Sample protocol version 3 is out for internal reading.' },
            { t: '33 min ago', who: 'Data room', text: 'Synthetic records only, marked as simulation.' }
          ]
        },
        tools: {
          de: ['Protokollschrank', 'Synthese-Labor', 'Lesekreis', 'Ethik-Checkliste'],
          en: ['Protocol cabinet', 'Synthesis lab', 'Reading circle', 'Ethics checklist']
        },
        blog: {
          de: [
            { title: 'Forschung, die man erklären kann', excerpt: 'Beispieltext: Aurora zeigt Methoden in klarer Sprache, ohne Heilversprechen.' }
          ],
          en: [
            { title: 'Research you can explain', excerpt: 'Sample text: Aurora shows methods in plain language, without treatment claims.' }
          ]
        },
        posts: {
          de: [
            { title: 'Offener Lesekreis', text: 'Beispiel-Post: eine Stunde, fiktives Paper, interne Diskussion.' }
          ],
          en: [
            { title: 'Open reading circle', text: 'Sample post: one hour, fictional paper, internal discussion.' }
          ]
        }
      },
      {
        id: 'digital',
        name: { de: 'Digital Health', en: 'Digital Health' },
        color: '#5ad0ff',
        accent: '#d2f4ff',
        surface: 'tech',
        rings: false,
        radius: 0.98,
        orbit: 14.2,
        speed: 0.105,
        tilt: 0.21,
        live: {
          de: [
            { t: 'vor 4 Min.', who: 'Produktkreis', text: 'Beispiel-Ansicht für Terminwünsche ist im Usability-Lauf.' },
            { t: 'vor 21 Min.', who: 'Betrieb', text: 'Nachtwartung der Demo-Umgebung ohne echte Konten.' }
          ],
          en: [
            { t: '4 min ago', who: 'Product circle', text: 'Sample view for appointment requests is in a usability run.' },
            { t: '21 min ago', who: 'Operations', text: 'Night maintenance of the demo environment, no real accounts.' }
          ]
        },
        tools: {
          de: ['Terminraster', 'Hinweistexte', 'Barriere-Check', 'Betriebslog'],
          en: ['Appointment grid', 'Hint texts', 'Access check', 'Ops log']
        },
        blog: {
          de: [
            { title: 'Weniger Felder, klarere Wege', excerpt: 'Beispieltext: Digital Health reduziert Formulare auf das, was die Versorgung wirklich braucht.' }
          ],
          en: [
            { title: 'Fewer fields, clearer paths', excerpt: 'Sample text: Digital Health reduces forms to what care actually needs.' }
          ]
        },
        posts: {
          de: [
            { title: 'Neue Beispiel-Ansicht', text: 'Beispiel-Post: Termine in drei Schritten, alles Simulation.' }
          ],
          en: [
            { title: 'New sample view', text: 'Sample post: appointments in three steps, all simulation.' }
          ]
        }
      },
      {
        id: 'people-aurora',
        name: { de: 'People', en: 'People' },
        color: '#f0a0c8',
        accent: '#ffd8ea',
        surface: 'soft',
        rings: false,
        radius: 0.86,
        orbit: 16.9,
        speed: 0.08,
        tilt: -0.1,
        live: {
          de: [
            { t: 'vor 14 Min.', who: 'Dienstplanung', text: 'Beispiel-Wochenplan der Station Morgenrot ist abgestimmt.' },
            { t: 'vor 48 Min.', who: 'Fortbildung', text: 'Modul Gesprächsführung startet mit fiktiven Fallvignetten.' }
          ],
          en: [
            { t: '14 min ago', who: 'Rostering', text: 'Sample weekly plan for ward Morgenrot is aligned.' },
            { t: '48 min ago', who: 'Training', text: 'Conversation module starts with fictional case vignettes.' }
          ]
        },
        tools: {
          de: ['Dienstplan', 'Fortbildungspfad', 'Entlastungszeiten', 'Willkommenstag'],
          en: ['Roster', 'Training path', 'Recovery time', 'Welcome day']
        },
        blog: {
          de: [
            { title: 'Schichten, die man planen kann', excerpt: 'Beispieltext: People erklärt, wie Aurora Wunschzeiten und Besetzung zusammenbringt.' }
          ],
          en: [
            { title: 'Shifts you can plan', excerpt: 'Sample text: People explains how Aurora brings preferred times and staffing together.' }
          ]
        },
        posts: {
          de: [
            { title: 'Pflege und Therapie im Beispielteam', text: 'Beispiel-Post: fiktive Rollen, Gespräch nach Absprache.' }
          ],
          en: [
            { title: 'Care and therapy on the sample team', text: 'Sample post: fictional roles, conversation by arrangement.' }
          ]
        }
      },
      {
        id: 'community',
        name: { de: 'Community', en: 'Community' },
        color: '#ffd27a',
        accent: '#ffe9b8',
        surface: 'banded',
        rings: true,
        radius: 0.94,
        orbit: 19.6,
        speed: 0.068,
        tilt: 0.17,
        live: {
          de: [
            { t: 'vor 6 Min.', who: 'Nachbarschaft', text: 'Beispiel-Abend zu Schlaf und Alltag, 18 fiktive Anmeldungen.' },
            { t: 'vor 38 Min.', who: 'Redaktion', text: 'Hinweistext in einfacher Sprache ist gegengelesen.' }
          ],
          en: [
            { t: '6 min ago', who: 'Neighbourhood', text: 'Sample evening on sleep and daily life, 18 fictional sign-ups.' },
            { t: '38 min ago', who: 'Editorial', text: 'Plain-language note has been reviewed.' }
          ]
        },
        tools: {
          de: ['Veranstaltungskalender', 'Einfache Sprache', 'Gastgebermappe', 'Rückmeldebogen'],
          en: ['Event calendar', 'Plain language', 'Host folio', 'Feedback sheet']
        },
        blog: {
          de: [
            { title: 'Gesundheit beginnt im Gespräch vor Ort', excerpt: 'Beispieltext: Community lädt zu Abenden ein, die Fragen ernst nehmen.' }
          ],
          en: [
            { title: 'Health starts in a local conversation', excerpt: 'Sample text: Community hosts evenings that take questions seriously.' }
          ]
        },
        posts: {
          de: [
            { title: 'Abend: Schlaf und Alltag', text: 'Beispiel-Post: fiktiver Ort, freie Plätze in der Simulation.' }
          ],
          en: [
            { title: 'Evening: sleep and daily life', text: 'Sample post: fictional venue, open seats in the simulation.' }
          ]
        }
      },
      {
        id: 'ops-aurora',
        name: { de: 'Betrieb', en: 'Operations' },
        color: '#b8c4d8',
        accent: '#e8eef8',
        surface: 'rocky',
        rings: false,
        radius: 1.0,
        orbit: 22.2,
        speed: 0.058,
        tilt: 0.05,
        live: {
          de: [
            { t: 'vor 3 Min.', who: 'Haustechnik', text: 'Beispiel-Rundgang: Lüftung Flügel C im Soll.' },
            { t: 'vor 25 Min.', who: 'Logistik', text: 'Wäsche und Material für die Frühschicht sind gestellt (Simulation).' }
          ],
          en: [
            { t: '3 min ago', who: 'Facilities', text: 'Sample round: ventilation wing C on target.' },
            { t: '25 min ago', who: 'Logistics', text: 'Linen and supplies for the early shift are set (simulation).' }
          ]
        },
        tools: {
          de: ['Rundgangsliste', 'Materialfluss', 'Störungstafel', 'Übergabe Betrieb'],
          en: ['Round list', 'Material flow', 'Fault board', 'Ops handover']
        },
        blog: {
          de: [
            { title: 'Der unsichtbare Takt eines Hauses', excerpt: 'Beispieltext: Betrieb hält Wege, Wärme und Material so, dass Versorgung ruhig bleibt.' }
          ],
          en: [
            { title: 'The unseen rhythm of a house', excerpt: 'Sample text: operations keeps paths, warmth and supplies so care can stay calm.' }
          ]
        },
        posts: {
          de: [
            { title: 'Nachtschicht Betrieb', text: 'Beispiel-Post: drei Rundgänge, keine echten Gebäudedaten.' }
          ],
          en: [
            { title: 'Night shift operations', text: 'Sample post: three rounds, no real building data.' }
          ]
        }
      }
    ]
  }
];
