// "India Se Shuru, India Pe Khatam" — Art Deco reel. Deterministic in t; 1080×1920 design units.
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
import * as B from './engine/bulbs.js';
import { drawFigure, drawDancer } from './chars.js';
import * as P from './props.js';
const { C, TAU, clamp, lerp, seg, ss, eo, eio, back, mix, rgba, hash } = D;
const W = 1080, H = 1920, CX = 540;
const SEC = window.SEC, BT = window.BT, CUES = window.CUES, DUR = window.DUR;
const ORDER = ['hook', 'gol', 'shift', 'door', 'ad', 'japan', 'surat', 'lab', 'verdict', 'ask'];
const ST = ORDER.map((k, i) => i ? SEC[k] : 0);
const cue = i => CUES[i].t0;
const TR = .8;   // door-split transition length

// ---------- characters (chars.js style objects) ----------
const base = { trim: true, cap: false, strap: false, tails: 0, bow: false, mustache: false, sh: 12.5, waist: 6, thigh: 30, shin: 29, uarm: 24.5, farm: 22, neck: 6 };
const RAJA = { ...base, jacket: '#8e1b2e', jacketL: '#d4485c', jacketD: '#35060f', pants: '#efe3c6', pantsL: '#ffffff', pantsD: '#9a8a68', skin: P.SKIN, skinL: P.SKIN_L, skinD: P.SKIN_D, hair: '#0b0807', hairL: '#2c211b', glove: P.SKIN, gloveD: P.SKIN_D, shoe: '#c9a24b', buttons: 'pair', mustache: true, sh: 13.5, waist: 7.2 };
const BOY = { ...base, trim: false, jacket: '#cbbd9f', jacketL: '#f2e8d5', jacketD: '#6e6048', pants: '#5a4630', pantsL: '#8a6e4e', pantsD: '#241a10', skin: '#e2a87e', skinL: '#fbd2ac', skinD: '#9a6244', hair: '#5a3a22', hairL: '#8a6040', glove: '#e2a87e', gloveD: '#9a6244', shoe: '#3a2a1a', strap: true, buttons: 'single', sh: 11, waist: 5.4, thigh: 27, shin: 26, uarm: 21.5, farm: 19.5, neck: 5 };
const BIZ = { ...base, jacket: '#1a1720', jacketL: '#5a5266', jacketD: '#050405', pants: '#15121a', pantsL: '#433a4c', pantsD: '#050405', skin: '#eab88c', skinL: '#ffe0bd', skinD: '#a8684a', hair: '#2a1d14', hairL: '#5a4030', glove: '#f4ecdc', gloveD: '#b09c7c', shoe: '#0c0a08', buttons: 'pair', tails: 1, bow: true, mustache: true, sh: 13, waist: 6.6, thigh: 32, shin: 31, uarm: 26, farm: 23, neck: 6.5, older: true };
const CRAFT = { ...base, trim: false, jacket: '#efe6d2', jacketL: '#ffffff', jacketD: '#a09378', pants: '#2b2233', pantsL: '#6b5880', pantsD: '#0c090f', skin: P.SKIN, skinL: P.SKIN_L, skinD: P.SKIN_D, hair: '#0d0908', hairL: '#4a3528', glove: P.SKIN, gloveD: P.SKIN_D, shoe: '#3a2a1a', buttons: 'single' };
const blink = (t, seed = 0) => { const ph = ((t + hash(seed) * 3.1) % 3.4 + 3.4) % 3.4; return ph < .14 ? 1 - Math.abs(ph - .07) / .07 : 0; };
const breathe = (t, seed = 0) => 1 + .006 * Math.sin(t * 2.3 + seed);
const lp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const head = (fig, x, y, s) => [x, y - 64 * s];   // approximate crown of a chars.js head (front view)

// ---------- ground ----------
function ground(g, t, o = {}) {
  const { cy = 900, tint = null, wedges = .07 } = o;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#120e0a'); gr.addColorStop(.55, tint || '#0a0807'); gr.addColorStop(1, '#050403');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  D.sunburst(g, CX, cy, { rays: 44, r1: 2000, mode: 'wedges', colorA: `rgba(201,162,75,${wedges})`, rot: t * .012 });
  D.glow(g, CX, cy, 900, '#ffcf7a', .07);
  // frame rules (decorative, may sit outside the safe frame)
  D.gline(g, [[34, 250], [34, 1670]], { w: 1.2, alpha: .45 }); D.gline(g, [[W - 34, 250], [W - 34, 1670]], { w: 1.2, alpha: .45 });
  D.vignette(g, W, H, .62);
}
function head1(g, text, t, t0, t1, o = {}) {      // headline title bar at y 400
  const p = seg(t, t0, t0 + 1.1), out = seg(t, t1 - .45, t1);
  if (p <= 0 || out >= 1) return;
  T.titleBar(g, text, CX, o.y ?? 410, { p, out, size: o.size ?? 54, sub: o.sub || null, wings: false, track: 5 });
}

// =============== 1. HOOK ===============
function hook(g, t) {
  ground(g, t, { cy: 880 });
  const fold = seg(t, 2.75, 3.6), dz = seg(t, 3.0, 4.3);
  const arch = D.archFrame(g, CX, 1330, 900, 990, { rings: 3, gap: 16, part: ss(seg(t, 0, 1.6)), burst: true, glow: .4, sheen: lerp(-.2, 1.2, seg(t, .6, 2.4)) });
  // three windows: proposal box, mehendi hand with ring, joined hands
  const WX = [290, 540, 790], wt = [.5, 1.2, 1.9];
  if (fold < 1) WX.forEach((x, i) => {
    const on = ss(seg(t, wt[i], wt[i] + .5)), sx = 1 - eio(fold);
    if (sx <= .01) return;
    g.save(); g.translate(x, 0); g.scale(sx, 1); g.translate(-x, 0);
    const win = D.stepArchPts(x, 1150, 210, 400, { steps: 2 });
    g.save(); g.fillStyle = '#060504'; g.fill(D.toPath(win, true)); g.clip(D.toPath(win, true));
    D.glow(g, x, 980, 240, '#ffcf7a', .5 * on);
    D.sunburst(g, x, 1150, { rays: 18, r1: 420, a0: Math.PI, a1: TAU, mode: 'lines', w: 1.2, alpha: .4 * on });
    if (i === 0) P.ringBox(g, x, 1020, .95, ss(seg(t, wt[0] + .3, wt[0] + 1.2)), { glow: on });
    if (i === 1) P.hand(g, x, 1190, 1.5, Math.sin(t * 1.4) * .04, { mehendi: on, ringOn: on, cuff: C.burg });
    if (i === 2) { P.hand(g, x - 42, 1150, 1.4, .55 + Math.sin(t * 1.2) * .03, { mehendi: on, cuff: C.burg, curl: .3 }); P.hand(g, x + 42, 1150, 1.4, -.55, { skin: '#d9a079', ringOn: on, cuff: '#1a1720', curl: .3 }); }
    g.restore();
    D.gline(g, win, { w: 2.4, part: ss(seg(t, .2 + i * .2, 1.4 + i * .2)), glow: .3 * on });
    g.restore();
  });
  // the one diamond
  const toIndia = seg(t, 8.25, 9.2);
  const dx = CX, dy = lerp(880, 720, eio(toIndia)), dr = lerp(230, 150, eio(toIndia)) * back(dz);
  if (dz > 0) P.diamond(g, dx, dy, dr, { glow: 1.1, rays: ss(dz), spin: t * .12, sparkle: .7 + .3 * Math.sin(t * 3) });
  head1(g, 'WHY A DIAMOND?', t, 2.9, ST[1]);
  // gold line down to India, then the loop back home
  if (t > 8.2) {
    const iy = 1185, ik = 9.5, Pm = P.india(g, CX, iy, ik, { part: ss(seg(t, 8.9, 10.2)), fill: seg(t, 9.6, 10.4), glow: .5 });
    const home = Pm([78, 21]);
    const drop = [[dx, dy + dr * .95], home];
    D.gline(g, D.polyPart(drop, ss(seg(t, 8.3, 9.1))), { w: 3, glow: .8 });
    const loop = []; for (let i = 0; i <= 80; i++) { const a = Math.PI / 2 - i / 80 * TAU; loop.push([CX + Math.cos(a) * 330, 860 + Math.sin(a) * 340]); }
    const lp_ = seg(t, 10.4, 12.3);
    if (lp_ > 0) {
      D.gline(g, D.polyPart(loop, ss(lp_)), { w: 2.6, glow: .6, double: 6 });
      const tip = D.polyPart(loop, ss(lp_)).at(-1); D.sparkle(g, tip[0], tip[1], 30, { alpha: 1 - seg(lp_, .95, 1) });
    }
  }
}

