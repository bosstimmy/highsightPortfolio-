/* Preview only: swaps the page's language in place */
(()=>{const files=["site.js", "portfolio.js"];
const show=async l=>{const p=(await (await fetch('pages.json')).json())[l];
 document.documentElement.lang=p.lang;document.body.innerHTML=p.body;scrollTo(0,0);
 for(const f of files){await new Promise(r=>{const s=document.createElement('script');s.src=f;s.onload=s.onerror=r;document.body.append(s)})}};
document.addEventListener('click',e=>{const a=e.target.closest('a[hreflang]');if(!a)return;e.preventDefault();e.stopPropagation();show(a.hreflang)},true);
const h=location.hash.slice(1);if(h==='fr'||h==='pt')show(h);
})();