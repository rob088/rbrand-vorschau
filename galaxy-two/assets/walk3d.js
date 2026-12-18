// Galaxy Two v7 – 3D-Planetenspaziergang: Landen und mit deinem Helden aus dem R.Brandt Free Flight herumlaufen.
// Eigener Code + lokales Three.js (MIT, ../../assets), keine CDNs, keine externen Assets. Helden: ../../assets/heroes.js (prozedural).
import * as THREE from '../../assets/three.module.min.js';
import { buildHero } from '../../assets/heroes.js';

const HEROES=[
 {id:'leo',name:'Leo',role:'Löwenritter · goldgerüsteter Wächter des Ordens',color:'#f2c75a'},
 {id:'simon',name:'Simon',role:'Film- & Visionskrieger · WELTVISION',color:'#7fe7ff'},
 {id:'doris',name:'Doris',role:'Weise von Vision & Flow · goldenes Licht',color:'#ffd980'},
 {id:'lara',name:'Lara',role:'Kriegerin · starke Kämpferin des Ordens',color:'#ff5a6e'},
 {id:'tek',name:'Tek',role:'Tech-Ingenieur · baut Tools für R.Brandt Solutions',color:'#6fd3ff'},
 {id:'mira',name:'Mira',role:'Fülle-Magierin · lila-rosa Magie',color:'#ff9ad5'},
 {id:'bit',name:'Bit',role:'Kleiner Roboter-Begleiter · neugierig, piept gern',color:'#5fe3ff'}];
const KEY='rb-hero';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse=matchMedia('(pointer:coarse)').matches;
const LOW=coarse||Math.min(innerWidth,innerHeight)<600;
const $=s=>document.querySelector(s);
const V3=THREE.Vector3;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

let renderer=null,camera=null,S=null,active=false,raf=0,last=0,opts=null;
const keys={};const joy={x:0,y:0,id:null};
function savedHero(){try{const h=localStorage.getItem(KEY);return HEROES.some(x=>x.id===h)?h:null;}catch(e){return null;}}
function heroInfo(id){return HEROES.find(h=>h.id===id)||HEROES[0];}
function webglOK(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){return false;}}

