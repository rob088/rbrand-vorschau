/* R.Brandt – Analyse-Tool (Tool-Anfrage). Static, no backend, nothing stored.
   Mount: RBAnalyse.mount(element). Result -> prefilled mailto + copy-text fallback. */
(function(){
'use strict';
var MAIL='brandtrobin1007@gmail.com';
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

var TIERS={
 klein:{id:'klein',name:'Klein',ne:'Small',price:300,color:'#8fd3ff',
  de:'Ein klar umrissener Zweck, z. B. Formular, Rechner oder kleine Übersicht – ohne Schnittstellen.',
  en:'One clearly defined purpose, e.g. a form, calculator or small overview – no integrations.'},
 mittel:{id:'mittel',name:'Mittel',ne:'Medium',price:600,color:'#D8C38A',
  de:'Tool mit Datenhaltung, Login und Auswertungen sowie bis zu 2 Anbindungen (z. B. E-Mail, Google Sheets).',
  en:'Tool with data storage, login and reports plus up to 2 connections (e.g. email, Google Sheets).'},
 heavy:{id:'heavy',name:'Heavy',ne:'Heavy',price:2400,color:'#f2c75a',
  de:'Umfangreiche Anwendung mit Rollen & Rechten, mehreren Modulen, Integrationen oder Zahlungen, inkl. Test und Einweisung.',
  en:'Extensive application with roles & permissions, several modules, integrations or payments, incl. testing and handover.'}
};
// each option: [de, en, points]
var Q=[
 {k:'func',lab:'Funktion',de:'Was soll das Tool vor allem können?',en:'What should the tool mainly do?',o:[
  ['Einfaches Formular, Rechner oder Übersicht','Simple form, calculator or overview',0],
  ['Daten verwalten und auswerten (Liste, Dashboard, CRM light)','Manage and analyse data (list, dashboard, light CRM)',2],
  ['Mehrstufige Abläufe, Automatisierung, Berichte, Benachrichtigungen','Multi-step workflows, automation, reports, notifications',4],
  ['Große Plattform mit mehreren Modulen','Large platform with several modules',7]]},
 {k:'users',lab:'Nutzer',de:'Wer nutzt das Tool?',en:'Who will use the tool?',o:[
  ['Nur ich','Only me',0],
  ['Mein kleines Team (bis ca. 10 Personen)','My small team (up to ~10 people)',1],
  ['Team und Kund:innen bzw. externe Personen','Team plus clients or external people',2],
  ['Viele Nutzer:innen oder öffentlich zugänglich','Many users or publicly accessible',4]]},
 {k:'data',lab:'Integrationen/Daten',de:'Mit welchen Daten und Systemen muss es arbeiten?',en:'Which data and systems must it work with?',o:[
  ['Keine, das Tool steht für sich','None, the tool stands alone',0],
  ['Import/Export (CSV, Excel)','Import/export (CSV, Excel)',1],
  ['1–2 Anbindungen (z. B. E-Mail, Kalender, Google Sheets)','1–2 connections (e.g. email, calendar, Google Sheets)',3],
  ['Mehrere Systeme, eigene Schnittstellen oder Datenmigration','Several systems, custom APIs or data migration',5]]},
 {k:'login',lab:'Logins',de:'Wie sollen sich Nutzer:innen anmelden?',en:'How should users log in?',o:[
  ['Kein Login nötig','No login needed',0],
  ['Einfacher Login, eine Nutzerart','Simple login, one type of user',1],
  ['Rollen und Rechte (z. B. Admin, Mitarbeitende, Kund:innen)','Roles and permissions (e.g. admin, staff, clients)',2],
  ['Single Sign-on, mehrere Mandanten oder sensible Daten','Single sign-on, multiple tenants or sensitive data',4]]},
 {k:'pay',lab:'Zahlungen',de:'Spielen Zahlungen eine Rolle?',en:'Do payments play a role?',o:[
  ['Nein','No',0],
  ['Rechnungen erstellen oder Zahlungslinks verschicken','Create invoices or send payment links',1],
  ['Online-Zahlung oder Abos direkt im Tool','Online payment or subscriptions inside the tool',4]]},
 {k:'time',lab:'Zeitrahmen',de:'Bis wann brauchst du das Tool?',en:'When do you need the tool?',o:[
  ['Flexibel, kein fester Termin','Flexible, no fixed date',0],
  ['In ca. 1–2 Monaten','In about 1–2 months',0],
  ['In ca. 2–4 Wochen','In about 2–4 weeks',1],
  ['Dringend, in unter 2 Wochen','Urgent, in under 2 weeks',2]]}
];
var MAX=Q.reduce(function(a,q){return a+Math.max.apply(null,q.o.map(function(o){return o[2]}))},0);

function recommend(ans){
  var s=0; Q.forEach(function(q){ if(ans[q.k]!=null) s+=q.o[ans[q.k]][2]; });
  var t=s<=6?'klein':(s<=14?'mittel':'heavy');
  // floors: online payments or SSO/sensitive data never fit "Klein"
  if(t==='klein' && ((ans.pay!=null&&Q[4].o[ans.pay][2]>=4) || (ans.login!=null&&Q[3].o[ans.login][2]>=4))) t='mittel';
  return {score:s,tier:TIERS[t]};
}
function eur(n){ return String(n)+' €'; }
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]}); }
function one(s){ return String(s).replace(/[\r\n]+/g,' ').trim(); }
function today(){ var d=new Date(); function p(n){return (n<10?'0':'')+n} return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()); }

