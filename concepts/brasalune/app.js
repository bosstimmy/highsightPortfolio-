// Guests, days, hours, tables, languages and the menu.
import { createRoom, TABLES } from './room.js';
import { createPlate, thumb } from './plate.js';
import { WORDS, MENU } from './words.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const asked = new URLSearchParams(location.search).get('lang'), wants = [asked, ...(navigator.languages ?? [])].map(l => l?.slice(0, 2)).find(l => WORDS[l]);
let L = wants ?? 'en', W = WORDS[L], room, plate, dish = 'prawns'; const days = (() => { const o = [], d = new Date(); d.setHours(12, 0, 0, 0); while (o.length < 14) { if (d.getDay() !== 1) o.push(new Date(d)); d.setDate(d.getDate() + 1); } return o; })();
const S = { guests: 2, day: days[0], hour: 19.5, pick: null, name: '', done: false, filters: new Set() }, root = document.documentElement, book = $('#book');
const loc = () => ({ en: 'en-GB', fr: 'fr-FR', pt: 'pt-PT' })[L], hm = h => { h %= 24; const a = Math.floor(h), b = h % 1 ? '30' : '00'; return L === 'fr' ? `${a} h${b === '00' ? '' : ' 30'}` : `${String(a).padStart(2, '0')}:${b}`; };
const seed = d => Math.floor(d.getTime() / 864e5), fits = t => t.n >= S.guests && (t.n < 8 || S.guests > 3), free = t => fits(t) && room.isFree(t.id, S.hour), dayName = () => S.day.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' });
const tname = t => t.bar ? W.bar : W.table(t.id);

/* card */
function card() {
  const c = $('#card'), t = TABLES.find(t => t.id === S.pick); document.body.classList.toggle('pick', !!t);
  if (S.done) { c.innerHTML = `<div class="in" tabindex="-1"><h2>${esc(W.done(S.name))}</h2><p class="meta">${esc(tname(t))}</p><p class="txt">${esc(S.guests === 1 ? W.doneAt1(dayName(), hm(S.hour)) : W.doneAt(S.guests, dayName(), hm(S.hour)))}</p><div class="btns"><a class="btn" href="#menu" style="text-decoration:none">${W.seeMenu}</a></div><button class="link" data-do="again">${W.again}</button><p class="fine" style="margin-top:0">${W.demo}</p></div>`; return; }
  if (t) { c.innerHTML = `<form class="in" novalidate><h2>${tname(t)}</h2><p class="meta">${W.seats(t.n)}. ${W.keep(hm(S.hour + 1.5))}</p><p class="txt">${W.at[t.at]}</p><label for="who">${W.name}</label><input id="who" autocomplete="off" maxlength="30" placeholder="${W.namePh}" value="${esc(S.name)}"><p class="err" hidden>${W.nameErr}</p><div class="btns"><button class="btn">${W.take}</button></div><button type="button" class="link" data-do="back">${W.cancel}</button><p class="fine" style="margin-top:0">${W.demo}</p></form>`; return; }
  const x = c.querySelector('.days')?.scrollLeft ?? 0; c.innerHTML = `<div class="field"><span>${W.guests}</span><div class="step"><button data-g="-1" aria-label="${W.guests} −1">−</button><output>${S.guests}</output><button data-g="1" aria-label="${W.guests} +1">+</button></div></div><p class="lab">${W.day}</p><div class="days">${days.map((d, i) => `<button data-d="${i}" aria-pressed="${d === S.day}" aria-label="${esc(d.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' }))}">${esc(d.toLocaleDateString(loc(), { weekday: 'short' }))}<b>${d.getDate()}</b>${esc(d.toLocaleDateString(loc(), { month: 'short' }))}</button>`).join('')}</div><p class="freeq" role="status">${W.free(room ? TABLES.filter(free).length : 0)}</p>`; c.querySelector('.days').scrollLeft = x;
}
function pins() { for (const t of TABLES) { const b = $(`#pins [data-id="${t.id}"]`), ok = room && free(t), me = S.pick === t.id; b.className = ok || me ? '' : fits(t) ? 'no taken' : 'no'; b.disabled = !(ok || me) || S.done; b.ariaPressed = me; b.ariaLabel = `${tname(t)}. ${W.seats(t.n)}. ${ok ? '' : fits(t) ? W.taken : W.small(S.guests)}`; } }
$('#pins').innerHTML = TABLES.map(t => `<button data-id="${t.id}"><i><span>${t.n}</span></i></button>`).join('');
function choose(id) { if (S.done) return; S.pick = id; room.pick(id); card(); pins(); if (id && !wide.matches) scrollTo({ top: 0, behavior: 'smooth' }); }
$('#pins').onclick = e => { const b = e.target.closest('button'); if (b) choose(S.pick === +b.dataset.id ? null : +b.dataset.id); };
$('#card').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.g) { S.guests = clamp(S.guests + +d.g, 1, 8); card(); pins(); $(`#card [data-g="${d.g}"]`).focus({ preventScroll: true }); }
  if (d.d) { S.day = days[+d.d]; room.day(seed(S.day)); card(); pins(); $(`#card [data-d="${d.d}"]`).focus({ preventScroll: true }); }
  if (d.do === 'back') { S.name = $('#who').value; choose(null); } if (d.do === 'again') { S.done = false; S.name = ''; room.own(null); choose(null); } };
