// Universal Solutions – Galaxien anfliegen. Eigene Canvas-Engine, keine Abhängigkeiten.
// Steuerung wie Free Flight: WASD/Pfeile, Joystick, E landen/reden, T abheben, V Ansicht.
'use strict';
const BUILD='Build 2026-12-16 · Galaxie v5';
const $=s=>document.querySelector(s);
const canvas=$('#sky'),ctx=canvas.getContext('2d');
const coarse=matchMedia('(pointer:coarse)').matches;
const lite=coarse||new URLSearchParams(location.search).has('lite')||Math.min(innerWidth,innerHeight)<600;
if(coarse)document.body.classList.add('coarse');
$('#build').textContent=BUILD+(lite?' · Lite':'');
let W=0,H=0,DPR=1;
function resize(){DPR=Math.min(devicePixelRatio||1,lite?1.25:1.75);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);}
addEventListener('resize',resize);resize();

function placePlanet(p){const g=p.galaxy;p.pos[0]=g.center[0]+Math.cos(p.angle)*p.orbitR;p.pos[1]=g.center[1]+p.yOff+Math.sin(p.angle*2)*10;p.pos[2]=g.center[2]+Math.sin(p.angle)*p.orbitR*0.82;}
// ---------- Welt aus Daten ----------
const GAL=window.GALAXIES;
const planets=[];
GAL.forEach((g,gi)=>{
const step=g.planets.length>8?64:92;
g.planets.forEach((p,pi)=>{
p.galaxy=g;p.orbitR=215+pi*step;p.angle=(pi/Math.max(1,g.planets.length))*Math.PI*2+gi*0.7;
p.orbitSpeed=0.014/(1+pi*0.35);p.yOff=((pi%3)-1)*26;
p.pos=[0,0,0];placePlanet(p);
p.r=pi===0?44:30+(pi%3)*5;p.ring=(pi%3===1);p.seed=gi*31+pi*7+3;
planets.push(p);
});
g.maxOrbit=215+(g.planets.length-1)*step;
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
const ship={pos:[0,640,3350],yaw:0,pitch:-0.05,roll:0,speed:0};
let mode='space'; // space | landing | surface
let view=0; // 0 Cockpit, 1 Schiff, 2 Übersicht
const VIEWNAMES=['Cockpit','Schiff','Übersicht'];
let target=null; // {kind:'planet'|'galaxy',ref,pos,name}
let nearPlanet=null,currentPlanet=null,landT=0;
const player={x:0,depth:0,vy:0,jumpY:0,dir:1,walk:0,hero:0,pulse:0};
const HEROES=[['Robin','#1e3a8a'],['Maya','#f8fafc'],['Eric','#312e81'],['Christine','#0f766e'],['Simon','#0284c7'],['Doris','#78716c']];
const keys={};let joyX=0,joyY=0,dragDX=0,dragDY=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function toast(t){const el=$('#toast');el.textContent=t;el.style.opacity=1;clearTimeout(toast._t);toast._t=setTimeout(()=>el.style.opacity=0,2600);}

// ---------- HUD aufbauen ----------
$('#legend').innerHTML=GAL.map(g=>`<div style="color:${g.color}"><i style="background:${g.color}"></i><span style="color:${g.color}">${g.short}</span></div>`).join('');
$('#galNav').innerHTML=GAL.map((g,i)=>`<button type="button" data-gal="${i}" style="border-color:${g.color};color:${g.color}"><i style="background:${g.color};color:${g.color}"></i>${g.name}</button>`).join('');
$('#galNav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)flyToGalaxy(GAL[+b.dataset.gal]);});
function flyToGalaxy(g){if(mode==='surface')takeoff();target={kind:'galaxy',ref:g,pos:g.center,name:g.name};toast('Autopilot ins Sonnensystem: '+g.name+' – Planet antippen zum Landen');}
function flyToPlanet(p){if(mode==='surface')takeoff();target={kind:'planet',ref:p,pos:p.pos,name:p.name};toast('Autopilot: '+p.name+' ('+p.galaxy.name+')');}

// Listen-Ansicht
function buildList(){
$('#listPanel .body').innerHTML=GAL.map(g=>`<div class="listGal"><h3 style="color:${g.color}">${g.name}</h3><p class="sub">${g.desc}</p>`+
g.planets.map(p=>`<button type="button" data-planet="${planets.indexOf(p)}"><b>${p.name}</b> <span>– ${p.desc}</span><br><span>Stationen: ${p.stations.map(s=>s.title).join(' · ')}</span></button>`).join('')+'</div>').join('');
}
buildList();
$('#listBtn').onclick=()=>{$('#listPanel').hidden=false;};
$('#listPanel .close').onclick=()=>{$('#listPanel').hidden=true;};
$('#listPanel .body').addEventListener('click',e=>{const b=e.target.closest('button[data-planet]');if(!b)return;$('#listPanel').hidden=true;flyToPlanet(planets[+b.dataset.planet]);});
$('#planetPanel .close').onclick=()=>{$('#planetPanel').hidden=true;};

// ---------- Stationen-Panel + Finder + Anfrage ----------
const PROBLEMS=[['Belege und Buchhaltung unsortiert','Buchhaltung'],['Angebote dauern zu lange','Tool Planet'],['Kunden- und Projektakten verstreut','CRM & Kundenakte'],['Termine oder Wartungen werden vergessen','Wartung & Termine'],['Anfragen kommen unstrukturiert rein','Webseite'],['Keine Webseite oder kaum Sichtbarkeit','Webseite'],['Team- und Urlaubsplanung ist Chaos','Dashboard']];
function openStation(p,st){
const finder=p.name==='Tool Planet'?`<div class="station finder"><h3>Wo klemmt es bei dir?</h3>`+
PROBLEMS.map((pr,i)=>`<label><input type="checkbox" class="prob" value="${i}">${pr[0]}</label>`).join('')+
`<p id="finderResult">Kreuze an, was zutrifft – du bekommst eine Ersteinschätzung.</p></div>`:'';
$('#planetPanel .body').innerHTML=`<p class="sub" style="color:${p.galaxy.color}">${p.galaxy.name} · ${p.name}</p><h2>${st.title}</h2><p>${st.text}</p>`+
(st.link?`<p><button type="button" class="tapBtn" id="tapLink">${st.title} öffnen</button></p>`:'')+finder+
`<div class="station"><h3>Anfrage kopieren</h3><textarea id="enquiry">Hallo Brandt Solutions, ich war auf dem Planeten ${p.name} (${p.galaxy.name}) und möchte mehr erfahren. Mein Thema: </textarea>
<p><button type="button" class="copyBtn" id="copyBtn">Nachricht kopieren</button></p>
<p class="sub">Nachricht kopieren und direkt an uns schicken – wir melden uns persönlich zurück.</p></div>`;
$('#planetPanel').hidden=false;
const tap=$('#tapLink');if(tap)tap.onclick=()=>window.open(st.link,'_blank','noopener');
$('#copyBtn').onclick=async()=>{const t=$('#enquiry').value;try{await navigator.clipboard.writeText(t);toast('Anfrage kopiert');}catch(e){$('#enquiry').select();document.execCommand&&document.execCommand('copy');toast('Anfrage markiert – bitte kopieren');}};
const probs=[...document.querySelectorAll('.prob')];
probs.forEach(c=>c.onchange=()=>{const sel=probs.filter(x=>x.checked).map(x=>PROBLEMS[+x.value]);
const tier=sel.length===0?'':sel.length===1?'Klein 300 €':sel.length<=3?'Mittel 600 €':'Heavy 2.400 €';
$('#finderResult').textContent=sel.length?`Empfehlung: ${[...new Set(sel.map(s=>s[1]))].join(', ')} · Ersteinschätzung ${tier} (unverbindlich, finales Angebot nach Prüfung).`:'Kreuze an, was zutrifft – du bekommst eine Ersteinschätzung.';});
}

// ---------- Eingaben ----------
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;keys[e.key]=true;
if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
if(k==='e')actionE(); if(k==='t'&&mode==='surface')takeoff();
if(k==='v'&&mode==='space'){view=(view+1)%3;document.body.classList.remove('view-cockpit','view-ship','view-overview');document.body.classList.add('view-'+['cockpit','ship','overview'][view]);toast('Ansicht: '+VIEWNAMES[view]);}
if(k==='h'&&mode==='surface'){player.hero=(player.hero+1)%HEROES.length;toast('Held: '+HEROES[player.hero][0]);}
if(k==='q'&&mode==='surface'){player.pulse=1;toast(HEROES[player.hero][0]+' wirkt eine Fähigkeit');}
if(k===' '&&mode==='surface'&&player.jumpY===0)player.vy=7.5;
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;keys[e.key]=false;});
let dragging=false,lastPX=0,lastPY=0;
canvas.addEventListener('pointerdown',e=>{dragging=true;lastPX=e.clientX;lastPY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;dragDX+=(e.clientX-lastPX)*0.004;dragDY+=(e.clientY-lastPY)*0.003;lastPX=e.clientX;lastPY=e.clientY;});
canvas.addEventListener('pointerup',()=>dragging=false);
// Joystick
const joy=$('#joy'),stick=$('#stick');let joyId=null;
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);joyMove(e);});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e);});
const joyEnd=()=>{joyId=null;joyX=joyY=0;stick.style.transform='';};
joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
function joyMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
joyX=clamp((e.clientX-cx)/(r.width/2),-1,1);joyY=clamp((e.clientY-cy)/(r.height/2),-1,1);
stick.style.transform=`translate(${joyX*34}px,${joyY*34}px)`;}