function buildUI(){
 if($('#w3d'))return;
 const root=document.createElement('div');root.id='w3d';root.hidden=true;
 root.innerHTML='<canvas id="w3dCanvas" tabindex="0" aria-label="3D-Planetenoberfläche: mit deinem Helden herumlaufen"></canvas>'+
 '<div class="w3Top"><button id="w3Back" type="button">🚀 Zurück ins Raumschiff</button><span id="w3Title"></span><button id="w3Hero" type="button">Held wechseln</button></div>'+
 '<p id="w3Hint"></p><div id="w3Joy" aria-label="Thumb-Joystick zum Laufen"><div id="w3Stick"></div></div>'+
 '<button id="w3Act" type="button" hidden></button><button id="w3Jump" type="button" aria-label="Springen">⤒<small>JUMP</small></button><button id="w3Power" type="button" aria-label="Helden-Fähigkeit">✨<small>Power</small></button>'+
 '<div id="w3Cap" aria-live="polite"></div><div id="w3Take" hidden></div>'+
 '<section id="landChoice" class="glass" hidden aria-label="Wie möchtest du den Planeten erkunden?"><p class="lcKick" id="lcKick"></p><h2 id="lcTitle"></h2><div class="lcBtns"><button type="button" id="lcPlanet">🪐 Planetarisch darstellen<small>Auf dem Planeten herumlaufen</small></button><button type="button" id="lcWeb">🌐 Direkt zur Webseite<small id="lcWebSub">Öffnet die echte Webseite in einem neuen Tab</small></button></div><button type="button" id="lcBack" class="lcBack">↩ Zurück ins All</button></section>'+
 '<section id="w3Pick" hidden aria-label="Held wählen"><div class="w3Card"><p class="w3Kick">Wie im R.Brandt Free Flight</p><h2>Wähle deinen Helden</h2><div id="w3Heroes"></div><p class="w3Sub">Deine Wahl gilt auch im Free Flight auf der Startseite.</p></div></section>';
 document.body.appendChild(root);
 $('#w3Heroes').innerHTML=HEROES.map(h=>'<button type="button" data-hero="'+h.id+'"><i style="background:'+h.color+'"></i><b>'+esc(h.name)+'</b><span>'+esc(h.role)+'</span></button>').join('');
 $('#w3Heroes').addEventListener('click',e=>{const b=e.target.closest('button[data-hero]');if(b)pickHero(b.dataset.hero);});
 $('#w3Back').onclick=()=>leave();
 $('#w3Hero').onclick=()=>openPick();
 $('#w3Act').onclick=()=>{if(S&&S.near)openSt(S.near);};
 $('#w3Jump').onclick=jump;$('#w3Power').onclick=ability;
 $('#lcPlanet').onclick=()=>{hideChoice();if(S&&!savedHero())openPick();const cv=$('#w3dCanvas');if(cv&&!coarse)cv.focus({preventScroll:true});};
 $('#lcWeb').onclick=e=>{const u=e.currentTarget.dataset.url;if(u)window.open(u,'_blank','noopener');};
 $('#lcBack').onclick=()=>{hideChoice();leave();};
 $('#w3Hint').textContent=coarse?'Joystick: laufen · Boden antippen = hinlaufen · Station antippen = öffnen':'WASD/Pfeile: laufen · Shift: rennen · Leertaste: springen · Q: Power · E: Station · H: Held · T: zurück ins Schiff · Klick auf den Boden = hinlaufen';
 const jz=$('#w3Joy'),stick=$('#w3Stick');
 const jm=e=>{const r=jz.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const R=Math.max(30,r.width/2),d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d;}
  joy.x=dx/R;joy.y=dy/R;if(Math.abs(joy.x)<.12)joy.x=0;if(Math.abs(joy.y)<.12)joy.y=0;stick.style.transform='translate('+(dx*34/R)+'px,'+(dy*34/R)+'px)';};
 jz.addEventListener('pointerdown',e=>{joy.id=e.pointerId;jz.setPointerCapture(e.pointerId);jm(e);e.preventDefault();});
 jz.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)jm(e);});
 const je=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;stick.style.transform='';};
 jz.addEventListener('pointerup',je);jz.addEventListener('pointercancel',je);
 const cv=$('#w3dCanvas');let pd=null;
 cv.addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY,t:performance.now(),lx:e.clientX,drag:false};});
 cv.addEventListener('pointermove',e=>{if(!pd||!S)return;if(Math.abs(e.clientX-pd.x)>10)pd.drag=true;if(pd.drag&&!coarse){S.yaw-=(e.clientX-pd.lx)*0.006;}pd.lx=e.clientX;});
 cv.addEventListener('pointerup',e=>{if(!pd)return;const p=pd;pd=null;if(p.drag||performance.now()-p.t>450)return;tapAt(e.clientX,e.clientY);});
 addEventListener('resize',()=>{if(renderer&&active)size();});
 addEventListener('keydown',onKey,true);
 addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;},true);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active){last=performance.now();}});
 addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
}
function inField(e){const t=e.target;const tag=(t&&t.tagName)||'';return tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable);}
function panelOpen(){const p=$('#planetPanel');return p&&!p.hidden;}
function onKey(e){
 if(!active||inField(e))return;
 if(choiceOpen){if(e.key==='Escape'){hideChoice();}e.stopImmediatePropagation();return;}
 const k=e.key.toLowerCase();
 if(!$('#w3Pick').hidden){if(k==='arrowleft'||k==='a'||k==='arrowright'||k==='d'){e.preventDefault();pickNav(k==='arrowleft'||k==='a'?-1:1);e.stopImmediatePropagation();return;}if((k==='enter'||k===' ')&&!/BUTTON/.test((e.target&&e.target.tagName)||'')){e.preventDefault();pickHero(pickCur||savedHero()||'leo');e.stopImmediatePropagation();return;}if(k==='escape'&&savedHero()){closePick();e.stopImmediatePropagation();}return;}
 const move=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'];
 if(move.includes(k)){keys[k]=true;if(k.startsWith('arrow'))e.preventDefault();e.stopImmediatePropagation();return;}
 if(k===' '){e.preventDefault();e.stopImmediatePropagation();jump();return;}
 if(k==='e'||k==='enter'){e.stopImmediatePropagation();if(S&&S.near)openSt(S.near);else if(S&&S.intro>=1)caption('Geh zu einer leuchtenden Station.');return;}
 if(k==='q'||k==='f'){e.stopImmediatePropagation();ability();return;}
 if(k==='h'||k==='q'){e.stopImmediatePropagation();if(k==='h')openPick();return;}
 if(k==='t'){e.stopImmediatePropagation();leave();return;}
}
let pickCur=null;
function openPick(){$('#w3Pick').hidden=false;pickCur=(S&&S.heroId)||savedHero()||'leo';document.querySelectorAll('#w3Heroes button').forEach(b=>b.classList.toggle('on',b.dataset.hero===pickCur));}
function pickNav(d){const i=HEROES.findIndex(h=>h.id===pickCur);pickCur=HEROES[(i+d+HEROES.length)%HEROES.length].id;document.querySelectorAll('#w3Heroes button').forEach(b=>b.classList.toggle('on',b.dataset.hero===pickCur));}
function caption(t){const c=$('#w3Cap');if(!c)return;c.textContent=t;c.classList.add('show');clearTimeout(caption.tm);caption.tm=setTimeout(()=>c.classList.remove('show'),reduce?4500:6000);}
function closePick(){$('#w3Pick').hidden=true;}
function pickHero(id){try{localStorage.setItem(KEY,id);}catch(e){}closePick();if(S)setHero(id);toast('Held: '+heroInfo(id).name+' – los geht’s!');}
function toast(t){const el=$('#toast');if(!el)return;el.textContent=t;el.classList.add('on');el.style.opacity=1;clearTimeout(toast.tm);toast.tm=setTimeout(()=>{el.style.opacity='';el.classList.remove('on');},2600);}

