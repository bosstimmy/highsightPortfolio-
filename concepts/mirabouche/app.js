// Choices, prices, languages and the order steps.
import { createStage } from './stage.js';
import { WORDS } from './words.js';
import { SPONGE, FILL, CREAM, GLAZE, SIZE, TOP, CANDLES } from './menu.js';

const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const S = { n: 2, sponge: 'vanilla', fill: 'raspberry', cream: 'vanilla', glaze: 'raspberry', top: 'berries', text: '', candles: 0, lit: false, open: false, tab: 'icing' };
const asked = new URLSearchParams(location.search).get('lang'), wants = [asked, ...(navigator.languages ?? [])].map(l => l?.slice(0, 2)).find(l => WORDS[l]);
let L = wants ?? 'en', W = WORDS[L], C, pics = {}, order = { day: null, time: null, name: '' }, photo = '', view = 'make', sounds = false;
const money = c => new Intl.NumberFormat(L === 'pt' ? 'pt-PT' : L === 'fr' ? 'fr-FR' : 'en-IE', { style: 'currency', currency: 'EUR' }).format(c / 100);
const price = () => SIZE[S.n].p + [SPONGE[S.sponge], FILL[S.fill], CREAM[S.cream], GLAZE[S.glaze], TOP[S.top]].reduce((a, x) => a + x.p, 0) + (S.candles ? CANDLES : 0);
const nuts = () => [SPONGE[S.sponge], CREAM[S.cream], TOP[S.top]].some(x => x.nuts);
const calm = matchMedia('(prefers-reduced-motion:reduce)'), wide = matchMedia('(min-width:900px) and (min-height:560px)');

