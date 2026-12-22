// Script commun à toutes les pages (copié dans site/assets/ par build.mjs).
// Langue de la page : sert à choisir les textes affichés par le script.
const EN=document.documentElement.lang==='en';

// ---- Menu mobile et sous-menus ----
const b=document.querySelector('.burger'),n=document.querySelector('.nav');
b&&b.addEventListener('click',()=>{const o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
document.querySelectorAll('.sub-btn').forEach(x=>x.addEventListener('click',()=>{const o=x.parentElement.classList.toggle('open');x.setAttribute('aria-expanded',o)}));

// ---- Carrousel de l'accueil : défilement automatique, points, clavier, glissement tactile ----
// Une diapositive toutes les 6 s. Le défilement attend pendant que le visiteur lit (survol du texte)
// ou navigue au clavier ; il est désactivé si l'appareil demande de réduire les animations.
const cv=document.querySelector('.car');
if(cv){const tr=cv.querySelector('.car-track'),sl=[...tr.children],dots=[...cv.querySelectorAll('.car-dots button')],vw=cv.querySelector('.car-view');
const fonds=[...cv.querySelectorAll('.car-fonds img')];
document.addEventListener('hero:slide',e=>fonds.forEach((f,k)=>f.classList.toggle('on',k===e.detail)));
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
let i=0,t=null;
const go=n=>{i=(n+sl.length)%sl.length;document.dispatchEvent(new CustomEvent('hero:slide',{detail:i}));tr.style.transform='translateX(-'+i*100+'%)';dots.forEach((d,k)=>k===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'));sl.forEach((x,k)=>x.querySelectorAll('a').forEach(a=>a.tabIndex=k===i?0:-1))};
const stop=()=>{clearInterval(t);t=null},start=()=>{stop();if(!calme)t=setInterval(()=>go(i+1),6000)};
dots.forEach((d,k)=>d.onclick=()=>{go(k);start()});
cv.querySelectorAll('.cs-text').forEach(x=>{x.addEventListener('mouseenter',stop);x.addEventListener('mouseleave',start)});
cv.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))stop()});cv.addEventListener('focusout',start);
vw.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){go(i-1)}if(e.key==='ArrowRight'){go(i+1)}});
let x0=null;vw.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});vw.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){go(i+(dx<0?1:-1));start()}x0=null});
go(0);start()}

// ---- Mesure d'audience (active seulement si un identifiant GA4 est configuré) ----
// Suit les clics WhatsApp, téléphone, e-mail et devis ; bannière de consentement avant tout cookie.
(function(){const g=window.gtag;if(!g)return;
const ev=(n,p)=>{try{g('event',n,p||{})}catch(e){}};
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const h=a.getAttribute('href')||'',p={page:location.pathname};
if(h.indexOf('wa.me')>-1)ev('whatsapp_click',p);
else if(h.indexOf('tel:')===0)ev('phone_click',p);
else if(h.indexOf('mailto:')===0)ev('email_click',p);
else if(h.indexOf('contact.html')>-1){p.label=(a.textContent||'').trim().slice(0,40);ev('cta_devis_click',p)}});
let c=null;try{c=localStorage.getItem('ac_consent')}catch(e){}
const upd=()=>g('consent','update',{analytics_storage:'granted'});
if(c==='yes')upd();
else if(c!=='no'){const b=document.createElement('div');b.className='cons-bar';b.setAttribute('role','region');b.setAttribute('aria-label',EN?'Audience measurement':'Mesure d’audience');
b.innerHTML=EN?'<p>We measure site audience (page views, origin) to improve it. <a href="mentions-legales.html">Learn more</a></p><div><button type="button" class="btn btn-gold btn-sm" data-v="yes">Accept</button> <button type="button" class="btn btn-line btn-sm" data-v="no">Decline</button></div>':'<p>Nous mesurons l’audience du site (pages vues, provenance) pour l’améliorer. <a href="mentions-legales.html">En savoir plus</a></p><div><button type="button" class="btn btn-gold btn-sm" data-v="yes">Accepter</button> <button type="button" class="btn btn-line btn-sm" data-v="no">Refuser</button></div>';
b.addEventListener('click',e=>{const v=e.target.getAttribute&&e.target.getAttribute('data-v');if(!v)return;try{localStorage.setItem('ac_consent',v)}catch(x){}if(v==='yes')upd();b.remove()});
document.body.appendChild(b)}})();

// ---- Formulaire de devis : présélection du service puis ouverture de la messagerie (mailto) ----
const f=document.getElementById('devis');
if(f){const q=new URLSearchParams(location.search).get('service');if(q){[...f.service.options].forEach(o=>{if(o.text===q)o.selected=true})}
f.addEventListener('submit',e=>{e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}
const d=new FormData(f);const body=(EN?'Name : ':'Nom : ')+d.get('nom')+(EN?'\nOrganisation : ':'\nOrganisation : ')+d.get('org')+(EN?'\nPhone : ':'\nTéléphone : ')+d.get('tel')+'\nEmail : '+d.get('email')+'\nService : '+d.get('service')+(EN?'\nMeeting : ':'\nRendez-vous : ')+d.get('rdv')+(d.get('date')?' ('+d.get('date')+')':'')+'\n\n'+d.get('msg');
if(window.gtag)gtag('event','generate_lead',{service:d.get('service')});f.querySelector('.ok').hidden=false;location.href='mailto:'+f.dataset.to+'?subject='+encodeURIComponent((EN?'Request – ':'Demande – ')+d.get('service'))+'&body='+encodeURIComponent(body)})}

// ---- Carte d'accès : l'iframe Google Maps est créée seulement après le clic ----
document.querySelectorAll('.carte').forEach(c=>c.querySelector('.carte-btn').addEventListener('click',()=>{
const f=document.createElement('iframe');
f.src='https://maps.google.com/maps?q='+c.dataset.q+'&z=16&hl='+(EN?'en':'fr')+'&output=embed';
f.title=EN?'Map: AUDICCOM office in Cocody, Abidjan':'Carte : siège d’AUDICCOM à Cocody, Abidjan';
f.referrerPolicy='no-referrer-when-downgrade';f.allowFullscreen=true;
c.replaceChildren(f)}));

// ---- Catalogue : filtre des modules par domaine ----
document.querySelectorAll('.filtres button').forEach(x=>x.addEventListener('click',()=>{
document.querySelectorAll('.filtres button').forEach(o=>o.setAttribute('aria-pressed',o===x));
document.querySelectorAll('.module').forEach(m=>m.hidden=!!x.dataset.f&&m.dataset.d!==x.dataset.f)}));
