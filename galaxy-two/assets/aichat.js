// Galaxy Two v7 – schwebender Mini-KI-Chat im Liquid-Glass-Look (verschiebbar, minimierbar). Kein Backend, keine Schlüssel.
(function(){
'use strict';
const $=s=>document.querySelector(s);
const CFG=window.GALAXY_CONFIG||{};
const URL0=String(CFG.AI_CHAT_URL||CFG.OPENCLAW_WEBCHAT_URL||'').trim();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY='galaxyTwoChat';
let st={min:matchMedia('(pointer:coarse)').matches||innerWidth<700,x:null,y:null};try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}};
const el=document.createElement('section');el.id='aiChat';el.className='glass';el.setAttribute('aria-label','Mini-KI-Chat');
el.innerHTML='<header class="aiHead" title="Ziehen zum Verschieben"><span class="aiDot" aria-hidden="true"></span><b>Galaxie-KI</b><span class="aiState">'+(URL0?'bereit':'Vorschau')+'</span>'+
 '<button type="button" class="aiMin" aria-label="Chat minimieren">–</button></header>'+
 '<div class="aiBody" id="aiBody" aria-live="polite"><div class="msg bot">Ich bin eine KI, mit der ihr reden könnt. Tippt oder sprecht oben bei „Spring hin“ – ich zeige euren Text hier live.</div><div class="msg me live" id="aiLive" hidden></div></div>'+
 '<footer class="aiFoot"><button type="button" id="aiTalk" class="aiTalk">'+(URL0?'Wanna talk to AI?':'KI-Anbindung folgt')+'</button><button type="button" id="aiCopy" class="aiGhost" aria-label="Text kopieren">⧉</button></footer>';
const bub=document.createElement('button');bub.type='button';bub.id='aiBubble';bub.className='glass';bub.setAttribute('aria-label','Mini-KI-Chat öffnen');
bub.innerHTML='<span aria-hidden="true">✦</span><i id="aiBadge" hidden></i>';
document.body.appendChild(el);document.body.appendChild(bub);
let lastText='';
function place(){const w=el.offsetWidth||300,h=el.offsetHeight||220;
 if(st.x===null){el.style.left='';el.style.top='';el.style.right='';el.style.bottom='';return;}
 const x=Math.max(6,Math.min(innerWidth-w-6,st.x)),y=Math.max(6,Math.min(innerHeight-h-6,st.y));el.style.left=x+'px';el.style.top=y+'px';el.style.right='auto';el.style.bottom='auto';}
function show(min){st.min=min;save();el.classList.toggle('min',min);bub.classList.toggle('show',min);if(!min){place();$('#aiBadge').hidden=true;}}
$('.aiMin').onclick=e=>{e.stopPropagation();show(true);};
bub.onclick=()=>show(false);
// Ziehen (Maus + Touch)
let drag=null;const head=el.querySelector('.aiHead');
head.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=el.getBoundingClientRect();drag={dx:e.clientX-r.left,dy:e.clientY-r.top,id:e.pointerId};head.setPointerCapture(e.pointerId);el.classList.add('drag');});
head.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;st.x=e.clientX-drag.dx;st.y=e.clientY-drag.dy;place();});
const end=e=>{if(!drag)return;drag=null;el.classList.remove('drag');save();};
head.addEventListener('pointerup',end);head.addEventListener('pointercancel',end);
addEventListener('resize',()=>{if(!st.min)place();});
// Live-Text aus Suche/Mikrofon
document.addEventListener('galaxy:text',e=>{const d=e.detail||{};lastText=String(d.text||'').trim();const live=$('#aiLive');
 if(!lastText){live.hidden=true;return;}live.hidden=false;live.textContent=lastText+(d.final?'':' …');live.classList.toggle('final',!!d.final);
 const b=$('#aiBody');b.scrollTop=b.scrollHeight;if(st.min)$('#aiBadge').hidden=false;});
function open(text){
 const t=String(text||lastText||'').trim();
 if(!URL0){toast('KI-Anbindung folgt – dein Text bleibt hier kopierbar');return false;}
 const u=URL0+(t?(URL0.includes('?')?'&':'?')+'draft='+encodeURIComponent(t):'');
 const w=Math.min(420,screen.availWidth||420),h=Math.min(680,screen.availHeight||680);
 const win=window.open(u,'galaxyAI','popup=yes,width='+w+',height='+h+',left='+Math.max(0,(screen.availWidth||w)-w-24)+',top=60');
 if(win){try{win.opener=null;}catch(e){}}else{window.open(u,'_blank','noopener');}
 toast('KI-Chat geöffnet');return true;}
$('#aiTalk').onclick=()=>open();
$('#aiCopy').onclick=async()=>{const t=lastText||'Ich bin eine KI, mit der ihr reden könnt.';try{await navigator.clipboard.writeText(t);toast('Text kopiert');}catch(e){toast('Kopieren nicht möglich');}};
function toast(t){const x=$('#toast');if(!x)return;x.textContent=t;x.style.opacity=1;clearTimeout(toast.tm);toast.tm=setTimeout(()=>{x.style.opacity='';},2600);}
if(reduce)document.body.classList.add('rm');
show(!!st.min);
window.GalaxyAI={open,show,get url(){return URL0;},get text(){return lastText;}};
})();
