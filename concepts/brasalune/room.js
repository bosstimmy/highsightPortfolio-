// The dining room: one fixed view, path-traced in separate lights. The page mixes them by the hour,
// and every free table has its own lamp and candle. Source of the pictures: concepts/restaurant-room.
import { VIEW } from './view.js';
import { createFlat } from './flat.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, PIC = f => window.CONCEPT_IMG?.[f] ?? new URL(`img/${f}.webp`, import.meta.url).href;

export const TABLES = [
  { id: 1, n: 2, at: 'window' }, { id: 2, n: 2, at: 'window' }, { id: 3, n: 4, at: 'counter' }, { id: 4, n: 2, at: 'grill' }, { id: 5, n: 4, at: 'sun' }, { id: 6, n: 4, at: 'heart' },
  { id: 7, n: 8, at: 'long' }, { id: 8, n: 2, at: 'olive' }, { id: 9, n: 2, at: 'bench' }, { id: 10, n: 3, bar: 1, at: 'bar' }];
// Who has booked what on a given day: the same day always gives the same evening.
export function evening(day) {
  const out = {}; for (const t of TABLES) { const r = rng(day * 97 + t.id * 31), L = []; let h = 18 + Math.floor(r() * 5) / 2; while (h < 22.6) { const len = t.n > 4 ? 2.5 : 1.5 + Math.floor(r() * 2) / 2, busy = r() < (h > 19 && h < 21.6 ? .24 : .15); if (busy) L.push({ from: h, to: h + len }); h += busy ? len : .5 + Math.floor(r() * 3) / 2; } out[t.id] = L; } return out;
}
export const STAY = 1.5; // hours a table is kept
export const isFree = (E, id, h) => !E[id].some(p => p.from < h + STAY && p.to > h);

// hour, sun rgb, daylight rgb, the room's own lamps and fire, table lamps, exposure
const HOURS = [
  [18, [1.25, .98, .68], [1.0, 1.02, 1.06], .34, .5, 1.22], [19, [1.2, .74, .38], [1.02, .88, .86], .5, .65, 1.2], [19.75, [.8, .33, .12], [.82, .58, .66], .75, .85, 1.16],
  [20.5, [.06, .02, .006], [.22, .23, .50], .9, 1.05, 1.16], [21.25, [0, 0, 0], [.08, .11, .32], .92, 1.12, 1.16], [23, [0, 0, 0], [.055, .08, .24], .92, 1.12, 1.16]];
function lightAt(h) { let i = 0; while (i < HOURS.length - 2 && h > HOURS[i + 1][0]) i++; const a = HOURS[i], b = HOURS[i + 1], k = clamp((h - a[0]) / (b[0] - a[0])), m = j => Array.isArray(a[j]) ? a[j].map((v, q) => lerp(v, b[j][q], k)) : lerp(a[j], b[j], k); return { sun: m(1), sky: m(2), room: m(3), lamp: m(4), ev: m(5) }; }

const FRAG = `precision highp float; varying vec2 q; uniform sampler2D uSun, uSky, uRoom, uLamp, uShare; uniform vec2 uLo, uHi, uFire; uniform vec3 uS, uD; uniform float uR, uL, uE, uFlick, uAspect, uTime, uOn[10], uScale[4], uSoft;
vec3 lin(sampler2D t, vec2 p, float k) { vec3 c = texture2D(t, p, -.6).rgb; return c * c * c * k; }
void main() {
  vec2 uv = mix(uLo, uHi, q), p = clamp(uv, .001, .999); float on = 0.;
  for (int i = 0; i < 10; i++) { float f = float(i), c = mod(f, 5.), r = floor(f / 5.); on += uOn[i] * texture2D(uShare, vec2((clamp(p.x, .004, .996) + c) / 5., (clamp(p.y, .006, .994) + r) / 2.)).r; }
  vec2 d = (uv - uFire) * vec2(uAspect, 1.); float near = exp(-dot(d, d) * 14.);
  vec3 c = lin(uSun, p, uScale[0]) * uS + lin(uSky, p, uScale[1]) * uD + lin(uRoom, p, uScale[2]) * uR * (1. + uFlick * near) + lin(uLamp, p, uScale[3]) * uL * on;
  c *= uE; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  float e = smoothstep(-.10, .05, uv.y) * (1. - smoothstep(1. - uSoft, 1.0, uv.y)); c = mix(vec3(.085, .047, .055), c, mix(1., e, step(.001, uSoft)));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTime) * 43758.5453) - .5) / 120.; gl_FragColor = vec4(c, 1.);
}`;