// =============== 2. GOLCONDA ===============
function gol(g, t) {
  const t0 = ST[1]; ground(g, t, { cy: 920, tint: '#07100c' });
  const k1 = BT.kohinoor, away = seg(t, k1 - .4, k1 + .5);
  if (away < 1) {
    g.save(); g.globalAlpha = 1 - away; g.translate(0, away * 180);
    const zoom = 1 + .05 * seg(t, t0, k1);
    g.translate(560, 930); g.scale(zoom, zoom); g.translate(-560, -930);
    const Pm = P.india(g, 560, 930, 21, { part: ss(seg(t, t0, t0 + 1.6)), fill: ss(seg(t, t0 + .8, t0 + 2)), glow: .4 });
    const [gx, gy] = Pm(P.PLACES.golconda);
    const pp = seg(t, cue(6) - .1, cue(6) + .8);
    P.pin(g, gx, gy, 'GOLCONDA', pp, { side: 1, size: 40 });
    for (let i = 0; i < 6; i++) { const a = i * 1.7 + t * .4, rr = 40 + 30 * hash(i); D.sparkle(g, gx + Math.cos(a) * rr, gy + Math.sin(a) * rr, 16 * pp * (.5 + .5 * Math.sin(t * 4 + i)), { alpha: pp }); }
    g.restore();
    head1(g, 'INDIA', t, t0 + .2, k1, { sub: 'THE ONLY SOURCE' });
  }
  if (t > k1 - .3) {
    const on = seg(t, k1 - .3, k1 + .6);
    g.save(); g.globalAlpha = on;
    D.archFrame(g, CX, 1335, 780, 900, { rings: 3, gap: 16, part: ss(seg(t, k1, k1 + 1.2)), burst: true, glow: .3 });
    D.beam(g, CX, 300, Math.PI / 2, 520, 360, .16 * seg(t, k1 + .4, k1 + 1.2), '#f6ecd0');
    // plinth
    for (let i = 0; i < 3; i++) { const w = 420 - i * 90, y = 1335 - i * 22; const p = [[CX - w / 2, y], [CX + w / 2, y], [CX + w / 2, y - 22], [CX - w / 2, y - 22]]; D.airbrush(g, p, { base: '#2b2130', rim: 1 }); D.gline(g, [...p, p[0]], { w: 1.6 }); }
    const s = 4.05 * breathe(t, 1), x = CX, y = 1001;
    const raise = back(seg(t, k1 + .3, k1 + 1.2), 1.2);
    const armN = lp([.12, .12], [2.85, .1], raise), armF = [.32, .45];
    const item = (g2, hx, hy) => { P.diamond(g2, hx + 1, hy - 9, 8.5 * (.6 + .4 * raise), { glow: 1.3, rays: raise * .6, spin: t * .2 }); };
    drawFigure(g, { x, y, s, view: 'front', style: RAJA, face: raise > .5 ? 'calm' : 'neutral', blink: blink(t, 2), armsOver: true, armN, armF, item, headTilt: -.05 * raise });
    const [hx, hy] = head(RAJA, x, y, s); P.turban(g, hx, hy - 6.5 * s, s * 1.05);
    g.restore();
    head1(g, 'KOH-I-NOOR', t, k1 + .1, cue(8) - .1);
    head1(g, 'FOR KINGS ONLY', t, cue(8), ST[2] + .2, { sub: 'TRULY RARE' });
  }
}