function actionE(){
if(mode==='space'&&nearPlanet)startLanding(nearPlanet);
else if(mode==='surface'){const st=nearStation();if(st)openStation(currentPlanet,st);}
}
$('#landBtn').onclick=actionE;
$('#takeoffHud').onclick=()=>{if(mode==='surface')takeoff();};
function startLanding(p){mode='landing';landT=0;currentPlanet=p;target=null;$('#fade').style.opacity=0;toast('Landung auf '+p.name+' …');}
function takeoff(){mode='space';document.body.classList.remove('surface');$('#planetPanel').hidden=true;
if(currentPlanet){ship.pos=[currentPlanet.pos[0],currentPlanet.pos[1]+currentPlanet.r*3.2,currentPlanet.pos[2]+currentPlanet.r*6];}
ship.speed=60;toast('Abgehoben – weiter geht der Flug');}
function stationX(i,n){return n===1?0:(i/(n-1)-0.5)*Math.min(1500,220*n);}
function nearStation(){if(!currentPlanet)return null;let best=null,bd=1e9;
currentPlanet.stations.forEach((s,i)=>{const d=Math.abs(player.x-stationX(i,currentPlanet.stations.length))+Math.abs(player.depth)*2;if(d<bd){bd=d;best=s;}});
return bd<130?best:null;}

