// One plate at a time, photographed from above. A new one rolls in from the kitchen, and you can turn it with a finger.
const src = f => globalThis.CONCEPT_IMG?.[f] ?? new URL(`img/${f}.webp`, import.meta.url).href;
export const thumb = k => src(k + '-s');
const ease = 'cubic-bezier(.16,.9,.28,1)';
export function createPlate(box) {
  const still = matchMedia('(prefers-reduced-motion:reduce)'); let on = null, want = null, a = 0, v = 0, drag = null, raf = 0;
  const turn = () => { if (on) on.style.rotate = a.toFixed(2) + 'deg'; };
  const coast = () => { raf = 0; if (drag || Math.abs(v) < .02) return; a += v; v *= .95; turn(); raf = requestAnimationFrame(coast); };
  const angle = e => { const r = box.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  box.onpointerdown = e => { if (e.pointerType === 'touch') return; drag = angle(e); v = 0; box.setPointerCapture(e.pointerId); };
  box.onpointermove = e => { if (drag === null) return; const n = angle(e); let d = n - drag; if (d > 180) d -= 360; if (d < -180) d += 360; drag = n; v = d; a += d; turn(); };
  box.onpointerup = box.onpointercancel = () => { if (drag === null) return; drag = null; raf ||= requestAnimationFrame(coast); };
  async function show(k, alt = '') {
    if (k === want) { if (on) on.alt = alt; return; } want = k; const im = new Image(); im.src = src(k); im.alt = alt; im.draggable = false; try { await im.decode(); } catch {} if (want !== k) return;
    const old = on; on = im; a = v = 0; box.append(im); if (!old) { if (!still.matches) im.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: ease }); return; }
    if (still.matches) return old.remove();
    old.animate([{ transform: 'none' }, { transform: 'translate(-28%,112%) rotate(-150deg)', opacity: 1, offset: .9 }, { transform: 'translate(-30%,118%) rotate(-160deg)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).finished.finally(() => old.remove());
    im.animate([{ transform: 'translate(-125%,-18%) rotate(-250deg)' }, { transform: 'none' }], { duration: 1050, delay: 130, easing: ease, fill: 'backwards' });
  }
  return { show, preload: k => { new Image().src = src(k); } };
}