function size(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio||1,LOW?1.25:1.75));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
function ensureRenderer(){
 if(renderer)return true;
 try{renderer=new THREE.WebGLRenderer({canvas:$('#w3dCanvas'),antialias:!LOW,powerPreference:'high-performance'});}catch(e){renderer=null;return false;}
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
 camera=new THREE.PerspectiveCamera(62,1,0.1,600);size();return true;
}
function groundH(x,z){const d=Math.hypot(x,z),flat=Math.min(1,Math.max(0,(d-8)/12));return(Math.sin(x*.11)*Math.cos(z*.09)*1.1+Math.sin(x*.29+z*.21)*.35)*flat;}
function rng(seed){let s=seed>>>0||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296);}
function hashStr(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function col(c,fb){try{return new THREE.Color(c||fb);}catch(e){return new THREE.Color(fb);}}
function mat(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.1},o||{}));}
function labelSprite(text,color){
 const cv=document.createElement('canvas');cv.width=512;cv.height=96;const g=cv.getContext('2d');
 g.font='600 40px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
 let t=String(text);while(g.measureText(t).width>480&&t.length>4)t=t.slice(0,-2);if(t!==String(text))t=t.slice(0,-1)+'…';
 g.shadowColor=color;g.shadowBlur=14;g.fillStyle='#fff';g.fillText(t,256,48);
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sp.scale.set(6.4,1.2,1);return sp;
}
function buildShip(c){
 const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.9,2.6,4,12),mat('#e9edf5',{metalness:.6,roughness:.3}));body.rotation.x=Math.PI/2;g.add(body);
 const glass=new THREE.Mesh(new THREE.SphereGeometry(.62,14,10),mat('#8fd3ff',{emissive:'#2a7fd6',emissiveIntensity:.6,roughness:.1}));glass.position.set(0,.45,.9);g.add(glass);
 const wingM=mat(c,{metalness:.5,roughness:.35});for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(2.2,.12,1.3),wingM);w.position.set(s*1.5,-.1,-.4);w.rotation.z=s*-.12;g.add(w);}
 const glow=new THREE.Mesh(new THREE.SphereGeometry(.42,10,8),mat('#ffd27a',{emissive:'#ffb347',emissiveIntensity:2}));glow.position.set(0,0,-2.1);g.add(glow);
 return g;
}
function buildKiosk(c,i){
 const g=new THREE.Group();
 const base=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.3,.4,18),mat('#1d2340',{metalness:.5}));base.position.y=.2;g.add(base);
 const pil=new THREE.Mesh(new THREE.CylinderGeometry(.28,.34,2.1,12),mat('#d8dde8',{metalness:.6,roughness:.3}));pil.position.y=1.4;g.add(pil);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.25,.07,6,32),mat(c,{emissive:c,emissiveIntensity:1.6}));ring.rotation.x=Math.PI/2;ring.position.y=.42;g.add(ring);
 const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.5),mat(c,{emissive:c,emissiveIntensity:1.2,flatShading:true}));gem.position.y=2.9;g.add(gem);
 g.userData.gem=gem;g.userData.ring=ring;g.userData.phase=i*1.3;return g;
}
function buildScene(p){
 const c=col(p.color,'#8fd3ff'),gc=col(p.galaxy&&p.galaxy.color,'#d8c38a');
 const scene=new THREE.Scene();const sky=c.clone().multiplyScalar(.16);scene.background=sky;scene.fog=new THREE.Fog(sky,38,140);
 // Sterne
 const N=LOW?500:1200,pos=new Float32Array(N*3),R=rng(hashStr(p.name)+7);
 for(let i=0;i<N;i++){const u=R()*2-1,a=R()*Math.PI*2,r=260,s=Math.sqrt(1-u*u);pos.set([Math.cos(a)*s*r,Math.abs(u)*r*.9+20,Math.sin(a)*s*r],i*3);}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));
 scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:'#ffffff',size:LOW?1.6:1.2,sizeAttenuation:false,fog:false})));
 // Licht
 scene.add(new THREE.HemisphereLight('#ffffff',c.clone().multiplyScalar(.6),1.15));
 const dl=new THREE.DirectionalLight('#fff1d6',2.1);dl.position.set(30,50,20);scene.add(dl);
 // Mond/Planet am Himmel
 const moon=new THREE.Mesh(new THREE.SphereGeometry(18,24,16),new THREE.MeshBasicMaterial({color:gc,fog:false,transparent:true,opacity:.55}));moon.position.set(-120,95,-260);scene.add(moon);
 // Boden
 const geo=new THREE.CircleGeometry(80,LOW?56:110);geo.rotateX(-Math.PI/2);
 const pa=geo.attributes.position,cols=new Float32Array(pa.count*3),c1=c.clone().multiplyScalar(.42),cc=new THREE.Color();
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i);pa.setY(i,groundH(x,z));cc.copy(c1).lerp(c,(Math.sin(x*.2)*Math.cos(z*.17)+1)*.24);cols.set([cc.r,cc.g,cc.b],i*3);}
 geo.setAttribute('color',new THREE.BufferAttribute(cols,3));geo.computeVertexNormals();
 const ground=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95}));scene.add(ground);
 // Deko (instanziert = schnell auf dem Handy)
 const nD=LOW?36:80,rock=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),mat(c.clone().multiplyScalar(.7),{flatShading:true,roughness:.85}),nD);
 const nC=LOW?14:30,crys=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.8),mat(gc,{emissive:gc,emissiveIntensity:.7,flatShading:true}),nC);
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new V3();
 const place=(im,n,minD,big)=>{for(let i=0;i<n;i++){const a=R()*Math.PI*2,d=minD+R()*(70-minD),x=Math.cos(a)*d,z=Math.sin(a)*d,s=big*(.5+R()*1.2);
  q.setFromEuler(new THREE.Euler(R()*3,R()*3,R()*3));sc.set(s,s*(.7+R()*.8),s);m4.compose(new V3(x,groundH(x,z)+s*.3,z),q,sc);im.setMatrixAt(i,m4);}im.instanceMatrix.needsUpdate=true;scene.add(im);};
 place(rock,nD,22,1.3);place(crys,nC,20,1);
 // Landeplatz + Schiff
 const pad=new THREE.Mesh(new THREE.RingGeometry(2.6,3.2,40),new THREE.MeshBasicMaterial({color:'#D8C38A',side:THREE.DoubleSide,transparent:true,opacity:.85}));pad.rotation.x=-Math.PI/2;pad.position.set(-5,.06,4);scene.add(pad);
 const ship=buildShip(gc);ship.position.set(-5,1.3,4);ship.rotation.y=.8;scene.add(ship);
 // Stationen im Halbkreis vor dem Landeplatz
 const st=(p.stations||[]).slice(0,8),interact=[];
 st.forEach((s,i)=>{const n=st.length,a=-Math.PI/2+(i-(n-1)/2)*(n>4?.62:.85),d=14+(i%2)*3;const x=Math.cos(a)*d,z=Math.sin(a)*d;
  const k=buildKiosk(c.clone().lerp(gc,.35),i);k.position.set(x,groundH(x,z),z);scene.add(k);
  const lb=labelSprite(s.title||('Station '+(i+1)),'#'+gc.getHexString());lb.position.set(x,k.position.y+4.2,z);scene.add(lb);
  interact.push({s,i,obj:k,pos:k.position,r:3.4,label:s.title||('Station '+(i+1))});});
 // Ziel-Markierung für Tippen
 const mark=new THREE.Mesh(new THREE.RingGeometry(.45,.7,24),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.8,side:THREE.DoubleSide}));mark.rotation.x=-Math.PI/2;mark.visible=false;scene.add(mark);
 return{scene,ground,ship,interact,mark};
}
function setHero(id){
 if(!S)return;if(S.player){S.scene.remove(S.player);disposeObj(S.player);}
 const h=buildHero(id);const pos=S.player?S.player.position.clone():new V3(0,groundH(0,6),6);h.position.copy(pos);S.scene.add(h);S.player=h;S.heroId=id;
 $('#w3Hero').textContent='Held: '+heroInfo(id).name;
}
function disposeObj(o){o.traverse(x=>{if(x.geometry)x.geometry.dispose();const m=x.material;if(m){(Array.isArray(m)?m:[m]).forEach(mm=>{if(mm.map)mm.map.dispose();mm.dispose();});}});}