// =============== 3. SHIFT ===============
const toRad = d => d * Math.PI / 180;
function globePt(cx, cy, r, lon0, [lon, lat]) {
  const l = toRad(lon - lon0), p = toRad(lat), tilt = toRad(-12);
  let x = Math.cos(p) * Math.sin(l), y = Math.sin(p), z = Math.cos(p) * Math.cos(l);
  const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
  return [cx + x * r, cy - y2 * r, z2];
}
function globe(g, cx, cy, r, lon0, t) {
  const gr = g.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r); gr.addColorStop(0, '#1d3a33'); gr.addColorStop(.7, '#0b1a17'); gr.addColorStop(1, '#040807');
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = gr; g.fill();
  const line = pts => { let seg_ = []; for (const p of pts) { if (p[2] > 0) seg_.push(p); else { if (seg_.length > 1) D.gline(g, seg_, { w: 1.1, alpha: .55 }); seg_ = []; } } if (seg_.length > 1) D.gline(g, seg_, { w: 1.1, alpha: .55 }); };
  for (let lo = -180; lo < 180; lo += 30) { const pts = []; for (let la = -90; la <= 90; la += 6) pts.push(globePt(cx, cy, r, lon0, [lo, la])); line(pts); }
  for (let la = -60; la <= 60; la += 30) { const pts = []; for (let lo = -180; lo <= 180; lo += 6) pts.push(globePt(cx, cy, r, lon0, [lo, la])); line(pts); }
  D.gline(g, D.arcPts(cx, cy, r, 0, TAU, 90), { w: 3, glow: .4 }); D.gline(g, D.arcPts(cx, cy, r * 1.04, 0, TAU, 90), { w: 1.2 });
}
function arcRoute(a, b, n = 40) { const o = []; for (let i = 0; i <= n; i++) { const k = i / n; o.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * 18]); } return o; }
function pit(g, cx, top, w, depth, steps = 4) {
  const pts = []; const sw = w / 2 / (steps + 1), sh = depth / steps;
  pts.push([cx - w / 2, top]);
  for (let i = 0; i < steps; i++) { pts.push([cx - w / 2 + sw * (i + 1), top + sh * i]); pts.push([cx - w / 2 + sw * (i + 1), top + sh * (i + 1)]); }
  const R = pts.slice().reverse().map(([x, y]) => [2 * cx - x, y]);
  const all = [...pts, ...R];
  D.airbrush(g, all, { base: '#2a2016', light: '#6a5030', dark: '#0c0905', dir: -1.2 });
  D.gline(g, all, { w: 2 });
}
function shift(g, t) {
  const t0 = ST[2]; ground(g, t, { cy: 880 });
  const riv = cue(12), mines = cue(13);
  // globe
  const gOut = seg(t, riv - .4, riv + .4);
  if (gOut < 1) {
    g.save(); g.globalAlpha = 1 - gOut; const sc = 1 - .4 * eio(gOut); g.translate(CX, 860); g.scale(sc, sc); g.translate(-CX, -860);
    const lon0 = lerp(lerp(78, -44, eio(seg(t, t0, t0 + 2.2))), 22, eio(seg(t, BT.y1867 - .3, BT.y1867 + 1.4)));
    globe(g, CX, 860, 330, lon0, t);
    const IN = [78, 21], BR = [-44, -18], SA = [24.8, -28.7];
    const drawRoute = (a, b, p) => { if (p <= 0) return; const pts = []; for (let i = 0; i <= 60; i++) { const k = i / 60 * p; const lo = lerp(a[0], b[0], k), la = lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * 25; pts.push(globePt(CX, 860, 330, lon0, [lo, la])); } let s_ = []; for (const q of pts) { if (q[2] > 0) s_.push(q); else { if (s_.length > 1) D.gline(g, s_, { w: 3.4, glow: .8 }); s_ = []; } } if (s_.length > 1) D.gline(g, s_, { w: 3.4, glow: .8 }); };
    drawRoute(IN, BR, ss(seg(t, t0, t0 + 2.2)));
    drawRoute(BR, SA, ss(seg(t, BT.y1867 - .2, BT.y1867 + 1.4)));
    const mark = (ll, label, p, side) => { const [x, y, z] = globePt(CX, 860, 330, lon0, ll); if (z > .05) P.pin(g, x, y, label, p * clamp(z * 3), { side, size: 34 }); };
    mark(IN, 'INDIA', 1 - seg(t, t0 + 1.2, t0 + 1.8), 1);
    mark(BR, 'BRAZIL', seg(t, t0 + 1.8, t0 + 2.6), 1);
    mark(SA, 'S. AFRICA', seg(t, BT.y1867 + 1.2, BT.y1867 + 2), -1);
    g.restore();
    head1(g, 'BRAZIL', t, t0 + .1, BT.y1867 - .1, { sub: '1720s' });
  }
  head1(g, 'SOUTH AFRICA', t, BT.y1867, mines + .2, { sub: '1867' });
  // river + boy
  if (t > riv - .4 && t < mines + .6) {
    const on = seg(t, riv - .4, riv + .3), off = seg(t, mines - .1, mines + .6);
    g.save(); g.globalAlpha = on * (1 - off);
    D.sunburst(g, CX, 1120, { rays: 30, r0: 60, r1: 620, a0: Math.PI, a1: TAU, mode: 'lines', w: 1.6, alpha: .55 });
    D.glow(g, CX, 1120, 300, '#ffcf7a', .35);
    for (let r = 0; r < 5; r++) { const y = 1190 + r * 24, sh = (t * 40 + r * 37) % 80; D.chevrons(g, 40 - sh, 1120 - sh, y, { n: 14, h: 12, rows: 1, w: 1.6 - r * .2 }); }
    g.fillStyle = 'rgba(12,30,34,.55)'; g.fillRect(0, 1180, W, 140);
    const bend = ss(seg(t, riv + .2, riv + 1.0)) * (1 - ss(seg(t, BT.stone - .9, BT.stone - .2)));
    const up = back(seg(t, BT.stone - .6, BT.stone + .2), 1.4);
    const s = 3.3 * breathe(t, 4), x = 470, y = 1020;
    const armN = lp(lp([.1, .15], [1.15, .25], bend), [2.55, .15], up);
    const item = (g2, hx, hy) => { if (bend > .4 || up > 0) P.diamond(g2, hx + 2, hy - 4, 4.2 + up * 2.2, { glow: .6 + up, rays: up * .8, color: P.ICE, spin: t * .3 }); };
    drawFigure(g, { x, y, s, view: 'side', dir: 1, style: BOY, lean: .5 * bend - .08 * up, headTilt: -.3 * up + .25 * bend, face: up > .3 ? 'awe' : 'neutral', blink: blink(t, 5), armN, armF: [-.15 - .2 * bend, .2], legN: [.15 * bend, -.2 * bend], legF: [-.1, 0], item });
    g.restore();
  }
  // mines pour out stones
  if (t > mines - .3) {
    const on = seg(t, mines - .3, mines + .5);
    g.save(); g.globalAlpha = on;
    pit(g, 250, 1080, 300, 150); pit(g, 830, 1080, 300, 150); pit(g, CX, 640, 340, 130, 3);
    const pile = seg(t, mines + .3, ST[3]);
    const N = Math.floor(pile * 46);
    let left = N;
    for (let r = 0; r < 9 && left > 0; r++) {          // pile grows from the bottom row up
      const n = Math.min(9 - r, left); left -= n;
      for (let c = 0; c < n; c++) P.diamond(g, CX + (c - (9 - r - 1) / 2) * 34, 1290 - r * 24, 14, { glow: 0, sparkle: 0, spin: hash(r * 9 + c) });
    }
    for (let i = 0; i < 26; i++) {
      const st = mines + .2 + i * .19, k = seg(t, st, st + .7);
      if (k <= 0 || k >= 1) continue;
      const sx = [250, 830, CX][i % 3], sy = [1100, 1100, 700][i % 3];
      P.diamond(g, lerp(sx, CX + (hash(i) - .5) * 160, k), lerp(sy, 1250, ei(k)), 12, { glow: .4, sparkle: 0, spin: k });
    }
    P.plaque(g, 'NOT RARE', CX, 880, seg(t, cue(14) + .3, cue(14) + .8), { size: 62, glow: 1, color: '#f3d98b' });
    g.restore();
    head1(g, 'THE RUSH', t, mines + .3, ST[3] + .2);
  }
}
const ei = D.ei;

