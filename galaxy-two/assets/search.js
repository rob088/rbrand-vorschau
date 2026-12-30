// Galaxy Two v7 – Neon-Suche + KI-Mikrofon (Web Speech API des Browsers, de-DE). Kein API-Key, kein externer Dienst im Code.
(function(){
'use strict';
const $=s=>document.querySelector(s);
const G=()=>window.__GALAXY;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s||'').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9.]+/g,' ').trim();
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const cmdQuery=v=>norm(v).replace(/^(bitte )?(flieg(e)?|fliege mich|bring mich|zeig( mir)?|lande?( mich)?|gehe?|suche?|offne|oeffne|navigiere)( bitte)?( (zu|zur|zum|nach|auf|in|im|den|die|das|dem|der))*\s*/,'').replace(/ (fliegen|landen|bitte)$/,'').trim();
let index=null;
function host(u){try{return new URL(u).hostname.replace(/^www\./,'');}catch(e){return '';}}
function buildIndex(){
 const g=G();if(!g)return [];const out=[];
 g.galaxies.forEach((gal,gi)=>{const pl=g.planets.filter(p=>p.galaxy===gal);
  const hosts=new Set();pl.forEach(p=>p.stations.forEach(s=>{const h=host(s.link);if(h)hosts.add(h);}));
  out.push({kind:'galaxy',label:gal.short||gal.name,sub:'Galaxie · '+pl.length+' Planeten',keys:[gal.name,gal.short,gal.id,...hosts].map(norm),gal,planet:pl[0],color:gal.color});});
 g.planets.forEach(p=>{const hosts=[...new Set(p.stations.map(s=>host(s.link)).filter(Boolean))];
  out.push({kind:'planet',label:p.name,sub:'Planet · '+(p.galaxy.short||p.galaxy.name),keys:[p.name,p.name+' '+p.galaxy.short,p.galaxy.short+' '+p.name,...hosts].map(norm),planet:p,color:p.color||p.galaxy.color});
  p.stations.forEach((s,i)=>{if(!s.title)return;out.push({kind:'station',label:s.title,sub:'Station · '+p.name+' · '+(p.galaxy.short||p.galaxy.name),keys:[s.title+' '+p.name,p.name+' '+s.title,s.title+' '+p.galaxy.short].map(norm),planet:p,station:i,color:p.galaxy.color});});
 });
 return out;
}
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let prev=Array.from({length:n+1},(_,j)=>j);
 for(let i=1;i<=m;i++){const cur=[i];for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur;}return prev[n];}
function scoreKey(q,k){
 if(!k)return 0;if(k===q)return 100;if(k.startsWith(q))return 85-Math.min(20,k.length-q.length);
 if(k.split(' ').some(w=>w.startsWith(q)))return 72;if(k.includes(q))return 60;
 const head=k.slice(0,Math.max(q.length,3));const d=lev(q,head);if(q.length>=3&&d<=Math.max(1,Math.floor(q.length/4)))return 52-d*8;
 let i=0;for(const c of k){if(c===q[i])i++;if(i===q.length)break;}if(i===q.length&&q.length>=3)return 30;
 return 0;}
function search(qRaw,limit){
 if(!index||!index.length)index=buildIndex();
 const q=norm(qRaw);if(!q)return [];
 const res=[];for(const it of index){let best=0;for(const k of it.keys){const s=scoreKey(q,k);if(s>best)best=s;}
  if(best>0){const w=it.kind==='galaxy'?6:it.kind==='planet'?3:-14;res.push({it,s:best+w});}}
 res.sort((a,b)=>b.s-a.s);
 const seen=new Set(),out=[];for(const r of res){const key=r.it.kind+r.it.label+r.it.sub;if(seen.has(key))continue;seen.add(key);out.push(r.it);if(out.length>=(limit||8))break;}
 return out;
}
let pendingStation=null;
function go(it){
 const g=G();if(!g||!it||!it.planet)return;closeBar();
 pendingStation=it.kind==='station'?{planet:it.planet,i:it.station}:null;
 if(g.mode==='surface'&&g.currentPlanet===it.planet){if(pendingStation)applyPending();return;}
 g.flyToPlanet(it.planet);
 if(it.kind==='planet'&&it.planet.infoOnly){pendingStation=null;return;}
 toast((it.kind==='galaxy'?'Autopilot zur Galaxie '+it.label:'Autopilot: '+it.planet.name)+' – Landung folgt automatisch');
}
function applyPending(){
 if(!pendingStation)return;const g=G();
 if(g.mode!=='surface'||g.currentPlanet!==pendingStation.planet)return;
 const w=window.GalaxyWalk3D;
 if(w&&w.active){if(w.state&&w.state.intro<1)return;w.walkTo(pendingStation.i);}
 else g.openStation(pendingStation.planet,pendingStation.planet.stations[pendingStation.i]);
 pendingStation=null;
}
setInterval(()=>{if(pendingStation&&!document.hidden)applyPending();},400);
function toast(t){const el=$('#toast');if(!el)return;el.textContent=t;el.style.opacity=1;clearTimeout(toast.tm);toast.tm=setTimeout(()=>{el.style.opacity='';},2600);}

