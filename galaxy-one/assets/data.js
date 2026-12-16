// Galaxy One – Galaxien-Daten (Deutsch). Brandt immer mit DT.
const S=(title,text,link)=>({title,text,link:link||null});
const P=(name,color,desc,stations)=>({name,color,desc,stations});
window.GALAXIES=[
{id:"brandt",name:"Brandt Solutions",short:"Brandt Solutions – Tools",color:"#38bdf8",color2:"#93c5fd",center:[-1750,60,-1050],
 desc:"Blaues Sonnensystem: Brandt Solutions mit den Tool-Planeten.  Du hast eine Schwierigkeit in deinem Geschäft? Unser Tool kann sie lösen.",
 planets:[
  P("Tool Planet","#38bdf8","Problem-first: Schwierigkeit benennen, passendes Tool bekommen.",[
    S("Finder","Kreuze unten an, wo es in deinem Geschäft klemmt – du bekommst eine unverbindliche Ersteinschätzung."),
    S("Stufen","Klein 300 € · Mittel 600 € · Heavy 2.400 € – unverbindliche Ersteinschätzung, finales Angebot nach Prüfung."),
    S("Ablauf","Kurze Analyse → Tool-Konzept → Gespräch → Umsetzung. Du behältst bei jedem Schritt die Entscheidung.")]),
  P("Services Planet","#60a5fa","Drei Bausteine, ein Ziel: weniger Handarbeit, mehr Überblick.",[
    S("Bot-gestützte Ansprache","Voice- und Text-Bots sprechen Interessenten an, qualifizieren sie und buchen Gesprächstermine – nur mit Freigabe."),
    S("Maßgeschneiderte Tools","Kleine, passende Tools statt Software von der Stange: Formulare, Analysen, Dashboards."),
    S("Marketing-Unterstützung","Auftritt und Inhalte für dein Angebot, passend zum Tool.")]),
  P("Hosting Planet","#93c5fd","Wir hosten dein Tool, du nutzt es einfach.",[
    S("Hosting","50 € pro Monat – App, Hosting und laufende Bot-Unterstützung, nur wenn du es willst."),
    S("Gemeinnützige Vereine","50 % auf alle Brandt-Solutions-Angebote, Webseiten und Apps für Vereine 25 € pro Monat Hosting.")]),
  P("Questionnaire Planet","#7dd3fc","Ein paar Fragen beantworten, Tool-Konzept bekommen.",[
    S("Fragebogen","Alles bleibt in deinem Browser – nichts wird gesendet oder gespeichert."),
    S("Ergebnis","Du siehst, welche Stufe zu dir passt: Klein 300 €, Mittel 600 € oder Heavy 2.400 € Ersteinschätzung.")]),
  P("Buchhaltung","#2563eb","Belege sammeln sich unsortiert? Das Tool sortiert, du prüfst nur noch.",[
    S("Problem","Belege, Rechnungen und Zahlungsstände liegen verstreut."),
    S("Lösung","Ein Buchhaltungs-Tool mit klarer Kette: erfassen, zuordnen, offene Posten sehen.")]),
  P("CRM & Kundenakte","#0ea5e9","Kunden- und Projektakten verstreut? Eine Akte pro Kunde, alles an einem Ort.",[
    S("Problem","Notizen, Angebote und Termine sind über Chats und Zettel verteilt."),
    S("Lösung","CRM mit Kundenakte, Pipeline und nächstem Schritt pro Kunde.")]),
  P("Dashboard","#0284c7","Du siehst nicht, wo es klemmt? Das Dashboard zeigt es auf einen Blick.",[
    S("Problem","Zahlen stehen in Tabellen, aber niemand sieht den Stand."),
    S("Lösung","Dashboard aus deinen vorhandenen Daten: Umsatz, offene Angebote, Termine.")]),
  P("Wartung & Termine","#0369a1","Termine und Wartungen werden vergessen? Das Tool erinnert rechtzeitig.",[
    S("Problem","Wartungen und Fristen fallen erst auf, wenn es zu spät ist."),
    S("Lösung","Termin- und Wartungsplanung mit Erinnerung und Cluster nach Ort.")]),
  P("Webseite","#1d4ed8","Keine Webseite oder Anfragen kommen unstrukturiert? Eine Seite, die Anfragen sortiert.",[
    S("Problem","Interessenten finden dich nicht oder schreiben ohne die wichtigen Angaben."),
    S("Lösung","Webseite mit Angebots-Finder und strukturierter Anfrage.")])]},
{id:"coachings",name:"Brandt Coachings",short:"Brandt Coachings",color:"#f5c451",color2:"#ffe9b0",center:[1750,260,-1050],
 desc:"Goldenes Sonnensystem: Brandt Coachings mit allen Speakern als eigenen Planeten – Jim Rohn in der Mitte.",
 planets:[
  P("Jim Rohn","#f5c451","Mitte des goldenen Sonnensystems: persönliche Entwicklung und einfache Disziplinen.",[
    S("Jim Rohn","Persönliche Entwicklung und einfache Disziplinen, jeden Tag wiederholt."),
    S("Tagesaufgabe","Eine kleine Disziplin heute konsequent tun – Fortschritt wird gezählt, ohne Versprechen.")]),
  P("Bob Proctor","#fbbf24","Speaker-Planet im goldenen Sonnensystem.",[S("Bob Proctor","Mindset und Ziele klar ausrichten.")]),
  P("Tony Robbins","#f59e0b","Speaker-Planet im goldenen Sonnensystem.",[S("Tony Robbins","Energie, Zustand und Entscheidungen.")]),
  P("Chase Hughes","#eab308","Speaker-Planet im goldenen Sonnensystem.",[S("Chase Hughes","Verhalten und Kommunikation verstehen.")]),
  P("Sokrates","#fde68a","Speaker-Planet im goldenen Sonnensystem.",[S("Sokrates","Fragen stellen, bis die Wahrheit sichtbar wird.")]),
  P("Hermetik","#d97706","Planet der hermetischen Prinzipien.",[S("Hermetik","Prinzipien wie Ursache und Wirkung im Alltag anwenden.")]),
  P("Leon Hendrix","#facc15","Speaker- und Musik-Planet.",[S("Leon Hendrix","Musik, Ausdruck und kreative Kraft.")]),
  P("Dr. Tara Swart","#fde047","Speaker-Planet im goldenen Sonnensystem.",[S("Dr. Tara Swart","Gehirn, Fokus und Veränderung.")]),
  P("Edward Huber","#eab308","Speaker-Planet im goldenen Sonnensystem.",[S("Edward Huber","Station auf dem Coaching-Planeten – Inhalte werden persönlich abgestimmt.")]),
  P("Zoom Intro Planet","#fbbf24","Wöchentlicher kostenloser Zoom-Call für neue Leute.",[
    S("Zoom Intro","Jede Woche kostenlos: Community kennenlernen, Fragen stellen, Coachings erleben. Zoom-Link wird persönlich abgestimmt."),
    S("Kontakt","Nachricht kopieren und direkt an uns schicken – wir melden uns persönlich zurück.")]),
  P("Programme Planet","#f59e0b","Monatliche Programme mit Begleitung.",[
    S("Coaching-Programm","200 € pro Monat – persönliche Entwicklung und Geschäftsaufbau mit laufender Begleitung."),
    S("Intensiv-Programm","400 € pro Monat – die intensivere Begleitung, enger dran.")]),
  P("Composer Planet","#eab308","Beat-Studio zum Ausprobieren: Rhythmus bauen, Melodie spielen.",[
    S("Beat-Studio","16-Schritt-Sequenzer und Melodie-Pads – lokal im Browser, kein Upload."),
    S("Leon Hendrix","Musik-Station auf dem Composer-Planeten.")]),
  P("Abundance Planet","#fde68a","Dankbarkeit, Wachstum und Großzügigkeit – ohne Versprechen.",[
    S("Abundance Talk","Gespräche und Übungen zu Fülle-Denken, ohne Manifestations- oder Finanzversprechen.")])]},
{id:"universal",name:"Universal Solutions",short:"Universal Solutions",color:"#a855f7",color2:"#f5c451",center:[0,420,-2250],
 desc:"Lila-goldenes Licht in der Mitte des Universums: Universal Solutions mit Business-Tools, Franchising und Business-Lösungen.",
 planets:[
  P("Business-Tools","#a855f7","Angebot 01: Dein Tool, passend zu deiner Branche.",[
    S("Business-Tools","Business-Tools für größere Unternehmen, mit klarer Angebotsstruktur."),
    S("Live-Analyse","Kostenloses Showcase-Tool: In wenigen Schritten vom Problem zur Lösung – Umfang wird persönlich abgestimmt.")]),
  P("Franchising","#c084fc","Angebot 02: Franchising für Unternehmen.",[
    S("Franchising","Franchising gehört zum Angebot von Universal Solutions für größere Unternehmen."),
    S("Modell","Wie das Franchising-Modell konkret aussieht, wird persönlich abgestimmt.")]),
  P("Hotel-Komplettbuchung","#9333ea","Angebot 03: Hotel-Komplettbuchung für deine Gruppe.",[
    S("Hotel-Komplettbuchung","Hotel-Komplettbuchung für Gruppen mit etwa 100 Personen."),
    S("Details","Gruppengröße, Zeitraum und Ort werden persönlich abgestimmt.")]),
  P("Seminarräume","#d8b4fe","Angebot 04: Der passende Raum für dein Seminar.",[
    S("Seminarräume","Seminarräume für deine Veranstaltung."),
    S("Details","Personenzahl, Termin und Ort werden persönlich abgestimmt.")]),
  P("Einzelsessions","#7e22ce","Angebot 05: Einzelsessions, persönlich und gezielt.",[
    S("Einzelsessions","Einzelne Sessions, persönlich und gezielt."),
    S("Details","Inhalt, Format und Dauer werden persönlich abgestimmt.")]),
  P("Viva-Coaching","#e9d5ff","Partner-Planet: In Zusammenarbeit mit Viva-Coaching.",[
    S("Viva-Coaching","Universal Solutions arbeitet mit Viva-Coaching zusammen. Viva-Coaching ist ein eigenständiger Partner und kein Teil von Universal Solutions."),
    S("Kontakt","Nachricht kopieren und direkt an uns schicken – wir melden uns persönlich zurück.")])]},
{id:"weltvision",name:"welTVision",short:"welTVision",color:"#34d399",color2:"#a7f3d0",center:[-2650,620,-2750],
 desc:"Grün verwobenes Sonnensystem: Verlag & Medienportal – der positive Blick auf die Welt, Kopf, Herz und Hand. Jedes Format ein eigener Planet.",
 planets:[
  P("AUF!tauen","#34d399","Format-Planet von welTVision.",[S("AUF!tauen","Eigenes Format, eigener Planet im grünen Sonnensystem.")]),
  P("AUF!leuchten","#10b981","Format-Planet von welTVision.",[S("AUF!leuchten","Eigenes Format, eigener Planet im grünen Sonnensystem.")]),
  P("RealTalk","#059669","Format-Planet von welTVision.",[S("RealTalk","Eigenes Format, eigener Planet im grünen Sonnensystem.")]),
  P("Show!UP","#6ee7b7","Format-Planet von welTVision.",[S("Show!UP","Eigenes Format, eigener Planet im grünen Sonnensystem.")]),
  P("Blitz!Licht","#a7f3d0","Format-Planet von welTVision.",[S("Blitz!Licht","Eigenes Format, eigener Planet im grünen Sonnensystem.")]),
  P("Up!Date","#2dd4bf","Format-Planet von welTVision.",[S("Up!Date","Eigenes Format, eigener Planet im grünen Sonnensystem.")]),
  P("Xchange","#14b8a6","Format-Planet von welTVision.",[S("Xchange","Eigenes Format, eigener Planet im grünen Sonnensystem.")]),
  P("Aufstand der Jugend","#22c55e","Film von welTVision.",[S("Aufstand der Jugend","Werk von welTVision: der Film als eigener Planet.")]),
  P("Bildungsgang","#4ade80","Dokumentation von welTVision.",[S("Bildungsgang","Werk von welTVision: die Dokumentation als eigener Planet.")]),
  P("Märchen aus Flowtopia","#86efac","Werk von welTVision.",[S("Märchen aus Flowtopia","Werk von welTVision als eigener Planet.")]),
  P("Simon Cordier","#10b981","Eigener Planet direkt neben welTVision.",[
    S("Simon Cordier","Ansprechbar auf seinem Planeten neben dem welTVision-Sonnensystem."),
    S("welTVision besuchen","Nur per Tap: weltvision.org öffnen.","https://weltvision.org")]),
  P("Lichtfee & Doris Meyer","#6ee7b7","Stationen im grünen Sonnensystem.",[
    S("Die Lichtfee","Begleiterin im welTVision-Sonnensystem."),
    S("Doris Meyer","Ansprechbare Station im grünen Sonnensystem.")])]},
{id:"doris",name:"Doris Galaxie",short:"Doris Galaxy",color:"#f0abfc",center:[-1250,-700,-3350],
 desc:"Vision & Flow Coaching: Räume, in denen Menschen in ihren Flow kommen.",
 planets:[
  P("Vision Planet","#f0abfc","Vision klären und sichtbar machen.",[S("Vision & Flow","Coaching, Moderation und kreative Begleitung.")]),
  P("Flow Planet","#e879f9","Ankommen, Warm-ups und Flow-Momente für Gruppen und Events.",[S("Flowjobs","Entrance und Warm-ups, die Menschen in einen spürbaren Flow bringen.")]),
  P("Buchung Planet","#d946ef","Coaching pur oder mit Medien-Integration buchen.",[S("Anfrage","Preise und Formate werden persönlich abgestimmt. Nachricht kopieren und direkt an uns schicken – wir melden uns persönlich zurück.")])]},
{id:"truestory",name:"True Story Galaxy",short:"True Story",color:"#fb923c",center:[1250,-700,-3350],
 desc:"Echte Geschichten aufbereiten, filmen und als Serie erzählen.",
 planets:[
  P("Story Planet","#fb923c","Geschichten finden und strukturieren.",[S("True Story","Aus Erlebnissen wird eine erzählbare Geschichte.")]),
  P("Serie Planet","#f97316","Episoden, Storyboards und Social-Ableger.",[S("Serie","Storyboard, Dreh und Schnitt als zusammenhängende Serie.")]),
  P("Film Planet","#fdba74","Prozess filmen statt nur Ergebnis zeigen.",[S("Produktion","Video, Foto und Storyboard – Rechte und Einwilligungen vorher klären.")])]},
{id:"dip",name:"DIP Galaxy",short:"DIP-Partei",color:"#f8fafc",color2:"#ffffff",center:[2850,760,-2900],
 desc:"Weißes DIP-Universum: Man sieht nur Sterne, aber es leuchtet hell – weiß verwoben.",
 planets:[
  P("DIP Planet","#f8fafc","Mission DIP und die nächsten Schritte.",[S("Mission DIP","Stand, Fristen und nächster Schritt – Details intern.")]),
  P("Schloss Bellevue","#e2e8f0","Das Ziel im Blick behalten.",[S("Schloss Bellevue","Mission DIP / Schloss Bellevue als stehendes Thema.")]),
  P("Mitglieder Planet","#cbd5e1","Mitgliedschaft und Versammlung.",[S("Mitglieder","Aufnahmeanträge und Mitgliederversammlung – Termine intern abstimmen.")])]},
{id:"spiel",name:"Spielgalaxie",short:"Spielgalaxie",color:"#a78bfa",center:[-3050,-320,-1050],
 desc:"Universal: ein persistentes Spieluniversum über Epochen – Steinzeit bis Weltraum.",
 planets:[
  P("Universal","#a78bfa","Das Spiel starten – nur per Tap.",[
    S("Universal spielen","Aktuelle Version im Browser öffnen.","https://rob088.github.io/universal/")]),
  P("Steinzeit","#8b5cf6","Siedlung aufbauen, Ressourcen sammeln, Epoche aufsteigen.",[S("Steinzeit","Strategie und Stadtbau von der Vorzeit an.")]),
  P("Athen","#7c3aed","Antike Stadt mit Akropolis und Missionen.",[S("Athen","Antikes Abenteuer mit echten Charakteren.")]),
  P("Heidelberg","#6d28d9","Moderne Erde: Altstadt, Neckar und Weihnachtsmarkt.",[S("Heidelberg","Die moderne Welt des Universums.")]),
  P("Weltraum","#5b21b6","Raumschiff fliegen, Planeten ansteuern, an Bord gehen.",[S("Weltraum","Fliegen, landen und die Galaxien von innen erleben.")])]},
{id:"hotel",name:"Hotel-Events · Neue Welt",short:"Hotel-Events",color:"#fda4af",center:[3050,-220,-1350],
 desc:"Hotel-Events mit der Neuen Welt – Begegnung, Bühne und Gemeinschaft.",
 planets:[
  P("Neue Welt Planet","#fda4af","Das Event-Konzept der Neuen Welt.",[S("Neue Welt","Termine folgen – noch keine Daten oder Preise veröffentlicht.")]),
  P("Hotel Planet","#fb7185","Events im Hotel: Ankommen und Zusammenkommen.",[S("Hotel-Events","Termine folgen.")]),
  P("Bühne Planet","#f43f5e","Talks, Hot Seats und offene Bühne.",[S("Bühne","Formate werden mit den Terminen bekannt gegeben.")])]},
{id:"deine",name:"Deine Galaxie?",short:"Deine Galaxie?",color:"#67e8f9",center:[0,-1050,-4350],
 desc:"Reservierte Galaxie für Partner, die ins Konzept passen – wie Vanya: eigene Galaxie, eigene Planeten.",
 planets:[
  P("Deine Galaxie","#67e8f9","Hier könnte deine Galaxie entstehen.",[
    S("Eigene Galaxie","Du füllst sie mit deinen Planeten: Angebote, Inhalte, Community."),
    S("Beispiel Vanya","Vanya the Holist könnte hier ihre eigene Galaxie mit eigenen Planeten bekommen."),
    S("Interesse?","Nachricht kopieren und direkt an uns schicken – wir melden uns persönlich zurück.")]),
  P("Partner Planet","#22d3ee","So wächst das Universum: Galaxie für Galaxie.",[S("Partner werden","Wenn du ins Konzept passt, bauen wir deine Galaxie mit dir.")])]}
];