// =============== 4. ONE DOOR ===============
function tower(g, cx, base, h, p, t) {
  const w = 300, rise = eo(p), top = base - h * rise;
  const pts = [[cx - w / 2, base], [cx - w / 2, top + h * .35 * rise], [cx - w * .36, top + h * .35 * rise], [cx - w * .36, top + h * .18 * rise], [cx - w * .22, top + h * .18 * rise], [cx - w * .22, top], [cx + w * .22, top], [cx + w * .22, top + h * .18 * rise], [cx + w * .36, top + h * .18 * rise], [cx + w * .36, top + h * .35 * rise], [cx + w / 2, top + h * .35 * rise], [cx + w / 2, base]];
  D.airbrush(g, pts, { base: '#2b2130', light: '#6b5a78', dark: '#0a070c', rim: 1.6 });
  g.save(); g.clip(D.toPath(pts, true));
  for (let i = 1; i < 9; i++) D.gline(g, [[cx - w / 2 + i * w / 9, top], [cx - w / 2 + i * w / 9, base]], { w: 1, alpha: .45 });
  g.restore();
  D.gline(g, [...pts, pts[0]], { w: 2.6, glow: .3 });
  D.sunburst(g, cx, top, { rays: 14, r0: 10, r1: 90 * rise, a0: Math.PI, a1: TAU, mode: 'lines', w: 1.6 });
}
function vault(g, cx, cy, r, spin, glowK) {
  D.glow(g, cx, cy, r * 1.6, P.ICE, .2 * glowK);
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); const gr = g.createRadialGradient(cx - r * .3, cy - r * .3, 0, cx, cy, r); gr.addColorStop(0, '#5a4a2c'); gr.addColorStop(1, '#14100a'); g.fillStyle = gr; g.fill();
  for (const k of [1, .92, .55]) D.gline(g, D.arcPts(cx, cy, r * k, 0, TAU, 80), { w: k === 1 ? 3 : 1.4 });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.beginPath(); g.arc(cx + Math.cos(a) * r * .96, cy + Math.sin(a) * r * .96, 6, 0, TAU); g.fillStyle = C.gold1; g.fill(); }
  for (let i = 0; i < 6; i++) { const a = spin + i * TAU / 6; D.gline(g, [[cx, cy], [cx + Math.cos(a) * r * .5, cy + Math.sin(a) * r * .5]], { w: 7 }); g.beginPath(); g.arc(cx + Math.cos(a) * r * .5, cy + Math.sin(a) * r * .5, 11, 0, TAU); g.fillStyle = D.goldGrad(g, cx - r, cy - r, cx + r, cy + r, { sheen: .5 }); g.fill(); }
  g.beginPath(); g.arc(cx, cy, r * .12, 0, TAU); g.fillStyle = C.gold2; g.fill();
}
function door(g, t) {
  const t0 = ST[3]; ground(g, t, { cy: 900 });
  const comp = cue(16), dr = cue(17), tij = cue(18);
  // businessman on the left, all through
  const s = 3.4 * breathe(t, 7), bx = 235, by = 1080;
  const point = ss(seg(t, comp + .2, comp + .9)) * (1 - ss(seg(t, dr + 2, dr + 2.6)));
  const turn = seg(t, BT.tijori - .3, BT.tijori + 1.4);
  const armN = turn > 0 ? [1.3 + .35 * Math.sin(turn * 9), .6] : lp([.08, .15], [1.6, .1], point);
  const face = t < comp ? 'worry' : turn > 0 ? 'determined' : 'neutral';
  // dial (price falling)
  const dOff = seg(t, comp - .2, comp + .5);
  if (dOff < 1) {
    g.save(); g.globalAlpha = 1 - dOff;
    const v = lerp(.85, .22, eio(seg(t, t0 + .4, t0 + 2.2))) + .03 * Math.sin(t * 9) * seg(t, t0 + .4, t0 + 2.2);
    T.dial(g, 700, 900, 220, v, { labels: ['LOW', '', '', '', 'HIGH'] });
    P.plaque(g, 'PRICE', 700, 1010, seg(t, t0 + .2, t0 + .9), { size: 40 });
    g.restore();
    head1(g, 'PRICES FALL?', t, t0 + .1, comp);
  }
  // mines merge into one company tower
  const merge = seg(t, comp + .2, BT.company), towerP = seg(t, BT.company - .4, BT.company + .8);
  const vOn = seg(t, tij - .3, tij + .5);
  if (t > comp - .2) {
    g.save(); g.translate(0, -120 * eio(vOn)); g.globalAlpha = 1 - vOn;
    if (merge < 1) for (let i = 0; i < 5; i++) {
      const sx = 420 + i * 140 - 280 + 240, x = lerp(sx + (i - 2) * 40, 700, eio(merge)), y = lerp(560 + (i % 2) * 70, 900, eio(merge));
      g.save(); g.globalAlpha *= (1 - seg(merge, .8, 1)) * seg(t, comp - .2, comp + .3); pit(g, x, y, 120, 60, 3); g.restore();
    }
    tower(g, 700, 1250, 640, towerP, t);
    // the great door at the foot of the tower
    if (t > dr - .2) {
      const dOn = seg(t, dr - .2, dr + .5), open = seg(t, BT.door - .3, BT.door + .5) * (1 - seg(t, tij - .1, tij + .5));
      const arch = D.stepArchPts(700, 1250, 190, 270, { steps: 2 });
      g.save(); g.globalAlpha *= dOn; g.fillStyle = '#ffe9b8'; g.globalAlpha *= .2 + .8 * open; g.fill(D.toPath(arch, true)); g.restore();
      g.save(); g.globalAlpha *= dOn; g.clip(D.toPath(arch, true));
      for (const sd of [-1, 1]) { const w = 95 * (1 - .75 * open), x0 = sd < 0 ? 605 : 795 - w; const leaf = [[x0, 970], [x0 + w, 970], [x0 + w, 1250], [x0, 1250]]; D.airbrush(g, leaf, { base: '#5a3f1c', light: '#b08a4a', dark: '#1a1006', dir: sd < 0 ? 0 : Math.PI }); for (let j = 1; j < 5; j++) D.gline(g, [[x0 + 8, 970 + j * 56], [x0 + w - 8, 970 + j * 56]], { w: 1 }); }
      g.restore();
      D.gline(g, arch, { w: 2.6, alpha: dOn, glow: .5 * open });
      // the stream of stones through the one door
      for (let i = 0; i < 18; i++) { const k = ((t - BT.door) * .9 + i / 18) % 1; if (open < .3 || t < BT.door) continue; const x = lerp(700, 1080, k), y = 1225 + Math.sin(k * 9 + i) * 8; P.diamond(g, x, y, 10, { glow: 0, sparkle: 0, alpha: open * (1 - k * .3) }); }
      head1(g, 'ONE DOOR', t, dr, tij - .1, { sub: 'ALL THE WORLD\'S STONES' });
    } else head1(g, 'ONE COMPANY', t, comp + .2, dr - .1);
    g.restore();
  }
  // the vault
  if (vOn > 0) {
    g.save(); g.globalAlpha = vOn;
    const spin = -eio(turn) * 2.2;
    vault(g, 690, 1040 + (1 - eo(vOn)) * 300, 230, spin, turn);
    P.plaque(g, 'VAULT', 690, 1320, seg(t, BT.tijori, BT.tijori + .6), { size: 40 });
    g.restore();
    head1(g, 'DEMAND LOW?', t, tij + .1, ST[4] + .2, { sub: 'LOCK THEM AWAY' });
  }
  drawFigure(g, { x: bx, y: by, s, view: 'q', dir: 1, style: BIZ, face, blink: blink(t, 8), armN, armF: [-.1, .25], headTilt: t < comp ? -.12 : 0 });
  P.topHat(g, bx + 3 * s, by - 61.5 * s, s * 1.05, { tilt: .05 });
}

