
const b=document.querySelector('.burger'),n=document.querySelector('.nav');
b&&b.addEventListener('click',()=>{const o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
document.querySelectorAll('.sub-btn').forEach(x=>x.addEventListener('click',()=>{const o=x.parentElement.classList.toggle('open');x.setAttribute('aria-expanded',o)}));
const cv=document.querySelector('.car');
if(cv){const tr=cv.querySelector('.car-track'),sl=[...tr.children],dots=[...cv.querySelectorAll('.car-dots button')],pb=cv.querySelector('.car-play'),vw=cv.querySelector('.car-view');
let i=0,t=null,paused=matchMedia('(prefers-reduced-motion:reduce)').matches;
const go=n=>{i=(n+sl.length)%sl.length;tr.style.transform='translateX(-'+i*100+'%)';dots.forEach((d,k)=>k===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'));sl.forEach((x,k)=>x.querySelectorAll('a').forEach(a=>a.tabIndex=k===i?0:-1))};
const stop=()=>{clearInterval(t);t=null},start=()=>{stop();if(!paused)t=setInterval(()=>go(i+1),6000)};
const setP=p=>{paused=p;pb.textContent=p?'▶':'❚❚';pb.setAttribute('aria-label',p?'Reprendre le défilement automatique':'Mettre en pause le défilement automatique');p?stop():start()};
cv.querySelector('.car-prev').onclick=()=>{go(i-1);start()};cv.querySelector('.car-next').onclick=()=>{go(i+1);start()};
dots.forEach((d,k)=>d.onclick=()=>{go(k);start()});pb.onclick=()=>setP(!paused);
cv.addEventListener('mouseenter',stop);cv.addEventListener('mouseleave',start);cv.addEventListener('focusin',stop);cv.addEventListener('focusout',start);
vw.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){go(i-1)}if(e.key==='ArrowRight'){go(i+1)}});
let x0=null;vw.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});vw.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){go(i+(dx<0?1:-1));start()}x0=null});
setP(paused);go(0)}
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
else if(c!=='no'){const b=document.createElement('div');b.className='cons-bar';b.setAttribute('role','region');b.setAttribute('aria-label','Mesure d’audience');
b.innerHTML='<p>Nous mesurons l’audience du site (pages vues, provenance) pour l’améliorer. <a href="mentions-legales.html">En savoir plus</a></p><div><button type="button" class="btn btn-gold btn-sm" data-v="yes">Accepter</button> <button type="button" class="btn btn-line btn-sm" data-v="no">Refuser</button></div>';
b.addEventListener('click',e=>{const v=e.target.getAttribute&&e.target.getAttribute('data-v');if(!v)return;try{localStorage.setItem('ac_consent',v)}catch(x){}if(v==='yes')upd();b.remove()});
document.body.appendChild(b)}})();
const f=document.getElementById('devis');
if(f){const q=new URLSearchParams(location.search).get('service');if(q){[...f.service.options].forEach(o=>{if(o.text===q)o.selected=true})}
f.addEventListener('submit',e=>{e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}
const d=new FormData(f);const body='Nom : '+d.get('nom')+'\nOrganisation : '+d.get('org')+'\nTéléphone : '+d.get('tel')+'\nEmail : '+d.get('email')+'\nService : '+d.get('service')+'\n\n'+d.get('msg');
if(window.gtag)gtag('event','generate_lead',{service:d.get('service')});f.querySelector('.ok').hidden=false;location.href='mailto:'+f.dataset.to+'?subject='+encodeURIComponent('Demande – '+d.get('service'))+'&body='+encodeURIComponent(body)})}