// ---------- UI ----------
const btns=document.createElement('span');btns.id='seekBtns';
btns.innerHTML='<button id="seekBtn" type="button" class="neon seekMain" aria-label="Spring hin – Suche öffnen" title="Galaxie, Planet oder Website suchen (/)">'+
 '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg><span class="seekLbl">Spring hin</span></button>'+
 (SR?'<button id="micBtn" type="button" class="neon mic" aria-label="KI-Sprachsteuerung" title="Sprachsuche & Befehle: „Flieg zu YouTube“, „Lande auf Shorts“, „Zurück ins All“">'+
 '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>':'');
const top=$('#topBtns');if(top)top.insertBefore(btns,top.firstChild);else{btns.classList.add('floating');document.body.appendChild(btns);}
const bar=document.createElement('section');bar.id='seekBar';bar.hidden=true;bar.setAttribute('role','search');bar.setAttribute('aria-label','Galaxie-Suche');
bar.innerHTML='<div class="seekRow"><svg class="seekIco" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><input id="seekInput" type="search" autocomplete="off" spellcheck="false" placeholder="Galaxie, Planet oder Website – z. B. YouTube, Shorts, Pinterest" aria-label="Suchen" aria-controls="seekList">'+
 (SR?'<button id="seekMic" type="button" class="neon mic" aria-label="Sprechen">🎙</button>':'')+'<button id="seekClose" type="button" aria-label="Suche schließen">×</button></div>'+
 '<p id="seekStatus" class="seekHint">'+(SR?'Tippen oder sprechen: „Flieg zu YouTube“, „Lande auf Shorts“, „Zurück ins All“.':'Sprachsteuerung gibt es in diesem Browser nicht (z. B. Firefox) – Tippen geht immer. Für Sprache: Chrome, Edge oder Safari.')+'</p>'+
 '<div id="seekChips" aria-label="Beispiele">'+['Flieg zu YouTube','Lande auf Patreon','Zeig mir alle Galaxien','Zurück ins All'].map(c=>'<button type="button" class="chip">'+c+'</button>').join('')+'</div><ul id="seekList" role="listbox"></ul>';
document.body.appendChild(bar);
const input=$('#seekInput'),list=$('#seekList');let results=[],selI=0;
function render(){list.innerHTML=results.map((r,i)=>'<li role="option" data-i="'+i+'" class="'+(i===selI?'on':'')+'" aria-selected="'+(i===selI)+'"><i style="background:'+esc(r.color||'#8fd3ff')+'"></i><b>'+esc(r.label)+'</b><span>'+esc(r.sub)+'</span></li>').join('')||(input.value.trim()?'<li class="none">Nichts gefunden – anders schreiben?</li>':'');}
input.addEventListener('input',()=>{results=search(cmdQuery(input.value)||input.value);selI=0;render();document.dispatchEvent(new CustomEvent('galaxy:text',{detail:{text:input.value,final:false,source:'typed'}}));});
input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){selI=Math.min(results.length-1,selI+1);render();e.preventDefault();}
 else if(e.key==='ArrowUp'){selI=Math.max(0,selI-1);render();e.preventDefault();}
 else if(e.key==='Enter'){if(results[selI])go(results[selI]);else runCommand(input.value);e.preventDefault();}
 else if(e.key==='Escape'){closeBar();e.stopPropagation();}});