// =============== 5. FOREVER ===============
let SIGN_D = null, SIGN_F = null, SIGN_S = null;
function profileHead(g, x, y, s, t, fill) {
  const pts = [[-60, 120], [-62, 40], [-74, -20], [-60, -90], [-10, -130], [50, -112], [86, -60], [92, -20], [108, 10], [92, 20], [98, 40], [88, 52], [92, 66], [80, 78], [70, 110], [30, 118], [24, 160], [-40, 160]];
  const Q = pts.map(([a, b]) => [x + a * s, y + b * s]);
  D.airbrush(g, Q, { base: '#2b2130', light: '#6b5a78', dark: '#0a070c', rim: 2, dir: -.5 });
  D.gline(g, Q, { w: 2.8, closed: true, glow: .3 });
  g.save(); g.clip(D.toPath(Q, true));
  D.sunburst(g, x - 5 * s, y - 40 * s, { rays: 30, r1: 200 * s * fill, mode: 'lines', w: 1.4, alpha: .8 });
  g.restore();
  return [x - 5 * s, y - 40 * s];
}
function ad(g, t) {
  const t0 = ST[4]; ground(g, t, { cy: 900, tint: '#100909' });
  const mind = cue(20), y47 = BT.y1947, stars = BT.stars, sab = cue(24);
  // 1930s: the shop sign goes dark letter by letter
  if (t < mind + .4) {
    const off = seg(t, mind - .2, mind + .4); g.save(); g.globalAlpha = 1 - off;
    SIGN_D ||= B.buildSign('DIAMONDS', { size: 200, spacing: 15 });
    const sc = 860 / SIGN_D.w, sx = CX - SIGN_D.w * sc / 2;
    const T8 = [...Array(8)].map((_, i) => t0 + .7 + (7 - i) * .3);
    B.drawSign(g, SIGN_D, sx, 640, sc, { lit: (li, bi, gi) => t < T8[li] ? (((gi - t * 14) % 5 + 5) % 5 < 1.5 ? 1.2 : .8) : Math.max(0, .3 - (t - T8[li]) * 3) });
    const arch = D.stepArchPts(CX, 1330, 520, 380, { steps: 2 });
    g.fillStyle = '#060504'; g.fill(D.toPath(arch, true)); D.gline(g, arch, { w: 2.4 });
    for (const y of [1200, 1270]) D.gline(g, [[CX - 240, y], [CX + 240, y]], { w: 1.4, alpha: .6 });
    P.plaque(g, 'CLOSED', CX, 1130, seg(t, t0 + 3.2, t0 + 3.8), { size: 52 });
    g.restore();
    head1(g, 'NO BUYERS', t, t0 + .1, mind, { sub: '1930s' });
  }
  // the mind
  if (t > mind - .3 && t < y47 + .4) {
    const on = seg(t, mind - .3, mind + .4) * (1 - seg(t, y47 - .2, y47 + .4));
    g.save(); g.globalAlpha = on;
    const [cx, cy] = profileHead(g, 500, 900, 2.4, t, ss(seg(t, mind, mind + 1.6)));
    P.diamond(g, cx, cy, 70 * back(seg(t, mind + .9, mind + 1.6)), { glow: 1.2, rays: .8, spin: t * .2 });
    g.restore();
    head1(g, 'CHANGE THE MIND', t, mind, y47 - .1);
  }
  // 1947 + FOREVER sign
  if (t > y47 - .3 && t < stars + .5) {
    const on = seg(t, y47 - .3, y47 + .3) * (1 - seg(t, stars - .1, stars + .5));
    g.save(); g.globalAlpha = on;
    T.yearBadge(g, '1947', CX, 590, 150, { p: seg(t, y47, y47 + 1) });
    // a poster couple under a sunburst
    const pp = seg(t, y47 + .6, y47 + 1.6);
    D.sunburst(g, CX, 1220, { rays: 30, r0: 110, r1: 110 + 200 * ss(pp), a0: Math.PI, a1: TAU, mode: 'lines', w: 1.6, alpha: .7 });
    SIGN_F ||= B.buildSign('FOREVER', { size: 200, spacing: 15 });
    const sc = 820 / SIGN_F.w;
    B.drawSign(g, SIGN_F, CX - SIGN_F.w * sc / 2, 930, sc, { lit: B.litSequence(t, [...Array(7)].map((_, i) => BT.forever + .05 + i * .26), { chaseFrom: BT.forever + 2.1 }) });
    P.ring(g, CX, 1220, 80 * ss(pp), { glow: 1, spin: t * .1 });
    g.restore();
  }
  // the playbook: film star, magazine bride, salary rule
  if (t > stars - .2 && t < sab + .5) {
    const off = seg(t, sab - .2, sab + .5);
    g.save(); g.globalAlpha = seg(t, stars - .2, stars + .3) * (1 - off);
    const PX = [205, CX, 875], ts = [BT.stars, BT.mags, BT.salary];
    PX.forEach((x, i) => {
      const p = seg(t, ts[i] - .1, ts[i] + .6); if (p <= 0) return;
      const fr = [[x - 140, 1220], [x - 140, 700], [x + 140, 700], [x + 140, 1220]];
      g.save(); g.fillStyle = '#0a0807'; g.globalAlpha *= p; g.fill(D.toPath(fr, true)); g.clip(D.toPath(fr, true));
      D.glow(g, x, 900, 260, '#ffcf7a', .35 * p);
      if (i === 0) { D.beam(g, x, 690, Math.PI / 2, 520, 300, .22, '#fff4d2'); drawDancer(g, x, 1030, 2.55, { dir: 1, fan: ss(p), raise: .55 + .1 * Math.sin(t * 2), sway: Math.sin(t * 1.6) }); P.diamond(g, x + 6, 924, 9, { glow: 1, sparkle: 1 }); }
      if (i === 1) { T.goldText(g, 'BRIDE', x, 780, { size: 54, font: T.FONTS.title, track: 4 }); D.gline(g, [[x - 110, 800], [x + 110, 800]], { w: 1.4 }); P.bride(g, x, 1010, 2.6, 1, t); T.goldText(g, 'SPECIAL ISSUE', x, 1180, { size: 22, font: T.FONTS.sans, weight: 600, track: 5, shadow: false }); }
      if (i === 2) {
        T.goldText(g, 'SALARY', x, 770, { size: 34, font: T.FONTS.deco, track: 6, sy: 1.2 });
        const cut = seg(t, BT.salary + .6, BT.salary + 1.6);
        for (let m = 0; m < 12; m++) { const col = m % 3, row = Math.floor(m / 3); let bx = x - 90 + col * 60, by = 820 + row * 60; let a = 1; if (m < 2) { by += eio(cut) * (300 - row * 60); bx = lerp(bx, x - 15 + m * 30, eio(cut)); } const bar = [[bx, by], [bx + 40, by], [bx + 40, by + 40], [bx, by + 40]]; g.save(); g.globalAlpha *= a; D.airbrush(g, bar, { base: m < 2 ? C.burg : '#3a3020', rim: 1 }); D.gline(g, [...bar, bar[0]], { w: 1.2 }); g.restore(); }
        P.ringBox(g, x, 1150, .6, cut, { glow: cut });
      }
      g.restore();
      D.gline(g, [...fr, fr[0]], { w: 2.4, part: ss(p), glow: .4 });
    });
    P.plaque(g, '2 MONTHS', 875, 1265, seg(t, BT.salary + .9, BT.salary + 1.5), { size: 34 });
    g.restore();
    head1(g, 'THE PLAYBOOK', t, stars, sab);
  }
  // proof of love
  if (t > sab - .3) {
    const on = seg(t, sab - .3, sab + .3);
    g.save(); g.globalAlpha = on;
    const hp = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, x = 16 * Math.pow(Math.sin(a), 3), y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); hp.push([CX + x * 19, 900 + y * 19]); }
    D.sunburst(g, CX, 880, { rays: 36, r0: 330, r1: 520 * ss(on), mode: 'lines', w: 1.6, alpha: .8 });
    D.airbrush(g, hp, { base: C.burg, rim: 2 }); D.gline(g, hp, { w: 3.4, part: ss(seg(t, sab - .3, sab + .8)), glow: .6, double: 8 });
    P.diamond(g, CX, 880, 110 * back(seg(t, BT.saboot - .3, BT.saboot + .4)), { glow: 1.3, rays: .7, spin: t * .15 });
    g.restore();
    head1(g, 'PROOF OF LOVE', t, sab, ST[5] + .2);
  }
}

