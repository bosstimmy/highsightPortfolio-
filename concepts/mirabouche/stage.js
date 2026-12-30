// The cake is a stack of matching photographs. A small shader joins them, recolours cream, glaze, sponge and filling, and relights the table for candles.
import { SPONGE, FILL, CREAM, GLAZE, TOP, SIZE } from './menu.js';

const FILES = ['stand', 'cake', 'cake-m', 'cut', 'cut-m', 'cut-g', 'candles', 'candles-d', 'card', 'card-d', 'glow'];
export const FLAMES = [[900.7, 141], [955.2, 135], [990.5, 126], [1031, 177], [946.8, 106]];
export const CARD = [[1001.3, 997], [1189.8, 1008.6], [1184, 1142.3], [995.2, 1129.8]];
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D stand,cake,cakeM,topT,topM,cut,cutM,cutG,cand,candD,card,cardD,glow,ink;
uniform vec4 view;                       // photo px at the corner, photo px per screen px
uniform vec2 res;uniform float t,size,lift,topOn,fly,settle,cutK,candK,candOff,night,cardK,smoke,seed;
uniform vec3 creamA,creamB,spongeA,spongeB;uniform vec4 glazeA,glazeB,fillA,fillB;uniform vec4 wipe; // cream, glaze, sponge, filling
uniform float lit[5];uniform vec2 flame[5];uniform mat3 H;uniform float gust;
out vec4 o;
const vec2 O=vec2(448,128);const vec2 B=vec2(791,790);
float lod;vec4 tx(sampler2D s,vec2 u){return textureLod(s,u,lod);}
float pong(float v,float a,float b){float w=b-a,m=mod(v-a,2.*w);return a+(m>w?2.*w-m:m);}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
bool inside(vec2 u){return all(greaterThan(u,vec2(0)))&&all(lessThan(u,vec2(1)));}
// deep, wet colour: the grey part of a pixel is shine, the rest is depth of colour
vec3 wet(vec3 c,vec4 C,float k,float y){if(C.a<.5)return c;float m=min(c.g,c.b),d=max(c.r-m,0.);float l=dot(C.rgb,vec3(.3,.6,.1)),r=clamp(d/k,.02,1.5);vec3 D=C.rgb*pow(r,mix(.85,.30,smoothstep(.25,.8,l)))*mix(1.,.95,l);return D+min(max(m-.05,0.),mix(1.,.16,smoothstep(425.,450.,y)))*mix(.92,1.25,l)*(1.-.92*D);}
float edge(float v,float k){return 1.-smoothstep(k-.10,k,v);}
vec3 candleShade(vec2 q){vec2 u=(q-vec2(800,60))/vec2(330,420);if(!inside(u))return vec3(0);return (tx(candD,vec2(clamp(u.x,.01,.99)*.5,u.y)).rgb-.5)*2.;}
// the whole cake, before any slice is cut
vec4 whole(vec2 q){
  vec2 u=(q-O)/vec2(704,752);vec3 c=vec3(0);float a=0.;
  float n=noise(q*.045)*.07+noise(q*.16)*.03;
  if(inside(u)){
    c=tx(cake,u).rgb;vec3 m=tx(cakeM,u).rgb;a=m.b;float g=m.r,f=0.;
    vec2 ut=(q-O)/vec2(704,360);
    if(topOn>.5&&ut.y<1.){vec3 T=tx(topT,ut).rgb,M=tx(topM,ut).rgb;float k=settle*smoothstep(1.,.93,ut.y);c=mix(c,T,k);a=mix(a,M.b,k);g=mix(g,M.g,k);f=M.r*k;}
    c+=candleShade(q)*g*candK*.9*(1.-.75*night);
    float w=edge((q.y-300.)/400.+n,wipe.y*1.25);
    vec3 G=mix(wet(c,glazeA,.47,q.y),wet(c,glazeB,.47,q.y),w);
    float cr=clamp(1.-g-f,0.,1.)*smoothstep(385.,410.,q.y);
    vec3 C=c*mix(creamA,creamB,edge((q.x-470.)/640.+n,wipe.x*1.25));
    c=mix(c,C,cr);c=mix(c,G,g);
  }
  vec2 ft=(q-O+vec2(0,fly))/vec2(704,360);
  if(topOn>.5&&fly>.5&&inside(ft)){float f=tx(topM,ft).r;c=mix(c,tx(topT,ft).rgb,f);a=max(a,f);}
  return vec4(c,a);
}
vec4 build(vec2 q){
  vec4 w=whole(q);
  vec2 u=(q-vec2(784,340))/vec2(328,544);
  if(cutK>0.&&inside(u)){
    vec3 m=tx(cutM,u).rgb,g=tx(cutG,u).rgb,c=tx(cut,u).rgb;
    float e=m.r*edge((q.y-340.)/540.+noise(q*.12)*.05,cutK*1.25);
    if(e>.001){
      float n=noise(q*.05)*.1;
      c+=candleShade(q)*g.r*candK*.9*(1.-.75*night);
      vec3 S=c*mix(spongeA,spongeB,edge((q.y-370.)/440.+n,wipe.z*1.25));
      vec3 F=mix(wet(c,fillA,.36,q.y),wet(c,fillB,.36,q.y),edge((q.y-370.)/440.+n,wipe.w*1.25));
      vec3 G=mix(wet(c,glazeA,.47,q.y),wet(c,glazeB,.47,q.y),edge((q.y-300.)/400.+n,wipe.y*1.25));
      vec3 C=c*mix(creamA,creamB,edge((q.x-470.)/640.+n,wipe.x*1.25));
      vec3 r=c;r=mix(r,C,g.g);r=mix(r,S,m.g);r=mix(r,F,m.b);r=mix(r,G,g.r);
      float over=0.;vec2 ut=(q-O)/vec2(704,360);
      if(topOn>.5&&ut.y<1.)over=tx(topM,ut).r*settle*(1.-smoothstep(812.,814.,q.x));
      w.rgb=mix(w.rgb,mix(r,w.rgb,over),e);w.a=max(w.a,e);
    }
  }
  return w;
}
vec3 fire(vec2 q,vec2 f,float s,float l){
  float n=noise(vec2(t*2.3+s*9.,s))-.5,h=44.*(.86+.22*noise(vec2(t*5.+s*3.,3.)))*l;
  vec2 d=q-f;float up=-d.y/h;                            // 0 at the wick, 1 at the tip
  d.x-=(n*13.+gust*26.+sin(t*7.+s*5.)*1.3)*max(up,0.)*max(up,0.);
  float w=6.6*l*sqrt(clamp((up+.14)*1.9,0.,1.))*pow(clamp(1.-up,0.,1.),.72)*1.18+.01;
  float b=1.-smoothstep(w*.35,w*1.25,abs(d.x));b*=step(-.14,up)*step(up,1.);
  vec3 c=mix(vec3(1.,.52,.14),vec3(1.,.93,.70),smoothstep(.0,.55,b)*smoothstep(-.05,.3,up));
  c=mix(c,vec3(.16,.26,.75)*.55,(1.-smoothstep(-.12,.13,up))*.85);
  float dark=exp(-pow(d.x/2.6,2.)-pow((up-.12)/.13,2.))*.45;
  float r=length((q-f+vec2(0,h*.45))*vec2(1.,.85));
  return c*b*(1.-dark)*1.25+vec3(1.,.56,.22)*(exp(-r/20.)*.30+exp(-r/85.)*.12)*l;
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),p=view.xy+px*view.z;
  lod=max(0.,log2(view.z));
  // past the photograph's edge, carry on with clear wall and table
  vec2 e0=p;if(p.x>1598.)e0.x=pong(p.x,1190.,1598.);if(p.x<0.)e0.x=pong(p.x,0.,380.);if(p.y<0.)e0.y=pong(p.y,0.,120.);if(p.y>1203.)e0.y=pong(p.y,1130.,1203.);
  vec3 c=tx(stand,e0/vec2(1599,1204)).rgb;
  // place card on the table
  vec2 k=(p-vec2(960,900))/280.;float onCard=0.;
  if(cardK>0.&&inside(k)){
    vec2 fe=smoothstep(vec2(0),vec2(.12),k)*smoothstep(vec2(1),vec2(.84),k);c*=1.+(tx(cardD,vec2(clamp(k.x,.01,.99)*.5,k.y)).rgb-.5)*2.*cardK*fe.x*fe.y;
    onCard=tx(cardD,vec2(.5+clamp(k.x,.01,.99)*.5,k.y)).r*cardK;vec3 pc=tx(card,k).rgb*1.12;
    vec3 h=H*vec3(p,1);vec2 i=h.xy/h.z;if(inside(i)){float a=textureLod(ink,i,lod+2.).a;pc=mix(pc,pc*vec3(.36,.08,.15),a*.92);}
    c=mix(c,pc,onCard);
  }
  vec2 q=B+(p-B)/size;q.y+=lift;
  vec4 w=build(q);c=mix(c,w.rgb,w.a);
  // candles
  float wax=0.,tip=0.;
  vec2 qc=q+vec2(0,candOff);vec2 v=(qc-vec2(800,60))/vec2(330,420);
  if(candK>0.&&inside(v)){wax=tx(candD,vec2(.5+clamp(v.x,.01,.99)*.5,v.y)).r*min(candK*3.,1.);c=mix(c,tx(cand,v).rgb*vec3(1.05,1.01,.97),wax);}
  float L=0.;for(int i=0;i<5;i++){L+=lit[i]*(.88+.24*noise(vec2(t*4.+float(i)*7.,1.)));float d=length((qc-flame[i])*vec2(1.6,1.));tip=max(tip,lit[i]*exp(-d/46.));}L/=5.;
  if(night>0.){
    vec3 a=pow(max(c,0.),vec3(2.2));
    vec2 gp=mix(p,q,step(.5,w.a));vec2 gu=clamp(gp/vec2(1599,1205),0.,1.);vec3 gl=tx(glow,gu).rgb;float g=pow(mix(gl.r,gl.g,topOn*settle),2.22);
    vec3 e=a*vec3(.058,.060,.082);                       // what is left of the evening
    e+=a*vec3(1.,.60,.28)*g*L*6.2;
    e=mix(e,a*(vec3(.030,.034,.05)+vec3(1.,.55,.22)*(.10*L+1.5*tip)),wax);
    e=1.-exp(-e*1.7);e=pow(e,vec3(1./2.2));
    c=mix(c,e,night);
  }
  for(int i=0;i<5;i++)if(lit[i]>.01){vec3 f=fire(qc,flame[i],float(i)+1.,lit[i]);c=c*(1.-clamp(f.r*.55,0.,.8)*(.4+.6*night))+f*mix(.72,1.,night);}
  if(smoke>0.&&smoke<1.)for(int i=0;i<5;i++){float T=smoke*3.2-float(i)*.12;vec2 d=qc-flame[i];float r=-d.y;if(T>0.&&r>0.){float x=d.x+sin(r*.035-T*2.2+float(i)*2.)*r*.11+(noise(vec2(r*.03,T+float(i)*5.))-.5)*r*.25;float wd=2.+r*.07;c+=vec3(.75,.72,.74)*exp(-x*x/(wd*wd))*smoothstep(T*105.,T*60.,r)*exp(-T*1.25)*.34*(1.-r/420.);}}
  // a little lens falloff and film grain holds it all together
  vec2 z=(px/res-.5);c*=1.-dot(z,z)*mix(.10,.35,night);
  c+=(hash(px+fract(seed)*91.)-.5)*.018;
  o=vec4(c,1);
}`;

const lin = (a, b, k) => a + (b - a) * k, out = k => 1 - (1 - k) ** 3, back = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const still = matchMedia('(prefers-reduced-motion:reduce)');
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const glz = o => o.c ? [...hex(o.c), 1] : [0, 0, 0, 0];
export const tint = o => o.t ?? [1, 1, 1];

export async function createStage(canvas, S, on) {
  const opts = { alpha: false, antialias: false, powerPreference: 'high-performance' };
  const gl = canvas.getContext('webgl2', opts); if (!gl) throw new Error('no webgl2');
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1);gl_Position=vec4(p,0,1);}')); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
  const loc = {}, U = n => loc[n] ??= gl.getUniformLocation(pr, n);
  const names = ['stand', 'cake', 'cakeM', 'cut', 'cutM', 'cutG', 'cand', 'candD', 'card', 'cardD', 'glow', 'topT', 'topM', 'ink']; names.forEach((n, i) => gl.uniform1i(U(n), i));
  const url = f => globalThis.MIRABOUCHE_IMG?.[f] ?? new URL(`img/${f}.webp`, import.meta.url).href;
  const show = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = () => no(new Error('picture ' + src.slice(0, 60))); i.src = src; });
  const load = async f => { const u = url(f); try { const r = await fetch(u); if (!r.ok) throw 0; return await show(URL.createObjectURL(await r.blob())); } catch { return show(u); } };
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const texture = (unit, src, wrap = gl.CLAMP_TO_EDGE) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
  const tops = Object.keys(TOP).filter(k => k !== 'none'), T = {};
  const [imgs, topImgs] = await Promise.all([Promise.all(FILES.map(load)), Promise.all(tops.map(k => Promise.all([load(k), load(k + '-m')])))]);
  imgs.forEach((im, i) => texture(i, im));
  tops.forEach((k, i) => { T[k] = [texture(11, topImgs[i][0]), texture(12, topImgs[i][1])]; });
  const useTop = k => { if (!T[k]) return; gl.activeTexture(gl.TEXTURE11); gl.bindTexture(gl.TEXTURE_2D, T[k][0]); gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, T[k][1]); };

  // handwriting on the card
  const pad = document.createElement('canvas'); pad.width = 768; pad.height = 544; const cx = pad.getContext('2d'); let inkTex = texture(13, pad);
  function write(text) {
    cx.clearRect(0, 0, 768, 544); cx.fillStyle = '#000'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    let s = 176, lines; for (; s > 60; s -= 6) { cx.font = `600 ${s}px Caveat, cursive`; lines = ['']; for (const w of text.trim().split(/\s+/)) { const n = lines.length - 1, l = lines[n] ? lines[n] + ' ' + w : w; if (cx.measureText(l).width > 640 && lines[n]) lines.push(w); else lines[n] = l; } if (lines.length * s * .86 < 430 && lines.every(l => cx.measureText(l).width < 660)) break; }
    cx.save(); cx.translate(384, 272); cx.rotate(-.035); lines.forEach((l, i) => cx.fillText(l, (i % 2 ? 10 : -6), (i - (lines.length - 1) / 2) * s * .86)); cx.restore();
    gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, inkTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pad); gl.generateMipmap(gl.TEXTURE_2D);
  }
  const [a, b, c, d] = CARD, sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1], x1 = b[0] - c[0], x2 = d[0] - c[0], y1 = b[1] - c[1], y2 = d[1] - c[1], D = x1 * y2 - x2 * y1, g = (sx * y2 - x2 * sy) / D, h = (x1 * sy - sx * y1) / D;
  const m = [b[0] - a[0] + g * b[0], d[0] - a[0] + h * d[0], a[0], b[1] - a[1] + g * b[1], d[1] - a[1] + h * d[1], a[1], g, h, 1];
  const [A1, B1, C1, D1, E1, F1, G1, H1, I1] = m; // inverse, column order
  gl.uniformMatrix3fv(U('H'), false, [E1 * I1 - F1 * H1, F1 * G1 - D1 * I1, D1 * H1 - E1 * G1, C1 * H1 - B1 * I1, A1 * I1 - C1 * G1, B1 * G1 - A1 * H1, B1 * F1 - C1 * E1, C1 * D1 - A1 * F1, A1 * E1 - B1 * D1]);
  gl.uniform2fv(U('flame'), FLAMES.flat());

  // everything that moves is one of these
  const V = { size: SIZE[S.n].s, lift: 900, fly: 0, settle: 1, cutK: 0, candK: 0, candOff: 0, night: 0, cardK: 0, smoke: 0, gust: 0 }, wipe = { cream: 1, glaze: 1, sponge: 1, fill: 1 }, lit = [0, 0, 0, 0, 0];
  const now = { cream: tint(CREAM[S.cream]), glaze: glz(GLAZE[S.glaze]), sponge: tint(SPONGE[S.sponge]), fill: glz(FILL[S.fill]) }, was = { ...now };
  let top = 'none', view = null, goal = null, dpr = 1, raf = 0, busy = 0, last = 0, wind = 0, clock = 0; const runs = new Map();
  const wake = (s = .3) => { busy = Math.max(busy, performance.now() + s * 1000); raf ||= requestAnimationFrame(tick); };
  const run = (key, ms, f, wait = 0, end) => { if (still.matches) ms = wait = 1; runs.set(key, { at: performance.now() + wait, ms, f, end }); wake((ms + wait) / 1000 + .1); };
  const go = (key, to, ms, ease = out, wait = 0, end) => { const from = V[key]; run(key, ms, k => { V[key] = lin(from, to, ease(k)); }, wait, end); };
  function tick(t) {
    raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; clock += dt;
    for (const [k, r] of [...runs]) { const p = clamp((t - r.at) / r.ms); if (t >= r.at) r.f(p); if (p >= 1) { if (runs.get(k) === r) runs.delete(k); r.end?.(); } }
    if (goal) { view ??= goal.slice(); const e = still.matches ? 1 : 1 - Math.exp(-dt * 5.5); let far = 0; for (let i = 0; i < 3; i++) { view[i] += (goal[i] - view[i]) * e; far += Math.abs(goal[i] - view[i]) * (i < 2 ? 1 : 400); } if (far > .4) wake(.05); else view = goal.slice(); }
    wind *= Math.exp(-dt * 3); V.gust = lin(V.gust, wind, .2);
    paint(); if (t < busy || runs.size || lit.some(x => x > 0)) raf ||= requestAnimationFrame(tick);
  }
  const pick = { cream: 3, glaze: 4, sponge: 3, fill: 4 };
  function paint(o) {
    const v = o?.view ?? view; if (!v) return; const w = o?.w ?? canvas.width, h = o?.h ?? canvas.height; gl.viewport(0, 0, w, h);
    gl.uniform2f(U('res'), w, h); gl.uniform4f(U('view'), v[0], v[1], v[2], 0); gl.uniform1f(U('t'), clock); gl.uniform1f(U('seed'), Math.floor(clock * 12) * .137);
    const P = { ...V, ...o?.V }, N = { ...now, ...o?.now }; for (const k of Object.keys(V)) gl.uniform1f(U(k), P[k]);
    gl.uniform1f(U('topOn'), (o?.top ?? top) === 'none' ? 0 : 1); if (o?.top) useTop(o.top); else useTop(top);
    for (const k in pick) { gl[`uniform${pick[k]}fv`](U(k + 'A'), o ? N[k] : was[k]); gl[`uniform${pick[k]}fv`](U(k + 'B'), N[k]); }
    gl.uniform4f(U('wipe'), ...['cream', 'glaze', 'sponge', 'fill'].map(k => o ? 1 : wipe[k])); gl.uniform1fv(U('lit'), o ? [0, 0, 0, 0, 0] : lit);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const dye = (k, v, ms) => { was[k] = wipe[k] > .5 ? now[k] : was[k]; now[k] = v; wipe[k] = 0; run('w' + k, ms, p => { wipe[k] = p; }, 0, () => { was[k] = now[k]; }); };
  function drop(k, first) {
    const down = () => { top = k; if (k === 'none') { V.settle = 1; V.fly = 0; return; } V.settle = 0; V.fly = 620; run('fly', 520, p => { V.fly = 620 * (1 - p * p); }, first ? 0 : 40, () => { V.fly = 0; V.settle = 1; on.land?.(); wake(.1); }); };
    if (top === 'none') return down(); V.settle = 0; run('fly', 260, p => { V.fly = 760 * p * p + .6; }, 0, down);
  }
  const api = {
    sync(k) {
      if (k === 'n' || k === 'all') go('size', SIZE[S.n].s, 520, back);
      if (k === 'cream' || k === 'all') dye('cream', tint(CREAM[S.cream]), 900); if (k === 'glaze' || k === 'all') dye('glaze', glz(GLAZE[S.glaze]), 1000);
      if (k === 'sponge' || k === 'all') dye('sponge', tint(SPONGE[S.sponge]), 700); if (k === 'fill' || k === 'all') dye('fill', glz(FILL[S.fill]), 700);
      if ((k === 'top' || k === 'all') && S.top !== top) drop(S.top);
      if (k === 'candles') { if (S.candles) { V.candOff = 420; V.candK = 1; go('candOff', 0, 560, p => out(p)); } else { go('candK', 0, 260); } }
      if (k === 'text') { if (S.text.trim()) write(S.text); go('cardK', S.text.trim() ? 1 : 0, 350); }
    },
    start() { write(' '); V.lift = 760; go('lift', 0, 1100, k => 1 - (1 - k) ** 4, 250); setTimeout(() => drop(S.top, true), still.matches ? 0 : 1250); },
    cut(o) { go('cutK', o ? 1 : 0, o ? 620 : 480, k => k * k * (3 - 2 * k)); },
    light(o) {
      if (o) { V.smoke = 0; runs.delete('smoke'); go('night', 1, 1300, k => k * k * (3 - 2 * k)); lit.forEach((_, i) => run('l' + i, 380, p => { lit[i] = back(p); }, 250 + i * 170)); }
      else { lit.forEach((_, i) => run('l' + i, 150, p => { lit[i] = Math.min(lit[i], 1 - p); }, 180 + i * 90)); wind = 3; V.smoke = .001; run('smoke', 3200, p => { V.smoke = p; }, 200, () => { V.smoke = 0; }); go('night', 0, 1700, k => k * k * (3 - 2 * k), 900); }
    },
    blow(x) { wind = clamp(wind + x, -1.6, 1.6); },
    // f: the free part of the screen in CSS px. focus: what must fit, in photo px
    free(f, focus) { const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); const w = Math.round(r.width * dpr), hh = Math.round(r.height * dpr); if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; } const s = Math.max((focus[2] - focus[0]) / f.w, (focus[3] - focus[1]) / f.h) / dpr, mx = (focus[0] + focus[2]) / 2, my = (focus[1] + focus[3]) / 2; goal = [mx - (f.x + f.w / 2) * dpr * s, my - (f.y + f.h / 2) * dpr * s, s]; if (!view) view = goal.slice(); wake(.2); paint(); },
    at(x, y) { const p = [view[0] + x * dpr * view[2], view[1] + y * dpr * view[2]]; const q = [791 + (p[0] - 791) / V.size, 790 + (p[1] - 790) / V.size]; if (S.text.trim() && p[0] > 995 && p[0] < 1190 && p[1] > 995 && p[1] < 1145) return 'card'; if (S.candles && q[0] > 870 && q[0] < 1060 && q[1] > 60 && q[1] < 360) return 'candles'; if (q[0] < 480 || q[0] > 1106 || q[1] < 170 || q[1] > 850) return ''; return q[1] < 400 ? (q[0] < 850 || q[1] > 300 ? 'top' : '') : 'side'; },
    picture(o, w = 160, h = w) { const keep = [canvas.width, canvas.height], fit = Math.min(1, keep[0] / w, keep[1] / h); w = Math.floor(w * fit); h = Math.floor(h * fit); if (!w || !h) return ''; paint({ ...o, w, h, view: [o.box[0], o.box[1], (o.box[2] - o.box[0]) / w], V: { size: 1, lift: 0, fly: 0, settle: 1, cutK: 0, candK: 0, night: 0, cardK: 0, smoke: 0, ...o.V } }); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(canvas, 0, keep[1] - h, w, h, 0, 0, w, h); return c.toDataURL('image/webp', .86); },
    swatches() {
      const R = {}, put = (k, v, o) => { (R[k] ??= {})[v] = api.picture(o); };
      for (const k in CREAM) put('cream', k, { box: [630, 640, 790, 800], top: 'none', now: { cream: tint(CREAM[k]) } });
      for (const k in GLAZE) put('glaze', k, { box: [560, 420, 720, 580], top: 'none', now: { glaze: glz(GLAZE[k]), cream: [1, 1, 1] } });
      for (const k in SPONGE) put('sponge', k, { box: [860, 655, 1000, 795], top: 'none', V: { cutK: 1 }, now: { sponge: tint(SPONGE[k]), cream: [1, 1, 1] } });
      for (const k in FILL) put('fill', k, { box: [845, 462, 985, 602], top: 'none', V: { cutK: 1 }, now: { fill: glz(FILL[k]), sponge: [1, 1, 1], cream: [1, 1, 1] } });
      for (const k in TOP) put('top', k, { box: k === 'none' ? [600, 270, 850, 520] : [470, 160, 850, 540], top: k, now: { glaze: glz(GLAZE.raspberry) } });
      wake(.1); return R;
    },
    photo() { return api.picture({ box: [370, 60, 1210, 900], top, V: { size: V.size, candK: V.candK, settle: 1 } }, 420); },
    wake, V, view: () => view,
  };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); on.lost?.(); });
  return api;
}
