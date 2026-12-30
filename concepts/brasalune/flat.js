// The same room for a browser without WebGL. It mixes the same pictures by the same sums, once for each change instead of all the time.
export function createFlat(canvas) {
  const ctx = canvas.getContext('2d'), off = document.createElement('canvas'), o2 = off.getContext('2d'); let last = '', shot = '';
  const px = (im, w, h, ...from) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); from.length ? x.drawImage(im, ...from, 0, 0, w, h) : x.drawImage(im, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
  const TONE = new Uint8ClampedArray(4096); for (let i = 0; i < 4096; i++) { const c = i / 512; TONE[i] = 255 * Math.pow(Math.min(1, c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14)), 1 / 2.2) + .5; }
  const lut = k => { const t = new Float32Array(256); for (let i = 0; i < 256; i++) t[i] = (i / 255) ** 3 * k * 512; return t; };
  return {
    wiped() { last = ''; }, // setting the canvas size clears it, so the next paint must not be skipped
    // sun, daylight, room and table lamps, then each table's own share of the lamps
    read(im) {
      const w = Math.min(1120, im[0].naturalWidth), h = Math.round(w * im[0].naturalHeight / im[0].naturalWidth), S = im[4], sw = S.naturalWidth / 5, sh = S.naturalHeight / 2;
      return { w, h, pics: im.slice(0, 4).map(i => px(i, w, h)), share: Array.from({ length: 10 }, (_, i) => px(S, w, h, (i % 5) * sw + 1, Math.floor(i / 5) * sh + 1, sw - 2, sh - 2).filter((_, j) => j % 4 === 0)) };
    },
    paint(V, L, lamps, f, vw, vh, slim) {
      const { w, h, pics: [A, B, C, D], share } = V.t, mix = [w, h, JSON.stringify(L), lamps].join(), key = [mix, f.x, f.y, f.w, f.h, canvas.width, canvas.height].join(); if (key === last) return false; last = key;
      if (mix !== shot) {
        shot = mix; if (off.width !== w || off.height !== h) { off.width = w; off.height = h; } const n = w * h, on = new Float32Array(n), img = o2.createImageData(w, h), d = img.data;
        share.forEach((s, i) => { const k = lamps[i] / 255; for (let j = 0; j < n; j++) on[j] += s[j] * k; });
        for (let c = 0; c < 3; c++) { const a = lut(V.scale[0] * L.sun[c] * L.ev), b = lut(V.scale[1] * L.sky[c] * L.ev), r = lut(V.scale[2] * L.room * L.ev), t = lut(V.scale[3] * L.lamp * L.ev); for (let j = 0, q = c; j < n; j++, q += 4) { const v = a[A[q]] + b[B[q]] + r[C[q]] + t[D[q]] * on[j]; d[q] = TONE[v > 4095 ? 4095 : v | 0]; } }
        for (let q = 3; q < d.length; q += 4) d[q] = 255; o2.putImageData(img, 0, 0);
      }
      const z = canvas.width / vw; ctx.setTransform(z, 0, 0, z, 0, 0); ctx.fillStyle = '#160c0e'; ctx.fillRect(0, 0, vw, vh); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(off, f.x, f.y, f.w, f.h);
      if (slim) for (const [y0, y1] of [[f.y, f.y + f.h * .05], [f.y + f.h, f.y + f.h * .87]]) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#160c0e'); g.addColorStop(1, '#160c0e00'); ctx.fillStyle = g; ctx.fillRect(0, Math.min(y0, y1), vw, Math.abs(y1 - y0)); }
      return true;
    },
  };
}