function openSt(it){if(!S)return;S.active=it;S.goto=null;S.mark.visible=false;if(opts&&opts.openStation)opts.openStation(it.s,it.i);}
let bursts=[],abT=0,abCd=0,dotTex=null;
function getDot(){if(dotTex)return dotTex;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,0,32,32,32);
 r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);dotTex=new THREE.CanvasTexture(c);return dotTex;}
const isRise=k=>k==='flow'||k==='petals';
function makeBurst(scene,pos,hex,kind){
 const n=LOW?28:56,col=new THREE.Color(hex||'#d8c38a');
 const geo=new THREE.BufferGeometry();const arr=new Float32Array(n*3);geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
 const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:kind==='petals'?1.0:.8,map:getDot(),color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));pts.frustumCulled=false;scene.add(pts);
 const PP=[];for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,rise=isRise(kind);PP.push({a,sp:rise?.8+Math.random()*1.6:3+Math.random()*5,up:rise?2+Math.random()*3:1+Math.random()*4,w:kind==='flow'?2.5:0});}
 let ring=null;if(kind==='roar'||kind==='shock'||kind==='beep'||kind==='spark'){ring=new THREE.Mesh(new THREE.RingGeometry(.8,1,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));ring.rotation.x=-Math.PI/2;ring.position.set(pos.x,.15,pos.z);scene.add(ring);}
 let flash=null;if(kind==='flash'){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:getDot(),color:col,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending}));m.scale.setScalar(6);m.position.set(pos.x,pos.y+1.4,pos.z);scene.add(m);flash=m;}
 const o=pos.clone();const b={t:0,dur:1.5,update(dt){this.t+=dt;const t=this.t,k=t/this.dur;
  for(let i=0;i<n;i++){const q=PP[i],a=q.a+q.w*t,r=q.sp*Math.min(t,.9);arr[i*3]=o.x+Math.cos(a)*r;arr[i*3+1]=o.y+1+q.up*t-4*t*t*(isRise(kind)?.1:1);arr[i*3+2]=o.z+Math.sin(a)*r;}
  geo.attributes.position.needsUpdate=true;pts.material.opacity=Math.max(0,1-k);
  if(ring){const sc=1+t*7;ring.scale.set(sc,sc,1);ring.material.opacity=Math.max(0,.9*(1-k));}
  if(flash){flash.scale.setScalar(6+t*10);flash.material.opacity=Math.max(0,.9*(1-k*1.5));}
  return t<this.dur;},dispose(){scene.remove(pts);geo.dispose();pts.material.dispose();if(ring){scene.remove(ring);ring.geometry.dispose();ring.material.dispose();}if(flash){scene.remove(flash);flash.material.dispose();}}};
 bursts.push(b);}