list.addEventListener('click',e=>{const li=e.target.closest('li[data-i]');if(li)go(results[+li.dataset.i]);});
function openBar(){bar.hidden=false;bar.classList.remove('open');void bar.offsetWidth;bar.classList.add('open');document.body.classList.add('seeking');input.focus();if(input.value)input.dispatchEvent(new Event('input'));}
function closeBar(){bar.hidden=true;document.body.classList.remove('seeking');stopMic();}
$('#seekBtn').onclick=()=>bar.hidden?openBar():closeBar();
$('#seekClose').onclick=closeBar;
$('#seekChips').addEventListener('click',e=>{const c=e.target.closest('.chip');if(!c)return;input.value=c.textContent;document.dispatchEvent(new CustomEvent('galaxy:text',{detail:{text:c.textContent,final:true,source:'chip'}}));runCommand(c.textContent);});
addEventListener('keydown',e=>{const t=e.target,tag=(t&&t.tagName)||'';if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return;if(e.key==='/'&&!document.body.classList.contains('walk3d')){e.preventDefault();openBar();}});

// ---------- Sprache ----------
let rec=null,listening=false;
function setStatus(t){const s=$('#seekStatus');if(s)s.textContent=t;}
function stopMic(){if(rec&&listening){try{rec.stop();}catch(e){}}listening=false;document.body.classList.remove('listening');}
function runCommand(text){
 const raw=String(text||'').trim();const t=norm(raw);if(!t)return;const g=G();
 if(/^(zuruck|zurueck)( ins (all|weltall|raumschiff|schiff))?$|abheben|starte?n?$|ins all/.test(t)){closeBar();if(g&&g.mode==='surface'){g.takeoff();toast('Zurück ins All');}else toast('Du bist schon im All');return;}
 if(/(alle|liste)( der)? (galaxien|planeten)|zeig mir alles/.test(t)){closeBar();const b=$('#listBtn');if(b)b.click();return;}
 if(/(nachste|naechste) galaxie/.test(t)){closeBar();const b=$('#tourNext');if(b)b.click();return;}
 if(/(vorige|letzte|vorherige) galaxie/.test(t)){closeBar();const b=$('#tourPrev');if(b)b.click();return;}
 const q=t.replace(/^(bitte )?(flieg(e)?|fliege mich|bring mich|zeig( mir)?|lande?( mich)?|gehe?|suche?|offne|oeffne|navigiere)( bitte)?( (zu|zur|zum|nach|auf|in|im|den|die|das|dem|der))*\s*/,'').replace(/ (fliegen|landen|bitte)$/,'').trim();
 input.value=raw;const r=search(q||t,8);results=r;selI=0;render();
 if(r[0]){setStatus('Verstanden: „'+raw+'“ → '+r[0].label+' ('+r[0].sub+')');setTimeout(()=>go(r[0]),reduceMotion?0:600);}
 else setStatus('Verstanden: „'+raw+'“ – dazu habe ich nichts gefunden.');
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function startMic(){
 if(!SR)return;if(listening){stopMic();return;}
 if(bar.hidden){bar.hidden=false;document.body.classList.add('seeking');}
 try{rec=new SR();}catch(e){setStatus('Mikrofon nicht verfügbar.');return;}
 rec.lang='de-DE';rec.interimResults=true;rec.maxAlternatives=1;
 // Datenschutz: wenn der Browser es kann, Spracherkennung nur auf dem Gerät (processLocally); sonst Standard des Browsers.
 try{if('processLocally' in rec)rec.processLocally=true;}catch(e){}
 rec.onresult=e=>{let fin='',tmp='';for(let i=0;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)fin+=r[0].transcript;else tmp+=r[0].transcript;}
  const all=(fin+' '+tmp).trim();if(all){input.value=all;setStatus('Ich höre: „'+all+'“ …');voicePreview(all,!tmp&&!!fin);}};
 rec.onerror=e=>{setStatus(e.error==='not-allowed'||e.error==='service-not-allowed'?'Mikrofon nicht erlaubt – bitte im Browser freigeben oder tippen.':'Nicht verstanden – nochmal oder tippen.');};
 rec.onend=()=>{listening=false;document.body.classList.remove('listening');};
 try{rec.start();listening=true;document.body.classList.add('listening');setStatus('Ich höre zu … z. B. „Flieg zu YouTube“');}catch(e){setStatus('Mikrofon konnte nicht starten.');}
}
// ---------- Live-Vorschau beim Sprechen + „An KI senden“ (OpenClaw WebChat, vorbereitet) ----------
const CFG=window.GALAXY_CONFIG||{};const AI_URL=String(CFG.AI_CHAT_URL||CFG.OPENCLAW_WEBCHAT_URL||'').trim();
const vp=document.createElement('section');vp.id='voicePrev';vp.hidden=true;vp.setAttribute('aria-live','polite');vp.setAttribute('aria-label','Sprach-Vorschau');
vp.innerHTML='<button type="button" class="vpClose" aria-label="Vorschau schließen">×</button><p class="vpText" id="vpText"></p><div id="vpCard"></div>'+
 '<div class="vpBtns"><button type="button" id="vpGo" class="neonBtn">🚀 Hinfliegen</button><button type="button" id="vpAI" class="neonBtn pink">'+(AI_URL?'✦ An KI senden':'✦ KI-Anbindung folgt')+'</button><button type="button" id="vpCopy" class="neonBtn ghost">Text kopieren</button></div>';