// ---------- Charaktere (eigene gezeichnete Figuren, Universal-Farben/Props) ----------
window.CHARACTERS=[
{id:"eric",name:"Magic Eric",color:"#312e81",accent:"#f5c451",hair:"#2b2118",prop:"staff",ability:"Arcane Conduit · Goldstab"},
{id:"christine",name:"Christine Fee",color:"#0f766e",accent:"#99f6e4",hair:"#3b2a1a",prop:"cape",ability:"Aether Bloom · Umhang"},
{id:"robinhood",name:"Robin Hood",color:"#14532d",accent:"#86efac",hair:"#4a3220",prop:"wings",ability:"Gale Dash · Flügel"},
{id:"doris",name:"Doris",color:"#57534e",accent:"#f0abfc",hair:"#6b6259",prop:"rod",ability:"Tectonic Anchor · Stab"},
{id:"simon",name:"Simon",color:"#0284c7",accent:"#bae6fd",hair:"#2b2118",prop:"bow",ability:"Harmonic Volley · Bogen"},
{id:"siva",name:"Siva",color:"#7e22ce",accent:"#e9d5ff",hair:"#1f1630",prop:"frame",ability:"Chakra Nova · Rahmen"},
{id:"maya",name:"Maya",color:"#f8fafc",accent:"#f5c451",hair:"#e8c877",prop:"elements",ability:"Herrin der 4 Elemente"},
{id:"robin",name:"Robin",color:"#1e3a8a",accent:"#991b1b",hair:"#d9b96a",prop:"suit",ability:"Navy-Anzug · Pilot"},
{id:"custom",name:"Eigener Charakter",color:"#38bdf8",accent:"#f5c451",hair:"#4a3220",prop:"star",ability:"Farbe selbst wählen"}];
// ---------- Crews ----------
window.CREWS=[
{id:"weltvision",name:"welTVision Crew",galaxy:"weltvision",color:"#34d399",members:["simon","christine","maya"],desc:"Grün verwoben: Formate, Film und positiver Blick."},
{id:"dip",name:"DIP Crew",galaxy:"dip",color:"#f8fafc",members:["robin","siva","doris"],desc:"Weiß und hell: Mission DIP gemeinsam tragen."},
{id:"brandt",name:"Brandt Solutions Crew",galaxy:"brandt",color:"#38bdf8",members:["robin","simon","eric"],desc:"Blau: Tools bauen, die Schwierigkeiten lösen."},
{id:"coachings",name:"Brandt Coachings Crew",galaxy:"coachings",color:"#f5c451",members:["maya","christine","robin"],desc:"Gold: Speaker, Disziplinen und Wachstum."},
{id:"doris",name:"Doris Crew",galaxy:"doris",color:"#f0abfc",members:["doris","maya","christine"],desc:"Vision & Flow: Räume, in denen Menschen ankommen."},
{id:"truestory",name:"True Story Crew",galaxy:"truestory",color:"#fb923c",members:["simon","robinhood","maya"],desc:"Echte Geschichten finden, filmen, erzählen."},
{id:"own",name:"Select your own crew",galaxy:null,color:"#a78bfa",members:[],desc:"Stelle deine eigene Crew zusammen und gib ihr einen Namen."}];
// ---------- Genau sechs Stationen pro Planet ----------
(function(){
const CONTACT="Nachricht kopieren und direkt an uns schicken – wir melden uns persönlich zurück.";
const fill=(g,p)=>[
 S("Willkommen","Willkommen auf "+p.name+" im Sonnensystem "+g.short+". "+p.desc),
 S("Thema","Hier geht es um: "+p.desc+" Laufe zu den Stationen und tippe sie an oder drücke E."),
 S("Ablauf","Ansehen, Fragen klären, nächsten Schritt gemeinsam festlegen – du behältst bei jedem Schritt die Entscheidung."),
 S("Crew","Deine Crew begleitet dich auf diesem Planeten. Ansprechpartner und Details werden persönlich abgestimmt."),
 S("Weiter entdecken","Fliege weiter zu den anderen Planeten von "+g.short+" oder wähle unten ein anderes Sonnensystem."),
 S("Anfrage",CONTACT)];
window.GALAXIES.forEach(g=>g.planets.forEach(p=>{
 const have=p.stations.slice(0,6),titles=new Set(have.map(s=>s.title));
 for(const s of fill(g,p)){if(have.length>=6)break;if(!titles.has(s.title)){have.push(s);titles.add(s.title);}}
 while(have.length<6)have.push(S("Station "+(have.length+1),p.desc+" "+CONTACT));
 p.stations=have.slice(0,6);
}));
})();
