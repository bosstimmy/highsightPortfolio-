// The same cake for a browser without WebGL 2: the same photographs and colours, drawn once for each change, with no movement.
import { SPONGE, FILL, CREAM, GLAZE, TOP, SIZE } from './menu.js';
import { FLAMES, CARD, tint, glz } from './stage.js';

const FILES = ['stand', 'cake', 'cake-m', 'cut', 'cut-m', 'cut-g', 'candles', 'candles-d', 'card', 'card-d'], tops = Object.keys(TOP).filter(k => k !== 'none');
const W = 704, H = 752, OX = 448, OY = 128, CW = 328, CH = 544, CX = 784, CY = 340, BX = 791, BY = 790;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
const board = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const read = im => { const c = board(im.naturalWidth, im.naturalHeight), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };

export async function createStill(host, S) {
  const canvas = board(1, 1); canvas.id = 'still'; const main = canvas.getContext('2d'); if (!main) throw new Error('no canvas');
  const load = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('picture ' + f)); i.src = new URL(`img/${f}.webp`, import.meta.url).href; });
  const names = [...FILES, ...tops.flatMap(k => [k, k + '-m'])], P = Object.fromEntries((await Promise.all(names.map(load))).map((im, i) => [names[i], im]));
  const D = Object.fromEntries(names.filter(n => n !== 'stand' && n !== 'card').map(n => [n, read(P[n])])); host.after(canvas);

  // deep, wet colour for glaze and filling, as in the shader
  const wet = (r, g, b, C, k, y, out) => { if (C[3] < .5) { out[0] = r; out[1] = g; out[2] = b; return; } const m = Math.min(g, b), l = C[0] * .3 + C[1] * .6 + C[2] * .1, p = Math.pow(clamp(Math.max(r - m, 0) / k, .02, 1.5), mix(.85, .3, smooth(.25, .8, l))) * mix(1, .95, l), sh = Math.min(Math.max(m - .05, 0), mix(1, .16, smooth(425, 450, y))) * mix(.92, 1.25, l); for (let i = 0; i < 3; i++) { const d = C[i] * p; out[i] = d + sh * (1 - .92 * d); } };
  const wax = (() => { const c = board(330, 420), x = c.getContext('2d'), im = x.createImageData(330, 420), a = D.candles, m = D['candles-d']; for (let y = 0, i = 0; y < 420; y++) for (let q = 0; q < 330; q++, i += 4) { im.data[i] = a[i]; im.data[i + 1] = a[i + 1]; im.data[i + 2] = a[i + 2]; im.data[i + 3] = m[(y * 660 + 330 + q) * 4]; } x.putImageData(im, 0, 0); return c; })();
  const paper = (() => { const c = board(280, 280), x = c.getContext('2d'); x.filter = 'brightness(1.12)'; x.drawImage(P.card, 0, 0); const im = x.getImageData(0, 0, 280, 280), m = D['card-d']; for (let y = 0, i = 0; y < 280; y++) for (let q = 0; q < 280; q++, i += 4) im.data[i + 3] = m[(y * 560 + 280 + q) * 4]; x.putImageData(im, 0, 0); return c; })();

  // the whole cake, and the open side, coloured. R: the part that is needed
  const out = [0, 0, 0];
  function whole(o, [x0, y0, x1, y1]) {
    const c = board(W, H), x = c.getContext('2d'), w = x1 - x0, im = x.createImageData(w, y1 - y0), d = im.data, A = D.cake, M = D['cake-m'], T = D[o.top], N = D[o.top + '-m'], cr = tint(CREAM[o.cream]), gz = glz(GLAZE[o.glaze]);
    for (let y = y0, j = 0; y < y1; y++) { const k = T && y < 360 ? smooth(1, .93, y / 360) : 0, below = smooth(385, 410, y + OY); for (let q = x0; q < x1; q++, j += 4) {
      const i = (y * W + q) * 4; let r = A[i] / 255, g = A[i + 1] / 255, b = A[i + 2] / 255, gl = M[i] / 255, a = M[i + 2] / 255, f = 0;
      if (k) { r = mix(r, T[i] / 255, k); g = mix(g, T[i + 1] / 255, k); b = mix(b, T[i + 2] / 255, k); a = mix(a, N[i + 2] / 255, k); gl = mix(gl, N[i + 1] / 255, k); f = N[i] / 255 * k; }
      wet(r, g, b, gz, .47, y + OY, out); const cm = clamp(1 - gl - f) * below; r = mix(r * mix(1, cr[0], cm), out[0], gl); g = mix(g * mix(1, cr[1], cm), out[1], gl); b = mix(b * mix(1, cr[2], cm), out[2], gl);
      d[j] = r * 255; d[j + 1] = g * 255; d[j + 2] = b * 255; d[j + 3] = a * 255;
    } } x.putImageData(im, x0, y0); return c;
  }
  function inner(o) {
    const c = board(CW, CH), x = c.getContext('2d'), im = x.createImageData(CW, CH), d = im.data, A = D.cut, M = D['cut-m'], G = D['cut-g'], N = D[o.top + '-m'], cr = tint(CREAM[o.cream]), sp = tint(SPONGE[o.sponge]), gz = glz(GLAZE[o.glaze]), fl = glz(FILL[o.fill]), F = [0, 0, 0], Z = [0, 0, 0];
    for (let y = 0, i = 0; y < CH; y++) for (let q = 0; q < CW; q++, i += 4) { const e = M[i] / 255; if (!e) continue; const qy = y + CY, qx = q + CX, r = A[i] / 255, g = A[i + 1] / 255, b = A[i + 2] / 255, src = [r, g, b]; wet(r, g, b, fl, .36, qy, F); wet(r, g, b, gz, .47, qy, Z);
      const ty = qy - OY, over = N && ty < 360 ? N[(ty * W + qx - OX) * 4] / 255 * (1 - smooth(812, 814, qx)) : 0;
      for (let k = 0; k < 3; k++) { let v = mix(src[k], src[k] * cr[k], G[i + 1] / 255); v = mix(v, src[k] * sp[k], M[i + 1] / 255); v = mix(v, F[k], M[i + 2] / 255); d[i + k] = mix(v, Z[k], G[i] / 255) * 255; } d[i + 3] = e * (1 - over) * 255; }
    x.putImageData(im, 0, 0); return c;
  }
  const kept = {}, once = (slot, key, make) => { if (kept[slot]?.key !== key) kept[slot] = { key, c: make() }; return kept[slot].c; };
  // past the photograph's edge, carry on with clear wall and table
  const strips = (lo, hi, a, main, b) => { const L = [[a, a, main - a, 0]]; for (let k = 0, x = 0; x > lo; k++) { x -= b[0]; L.push([x, 0, b[0], k % 2 === 0]); } for (let k = 0, x = main; x < hi; k++, x += b[1]) L.push([x, main - b[1], b[1], k % 2 === 0]); return L; };

  let view = null, dpr = 1, open = false, lit = false, busy = 0;
  function paint(x, w, h, v, o) {
    const z = 1 / v[2]; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.imageSmoothingQuality = 'high'; const base = () => x.setTransform(z, 0, 0, z, -v[0] * z, -v[1] * z);
    for (const [dy, sy, hh, fy] of strips(v[1], v[1] + h * v[2], 0, 1203, [120, 73])) for (const [dx, sx, ww, fx] of strips(v[0], v[0] + w * v[2], 0, 1598, [380, 408])) { base(); x.translate(dx + (fx ? ww : 0), dy + (fy ? hh : 0)); x.scale(fx ? -1 : 1, fy ? -1 : 1); x.drawImage(P.stand, sx, sy, ww, hh, -.4, -.4, ww + .8, hh + .8); }
    base(); if (o.text) { x.drawImage(paper, 960, 900); script(x, o.text); base(); }
    const s = o.s; x.translate(BX, BY); x.scale(s, s); x.translate(-BX, -BY); x.drawImage(o.live ? once('whole', [o.top, o.cream, o.glaze].join(), () => whole(o, [0, 0, W, H])) : whole(o, o.box), OX, OY); if (o.cut) x.drawImage(o.live ? once('cut', [o.top, o.cream, o.glaze, o.sponge, o.fill].join(), () => inner(o)) : inner(o), CX, CY); if (o.candles) x.drawImage(wax, 800, 60);
    if (o.lit) {
      const m = x.getTransform(), g = x.createRadialGradient(955, 230, 30, 900, 420, 980); [[0, '#ffe2b8'], [.3, '#d99a64'], [.62, '#6b4636'], [1, '#231c28']].forEach(c => g.addColorStop(...c)); x.globalCompositeOperation = 'multiply'; x.fillStyle = g; x.fillRect(v[0] - 2000, v[1] - 2000, w * v[2] + 5000, h * v[2] + 5000);
      x.globalCompositeOperation = 'lighter'; for (const [fx, fy] of FLAMES) { x.setTransform(m); let f = x.createRadialGradient(fx, fy - 16, 0, fx, fy - 16, 90); f.addColorStop(0, '#ff9a3c66'); f.addColorStop(1, '#ff9a3c00'); x.fillStyle = f; x.fillRect(fx - 90, fy - 106, 180, 180); f = x.createLinearGradient(0, fy + 4, 0, fy - 42); f.addColorStop(0, '#3a3f7a'); f.addColorStop(.25, '#ffb347'); f.addColorStop(.6, '#fff0b8'); f.addColorStop(1, '#ffb34700'); x.fillStyle = f; x.beginPath(); x.moveTo(fx, fy - 42); x.bezierCurveTo(fx + 5, fy - 24, fx + 9, fy - 12, fx, fy + 4); x.bezierCurveTo(fx - 9, fy - 12, fx - 5, fy - 24, fx, fy - 42); x.fill(); } x.globalCompositeOperation = 'source-over';
    }
  }
  // handwriting on the card
  function script(x, text) {
    const [a, b, , d] = CARD; x.transform((b[0] - a[0]) / 768, (b[1] - a[1]) / 768, (d[0] - a[0]) / 544, (d[1] - a[1]) / 544, ...a); x.fillStyle = '#5c1426'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let s = 176, L; for (; s > 60; s -= 6) { x.font = `600 ${s}px Caveat, cursive`; L = ['']; for (const w of text.split(/\s+/)) { const n = L.length - 1, l = L[n] ? L[n] + ' ' + w : w; if (x.measureText(l).width > 640 && L[n]) L.push(w); else L[n] = l; } if (L.length * s * .86 < 430 && L.every(l => x.measureText(l).width < 660)) break; }
    x.translate(384, 272); x.rotate(-.035); L.forEach((l, i) => x.fillText(l, 0, (i - (L.length - 1) / 2) * s * .86));
  }
  const live = () => ({ live: true, top: S.top, cream: S.cream, glaze: S.glaze, sponge: S.sponge, fill: S.fill, s: SIZE[S.n].s, cut: open, candles: S.candles, lit, text: S.text.trim() });
  const wake = () => { busy ||= requestAnimationFrame(() => { busy = 0; if (view) paint(main, canvas.width, canvas.height, view, live()); }); };
  const plain = { top: 'none', cream: 'vanilla', glaze: 'raspberry', sponge: 'vanilla', fill: 'raspberry', s: 1, box: [0, 0, W, H] };
  const picture = (box, o, w = 160, h = w) => { const c = board(w, h); paint(c.getContext('2d'), w, h, [box[0], box[1], (box[2] - box[0]) / w], { ...plain, ...o }); return c.toDataURL('image/webp', .86); };
  return {
    sync: wake, start: wake, wake, blow() {}, cut(o) { open = o; wake(); }, light(o) { lit = o; wake(); },
    free(f, F) { dpr = Math.min(devicePixelRatio || 1, 2); const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } const s = Math.max((F[2] - F[0]) / f.w, (F[3] - F[1]) / f.h) / dpr; view = [(F[0] + F[2]) / 2 - (f.x + f.w / 2) * dpr * s, (F[1] + F[3]) / 2 - (f.y + f.h / 2) * dpr * s, s]; wake(); },
    at(x, y) { const px = view[0] + x * dpr * view[2], py = view[1] + y * dpr * view[2], s = SIZE[S.n].s, q = BX + (px - BX) / s, r = BY + (py - BY) / s; if (S.text.trim() && px > 995 && px < 1190 && py > 995 && py < 1145) return 'card'; if (S.candles && q > 870 && q < 1060 && r > 60 && r < 360) return 'candles'; if (q < 480 || q > 1106 || r < 170 || r > 850) return ''; return r < 400 ? (q < 850 || r > 300 ? 'top' : '') : 'side'; },
    picture: (o, w, h) => picture(o.box, { top: o.top }, w, h),
    swatches() {
      const R = {}, put = (k, v, box, o) => { const m = 4; (R[k] ??= {})[v] = picture(box, { ...o, box: [box[0] - OX - m, box[1] - OY - m, box[2] - OX + m, box[3] - OY + m].map((n, i) => clamp(n, 0, i % 2 ? H : W)) }); };
      for (const k in CREAM) put('cream', k, [630, 640, 790, 800], { cream: k }); for (const k in GLAZE) put('glaze', k, [560, 420, 720, 580], { glaze: k });
      for (const k in SPONGE) put('sponge', k, [860, 655, 1000, 795], { sponge: k, cut: true }); for (const k in FILL) put('fill', k, [845, 462, 985, 602], { fill: k, cut: true });
      for (const k in TOP) put('top', k, k === 'none' ? [600, 270, 850, 520] : [470, 160, 850, 540], { top: k }); return R;
    },
    photo: () => picture([370, 60, 1210, 900], { ...live(), live: false, lit: false, cut: false, text: '' }, 420),
  };
}
