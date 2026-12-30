/* The video lists and the player, for the media page in every language */
{
const $=i=>document.getElementById(i), dlg=$('dlg'), lang=document.documentElement.lang.slice(0,2);
const watch={en:'Watch on ',fr:'Regarder sur ',pt:'Ver no '}[lang], open={en:'Open ',fr:'Ouvrir ',pt:'Abrir '}[lang];
const img=$('feature').closest('section').querySelector('img').getAttribute('src').replace(/[^/]+$/,'');
const title=v=>v[lang]?.[0]||v.title, kind=v=>v[lang]?.[1]||v.kind;
const card=(v,k)=>`<li><button class="vid" type="button" data-k="${k}"><span class="pic"><img loading="lazy" src="${img}${v.img}.webp" alt=""><span class="len">${v.len}</span></span><span><b>${title(v)}</b><small>${[kind(v),v.role].filter(Boolean).join('. ')}</small></span></button></li>`;
const all=[...FILMS,...TALL];
$('wide').innerHTML=FILMS.map((v,i)=>card(v,i)).join('');
$('tall').innerHTML=TALL.map((v,i)=>card(v,i+FILMS.length)).join('');
const play=(v,tall)=>{
  const box=$('player'), site=v.yt?'YouTube':'Google Drive';
  const page=v.yt?`https://www.youtube.com/watch?v=${v.yt}`:`https://drive.google.com/file/d/${v.id}/view`;
  const frame=v.yt?`https://www.youtube-nocookie.com/embed/${v.yt}?hl=${lang}`:`https://drive.google.com/file/d/${v.id}/preview`;
  box.className='player'+(tall?' v':'');
  box.innerHTML=window.PREVIEW
    ?`<img src="${img}${v.img}.webp" alt=""><p>On your site the video plays here. In this preview, use the ${site} link below.</p>`
    :`<iframe src="${frame}" title="${title(v)}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
  $('dt').textContent=title(v); $('dl').hidden=false; $('dl').href=page; $('dl').textContent=watch+site; dlg.showModal();
};
for(const id of ['wide','tall'])$(id).addEventListener('click',e=>{const b=e.target.closest('.vid'); if(b){const k=+b.dataset.k; play(all[k],k>=FILMS.length)}});
const base=new URL('.',document.querySelector('script[src$="portfolio-data.js"]').src).href;
const shot=p=>{
  const box=$('player'), i=new Image(); box.className='player'+(p.tall?' v':'');
  i.src=base+p.src; i.alt=p.alt||title(p); box.replaceChildren(i);
  $('dt').textContent=[title(p),p.category].filter(Boolean).join(', '); $('dl').hidden=true; dlg.showModal();
};
if(PHOTOS.length){
  $('photos').hidden=false;
  $('photos').innerHTML=PHOTOS.map((p,i)=>`<li><button type="button" data-p="${i}" aria-label="${open}${title(p)}"><img loading="lazy" src="${base}${p.src}" alt="${p.alt||''}"></button></li>`).join('');
  $('photos').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; const g=b.firstChild; shot({...PHOTOS[+b.dataset.p],tall:g.naturalHeight>g.naturalWidth})});
}
$('feature').addEventListener('click',()=>play(FEATURE));
$('close').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>$('player').innerHTML='');
}
