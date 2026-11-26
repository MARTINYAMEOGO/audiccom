
const b=document.querySelector('.burger'),n=document.querySelector('.nav');
b&&b.addEventListener('click',()=>{const o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
document.querySelectorAll('.sub-btn').forEach(x=>x.addEventListener('click',()=>x.parentElement.classList.toggle('open')));
const f=document.getElementById('devis');
f&&f.addEventListener('submit',e=>{e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}f.querySelector('.ok').hidden=false;f.reset()});
