// Universal Solutions – Galaxien anfliegen. Eigene Canvas-Engine, keine Abhängigkeiten.
// Steuerung wie Free Flight: WASD/Pfeile, Joystick, E landen/reden, T abheben, V Ansicht.
'use strict';
const REDUCED_W=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const BUILD='Build 2027-01-02 · Galaxy Two v7.4 · VR/AR';
const $=s=>document.querySelector(s);
const canvas=$('#sky'),ctx=canvas.getContext('2d');
const coarse=matchMedia('(pointer:coarse)').matches;
const finePointer=matchMedia('(pointer:fine)').matches;
// Desktop (feiner Zeiger/Maus) nie in Lite zwingen – auch nicht bei kleinem Fenster.
const lite=new URLSearchParams(location.search).has('lite')||(coarse&&!finePointer);
let desktop=false;
function markDesktop(){desktop=finePointer&&innerWidth>=1024;document.body.classList.toggle('desktop',desktop);}
if(coarse)document.body.classList.add('coarse');
markDesktop();
$('#build').textContent=BUILD+(lite?' · Lite':'');
let W=0,H=0,DPR=1;
function resize(){markDesktop();DPR=Math.min(devicePixelRatio||1,lite?1.2:1.5);
 // Canvas-Pixel sinnvoll deckeln (sehr große/4K-Fenster bleiben flüssig)
 W=innerWidth;H=innerHeight;if(typeof updateGalNavHint==='function')updateGalNavHint();
 while(W*H*DPR*DPR>5200000&&DPR>1)DPR-=0.1;canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);}
let resizeT=0;
addEventListener('resize',()=>{clearTimeout(resizeT);resizeT=setTimeout(resize,60);resize();});resize();
addEventListener('orientationchange',()=>setTimeout(resize,120));

function placePlanet(p){const g=p.galaxy;p.pos[0]=g.center[0]+Math.cos(p.angle)*p.orbitR;p.pos[1]=g.center[1]+p.yOff+Math.sin(p.angle*2)*10;p.pos[2]=g.center[2]+Math.sin(p.angle)*p.orbitR*0.82;}
// ---------- Welt aus Daten ----------
const GAL=window.GALAXIES;
const planets=[];
GAL.forEach((g,gi)=>{
const existingCount=g.planets.filter(p=>!p.infoOnly).length;
const step=existingCount>8?64:92;
g.planets.forEach((p,pi)=>{
p.galaxy=g;p.orbitR=215+pi*step;p.angle=(pi/Math.max(1,existingCount))*Math.PI*2+gi*0.7;
p.orbitSpeed=0.014/(1+pi*0.35);p.yOff=((pi%3)-1)*26;
p.pos=[0,0,0];placePlanet(p);
p.r=pi===0?44:30+(pi%3)*5;p.ring=(pi%3===1);p.seed=gi*31+pi*7+3;
if(p.infoOnly){p.angle=p.initialAngle;p.yOff=p.initialY;p.r=20;p.ring=true;placePlanet(p);}
planets.push(p);
});
g.maxOrbit=215+(existingCount-1)*step;
// Spiral-Nebelpartikel
g.nebula=[];const n=g.id==='dip'?(lite?520:980):(lite?260:520);let s=gi*977+13;
const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
for(let i=0;i<n;i++){const arm=i%3,t=Math.pow(rnd(),0.65),ang=arm*2.094+t*4.4+(rnd()-0.5)*0.55,rad=40+t*(g.maxOrbit+190);
g.nebula.push([g.center[0]+Math.cos(ang)*rad,g.center[1]+(rnd()-0.5)*40*(1-t*0.6),g.center[2]+Math.sin(ang)*rad*0.82,1.2+rnd()*3.2*(1-t*0.5),0.25+rnd()*0.75,(g.color2&&i%3===0)?g.color2:g.color]);}
});
// Sterne (fern, relativ zur Kamera gekachelt)
const stars=[];{let s=4242;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
for(let i=0;i<(lite?420:800);i++)stars.push([(rnd()-0.5)*6000,(rnd()-0.5)*3600,(rnd()-0.5)*6000,0.6+rnd()*1.7]);}

// ---------- Zustand ----------
const ship={pos:[0,520,2750],yaw:0,pitch:-0.08,roll:0,speed:0,throttle:0,turnVel:0,pitchVel:0};
let mode='space'; // space | landing | surface
let view=1; // 0 Cockpit, 1 Schiff (sichtbares Raumschiff), 2 Übersicht
const VIEWNAMES=['Cockpit','Schiff','Übersicht'];
let target=null; // {kind:'planet'|'galaxy',ref,pos,name}
let nearPlanet=null,currentPlanet=null,landT=0;
const player={x:-880,z:0,depth:0,vy:0,jumpY:0,dir:1,walk:0,hero:0,pulse:0,camX:-880,camZ:0};
const CHARS=window.CHARACTERS||[];
let sel={charId:'robin',customColor:'#38bdf8',customAccent:'#f5c451'};
let hadSaved=false;
try{const raw=localStorage.getItem('galaxyTwoSel')||localStorage.getItem('galaxyOneSel');if(raw){sel=Object.assign(sel,JSON.parse(raw));hadSaved=true;}}catch(err){}
function curChar(){const c=CHARS.find(x=>x.id===sel.charId)||CHARS[0];return c.id==='custom'?Object.assign({},c,{color:sel.customColor,accent:sel.customAccent,name:'Eigener Charakter'}):c;}
function saveSel(){try{localStorage.setItem('galaxyTwoSel',JSON.stringify({charId:sel.charId,customColor:sel.customColor,customAccent:sel.customAccent}));}catch(err){}}
let setupOpen=false;
const keys={};let joyX=0,joyY=0,dragDX=0,dragDY=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function fmtDist(d){return Number.isFinite(d)&&d>=0&&d<1e8?Math.round(d)+' m':'–';}
function toast(t){const el=$('#toast');el.textContent=t;el.style.opacity=1;clearTimeout(toast._t);toast._t=setTimeout(()=>el.style.opacity=0,2600);}