function buildMail(ans,rec,f){
  var name=one(f.name);
  var subject='[Tool-Anfrage] '+rec.tier.name+' – '+name;
  var L=[];
  L.push('Tool-Anfrage über die Website (unverbindliche Ersteinschätzung)','');
  L.push('Datum: '+today(),'Name: '+name,'E-Mail: '+one(f.email),'');
  L.push('Empfohlene Stufe: '+rec.tier.name,'Richtpreis: '+eur(rec.tier.price)+' (unverbindlich, final nach Prüfung)','Punktzahl: '+rec.score+' von '+MAX,'');
  L.push('Antworten der Analyse:');
  Q.forEach(function(q){ L.push('- '+q.lab+': '+(ans[q.k]!=null?q.o[ans[q.k]][0]:'–')); });
  L.push('','Beschreibung / Wunsch:',f.desc.trim(),'');
  L.push('Hinweis: Das ist eine unverbindliche Ersteinschätzung. Das finale Angebot folgt nach Prüfung.');
  return {subject:subject,body:L.join('\r\n')};
}

var CSS='.rba{--b:#8fd3ff;--g:#D8C38A;--gb:#f8ecc4;font-family:inherit;color:#eaf4ff;text-align:left}'+
'.rba *{box-sizing:border-box}'+
'.rba-prog{height:4px;border-radius:4px;background:rgba(143,211,255,.2);overflow:hidden;margin-bottom:6px}.rba-prog span{display:block;height:100%;background:linear-gradient(90deg,var(--b),var(--g));transition:width .5s cubic-bezier(.2,.7,.2,1)}'+
'.rba-s{font-size:13px;color:#b9c8d8;margin:2px 0}'+
'.rba-step{animation:rbaIn .45s cubic-bezier(.2,.7,.2,1)}'+
'@keyframes rbaIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'+
'.rba-q{display:block;font-size:19px;line-height:1.25;margin:6px 0 0;color:#fff;font-weight:400}.rba-qe{font-size:13px;color:#9fb6cc;margin:0 0 8px}'+
'.rba-opts{display:grid;gap:8px;margin:8px 0}'+
'.rba-opt{text-align:left;padding:10px 14px;border-radius:12px;border:1px solid rgba(143,211,255,.45);background:rgba(20,50,100,.3);color:#eaf4ff;font:inherit;font-size:16px;line-height:1.25;cursor:pointer;transition:transform .15s,background .2s,border-color .2s,box-shadow .2s}'+
'.rba-opt small{display:block;font-size:12px;color:#9fb6cc;margin-top:2px}'+
'.rba-opt:hover{background:rgba(70,140,220,.35);transform:translateX(3px)}.rba-opt.sel{background:rgba(95,180,255,.42);border-color:#cfeaff;box-shadow:0 0 18px rgba(120,200,255,.45)}'+
'.rba-btn{display:inline-block;background:rgba(6,9,20,.6);color:var(--gb);border:1px solid var(--g);border-radius:999px;padding:9px 18px;font:inherit;font-size:16px;cursor:pointer;text-decoration:none;transition:transform .15s,background .2s}'+
'.rba-btn:hover{background:var(--g);color:#0a0b14}.rba-btn:active{transform:scale(.97)}.rba-btn.pri{background:linear-gradient(90deg,#f8ecc4,#D8C38A);color:#0a0b14;border:0}'+
'.rba-row{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px;align-items:center}'+
'.rba-tier{position:relative;margin:8px 0;padding:14px 16px;border-radius:16px;border:1px solid var(--tc);background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(0,0,0,.25));box-shadow:0 0 28px color-mix(in srgb,var(--tc) 45%,transparent);animation:rbaPop .7s cubic-bezier(.2,.9,.25,1.2)}'+
'@keyframes rbaPop{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:none}}'+
'.rba-tier .lab{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#b9c8d8}'+
'.rba-tier h3{margin:2px 0 0;font-size:30px;font-weight:400;color:var(--tc)}.rba-tier h3 em{font-style:normal;font-size:15px;color:#b9c8d8;margin-left:6px}'+
'.rba-price{font-size:34px;color:#fff;margin:2px 0 4px;font-variant-numeric:tabular-nums}'+
'.rba-tier p{margin:4px 0;font-size:15px;line-height:1.35}.rba-tier p.en{font-size:12.5px;color:#9fb6cc}'+
'.rba-meter{position:relative;height:8px;border-radius:8px;margin:12px 0 4px;background:linear-gradient(90deg,#8fd3ff 0 28%,#D8C38A 28% 58%,#f2c75a 58% 100%);opacity:.9}'+
'.rba-meter i{position:absolute;top:-4px;width:4px;height:16px;border-radius:3px;background:#fff;box-shadow:0 0 8px #fff;left:0;transition:left 1s cubic-bezier(.2,.8,.2,1)}'+
'.rba-note{margin:8px 0;padding:8px 12px;border:1px dashed rgba(216,195,138,.7);border-radius:10px;color:var(--gb);font-size:14px;line-height:1.35}'+
'.rba-tiers{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0;font-size:13px}.rba-tiers div{border:1px solid rgba(143,211,255,.3);border-radius:10px;padding:6px 8px;text-align:center}.rba-tiers b{display:block;font-weight:400;font-size:15px}'+
'.rba-form{animation:rbaIn .5s .15s both cubic-bezier(.2,.7,.2,1)}'+
'.rba label{display:block;font-size:14px;color:#cfe0f2;margin:10px 0 3px}.rba label small{color:#8fa6bd}'+
'.rba input,.rba textarea{width:100%;background:rgba(5,10,25,.75);color:#fff;border:1px solid rgba(143,211,255,.5);border-radius:10px;padding:9px 12px;font:inherit;font-size:16px}'+
'.rba input:focus,.rba textarea:focus{outline:2px solid var(--g);outline-offset:1px}.rba textarea{min-height:84px;resize:vertical}'+
'.rba .err{color:#ff9aa8;font-size:14px;min-height:18px;margin:6px 0 0}'+
'.rba-out{margin-top:10px;animation:rbaIn .4s}.rba-out textarea{min-height:130px;font-size:13px;font-family:ui-monospace,Menlo,monospace}'+
'.rba-tiny{font-size:12.5px;color:#9fb6cc;margin:6px 0}'+
'@media (prefers-reduced-motion:reduce){.rba *{animation:none!important;transition:none!important}}';