$('#card').onsubmit = e => { e.preventDefault(); S.name = $('#who').value.trim(); $('.err').hidden = !!S.name; if (!S.name) return $('#who').focus(); S.done = true; room.own(S.pick); card(); pins(); $('#card .in').focus({ preventScroll: true }); };

/* the hour */
const X = k => 30 + k * 540, Y = k => 24 + 74 * (1 - Math.pow(Math.abs(2 * k - 1), 1.7)), path = (a, b) => Array.from({ length: 41 }, (_, i) => { const k = a + (b - a) * i / 40; return `${i ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(k).toFixed(1)}`; }).join('');
$('#arc').setAttribute('d', path(0, 1));
const kOf = h => (h - 18) / 4.5; function dial(h) { const k = kOf(h), o = $('#orb'); o.setAttribute('transform', `translate(${X(k)} ${Y(k)})`); o.classList.toggle('night', k > .5); $('#gone').setAttribute('d', path(0, k)); const n = $('#now'), b = $('#dial'), s = Math.min(b.clientWidth / 600, b.clientHeight / 132); n.style.left = Math.max(38, Math.min(b.clientWidth - 38, (b.clientWidth - 600 * s) / 2 + X(k) * s)) + 'px'; n.style.top = (b.clientHeight - 132 * s) / 2 + (Y(k) - 26) * s + 'px'; }
$('#hour').oninput = e => { S.hour = +e.target.value; $('#now').textContent = hm(S.hour); e.target.setAttribute('aria-valuetext', hm(S.hour)); room.hour(S.hour); const t = TABLES.find(t => t.id === S.pick); if (t && !S.done && !free(t)) choose(null); if (S.done) { S.done = false; room.own(null); choose(null); } if (S.pick) { S.name = $('#who')?.value ?? S.name; } card(); pins(); };

/* menu */
const okDish = ([, , , tags, hot]) => (!S.filters.has('veg') || tags.includes('veg') || tags.includes('vegan')) && (!S.filters.has('gf') || tags.includes('gf')) && (!S.filters.has('mild') || !hot);
function menu() { let i = 3; const cats = ['small', 'fire', 'sweet'].map(c => { const D = MENU.filter(m => m[0] === c && okDish(m)); return D.length ? `<h3 style="--i:${i++}">${W.cats[c]}</h3>` + D.map(([, k, p, tags, hot]) => `<button class="dish" data-k="${k}" aria-pressed="${k === dish}" style="--i:${i++}"><img src="${thumb(k)}" alt="" width="84" height="84"><b>${W.d[k][0]}</b><em>${L === 'en' ? `€${p}` : `${p} €`}</em><span>${W.d[k][1]}</span><small>${[...tags.map(t => W.tags[t]), ...(hot ? [W.hot] : [])].join(', ')}</small></button>`).join('') : ''; }).join(''); $('#dishes').innerHTML = cats || `<p>${W.none}</p>`; $('#filters').innerHTML = Object.entries(W.filters).map(([k, v]) => `<button data-f="${k}" aria-pressed="${S.filters.has(k)}">${v}</button>`).join(''); }
const serve = k => { dish = k; plate?.show(k, W.d[k].join('. ')); for (const b of $$('.dish')) b.ariaPressed = b.dataset.k === k; };
$('#dishes').onclick = e => { const b = e.target.closest('.dish'); if (b) serve(b.dataset.k); };
$('#dishes').onpointerover = e => { const b = e.target.closest('.dish'); if (b) plate?.preload(b.dataset.k); };
$('#filters').onclick = e => { const k = e.target.dataset.f; if (!k) return; S.filters.has(k) ? S.filters.delete(k) : S.filters.add(k); menu(); $(`[data-f="${k}"]`).focus(); const f = MENU.filter(okDish); if (f.length && !f.some(m => m[1] === dish)) serve(f[0][1]); };