export async function createRoom(canvas, on) {
  const slim = matchMedia('(max-width:899px)'), gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }), flat = gl ? null : createFlat(canvas), rest = still || !!flat, U = {}; let big;
  if (gl) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 q; void main() { q = vec2(a.x * .5 + .5, .5 - a.y * .5); gl_Position = vec4(a, 0., 1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  for (const n of ['uSun', 'uSky', 'uRoom', 'uLamp', 'uShare', 'uLo', 'uHi', 'uFire', 'uS', 'uD', 'uR', 'uL', 'uE', 'uFlick', 'uAspect', 'uTime', 'uOn', 'uScale', 'uSoft']) U[n] = gl.getUniformLocation(pr, n);
  big = gl.getExtension('EXT_texture_filter_anisotropic');
  }
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = PIC(src); }), sets = {};
  // each view is a set of five pictures, kept as textures once loaded
  async function view(name) {
    if (sets[name]) return sets[name]; const im = await Promise.all(['sun', 'sky', 'room', 'tables', 'share'].map(k => load(`${name}-${k}`)));
    if (flat) return sets[name] = { t: flat.read(im), w: im[0].naturalWidth, h: im[0].naturalHeight, ...VIEW[name] };
    const t = im.map((i, k) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return x; });
    return sets[name] = { t, w: im[0].naturalWidth, h: im[0].naturalHeight, ...VIEW[name] };
  }
  let V, wanted = '', E = evening(0), hour = 19.5, hourT = 19.5, lit = () => true, pick = null, own = null, free = { x: 0, y: 0, w: 1, h: 1 }, vw = 1, vh = 1, zoom = 1, seen = true, last = 0, now = 0, flick = 0; const lamps = TABLES.map(() => 0), aim = [.5, .5];
  const use = async () => { const n = slim.matches ? 'tall' : 'wide'; if (n === wanted) return; wanted = n; const v = await view(n); if (wanted === n) V = v; }; slim.addEventListener('change', use); await use();
  // where the picture lies in the canvas, in CSS pixels
  function frame() {
    const s = slim.matches, a = V.w / V.h, fx = free.x + free.w / 2; let w = s ? vw * 1.06 : Math.max(vw, vh * a), h = w / a, x, y;
    if (s) { x = (vw - w) / 2; y = Math.max(vh - h - 85, 24); } else { x = clamp(fx - .672 * w, vw - w, 0); y = clamp(vh / 2 - .52 * h, vh - h, 0); }
    // a chosen table comes a little closer, and out from behind the card
    const k = zoom - 1, W2 = w * zoom, H2 = h * zoom, px = x + aim[0] * w, py = y + aim[1] * h, top = s ? .27 * vh : py, tx = lerp(px, clamp(px, free.x + 90, vw - 110), clamp(k * 9)), ty = lerp(py, top, clamp(k * 5)); return { x: clamp(tx - aim[0] * W2, vw - W2, 0), y: s ? ty - aim[1] * H2 : clamp(ty - aim[1] * H2, vh - H2, 0), w: W2, h: H2 };
  }
  function step(dt) {
    now += dt; const e = k => rest ? 1 : 1 - Math.exp(-dt * k); hour = lerp(hour, hourT, e(4.5)); const L = lightAt(hour), t = TABLES.find(t => t.id === pick), z = t && !rest ? (slim.matches ? 1.22 : V.anchor[t.id][0] < .4 ? 1.24 : 1.12) : 1; zoom = lerp(zoom, z, e(3.2)); if (t) { const q = V.anchor[t.id]; if (zoom < 1.01) { aim[0] = q[0]; aim[1] = q[1]; } else { aim[0] = lerp(aim[0], q[0], e(3.2)); aim[1] = lerp(aim[1], q[1], e(3.2)); } }
    TABLES.forEach((t, i) => { const mine = pick === t.id || own === t.id, go = mine ? 1.5 : lit(t) ? (pick || own ? .6 : 1) : .035; lamps[i] = lerp(lamps[i], go, e(go > lamps[i] ? 4 + i * .35 : 7)); });
    flick = lerp(flick, .5 * Math.sin(now * 11) * Math.sin(now * 3.7) + .5 * Math.sin(now * 23 + 1) * Math.sin(now * 1.9), e(20)); const f = frame();
    if (flat) { if (flat.paint(V, L, lamps, f, vw, vh, slim.matches)) { on.sky(hour); on.place(id => [f.x + V.anchor[id][0] * f.w, f.y + V.anchor[id][1] * f.h]); } return; }
    gl.viewport(0, 0, canvas.width, canvas.height); V.t.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); ['uSun', 'uSky', 'uRoom', 'uLamp', 'uShare'].forEach((n, i) => gl.uniform1i(U[n], i));
    gl.uniform2f(U.uLo, -f.x / f.w, -f.y / f.h); gl.uniform2f(U.uHi, (vw - f.x) / f.w, (vh - f.y) / f.h); gl.uniform2f(U.uFire, ...V.fire); gl.uniform3f(U.uS, ...L.sun); gl.uniform3f(U.uD, ...L.sky); gl.uniform1f(U.uR, L.room); gl.uniform1f(U.uL, L.lamp); gl.uniform1f(U.uE, L.ev); gl.uniform1f(U.uFlick, rest ? 0 : flick * .26); gl.uniform1f(U.uAspect, V.w / V.h); gl.uniform1f(U.uTime, rest ? 0 : now % 7); gl.uniform1fv(U.uOn, lamps.map((l, i) => l * (rest ? 1 : 1 + .025 * Math.sin(now * 7 + i * 2.1) * Math.sin(now * 2.3 + i)))); gl.uniform1fv(U.uScale, V.scale); gl.uniform1f(U.uSoft, slim.matches ? .13 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); on.sky(hour); on.place(id => [f.x + V.anchor[id][0] * f.w, f.y + V.anchor[id][1] * f.h]);
  }
  function resize() { vw = canvas.clientWidth; vh = canvas.clientHeight; const r = Math.min(devicePixelRatio || 1, 2); if (vw) { canvas.width = Math.round(vw * r); canvas.height = Math.round(vh * r); flat?.wiped?.(); if (V) step(0); } }
  const tick = ms => { requestAnimationFrame(tick); const dt = Math.min(.05, (ms - last) / 1000 || 0); if (dt < .012) return; last = ms; if (seen && V) step(dt); };
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }).observe(canvas); canvas.addEventListener('click', () => on.empty());
  return {
    start() { resize(); requestAnimationFrame(tick); new ResizeObserver(() => { on.resize(); resize(); }).observe(canvas); }, free(r) { free = r; },
    day(d) { E = evening(d); }, hour(h) { hourT = h; }, isFree: (id, h) => isFree(E, id, h), lit(f) { lit = f; }, pick(id) { pick = id; }, own(id) { own = id; }, info: () => ({ vw, vh, free, hour, view: wanted, lamps: lamps.map(l => +l.toFixed(2)), px: [canvas.width, canvas.height] }),
  };
}
