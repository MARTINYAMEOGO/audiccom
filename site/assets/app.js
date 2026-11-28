
const b=document.querySelector('.burger'),n=document.querySelector('.nav');
b&&b.addEventListener('click',()=>{const o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
document.querySelectorAll('.sub-btn').forEach(x=>x.addEventListener('click',()=>x.parentElement.classList.toggle('open')));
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
const f=document.getElementById('devis');
if(f){const q=new URLSearchParams(location.search).get('service');if(q){[...f.service.options].forEach(o=>{if(o.text===q)o.selected=true})}
f.addEventListener('submit',e=>{e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}
const d=new FormData(f);const body='Nom : '+d.get('nom')+'\nOrganisation : '+d.get('org')+'\nTéléphone : '+d.get('tel')+'\nEmail : '+d.get('email')+'\nService : '+d.get('service')+'\n\n'+d.get('msg');
f.querySelector('.ok').hidden=false;location.href='mailto:'+f.dataset.to+'?subject='+encodeURIComponent('Demande – '+d.get('service'))+'&body='+encodeURIComponent(body)})}
