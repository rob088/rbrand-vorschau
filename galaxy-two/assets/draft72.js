// Galaxy Two v7.2 (lokaler Entwurf) – Doppelklick-Schnellflug (Warp), Kategorie-Versum-Hinweis, Konzept-Karte „G-Domains“.
// Kein Netzwerk, keine Speicherung außer nichts; keine Bestellung, kein Checkout.
(function(){
'use strict';
const $=s=>document.querySelector(s);
const G=()=>window.__GALAXY;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function toast(t){const el=$('#toast');if(!el)return;el.textContent=t;el.style.opacity=1;clearTimeout(toast.tm);toast.tm=setTimeout(()=>{el.style.opacity='';},2600);}

// ---------- Doppelklick-Schnellflug ----------
function warpTo(kind,ref){
 const g=G();if(!g)return;
 if(kind==='planet'&&ref.infoOnly){g.flyToPlanet(ref);return;}
 if(kind==='planet'){g.flyToPlanet(ref);}else{g.flyToGalaxy(ref);}
 if(reduce){
  // reduzierte Bewegung: ohne schnellen Flug direkt ans Ziel setzen
  const t=g.target;if(t){const stop=kind==='planet'?ref.r*4.2+40:(ref.maxOrbit||600)+400;g.ship.pos=[t.pos[0],t.pos[1]+(kind==='planet'?0:120),t.pos[2]+stop];}
 }
 g.setWarp(!reduce);
 toast('⚡ Schnellflug: '+(ref.short||ref.name)+(kind==='planet'?' – Landung folgt automatisch':''));
}
function labelTarget(el){
 const g=G();if(!g||!el)return null;const txt=(el.textContent||'').trim();
 if(el.classList.contains('gal')){const gal=g.galaxies.find(x=>(x.short||x.name)===txt||x.name===txt);return gal?{kind:'galaxy',ref:gal}:null;}
 const p=g.planets.find(x=>x.name===txt&&(!el.style.color||true));
 return p?{kind:'planet',ref:p}:null;
}
function nearestLabel(x,y,maxD){
 let best=null,bd=maxD;
 document.querySelectorAll('#labels .plabel').forEach(el=>{if(el.style.display==='none')return;const r=el.getBoundingClientRect();const d=Math.hypot((r.left+r.right)/2-x,(r.top+r.bottom)/2-y);if(d<bd){bd=d;best=el;}});
 return best;
}
// Ziel beim ersten Klick/Tipp sperren: Der erste Klick startet den Autopilot, dadurch verschieben sich Labels,
// und der zweite Klick bzw. das dblclick-Ereignis träfe sonst ein anderes (verschobenes) Label.
let locked=null;
function rawTarget(e){
 let el=e.target&&e.target.closest&&e.target.closest('.plabel');
 if(!el&&e.target&&e.target.id==='sky'){const hit=G().planets.find(p=>p.infoOnly&&p.screen&&Math.hypot(e.clientX-p.screen.x,e.clientY-p.screen.y)<=Math.max(22,p.screen.r*1.3));if(hit)return {kind:'planet',ref:hit};}
 if(!el&&e.target&&e.target.id==='sky')el=nearestLabel(e.clientX,e.clientY,170);
 return labelTarget(el);
}
function blocked(e){return !!(e.target&&e.target.closest&&e.target.closest('.panel,#setup,#seekBar,#aiChat,#gdomPanel,button:not(.plabel),nav,header,input'));}
document.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch')return; if(e.button!==undefined&&e.button!==0)return;
 const g=G();if(!g||g.mode!=='space'||g.setupOpen||blocked(e))return;
 const now=performance.now();
 if(locked&&now-locked.t<500&&Math.hypot(e.clientX-locked.x,e.clientY-locked.y)<24){locked.second=true;locked.t2=now;const lt=locked.target;setTimeout(()=>warpTo(lt.kind,lt.ref),0);return;}
 const t=rawTarget(e);
 locked=t?{t:now,x:e.clientX,y:e.clientY,target:t,second:false}:null;
},true);
document.addEventListener('dblclick',e=>{
 const g=G();if(!g||g.mode!=='space'||g.setupOpen)return;
 if(e.target.closest&&e.target.closest('.panel,#setup,#seekBar,#aiChat,#gdomPanel,button:not(.plabel),nav,header,input'))return;
 let el=e.target.closest&&e.target.closest('.plabel');
 if(!el&&e.target.id==='sky'){const hit=g.planets.find(p=>p.infoOnly&&p.screen&&Math.hypot(e.clientX-p.screen.x,e.clientY-p.screen.y)<=Math.max(22,p.screen.r*1.3));if(hit){e.preventDefault();g.flyToPlanet(hit);return;}}
 if(!el&&e.target.id==='sky')el=nearestLabel(e.clientX,e.clientY,170);
 let t=labelTarget(el);
 if(locked&&performance.now()-locked.t<900){t=locked.target;if(locked.second){locked=null;return;}locked=null;} // gesperrtes Ziel vom ersten Klick (schon beim zweiten pointerdown ausgeführt)
 else if(!t&&e.target.id==='sky'){
  // irgendwo im Raum: nächstes sichtbares Ziel in Klickrichtung, sonst die nächste Galaxie voraus
  el=nearestLabel(e.clientX,e.clientY,1e9);t=labelTarget(el);
 }
 if(!t)return;
 e.preventDefault();warpTo(t.kind,t.ref);
},{capture:true});
// Doppel-Tipp auf Touch-Geräten
let lastTap=0,lastX=0,lastY=0;
const sky=$('#sky');
if(sky)sky.addEventListener('pointerup',e=>{
 if(e.pointerType!=='touch')return;const now=performance.now();
 if(now-lastTap<340&&Math.hypot(e.clientX-lastX,e.clientY-lastY)<30){lastTap=0;const g=G();if(!g||g.mode!=='space')return;
  const hit=g.planets.find(p=>p.infoOnly&&p.screen&&Math.hypot(e.clientX-p.screen.x,e.clientY-p.screen.y)<=Math.max(22,p.screen.r*1.3));if(hit){g.flyToPlanet(hit);return;}
  const el=nearestLabel(e.clientX,e.clientY,170)||nearestLabel(e.clientX,e.clientY,1e9);const t=labelTarget(el);if(t)warpTo(t.kind,t.ref);return;}
 lastTap=now;lastX=e.clientX;lastY=e.clientY;});