document.body.appendChild(vp);
let vpMatch=null,vpTextVal='';
function voicePreview(text,final){
 vpTextVal=String(text||'').trim();document.dispatchEvent(new CustomEvent('galaxy:text',{detail:{text:vpTextVal,final:!!final,source:'voice'}}));vp.hidden=false;vp.classList.toggle('final',!!final);
 $('#vpText').textContent=vpTextVal?('„'+vpTextVal+'“'+(final?'':' …')):'…';
 const t=norm(vpTextVal);
 if(final&&/^(zuruck|zurueck)( ins (all|weltall|raumschiff|schiff))?$|abheben|ins all|(nachste|naechste|vorige|vorherige|letzte) galaxie/.test(t)){runCommand(vpTextVal);vp.hidden=true;return;}
 const q=t.replace(/^(bitte )?(flieg(e)?|fliege mich|bring mich|zeig( mir)?|lande?( mich)?|gehe?|suche?|offne|oeffne|navigiere)( bitte)?( (zu|zur|zum|nach|auf|in|im|den|die|das|dem|der))*\s*/,'').replace(/ (fliegen|landen|bitte)$/,'').trim();
 const r=q?search(q,1):[];vpMatch=r[0]||null;
 $('#vpCard').innerHTML=vpMatch?'<div class="vpCard" style="--c:'+esc(vpMatch.color||'#7df9ff')+'"><i></i><div><b>'+esc(vpMatch.label)+'</b><span>'+esc(vpMatch.sub)+'</span></div></div>':(final?'<p class="vpNone">Kein passender Planet – du kannst den Text an die KI senden.</p>':'');
 $('#vpGo').disabled=!vpMatch;
}
$('#vpGo').onclick=()=>{if(vpMatch){vp.hidden=true;go(vpMatch);}};
$('#vpAI').onclick=()=>{if(!vpTextVal)return;
 if(window.GalaxyAI){window.GalaxyAI.open(vpTextVal);return;}
 if(AI_URL){const u=AI_URL+(AI_URL.includes('?')?'&':'?')+'draft='+encodeURIComponent(vpTextVal);window.open(u,'_blank','noopener');toast('An KI gesendet (OpenClaw WebChat)');}
 else{toast('KI-Anbindung folgt – Text kannst du kopieren');}};
$('#vpCopy').onclick=async()=>{try{await navigator.clipboard.writeText(vpTextVal);toast('Text kopiert');}catch(e){const r=document.createRange();r.selectNodeContents($('#vpText'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);toast('Text markiert – jetzt kopieren');}};
vp.querySelector('.vpClose').onclick=()=>{vp.hidden=true;};
if(SR){$('#micBtn').onclick=startMic;$('#seekMic').onclick=startMic;}
window.GalaxySeek={search,go,runCommand,voicePreview,open:openBar,close:closeBar,get voice(){return !!SR;}};
})();