function ability(){if(!active||!S||S.intro<1||!$('#w3Pick').hidden||abCd>0)return;abCd=1.4;abT=.001;
 makeBurst(S.scene,S.player.position,S.player.userData.color,S.player.userData.kind);caption(heroInfo(S.heroId).name+' setzt seine Kraft ein.');}
function jump(){if(S&&S.intro>=1&&S.jy<=0.01){S.vy=8.5;}}
function tapAt(cx,cy){
 if(!S||S.intro<1)return;
 const ndc=new THREE.Vector2(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);const rc=new THREE.Raycaster();rc.setFromCamera(ndc,camera);
 const hitSt=rc.intersectObjects(S.interact.map(i=>i.obj),true)[0];
 if(hitSt){const it=S.interact.find(i=>{let o=hitSt.object;while(o){if(o===i.obj)return true;o=o.parent;}return false;});
  if(it){const dx=S.player.position.x-it.pos.x,dz=S.player.position.z-it.pos.z;if(Math.hypot(dx,dz)<it.r){openSt(it);return;}S.goto={x:it.pos.x,z:it.pos.z,it};S.mark.visible=false;return;}}
 const g=rc.intersectObject(S.ground)[0];if(g){S.goto={x:g.point.x,z:g.point.z};S.mark.position.set(g.point.x,g.point.y+.08,g.point.z);S.mark.visible=true;}
}
const angleDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d;};
const camT=new V3(),look=new V3();
function update(dt,t){
 const P=S.player;
 if(S.intro<1){S.intro=Math.min(1,S.intro+dt/2.2);const e=1-Math.pow(1-S.intro,3);
  S.ship.position.y=1.3+(1-e)*24;S.ship.rotation.y=.8+(1-e)*2.4;P.visible=S.intro>.8;
  camera.position.set(8,7+(1-e)*8,18);camera.lookAt(S.ship.position.x,S.ship.position.y*.6+.6,S.ship.position.z);
  if(S.intro>=1&&!savedHero()&&!choiceOpen)openPick();return;}
 const picking=!$('#w3Pick').hidden||choiceOpen;
 let fwd=0,turn=0;
 if(!picking){fwd=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy.y;turn=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x;}
 fwd=Math.max(-1,Math.min(1,fwd));turn=Math.max(-1,Math.min(1,turn));
 if(fwd||turn){S.goto=null;S.mark.visible=false;}
 if(S.goto){const dx=S.goto.x-P.position.x,dz=S.goto.z-P.position.z,d=Math.hypot(dx,dz),stop=S.goto.it?2.6:.35;
  if(d<stop){const it=S.goto.it;S.goto=null;S.mark.visible=false;if(it)openSt(it);}
  else{const want=Math.atan2(dx,dz);S.yaw+=angleDiff(want,S.yaw)*Math.min(1,dt*(reduce?20:7));fwd=Math.abs(angleDiff(want,S.yaw))<1.2?1:.2;}}
 else S.yaw-=turn*2.5*dt;
 const f=new V3(Math.sin(S.yaw),0,Math.cos(S.yaw));
 const run=keys.shift||Math.hypot(joy.x,joy.y)>.92;
 const speed=fwd*(fwd>0?(run?11:7):4);
 P.position.addScaledVector(f,speed*dt);
 const d0=Math.hypot(P.position.x,P.position.z);if(d0>66)P.position.multiplyScalar(66/d0);
 for(const it of S.interact){const vx=P.position.x-it.pos.x,vz=P.position.z-it.pos.z,L=Math.hypot(vx,vz);if(L<1.7&&L>0){P.position.x+=vx/L*(1.7-L);P.position.z+=vz/L*(1.7-L);}}
 const sx=P.position.x-S.ship.position.x,sz=P.position.z-S.ship.position.z,sL=Math.hypot(sx,sz);if(sL<2.4&&sL>0){P.position.x+=sx/sL*(2.4-sL);P.position.z+=sz/sL*(2.4-sL);}
 S.vy-=24*dt;S.jy+=S.vy*dt;if(S.jy<=0){S.jy=0;S.vy=0;}
 P.position.y=groundH(P.position.x,P.position.z)+S.jy;P.rotation.y=S.yaw;
 abCd=Math.max(0,abCd-dt);if(abT>0){abT+=dt/.9;if(abT>=1)abT=0;}
 if(P.userData.tick)P.userData.tick(dt,t,{speed:Math.abs(speed),air:S.jy>.08,ab:abT});
 bursts=bursts.filter(b=>{if(b.update(dt))return true;b.dispose();return false;});
 // Kamera 3rd person
 const rgt=new V3(f.z,0,-f.x);
 camT.copy(P.position).addScaledVector(f,-6.2).addScaledVector(rgt,-1.1).add(new V3(0,3.9,0));
 if(reduce)camera.position.copy(camT);else camera.position.lerp(camT,1-Math.exp(-5*dt));
 look.copy(P.position).addScaledVector(f,4.5).add(new V3(0,1.5,0));camera.lookAt(look);
 // Stationen
 let near=null,nd=1e9;
 for(const it of S.interact){const dd=Math.hypot(P.position.x-it.pos.x,P.position.z-it.pos.z);if(dd<it.r&&dd<nd){near=it;nd=dd;}
  if(!reduce){const u=it.obj.userData;u.gem.rotation.y+=dt*1.4;u.gem.position.y=2.9+Math.sin(t*2+u.phase)*.15;}
  it.obj.userData.ring.material.emissiveIntensity=(it===near?3:1.4);}
 if(near&&S.near!==near){S.near=near;if(S.active!==near)openSt(near);}
 if(!near)S.near=null;
 const act=$('#w3Act');if(near){act.hidden=false;act.textContent=(coarse?'':'E · ')+near.label+' öffnen';}else act.hidden=true;
 if(S.active&&Math.hypot(P.position.x-S.active.pos.x,P.position.z-S.active.pos.z)>6.5){S.active=null;const pp=$('#planetPanel');if(pp&&!pp.hidden){pp.hidden=true;}}
 if(S.mark.visible&&!reduce)S.mark.material.opacity=.5+Math.sin(t*6)*.3;
}
function loop(now){
 if(!active)return;raf=requestAnimationFrame(loop);if(document.hidden)return;
 const ms=now-last;if(LOW&&ms<30)return;const dt=Math.min(.05,ms/1000);last=now;
 update(dt,now/1000);renderer.render(S.scene,camera);
}
function enter(p,o){
 if(new URLSearchParams(location.search).get('walk')==='2d')return false;
 buildUI();if(!webglOK()||!ensureRenderer())return false;
 if(S)exit();
 opts=o||{};const built=buildScene(p);
 S=Object.assign(built,{planet:p,player:null,heroId:null,yaw:Math.PI,jy:0,vy:0,intro:reduce?1:0,goto:null,near:null,active:null});
 setHero(savedHero()||'leo');S.player.position.set(-1,groundH(-1,7),7);
 $('#w3Title').textContent=p.name+(p.galaxy?' · '+p.galaxy.name:'');
 $('#w3d').hidden=false;document.body.classList.add('walk3d');size();
 active=true;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
 const w=$('#w3d');w.classList.remove('in');void w.offsetWidth;w.classList.add('in');
 showChoice(p);
 setTimeout(()=>{if(active&&S)caption('Gelandet auf '+p.name+'. Lauf zu den leuchtenden Stationen, um mehr zu erfahren.');},reduce?100:2300);
 if(reduce&&!savedHero())openPick();
 setTimeout(()=>{const cv=$('#w3dCanvas');if(cv&&!coarse)cv.focus({preventScroll:true});},50);
 return true;
}
let leaving=false;
function leave(){if(leaving)return;if(!active){if(opts&&opts.takeoff)opts.takeoff();return;}leaving=true;
 const tk=$('#w3Take');const done=()=>{leaving=false;if(opts&&opts.takeoff)opts.takeoff();else exit();if(tk){setTimeout(()=>{tk.classList.remove('on');setTimeout(()=>{tk.hidden=true;},reduce?10:480);},60);}};
 if(!tk){done();return;}tk.hidden=false;void tk.offsetWidth;tk.classList.add('on');setTimeout(done,reduce?10:500);}