// ---------- Knöpfe: Shoppy-Versum + G-Domains-Konzept ----------
const top=$('#topBtns');
const shopBtn=document.createElement('button');shopBtn.type='button';shopBtn.id='shopBtn';shopBtn.textContent='🛍 Shoppy-Versum';shopBtn.title='Kategorie-Versum: Shopping nach Kategorien';
const gdBtn=document.createElement('button');gdBtn.type='button';gdBtn.id='gdomBtn';gdBtn.textContent='◇ G-Domains · Konzept 2027';gdBtn.title='Konzept-Entwurf · geplant 2027 · unverbindlich';
if(top){top.appendChild(shopBtn);top.appendChild(gdBtn);}
shopBtn.onclick=()=>{const g=G();const gal=g&&g.galaxies.find(x=>x.id==='shoppy');if(!gal)return;
 if(window.GalaxyWalk3D&&window.GalaxyWalk3D.active)g.takeoff();
 g.flyToGalaxy(gal);if(!reduce)g.setWarp(true);
 toast('🛍 Shoppy-Versum – Kategorien: Taschen, Marken, Mode, Elektronik, Produkte');};

const panel=document.createElement('section');panel.id='gdomPanel';panel.className='glass';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','false');panel.setAttribute('aria-labelledby','gdomTitle');
panel.innerHTML='<button type="button" class="gdClose" aria-label="Konzept schließen">×</button>'+
 '<p class="gdBadge">Konzept-Entwurf · geplant 2027 · unverbindlich</p>'+
 '<h2 id="gdomTitle">G-Domains (Konzept · geplant 2027)</h2>'+
 '<p class="gdLead">Vision für 2027: <b>Geplante Initiative / gGmbH-Konzept 2027</b>. Noch keine bestehende Organisation – alles hier ist eine unverbindliche Idee im Entwurf.</p>'+
 '<h3>Kategorie-Versen</h3><p>Idee: das Internet nach und nach in Kategorie-Versen abbilden – zum Beispiel das <b>Shoppy-Versum</b> mit Kategorien wie Taschen, Marken, Mode, Elektronik und Produkte.</p>'+
 '<h3>G-Domains-Stufen <span class="gdTag">Konzept-Idee / Entwurf</span></h3>'+
 '<ul class="gdTiers"><li><b>5 G-Domains</b><span>kostenlos</span><i>Konzept-Idee / Entwurf</i></li>'+
 '<li><b>10 G-Domains</b><span>10 €</span><i>Konzept-Idee / Entwurf</i></li>'+
 '<li><b>Unlimited</b><span>25 € privat / 50 €</span><i>Konzept-Idee / Entwurf · genaue Staffelung offen</i></li></ul>'+
 '<p class="gdNote">Unverbindlich: keine Bestellung, kein Kauf, keine Anmeldung. Preise und Umfang können sich ändern.</p>'+
 '<button type="button" class="gdShop" id="gdShop">🛍 Zum Shoppy-Versum fliegen</button>';
document.body.appendChild(panel);
function openGd(){panel.hidden=false;panel.classList.remove('in');void panel.offsetWidth;panel.classList.add('in');}
function closeGd(){panel.hidden=true;}
gdBtn.onclick=()=>panel.hidden?openGd():closeGd();
panel.querySelector('.gdClose').onclick=closeGd;
$('#gdShop').onclick=()=>{closeGd();shopBtn.onclick();};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){closeGd();}});
window.GalaxyDraft72={warpTo,openGd,closeGd};
})();