/* languages */
function draw(flip) { root.lang = L; document.title = W.title; for (const e of $$('[data-t]')) e.textContent = W[e.dataset.t]; for (const g of $$('.langs')) { g.ariaLabel = W.lang; g.innerHTML = Object.keys(WORDS).map(l => `<button data-l="${l}" lang="${l}" aria-label="${{ en: 'English', fr: 'Français', pt: 'Português' }[l]}" aria-pressed="${l === L}">${l.toUpperCase()}</button>`).join(''); } $('#ticks').innerHTML = [18, 19, 20, 21, 22].map(h => `<text x="${X(kOf(h))}" y="${Y(kOf(h)) + (h === 20 ? 34 : 34)}">${L === 'fr' ? h + ' h' : h}</text>`).join(''); $('#hour').ariaLabel = W.arrive; $('#hour').setAttribute('aria-valuetext', hm(S.hour)); $('#now').textContent = hm(S.hour); $('#room').ariaLabel = W.room; if ($('#who')) S.name = $('#who').value; card(); pins(); menu(); plate?.show(dish, W.d[dish].join('. ')); if (flip) { const m = $('#menu .list'); m.classList.remove('flip'); void m.offsetWidth; m.classList.add('flip'); setTimeout(() => m.classList.remove('flip'), 1500); } }
document.addEventListener('click', e => { const l = e.target.dataset?.l; if (!l || l === L) return; const top = e.target.closest('header'); L = l; W = WORDS[l]; draw(true); (top ? $(`header [data-l="${l}"]`) : $(`#menu [data-l="${l}"]`)).focus({ preventScroll: true }); });

/* fit */
const wide = matchMedia('(min-width:900px)'); function fit() { if (!room) return; const r = $('#room'), w = r.clientWidth, h = r.clientHeight; room.free(wide.matches ? { x: 380 + w * .026, y: 56, w: w - 380 - w * .026, h: h - 56 - 128 } : { x: 0, y: 0, w, h }); dial(S.hour); }

draw(); dial(S.hour);
try {
  document.fonts.load('40px Chonburi'); let key = '';
  const B = TABLES.map(t => [t.id, $(`#pins [data-id="${t.id}"]`)]), cv = $('#room');
  room = await createRoom(cv, { resize: fit, sky(h) { const k = h.toFixed(3); if (k !== key) { key = k; dial(h); } }, empty() { if (S.pick && !S.done) choose(null); }, place(f) { const oy = cv.offsetTop; for (const [id, b] of B) { const [x, y] = f(id); b.style.transform = `translate(${x.toFixed(1)}px,${(y + oy).toFixed(1)}px)`; } } });
  room.lit(t => free(t)); room.day(seed(S.day)); room.hour(S.hour); fit(); room.start(); fit(); draw(); document.body.classList.add('ready');
} catch (e) { console.error(e); $('#load').hidden = true; }
const go = () => { if (plate) return; try { plate = createPlate($('#plate')); plate.show(dish, W.d[dish].join('. ')); setTimeout(() => MENU.forEach(m => plate.preload(m[1])), 1500); } catch (e) { console.error(e); } }; new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); go(); } }, { rootMargin: '600px' }).observe($('#menu'));
new IntersectionObserver(e => document.body.classList.toggle('away', !e.at(-1).isIntersecting), { rootMargin: '-45% 0px 0px' }).observe(book);
window.brasalune = { S, room, choose, serve, get plate() { return plate; } };