// ---------- HUD aufbauen ----------
$('#legend').innerHTML=GAL.map(g=>`<div style="color:${g.color}"><i style="background:${g.color}"></i><span>${g.short}</span></div>`).join('');
$('#galNav').innerHTML=GAL.map((g,i)=>`<button type="button" data-gal="${i}" style="color:${g.color}"><i style="background:${g.color};color:${g.color}"></i>${g.short}</button>`).join('');
$('#galNav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)flyToGalaxy(GAL[+b.dataset.gal]);});
// Scroll-Hinweis: Pfeil rechts, solange rechts noch Galaxien warten (alle 20 per Scroll erreichbar)
function updateGalNavHint(){const nav=$('#galNav'),hint=$('#galNavHint');if(!nav||!hint)return;
const max=(nav.scrollWidth||0)-(nav.clientWidth||0),left=nav.scrollLeft||0;
hint.classList.toggle('off',!(max>8&&left<max-8));}
{const nav=$('#galNav'),hint=$('#galNavHint');
if(nav&&nav.addEventListener)nav.addEventListener('scroll',updateGalNavHint,{passive:true});
if(hint)hint.onclick=()=>{if(nav&&nav.scrollBy)nav.scrollBy({left:Math.max(240,(nav.clientWidth||600)*0.6),behavior:'smooth'});};
updateGalNavHint();setTimeout(updateGalNavHint,350);}
function flyToGalaxy(g){if(mode==='surface')takeoff();target={kind:'galaxy',ref:g,pos:g.center,name:g.name};toast('Autopilot ins Sonnensystem: '+g.name+' – Planet antippen zum Landen');}
let autoLand=null,warpOn=false;
function openInfoPlanet(p){
if(mode==='landing')return;
if(mode==='surface')takeoff();
target=null;autoLand=null;warpOn=false;document.body.classList.remove('warp');
ship.speed=0;ship.throttle=0;wheelBoost=0;
openStation(p,p.stations[0]);
}
function flyToPlanet(p){if(p&&p.infoOnly){openInfoPlanet(p);return;}if(mode==='surface')takeoff();target={kind:'planet',ref:p,pos:p.pos,name:p.name};autoLand=p;toast('Autopilot: '+p.name+' ('+p.galaxy.name+') – Landung folgt automatisch');}

// Listen-Ansicht
function buildList(){
$('#listPanel .body').innerHTML=GAL.map(g=>`<div class="listGal"><h3 style="color:${g.color}">${g.short}</h3><p class="sub">${g.desc}</p>`+
g.planets.map(p=>`<button type="button" data-planet="${planets.indexOf(p)}"><b>${p.name}</b> <span>– ${p.desc}</span><br><span>Stationen: ${p.stations.map(s=>s.title).join(' · ')}</span></button>`).join('')+'</div>').join('');
}
buildList();
$('#listBtn').onclick=()=>{$('#listPanel').hidden=false;};
$('#listPanel .close').onclick=()=>{$('#listPanel').hidden=true;};
$('#listPanel .body').addEventListener('click',e=>{const b=e.target.closest('button[data-planet]');if(!b)return;$('#listPanel').hidden=true;flyToPlanet(planets[+b.dataset.planet]);});
$('#planetPanel .close').onclick=()=>{$('#planetPanel').hidden=true;musicDuck(false);};

// ---------- Stationen-Panel + Finder + Anfrage ----------
const PROBLEMS=[['Belege und Buchhaltung unsortiert','Buchhaltung'],['Angebote dauern zu lange','Tool Planet'],['Kunden- und Projektakten verstreut','CRM & Kundenakte'],['Termine oder Wartungen werden vergessen','Wartung & Termine'],['Anfragen kommen unstrukturiert rein','Webseite'],['Keine Webseite oder kaum Sichtbarkeit','Webseite'],['Team- und Urlaubsplanung ist Chaos','Dashboard']];
const SPEAKER_THEMES={'Jim Rohn':'einfache Disziplinen, jeden Tag wiederholt','Bob Proctor':'Mindset und klare Ziele','Tony Robbins':'Energie, Zustand und Entscheidungen','Chase Hughes':'Verhalten und Kommunikation verstehen','Sokrates':'Fragen stellen, bis die Wahrheit sichtbar wird','Hermetik':'Ursache und Wirkung im Alltag','Leon Hendrix':'Musik, Ausdruck und kreative Kraft','Dr. Tara Swart':'Gehirn, Fokus und Veränderung','Edward Huber':'persönlich abgestimmte nächste Schritte'};
function escHtml(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
function loadDrafts(key){try{const d=JSON.parse(localStorage.getItem(key+':drafts')||'[]');if(Array.isArray(d))return d;}catch(e){}
try{const old=localStorage.getItem(key);if(old)return[{title:(old.split('\n')[0]||'').replace(/^# /,''),text:old.split('\n').slice(1).join('\n'),updated:Date.now()}];}catch(e){}return[];}
function miniTool(p,st){
if(!st.tool)return '';
const key='galaxyTwo:'+p.galaxy.id+':'+p.name+':'+st.tool;
let saved='';try{saved=localStorage.getItem(key)||'';}catch(e){}
const esc=escHtml;
if(st.tool==='speaker'){const name=st.speaker||p.name;const theme=SPEAKER_THEMES[name]||'persönliche Entwicklung';
let prog={count:0,last:''};try{prog=Object.assign(prog,JSON.parse(localStorage.getItem('galaxyTwo:speaker:'+name)||'{}'));}catch(e){}
const today=new Date().toISOString().slice(0,10);
return `<div class="station mini speaker"><h3>${name} spricht mit dir</h3><p class="sub">Thema: ${theme}. Eigene kurze Worte, keine Zitate, keine Versprechen.</p>
<p><button type="button" class="copyBtn dlgQ" data-q="0">Womit fange ich heute an?</button></p>
<p><button type="button" class="copyBtn dlgQ" data-q="1">Wie bleibe ich dran, wenn es schwer wird?</button></p>
<p><button type="button" class="copyBtn dlgQ" data-q="2">Was ist meine Tagesaufgabe?</button></p>
<p id="dlgAnswer" class="dlgAnswer">${name} wartet auf deine Frage.</p>
<p><button type="button" class="tapBtn" id="dlgTask" ${prog.last===today?'disabled':''}>${prog.last===today?'Tagesaufgabe heute erledigt':'Tagesaufgabe erledigt'}</button></p>
<p class="sub" id="dlgProgress">Fortschritt: ${prog.count} Tagesaufgabe(n) erledigt – lokal gespeichert.</p></div>`;}
if(st.tool==='doc'){const drafts=loadDrafts(key);const cur=drafts[0]||{title:'',text:''};
return `<div class="station mini"><h3>Neues Dokument & Drafts</h3>
<p><button type="button" class="tapBtn" id="draftNew">Neues Dokument</button></p>
<div id="draftList">${drafts.length?drafts.map((d,i)=>`<p class="draftRow"><button type="button" class="copyBtn draftOpen" data-i="${i}">${esc(d.title||'Ohne Titel')}</button> <button type="button" class="copyBtn draftDel" data-i="${i}">Löschen</button></p>`).join(''):'<p class="sub">Noch keine Drafts – erstelle dein erstes Dokument.</p>'}</div>
<input id="miniTitle" placeholder="Titel" value="${esc(cur.title||'')}"><textarea id="miniText" rows="7" placeholder="Text schreiben …">${esc(cur.text||'')}</textarea>
<p><button type="button" class="copyBtn" id="miniSave">Draft lokal speichern</button> <button type="button" class="copyBtn" id="miniDown">Als .txt herunterladen</button> <button type="button" class="copyBtn" id="miniCopy">Kopieren</button></p>
<p class="sub">Mehrere Drafts bleiben lokal in deinem Browser.</p></div>`;}
if(st.tool==='sheet'){const rows=(saved||'Name,Wert\nBeispiel,42\n,\n,').split('\n');let cells='';for(let r=0;r<5;r++){cells+='<tr>';const cols=(rows[r]||'').split(',');for(let c=0;c<3;c++)cells+=`<td><input class="miniCell" data-r="${r}" data-c="${c}" value="${esc(cols[c]||'')}"></td>`;cells+='</tr>';}
return `<div class="station mini"><h3>Tabelle erstellen</h3><table class="miniTable">${cells}</table><p><button type="button" class="copyBtn" id="miniSave">Lokal speichern</button> <button type="button" class="copyBtn" id="miniDown">Als CSV herunterladen</button> <button type="button" class="copyBtn" id="miniCopy">Kopieren</button></p></div>`;}
if(st.tool==='slides')return `<div class="station mini"><h3>Folien erstellen</h3><textarea id="miniText" rows="7" placeholder="Folie 1: Titel\nText …\n\nFolie 2: Titel\nText …">${esc(saved)}</textarea><p><button type="button" class="copyBtn" id="miniSave">Lokal speichern</button> <button type="button" class="copyBtn" id="miniDown">Herunterladen</button> <button type="button" class="copyBtn" id="miniCopy">Kopieren</button></p></div>`;
if(st.tool==='note')return `<div class="station mini"><h3>Notiz</h3><textarea id="miniText" rows="5" placeholder="Deine Notiz …">${esc(saved)}</textarea><p><button type="button" class="copyBtn" id="miniSave">Lokal speichern</button> <button type="button" class="copyBtn" id="miniCopy">Kopieren</button></p></div>`;
if(st.tool.indexOf('search')===0)return `<div class="station mini"><h3>Suchen</h3><input id="miniQuery" placeholder="Suchbegriff"><p><button type="button" class="tapBtn" id="miniSearch">Suche öffnen</button></p></div>`;
return '';}
function wireMini(p,st){
if(!st.tool)return;const key='galaxyTwo:'+p.galaxy.id+':'+p.name+':'+st.tool;
if(st.tool==='speaker'){const name=st.speaker||p.name;const theme=SPEAKER_THEMES[name]||'persönliche Entwicklung';
const answers=[name+': Fang klein an – wähle heute eine Sache aus dem Bereich '+theme+' und tue sie einmal ganz bewusst, statt alles auf einmal ändern zu wollen.',
name+': Schwer wird es für alle. Mach den Schritt kleiner, nicht das Ziel: zehn Minuten heute schlagen null Minuten mit großem Plan.',
name+': Deine Tagesaufgabe: Nimm dir heute 15 Minuten für '+theme+', schreibe danach einen Satz auf, was du gelernt hast, und hake die Aufgabe hier ab.'];
document.querySelectorAll('.dlgQ').forEach(b=>b.onclick=()=>{$('#dlgAnswer').textContent=answers[+b.dataset.q];});
const task=$('#dlgTask');if(task)task.onclick=()=>{let prog={count:0,last:''};try{prog=Object.assign(prog,JSON.parse(localStorage.getItem('galaxyTwo:speaker:'+name)||'{}'));}catch(e){}
const today=new Date().toISOString().slice(0,10);if(prog.last===today)return;prog.count++;prog.last=today;
try{localStorage.setItem('galaxyTwo:speaker:'+name,JSON.stringify(prog));}catch(e){}
task.disabled=true;task.textContent='Tagesaufgabe heute erledigt';$('#dlgProgress').textContent='Fortschritt: '+prog.count+' Tagesaufgabe(n) erledigt – lokal gespeichert.';toast('Tagesaufgabe erledigt');};
return;}
let draftIdx=0;
const collect=()=>{if(st.tool==='doc')return '# '+($('#miniTitle')?$('#miniTitle').value:'')+'\n'+($('#miniText')?$('#miniText').value:'');
if(st.tool==='sheet'){const rows=[[],[],[],[],[]];document.querySelectorAll('.miniCell').forEach(i=>rows[+i.dataset.r][+i.dataset.c]=i.value);return rows.map(r=>r.join(',')).join('\n');}
return $('#miniText')?$('#miniText').value:'';};
const renderDrafts=()=>{const box=$('#draftList');if(!box)return;const drafts=loadDrafts(key);
box.innerHTML=drafts.length?drafts.map((d,i)=>`<p class="draftRow"><button type="button" class="copyBtn draftOpen" data-i="${i}">${escHtml(d.title||'Ohne Titel')}</button> <button type="button" class="copyBtn draftDel" data-i="${i}">Löschen</button></p>`).join(''):'<p class="sub">Noch keine Drafts – erstelle dein erstes Dokument.</p>';
wireDraftButtons();};
const wireDraftButtons=()=>{document.querySelectorAll('.draftOpen').forEach(b=>b.onclick=()=>{const drafts=loadDrafts(key);const d=drafts[+b.dataset.i];if(!d)return;draftIdx=+b.dataset.i;
$('#miniTitle').value=d.title||'';$('#miniText').value=d.text||'';toast('Draft geöffnet: '+(d.title||'Ohne Titel'));});
document.querySelectorAll('.draftDel').forEach(b=>b.onclick=()=>{const drafts=loadDrafts(key);drafts.splice(+b.dataset.i,1);
try{localStorage.setItem(key+':drafts',JSON.stringify(drafts));}catch(e){}draftIdx=-1;renderDrafts();toast('Draft gelöscht');});};
if(st.tool==='doc'){wireDraftButtons();const nb=$('#draftNew');if(nb)nb.onclick=()=>{draftIdx=-1;$('#miniTitle').value='';$('#miniText').value='';toast('Neues Dokument – Titel und Text schreiben, dann Draft speichern');};}
const save=$('#miniSave');if(save)save.onclick=()=>{try{
if(st.tool==='doc'){const drafts=loadDrafts(key);const d={title:$('#miniTitle').value.trim()||'Ohne Titel',text:$('#miniText').value,updated:Date.now()};
if(draftIdx>=0&&drafts[draftIdx])drafts[draftIdx]=d;else{drafts.unshift(d);draftIdx=0;}
localStorage.setItem(key+':drafts',JSON.stringify(drafts));renderDrafts();toast('Draft lokal gespeichert ('+drafts.length+')');}
else{localStorage.setItem(key,collect());toast('Lokal gespeichert');}}catch(e){toast('Speichern nicht möglich');}};
const down=$('#miniDown');if(down)down.onclick=()=>{const ext=st.tool==='sheet'?'csv':'txt';const blob=new Blob([collect()],{type:'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=((($('#miniTitle')||{}).value)||p.name||'dokument').replace(/[^a-z0-9äöüß -]/gi,'')+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Datei heruntergeladen');};
const copy=$('#miniCopy');if(copy)copy.onclick=async()=>{try{await navigator.clipboard.writeText(collect());toast('Kopiert');}catch(e){toast('Kopieren nicht möglich');}};
const search=$('#miniSearch');if(search)search.onclick=()=>{const q=encodeURIComponent(($('#miniQuery')||{}).value||'');const urls={'search-google':'https://www.google.com/search?q=','search-wiki':'https://de.wikipedia.org/wiki/Spezial:Suche?search=','search-spotify':'https://open.spotify.com/search/','search-amazon':'https://www.amazon.de/s?k='};window.open((urls[st.tool]||'https://www.google.com/search?q=')+q,'_blank','noopener');};
}
function openStation(p,st){
if(p&&p.infoOnly){
const body=$('#planetPanel .body');body.textContent='';
const sub=document.createElement('p');sub.className='sub';sub.style.color=p.color2;sub.textContent=p.galaxy.name+' · '+p.name;
const title=document.createElement('h2');title.textContent=p.name;
const text=document.createElement('p');text.textContent=p.desc;
const action=document.createElement('p');const link=document.createElement('a');
link.className='tapBtn';link.href=p.stations[0].link;link.target='_blank';link.rel='noopener noreferrer';
link.textContent='Zum Engpass-Scanner';link.style.display='inline-block';link.style.textDecoration='none';link.style.color='#191204';
action.appendChild(link);body.append(sub,title,text,action);
$('#planetPanel').hidden=false;musicDuck(true);return;
}
if(window.V73Portal&&st&&st.v73Portal&&window.V73Portal.open(p,st)){musicDuck(true);return;}
const finder=p.name==='Tool Planet'?`<div class="station finder"><h3>Wo klemmt es bei dir?</h3>`+
PROBLEMS.map((pr,i)=>`<label><input type="checkbox" class="prob" value="${i}">${pr[0]}</label>`).join('')+
`<p id="finderResult">Kreuze an, was zutrifft – du bekommst eine Ersteinschätzung.</p></div>`:'';
$('#planetPanel .body').innerHTML=`<p class="sub" style="color:${p.galaxy.color}">${p.galaxy.name} · ${p.name}</p><h2>${st.title}</h2><p>${st.text}</p>`+
(st.deepLink?`<p><button type="button" class="tapBtn" id="deepLink">Pages App öffnen (iPhone)</button></p>`:'')+
(st.link?`<p><button type="button" class="tapBtn" id="tapLink">${st.deepLink?'iCloud Pages öffnen (Fallback)':st.title+' öffnen'}</button></p>`:'')+miniTool(p,st)+finder+
`<div class="station"><h3>Anfrage kopieren</h3><textarea id="enquiry">Hallo R.Brandt Solutions, ich war auf dem Planeten ${p.name} (${p.galaxy.name}) und möchte mehr erfahren. Mein Thema: </textarea>
<p><button type="button" class="copyBtn" id="copyBtn">Nachricht kopieren</button></p>
<p class="sub">Nachricht kopieren und direkt an uns schicken – wir melden uns persönlich zurück.</p></div>`;
$('#planetPanel').hidden=false;musicDuck(true);
const tap=$('#tapLink');if(tap)tap.onclick=()=>window.open(st.link,'_blank','noopener');const deep=$('#deepLink');if(deep)deep.onclick=()=>{toast('Versuche, die Pages App zu öffnen – sonst iCloud Pages als Fallback');location.href=st.deepLink;};wireMini(p,st);
$('#copyBtn').onclick=async()=>{const t=$('#enquiry').value;try{await navigator.clipboard.writeText(t);toast('Anfrage kopiert');}catch(e){$('#enquiry').select();document.execCommand&&document.execCommand('copy');toast('Anfrage markiert – bitte kopieren');}};
const probs=[...document.querySelectorAll('.prob')];
probs.forEach(c=>c.onchange=()=>{const sel=probs.filter(x=>x.checked).map(x=>PROBLEMS[+x.value]);
const tier=sel.length===0?'':sel.length===1?'Klein 300 €':sel.length<=3?'Mittel 600 €':'Heavy 2.400 €';
$('#finderResult').textContent=sel.length?`Empfehlung: ${[...new Set(sel.map(s=>s[1]))].join(', ')} · Ersteinschätzung ${tier} (unverbindlich, finales Angebot nach Prüfung).`:'Kreuze an, was zutrifft – du bekommst eine Ersteinschätzung.';});
}

// ---------- Eingaben ----------
addEventListener('keydown',e=>{const tag=(e.target&&e.target.tagName)||'';
if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(e.target&&e.target.isContentEditable))return;
if(e.key==='Escape'){if(!$('#musicPanel').hidden){$('#musicPanel').hidden=true;return;}if(!$('#boardPanel').hidden){$('#boardPanel').hidden=true;return;}if(!$('#planetPanel').hidden){$('#planetPanel').hidden=true;musicDuck(false);return;}
if(!$('#listPanel').hidden){$('#listPanel').hidden=true;return;}}
if(setupOpen)return;const k=e.key.toLowerCase();keys[k]=true;keys[e.key]=true;
if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
if(k==='m'){openMusic();return;} if(k==='e')actionE(); if(k==='t'&&mode==='surface')takeoff();
if(k==='v'&&mode==='space'){view=(view+1)%3;document.body.classList.remove('view-cockpit','view-ship','view-overview');document.body.classList.add('view-'+['cockpit','ship','overview'][view]);toast('Ansicht: '+VIEWNAMES[view]);}
if(k==='h'&&mode==='surface'){const i=(CHARS.findIndex(c=>c.id===sel.charId)+1)%CHARS.length;sel.charId=CHARS[i].id;saveSel();applySelection();toast('Charakter: '+curChar().name);}
if(k==='q'&&mode==='surface'){player.pulse=1;toast(curChar().name+' wirkt: '+curChar().ability);}
if(k===' '&&mode==='surface'&&player.jumpY===0)player.vy=7.5;
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;keys[e.key]=false;});
let dragging=false,lastPX=0,lastPY=0;
canvas.addEventListener('pointerdown',e=>{dragging=true;lastPX=e.clientX;lastPY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;dragDX+=(e.clientX-lastPX)*0.004;dragDY+=(e.clientY-lastPY)*0.003;lastPX=e.clientX;lastPY=e.clientY;});
canvas.addEventListener('pointerup',()=>dragging=false);
canvas.addEventListener('pointercancel',()=>dragging=false);
// Direktes Antippen des Work-2030-Planeten; Ziehen lenkt weiterhin das Raumschiff.
let infoTap=null;
canvas.addEventListener('pointerdown',e=>{infoTap=null;if(mode!=='space'||setupOpen||(e.button!==undefined&&e.button!==0))return;
const hit=planets.find(p=>p.infoOnly&&p.screen&&Math.hypot(e.clientX-p.screen.x,e.clientY-p.screen.y)<=Math.max(22,p.screen.r*1.3));
if(hit)infoTap={p:hit,x:e.clientX,y:e.clientY,id:e.pointerId};});
canvas.addEventListener('pointerup',e=>{const tap=infoTap;infoTap=null;
if(tap&&tap.id===e.pointerId&&mode==='space'&&!setupOpen&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<12)flyToPlanet(tap.p);});
canvas.addEventListener('pointercancel',()=>{infoTap=null;});
// Mausrad: im Flug Tempo geben/bremsen, auf der Oberfläche Kamera näher/ferner
let wheelBoost=0,surfZoom=1;
canvas.addEventListener('wheel',e=>{e.preventDefault();
 const d=clamp(-e.deltaY,-120,120);
 if(mode==='space'){wheelBoost=clamp(wheelBoost+d*4.2,-520,900);}
 else if(mode==='surface'){surfZoom=clamp(surfZoom+d*0.0016,0.72,1.45);}
},{passive:false});
// Ergonomisches Mobile-D-Pad (Vorne/Unten/Rechts/Links) mit Press-and-Hold, Daumen-Slide & sanfter Dämpfung
let dpRawX=0,dpRawY=0,dpId=null;
const dpad=$('#dpad');
if(dpad){
  const setDp=el=>{
    const b=el&&el.closest&&el.closest('#dpad .dpBtn');
    dpad.querySelectorAll('.dpBtn').forEach(x=>x.classList.toggle('on',x===b));
    if(b){dpRawX=+b.dataset.dx;dpRawY=+b.dataset.dy;}else{dpRawX=0;dpRawY=0;}
  };
  dpad.addEventListener('pointerdown',e=>{dpId=e.pointerId;dpad.setPointerCapture(dpId);setDp(e.target);e.preventDefault();});
  dpad.addEventListener('pointermove',e=>{if(e.pointerId!==dpId)return;setDp(document.elementFromPoint(e.clientX,e.clientY));e.preventDefault();});
  const dpEnd=e=>{if(e.pointerId!==dpId)return;dpId=null;dpRawX=0;dpRawY=0;dpad.querySelectorAll('.dpBtn').forEach(x=>x.classList.remove('on'));};
  dpad.addEventListener('pointerup',dpEnd);dpad.addEventListener('pointercancel',dpEnd);
}

function actionE(){
if(mode==='space'&&nearPlanet)startLanding(nearPlanet);
else if(mode==='surface'){const st=nearStation();if(st)openStation(currentPlanet,st);}
}
$('#landBtn').onclick=actionE;
$('#takeoffHud').onclick=()=>{if(mode==='surface')takeoff();};
function startLanding(p){if(p&&p.infoOnly){openInfoPlanet(p);return;}mode='landing';landT=0;currentPlanet=p;target=null;nearPlanet=null;document.body.classList.add('landing');$('#fade').style.opacity=0;toast('Landung auf '+p.name+' …');}
function takeoff(){if(window.GalaxyWalk3D)window.GalaxyWalk3D.exit();autoLand=null;mode='space';nearPlanet=null;document.body.classList.remove('surface','landing');$('#planetPanel').hidden=true;
if(currentPlanet){ship.pos=[currentPlanet.pos[0],currentPlanet.pos[1]+currentPlanet.r*3.2,currentPlanet.pos[2]+currentPlanet.r*6];}
ship.speed=60;toast('Abgehoben – weiter geht der Flug');}
function stationPos(i,n){const cols=Math.ceil(n/2);const col=i%cols,row=Math.floor(i/cols);
return{x:(col-(cols-1)/2)*430,z:row===0?-190:210};}
function nearStation(){if(!currentPlanet)return null;let best=null,bd=1e9;
currentPlanet.stations.forEach((st,i)=>{const sp=stationPos(i,currentPlanet.stations.length);
const d=Math.hypot(player.x-sp.x,(player.z-sp.z)*1.15);if(d<bd){bd=d;best=st;}});
return bd<175?best:null;}

// ---------- Projektion ----------
function basis(){const cy=Math.cos(ship.yaw),sy=Math.sin(ship.yaw),cp=Math.cos(ship.pitch),sp=Math.sin(ship.pitch);
return{fwd:[sy*cp,sp,-cy*cp],right:[cy,0,sy],up:[-sy*sp,cp,cy*sp]};}
function project(p,b,cam){const dx=p[0]-cam[0],dy=p[1]-cam[1],dz=p[2]-cam[2];
const x=dx*b.right[0]+dy*b.right[1]+dz*b.right[2];
const y=dx*b.up[0]+dy*b.up[1]+dz*b.up[2];
const z=dx*b.fwd[0]+dy*b.fwd[1]+dz*b.fwd[2];
if(z<8)return null;const f=desktop?clamp(W*0.60,H*0.95,W*0.88):Math.min(H*0.95,Math.max(W*0.92,320));let sx=W/2+f*x/z,sy=H*0.46-f*y/z;
// Banking: Bild leicht rollen
if(ship.roll){const cx=W/2,cyy=H*0.46,cos=Math.cos(ship.roll),sin=Math.sin(ship.roll);
const rx=sx-cx,ry=sy-cyy;sx=cx+rx*cos-ry*sin;sy=cyy+rx*sin+ry*cos;}
return{x:sx,y:sy,z,scale:f/z};}
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=(n>>16)+amt,g=((n>>8)&255)+amt,b=(n&255)+amt;
r=clamp(r,0,255);g=clamp(g,0,255);b=clamp(b,0,255);return `rgb(${r},${g},${b})`;}
function hexA(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16},${(n>>8)&255},${n&255},${a})`;}

// Labels (Pool)
const labelPool=[];
function setLabels(items){const box=$('#labels');
while(labelPool.length<items.length){const b=document.createElement('button');b.type='button';b.className='plabel';box.appendChild(b);labelPool.push(b);}
labelPool.forEach((el,i)=>{const it=items[i];
if(!it){el.style.display='none';return;}
el.style.display='block';el.style.left=it.x+'px';el.style.top=it.y+'px';
el.className='plabel'+(it.gal?' gal':'');el.textContent=it.text;el.style.color=it.color;el.style.textShadow=`0 0 6px ${hexA(it.color,0.55)},0 0 16px ${hexA(it.color,0.28)},0 1px 3px rgba(0,0,0,.75)`;
el.onclick=it.onclick;});}

// ---------- Flug-Update (v7.3: Autofahrwerk-Physik + sanft gedämpftes Mobile-D-Pad) ----------
function updateSpace(dt){
for(const p of planets){p.angle+=p.orbitSpeed*dt;placePlanet(p);}
if(target&&target.kind==='planet')target.pos=target.ref.pos;
// Sanftes Exponential-Damping für Mobile-D-Pad (~200ms Anlauf, weiches Auslaufen, ~60% ruhigere Lenkung)
const dpRate=1-Math.exp(-dt*(Math.abs(dpRawX)+Math.abs(dpRawY)>0?5.0:6.5));
joyX+=(dpRawX-joyX)*dpRate;joyY+=(dpRawY-joyY)*dpRate;
if(Math.abs(joyX)<0.01)joyX=0;if(Math.abs(joyY)<0.01)joyY=0;

const keyTurn=(keys['a']||keys['arrowleft']?-1:0)+(keys['d']||keys['arrowright']?1:0);
const turnWant=keyTurn+joyX*0.62; // Mobile ruhig & präzise
const pitchWant=(keys['arrowup']?0.55:0)+(keys['arrowdown']?-0.55:0);
// Gedämpfte Lenkung (Autofahrwerk: kein ruckartiges Einlenken)
ship.turnVel+=(turnWant-ship.turnVel)*Math.min(1,dt*5.8);
ship.pitchVel+=(pitchWant-ship.pitchVel)*Math.min(1,dt*5.0);
ship.yaw+=ship.turnVel*1.38*dt+dragDX;
ship.pitch=clamp(ship.pitch+ship.pitchVel*0.85*dt-dragDY,-1.05,1.05);
dragDX=dragDY=0;
ship.roll+=((-ship.turnVel*0.42)-ship.roll)*Math.min(1,dt*4.5);

let thrustIn=0;
if(keys['w']||keys['arrowup'])thrustIn=1;
if(keys['s']||keys['arrowdown'])thrustIn=-0.55;
if(joyY<-0.08)thrustIn=Math.max(thrustIn,-joyY*0.92);
if(joyY>0.12)thrustIn=Math.min(thrustIn,-joyY*0.52);

if(target){
const d=dist3(ship.pos,target.pos);
const wantYaw=Math.atan2(target.pos[0]-ship.pos[0],-(target.pos[2]-ship.pos[2]));
let dy=wantYaw-ship.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;
ship.yaw+=clamp(dy,-1.5*dt,1.5*dt);ship.roll+=((clamp(-dy,-0.42,0.42))-ship.roll)*Math.min(1,dt*4);
const horiz=Math.hypot(target.pos[0]-ship.pos[0],target.pos[2]-ship.pos[2]);
ship.pitch+=(clamp(Math.atan2(target.pos[1]-ship.pos[1],horiz),-0.9,0.9)-ship.pitch)*Math.min(1,dt*2.4);
const stopAt=target.kind==='planet'?target.ref.r*4.2:target.ref.maxOrbit+330;
thrustIn=d>stopAt?clamp((d-stopAt)/720,0.18,1):0;
if(d<=stopAt+6){const t=target;target=null;ship.speed*=0.25;ship.throttle*=0.2;if(warpOn){ship.speed=0;warpOn=false;document.body.classList.remove('warp');}
toast(t.kind==='planet'?t.name+' erreicht – E oder LANDEN zum Landen':t.name+' erreicht – Planet antippen oder weiterfliegen');}
if(keys['a']||keys['d']||keys['arrowleft']||keys['arrowright']||Math.abs(joyX)>0.45){target=null;warpOn=false;document.body.classList.remove('warp');}
}

// Progressive Gas-Kurve (sanftes Anfahren aus dem Stand, progressiver Aufbau, weiches Ausrollen)
const thrRate=thrustIn!==0?2.6:1.7;
ship.throttle+=(thrustIn-ship.throttle)*Math.min(1,dt*thrRate);
if(Math.abs(ship.throttle)<0.008&&!thrustIn)ship.throttle=0;
const curvedThr=Math.sign(ship.throttle)*Math.pow(Math.abs(ship.throttle),1.32);

wheelBoost*=Math.pow(0.35,dt);if(Math.abs(wheelBoost)<2)wheelBoost=0;
const maxSpeed=(warpOn&&target?5200:(target&&dist3(ship.pos,target.pos)>1700?1500:680))+Math.max(0,wheelBoost);
const targetSpd=curvedThr*maxSpeed+wheelBoost;
ship.speed+=(targetSpd-ship.speed)*Math.min(1,dt*(Math.abs(thrustIn)>0.05||wheelBoost?1.45:0.78));
if(Math.abs(ship.speed)<0.4&&!thrustIn)ship.speed=0;
const b=basis();
ship.pos[0]+=b.fwd[0]*ship.speed*dt;ship.pos[1]+=b.fwd[1]*ship.speed*dt;ship.pos[2]+=b.fwd[2]*ship.speed*dt;
if(keys['r'])ship.pos[1]+=140*dt; if(keys['f'])ship.pos[1]-=140*dt;
// nächster Planet
nearPlanet=null;let bd=1e18;
for(const p of planets){const d=dist3(ship.pos,p.pos);if(d<bd){bd=d;nearPlanet=p;}}
if(bd>nearPlanet.r*5.2)nearPlanet=null;
return bd;
}

// ---------- Label-Platzierung (v4): nie am Rand abgeschnitten, nie ueber HUD/Legende ----------
// Schaetzt die gerenderte Labelbreite (Schriftgroesse + Letter-Spacing + Padding aus style.css).
function labelMetrics(text,gal){const fs=W>=1800?(gal?15:13):W>=1024?(gal?14:12):(gal?12.5:10.5);
const ls=gal?0.22:0.14;
return{w:Math.min(Math.max(60,W-16),Math.ceil(String(text).length*fs*(0.60+ls))+(gal?28:24)),
h:Math.ceil(fs+(gal?20:16))};}
// Sperrzonen: Kopfzeile/Hilfe, Legende, Minimap + Info-Karte, Aktionen, Joystick/Pilot, Prompt, Nav/Dash.
function legendZone(){const el=$('#legend');if(!el)return null;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return null;const r=el.getBoundingClientRect();if(!r.width||!r.height)return null;return {l:0,t:r.top-6,r:r.right+10,b:r.bottom+6};}
function hudZones(){const z=[];const short=H<=540; // Querformat: Legende/Hilfezeile ausgeblendet (CSS)
const topH=short?64:W>=1024?96:W>760?104:122;
z.push({l:0,t:0,r:W,b:topH});
if(!short&&W>760){const lg=legendZone();if(lg)z.push(lg);} // Legende 2-spaltig: echte Größe (scrollt bei vielen Galaxien)
if(short){z.push({l:W-124,t:72,r:W,b:172}); // kompakte Minimap
if(nearPlanet)z.push({l:W-288,t:164,r:W,b:Math.min(272,H-118)});} // Info-Karte nur wenn sichtbar
else if(W>=1024){z.push({l:W-192,t:84,r:W,b:254}); // Minimap
if(nearPlanet)z.push({l:W-340,t:250,r:W,b:368});} // Info-Karte darunter
else if(W>760){z.push({l:W-164,t:104,r:W,b:246});
if(nearPlanet)z.push({l:W-342,t:242,r:W,b:340});}
else{z.push({l:W-124,t:106,r:W,b:212});
if(nearPlanet)z.push({l:W-264,t:206,r:W,b:308});}
z.push({l:W-132,t:H-246,r:W,b:H-96}); // LAND/REDEN + Abheben
z.push({l:0,t:H-(W<=760?312:182),r:W<=760?196:262,b:H-96}); // Joystick/Pilot-Chip
if(nearPlanet)z.push({l:W/2-264,t:H-(W<=760?288:184),r:W/2+264,b:H-(W<=760?238:138)}); // Prompt
z.push({l:0,t:H-118,r:W,b:H}); // Galaxie-Nav + Cockpit-Dash
return z;}
function rectsHit(a,b,pad){return a.l-pad<b.r&&a.r+pad>b.l&&a.t-pad<b.b&&a.b+pad>b.t;}
// Platziert Labels (Galaxien zuerst, dann naechste Planeten): x mit halber Labelbreite
// in den Viewport geklemmt, y so verschoben, dass nichts ueberlappt und keine Sperrzone
// getroffen wird. Was nirgends sauber hinpasst, wird ausgeblendet statt ueberlagert.
const INFO_LABEL_CANDS=[];
for(let dx=-160;dx<=160;dx+=20)for(let dy=-160;dy<=200;dy+=10)INFO_LABEL_CANDS.push([dx,dy]);
INFO_LABEL_CANDS.sort((a,b)=>(Math.abs(a[1])+Math.abs(a[0])*0.8)-(Math.abs(b[1])+Math.abs(b[0])*0.8));
function layoutLabels(items){const zones=hudZones(),placed=[],out=[];
const info=items.find(it=>it.infoOnly);
if(info){
 // Bestehende Beschriftungen behalten ihre bisherige Anordnung.
 const existing=layoutLabels(items.filter(it=>it!==info));
 const m=labelMetrics(info.text,false);info.w=m.w;info.h=m.h;
 const half=m.w/2,ax=clamp(info.x,half+8,Math.max(half+8,W-half-8));
 for(const cand of INFO_LABEL_CANDS.concat(LABEL_CANDS)){
  const cx=clamp(ax+cand[0],half+8,Math.max(half+8,W-half-8)),cy=info.y+cand[1];
  const rect={l:cx-half,t:cy-m.h*1.3,r:cx+half,b:cy-m.h*0.3};
  if(rect.l<6||rect.r>W-6||rect.t<6||rect.b>H-118)continue;
  if(zones.some(zn=>rectsHit(rect,zn,2))||existing.some(e=>rectsHit(rect,e.rect,5)))continue;
  info.x=cx;info.y=cy;info.rect=rect;existing.push(info);break;
 }
 return existing;
}
const order=items.slice().sort((a,b)=>((b.gal?1:0)-(a.gal?1:0))||((a.z||0)-(b.z||0)));
for(const it of order){const m=labelMetrics(it.text,it.gal);it.w=m.w;it.h=m.h;
const half=m.w/2,ax=clamp(it.x,half+8,Math.max(half+8,W-half-8));
let done=false;
for(const cand of LABEL_CANDS){if(done)break;
const cx=clamp(ax+cand[0],half+8,Math.max(half+8,W-half-8));
{const cy=it.y+cand[1];
// .plabel ist translate(-50%,-130%): sichtbares Rechteck liegt ueber dem Ankerpunkt.
const rect={l:cx-half,t:cy-m.h*1.3,r:cx+half,b:cy-m.h*0.3};
if(rect.l<6||rect.r>W-6||rect.t<6||rect.b>H-118)continue;
if(zones.some(zn=>rectsHit(rect,zn,2)))continue;
if(placed.some(pr=>rectsHit(rect,pr,5)))continue;
it.x=cx;it.y=cy;it.rect=rect;placed.push(rect);out.push(it);done=true;break;}}}
return out;}
// Kandidaten-Verschiebungen, naechste zuerst (21px-Raster, Abstand prueft rectsHit).
const LABEL_CANDS=(()=>{const c=[];for(const dx of[0,64,-64,128,-128,192,-192])for(let k=0;k<=14;k++){
c.push([dx,k*21]);if(k)c.push([dx,-k*21]);}
return c.sort((a,b)=>(Math.abs(a[1])+Math.abs(a[0])*0.8)-(Math.abs(b[1])+Math.abs(b[0])*0.8));})();

// ---------- Zeichnen Weltraum ----------
function drawSpace(){
const g=ctx.createRadialGradient(W/2,H*0.42,60,W/2,H/2,Math.max(W,H));
g.addColorStop(0,'#0a0f26');g.addColorStop(0.55,'#05071a');g.addColorStop(1,'#02030a');
ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
// Farbwelt des nächsten Sonnensystems färbt den Raum beim Reinfliegen
let nearGal=null,nearGalD=1e18;for(const gal of GAL){const d=dist3(ship.pos,gal.center);if(d<nearGalD){nearGalD=d;nearGal=gal;}}
const tintA=clamp(1.15-nearGalD/2400,0,0.42);
if(nearGal&&tintA>0.01){const tg=ctx.createRadialGradient(W/2,H*0.44,40,W/2,H/2,Math.max(W,H)*0.85);
tg.addColorStop(0,hexA(nearGal.color,tintA));tg.addColorStop(0.6,hexA(nearGal.color2||nearGal.color,tintA*0.45));tg.addColorStop(1,hexA(nearGal.color,0));
ctx.fillStyle=tg;ctx.fillRect(0,0,W,H);}
const b=basis();
const cam=view===2?[ship.pos[0]-b.fwd[0]*2600,ship.pos[1]+1500,ship.pos[2]-b.fwd[2]*2600]:ship.pos;
// Sterne + Sternenstrom
ctx.fillStyle='#fff';
for(const s of stars){
const p=[cam[0]+((s[0]-cam[0])%6000+9000)%6000-3000,cam[1]+((s[1]-cam[1])%3600+5400)%3600-1800,cam[2]+((s[2]-cam[2])%6000+9000)%6000-3000];
const q=project(p,b,cam);if(!q||q.x<-30||q.x>W+30||q.y<-30||q.y>H+30)continue;
const streak=clamp(Math.abs(ship.speed)/520,0,1)*26*(1400/Math.max(q.z,140));
ctx.globalAlpha=clamp(1.5-q.z/2600,0.15,0.95);
if(streak>2&&mode==='space'){const dx=q.x-W/2,dy=q.y-H*0.46,len=Math.hypot(dx,dy)||1;
ctx.strokeStyle='#cfe9ff';ctx.lineWidth=Math.max(0.6,s[3]*0.55);ctx.beginPath();
ctx.moveTo(q.x,q.y);ctx.lineTo(q.x+dx/len*streak,q.y+dy/len*streak);ctx.stroke();}
else{ctx.beginPath();ctx.arc(q.x,q.y,s[3]*(view===2?0.7:1),0,7);ctx.fill();}
}
ctx.globalAlpha=1;
// Galaxie-Nebel
const drawList=[];
for(const gal of GAL){
const dc=dist3(cam,gal.center);if(dc>7600&&view!==2)continue;
for(const pt of gal.nebula){const q=project(pt,b,cam);if(!q||q.x<-60||q.x>W+60||q.y<-60||q.y>H+60)continue;
drawList.push({z:q.z,fn:()=>{const r=Math.max(0.8,pt[3]*q.scale*2.4);
ctx.globalAlpha=pt[4]*clamp(1.6-q.z/4200,0.06,gal.id==='dip'?0.95:0.8);ctx.fillStyle=pt[5]||gal.color;
ctx.beginPath();ctx.arc(q.x,q.y,r,0,7);ctx.fill();}});}
// Umlaufbahnen um die zentrale Sonne
if(dc<4600||view===2)for(const p of gal.planets){
drawList.push({z:dc+40+p.orbitR,fn:()=>{ctx.strokeStyle=hexA(gal.color,clamp(0.34-dc/14000,0.07,0.3));ctx.lineWidth=1.1;ctx.beginPath();let started=false;
for(let k=0;k<=44;k++){const a=k/44*Math.PI*2;
const q=project([gal.center[0]+Math.cos(a)*p.orbitR,gal.center[1]+p.yOff,gal.center[2]+Math.sin(a)*p.orbitR*0.82],b,cam);
if(!q){started=false;continue;}if(!started){ctx.moveTo(q.x,q.y);started=true;}else ctx.lineTo(q.x,q.y);}
ctx.stroke();}});}
// Zentrale Sonne mit Glow (DIP: hellweiß, Universal: lila-gold)
const qc=project(gal.center,b,cam);
if(qc)drawList.push({z:qc.z+1,fn:()=>{
const rGlow=clamp((gal.maxOrbit+240)*qc.scale,10,Math.max(W,H));
const rg=ctx.createRadialGradient(qc.x,qc.y,0,qc.x,qc.y,rGlow);
rg.addColorStop(0,hexA(gal.color2||gal.color,gal.id==='dip'?0.5:0.36));rg.addColorStop(0.45,hexA(gal.color,0.15));rg.addColorStop(1,hexA(gal.color,0));
ctx.globalAlpha=1;ctx.fillStyle=rg;ctx.beginPath();ctx.arc(qc.x,qc.y,rGlow,0,7);ctx.fill();
const rSun=clamp(66*qc.scale,3.5,190);
const sg2=ctx.createRadialGradient(qc.x,qc.y,rSun*0.05,qc.x,qc.y,rSun*1.25);
sg2.addColorStop(0,'#ffffff');sg2.addColorStop(0.32,'#fff4d2');sg2.addColorStop(0.68,gal.color2||gal.color);sg2.addColorStop(1,hexA(gal.color,0.2));
ctx.fillStyle=sg2;ctx.beginPath();ctx.arc(qc.x,qc.y,rSun,0,7);ctx.fill();
if(gal.id==='apple'&&rSun>7){const a=rSun*0.62;ctx.save();ctx.translate(qc.x,qc.y);ctx.shadowColor='rgba(56,189,248,.95)';ctx.shadowBlur=rSun*0.55;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(0,-a*0.62);ctx.bezierCurveTo(-a*0.28,-a*0.95,-a*1.05,-a*0.72,-a*1.02,-a*0.05);ctx.bezierCurveTo(-a*0.99,a*0.68,-a*0.42,a*1.05,-a*0.08,a*0.88);ctx.bezierCurveTo(a*0.12,a*0.78,a*0.3,a*0.88,a*0.52,a*0.78);ctx.bezierCurveTo(a*0.95,a*0.58,a*1.02,-a*0.25,a*0.72,-a*0.68);ctx.bezierCurveTo(a*0.45,-a*1.02,a*0.12,-a*0.82,0,-a*0.62);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#e0f2fe';ctx.lineWidth=Math.max(1.4,a*0.09);ctx.beginPath();ctx.moveTo(0,-a*0.66);ctx.quadraticCurveTo(a*0.06,-a*1.02,a*0.3,-a*1.14);ctx.stroke();ctx.fillStyle='#7dd3fc';ctx.beginPath();ctx.ellipse(a*0.48,-a*1.08,a*0.34,a*0.16,-0.55,0,7);ctx.fill();ctx.restore();}
const halo=ctx.createRadialGradient(qc.x,qc.y,rSun*0.8,qc.x,qc.y,rSun*3.1);
halo.addColorStop(0,hexA(gal.color2||gal.color,0.55));halo.addColorStop(1,hexA(gal.color,0));
ctx.fillStyle=halo;ctx.beginPath();ctx.arc(qc.x,qc.y,rSun*3.1,0,7);ctx.fill();}});
}
// Planeten
const labelItems=[];
for(const p of planets){
const q=project(p.pos,b,cam);if(p.infoOnly)p.screen=null;if(!q)continue;
const r=Math.max(p.infoOnly?9:2.2,p.r*q.scale);
if(p.infoOnly)p.screen={x:q.x,y:q.y,r:r,z:q.z};
if(q.x<-r*3||q.x>W+r*3||q.y<-r*3||q.y>H+r*3)continue;
drawList.push({z:q.z,fn:()=>{
ctx.globalAlpha=1;
// Glow
const rg=ctx.createRadialGradient(q.x,q.y,r*0.6,q.x,q.y,r*2.1);
rg.addColorStop(0,hexA(p.color,0.35));rg.addColorStop(1,hexA(p.color,0));
ctx.fillStyle=rg;ctx.beginPath();ctx.arc(q.x,q.y,r*2.1,0,7);ctx.fill();
if(p.ring){ctx.strokeStyle=hexA(p.color,0.75);ctx.lineWidth=Math.max(1,r*0.13);
ctx.beginPath();ctx.ellipse(q.x,q.y,r*1.75,r*0.42,-0.32,0,7);ctx.stroke();}
// Authentische Sonnensystem-Sternenbeleuchtung: Richtung zentraler Stern der Galaxie (KEINE grauen Kreise!)
const qStar=project(p.galaxy.center,b,cam);
let lx=-0.55,ly=-0.55;
if(qStar){const ddx=qStar.x-q.x,ddy=qStar.y-q.y,dl=Math.hypot(ddx,ddy);if(dl>2){lx=ddx/dl;ly=ddy/dl;}}
// 1) Planeten-Basiskörper mit sanftem Übergang von sonnenbeschienener Farbe in tiefes Schwarz
const sg=ctx.createRadialGradient(q.x+lx*r*0.52,q.y+ly*r*0.52,r*0.06,q.x-lx*r*0.12,q.y-ly*r*0.12,r*1.28);
sg.addColorStop(0,shade(p.color,85));
sg.addColorStop(0.32,p.color);
sg.addColorStop(0.72,shade(p.color,-90));
sg.addColorStop(1,'rgba(2,3,10,0.96)');
ctx.fillStyle=sg;ctx.beginPath();ctx.arc(q.x,q.y,r,0,7);ctx.fill();
// 2) Sanfter warm-weißer Sonnenstrahl auf der Sternseite + nahtloser Terminator-Schatten auf der Rückseite
ctx.save();ctx.beginPath();ctx.arc(q.x,q.y,r,0,7);ctx.clip();
const sunBeam=ctx.createRadialGradient(q.x+lx*r*0.72,q.y+ly*r*0.72,0,q.x+lx*r*0.45,q.y+ly*r*0.45,r*1.05);
sunBeam.addColorStop(0,'rgba(255,248,230,0.52)');
sunBeam.addColorStop(0.45,'rgba(255,242,210,0.14)');
sunBeam.addColorStop(1,'rgba(255,240,200,0)');
ctx.fillStyle=sunBeam;ctx.fillRect(q.x-r,q.y-r,r*2,r*2);
const term=ctx.createLinearGradient(q.x+lx*r,q.y+ly*r,q.x-lx*r,q.y-ly*r);
term.addColorStop(0,'rgba(0,0,0,0)');
term.addColorStop(0.48,'rgba(0,0,0,0.08)');
term.addColorStop(0.78,'rgba(0,0,0,0.68)');
term.addColorStop(1,'rgba(0,0,0,0.92)');
ctx.fillStyle=term;ctx.fillRect(q.x-r,q.y-r,r*2,r*2);
ctx.restore();
// 3) Feine leuchtende Atmosphären-Sichel auf der sonnenzugewandten Kante
if(r>6){const ang=Math.atan2(ly,lx);ctx.save();ctx.strokeStyle='rgba(255,246,220,0.42)';ctx.lineWidth=Math.max(1,r*0.045);ctx.beginPath();ctx.arc(q.x,q.y,r*0.98,ang-1.05,ang+1.05);ctx.stroke();ctx.restore();}
if(nearPlanet===p){ctx.strokeStyle='#ffe9b0';ctx.lineWidth=2;ctx.setLineDash([7,6]);
ctx.beginPath();ctx.arc(q.x,q.y,r*1.28,performance.now()/500,performance.now()/500+7);ctx.stroke();ctx.setLineDash([]);}
}});
const d=dist3(ship.pos,p.pos);
if((d<980||(p.infoOnly&&d<3200))&&q.x>-60&&q.x<W+60&&q.y>16&&q.y<H-64)
labelItems.push({x:q.x,y:q.y-r-6,text:p.name,color:p.infoOnly?p.color2:p.galaxy.color,z:q.z,infoOnly:!!p.infoOnly,onclick:()=>flyToPlanet(p)});
}
// Galaxie-Labels wenn weit weg / Übersicht
for(const gal of GAL){const q=project(gal.center,b,cam);if(!q)continue;
const d=dist3(ship.pos,gal.center);
if((d>820||view===2)&&q.x>-60&&q.x<W+60&&q.y>16&&q.y<H-64)
labelItems.push({x:q.x,y:q.y-40,text:gal.short,color:gal.color,z:q.z,gal:true,onclick:()=>flyToGalaxy(gal)});}
if(window.V73Neural&&mode==='space')window.V73Neural.drawSpaceLinks(ctx,project,b,cam,W,H);
drawList.sort((a,b2)=>b2.z-a.z).forEach(d=>d.fn());
ctx.globalAlpha=1;
labelItems.sort((a,b2)=>a.z-b2.z);
labelItems.sort((a,b2)=>(b2.gal?1:0)-(a.gal?1:0));
const limited=labelItems.filter(it=>!it.infoOnly).slice(0,desktop?28:20);
const infoLabel=labelItems.find(it=>it.infoOnly);
if(infoLabel)limited.push(infoLabel);
const shown=layoutLabels(limited);
setLabels(mode==='space'?shown:[]);
// Schiff-Ansicht: eigenes Schiff von hinten
if(view===1&&mode==='space'&&!(window.GalaxyShip3D&&window.GalaxyShip3D.active))drawShip(W/2,H*0.72,Math.min(W,H)*0.16,ship.roll);
if(view===0&&mode==='space')drawNose();
// Zielanzeige
if(target&&mode==='space'){const q=project(target.pos,b,cam);
if(q){ctx.strokeStyle='#ffe9b0';ctx.lineWidth=1.6;const r=17+Math.sin(performance.now()/240)*3;
ctx.beginPath();ctx.arc(q.x,q.y,r,0,7);ctx.stroke();
ctx.beginPath();ctx.moveTo(q.x-r-8,q.y);ctx.lineTo(q.x-r+4,q.y);ctx.moveTo(q.x+r-4,q.y);ctx.lineTo(q.x+r+8,q.y);ctx.stroke();}
else{ // Rand-Pfeil
ctx.fillStyle='rgba(255,233,176,.9)';ctx.font='300 16px system-ui';ctx.textAlign='center';ctx.shadowColor='rgba(255,233,176,.7)';ctx.shadowBlur=8;
ctx.fillText('➤ Ziel',W/2,120);ctx.shadowBlur=0;}}
}
const shipSparks=[];
function drawShip(x,y,s,roll){
const cfg=window.GALAXY_SHIP_CUSTOM||{hull:'#e2e8f0',wings:'delta',thruster:'#38bdf8',canopy:'#7dd3fc',accent:'#f5c451'};
const t=performance.now()*0.001;
const hoverY=Math.sin(t*2.4)*4.5;
const pitchOff=clamp(-ship.pitch*24,-18,18);
const inertiaX=clamp(-ship.turnVel*22,-24,24);
const flame=clamp(Math.abs(ship.speed)/540+Math.abs(ship.throttle)*0.35,0.16,1.25);
ctx.save();
ctx.translate(x+inertiaX,y+hoverY+pitchOff);
ctx.rotate(roll*0.95);
ctx.scale(1,clamp(1-Math.abs(ship.pitch)*0.12,0.85,1.04));

// Animierte Triebwerk-Partikel & Zwillings-Plasmastrahlen
if(Math.random()<0.45+flame*0.45){
  shipSparks.push({ox:(Math.random()-0.5)*s*0.42,oy:s*0.58,vy:s*(1.4+flame*1.8),life:1,r:2+Math.random()*3});
}
for(let i=shipSparks.length-1;i>=0;i--){
  const sp=shipSparks[i];sp.oy+=sp.vy*0.016;sp.life-=0.06;
  if(sp.life<=0){shipSparks.splice(i,1);continue;}
  ctx.globalAlpha=sp.life*0.75;ctx.fillStyle=cfg.thruster;
  ctx.beginPath();ctx.arc(sp.ox,sp.oy,sp.r*sp.life,0,7);ctx.fill();
}
ctx.globalAlpha=1;

for(const sx of [-0.18,0.18]){
  const fg=ctx.createRadialGradient(sx*s,s*0.55,2,sx*s,s*0.55,s*(0.55+flame*0.65));
  fg.addColorStop(0,'#ffffff');fg.addColorStop(0.28,cfg.thruster);fg.addColorStop(1,'rgba(56,189,248,0)');
  ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(sx*s,s*(0.62+flame*0.18),s*0.22,s*(0.38+flame*0.62),0,0,7);ctx.fill();
}

// Flügel-Kit (standard | delta | twin | halo)
ctx.fillStyle=cfg.hull;ctx.strokeStyle=cfg.accent;ctx.lineWidth=2.2;
if(cfg.wings==='halo'){
  ctx.save();ctx.strokeStyle=cfg.accent;ctx.lineWidth=Math.max(4,s*0.075);
  ctx.beginPath();ctx.ellipse(0,s*0.18,s*1.22,s*0.34,0,0,7);ctx.stroke();
  ctx.strokeStyle=cfg.hull;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,s*0.18,s*1.12,s*0.26,0,0,7);ctx.stroke();
  ctx.restore();
} else if(cfg.wings==='twin'){
  for(const dir of [-1,1]){
    ctx.beginPath();ctx.moveTo(dir*s*0.18,-s*0.08);ctx.lineTo(dir*s*1.32,s*0.34);ctx.lineTo(dir*s*1.18,s*0.52);ctx.lineTo(dir*s*0.2,s*0.28);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.save();ctx.fillStyle=cfg.accent;ctx.globalAlpha=0.88;
    ctx.beginPath();ctx.moveTo(dir*s*0.2,s*0.25);ctx.lineTo(dir*s*1.02,s*0.72);ctx.lineTo(dir*s*0.76,s*0.78);ctx.lineTo(dir*s*0.18,s*0.46);ctx.closePath();ctx.fill();ctx.restore();
  }
} else if(cfg.wings==='delta'){
  ctx.beginPath();ctx.moveTo(0,-s*0.58);ctx.lineTo(-s*1.36,s*0.56);ctx.lineTo(-s*0.72,s*0.64);ctx.lineTo(0,s*0.22);ctx.lineTo(s*0.72,s*0.64);ctx.lineTo(s*1.36,s*0.56);ctx.closePath();ctx.fill();ctx.stroke();
} else {
  for(const dir of [-1,1]){
    ctx.beginPath();ctx.moveTo(dir*s*0.18,0);ctx.lineTo(dir*s*1.22,s*0.58);ctx.lineTo(dir*s*0.92,s*0.68);ctx.lineTo(dir*s*0.2,s*0.42);ctx.closePath();ctx.fill();ctx.stroke();
  }
}

// 3D-schattierter Rumpf
const bg=ctx.createLinearGradient(-s*0.34,0,s*0.34,0);
bg.addColorStop(0,'#0f172a');bg.addColorStop(0.35,cfg.hull);bg.addColorStop(0.55,'#ffffff');bg.addColorStop(0.75,cfg.hull);bg.addColorStop(1,'#0f172a');
ctx.fillStyle=bg;
ctx.beginPath();ctx.moveTo(0,-s*1.08);ctx.quadraticCurveTo(s*0.36,-s*0.22,s*0.3,s*0.56);
ctx.lineTo(-s*0.3,s*0.56);ctx.quadraticCurveTo(-s*0.36,-s*0.22,0,-s*1.08);ctx.fill();
ctx.strokeStyle=cfg.accent;ctx.lineWidth=2;ctx.stroke();

// Akzent-Rumpfstreifen & Seiten-Winglets
ctx.strokeStyle=cfg.accent;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-s*0.02);ctx.lineTo(0,s*0.52);ctx.stroke();
// Cockpit-Kuppel
const cg=ctx.createRadialGradient(-s*0.06,-s*0.46,2,0,-s*0.36,s*0.26);
cg.addColorStop(0,'#ffffff');cg.addColorStop(0.45,cfg.canopy);cg.addColorStop(1,'#0f172a');
ctx.fillStyle=cg;ctx.beginPath();ctx.ellipse(0,-s*0.36,s*0.16,s*0.29,0,0,7);ctx.fill();
ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.2;ctx.stroke();
ctx.restore();
}
function drawNose(){ // Cockpit-Nase + Schubflammen an den Seiten
const s=Math.min(W,H)*0.15,flame=clamp(Math.abs(ship.speed)/520,0,1);
if(flame>0.05){for(const dir of[-1,1]){const x=W/2+dir*W*0.30,y=H-118;
const fg=ctx.createRadialGradient(x,y,2,x,y,60+flame*90);
fg.addColorStop(0,'rgba(255,240,190,.8)');fg.addColorStop(1,'rgba(143,211,255,0)');
ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(x,y,26,44+flame*70,0,0,7);ctx.fill();}}
ctx.save();ctx.translate(W/2,H-96);ctx.rotate(ship.roll*0.35);
const bg=ctx.createLinearGradient(-s,0,s,0);bg.addColorStop(0,'#10162e');bg.addColorStop(0.5,'#5a6ea6');bg.addColorStop(1,'#10162e');
ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(0,-s*0.95);ctx.quadraticCurveTo(s*0.55,-s*0.1,s*0.8,s*0.55);
ctx.lineTo(-s*0.8,s*0.55);ctx.quadraticCurveTo(-s*0.55,-s*0.1,0,-s*0.95);ctx.fill();
ctx.strokeStyle='rgba(216,195,138,.8)';ctx.lineWidth=2;ctx.stroke();ctx.restore();
}

// ---------- Oberfläche: frei laufen in 2.5D-Third-Person (wie Free Flight) ----------
function surfProject(wx,wz){
const t=clamp((wz+380)/760,0,1); // 0 vorne (groß), 1 hinten (klein, Horizont)
const scale=1.28-0.68*t;
return{x:W/2+(wx-player.camX)*(0.62+0.38*(1-t))*surfZoom,y:H*(0.94-0.36*t),scale:scale*surfZoom,t};
}
function updateSurface(dt){
 if(dragDX||dragDY){player.camX=clamp(player.camX-dragDX*900,-1120,1120);dragDX=dragDY=0;}
const run=(keys['shift']||keys['Shift'])?2.1:1;
let mx=(keys['a']||keys['arrowleft']?-1:0)+(keys['d']||keys['arrowright']?1:0)+joyX;
let mz=(keys['w']||keys['arrowup']?1:0)+(keys['s']||keys['arrowdown']?-1:0)-joyY;
const len=Math.hypot(mx,mz);if(len>1){mx/=len;mz/=len;}
const prevX=player.x,prevZ=player.z;
player.x=clamp(player.x+mx*360*run*dt,-1120,1120);
player.z=clamp(player.z+mz*300*run*dt,-340,340);
// Grobe Kollision: nicht durch Stations-Kioske laufen (vor der Station stehen bleiben = reden)
if(currentPlanet)currentPlanet.stations.forEach((st,i)=>{const sp=stationPos(i,currentPlanet.stations.length);
const dx=player.x-sp.x,dz=(player.z-sp.z)*1.6,d=Math.hypot(dx,dz);
if(d<62&&d>0.01){player.x=sp.x+dx/d*62;player.z=sp.z+dz/d/1.6;}});
player.depth=player.z/340;
if(Math.abs(mx)>0.08)player.dir=mx>0?1:-1;
if(len>0.1)player.walk+=dt*(run>1?13:9);
player.camX+=(player.x-player.camX)*Math.min(1,dt*4.5);
player.camZ+=(player.z-player.camZ)*Math.min(1,dt*4.5);
if(player.jumpY>0||player.vy>0){player.jumpY+=player.vy*dt*38;player.vy-=26*dt;if(player.jumpY<=0){player.jumpY=0;player.vy=0;}}
if(player.pulse>0)player.pulse=Math.max(0,player.pulse-dt*1.4);
}
function drawSurface(){
const p=currentPlanet,horizon=H*0.56;
const sky=ctx.createLinearGradient(0,0,0,horizon);
sky.addColorStop(0,shade(p.color,-125));sky.addColorStop(0.7,shade(p.color,-45));sky.addColorStop(1,shade(p.color,25));
ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizon+2);
ctx.fillStyle='rgba(255,255,255,.85)';
for(let i=0;i<70;i++){const x=((i*173-player.camX*0.08)%W+W)%W,y=(i*97)%(H*0.4);ctx.fillRect(x,y,1.8,1.8);}
p.galaxy.planets.forEach((o,i)=>{if(o===p)return;const x=W*0.78-i*130-((player.camX*0.05)%40),y=86+i*34,r=17-i*2.4;if(r<5)return;
const sg=ctx.createRadialGradient(x-r*0.4,y-r*0.4,2,x,y,r);sg.addColorStop(0,shade(o.color,80));sg.addColorStop(1,shade(o.color,-80));
ctx.fillStyle=sg;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();});
// Berge am Horizont, Parallax zur Kamera
ctx.fillStyle=shade(p.color,-70);ctx.beginPath();ctx.moveTo(0,horizon);
for(let x=0;x<=W;x+=40){const wx=x+player.camX*0.3;ctx.lineTo(x,horizon-30-Math.abs(Math.sin(wx*0.008))*95-Math.sin(wx*0.03)*14);}
ctx.lineTo(W,horizon);ctx.closePath();ctx.fill();
// Boden mit Perspektive
const gr=ctx.createLinearGradient(0,horizon,0,H);
gr.addColorStop(0,shade(p.color,-18));gr.addColorStop(1,shade(p.color,-95));
ctx.fillStyle=gr;ctx.fillRect(0,horizon,W,H-horizon);
// Tiefenlinien (laufen mit player.z) und Längslinien (mit camX)
ctx.strokeStyle='rgba(255,255,255,.14)';ctx.lineWidth=1;
for(let i=0;i<10;i++){const wz=-380+i*84;const q=surfProject(player.camX,wz);if(q.y<horizon-4||q.y>H+10)continue;
ctx.beginPath();ctx.moveTo(0,q.y);ctx.lineTo(W,q.y);ctx.stroke();}
for(let i=-10;i<=10;i++){const wx=Math.round(player.camX/220)*220+i*220;
const a=surfProject(wx,380),b=surfProject(wx,-380);
ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
// Wege vom Landeplatz zu den Stationen
const shipPos={x:-950,z:0};
ctx.strokeStyle=hexA(p.galaxy.color,0.4);ctx.lineWidth=5;ctx.lineCap='round';
p.stations.forEach((st,i)=>{const sp=stationPos(i,p.stations.length);
const a=surfProject(shipPos.x,shipPos.z),mid=surfProject((shipPos.x+sp.x)/2,sp.z),b=surfProject(sp.x,sp.z);
ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(mid.x,mid.y,b.x,b.y);ctx.stroke();});
ctx.lineWidth=1;
// Objekte von hinten nach vorne zeichnen
const near=nearStation();const items=[];
items.push({z:shipPos.z,fn:()=>{const q=surfProject(shipPos.x,shipPos.z);
if(q.x<-220||q.x>W+220)return;const sv=ship.speed;ship.speed=0;
drawShip(q.x,q.y-58*q.scale,66*q.scale,0);ship.speed=sv;
labelAt(q.x,q.y-150*q.scale,'Dein Schiff · T abheben','#d8c38a');}});
p.stations.forEach((st,i)=>{const sp=stationPos(i,p.stations.length);
items.push({z:sp.z,fn:()=>{const q=surfProject(sp.x,sp.z);const sc=q.scale;
if(q.x<-230||q.x>W+230)return;const isNear=st===near;const kw=118*sc,kh=124*sc;
// Schatten + Kiosk als 3D-artiges Gebäude mit Seite und Dach
ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(q.x,q.y,kw*0.72,12*sc,0,0,7);ctx.fill();
ctx.fillStyle=shade(p.color,-72);ctx.beginPath();
ctx.moveTo(q.x+kw/2,q.y-kh);ctx.lineTo(q.x+kw/2+26*sc,q.y-kh-20*sc);ctx.lineTo(q.x+kw/2+26*sc,q.y-20*sc);ctx.lineTo(q.x+kw/2,q.y);ctx.closePath();ctx.fill();
ctx.fillStyle='rgba(8,10,20,.9)';roundRect(q.x-kw/2,q.y-kh,kw,kh,14*sc);ctx.fill();
ctx.strokeStyle=isNear?'#ffe9b0':hexA(p.color,0.9);ctx.lineWidth=isNear?3:2;roundRect(q.x-kw/2,q.y-kh,kw,kh,14*sc);ctx.stroke();
ctx.fillStyle=p.color;ctx.beginPath();ctx.moveTo(q.x-kw/2-10*sc,q.y-kh);ctx.lineTo(q.x,q.y-kh-36*sc);
ctx.lineTo(q.x+kw/2+26*sc,q.y-kh-20*sc);ctx.lineTo(q.x+kw/2+10*sc,q.y-kh);ctx.closePath();ctx.fill();
ctx.fillStyle='rgba(143,211,255,.22)';roundRect(q.x-44*sc,q.y-kh+14*sc,88*sc,54*sc,8*sc);ctx.fill();
ctx.strokeStyle='rgba(143,211,255,.8)';ctx.lineWidth=1.4;roundRect(q.x-44*sc,q.y-kh+14*sc,88*sc,54*sc,8*sc);ctx.stroke();
ctx.fillStyle='rgba(234,247,255,.94)';ctx.font='300 '+Math.max(9,11*sc)+'px system-ui';ctx.textAlign='center';
wrapText(st.title,q.x,q.y-kh+36*sc,80*sc,14*sc);
drawFigure(q.x+42*sc,q.y,0.8*sc,{color:shade(p.color,35),accent:p.galaxy.color,hair:'#4a3220',prop:'star'},0,1,false);
const bob=Math.sin(performance.now()/380+i)*5*sc;
ctx.fillStyle=isNear?'#ffe9b0':'rgba(255,255,255,.9)';ctx.font='700 '+Math.round(17*sc)+'px system-ui';
ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=7;ctx.fillText('▼',q.x,q.y-kh-48*sc+bob);ctx.shadowBlur=0;
labelAt(q.x,q.y-kh-66*sc,st.title+(isNear?' · E reden':''),p.galaxy.color);}});});
items.push({z:player.z,fn:()=>{const q=surfProject(player.x,player.z);const sc=q.scale;
if(player.pulse>0){ctx.strokeStyle=`rgba(255,233,176,${player.pulse})`;ctx.lineWidth=3;
ctx.beginPath();ctx.ellipse(q.x,q.y-42*sc,(1-player.pulse)*150*sc+24,(1-player.pulse)*66*sc+14,0,0,7);ctx.stroke();}
const bobY=Math.abs(Math.sin(player.walk))*4*sc;drawFigure(q.x,q.y-player.jumpY*sc-bobY,1.08*sc,curChar(),player.walk,player.dir,true);
labelAt(q.x,q.y-player.jumpY*sc-138*sc,curChar().name,p.galaxy.color);}});
items.sort((a,b)=>b.z-a.z).forEach(it=>it.fn());
const surfTitle=p.name+' · '+p.galaxy.name;
const titleY=H<=540?120:W>=1024?158:W>760?176:226; // klar unter Kopf-/Hilfezeile (und auf dem Handy unter der Minimap)
ctx.font='600 '+(W>=1024?17:15)+'px system-ui';ctx.textAlign='center';
const tw=Math.min(W-24,ctx.measureText(surfTitle).width+36);
ctx.fillStyle='rgba(4,6,14,.42)';roundRect(W/2-tw/2,titleY-24,tw,34,17);ctx.fill();
ctx.fillStyle='rgba(255,255,255,.94)';
ctx.shadowColor='rgba(255,255,255,.45)';ctx.shadowBlur=6;
ctx.fillText(surfTitle,W/2,titleY);
ctx.shadowBlur=0;setLabels([]);
}
function labelAt(x,y,text,color){ctx.font='300 11px system-ui';ctx.fillStyle=color;ctx.textAlign='center';
ctx.shadowColor=hexA(color,0.65);ctx.shadowBlur=8;ctx.fillText(text,x,y+3);
ctx.shadowBlur=14;ctx.globalAlpha=0.55;ctx.fillText(text,x,y+3);ctx.globalAlpha=1;ctx.shadowBlur=0;}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function wrapText(t,x,y,maxW,lh){const words=t.split(' ');let line='',yy=y;
for(const w of words){const test=line?line+' '+w:w;
if(ctx.measureText(test).width>maxW&&line){ctx.fillText(line,x,yy);line=w;yy+=lh;}else line=test;}
ctx.fillText(line,x,yy);}
function drawFigure(x,groundY,scale,ch,walk,dir,isPlayer){
const color=typeof ch==='string'?ch:ch.color,accent=(ch&&ch.accent)||'#d8c38a',hair=(ch&&ch.hair)||'#4a3220',prop=(ch&&ch.prop)||'';
const s=54*scale,leg=Math.sin(walk)*s*0.34,arm=Math.cos(walk)*s*0.26;
ctx.save();ctx.translate(x,groundY);ctx.scale(dir,1);
ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,3,s*0.42,s*0.11,0,0,7);ctx.fill();
ctx.strokeStyle='#20263f';ctx.lineWidth=s*0.16;ctx.lineCap='round';
ctx.beginPath();ctx.moveTo(0,-s*0.78);ctx.lineTo(leg,-s*0.38);ctx.lineTo(leg*1.25,0);ctx.stroke();
ctx.beginPath();ctx.moveTo(0,-s*0.78);ctx.lineTo(-leg,-s*0.38);ctx.lineTo(-leg*1.25,0);ctx.stroke();
// Mantel/Körper
const bg=ctx.createLinearGradient(-s*0.3,-s*1.5,s*0.3,-s*0.6);
bg.addColorStop(0,shade(color.startsWith('#')?color:'#888888',45));bg.addColorStop(1,color);
ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(-s*0.30,-s*0.62);ctx.quadraticCurveTo(-s*0.36,-s*1.28,0,-s*1.42);
ctx.quadraticCurveTo(s*0.36,-s*1.28,s*0.30,-s*0.62);ctx.quadraticCurveTo(0,-s*0.48,-s*0.30,-s*0.62);ctx.fill();
ctx.strokeStyle='rgba(216,195,138,.9)';ctx.lineWidth=2;ctx.stroke();
ctx.strokeStyle=color;ctx.lineWidth=s*0.14;
ctx.beginPath();ctx.moveTo(s*0.22,-s*1.24);ctx.lineTo(s*0.38+arm,-s*0.82);ctx.stroke();
ctx.beginPath();ctx.moveTo(-s*0.22,-s*1.24);ctx.lineTo(-s*0.38-arm,-s*0.82);ctx.stroke();
// Kopf + Haar
ctx.fillStyle='#f2c9a0';ctx.beginPath();ctx.arc(s*0.05,-s*1.62,s*0.27,0,7);ctx.fill();
ctx.fillStyle=hair;
ctx.beginPath();ctx.arc(s*0.0,-s*1.72,s*0.28,Math.PI*0.85,Math.PI*2.05);ctx.fill();
ctx.fillStyle='#20263f';ctx.beginPath();ctx.arc(s*0.20,-s*1.62,s*0.045,0,7);ctx.fill();
// Prop je Charakter
ctx.strokeStyle=accent;ctx.fillStyle=accent;ctx.lineWidth=Math.max(2,s*0.05);ctx.shadowColor=accent;ctx.shadowBlur=7;
if(prop==='staff'||prop==='rod'){ctx.beginPath();ctx.moveTo(s*0.52,-s*1.85);ctx.lineTo(s*0.44,-s*0.15);ctx.stroke();
ctx.beginPath();ctx.arc(s*0.53,-s*1.92,s*0.11,0,7);ctx.fill();}
else if(prop==='cape'){ctx.globalAlpha=0.75;ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-s*0.18,-s*1.42);
ctx.quadraticCurveTo(-s*0.78,-s*0.9,-s*0.62,-s*0.28);ctx.quadraticCurveTo(-s*0.3,-s*0.55,-s*0.12,-s*0.7);ctx.closePath();ctx.fill();ctx.globalAlpha=1;}
else if(prop==='wings'){for(const wdir of[-1,1]){ctx.globalAlpha=0.8;ctx.beginPath();
ctx.moveTo(-s*0.1,-s*1.3);ctx.quadraticCurveTo(-s*0.95,-s*(1.75+wdir*0.18),-s*1.02,-s*1.05);
ctx.quadraticCurveTo(-s*0.55,-s*1.12,-s*0.12,-s*0.95);ctx.closePath();ctx.fill();}ctx.globalAlpha=1;}
else if(prop==='bow'){ctx.beginPath();ctx.arc(s*0.55,-s*1.15,s*0.52,-1.25,1.25);ctx.stroke();
ctx.beginPath();ctx.moveTo(s*0.55+Math.cos(-1.25)*s*0.52,-s*1.15+Math.sin(-1.25)*s*0.52);
ctx.lineTo(s*0.55+Math.cos(1.25)*s*0.52,-s*1.15+Math.sin(1.25)*s*0.52);ctx.stroke();}
else if(prop==='frame'){ctx.strokeRect(-s*0.62,-s*2.05,s*1.24,s*2.0);}
else if(prop==='elements'){['#38bdf8','#a16207','#ef4444','#e2e8f0'].forEach((c,i)=>{
ctx.fillStyle=c;ctx.shadowColor=c;ctx.beginPath();
ctx.arc(Math.cos(i*1.57+walk*0.4)*s*0.62,-s*1.25+Math.sin(i*1.57+walk*0.4)*s*0.42,s*0.1,0,7);ctx.fill();});}
else if(prop==='suit'){ctx.fillStyle='#f8fafc';ctx.beginPath();ctx.moveTo(-s*0.13,-s*1.4);ctx.lineTo(s*0.13,-s*1.4);ctx.lineTo(0,-s*0.95);ctx.closePath();ctx.fill();
ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(-s*0.05,-s*1.38);ctx.lineTo(s*0.05,-s*1.38);ctx.lineTo(s*0.03,-s*0.92);ctx.lineTo(-s*0.03,-s*0.92);ctx.closePath();ctx.fill();}
else if(prop==='star'){ctx.beginPath();ctx.arc(s*0.5,-s*1.72,s*0.1,0,7);ctx.fill();}
ctx.shadowBlur=0;
ctx.restore();
}

// ---------- Minimap / Kompass / Gauges ----------
const mm=$('#minimap').getContext('2d');
function drawMinimap(){
mm.clearRect(0,0,118,118);
const scale=118/17500,cx=59,cy=82;
for(const g of GAL){mm.fillStyle=g.color;mm.globalAlpha=0.85;
mm.beginPath();mm.arc(cx+g.center[0]*scale,cy+g.center[2]*scale,7,0,7);mm.fill();}
mm.globalAlpha=1;mm.fillStyle='#fff';
for(const p of planets){mm.beginPath();mm.arc(cx+p.pos[0]*scale,cy+p.pos[2]*scale,1.7,0,7);mm.fill();}
const sx=cx+ship.pos[0]*scale,sy=cy+ship.pos[2]*scale;
mm.save();mm.translate(sx,sy);mm.rotate(Math.atan2(Math.sin(ship.yaw),-Math.cos(ship.yaw))+Math.PI);
mm.fillStyle='#ffe9b0';mm.beginPath();mm.moveTo(0,-7);mm.lineTo(4.5,5);mm.lineTo(-4.5,5);mm.closePath();mm.fill();mm.restore();
if(target){mm.strokeStyle='#ffe9b0';mm.beginPath();mm.arc(cx+target.pos[0]*scale,cy+target.pos[2]*scale,9+Math.sin(performance.now()/300)*2,0,7);mm.stroke();}
}
function updateHUD(nearDist){
const spd=Math.round(Math.abs(ship.speed));
$('#gSpeed').textContent=mode==='surface'?'0':spd;
$('#gSpeedBar').style.width=clamp(spd/1500*100,0,100)+'%';
let tName='Ziel: –',dTxt='–',frac=0;
const nd=(Number.isFinite(nearDist)&&nearDist<1e8)?nearDist:null; // Sentinel (1e9/Infinity) nie anzeigen
if(mode==='surface'&&currentPlanet){tName=currentPlanet.name;dTxt='gelandet';frac=1;}
else if(mode==='landing'&&currentPlanet){tName=currentPlanet.name;dTxt='Landung …';frac=clamp(landT,0,1);}
else if(target){const d=dist3(ship.pos,target.pos);tName='Ziel: '+target.name;dTxt=fmtDist(d);frac=clamp(1-d/5200,0,1);}
else if(nearPlanet&&nd!==null){tName='Nahe: '+nearPlanet.name;dTxt=fmtDist(nd);frac=clamp(1-nd/600,0,1);}
$('#gTarget').textContent=tName;$('#gDist').textContent=dTxt;$('#gDistBar').style.width=(frac*100)+'%';
$('#gAlt').textContent=mode==='surface'?'Oberfläche':mode==='landing'?'Landung':VIEWNAMES[view];
$('#gAltBar').style.width=(mode==='surface'?100:clamp((ship.pos[1]+900)/1800*100,4,100))+'%';
const dirs=['N','NO','O','SO','S','SW','W','NW'];
const idx=((Math.round(ship.yaw/(Math.PI/4))%8)+8)%8;
$('#compass').textContent=dirs[(idx+6)%8]+' '+dirs[(idx+7)%8]+' '+dirs[(idx+1)%8]+' '+dirs[(idx+2)%8];
const prompt=$('#prompt'),land=$('#landBtn');
if(mode==='space'&&nearPlanet){prompt.style.display='block';
prompt.textContent='E / LAND: auf '+nearPlanet.name+' landen ('+fmtDist(nearDist)+')';
land.disabled=false;land.classList.add('ready');if(!land.dataset.wordmark){land.textContent='LAND';}}
else if(mode==='surface'){const st=nearStation();
prompt.style.display=st?'block':'none';if(st)prompt.textContent='E: mit '+st.title+' reden';
land.disabled=!st;land.classList.toggle('ready',!!st);if(!land.dataset.wordmark){land.textContent='REDEN';}}
else{prompt.style.display='none';land.disabled=true;land.classList.remove('ready');if(!land.dataset.wordmark){land.textContent='LAND';}}
const nb=$('#nearBox');
if(mode==='space'&&nearPlanet){nb.style.display='block';
nb.innerHTML='<b>'+nearPlanet.name+'</b><br>'+nearPlanet.galaxy.name+' · '+fmtDist(nearDist)+'<br>'+nearPlanet.desc;}
else nb.style.display='none';
$('#hint').textContent=mode==='surface'
?(desktop?'Auf der Oberfläche: WASD/Pfeile laufen · Maus ziehen = Kamera · Mausrad = Zoom · Shift rennen · Space springen · E reden · Q Fähigkeit · H Held · T abheben'
:'Auf der Oberfläche: frei laufen WASD/Joystick · Shift rennen · Space springen · E reden · Q Fähigkeit · H Held · T abheben')
:(desktop?'Ein Universum, viele Sonnensysteme · Galaxie anklicken = Autopilot · Maus ziehen lenken · Mausrad Tempo · WASD/Pfeile fliegen · E landen · T abheben · V Ansicht · R/F Höhe · M Musik'
:'Ein Universum, viele Sonnensysteme · Sonnensystem antippen = reinfliegen · WASD/Pfeile fliegen · E landen · T abheben · V Ansicht');
}


// ---------- Hintergrundmusik: lokal generiert (WebAudio), keine Dateien/Streams ----------
const VIBES=[
{id:'sternenflug',name:'Sternenflug',desc:'Ruhige Pads für den Flug',root:130.81,scale:[0,4,7,11,14],chords:[[0,4,7,11],[ -3,0,4,7],[-5,-1,2,7],[-1,2,5,9]],bar:8,arp:0.5,wave:'triangle',cut:900,vol:0.5},
{id:'nebeltraum',name:'Nebeltraum',desc:'Tiefe, weiche Flächen',root:98,scale:[0,3,7,10,14],chords:[[0,3,7,10],[-4,0,3,7],[-2,2,5,10],[3,7,10,14]],bar:11,arp:0.22,wave:'sine',cut:520,vol:0.55},
{id:'sonnenwind',name:'Sonnenwind',desc:'Helle, langsame Arpeggios',root:146.83,scale:[0,2,4,7,9,12,14],chords:[[0,4,7,12],[2,5,9,14],[-3,0,4,9],[5,9,12,16]],bar:6.5,arp:0.85,wave:'sine',cut:1500,vol:0.42},
{id:'planetenruhe',name:'Planetenruhe',desc:'Sehr minimal, fast Stille',root:110,scale:[0,7,12,16],chords:[[0,7,12],[-5,2,7],[3,10,15],[-2,5,12]],bar:13,arp:0.14,wave:'sine',cut:640,vol:0.4},
{id:'aus',name:'Aus',desc:'Keine Musik',root:0,scale:[],chords:[],bar:8,arp:0,wave:'sine',cut:800,vol:0}];
let musicState={vibe:'sternenflug',vol:0.6,playing:false};
try{const m=JSON.parse(localStorage.getItem('galaxyTwoMusic')||'null');if(m&&VIBES.some(v=>v.id===m.vibe))musicState=Object.assign(musicState,m);}catch(err){}
let audioCtx=null,masterGain=null,musicTimer=null,musicStep=0,nextBarAt=0,ducked=false;
function saveMusic(){try{localStorage.setItem('galaxyTwoMusic',JSON.stringify({vibe:musicState.vibe,vol:musicState.vol}));}catch(err){}}
function vibeDef(){return VIBES.find(v=>v.id===musicState.vibe)||VIBES[0];}
function applyMusicGain(){if(masterGain&&audioCtx){const t=audioCtx.currentTime;masterGain.gain.cancelScheduledValues(t);masterGain.gain.setTargetAtTime(musicState.vol*0.16*(ducked?0.4:1),t,0.6);}}
function musicDuck(on){ducked=!!on;applyMusicGain();}
function noteFreq(root,semi){return root*Math.pow(2,semi/12);}
function padNote(freq,at,dur,v){const o=audioCtx.createOscillator(),o2=audioCtx.createOscillator(),g=audioCtx.createGain(),f=audioCtx.createBiquadFilter();
o.type=v.wave;o.frequency.value=freq;o2.type='sine';o2.frequency.value=freq*2.003;
f.type='lowpass';f.frequency.value=v.cut;const g2=audioCtx.createGain();g2.gain.value=0.18;
g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(0.055,at+dur*0.35);g.gain.setValueAtTime(0.055,at+dur*0.7);g.gain.linearRampToValueAtTime(0,at+dur);
o.connect(f);o2.connect(g2);g2.connect(f);f.connect(g);g.connect(masterGain);o.start(at);o2.start(at);o.stop(at+dur+0.1);o2.stop(at+dur+0.1);}
function pluck(freq,at,v){const o=audioCtx.createOscillator(),g=audioCtx.createGain(),f=audioCtx.createBiquadFilter();
o.type='sine';o.frequency.value=freq;f.type='lowpass';f.frequency.value=v.cut*1.6;
g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(0.035,at+0.04);g.gain.exponentialRampToValueAtTime(0.0004,at+2.6);
o.connect(f);f.connect(g);g.connect(masterGain);o.start(at);o.stop(at+2.8);}
function scheduleBar(at){const v=vibeDef();if(!v.root)return;const chord=v.chords[musicStep%v.chords.length];
chord.forEach(semi=>padNote(noteFreq(v.root,semi),at,v.bar*1.15,v));
padNote(noteFreq(v.root/2,chord[0]),at,v.bar*1.15,v);
const n=Math.round(v.arp*6);for(let i=0;i<n;i++){const semi=v.scale[(musicStep*2+i*2)%v.scale.length]+12;
pluck(noteFreq(v.root,semi),at+ (i+0.5)*(v.bar/Math.max(1,n)) + Math.sin(musicStep+i)*0.3,v);}
musicStep++;}
function musicTick(){if(!audioCtx)return;while(nextBarAt<audioCtx.currentTime+2.5){scheduleBar(Math.max(nextBarAt,audioCtx.currentTime+0.05));nextBarAt+=vibeDef().bar;}}
function startMusic(){const v=vibeDef();if(!v.root){stopMusic();return;}
const AC=window.AudioContext||window.webkitAudioContext;if(!AC){toast('Musik wird in diesem Browser nicht unterstützt');return;}
if(!audioCtx){audioCtx=new AC();masterGain=audioCtx.createGain();masterGain.gain.value=0;
const comp=audioCtx.createDynamicsCompressor();masterGain.connect(comp);comp.connect(audioCtx.destination);}
if(audioCtx.resume)audioCtx.resume();
applyMusicGain();
if(!musicTimer){nextBarAt=audioCtx.currentTime+0.1;musicStep=0;musicTick();musicTimer=setInterval(musicTick,700);}
musicState.playing=true;}
function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
if(masterGain&&audioCtx)masterGain.gain.setTargetAtTime(0,audioCtx.currentTime,0.4);musicState.playing=false;}
function setVibe(id){if(!VIBES.some(v=>v.id===id))return;musicState.vibe=id;saveMusic();
if(id==='aus')stopMusic();else{stopMusic();startMusic();}
renderMusic();toast(id==='aus'?'Musik aus':'Musik: '+vibeDef().name);}
function renderMusic(){const body=$('#musicPanel .body');if(!body)return;
body.innerHTML=`<h2>🎵 Hintergrundmusik</h2><p class="sub">Dein Vibe für den Flug – lokal generiert, läuft über Flug, Landung und Planeten weiter.</p>
<div class="vibeGrid">${VIBES.map(v=>`<button type="button" class="vibeCard${musicState.vibe===v.id?' on':''}" data-vibe="${v.id}"><b>${v.name}</b><small>${v.desc}</small></button>`).join('')}</div>
<label class="volRow">Lautstärke <input type="range" id="musicVol" min="0" max="100" value="${Math.round(musicState.vol*100)}"></label>
<p class="sub">${musicState.playing?'Spielt gerade: '+vibeDef().name:'Tippe einen Vibe an, um zu starten.'}</p>`;
body.querySelectorAll('[data-vibe]').forEach(b=>b.onclick=()=>setVibe(b.dataset.vibe));
const vol=$('#musicVol');if(vol)vol.oninput=()=>{musicState.vol=vol.value/100;saveMusic();applyMusicGain();};}
function openMusic(){renderMusic();$('#musicPanel').hidden=false;}
$('#musicPanel .close').onclick=()=>{$('#musicPanel').hidden=true;};
$('#musicBtn').onclick=openMusic;

// ---------- Crew: nur an Bord, läuft nicht mit auf Planeten ----------
const CREW=[
{id:'nova',name:'Nova',role:'Pilotin',color:'#7c3aed',accent:'#f5c451',hair:'#2b1a12',prop:'star',hello:'Ich halte den Kurs, du erkundest die Planeten.',qa:[['Wohin fliegen wir?','Tippe unten eine Galaxie an – der Autopilot macht den Rest. YouTube ist rot, Apple weiß-neonblau.'],['Was machst du an Bord?','Kurs, Funk und gute Laune. Auf Planeten gehst du allein, ich bleibe im Schiff.']]},
{id:'milo',name:'Milo',role:'Techniker',color:'#0f766e',accent:'#8fd3ff',hair:'#111827',prop:'rod',hello:'Antrieb läuft rund. Musik gefällig? Taste M.',qa:[['Wie lande ich?','Nah an einen Planeten fliegen und E oder LAND drücken. Abheben geht mit T.'],['Was ist neu?','Hintergrundmusik zum Auswählen – Sternenflug ist mein Favorit.']]},
{id:'ada',name:'Ada',role:'Navigatorin',color:'#b45309',accent:'#ffe9b0',hair:'#4a3220',prop:'frame',hello:'24 Galaxien, 167 Planeten – ich habe alle Karten.',qa:[['Wo finde ich alles?','Oben auf „Lieber lesen statt fliegen?“ – dort steht jede Galaxie mit allen Planeten.'],['Tipp für den Start?','R.Brandt Solutions ist blau, die Coachings gold, welTVision grün, DIP-Partei weiß.']]},
{id:'finn',name:'Finn',role:'Koch & Moral',color:'#15803d',accent:'#fde68a',hair:'#78350f',prop:'cape',hello:'Kantine ist offen. Erst essen, dann landen.',qa:[['Was gibt es heute?','Sternensuppe. Und danach einen ruhigen Flug mit Planetenruhe-Musik.'],['Kommst du mit runter?','Nein, ich bleibe an Bord und passe aufs Schiff auf. Du läufst unten frei rum.']]},
{id:'zoe',name:'Zoe',role:'Funkerin',color:'#be185d',accent:'#f9a8d4',hair:'#1f2937',prop:'bow',hello:'Alle Frequenzen offen – auch zu YouTube und Netflix.',qa:[['Wie öffne ich echte Seiten?','An den Stationen auf den Planeten per Tap – zum Beispiel Videos ansehen oder Pages öffnen.'],['Wer spricht mit mir unten?','Die Stationen und bei den goldenen Planeten die Speaker. Ich bleibe hier am Funk.']]},
{id:'bruno',name:'Bruno',role:'Sicherheit',color:'#334155',accent:'#d8c38a',hair:'#0f172a',prop:'staff',hello:'Alles sicher an Bord. Guten Flug, Captain.',qa:[['Ist Landen sicher?','Jeder Planet ist landbar. Laufen mit WASD oder Joystick, reden mit E.'],['Und wenn ich mich verlaufe?','T drücken, abheben, und ich hole dich mit dem Autopiloten zurück.']]}];
function openBoard(){const body=$('#boardPanel .body');
body.innerHTML=`<h2>⌂ An Bord</h2><p class="sub">Deine Crew bleibt im Raumschiff – auf den Planeten läufst du allein mit deinem Charakter. Tippe jemanden an und rede.</p>
<div class="crewGrid">${CREW.map((c,i)=>`<button type="button" class="crewCard" data-crew="${i}" style="color:${c.accent}">${charSVG(c)}<b>${c.name}</b><small>${c.role}</small></button>`).join('')}</div>
<div id="crewTalk" class="station"><p>„${CREW[0].hello}“ – ${CREW[0].name}, ${CREW[0].role}</p></div>`;
$('#boardPanel').hidden=false;
body.querySelectorAll('[data-crew]').forEach(b=>b.onclick=()=>{const c=CREW[+b.dataset.crew];
$('#crewTalk').innerHTML=`<p>„${c.hello}“ – <b>${c.name}</b>, ${c.role}</p>`+
c.qa.map((q,i)=>`<p><button type="button" class="copyBtn" data-q="${i}">${q[0]}</button></p>`).join('')+`<p id="crewAnswer" class="sub"></p>`;
body.querySelectorAll('[data-q]').forEach(qb=>qb.onclick=()=>{$('#crewAnswer').textContent=c.name+': '+c.qa[+qb.dataset.q][1];});});}
$('#boardPanel .close').onclick=()=>{$('#boardPanel').hidden=true;};
$('#boardBtn').onclick=openBoard;

// ---------- Select your character / Intro ----------
function charSVG(c){
if(c&&c.id==='alisha')return `<img src="assets/alisha-portrait.jpg" alt="Alisha" class="charPortraitImg">`;
const col=c.id==='custom'?sel.customColor:c.color,acc=c.id==='custom'?sel.customAccent:c.accent;
const prop={
staff:`<line x1="78" y1="18" x2="72" y2="128" stroke="${acc}" stroke-width="4" stroke-linecap="round"/><circle cx="79" cy="14" r="8" fill="${acc}"/>`,
rod:`<line x1="78" y1="22" x2="72" y2="128" stroke="${acc}" stroke-width="4" stroke-linecap="round"/><circle cx="79" cy="18" r="6" fill="${acc}"/>`,
cape:`<path d="M42 44 Q8 78 20 126 Q38 104 44 82 Z" fill="${col}" opacity=".8"/>`,
wings:`<path d="M44 52 Q6 20 8 66 Q28 58 44 74 Z" fill="${acc}" opacity=".85"/><path d="M46 62 Q14 44 16 84 Q34 74 46 84 Z" fill="${acc}" opacity=".6"/>`,
bow:`<path d="M76 34 Q98 70 76 106" fill="none" stroke="${acc}" stroke-width="4"/><line x1="76" y1="34" x2="76" y2="106" stroke="${acc}" stroke-width="1.6"/>`,
frame:`<rect x="14" y="8" width="72" height="124" fill="none" stroke="${acc}" stroke-width="3" opacity=".85"/>`,
elements:`<circle cx="16" cy="52" r="7" fill="#38bdf8"/><circle cx="84" cy="52" r="7" fill="#ef4444"/><circle cx="16" cy="96" r="7" fill="#a16207"/><circle cx="84" cy="96" r="7" fill="#e2e8f0"/>`,
suit:`<path d="M43 50 L57 50 L50 76 Z" fill="#f8fafc"/><path d="M47 50 L53 50 L52 82 L48 82 Z" fill="${acc}"/>`,
star:`<circle cx="80" cy="30" r="7" fill="${acc}"/>`}[c.prop]||'';
return `<svg viewBox="0 0 100 140" class="charFig" aria-hidden="true">
<defs><linearGradient id="g${c.id}" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="${col}"/><stop offset=".55" stop-color="${acc}"/><stop offset="1" stop-color="${col}"/></linearGradient></defs>
<ellipse cx="50" cy="132" rx="26" ry="5" fill="rgba(0,0,0,.35)"/>${prop}
<path d="M50 92 L64 130 M50 92 L36 130" stroke="#20263f" stroke-width="10" stroke-linecap="round"/>
<path d="M34 128 Q32 58 50 46 Q68 58 66 128 Q50 118 34 128Z" fill="url(#g${c.id})" stroke="${acc}" stroke-width="1.6"/>
<path d="M62 62 L78 92 M38 62 L24 92" stroke="${col}" stroke-width="9" stroke-linecap="round"/>
<circle cx="53" cy="34" r="17" fill="#f2c9a0"/>
<path d="M36 32 Q38 14 54 15 Q70 16 69 34 Q58 24 46 26 Q38 28 36 32Z" fill="${c.hair}"/>
<circle cx="63" cy="35" r="2.4" fill="#20263f"/></svg>`;}
function applySelection(){
const chip=$('#pilotChip');if(chip){chip.hidden=false;
chip.innerHTML=charSVG(curChar())+`<span style="color:${curChar().accent}">${curChar().name}</span><small>${curChar().ability}</small>`;
chip.style.textShadow=`0 0 9px ${curChar().accent}`;}
}
let setupStep=1;
function openSetup(step){setupStep=step||1;setupOpen=true;$('#setup').hidden=false;renderSetup();}
function closeSetup(){setupOpen=false;$('#setup').hidden=true;try{sessionStorage.setItem('g2PickedThisSession','1');if(sel.charId==='alisha')localStorage.setItem('rb-hero','alisha');}catch(e){}saveSel();applySelection();}
function renderSetup(){
const body=$('#setupBody');
if(setupStep===1){
body.innerHTML=`<h2>Select your character</h2><p class="sub">Deine Figur bleibt überall dieselbe – Pilot im Cockpit, auf jedem Planeten, an jeder Station.</p>
<div class="cardGrid">${[...CHARS].sort((a,b)=>(b.id==='alisha'?1:0)-(a.id==='alisha'?1:0)).map(c=>`<button type="button" class="selCard${sel.charId===c.id?' on':''}${c.id==='alisha'?' featuredAlisha':''}" data-char="${c.id}" style="color:${c.id==='custom'?sel.customAccent:c.accent}">${charSVG(c)}<b>${c.name}</b><small>${c.ability}</small></button>`).join('')}</div>
<div class="customRow" ${sel.charId==='custom'?'':'hidden'}><label>Hauptfarbe <input type="color" id="customColor" value="${sel.customColor}"></label>
<label>Akzent <input type="color" id="customAccent" value="${sel.customAccent}"></label></div>
<div class="setupBtns"><button type="button" id="setupNext">Kurze Erklärung</button><button type="button" class="primary" id="setupSkip">🚀 Losfliegen</button></div>`;
body.querySelectorAll('[data-char]').forEach(b=>b.onclick=()=>{sel.charId=b.dataset.char;renderSetup();});
const cc=$('#customColor'),ca=$('#customAccent');
if(cc)cc.oninput=()=>{sel.customColor=cc.value;renderSetup();};
if(ca)ca.oninput=()=>{sel.customAccent=ca.value;renderSetup();};
$('#setupNext').onclick=()=>{setupStep=2;renderSetup();};
$('#setupSkip').onclick=()=>closeSetup();
}else{
body.innerHTML=`<h2>So geht Galaxy Two</h2>
<ol class="introSteps">
<li><b>Fliegen:</b> Du sitzt im Raumschiff. Sonnensystem unten antippen – der Autopilot fliegt dich rein. Oder selbst fliegen mit WASD/Pfeilen und Joystick.</li>
<li><b>Landen:</b> Planet antippen oder nah heranfliegen, dann E oder LAND. Du kannst auf jedem Planeten landen.</li>
<li><b>Rumlaufen:</b> Auf der Oberfläche laufen, rennen (Shift), springen (Space), Fähigkeit (Q), Charakter wechseln (H), abheben (T). Du läufst frei in alle Richtungen über den Planeten, die Kamera folgt dir.</li>
<li><b>Entdecken:</b> Jeder Planet hat sechs Stationen – hingehen, antippen oder E drücken: Tools, Coachings, Formate und Angebote entdecken und Anfrage kopieren.</li>
<li><b>Internet-Galaxien:</b> Neu dabei sind YouTube (rot), Wikipedia (weiß-schwarz), Alphabet/Google (bunt), Apple (weiß-neonblau mit Apfel-Sonne), Hüter des Lichts, GitHub, Spotify, Instagram, Amazon und Netflix. Auf Pages- und Docs-Planeten kannst du lokal Dokumente erstellen, echte Dienste öffnen sich nur per Tap.</li>
<li><b>VR/AR:</b> Wenn dein Gerät WebXR kann, erscheint „In VR/AR ansehen“. In VR stehst du als Charakter in der Galaxie und fliegst das Schiff. In AR stellst du eine Miniatur in den Raum. Auf dem iPhone ohne WebXR-AR gibt es „Im Raum umsehen“.</li></ol>
<p class="sub">${curChar().name} startet ins Raumschiff. Musik gibt es oben über 🎵 oder Taste M, deine Crew wartet an Bord (⌂) und bleibt im Schiff.</p>
<div class="setupBtns"><button type="button" id="setupBack">Zurück</button><button type="button" class="primary" id="setupStart">Start ins Raumschiff</button></div>`;
$('#setupBack').onclick=()=>{setupStep=1;renderSetup();};
$('#setupStart').onclick=()=>{closeSetup();toast('Willkommen an Bord, '+curChar().name+' – Sonnensystem antippen und reinfliegen.');};
}
}
const fsBtn=$('#fsBtn');if(fsBtn)fsBtn.onclick=()=>{
 if(document.fullscreenElement)document.exitFullscreen&&document.exitFullscreen();
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toast('Vollbild hier nicht möglich – F11 geht auch'));
 else toast('Vollbild hier nicht möglich – F11 geht auch');};
$('#helpBtn').onclick=()=>openSetup(2);
$('#changeBtn').onclick=()=>openSetup(1);
applySelection();
let _sessPicked=false;try{_sessPicked=!!sessionStorage.getItem('g2PickedThisSession');}catch(e){}if(!_sessPicked)openSetup(1);

// ---------- Hauptloop: Desktop bis 60 FPS, Handy/Lite ~30 FPS ----------
let rafOn=true;
let last=performance.now(),acc=0;
function frame(now){
if(document.hidden){rafOn=false;return;}
requestAnimationFrame(frame);rafOn=true;
acc+=now-last;last=now;
const frameMs=lite?33:16;if(acc<frameMs)return;const dt=Math.min(acc/1000,0.09);acc=0;
if(window.GalaxyXR&&window.GalaxyXR.active){
for(const p of planets){p.angle+=p.orbitSpeed*dt;placePlanet(p);}
return;}
let nearDist=Infinity;
if(mode==='space'){nearDist=updateSpace(dt);drawSpace();if(autoLand&&nearPlanet===autoLand&&!setupOpen){const ap=autoLand;autoLand=null;startLanding(ap);}}
else if(mode==='landing'){
landT+=dt/2.0;
// Planet wächst, dann Fade zur Oberfläche
drawSpace();
const p=currentPlanet,lt=clamp(landT,0,1),le=lt<.5?2*lt*lt:1-Math.pow(-2*lt+2,2)/2,r=Math.pow(le,1.6)*Math.max(W,H)*0.85+40;
const sg=ctx.createRadialGradient(W/2-r*0.3,H*0.46-r*0.35,r*0.1,W/2,H*0.46,r);
sg.addColorStop(0,shade(p.color,90));sg.addColorStop(0.6,p.color);sg.addColorStop(1,shade(p.color,-100));
ctx.fillStyle=sg;ctx.beginPath();ctx.arc(W/2,H*0.46,r,0,7);ctx.fill();
ctx.fillStyle='rgba(255,255,255,.94)';ctx.font='600 18px system-ui';ctx.textAlign='center';ctx.shadowColor=hexA(p.color,0.8);ctx.shadowBlur=10;
ctx.fillText('Landung auf '+p.name+' …',W/2,H*0.16);ctx.shadowBlur=0;
$('#fade').style.opacity=clamp((landT-0.72)/0.28,0,1);
setLabels([]);
if(landT>=1){mode='surface';document.body.classList.remove('landing');document.body.classList.add('surface');
player.x=-880;player.z=0;player.depth=0;player.jumpY=0;player.camX=-880;player.camZ=0;
setTimeout(()=>{$('#fade').style.opacity=0;},60);
const w3=window.GalaxyWalk3D&&window.GalaxyWalk3D.enter(p,{openStation:st=>openStation(p,st),takeoff});
if(!w3&&window.GalaxyWalk3D&&window.GalaxyWalk3D.showChoice2D)window.GalaxyWalk3D.showChoice2D(p,{takeoff}); // 2D-Fallback: gleiche Landewahl
toast(w3?'Gelandet auf '+p.name+' – lauf mit deinem Helden zu den leuchtenden Stationen':'Gelandet auf '+p.name+' – laufe zu einer Station und drücke E');}
}
else{if(window.GalaxyWalk3D&&window.GalaxyWalk3D.active)return;updateSurface(dt);drawSurface();}
drawMinimap();updateHUD(nearDist);
}
document.body.classList.add('view-ship');
window.__GALAXY={ship,planets,galaxies:GAL,flyToGalaxy,flyToPlanet,
get target(){return target;},get warp(){return warpOn;},setWarp(v){warpOn=!!v;document.body.classList.toggle('warp',warpOn&&!REDUCED_W());},get mode(){return mode;},get nearPlanet(){return nearPlanet;},get sel(){return sel;},get setupOpen(){return setupOpen;},openSetup,closeSetup,curChar,startLanding,actionE,player,openStation,takeoff,stationPos,nearStation,get currentPlanet(){return currentPlanet;},get desktop(){return desktop;},get lite(){return lite;},get surfZoom(){return surfZoom;},fmtDist,layoutLabels,hudZones,updateGalNavHint,openMusic,setVibe,get music(){return musicState;},openBoard,CREW};
if(hadSaved)toast('Willkommen zurück, '+curChar().name+' – Sonnensystem antippen und reinfliegen.');
requestAnimationFrame(frame);

// ---------- v6: Tab im Hintergrund = Rendering pausiert; Galaxienflug per Scrollen/Wischen ----------
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!rafOn){rafOn=true;last=performance.now();acc=0;requestAnimationFrame(frame);}});
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
let galIdx=-1,scrollAcc=0,scrollLock=0,touchY0=null,touchX0=null;
function goGalaxyStep(dir){
 if(setupOpen)return;
 autoLand=null;
 if(galIdx<0){galIdx=dir>0?0:GAL.length-1;}
 else galIdx=(galIdx+dir+GAL.length)%GAL.length;
 const g=GAL[galIdx];
 if(mode==='surface')takeoff();
 $('#planetPanel').hidden=true;
 if(REDUCED){target=null;ship.pos=[g.center[0],g.center[1]+g.maxOrbit*0.35+220,g.center[2]+g.maxOrbit*1.9+900];ship.yaw=0;ship.pitch=-0.08;ship.speed=0;toast('Galaxie '+(galIdx+1)+'/'+GAL.length+': '+g.name);}
 else{flyToGalaxy(g);toast('Galaxienflug '+(galIdx+1)+'/'+GAL.length+': '+g.name+(dir>0?' ↓':' ↑'));}
 document.querySelectorAll('#galNav button').forEach((b,i)=>b.classList.toggle('tourHere',i===galIdx));
}
function scrollStep(d){if(mode!=='space')return;const t=performance.now();scrollAcc+=d;if(t<scrollLock)return;if(Math.abs(scrollAcc)<40)return;goGalaxyStep(scrollAcc>0?1:-1);scrollAcc=0;scrollLock=t+900;}
addEventListener('wheel',e=>{if(e.target.closest&&e.target.closest('.panel,#setup,#galNav'))return;if(!$('#planetPanel').hidden||!$('#listPanel').hidden)return;scrollStep(e.deltaY);},{passive:true});
canvas.addEventListener('touchstart',e=>{if(e.touches.length===1){touchY0=e.touches[0].clientY;touchX0=e.touches[0].clientX;}else touchY0=null;},{passive:true});
canvas.addEventListener('touchend',e=>{if(touchY0===null)return;const t=e.changedTouches[0],dy=touchY0-t.clientY,dx=touchX0-t.clientX;touchY0=null;if(Math.abs(dy)>70&&Math.abs(dy)>Math.abs(dx)*1.4)goGalaxyStep(dy>0?1:-1);},{passive:true});
addEventListener('keydown',e=>{if(setupOpen)return;const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;if(e.key==='PageDown'||e.key===']'){e.preventDefault();goGalaxyStep(1);}else if(e.key==='PageUp'||e.key==='['){e.preventDefault();goGalaxyStep(-1);}});
$('#galNav').addEventListener('click',e=>{const b=e.target.closest('button[data-gal]');if(b){galIdx=+b.dataset.gal;document.querySelectorAll('#galNav button').forEach((x,i)=>x.classList.toggle('tourHere',i===galIdx));}});
$('#tourNext').onclick=()=>goGalaxyStep(1);
$('#tourPrev').onclick=()=>goGalaxyStep(-1);