// ---------- Projektion ----------
function basis(){const cy=Math.cos(ship.yaw),sy=Math.sin(ship.yaw),cp=Math.cos(ship.pitch),sp=Math.sin(ship.pitch);
return{fwd:[sy*cp,sp,-cy*cp],right:[cy,0,sy],up:[-sy*sp,cp,cy*sp]};}
function project(p,b,cam){const dx=p[0]-cam[0],dy=p[1]-cam[1],dz=p[2]-cam[2];
const x=dx*b.right[0]+dy*b.right[1]+dz*b.right[2];
const y=dx*b.up[0]+dy*b.up[1]+dz*b.up[2];
const z=dx*b.fwd[0]+dy*b.fwd[1]+dz*b.fwd[2];
if(z<8)return null;const f=Math.min(H*0.95,Math.max(W*0.92,320));let sx=W/2+f*x/z,sy=H*0.46-f*y/z;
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
el.className='plabel'+(it.gal?' gal':'');el.textContent=it.text;el.style.color=it.color;el.style.borderColor=hexA(it.color,0.42);el.style.textShadow=`0 0 7px ${hexA(it.color,0.65)},0 1px 4px rgba(0,0,0,.85)`;
el.onclick=it.onclick;});}

// ---------- Flug-Update ----------
function updateSpace(dt){
for(const p of planets){p.angle+=p.orbitSpeed*dt;placePlanet(p);}
if(target&&target.kind==='planet')target.pos=target.ref.pos;
const turn=(keys['a']||keys['arrowleft']?-1:0)+(keys['d']||keys['arrowright']?1:0)+joyX;
const pitchIn=(keys['arrowup']?1:0)+(keys['arrowdown']?-1:0)-joyY*0.7;
ship.yaw+=turn*1.5*dt+dragDX;ship.pitch=clamp(ship.pitch+pitchIn*0.9*dt-dragDY,-1.1,1.1);
dragDX=dragDY=0;
ship.roll+=((-turn*0.32)-ship.roll)*Math.min(1,dt*5);
let thrust=0;
if(keys['w']||keys['arrowup'])thrust=1; if(keys['s']||keys['arrowdown'])thrust=-0.55;
if(joyY<-0.25)thrust=Math.max(thrust,-joyY);
if(target){
const d=dist3(ship.pos,target.pos);
const wantYaw=Math.atan2(target.pos[0]-ship.pos[0],-(target.pos[2]-ship.pos[2]));
let dy=wantYaw-ship.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;
ship.yaw+=clamp(dy,-1.6*dt,1.6*dt);ship.roll+=((clamp(-dy,-0.4,0.4))-ship.roll)*Math.min(1,dt*4);
const horiz=Math.hypot(target.pos[0]-ship.pos[0],target.pos[2]-ship.pos[2]);
ship.pitch+= (clamp(Math.atan2(target.pos[1]-ship.pos[1],horiz),-0.9,0.9)-ship.pitch)*Math.min(1,dt*2.5);
const stopAt=target.kind==='planet'?target.ref.r*4.2:target.ref.maxOrbit+330;
thrust=d>stopAt?clamp((d-stopAt)/700,0.18,1):0;
if(d<=stopAt+6){const t=target;target=null;ship.speed*=0.25;
toast(t.kind==='planet'?t.name+' erreicht – E oder LAND zum Landen':t.name+' erreicht – Planet antippen oder weiterfliegen');}
if(keys['a']||keys['d']||keys['arrowleft']||keys['arrowright']||Math.abs(joyX)>0.6)target=null; // manuell übernehmen
}
const maxSpeed=target&&dist3(ship.pos,target.pos)>1700?1500:640;
ship.speed+= (thrust*maxSpeed-ship.speed)*Math.min(1,dt*(thrust?0.9:0.55));
if(Math.abs(ship.speed)<0.4&&!thrust)ship.speed=0;
const b=basis();
ship.pos[0]+=b.fwd[0]*ship.speed*dt;ship.pos[1]+=b.fwd[1]*ship.speed*dt;ship.pos[2]+=b.fwd[2]*ship.speed*dt;
if(keys['r'])ship.pos[1]+=140*dt; if(keys['f'])ship.pos[1]-=140*dt;
// nächster Planet
nearPlanet=null;let bd=1e18;
for(const p of planets){const d=dist3(ship.pos,p.pos);if(d<bd){bd=d;nearPlanet=p;}}
if(bd>nearPlanet.r*5.2)nearPlanet=null;
return bd;
}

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
const sg2=ctx.createRadialGradient(qc.x-rSun*0.3,qc.y-rSun*0.35,rSun*0.1,qc.x,qc.y,rSun*1.15);
sg2.addColorStop(0,'#ffffff');sg2.addColorStop(0.45,gal.color2||gal.color);sg2.addColorStop(1,gal.color);
ctx.fillStyle=sg2;ctx.beginPath();ctx.arc(qc.x,qc.y,rSun,0,7);ctx.fill();
const halo=ctx.createRadialGradient(qc.x,qc.y,rSun*0.8,qc.x,qc.y,rSun*3.1);
halo.addColorStop(0,hexA(gal.color2||gal.color,0.55));halo.addColorStop(1,hexA(gal.color,0));
ctx.fillStyle=halo;ctx.beginPath();ctx.arc(qc.x,qc.y,rSun*3.1,0,7);ctx.fill();}});
}
// Planeten
const labelItems=[];
for(const p of planets){
const q=project(p.pos,b,cam);if(!q)continue;
const r=Math.max(2.2,p.r*q.scale);
if(q.x<-r*3||q.x>W+r*3||q.y<-r*3||q.y>H+r*3)continue;
drawList.push({z:q.z,fn:()=>{
ctx.globalAlpha=1;
// Glow
const rg=ctx.createRadialGradient(q.x,q.y,r*0.6,q.x,q.y,r*2.1);
rg.addColorStop(0,hexA(p.color,0.35));rg.addColorStop(1,hexA(p.color,0));
ctx.fillStyle=rg;ctx.beginPath();ctx.arc(q.x,q.y,r*2.1,0,7);ctx.fill();
if(p.ring){ctx.strokeStyle=hexA(p.color,0.75);ctx.lineWidth=Math.max(1,r*0.13);
ctx.beginPath();ctx.ellipse(q.x,q.y,r*1.75,r*0.42,-0.32,0,7);ctx.stroke();}
const sg=ctx.createRadialGradient(q.x-r*0.38,q.y-r*0.42,r*0.1,q.x,q.y,r*1.05);
sg.addColorStop(0,shade(p.color,95));sg.addColorStop(0.45,p.color);sg.addColorStop(1,shade(p.color,-105));
ctx.fillStyle=sg;ctx.beginPath();ctx.arc(q.x,q.y,r,0,7);ctx.fill();
// Kontinente/Bänder
if(r>14){ctx.save();ctx.beginPath();ctx.arc(q.x,q.y,r,0,7);ctx.clip();
ctx.globalAlpha=0.28;ctx.fillStyle=shade(p.color,-55);
for(let i=0;i<4;i++){const yy=q.y-r*0.6+i*r*0.38+Math.sin(p.seed+i)*r*0.08;
ctx.beginPath();ctx.ellipse(q.x+Math.cos(p.seed*2+i)*r*0.3,yy,r*0.85,r*0.14,0.12,0,7);ctx.fill();}
ctx.globalAlpha=0.5;ctx.fillStyle='#fff';
ctx.beginPath();ctx.ellipse(q.x,q.y-r*0.88,r*0.42,r*0.17,0,0,7);ctx.fill();ctx.restore();ctx.globalAlpha=1;}
if(nearPlanet===p){ctx.strokeStyle='#ffe9b0';ctx.lineWidth=2;ctx.setLineDash([7,6]);
ctx.beginPath();ctx.arc(q.x,q.y,r*1.28,performance.now()/500,performance.now()/500+7);ctx.stroke();ctx.setLineDash([]);}
}});
const d=dist3(ship.pos,p.pos);
if((d<1750||view===2)&&q.x>-40&&q.x<W+40&&q.y>56&&q.y<H-130)
labelItems.push({x:clamp(q.x,64,W-64),y:q.y-r-8,text:p.name,color:p.color,z:q.z,onclick:()=>flyToPlanet(p)});
}
// Galaxie-Labels wenn weit weg / Übersicht
for(const gal of GAL){const q=project(gal.center,b,cam);if(!q)continue;
const d=dist3(ship.pos,gal.center);
if((d>820||view===2)&&q.x>-90&&q.x<W+90&&q.y>64&&q.y<H-150)
labelItems.push({x:clamp(q.x,86,W-86),y:q.y-44,text:gal.name+' · '+gal.short,color:gal.color,z:q.z,gal:true,onclick:()=>flyToGalaxy(gal)});}
drawList.sort((a,b2)=>b2.z-a.z).forEach(d=>d.fn());
ctx.globalAlpha=1;
labelItems.sort((a,b2)=>a.z-b2.z);
labelItems.sort((a,b2)=>(b2.gal?1:0)-(a.gal?1:0));setLabels(mode==='space'?labelItems.slice(0,20):[]);
// Schiff-Ansicht: eigenes Schiff von hinten
if(view===1&&mode==='space')drawShip(W/2,H*0.72,Math.min(W,H)*0.16,ship.roll);
if(view===0&&mode==='space')drawNose();
// Zielanzeige
if(target&&mode==='space'){const q=project(target.pos,b,cam);
if(q){ctx.strokeStyle='#ffe9b0';ctx.lineWidth=1.6;const r=17+Math.sin(performance.now()/240)*3;
ctx.beginPath();ctx.arc(q.x,q.y,r,0,7);ctx.stroke();
ctx.beginPath();ctx.moveTo(q.x-r-8,q.y);ctx.lineTo(q.x-r+4,q.y);ctx.moveTo(q.x+r-4,q.y);ctx.lineTo(q.x+r+8,q.y);ctx.stroke();}
else{ // Rand-Pfeil
ctx.fillStyle='rgba(255,233,176,.9)';ctx.font='600 18px system-ui';ctx.textAlign='center';ctx.shadowColor='rgba(255,233,176,.7)';ctx.shadowBlur=8;
ctx.fillText('➤ Ziel',W/2,120);ctx.shadowBlur=0;}}
}
function drawShip(x,y,s,roll){
ctx.save();ctx.translate(x,y);ctx.rotate(roll*0.8);
const flame=clamp(Math.abs(ship.speed)/520,0.12,1);
const fg=ctx.createRadialGradient(0,s*0.55,2,0,s*0.55,s*(0.7+flame));
fg.addColorStop(0,'rgba(255,240,190,.95)');fg.addColorStop(0.4,'rgba(143,211,255,.75)');fg.addColorStop(1,'rgba(143,211,255,0)');
ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(0,s*0.62,s*0.34,s*(0.55+flame*0.75),0,0,7);ctx.fill();
ctx.fillStyle='#2a3358'; // Flügel
ctx.beginPath();ctx.moveTo(-s*0.18,0);ctx.lineTo(-s*1.25,s*0.62);ctx.lineTo(-s*0.95,s*0.72);ctx.lineTo(-s*0.2,s*0.42);ctx.closePath();ctx.fill();
ctx.beginPath();ctx.moveTo(s*0.18,0);ctx.lineTo(s*1.25,s*0.62);ctx.lineTo(s*0.95,s*0.72);ctx.lineTo(s*0.2,s*0.42);ctx.closePath();ctx.fill();
ctx.strokeStyle='#d8c38a';ctx.lineWidth=2;ctx.stroke();
const bg=ctx.createLinearGradient(-s*0.3,0,s*0.3,0);
bg.addColorStop(0,'#141a33');bg.addColorStop(0.5,'#8fa8d8');bg.addColorStop(1,'#141a33');
ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(0,-s*1.05);ctx.quadraticCurveTo(s*0.34,-s*0.2,s*0.27,s*0.55);
ctx.lineTo(-s*0.27,s*0.55);ctx.quadraticCurveTo(-s*0.34,-s*0.2,0,-s*1.05);ctx.fill();
ctx.strokeStyle='rgba(216,195,138,.85)';ctx.stroke();
const cg=ctx.createRadialGradient(-s*0.07,-s*0.42,2,0,-s*0.35,s*0.24);
cg.addColorStop(0,'#eaf7ff');cg.addColorStop(1,'#2a7fd6');
ctx.fillStyle=cg;ctx.beginPath();ctx.ellipse(0,-s*0.34,s*0.15,s*0.27,0,0,7);ctx.fill();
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

// ---------- Oberfläche ----------
function updateSurface(dt){
const run=(keys['shift']||keys['Shift'])?2.1:1;
let mx=(keys['a']||keys['arrowleft']?-1:0)+(keys['d']||keys['arrowright']?1:0)+joyX;
let mz=(keys['w']||keys['arrowup']?1:0)+(keys['s']||keys['arrowdown']?-1:0)-joyY;
const n=currentPlanet.stations.length,lim=Math.min(820,120*n+220);
player.x=clamp(player.x+mx*330*run*dt,-lim,lim);
player.depth=clamp(player.depth+mz*dt*0.9,-1,1);
if(mx)player.dir=mx>0?1:-1;
if(Math.abs(mx)+Math.abs(mz)>0.1)player.walk+=dt*(run>1?13:9);
if(player.jumpY>0||player.vy>0){player.jumpY+=player.vy*dt*38;player.vy-=26*dt;if(player.jumpY<=0){player.jumpY=0;player.vy=0;}}
if(player.pulse>0)player.pulse=Math.max(0,player.pulse-dt*1.4);
}
function drawSurface(){
const p=currentPlanet,camX=player.x;
const sky=ctx.createLinearGradient(0,0,0,H*0.62);
sky.addColorStop(0,shade(p.color,-125));sky.addColorStop(0.7,shade(p.color,-45));sky.addColorStop(1,shade(p.color,25));
ctx.fillStyle=sky;ctx.fillRect(0,0,W,H*0.62);
// Sterne + Nachbarplaneten am Himmel
ctx.fillStyle='rgba(255,255,255,.85)';
for(let i=0;i<70;i++){const x=((i*173-camX*0.08)%W+W)%W,y=(i*97)%(H*0.42);ctx.fillRect(x,y,1.8,1.8);}
p.galaxy.planets.forEach((o,i)=>{if(o===p)return;const x=W*0.78-i*130-((camX*0.05)%40),y=86+i*34,r=17-i*2.4;if(r<5)return;
const sg=ctx.createRadialGradient(x-r*0.4,y-r*0.4,2,x,y,r);sg.addColorStop(0,shade(o.color,80));sg.addColorStop(1,shade(o.color,-80));
ctx.fillStyle=sg;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();});
// Berge
ctx.fillStyle=shade(p.color,-70);ctx.beginPath();ctx.moveTo(0,H*0.62);
for(let x=0;x<=W;x+=40){const wx=x+camX*0.35;ctx.lineTo(x,H*0.62-46-Math.abs(Math.sin(wx*0.008))*95-Math.sin(wx*0.03)*14);}
ctx.lineTo(W,H*0.62);ctx.closePath();ctx.fill();
// Boden
const gr=ctx.createLinearGradient(0,H*0.62,0,H);
gr.addColorStop(0,shade(p.color,-18));gr.addColorStop(1,shade(p.color,-95));
ctx.fillStyle=gr;ctx.fillRect(0,H*0.62,W,H*0.38);
ctx.strokeStyle='rgba(255,255,255,.13)';ctx.lineWidth=1;
for(let i=0;i<9;i++){const y=H*0.64+Math.pow(i/8,1.7)*H*0.34;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
for(let i=-8;i<=8;i++){const x=W/2+i*W*0.13-((camX*1.4)%(W*0.13));ctx.beginPath();ctx.moveTo(W/2+i*36,H*0.62);ctx.lineTo(x,H);ctx.stroke();}
// Gelandetes Schiff links
const shipX=W/2+(-Math.min(820,120*p.stations.length+220)-70-camX);
if(shipX>-180&&shipX<W+180){ctx.save();ctx.translate(shipX,H*0.80);ctx.scale(0.85,0.85);ctx.translate(-shipX,-H*0.80);
const sv=ship.speed;ship.speed=0;drawShip(shipX,H*0.80,64,0);ship.speed=sv;ctx.restore();
labelAt(shipX,H*0.80-96,'Dein Schiff · T abheben','#d8c38a');}
// Stationen
const n=p.stations.length,near=nearStation();
p.stations.forEach((st,i)=>{
const sx=stationX(i,n),x=W/2+(sx-camX),depthY=H*0.80;
if(x<-190||x>W+190)return;
const isNear=st===near;
// Kiosk
ctx.fillStyle='rgba(8,10,20,.88)';roundRect(x-56,depthY-118,112,118,14);ctx.fill();
ctx.strokeStyle=isNear?'#ffe9b0':hexA(p.color,0.9);ctx.lineWidth=isNear?3:2;roundRect(x-56,depthY-118,112,118,14);ctx.stroke();
ctx.fillStyle=p.color;ctx.beginPath();ctx.moveTo(x-66,depthY-118);ctx.lineTo(x,depthY-152);ctx.lineTo(x+66,depthY-118);ctx.closePath();ctx.fill();
// Bildschirm
ctx.fillStyle='rgba(143,211,255,.22)';roundRect(x-42,depthY-104,84,52,8);ctx.fill();
ctx.strokeStyle='rgba(143,211,255,.8)';ctx.lineWidth=1.4;roundRect(x-42,depthY-104,84,52,8);ctx.stroke();
ctx.fillStyle='rgba(234,247,255,.92)';ctx.font='600 11px system-ui';ctx.textAlign='center';
wrapText(st.title,x,depthY-84,78,14);
// Figur an der Station
drawFigure(x+38,depthY,0.82,shade(p.color,35),0,1,false);
// Marker
const bob=Math.sin(performance.now()/380+i)*5;
ctx.fillStyle=isNear?'#ffe9b0':'rgba(255,255,255,.9)';ctx.font='700 17px system-ui';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=7;
ctx.fillText('▼',x,depthY-162+bob);ctx.shadowBlur=0;
if(isNear)labelAt(x,depthY-196,st.title+' · E reden','#ffe9b0');
});
// Spielerfigur
const py=H*0.80+player.depth*46;
if(player.pulse>0){ctx.strokeStyle=`rgba(255,233,176,${player.pulse})`;ctx.lineWidth=3;
ctx.beginPath();ctx.ellipse(W/2,py-42,(1-player.pulse)*150+24,(1-player.pulse)*66+14,0,0,7);ctx.stroke();}
drawFigure(W/2,py-player.jumpY,1.06,HEROES[player.hero][1],player.walk,player.dir,true);
labelAt(W/2,py-player.jumpY-132,HEROES[player.hero][0],'#f8fafc');
ctx.fillStyle='rgba(255,255,255,.82)';ctx.font='600 12px system-ui';ctx.textAlign='center';ctx.shadowColor='rgba(255,255,255,.45)';ctx.shadowBlur=6;
ctx.fillText(p.name+' · '+p.galaxy.name+' — laufen WASD/Joystick · Shift rennen · Space springen · Q Fähigkeit · H Held · T abheben',W/2,64);
ctx.shadowBlur=0;setLabels([]);
}
function labelAt(x,y,text,color){ctx.font='600 11.5px system-ui';const w=ctx.measureText(text).width+18;
ctx.fillStyle='rgba(6,9,20,.38)';roundRect(x-w/2,y-13,w,23,12);ctx.fill();
ctx.strokeStyle=hexA(color,0.45);ctx.lineWidth=1;roundRect(x-w/2,y-13,w,23,12);ctx.stroke();
ctx.fillStyle=color;ctx.textAlign='center';ctx.shadowColor=hexA(color,0.7);ctx.shadowBlur=7;ctx.fillText(text,x,y+3);ctx.shadowBlur=0;}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function wrapText(t,x,y,maxW,lh){const words=t.split(' ');let line='',yy=y;
for(const w of words){const test=line?line+' '+w:w;
if(ctx.measureText(test).width>maxW&&line){ctx.fillText(line,x,yy);line=w;yy+=lh;}else line=test;}
ctx.fillText(line,x,yy);}
function drawFigure(x,groundY,scale,color,walk,dir,isPlayer){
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
ctx.fillStyle=isPlayer&&player.hero===1?'#e8c877':'#4a3220';
ctx.beginPath();ctx.arc(s*0.0,-s*1.72,s*0.28,Math.PI*0.85,Math.PI*2.05);ctx.fill();
ctx.fillStyle='#20263f';ctx.beginPath();ctx.arc(s*0.20,-s*1.62,s*0.045,0,7);ctx.fill();
ctx.restore();
}

// ---------- Minimap / Kompass / Gauges ----------
const mm=$('#minimap').getContext('2d');
function drawMinimap(){
mm.clearRect(0,0,118,118);
const scale=118/9800,cx=59,cy=69;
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
if(target){const d=dist3(ship.pos,target.pos);tName='Ziel: '+target.name;dTxt=Math.round(d)+' m';frac=clamp(1-d/5200,0,1);}
else if(nearPlanet){tName='Nahe: '+nearPlanet.name;dTxt=Math.round(nearDist)+' m';frac=clamp(1-nearDist/600,0,1);}
else if(mode==='surface'&&currentPlanet){tName=currentPlanet.name;dTxt='gelandet';frac=1;}
$('#gTarget').textContent=tName;$('#gDist').textContent=dTxt;$('#gDistBar').style.width=(frac*100)+'%';
$('#gAlt').textContent=mode==='surface'?'Oberfläche':mode==='landing'?'Landung':VIEWNAMES[view];
$('#gAltBar').style.width=(mode==='surface'?100:clamp((ship.pos[1]+900)/1800*100,4,100))+'%';
const dirs=['N','NO','O','SO','S','SW','W','NW'];
const idx=((Math.round(ship.yaw/(Math.PI/4))%8)+8)%8;
$('#compass').textContent=dirs[(idx+6)%8]+' '+dirs[(idx+7)%8]+' '+dirs[(idx+1)%8]+' '+dirs[(idx+2)%8];
const prompt=$('#prompt'),land=$('#landBtn');
if(mode==='space'&&nearPlanet){prompt.style.display='block';
prompt.textContent='E / LAND: auf '+nearPlanet.name+' landen ('+Math.round(nearDist)+' m)';
land.disabled=false;land.classList.add('ready');land.textContent='LAND';}
else if(mode==='surface'){const st=nearStation();
prompt.style.display=st?'block':'none';if(st)prompt.textContent='E: mit '+st.title+' reden';
land.disabled=!st;land.classList.toggle('ready',!!st);land.textContent='REDEN';}
else{prompt.style.display='none';land.disabled=true;land.classList.remove('ready');land.textContent='LAND';}
const nb=$('#nearBox');
if(mode==='space'&&nearPlanet){nb.style.display='block';
nb.innerHTML='<b>'+nearPlanet.name+'</b><br>'+nearPlanet.galaxy.name+' · '+Math.round(nearDist)+' m<br>'+nearPlanet.desc;}
else nb.style.display='none';
$('#hint').textContent=mode==='surface'
?'Auf der Oberfläche: laufen WASD/Joystick · Shift rennen · Space springen · E reden · Q Fähigkeit · H Held · T abheben'
:'Ein Universum, viele Sonnensysteme · Sonnensystem antippen = reinfliegen · WASD/Pfeile fliegen · E landen · T abheben · V Ansicht';
}

// ---------- Hauptloop ~30 FPS ----------
let last=performance.now(),acc=0;
function frame(now){
requestAnimationFrame(frame);
acc+=now-last;last=now;
if(acc<33)return;const dt=Math.min(acc/1000,0.09);acc=0;
let nearDist=1e9;
if(mode==='space'){nearDist=updateSpace(dt);drawSpace();}
else if(mode==='landing'){
landT+=dt/1.7;
// Planet wächst, dann Fade zur Oberfläche
drawSpace();
const p=currentPlanet,r=Math.pow(clamp(landT,0,1),1.6)*Math.max(W,H)*0.85+40;
const sg=ctx.createRadialGradient(W/2-r*0.3,H*0.46-r*0.35,r*0.1,W/2,H*0.46,r);
sg.addColorStop(0,shade(p.color,90));sg.addColorStop(0.6,p.color);sg.addColorStop(1,shade(p.color,-100));
ctx.fillStyle=sg;ctx.beginPath();ctx.arc(W/2,H*0.46,r,0,7);ctx.fill();
ctx.fillStyle='rgba(255,255,255,.94)';ctx.font='600 18px system-ui';ctx.textAlign='center';ctx.shadowColor=hexA(p.color,0.8);ctx.shadowBlur=10;
ctx.fillText('Landung auf '+p.name+' …',W/2,H*0.16);ctx.shadowBlur=0;
$('#fade').style.opacity=clamp((landT-0.72)/0.28,0,1);
setLabels([]);
if(landT>=1){mode='surface';document.body.classList.add('surface');
player.x=-Math.min(820,120*p.stations.length+220)+60;player.depth=0;player.jumpY=0;
setTimeout(()=>{$('#fade').style.opacity=0;},60);
toast('Gelandet auf '+p.name+' – laufe zu einer Station und drücke E');}
}
else{updateSurface(dt);drawSurface();}
drawMinimap();updateHUD(nearDist);
}
document.body.classList.add('view-cockpit');
window.__GALAXY={ship,planets,galaxies:GAL,flyToGalaxy,flyToPlanet,
get target(){return target;},get mode(){return mode;},get nearPlanet(){return nearPlanet;}};
toast('Willkommen an Bord – vor dir das Universum: blau Brandt Solutions, gold Coachings, lila-gold Universal Solutions. Sonnensystem antippen und reinfliegen.');
requestAnimationFrame(frame);