function planetUrl(p){const own=/galaxy-two\/?(\?|$)/;const l=((p&&p.stations)||[]).map(x=>x.link).filter(Boolean).filter(u=>/^https?:\/\//.test(u));const ext=l.find(u=>!own.test(u));return ext||null;}
function showChoice(p){const c=$('#landChoice');if(!c)return;choiceOpen=true;c.hidden=false;
 $('#lcKick').textContent=(p.galaxy?p.galaxy.name+' · ':'')+'Gelandet';$('#lcTitle').textContent=p.name+' – wie möchtest du ihn erkunden?';
 const u=planetUrl(p),wb=$('#lcWeb');wb.disabled=!u;wb.dataset.url=u||'';$('#lcWebSub').textContent=u?('Öffnet '+u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0]+' in einem neuen Tab'):'Für diesen Planeten ist keine eigene Webseite hinterlegt';}
function hideChoice(){choiceOpen=false;const c=$('#landChoice');if(c)c.hidden=true;}
let choiceOpen=false;
function exit(){
 if(!S&&!active)return;active=false;cancelAnimationFrame(raf);
 const r=$('#w3d');if(r)r.hidden=true;closePick&&$('#w3Pick')&&closePick();document.body.classList.remove('walk3d');
 for(const k in keys)keys[k]=false;joy.x=joy.y=0;joy.id=null;bursts=[];abT=0;abCd=0;
 const c=$('#w3Cap');if(c)c.classList.remove('show');
 hideChoice();
 if(S){disposeObj(S.scene);S=null;}
}
function showChoice2D(p,o){ // 2D-Fallback (?walk=2d oder ohne WebGL): gleiche Landewahl über der 2D-Oberfläche
 try{buildUI();}catch(e){return false;}
 const c=$('#landChoice');if(!c)return false;
 if(c.parentElement!==document.body)document.body.appendChild(c);
 c.classList.add('on2d');
 opts=Object.assign({},o||{});
 showChoice(p);return true;}
window.GalaxyWalk3D={enter,exit,showChoice2D,get active(){return active;},HEROES,
 get state(){return S?{x:S.player.position.x,z:S.player.position.z,yaw:S.yaw,hero:S.heroId,near:S.near&&S.near.label,intro:S.intro,stations:S.interact.length,picking:!$('#w3Pick').hidden}:null;},
 walkTo(i){if(!S)return;const it=S.interact[i];if(it){S.intro=1;S.goto={x:it.pos.x,z:it.pos.z,it};}},pickHero};
