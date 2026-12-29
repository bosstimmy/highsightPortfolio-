/* Shared by every page: the language menu and the copy button */
{
for(const a of document.querySelectorAll('.lang a,.langs a'))a.addEventListener('click',()=>{
  try{localStorage.setItem('lang',a.hreflang)}catch{}
  a.hash=location.hash; /* stay on the same section */
});
const menu=document.querySelector('.lang');
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
menu.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.open=false;menu.firstElementChild.focus()}});
const b=document.getElementById('copy'), label=b.textContent;
b.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent=b.dataset.done}catch{b.textContent=b.dataset.fail}
  setTimeout(()=>b.textContent=label,2500);
});
}