function injectCSS(){ if(document.getElementById('rba-css')) return; var s=document.createElement('style'); s.id='rba-css'; s.textContent=CSS; document.head.appendChild(s); }

function mount(box){
  injectCSS();
  var ans={}, i=0, rec=null;
  box.classList.add('rba');
  box.addEventListener('keydown',function(e){ e.stopPropagation(); });  // keep game / page hotkeys out of the form
  function head(done){
    var pct=Math.round((done/Q.length)*100);
    return '<div class="rba-prog"><span style="width:'+pct+'%"></span></div>';
  }
  function intro(){
    box.innerHTML='<div class="rba-step"><strong class="rba-q">Analyse-Tool – welche Tool-Stufe passt zu dir?</strong>'+
      '<p class="rba-qe">Analysis tool – which tool tier fits you?</p>'+
      '<p class="rba-s">Sechs kurze Fragen, danach bekommst du eine unverbindliche Ersteinschätzung.</p>'+
      '<div class="rba-tiers"><div style="border-color:'+TIERS.klein.color+'"><b>Klein</b>'+eur(300)+'</div><div style="border-color:'+TIERS.mittel.color+'"><b>Mittel</b>'+eur(600)+'</div><div style="border-color:'+TIERS.heavy.color+'"><b>Heavy</b>'+eur(2400)+'</div></div>'+
      '<div class="rba-row"><button type="button" class="rba-btn pri" data-go="1">Analyse starten ▶</button></div>'+
      '<p class="rba-tiny">Läuft nur in deinem Browser – nichts wird automatisch gesendet oder gespeichert.</p></div>';
    box.querySelector('[data-go]').addEventListener('click',function(){ i=0; ask(); });
  }
  function ask(){
    var q=Q[i];
    box.innerHTML=head(i)+'<div class="rba-step"><p class="rba-s">Frage '+(i+1)+' von '+Q.length+' · <span>'+esc(q.lab)+'</span></p>'+
      '<strong class="rba-q">'+esc(q.de)+'</strong><p class="rba-qe">'+esc(q.en)+'</p><div class="rba-opts">'+
      q.o.map(function(o,n){ return '<button type="button" class="rba-opt'+(ans[q.k]===n?' sel':'')+'" data-n="'+n+'">'+esc(o[0])+'<small>'+esc(o[1])+'</small></button>'; }).join('')+
      '</div>'+(i>0?'<button type="button" class="rba-btn" data-back="1">← Zurück</button>':'')+'</div>';
    box.querySelectorAll('.rba-opt').forEach(function(b){ b.addEventListener('click',function(){
      ans[q.k]=+b.getAttribute('data-n'); b.classList.add('sel');
      setTimeout(function(){ i++; if(i<Q.length) ask(); else result(); }, reduce?0:180);
    }); });
    var bk=box.querySelector('[data-back]'); if(bk) bk.addEventListener('click',function(){ i--; ask(); });
  }
  function result(){
    rec=recommend(ans); var t=rec.tier;
    var pos=Math.min(98,Math.max(2,rec.score/MAX*100));
    box.innerHTML=head(Q.length)+'<div class="rba-step"><div class="rba-tier" style="--tc:'+t.color+'">'+
      '<div class="lab">Deine Ersteinschätzung · first estimate</div>'+
      '<h3>'+esc(t.name)+'<em>'+esc(t.ne)+'</em></h3><div class="rba-price" data-price="'+t.price+'">'+(reduce?eur(t.price):'0 €')+'</div>'+
      '<p>'+esc(t.de)+'</p><p class="en">'+esc(t.en)+'</p>'+
      '<div class="rba-meter"><i style="left:0" data-pos="'+pos+'"></i></div><p class="rba-tiny">Punktzahl '+rec.score+' von '+MAX+' · Klein 300 € · Mittel 600 € · Heavy 2400 €</p></div>'+
      '<div class="rba-note"><strong>Unverbindliche Ersteinschätzung.</strong> Finales Angebot nach Prüfung. <span style="opacity:.8">Non-binding first estimate; final offer after review.</span></div>'+
      '<form class="rba-form" novalidate><strong class="rba-q" style="font-size:17px">Anfrage vorbereiten</strong>'+
      '<label for="rba-n">Name</label><input id="rba-n" name="name" autocomplete="name" maxlength="80">'+
      '<label for="rba-e">E-Mail</label><input id="rba-e" name="email" type="email" autocomplete="email" maxlength="120">'+
      '<label for="rba-d">Beschreibung <small>(was soll das Tool tun?)</small></label><textarea id="rba-d" name="desc" maxlength="1500"></textarea>'+
      '<p class="err" role="alert"></p>'+
      '<div class="rba-row"><button type="submit" class="rba-btn pri">✉ E-Mail vorbereiten</button><button type="button" class="rba-btn" data-back="1">← Antworten ändern</button><button type="button" class="rba-btn" data-again="1">Neu starten</button></div>'+
      '<p class="rba-tiny">Es öffnet sich dein E-Mail-Programm mit einem fertigen Text an '+esc(MAIL)+'. Du sendest selbst ab – nichts geht automatisch raus.</p>'+
      '<div class="rba-out" hidden></div></form></div>';
    // animations
    var pe=box.querySelector('[data-price]'), mk=box.querySelector('[data-pos]');
    if(!reduce){
      var t0=null, to=t.price; (function f(ts){ if(!t0) t0=ts; var p=Math.min(1,(ts-t0)/900); pe.textContent=eur(Math.round(to*(1-Math.pow(1-p,3)))); if(p<1) requestAnimationFrame(f); })(performance.now());
      setTimeout(function(){ mk.style.left=mk.getAttribute('data-pos')+'%'; },60);
    } else { mk.style.left=mk.getAttribute('data-pos')+'%'; }
    var form=box.querySelector('form'), err=box.querySelector('.err'), out=box.querySelector('.rba-out');
    box.querySelector('[data-back]').addEventListener('click',function(){ i=Q.length-1; ask(); });
    box.querySelector('[data-again]').addEventListener('click',function(){ ans={}; i=0; intro(); });
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var f={name:form.name.value,email:form.email.value,desc:form.desc.value};
      if(!one(f.name)){ err.textContent='Bitte gib deinen Namen an.'; form.name.focus(); return; }
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(one(f.email))){ err.textContent='Bitte gib eine gültige E-Mail-Adresse an.'; form.email.focus(); return; }
      if(!f.desc.trim()){ err.textContent='Bitte beschreibe kurz, was das Tool tun soll.'; form.desc.focus(); return; }
      err.textContent='';
      var m=buildMail(ans,rec,f);
      var full='An: '+MAIL+'\nBetreff: '+m.subject+'\n\n'+m.body.replace(/\r\n/g,'\n');
      out.hidden=false;
      out.innerHTML='<p class="rba-tiny" style="color:#cfeaff">Dein E-Mail-Programm sollte sich jetzt öffnen. Falls nicht: Text kopieren und per E-Mail an <strong>'+esc(MAIL)+'</strong> senden.</p>'+
        '<textarea readonly aria-label="Anfrage-Text zum Kopieren"></textarea>'+
        '<div class="rba-row"><button type="button" class="rba-btn" data-copy="1">📋 Text kopieren</button><a class="rba-btn" data-mt="1" href="#">✉ Erneut öffnen</a><span class="rba-tiny" data-ok></span></div>';
      var ta=out.querySelector('textarea'); ta.value=full;
      var href='mailto:'+MAIL+'?subject='+encodeURIComponent(m.subject)+'&body='+encodeURIComponent(m.body);
      out.querySelector('[data-mt]').setAttribute('href',href);
      out.querySelector('[data-copy]').addEventListener('click',function(){
        var ok=out.querySelector('[data-ok]');
        function fb(){ ta.focus(); ta.select(); try{ document.execCommand('copy'); ok.textContent='Kopiert ✓'; }catch(x){ ok.textContent='Bitte Text markieren und kopieren.'; } }
        if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(full).then(function(){ ok.textContent='Kopiert ✓'; },fb); else fb();
      });
      try{ out.scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'}); }catch(x){}
      window.location.href=href;
    });
  }
  intro();
  return {reset:intro};
}
function auto(){ document.querySelectorAll('[data-rba]').forEach(function(el){ if(!el.__rba){ el.__rba=1; mount(el); } }); }
window.RBAnalyse={mount:mount,recommend:recommend,TIERS:TIERS,MAIL:MAIL,Q:Q,buildMail:buildMail};
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',auto); else auto();
})();