/* sound: off until asked for */
let AC; const ac = () => AC ??= new AudioContext();
function note(f, t = .12, type = 'sine', v = .12, slide = 1) { if (!sounds) return; const A = ac(), o = A.createOscillator(), g = A.createGain(), n = A.currentTime; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f * slide, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g).connect(A.destination); o.start(); o.stop(n + t); }
function hush(from, to, t, v) { if (!sounds) return; const A = ac(), n = A.currentTime, b = A.createBuffer(1, A.sampleRate * t, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(from, n); f.frequency.exponentialRampToValueAtTime(to, n + t); g.gain.setValueAtTime(.001, n); g.gain.linearRampToValueAtTime(v, n + t * .25); g.gain.exponentialRampToValueAtTime(.001, n + t); s.connect(f).connect(g).connect(A.destination); s.start(); }
const plop = () => note(300 + Math.random() * 120, .13, 'sine', .15, .45), tick = () => note(640, .05, 'triangle', .04, 1.2);
let sayT; const say = s => { const e = $('#say'); e.textContent = s; e.classList.add('show'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('show'), 2600); };

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; // until the pictures are in
/* options: every swatch is a close-up of the same cake */
const pick = (key, list, cls = '') => `<div class="row ${cls}">${Object.keys(list).map(k => `<button class="swatch" data-set="${key}" data-v="${k}" aria-pressed="${S[key] === k}"><img src="${pics[key]?.[k] ?? BLANK}" alt="" width="64" height="64">${W.n[key]?.[k] ?? W.n[k]}</button>`).join('')}</div>`;
const set = (h, body, c = '') => `<div class="set ${c}"><h3>${h}</h3>${body}</div>`;
const PANELS = {
  size: () => `<div class="set"><div class="sizes">${[1, 2, 3].map(n => `<button data-set="n" data-v="${n}" aria-pressed="${S.n === n}"><span><img src="${pics.whole ?? BLANK}" alt="" style="width:${[62, 78, 94][n - 1]}%"></span>${W.sizes[n]}<small>${W.serves(SIZE[n].serves)}</small></button>`).join('')}</div></div>`,
  inside: () => set(W.sponge, pick('sponge', SPONGE)) + set(W.filling, pick('fill', FILL)),
  icing: () => set(W.cream, pick('cream', CREAM, 'three')) + set(W.glaze, pick('glaze', GLAZE, 'three')),
  toppings: () => `<div class="set">${pick('top', TOP, 'big')}</div>`,
  message: () => `<div class="set"><label for="words"><h3>${W.words}</h3></label><input id="words" maxlength="34" autocomplete="off" placeholder="${W.wordsPh}" value="${esc(S.text)}"></div><div class="set line"><h3>${W.candles}<small>${W.five}</small></h3><button class="switch" data-do="candles" role="switch" aria-checked="${!!S.candles}" aria-label="${W.candles}"></button></div>`,
};
const panel = k => `<h2>${W.ask[k]}</h2>${PANELS[k]()}`;
function draw() {
  document.documentElement.lang = L; document.title = W.title; for (const e of document.querySelectorAll('[data-t]')) e.textContent = W[e.dataset.t];
  $('#langs').innerHTML = Object.keys(WORDS).map(l => `<button data-l="${l}" lang="${l}" aria-pressed="${l === L}" aria-label="${{ en: 'English', fr: 'Français', pt: 'Português' }[l]}">${l.toUpperCase()}</button>`).join(''); $('#langs').ariaLabel = W.lang;
  $('#sound').ariaLabel = sounds ? W.soundOn : W.soundOff;
  $('#tabs').innerHTML = Object.keys(PANELS).map(k => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${W.tabs[k]}</button>`).join('');
  $('#opts').innerHTML = panel(S.tab); sum(); buttons(); if (view === 'book') book(); if (view === 'done') done();
}
const both = (key, k) => W.n[key]?.[k] ?? W.n[k];
function sum() { $('#serves').textContent = W.serves(SIZE[S.n].serves); $('#price').textContent = money(price()); $('#cake').ariaLabel = W.canvas(W.sizes[S.n], both('cream', S.cream), both('glaze', S.glaze), both('top', S.top)); }
function buttons() { const w = wide.matches ? W : W.short; $('#surprise span').textContent = w.surprise; $('#cut').ariaPressed = S.open; $('#cut span').textContent = S.open ? w.close : w.cut; $('#flame span').textContent = S.lit ? w.blow : w.light; document.body.classList.toggle('dusk', S.lit); }
const mark = key => { for (const b of $('#opts').querySelectorAll(`[data-set="${key}"]`)) b.ariaPressed = String(S[key]) === b.dataset.v; };
let cutAt = 0;
function slice(o) { if (S.open === o || performance.now() - cutAt < 700) return; cutAt = performance.now(); S.open = o; C.cut(o); o ? hush(900, 3200, .42, .10) : note(320, .16, 'triangle', .07, .8); buttons(); }
function light(o) { if (S.lit === o) return; if (o && !S.candles) { S.candles = 5; C.sync('candles'); fit(); const b = $('.switch'); if (b) b.ariaChecked = true; sum(); } S.lit = o; fit(); C.light(o); o ? hush(2600, 900, .3, .05) : hush(700, 240, .8, .16); buttons(); }
function tab(k) { if (k === S.tab) return; S.tab = k; for (const b of $('#tabs').children) { b.ariaSelected = b.dataset.tab === k; if (b.dataset.tab === k) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } $('#opts').innerHTML = panel(k); $('#opts').scrollTop = 0; if (k === 'inside') slice(true); fit(); }

$('#tabs').onclick = e => { const k = e.target.dataset.tab; if (k) { tick(); tab(k); } };
$('#opts').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.set) { const v = d.set === 'n' ? +d.v : d.v; if (S[d.set] === v) return; S[d.set] = v; mark(d.set); if (d.set !== 'top') plop(); C.sync(d.set); if (d.set === 'n') fit(); if (['sponge', 'fill'].includes(d.set)) slice(true); sum(); }
  if (d.do === 'candles') { if (S.candles && S.lit) light(false); S.candles = S.candles ? 0 : 5; b.ariaChecked = !!S.candles; C.sync('candles'); fit(); plop(); sum(); buttons(); }
};
let typing; $('#opts').oninput = e => { if (e.target.id === 'words') { S.text = e.target.value; clearTimeout(typing); typing = setTimeout(() => { C.sync('text'); fit(); }, 60); } };
$('#opts').onfocusin = e => { if (e.target.id === 'words' && !wide.matches) setTimeout(fit, 300); };
$('#surprise').onclick = () => {
  const any = (a, not) => { a = a.filter(x => x !== not); return a[Math.random() * a.length | 0]; };
  const mix = any([['vanilla', 'raspberry', 'berries', 'vanilla', 'raspberry'], ['vanilla', 'caramel', 'figs', 'coffee', 'caramel'], ['chocolate', 'raspberry', 'berries', 'chocolate', 'raspberry'], ['chocolate', 'caramel', 'citrus', 'chocolate', 'caramel'], ['pistachio', 'white', 'figs', 'pistachio', 'raspberry'], ['pistachio', 'raspberry', 'berries', 'pistachio', 'lemon'], ['rose', 'chocolate', 'berries', 'velvet', 'ganache'], ['rose', 'raspberry', 'figs', 'vanilla', 'blueberry'], ['lemon', 'passion', 'citrus', 'vanilla', 'lemon'], ['lemon', 'white', 'berries', 'vanilla', 'lemon'], ['violet', 'blueberry', 'berries', 'vanilla', 'blueberry'], ['violet', 'white', 'figs', 'velvet', 'blueberry'], ['vanilla', 'chocolate', 'citrus', 'chocolate', 'ganache']], S.mix);
  S.mix = mix; [S.cream, S.glaze, S.top, S.sponge, S.fill] = mix; C.sync('all'); fit(); [440, 554, 659].forEach((f, i) => setTimeout(() => note(f, .2, 'triangle', .06), i * 70)); $('#opts').innerHTML = panel(S.tab); sum();
};
$('#cut').onclick = () => slice(!S.open); $('#flame').onclick = () => light(!S.lit);
$('#sound').onclick = e => { sounds = !sounds; e.currentTarget.ariaPressed = sounds; e.currentTarget.ariaLabel = sounds ? W.soundOn : W.soundOff; plop(); };
$('#langs').onclick = e => { const l = e.target.dataset.l; if (l) { keep(); L = l; W = WORDS[l]; draw(); } };
$('#concept').onclick = () => $('#about').showModal(); $('#about button').onclick = () => $('#about').close(); $('#about').onclick = e => { if (e.target === e.currentTarget) e.target.close(); };

/* touch the cake itself */
let from = null, px = 0;
$('#cake').onpointerdown = e => { from = [e.clientX, e.clientY]; };
$('#cake').onpointermove = e => { if (!C) return; if (S.lit) C.blow((e.clientX - px) / 90); px = e.clientX; $('#cake').style.cursor = view === 'make' && e.pointerType === 'mouse' && C.at(e.clientX, e.clientY) ? 'pointer' : ''; };
$('#cake').onpointerup = e => {
  if (!from || !C || view !== 'make' || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 12) return; from = null; const w = C.at(e.clientX, e.clientY);
  if (w === 'side') slice(!S.open); if (w === 'candles') light(!S.lit); if (w === 'card') { tab('message'); $('#words').focus(); }
  if (w === 'top') { const k = Object.keys(TOP); S.top = k[(k.indexOf(S.top) + 1) % k.length]; C.sync('top'); if (S.tab === 'toppings') mark('top'); sum(); say(both('top', S.top)); }
};

/* collection */
const loc = () => ({ en: 'en-GB', fr: 'fr-FR', pt: 'pt-PT' })[L];
function days() { const out = [], d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + SIZE[S.n].days); while (out.length < 12) { if (d.getDay() !== 1) out.push(new Date(d)); d.setDate(d.getDate() + 1); } return out; }
const hours = d => { const end = d.getDay() === 0 ? 13 : 18.5, o = []; for (let h = 9; h < end; h += .5) o.push(`${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`); return o; }, taken = (d, i) => (d.getDate() * 7 + i * 5 + d.getMonth()) % 9 < 2;
const keep = () => { if ($('#who')) order.name = $('#who').value; };
function show(v) { view = v; for (const k of ['make', 'book', 'done']) $('#' + k).hidden = k !== v; $('#card').classList.toggle('tall', v !== 'make'); $('#acts').hidden = v !== 'make'; fit(); }
function book() {
  const D = days(); if (!order.day || !D.some(d => +d === +order.day)) { order.day = D[0]; order.time = null; } const H = hours(order.day);
  const A = ['gluten', 'egg', 'milk', ...(nuts() ? ['nuts'] : [])].map(k => W.al[k]).join(', ');
  $('#book').innerHTML = `<button type="button" class="back" data-do="back"><svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6"/></svg>${W.back}</button><h2>${W.when}</h2><p class="note" style="margin:8px 0 14px">${W.ready(SIZE[S.n].days)}</p>
  <div class="days">${D.map((d, i) => `<button type="button" class="day" data-day="${i}" aria-pressed="${+d === +order.day}">${esc(d.toLocaleDateString(loc(), { weekday: 'short' }))}<b>${d.getDate()}</b>${esc(d.toLocaleDateString(loc(), { month: 'short' }))}</button>`).join('')}</div>
  <div class="set"><h3>${W.time}</h3><div class="hours">${H.map((h, i) => `<button type="button" class="chip" data-time="${h}" aria-pressed="${order.time === h}" ${taken(order.day, i) ? 'disabled' : ''}>${h}</button>`).join('')}</div><p class="err" id="te" hidden>${W.timeErr}</p></div>
  <div class="set"><label for="who"><h3>${W.who}</h3></label><input id="who" autocomplete="off" maxlength="30" placeholder="${W.whoPh}" value="${esc(order.name)}"><p class="err" id="we" hidden>${W.whoErr}</p></div>
  <div class="set sum"><img src="${photo}" alt=""><div><h3>${W.yours}</h3><p>${W.recipe(both('sponge', S.sponge), both('fill', S.fill), both('cream', S.cream), both('glaze', S.glaze), S.top === 'none' ? '' : both('top', S.top))}</p><p class="note">${W.inIt} ${A}.</p><b>${money(price())}</b></div></div>
  <button class="go" style="flex:none;margin-top:8px">${W.order}</button><p class="note" style="text-align:center;margin-top:12px">${W.demo}</p>`;
}
const longDay = () => order.day.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' });
function done() { $('#done').innerHTML = `<img src="${photo}" alt=""><h2>${esc(W.done(order.name.trim()))}</h2><p style="font-size:18px">${esc(W.doneAt(longDay(), order.time))}</p><p class="note">${W.doneNote}</p><button class="go" data-do="again">${W.again}</button>`; }
$('#go').onclick = () => { slice(false); if (S.lit) light(false); photo = C.photo(); show('book'); book(); $('#book').scrollTop = 0; $('#book h2').tabIndex = -1; $('#book h2').focus({ preventScroll: true }); };
$('#book').onclick = e => { const b = e.target.closest('button'); if (!b || b.type !== 'button') return; keep(); const x = $('.days').scrollLeft, y = $('#book').scrollTop; if (b.dataset.do === 'back') return show('make'); if (b.dataset.day) { order.day = days()[+b.dataset.day]; order.time = null; } if (b.dataset.time) order.time = b.dataset.time; tick(); const q = b.dataset.day ? `[data-day="${b.dataset.day}"]` : `[data-time="${b.dataset.time}"]`; book(); $('.days').scrollLeft = x; $('#book').scrollTop = y; $('#book').querySelector(q)?.focus({ preventScroll: true }); };
$('#book').onsubmit = e => { e.preventDefault(); keep(); const a = !order.time, b = !order.name.trim(); $('#te').hidden = !a; $('#we').hidden = !b; if (a) return $('#te').scrollIntoView({ block: 'center', behavior: 'smooth' }); if (b) return $('#who').focus(); show('done'); done(); $('#done').focus(); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => note(f, .25, 'triangle', .07), i * 90)); };
$('#done').onclick = e => { if (e.target.dataset.do === 'again') { order = { day: null, time: null, name: '' }; show('make'); $('#surprise').click(); } };

/* room for the cake: which part of the photograph has to be in view */
const FOCUS = { wide: { any: [400, 105, 1185, 1130], inside: [470, 150, 1150, 930], message: [420, 120, 1235, 1165] }, tall: { any: [405, 150, 1180, 905], inside: [505, 230, 1135, 880], toppings: [440, 140, 1140, 720], message: [640, 560, 1240, 1165] } };
function fit() {
  if (!C) return; const w = innerWidth, h = innerHeight, b = $('#card').getBoundingClientRect(), big = wide.matches, F = FOCUS[big ? 'wide' : 'tall'], k = S.tab === 'message' && !S.text.trim() ? 'any' : S.tab;
  const f = (view === 'make' ? F[k] ?? F.any : F.any).slice(); if (S.candles) f[1] = Math.min(f[1], 765 - 710 * SIZE[S.n].s);
  C.free(big ? { x: 0, y: 64, w: w - b.width - 22, h: h - 64 - 92 } : { x: 0, y: 58, w, h: Math.max(130, h - (view === 'make' ? b.height : h * .3) - 58 - 62) }, f);
}
wide.onchange = () => { buttons(); fit(); }; addEventListener('resize', fit);

draw();
try {
  await Promise.race([Promise.all([document.fonts.load('600 80px Caveat', 'aé')]).catch(() => 0), new Promise(r => setTimeout(r, 3000))]);
  C = await createStage($('#cake'), S, { land: plop }).catch(async e => { console.warn(e.message); return (await import('./still.js')).createStill($('#cake'), S); }); fit(); pics = C.swatches(); pics.whole = C.picture({ box: [405, 120, 1181, 896], top: 'berries' }, 200); draw();
  document.body.classList.add('ready'); C.start(); window.mirabouche = { C, S, draw, light, slice, tab };
} catch (e) { console.error(e); document.body.classList.add('nogl', 'ready'); }