// =============== 6. JAPAN ===============
function japan(g, t) {
  const t0 = ST[5]; ground(g, t, { cy: 700, tint: '#120808' });
  const sun = seg(t, t0, t0 + 1.4);
  D.sunburst(g, CX, 700, { rays: 36, r0: 180, r1: 180 + 520 * ss(sun), mode: 'lines', w: 2, alpha: .7 });
  const sp = [];
  g.beginPath(); g.arc(CX, 700, 170 * eo(sun), 0, TAU); const gr = g.createRadialGradient(CX - 50, 650, 10, CX, 700, 170); gr.addColorStop(0, '#e0505f'); gr.addColorStop(1, '#7a1424'); g.fillStyle = gr; g.fill();
  D.gline(g, D.arcPts(CX, 700, 172 * eo(sun), 0, TAU, 80), { w: 2.6, glow: .4 });
  // percent
  const climb = seg(t, BT.y15, BT.ring);
  const pct = t < cue(27) ? 0 : Math.round(lerp(5, 60, eio(climb)));
  if (pct > 0) { T.decoDigits(g, pct + '%', CX, 760, 150, { rules: true, sy: 1.25 }); }
  // brides
  const nLit = t < cue(27) + .3 ? 0 : Math.max(1, Math.round(lerp(1, 12, eio(climb))));
  for (let i = 0; i < 20; i++) {
    const col = i % 5, row = Math.floor(i / 5), x = 200 + col * 170, y = 990 + row * 112;
    const p = seg(t, cue(26) + i * .05, cue(26) + .4 + i * .05); if (p <= 0) continue;
    g.save(); g.globalAlpha = p; P.bride(g, x, y, 1.2, i < nLit ? 1 : 0, t); g.restore();
  }
  head1(g, 'JAPAN', t, t0 + .2, ST[6] + .2, { sub: t < cue(27) ? '1960s' : '1967 TO 1981' });
}

// =============== 7. SURAT ===============
function surat(g, t) {
  const t0 = ST[6]; ground(g, t, { cy: 760, tint: '#07100c' });
  const Pm = P.india(g, CX, 760, 13, { part: ss(seg(t, t0, t0 + 1.2)), fill: seg(t, t0 + .5, t0 + 1.4), glow: .3 });
  const [sx, sy] = Pm(P.PLACES.surat);
  const route = []; for (let i = 0; i <= 50; i++) { const k = i / 50; route.push([lerp(1110, sx, k), lerp(520, sy, k) - Math.sin(k * Math.PI) * 120]); }
  const rp = ss(seg(t, t0 + .3, t0 + 2.2));
  D.gline(g, D.polyPart(route, rp), { w: 3, glow: .8, double: 5 });
  if (rp < 1) { const tip = D.polyPart(route, rp).at(-1); D.sparkle(g, tip[0], tip[1], 30); }
  P.pin(g, sx, sy, 'SURAT', seg(t, t0 + 2, t0 + 2.8), { side: -1, size: 40 });
  // ten diamonds, nine lit
  const row = seg(t, cue(30), cue(30) + .8);
  for (let i = 0; i < 10; i++) {
    const x = 150 + i * 86.7, p = seg(t, cue(30) + i * .06, cue(30) + .3 + i * .06); if (p <= 0) continue;
    const lit = i < 9 ? seg(t, BT.nine + i * .08, BT.nine + .2 + i * .08) : 0;
    P.diamond(g, x, 1020, 26 * back(p), { glow: .9 * lit, sparkle: lit, color: lit > 0 ? P.ICE : '#4a5a60', alpha: .45 + .55 * Math.max(lit, i === 9 ? .2 : 0) });
  }
  // craftsmen at the polishing wheels
  for (const sd of [-1, 1]) {
    const x = CX + sd * 300, wx = CX + sd * 150, y = 1185, s = 2.35 * breathe(t, sd);
    P.wheel(g, wx, 1200, 74, t * (sd < 0 ? 1 : -1), { spark: .6 + .4 * Math.sin(t * 7 + sd) });
    drawFigure(g, { x, y, s, view: 'side', dir: -sd, style: CRAFT, lean: .22, face: 'determined', blink: blink(t, 10 + sd), headTilt: .15, armN: [1.2 + .12 * Math.sin(t * 6 + sd), .5], armF: [1.0, .6], legN: [.2, -.1], legF: [-.1, 0] });
  }
  head1(g, 'BACK TO INDIA', t, t0 + .1, BT.nine - .3);
  head1(g, 'SURAT', t, BT.nine - .2, ST[7] + .2, { sub: '9 IN 10 CUT HERE' });
}

