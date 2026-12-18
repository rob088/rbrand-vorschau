
// Galaxy Two v7.2 (lokaler Entwurf) – Green Earth Holding & Maya Devi Holding als eigene Sonnensysteme,
// gleiches Zoom-und-Lande-Konzept wie Spotify, Apple & Co. Die eigenständigen Seiten bleiben live und sind
// per Landewahl „Direkt zur Webseite“ bzw. Station „Webseite öffnen“ verlinkt. Inhalte aus den Holding-Entwürfen (18.12.2026).
(function(){
'use strict';
const GAL=window.GALAXIES; if(!Array.isArray(GAL))return;
const GE='https://rob088.github.io/green-earth-holding/';
const MD='https://rob088.github.io/maya-devi-holding/';
const OPEN='Webseite per Tap öffnen – öffnet in einem neuen Tab. Die eigenständige Seite bleibt bestehen.';
function st(title,text,link){return {title,text,link:link||null,tool:null};}
function planet(name,color,desc,galName,url,extra){
 const s=[st('Willkommen','Willkommen auf '+name+' im Sonnensystem '+galName+'. '+desc)];
 s.push(st('Eigenständige Seite',OPEN,url));
 (extra||[]).forEach(x=>s.push(st(x[0],x[1],x[2])));
 s.push(st('Orientierung','Du erkundest diesen Planeten frei zu Fuß. Laufe zu den Stationen und tippe sie an oder drücke E.'));
 s.push(st('Weiter entdecken','Fliege weiter zu den anderen Planeten von '+galName+' oder wähle unten eine andere Galaxie.'));
 s.push(st('Notiz & Anfrage','Notiz schreiben und kopieren – Nachricht kopieren und direkt an uns schicken, wir melden uns persönlich zurück.',null));
 s[s.length-1].tool='note';
 return {name,color,desc,stations:s};
}
const PH='Platzhalter – Inhalte folgen nach Abstimmung.';
const ge=[
 planet('Green Earth Holding','#46d68c','Zentrum der Green-Earth-Galaxie: Hauptuniversum im Galaxie-Design, das Internet planetarisch dargestellt. Die Holding ist die Sonne im Zentrum, ihre Tochter-Universen kreisen als Planeten darum. Konzept: Lara Fuchs.','Green Earth Holding',GE,
   [['Tochter-Universen','Talentschmiede · Green Earth Furniture · Green Earth Limited International · Green Earth Housing · Green Earth Living · Green Earth Crypto · Green Earth Students · Green Earth Records · Green Earth Education · Green Earth Products.'],
    ['Galaxie-Ansicht','Die interaktive Galaxie der Green Earth Holding: Planet antippen = heranzoomen, noch einmal antippen = Unterseite.',GE+'galaxie.html']]),
 planet('Talentschmiede','#f2b544',PH,'Green Earth Holding',GE+'universes/talentschmiede.html'),
 planet('Green Earth Furniture','#c98b5a',PH,'Green Earth Holding',GE+'universes/green-earth-furniture.html'),
 planet('Green Earth Limited International','#3aa7e0','Urlaubsretreats, Airbnb und Yachting.','Green Earth Holding',GE+'universes/green-earth-limited-international.html',[['Angebote','Urlaubsretreats · Airbnb · Yachting.']]),
 planet('Green Earth Housing','#8f7cf0',PH+' Eng verzahnt mit Green Earth Living.','Green Earth Holding',GE+'universes/green-earth-housing.html'),
 planet('Green Earth Living','#2fbf71','Untertochter der Green Earth Holding, eng verzahnt mit Green Earth Housing. Hier liegen die Village-Konzepte und das Mikrohaus-Konzept.','Green Earth Holding',GE+'universes/green-earth-living.html',
   [['Village-Konzepte','Neue Welt · Your Village · Family Village – Villages als Konzepte unter Green Earth Living.'],
    ['Beteiligung / Nutzung (Konzept)','Investieren für 200.000 € oder Mieten für 800 €. Konzept-Vorstellung – keine Zahlungs- oder Investitionsabwicklung hier. Bedingungen: offen.'],
    ['Mikrohaus-Konzept','Grundstück spenden, darauf ein Mikrohaus bauen: für 2.500 € oder 2.000 € bei Eigenarbeit (Konzept). Bedingungen: offen.']]),
 planet('Green Earth Crypto','#f06aa8','Eigene Blockchain mit dem Green Earth Coin.','Green Earth Holding',GE+'universes/green-earth-crypto.html'),
 planet('Green Earth Students','#5ad1c9',PH,'Green Earth Holding',GE+'universes/green-earth-students.html'),
 planet('Green Earth Records','#e0556b','Mit eigenem Label.','Green Earth Holding',GE+'universes/green-earth-records.html'),
 planet('Green Earth Education','#4f8df5','Mit Kindergärten und Schulen.','Green Earth Holding',GE+'universes/green-earth-education.html'),
 planet('Green Earth Products','#a6c94a','„Von Holz bis Stolz“ (Wortlaut aus dem Pitch).','Green Earth Holding',GE+'universes/green-earth-products.html')
];
const md=[
 planet('Maya Devi Holding','#8ec5ff','Zentrum der Maya-Devi-Galaxie (Shiva). Eine Holding. Fünf Säulen. Ein Ökosystem. MyWorld, internationale Personalvermittlung, Zeitarbeit mit Springer-Pool-App, R.Brandt Solutions und Ultimate Solutions / Universal Solutions – verbunden über Universal Coin und MyWorld Coin.','Maya Devi Holding',MD,
   [['Fünf Säulen','01 MyWorld · 02 Internationale Personalvermittlung · 03 Zeitarbeit mit Springer-Pool-App · 04 R.Brandt Solutions · 05 Ultimate Solutions / Universal Solutions (optional, perspektivisch).'],
    ['Coin-Ebene','Universal Coin und MyWorld Coin – das Coin-Ökosystem der Maya Devi Holding.',MD+'index.html#coins'],
    ['Galaxie-Ansicht','Die Maya Devi Holding als Galaxie erkunden.',MD+'galaxie.html']]),
 planet('MyWorld','#ffffff','Säule 01: MyWorld mit My Chat und My Business unter einem Dach.','Maya Devi Holding',MD+'index.html#myworld',[['My Chat & My Business','My Chat und My Business sind Teil von MyWorld.']]),
 planet('Internationale Personalvermittlung','#8ec5ff','Säule 02 · Deutschland: Vermittlung von Fachkräften aus aller Welt (u. a. Polen und weiteres Ausland, inklusive Einfliegen) – Komplettpaket mit Wohnung, Arbeit und Anerkennung, dazu B1-Sprachschulung vor Ort oder online.','Maya Devi Holding',MD+'index.html#personal'),
 planet('Zeitarbeit mit Springer-Pool-App','#5b8def','Säule 03: Eingeflogene Fachkräfte; Krankenhäuser und Pflegedienste melden kurzfristigen Bedarf nach dem Uber-Prinzip. Schicht bestellen → annehmen oder automatisch weiter an die nächste verfügbare Kraft. Voll automatisiert, günstig, kleine Provision.','Maya Devi Holding',MD+'index.html#zeitarbeit'),
 planet('R.Brandt Solutions (Holding)','#c9a961','Säule 04: Strategic Brand & Business Development. Aufnahme in die Holding.','Maya Devi Holding',MD+'index.html#rbrandt'),
 planet('Ultimate / Universal Solutions','#a9b8d6','Säule 05 · optional: Optional / perspektivisch ebenfalls für die Aufnahme in die Holding vorgesehen.','Maya Devi Holding',MD+'index.html#solutions'),
 planet('Universal Coin','#e2cf9a','Coin-Ebene der Maya Devi Holding.','Maya Devi Holding',MD+'index.html#coins'),
 planet('MyWorld Coin','#f5e6b8','Coin-Ebene der Maya Devi Holding.','Maya Devi Holding',MD+'index.html#coins')
];
if(!GAL.some(g=>g.id==='greenearth'))GAL.push({id:'greenearth',name:'Green Earth Holding',short:'Green Earth Holding',color:'#46d68c',color2:'#b8f0c8',center:[-5200,2700,-9400],
 desc:'Grünes Sonnensystem: Green Earth Holding als Hauptuniversum mit ihren Tochter-Universen. Eigenständige Seite: rob088.github.io/green-earth-holding.',planets:ge,holdingUrl:GE});
if(!GAL.some(g=>g.id==='mayadevi'))GAL.push({id:'mayadevi',name:'Maya Devi Holding',short:'Maya Devi Holding',color:'#8ec5ff',color2:'#c9a961',center:[5200,2700,-9400],
 desc:'Blau-goldenes Sonnensystem: Maya Devi Holding (Shiva) mit fünf Säulen und Coin-Ebene. Eigenständige Seite: rob088.github.io/maya-devi-holding.',planets:md,holdingUrl:MD});
})();