// =============== 8. LAB ===============
function lab(g, t) {
  const t0 = ST[7]; ground(g, t, { cy: 880, tint: '#081013' });
  const same = cue(33), fall = cue(34);
  const mOff = seg(t, same - .3, same + .4);
  if (mOff < 1) {
    g.save(); g.globalAlpha = 1 - mOff; g.translate(0, 120 * mOff);
    const open = seg(t, t0 + .4, t0 + 1.5);
    const M = P.labMachine(g, CX, 1260, 660, 720, open, t);
    const grow = seg(t, BT.lab - .2, same);
    for (let k = 0; k < 4; k++) { const rr = 40 + k * 30 + ((t * 40) % 30); D.gline(g, D.arcPts(M.cx, M.cy, rr * grow, 0, TAU, 50), { w: 1, alpha: .5 * (1 - k / 4) * grow, color: P.ICE }); }
    P.diamond(g, M.cx, M.cy, 110 * eo(grow), { glow: 1.2, rays: grow * .6, spin: t * .25 });
    P.labLeaves(g, M, open);
    g.restore();
    head1(g, 'MADE IN A LAB', t, t0 + .1, same - .1, { sub: 'INDIA' });
  }
  if (t > same - .3) {
    const on = seg(t, same - .3, same + .4);
    g.save(); g.globalAlpha = on;
    const spin = t * .35;
    for (const [x, lab_] of [[300, 'MINE'], [780, 'LAB']]) { P.diamond(g, x, 800, 130 * back(on), { glow: 1, spin, rays: .4 }); P.plaque(g, lab_, x, 1000, seg(t, same, same + .6), { size: 40 }); }
    const eq = seg(t, BT.carbon - .2, BT.carbon + .4);
    if (eq > 0) { D.gline(g, [[CX - 50, 780], [CX + 50, 780]], { w: 6, glow: .8, part: eq }); D.gline(g, [[CX - 50, 820], [CX + 50, 820]], { w: 6, glow: .8, part: eq }); }
    // price columns, then the natural price dial
    const bars = seg(t, BT.price, BT.price + .8), bOff = seg(t, fall - .2, fall + .3);
    if (bars > 0 && bOff < 1) {
      g.save(); g.globalAlpha *= 1 - bOff;
      for (const [x, h] of [[300, 210], [780, 60]]) { const hh = h * eo(bars), b = [[x - 40, 1300], [x + 40, 1300], [x + 40, 1300 - hh], [x - 40, 1300 - hh]]; D.airbrush(g, b, { base: '#c9a24b', rim: 1 }); D.gline(g, [...b, b[0]], { w: 1.6 }); }
      T.goldText(g, 'PRICE', CX, 1290, { size: 30, font: T.FONTS.sans, weight: 600, track: 8, shadow: false });
      g.restore();
    }
    if (t > fall - .2) {
      const v = lerp(.82, .4, eio(seg(t, fall + .6, fall + 2.6)));
      g.save(); g.globalAlpha *= seg(t, fall - .2, fall + .4);
      T.dial(g, CX, 1250, 150, v, { labels: ['LOW', '', '', '', 'HIGH'] });
      T.goldText(g, 'NATURAL PRICE', CX, 1310, { size: 28, font: T.FONTS.sans, weight: 600, track: 6, shadow: false });
      g.restore();
    }
    g.restore();
    head1(g, 'SAME CARBON', t, same, fall - .1, { sub: 'SAME SPARKLE' });
    head1(g, 'NATURAL PRICES FALL', t, fall, ST[8] + .2, { size: 46 });
  }
}

// =============== 9. VERDICT ===============
function verdict(g, t) {
  const t0 = ST[8]; ground(g, t, { cy: 820 });
  const sym = cue(36), k = eio(seg(t, sym - .2, sym + .8));
  P.diamond(g, CX, lerp(820, 680, k), lerp(200, 120, k) * back(seg(t, t0, t0 + .9)), { glow: 1.2, rays: .9, spin: t * .15 });
  P.plaque(g, 'TRULY RARE', CX, lerp(1120, 1090, k), seg(t, BT.rare - .1, BT.rare + .5) * (1 - seg(t, sym - .2, sym + .3)), { size: 46, glow: 1 });
  head1(g, 'BIG & FLAWLESS', t, t0 + .1, sym - .1);
  if (t > sym - .2) {
    const a = seg(t, sym, sym + .6), dim = seg(t, BT.nature, BT.nature + .5);
    P.plaque(g, 'STONE', CX, 960, a, { size: 40, alpha: 1 - .6 * dim });
    SIGN_S ||= B.buildSign('STORY', { size: 200, spacing: 15 });
    const sc = 700 / SIGN_S.w;
    g.save(); g.globalAlpha = a;
    B.drawSign(g, SIGN_S, CX - SIGN_S.w * sc / 2, 1030, sc, { lit: B.litSequence(t, [...Array(5)].map((_, i) => BT.marketing - .3 + i * .22), { chaseFrom: BT.marketing + 1.2 }) });
    g.restore();
    head1(g, 'STONE OR STORY?', t, sym, ST[9] + .2, { size: 50 });
  }
}

// =============== 10. ASK ===============
function ask(g, t) {
  const t0 = ST[9]; ground(g, t, { cy: 880 });
  const n = seg(t, BT.natural - .1, BT.natural + .4), l = seg(t, BT.lgrown - .1, BT.lgrown + .4);
  D.glow(g, 310, 880, 260, '#ffcf7a', .35 * n); D.glow(g, 770, 880, 260, P.ICE, .35 * l);
  P.ringBox(g, 310, 900, 1.35, seg(t, t0 + .2, t0 + 1.2), { label: 'NATURAL', glow: .5 + n, spin: t * .1 });
  P.ringBox(g, 770, 900, 1.35, seg(t, t0 + .6, t0 + 1.6), { label: 'LAB-GROWN', color: '#1d4a5a', glow: .5 + l, spin: t * .1 + .3 });
  T.goldText(g, 'OR', CX, 930, { size: 46, font: T.FONTS.title });
  // comment plaque with a chasing bulb frame
  const cp = seg(t, BT.comment - .3, BT.comment + .5);
  if (cp > 0) {
    P.plaque(g, 'COMMENT KARO', CX, 1235, cp, { size: 50, glow: .8 });
    const x0 = CX - 330, x1 = CX + 330, y0 = 1170, y1 = 1300, per = 2 * (x1 - x0 + y1 - y0), N = 44;
    for (let i = 0; i < N; i++) {
      let d = i / N * per, x, y;
      if (d < x1 - x0) { x = x0 + d; y = y0; } else if ((d -= x1 - x0) < y1 - y0) { x = x1; y = y0 + d; } else if ((d -= y1 - y0) < x1 - x0) { x = x1 - d; y = y1; } else { d -= x1 - x0; x = x0; y = y1 - d; }
      const ph = ((i - (t - BT.comment) * 16) % 4 + 4) % 4, v = cp * (ph < 1.3 ? 1 : .35);
      D.glow(g, x, y, 22, '#ffd88a', .5 * v); g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fillStyle = mix('#3a2a18', '#fff4d2', v); g.fill();
    }
  }
  head1(g, 'NATURAL OR LAB?', t, t0 + .1, DUR + 5, { size: 50 });
}

const SCENES = [hook, gol, shift, door, ad, japan, surat, lab, verdict, ask];

// ---------- subtitles: two-line lacquer plaque, keyword in gold ----------
function _wrap(g, words, maxW) {
  const lines = [[]]; let w = 0; const sp = g.measureText(' ').width;
  for (const wd of words) { const ww = g.measureText(wd.t).width; if (w + ww > maxW && lines.at(-1).length) { lines.push([]); w = 0; } lines.at(-1).push(wd); w += ww + sp; }
  return lines;
}
function subtitle(g, c, t) {
  const p = seg(t, c.t0 - .05, c.t0 + .28), out = seg(t, c.t1 - .02, c.t1 + .2);
  const k = eio(p) * (1 - eio(out)); if (k <= 0) return;
  g.save(); g.font = `700 44px Josefin`; if ('letterSpacing' in g) g.letterSpacing = '0.5px';
  const words = []; let hi = false;
  for (const part of c.text.split('**')) {
    part.split(' ').forEach((w, j) => { if (!w) return; if (j === 0 && /^[,.?!]/.test(w) && words.length && !part.startsWith(' ')) { words.at(-1).p = w; return; } words.push({ t: w, hi }); });
    hi = !hi;
  }
  const ww = w => g.measureText(w.t).width + (w.p ? g.measureText(w.p).width : 0), sp = g.measureText(' ').width;
  const total = words.reduce((a, w) => a + ww(w), 0) + sp * (words.length - 1);
  let lines = [words];
  if (total > 820) {   // split into two balanced lines
    let best = 1, bestW = Infinity;
    for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).reduce((s, w) => s + ww(w), 0) + sp * (i - 1), b = total - a - sp; if (Math.max(a, b) < bestW) { bestW = Math.max(a, b); best = i; } }
    lines = [words.slice(0, best), words.slice(best)];
  }
  const lw = lines.map(L => L.reduce((a, w) => a + ww(w), 0) + sp * (L.length - 1));
  const Wd = Math.max(...lw) + 80, Hd = lines.length * 56 + 36, cy = 1462;
  const w = Wd * ss(seg(k, 0, .7)), hh = Hd / 2 * ss(seg(k, .15, .75));
  if (hh > 1) {
    const s = 12, x0 = CX - w / 2, x1 = CX + w / 2;
    const pts = [[x0, cy - hh], [x1, cy - hh], [x1, cy - hh + s], [x1 + s, cy - hh + s], [x1 + s, cy + hh - s], [x1, cy + hh - s], [x1, cy + hh], [x0, cy + hh], [x0, cy + hh - s], [x0 - s, cy + hh - s], [x0 - s, cy - hh + s], [x0, cy - hh + s], [x0, cy - hh]];
    g.fillStyle = 'rgba(6,5,4,.9)'; g.fill(D.toPath(pts, true));
    D.gline(g, pts, { w: 2, bb: [x0, cy - hh, x1, cy + hh] });
  }
  const ta = ss(seg(k, .55, 1));
  if (ta > 0) {
    g.globalAlpha = ta; g.textBaseline = 'middle'; g.textAlign = 'left';
    lines.forEach((L, i) => {
      let x = CX - lw[i] / 2; const y = cy - (lines.length - 1) * 28 + i * 56 + 3;
      for (const w of L) { g.fillStyle = w.hi ? D.goldGrad(g, x, y - 24, x + 160, y + 20, { sheen: .45 }) : C.ivory; g.fillText(w.t, x, y); x += g.measureText(w.t).width; if (w.p) { g.fillStyle = C.ivory; g.fillText(w.p, x, y); x += g.measureText(w.p).width; } x += sp; }
    });
  }
  g.restore();
}

// ---------- assembly ----------
let off = null, K = 1;
export function init(w, h, k) { K = k; off = document.createElement('canvas'); off.width = w; off.height = h; }
const secAt = t => { let i = 0; for (let j = 0; j < ST.length; j++) if (t >= ST[j]) i = j; return i; };
function splitOpen(g, img, p) {
  const e = eio(seg(p, .08, 1)), seam = 1 - seg(p, 0, .4);
  for (const sd of [-1, 1]) {
    const w = 540 * (1 - e); if (w < 1) continue;
    g.save(); g.beginPath(); g.rect(sd < 0 ? 0 : W - w, 0, w, H); g.clip();
    g.translate(sd < 0 ? 0 : W, 0); g.scale((1 - e) * sd, 1);
    g.drawImage(img, sd < 0 ? 0 : 540 * K, 0, 540 * K, H * K, sd < 0 ? 0 : -540, 0, 540, H);
    g.restore();
    const ex = sd < 0 ? w : W - w;
    const sh = g.createLinearGradient(sd < 0 ? 0 : W, 0, ex, 0); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, `rgba(0,0,0,${.55 * e})`);
    g.fillStyle = sh; g.fillRect(sd < 0 ? 0 : ex, 0, w, H);
    D.gline(g, [[ex, 0], [ex, H]], { w: 3, glow: .8 });
  }
  if (seam > 0) { D.glow(g, CX, 900, 700, '#ffd8a0', .4 * seam, 2.2); D.gline(g, [[CX, 0], [CX, H]], { w: 3, glow: 1, alpha: seam }); }
}
export function render(g, t) {
  const reset = c => { c.setTransform(K, 0, 0, K, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
  reset(g);
  const i = secAt(t);
  SCENES[i](g, t);
  if (i > 0 && t < ST[i] + TR) {
    const h = off.getContext('2d'); reset(h); SCENES[i - 1](h, t);
    reset(g); g.setTransform(K, 0, 0, K, 0, 0);
    splitOpen(g, off, (t - ST[i]) / TR);
  }
  reset(g);
  for (const c of CUES) if (t > c.t0 - .1 && t < c.t1 + .3) subtitle(g, c, t);
}

// ---------- foley events (no whooshes, chimes or bells) ----------
export function events() {
  const ev = [];
  const add = (t, type) => ev.push({ t: +t.toFixed(3), type });
  ST.slice(1).forEach(s => add(s + .05, 'thump'));
  [.5, 1.2, 1.9].forEach(x => add(x, 'click'));
  add(3.05, 'tap');
  add(cue(6), 'click'); add(BT.kohinoor + .9, 'tap');
  add(BT.stone - .1, 'tap'); add(cue(14) + .35, 'stamp');
  for (let i = 0; i < 8; i++) add(ST[4] + .7 + (7 - i) * .3, 'click');
  add(ST[4] + 3.25, 'stamp');
  for (let i = 0; i < 7; i++) add(BT.forever + .05 + i * .26, 'click');
  [BT.stars, BT.mags, BT.salary].forEach(x => add(x, 'slide'));
  add(BT.salary + 1.55, 'tap');
  add(BT.company, 'thump'); add(BT.door - .2, 'slide'); add(cue(18) + .05, 'thump'); add(BT.tijori + 1.3, 'bolt');
  for (let i = 0; i < 11; i++) add(BT.y15 + i * (BT.ring - BT.y15) / 11, 'click');
  for (let i = 0; i < 9; i++) add(BT.nine + i * .08, 'click');
  add(BT.carbon, 'tap'); add(BT.rare, 'stamp');
  for (let i = 0; i < 5; i++) add(BT.marketing - .3 + i * .22, 'click');
  add(BT.comment - .2, 'stamp');
  return ev.sort((a, b) => a.t - b.t);
}
