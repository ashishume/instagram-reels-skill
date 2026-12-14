// The Gold Price Journey — Isometric Infographic (Lemo-Opuscar), 1080×1920 reel, 60 fps.
// One isometric world of floating boards: the jeweller's shop → the London auction hall (with New York and Shanghai)
// → the price chart → India's import yard → the maths desk → Zaveri Bazaar → back to the shop counter.
// A gold route line connects the boards as the story travels. render(g, t) is a pure function of film time t.
// Film time = voiceover time + LEAD. All cue times below are written in VO time and converted with T().
import { Iso, tri, hex, mix, clamp, lerp, seg, ss, eo, eio, back, hash, TAU, C30, S30, pin, inset, ring, haloText } from './engine.js';
import { char, who } from './chars.js';
import { SUBS } from './cues.js';

export const LEAD = .5, VO_END = 142.64, DUR = 146.4;
const T = v => v + LEAD;
const FONT = 'Jost, Inter';
const W = 1080, H = 1920, VIEW_H = 1800;          // iso centre sits at y = 900 (headline above, subtitles below)

// ---------------------------------------------------------------- palette (one hue = one meaning)
const C = {
  bg: '#F4EBD9', dot: '#E0D0B3', ink: '#2E2522', paper: '#FBF4E6', chalkTxt: '#F3EFE4',
  gold: tri('#E0A531', .28, .24),           // gold: the subject, nothing else uses this hue
  slate: tri('#5B7FA6'),                    // world markets
  teal: tri('#2F8F83'), coral: tri('#D9604A'),   // BUY / SELL
  mint: tri('#8DBF8A'),                     // the dollar
  steel: tri('#B9C0C8'),                    // the rupee coin, machines' metal
  duty: tri('#7A5CA6'),                     // government duty
  terra: tri('#C8643C'),                    // India (mine, earth)
  cream: ['#FBF4E6', '#F2E6D0', '#D9C8A9'], mid: ['#F0DEBD', '#E3CCA4', '#C9AE84'], soil: ['#D8B48A', '#C49A6C', '#A47C52'],
  wall: tri('#EFE0C2', .25, .2), wall2: tri('#E6D3B3', .25, .2), floor: tri('#D9C3A0', .2, .2),
  wood: tri('#A9744A'), maroon: tri('#9E3B3B'), navy: tri('#2E3F5C'), chalk: tri('#33503F', .12, .2),
  glass: tri('#CFE4E6', .3, .15), graphite: tri('#5E6470'), cloud: tri('#A9B4C2', .3, .2), grass: tri('#8FB36A'),
  stone: ['#E4DDD0', '#CFC7B8', '#ADA493'], runway: tri('#9CA0A8'),
};
const HI = '#B5651D';                       // subtitle keyword colour (warm, readable on paper)

// ---------------------------------------------------------------- small helpers
const inOut = (t, a, b, f = .35) => clamp(Math.min(eo(seg(t, a, a + f)), 1 - ss(seg(t, b - f, b))));
const popA = (t, t0, d = .45) => back(seg(t, t0, t0 + d), 2.0);
const ph = (t, a) => t >= a;
const P3 = (x, y, z) => ({ x, y, z });
function quad(iso, pts, t3, o = {}) {
  const m = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length, a[2] + p[2] / pts.length], [0, 0, 0]);
  const Wm = iso.w(m[0], m[1], m[2]);
  iso.add(o.depth ?? (Wm[0] + Wm[1] + Wm[2] + (o.bias || 0)), () => iso.face3(pts, t3, { both: true, color: o.color }), o.layer ?? 1);
}
function discY(iso, cx, y, cz, r, col, o = {}) {   // disc / arc on the plane y = const (faces +y)
  const Wm = iso.w(cx, y, cz);
  iso.add(o.depth ?? (Wm[0] + Wm[1] + Wm[2] + (o.bias || 0)), () => {
    const a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU, pts = [];
    for (let i = 0; i <= 40; i++) { const a = a0 + (a1 - a0) * i / 40; pts.push(iso.L(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r)); }
    if (o.center) pts.push(iso.L(cx, y, cz));
    iso.poly(pts, col);
  }, o.layer ?? 1);
}
function bangle(iso, x, y, z, r, o = {}) {        // a gold ring lying flat (plane xy)
  const Wm = iso.w(x, y, z);
  iso.add(Wm[0] + Wm[1] + Wm[2] + (o.bias || 0), () => {
    const g = iso.g, ring = (rr, zz) => { const p = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU; p.push(iso.L(x + Math.cos(a) * rr, y + Math.sin(a) * rr, zz)); } return p; };
    const th = r * .26, h = .16;
    const body = (pts, c) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = iso.col(c); g.fill(); };
    body(ring(r, z), C.gold[2]); body(ring(r, z + h), C.gold[1]);
    g.save(); g.beginPath(); ring(r - th, z + h).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = iso.col(C.gold[2]); g.fill(); g.restore();
    g.save(); g.beginPath(); ring(r - th, z).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = iso.col(o.inside || '#7E2F33'); g.fill(); g.restore();
    const hp = ring(r - th * .5, z + h + .01).slice(30, 44); g.beginPath(); hp.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = '#FFF1C2'; g.lineWidth = Math.max(1.5, iso.cam.k * .05); g.lineCap = 'round'; g.stroke();
  }, o.layer ?? 1);
}
function txt(iso, s, x, y, z, o = {}) {   // isometric type on a face; depth from the text's centre so it sorts after its face
  const O = Object.assign({ weight: 600, font: FONT, plane: 'xz', size: .6 }, o), w = s.length * O.size * .55, hz = O.size * .35;
  const c = O.plane === 'xz' ? [x + w / 2, y, z + hz] : O.plane === 'yz' ? [x, y - w / 2, z + hz] : [x + hz, y - w / 2, z];
  const Wc = iso.w(c[0], c[1], c[2]); O.depth = O.depth ?? (Wc[0] + Wc[1] + Wc[2] + 1.6 + (O.bias || 0));
  iso.text3(s, x, y, z, O);
}
const P = (iso, x, y, z, o, bias = .4) => iso.bill(x, y, z, g => char(g, o), { bias, r: 3 });
function bar(iso, x, y, z, s = 1, t3 = C.gold, o = {}) {   // a gold bar (ingot): box + raised top
  iso.box(x, y, z, .9 * s, .45 * s, .22 * s, t3, o);
  iso.box(x + .08 * s, y + .06 * s, z + .22 * s, .74 * s, .33 * s, .07 * s, t3, Object.assign({}, o, { bias: (o.bias || 0) + .01 }));
}
function gridOnFace(I, x0, x1, y, z0, z1, cols, rows, col, mx = .14, mz = .18) {   // windows on a +y face
  const cw = (x1 - x0) / cols, rh = (z1 - z0) / rows;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const a = x0 + c * cw + mx, b = x0 + (c + 1) * cw - mx, p = z0 + r * rh + mz, q = z0 + (r + 1) * rh - mz * .6;
    I.poly([[a, y, p], [b, y, p], [b, y, q], [a, y, q]].map(v => I.L(v[0], v[1], v[2])), col);
  }
}
function gridOnFaceX(I, x, y0, y1, z0, z1, cols, rows, col, my = .14, mz = .18) {  // windows on a +x face
  const cw = (y1 - y0) / cols, rh = (z1 - z0) / rows;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const a = y0 + c * cw + my, b = y0 + (c + 1) * cw - my, p = z0 + r * rh + mz, q = z0 + (r + 1) * rh - mz * .6;
    I.poly([[x, a, p], [x, b, p], [x, b, q], [x, a, q]].map(v => I.L(v[0], v[1], v[2])), col);
  }
}
function plinth(iso, cx, cy, w, d, o = {}) {      // a floating board with strata
  const x = cx - w / 2, y = cy - d / 2, g = iso.g;
  iso.add(-1e7, () => {                            // soft shadow far below
    const [sx, sy] = iso.L(cx + 1.5, cy + 1.5, -7), R = (w + d) * .42 * iso.cam.k;
    if (R < 2) return;
    g.save(); g.translate(sx, sy); g.scale(1, .5); const gr = g.createRadialGradient(0, 0, R * .2, 0, 0, R);
    gr.addColorStop(0, `rgba(120,90,60,${.16 * (o.a ?? 1)})`); gr.addColorStop(1, 'rgba(120,90,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore();
  }, -1);
  iso.box(x, y, -2.6, w, d, 1.3, C.soil, { layer: 0, bias: -30, cull: false });
  iso.box(x, y, -1.3, w, d, .55, C.mid, { layer: 0, bias: -20, cull: false });
  iso.box(x, y, -.75, w, d, .75, o.top || C.cream, { layer: 0, bias: -10, cull: false });
  if (o.band) iso.box(x, y, -1.3, w, d, .55, o.band, { layer: 0, bias: -19, cull: false });
}

// ---------------------------------------------------------------- the boards (world coordinates)
const ST = { S: P3(0, 0, 0), Z: P3(-20, -14, 0), M: P3(-34, -40, 0), I: P3(-60, -52, 0), C: P3(-76, -78, 0), L: P3(-100, -96, 0) };
const NY = P3(ST.L.x - 10, ST.L.y + 10, 0), SH = P3(ST.L.x + 10, ST.L.y - 10, 0);
const CITY = [P3(ST.Z.x + 11, ST.Z.y - 5, 0), P3(ST.Z.x - 7, ST.Z.y + 8, 0), P3(ST.Z.x + 6, ST.Z.y + 10, 0)];

// ---------------------------------------------------------------- camera (keys in film time; k = px per world unit)
const K = [];
const key = (t, p, k, dip = 0, drift = 1) => K.push({ t, x: p.x, y: p.y, z: p.z, k, dip, drift });
const at = (s, dx, dy, dz) => P3(s.x + dx, s.y + dy, dz);
key(0.0, at(ST.S, 3.6, 1.4, 2.2), 92);
key(T(4.2), at(ST.S, 3.6, 1.6, 2.3), 98);
key(T(7.2), at(ST.S, 3.4, 1.8, 2.1), 74);
key(T(11.2), at(ST.S, 3.0, 2.2, 2.0), 58);
key(T(14.2), at(ST.L, 0, 0, 2.6), 21, 1.5);
key(T(17.4), at(ST.L, 0, 0, 2.4), 22.5);
key(T(20.2), at(ST.L, 0, -.4, 2.6), 27);
key(T(22.2), at(ST.L, .2, -.8, 2.5), 60);
key(T(29.0), at(ST.L, .2, -1.0, 2.7), 64);
key(T(32.6), at(ST.L, -.2, -1.0, 3.8), 58);
key(T(37.0), at(ST.L, .4, -1.0, 3.6), 52);
key(T(39.4), at(ST.C, .2, -.4, 3.6), 44, .6);
key(T(44.4), at(ST.C, -.4, 0, 3.4), 41);
key(T(52.2), at(ST.C, .8, -.6, 4.0), 43);
key(T(55.8), at(ST.I, 2.0, -.8, 1.2), 33, .35);
key(T(57.8), at(ST.I, -3.4, -3.2, .8), 42);
key(T(61.4), at(ST.I, -3.2, -.4, .8), 40);
key(T(63.4), at(ST.I, 1.6, -1.8, 1.4), 47);
key(T(66.6), at(ST.I, 1.4, -2.2, 1.8), 44);
key(T(68.9), at(ST.M, -.6, -.6, 5.4), 50, .45);
key(T(73.2), at(ST.M, -.4, -.4, 5.6), 50);
key(T(76.2), at(ST.M, .4, 0, 5.8), 48);
key(T(80.4), at(ST.M, -.4, -.4, 5.8), 49);
key(T(88.0), at(ST.M, -.4, -.4, 6.0), 48);
key(T(92.0), at(ST.M, .4, -.6, 5.2), 42);
key(T(97.6), at(ST.M, .6, -.4, 5.0), 40);
key(T(100.0), at(ST.Z, 0, -.8, 1.6), 44, .5);
key(T(104.2), at(ST.Z, .2, -1.2, 2.4), 48);
key(T(106.6), at(ST.Z, 2.0, .4, 1.0), 23);
key(T(114.0), at(ST.Z, 2.2, .6, 1.0), 24);
key(T(116.2), at(ST.S, -3.4, -3.4, 2.2), 74, .6);
key(T(126.0), at(ST.S, -3.0, -3.2, 2.2), 76);
key(T(128.6), at(ST.S, -1.6, -.4, 1.6), 50);
key(T(134.6), at(ST.S, -1.8, -.6, 1.6), 52);
key(T(139.2), at(ST.S, -2.6, -1.8, 2.0), 58);
key(DUR, at(ST.S, -2.6, -1.6, 2.0), 60);
function camAt(t) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
  const a = K[i], b = K[i + 1], f = eio(seg(t, a.t, b.t));
  const k = Math.exp(lerp(Math.log(a.k), Math.log(b.k), f) - b.dip * Math.sin(Math.PI * f));
  const dr = .12 * Math.min(1, 40 / k);
  return { x: lerp(a.x, b.x, f) + Math.sin(t * .23) * dr, y: lerp(a.y, b.y, f) + Math.cos(t * .19) * dr, z: lerp(a.z, b.z, f), k };
}

// ---------------------------------------------------------------- background + routes
function background(g, iso, t) {
  g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
  const k = iso.cam.k; let s = 2; while (s * k * C30 < 34) s *= 2;
  const zL = -9, c = [[0, 0], [W, 0], [0, H], [W, H]].map(p => iso.unP(p[0], p[1] - (VIEW_H - H) / 2 * 0, zL));
  const xs = c.map(p => p[0]), ys = c.map(p => p[1]);
  const x0 = Math.floor(Math.min(...xs) / s) * s, x1 = Math.max(...xs), y0 = Math.floor(Math.min(...ys) / s) * s, y1 = Math.max(...ys);
  g.fillStyle = C.dot; const r = Math.min(3, Math.max(1.4, k * .05));
  for (let x = x0; x <= x1; x += s) for (let y = y0; y <= y1; y += s) {
    const p = iso.P(x, y, zL); if (p[0] < -5 || p[0] > W + 5 || p[1] < -5 || p[1] > H + 5) continue;
    g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill();
  }
}
const ROUTES = [  // the gold's path, drawn as the story reaches each leg (VO time)
  { a: at(ST.L, 3, 4, 0), b: at(ST.C, -2, -4, 0), t0: 37.3, d: 1.6, lift: 4 },
  { a: at(ST.C, 3, 4, 0), b: at(ST.I, 5.6, -7.4, 0), t0: 52.4, d: 3.0, lift: 7 },
  { a: at(ST.I, 2, 6.6, 0), b: at(ST.M, -3, -5, 0), t0: 66.4, d: 2.2, lift: 4 },
  { a: at(ST.M, 3, 5, 0), b: at(ST.Z, -3, -5, 0), t0: 97.6, d: 2.2, lift: 4 },
  { a: at(ST.Z, 4, 5, 0), b: at(ST.S, -4, -6, 0), t0: 114.0, d: 2.0, lift: 4 },
];
function routes(iso, t) {
  for (const R of ROUTES) {
    const f = eio(seg(t, T(R.t0), T(R.t0 + R.d))); if (f <= 0) continue;
    const pts = []; const n = 40;
    for (let i = 0; i <= n * f; i++) { const u = i / n; pts.push([lerp(R.a.x, R.b.x, u), lerp(R.a.y, R.b.y, u), Math.sin(Math.PI * u) * R.lift - .2]); }
    if (pts.length < 2) continue;
    iso.line3(pts, '#C79A3A', Math.max(2.5, iso.cam.k * .07), { dash: [14, 10], off: -t * 30, layer: .5, depth: -1e6 });
    const h = pts[pts.length - 1];
    if (f < 1) iso.bill(h[0], h[1], h[2], gg => { gg.beginPath(); gg.arc(0, 0, .28, 0, TAU); gg.fillStyle = '#E0A531'; gg.fill(); }, { layer: .5 });
  }
}

// ---------------------------------------------------------------- S1 / S7 / S8 · the jeweller's shop
const RATE_NEW = '₹1,27,200', RATE_OLD = '₹1,26,850';
function shopBoard(iso, t) {
  const g = iso.g;
  iso.box(.95, 1.3, .2, 5.5, .22, 3.6, C.wood);
  iso.box(1.15, 1.45, .4, 5.1, .2, 3.2, C.chalk, { bias: .05 });
  iso.box(1.3, .9, 0, .25, .25, .5, C.wood); iso.box(5.8, .9, 0, .25, .25, .5, C.wood);
  const y = 1.66, b = { bias: .3 };
  txt(iso, 'AAJ KA RATE', 1.5, y, 3.0, { size: .46, face: '#E8D9A6', ...b });
  txt(iso, '24K · 10 g', 1.5, y, 2.35, { size: .46, face: C.chalkTxt, ...b });
  // old number rubbed out, new one written digit by digit
  const rub = ss(seg(t, T(1.0), T(2.0)));
  if (rub < 1) txt(iso, RATE_OLD, 1.5, y, 1.0, { size: 1.0, face: C.chalkTxt, a: (1 - rub) * (1 - rub * .3), ...b });
  const n = RATE_NEW.length, w = seg(t, T(2.2), T(3.9)) * n;
  if (w > 0) txt(iso, RATE_NEW.slice(0, Math.ceil(w)), 1.5, y, 1.0, { size: 1.0, face: C.chalkTxt, ...b });
  const qm = inOut(t, T(4.75), T(7.3), .3);
  if (qm > 0) txt(iso, '?', 3.2, 1.5, 4.9 + Math.sin(t * 3.2) * .12, { size: 2.6 * back(seg(t, T(4.75), T(5.2)), 2.2) * (t > T(6.9) ? qm : 1), extrude: .4, tri: tri('#3B3140'), weight: 700, bias: 2 });
  if (rub > 0 && rub < 1) { // chalk dust from the duster
    for (let i = 0; i < 6; i++) { const u = (t * 1.3 + i * .17) % 1; iso.bill(2.0 + i * .6, y + .2, .8 + u * .8, gg => { gg.globalAlpha = (1 - u) * .5; gg.beginPath(); gg.arc(0, 0, .05, 0, TAU); gg.fillStyle = '#F3EFE4'; gg.fill(); }, { bias: .5 }); }
  }
}
function shop(iso, t) {
  iso.push(ST.S.x, ST.S.y, 0);
  plinth(iso, 0, 0, 15, 13);
  const cut = ss(seg(t, T(115.0), T(115.45)));
  const Hh = 4.2;
  // inside: floor + back walls (their inner faces show after the cutaway)
  iso.box(-6, -5.5, 0, 7, 5, .12, C.floor, { layer: .6 });
  iso.box(-6, -5.5, .12, 7, .3, Hh - .12, C.wall2, { layer: .6, decal: I => { if (cut <= 0) return; // shelves with small gold pieces
    for (let r = 0; r < 2; r++) { I.poly([[-5.4, -5.19, 2.0 + r * .9], [-.6, -5.19, 2.0 + r * .9], [-.6, -5.19, 2.12 + r * .9], [-5.4, -5.19, 2.12 + r * .9]].map(v => I.L(...v)), C.wood[1]);
      for (let i = 0; i < 7; i++) { const x = -5.1 + i * .68; I.poly([[x, -5.19, 2.12 + r * .9], [x + .36, -5.19, 2.12 + r * .9], [x + .36, -5.19, 2.42 + r * .9], [x, -5.19, 2.42 + r * .9]].map(v => I.L(...v)), i % 2 ? C.gold[0] : C.gold[1]); } }
    I.poly([[-4.6, -5.19, .6], [-1.4, -5.19, .6], [-1.4, -5.19, 1.6], [-4.6, -5.19, 1.6]].map(v => I.L(...v)), '#C9B48F'); } });
  iso.box(-6, -5.2, .12, .3, 4.7, Hh - .12, C.wall2, { layer: .6 });
  // skins: front wall, right wall, roof (slide away along their normals for the cutaway)
  if (cut < 1) {
    iso.alpha = 1 - cut;
    iso.push(0, cut * 2.4, 0);
    iso.box(-6, -.8, .12, 7, .3, Hh - .12, C.wall, { decal: I => {
      I.poly([[-5.5, -.49, .9], [-2.4, -.49, .9], [-2.4, -.49, 2.6], [-5.5, -.49, 2.6]].map(v => I.L(...v)), '#3F5966');
      for (let i = 0; i < 5; i++) { const x = -5.2 + i * .58; I.poly([[x, -.48, 1.0], [x + .3, -.48, 1.0], [x + .3, -.48, 1.25], [x, -.48, 1.25]].map(v => I.L(...v)), C.gold[i % 2]); }
      I.poly([[-1.9, -.49, .12], [-.4, -.49, .12], [-.4, -.49, 2.7], [-1.9, -.49, 2.7]].map(v => I.L(...v)), '#7A4A30');
      I.poly([[-1.75, -.48, .25], [-.55, -.48, .25], [-.55, -.48, 2.55], [-1.75, -.48, 2.55]].map(v => I.L(...v)), '#3F5966');
    } });
    // awning: maroon / cream stripes, sloping out over the window
    for (let i = 0; i < 7; i++) { const x0 = -6 + i, x1 = x0 + 1; quad(iso, [[x0, -.5, 3.3], [x1, -.5, 3.3], [x1, .9, 2.75], [x0, .9, 2.75]], i % 2 ? C.cream : C.maroon, { bias: .2 }); }
    iso.box(-5.6, -.48, 3.45, 5.9, .12, .7, C.maroon);
    txt(iso, 'JEWELLERS', -5.2, -.35, 3.6, { size: .52, face: '#F6E9C8', bias: .3 });
    iso.pop();
    iso.push(cut * 2.4, 0, 0); iso.box(.7, -5.2, .12, .3, 4.4, Hh - .12, C.wall, { decal: I => gridOnFaceX(I, 1.01, -4.6, -1.2, .9, 2.8, 2, 1, '#3F5966') }); iso.pop();
    iso.push(0, 0, cut * 3); iso.box(-6.2, -5.7, Hh, 7.4, 5.4, .35, C.terra); iso.box(-6.2, -5.7, Hh + .35, 7.4, .3, .45, C.terra); iso.pop();
    iso.alpha = 1;
  }
  shopBoard(iso, t);
  // interior (counter, tray, bangle) once opened
  if (cut > 0) {
    iso.box(-5.0, -3.4, .12, 4.6, 1.25, 1.3, C.wood);
    iso.box(-5.0, -3.4, 1.42, 4.6, 1.25, .09, C.glass);
    iso.box(-3.6, -3.1, 1.51, 1.7, .9, .06, C.maroon, { bias: .02 });
    const bz = 1.6 + (1 - eo(seg(t, T(115.6), T(116.2)))) * 1.4;
    if (ph(t, T(115.6))) bangle(iso, -2.75, -2.65, bz, .44, { bias: .1 });
    iso.box(-1.6, -3.2, 1.51, 1.0, 1.1, .03, C.cream, { bias: .03 });   // the bill on the counter
  }
  // people
  const walk = seg(t, T(0.0), T(2.3));
  if (cut < .5) {
    const writing = ph(t, T(1.0)) && t < T(4.0), shrug = inOut(t, T(7.3), T(9.6), .3);
    P(iso, .35, 2.75, 0, who('sunar', { t, face: 1,
      armF: shrug > 0 ? [lerp(.1, 1.9, shrug), lerp(.2, -1.4, shrug)] : writing ? [1.95 + Math.sin(t * 9) * .12, .25 + Math.sin(t * 13) * .1] : [.15, .2],
      armB: shrug > 0 ? [lerp(-.08, -1.9, shrug), lerp(.15, 1.4, shrug)] : undefined,
      hold: writing ? (gg => { gg.fillStyle = '#FFFFFF'; gg.fillRect(-.02, -.05, .04, .07); }) : null,
      talk: inOut(t, T(7.2), T(11.5)) * .8, tilt: shrug * Math.sin(t * 7) * .12, brow: shrug * .8, smile: .5 }));
    const dx = lerp(7.2, 6.4, eo(walk)), dy = lerp(6.0, 3.7, eo(walk)), curious = inOut(t, T(4.6), T(7.4));
    P(iso, dx, dy, 0, who('didi', { t, face: -1, walk: walk < 1 && walk > 0 ? t * 9 : null, look: -.6,
      armF: curious > 0 ? [lerp(.1, 1.3, curious), lerp(.2, -2.1, curious)] : undefined, tilt: curious * .12, brow: curious * .9, smile: lerp(.6, .1, curious) }));
  } else {
    // at the counter: sunar behind, didi in front
    const tray = inOut(t, T(115.3), T(116.4), .4), mol = inOut(t, T(139.0), DUR + 1, .4), huid = inOut(t, T(134.8), T(139.2));
    P(iso, -4.0, -4.35, 0, who('sunar', { t, face: -1, talk: (inOut(t, T(114.6), T(126.4)) * .8) + mol * .3,
      armF: tray > 0 ? [lerp(.15, 1.5, tray), lerp(.2, -.3, tray)] : mol > 0 ? [.4, -.4] : [.25, .3], smile: .5 + mol * .5, tilt: mol * Math.sin(t * 5) * .1, brow: mol * .5 }));
    P(iso, -2.3, -1.55, 0, who('didi', { t, face: 1, look: .3, talk: mol * .9 + inOut(t, T(116.4), T(117.6)) * .2,
      armF: mol > 0 ? [lerp(.1, 1.45, mol), lerp(.2, -.2, mol) + Math.sin(t * 6) * .12 * mol] : huid > 0 ? [lerp(.1, 1.1, huid), lerp(.2, -.9, huid)] : [.12, .2],
      brow: huid * .7 + mol * .3, smile: .6, tilt: -huid * .08 }));
  }
  // S8 equation blocks: LONDON + DOLLAR + DUTY
  const BL = [{ x: -6.4, c: C.slate, t: 129.6 }, { x: -4.0, c: C.mint, t: 131.0 }, { x: -1.6, c: C.duty, t: 132.5 }];
  for (const b of BL) {
    if (t < T(b.t)) continue; const f = seg(t, T(b.t), T(b.t) + .5), z = (1 - eo(f)) * 7, sq = f >= 1 ? 1 - .16 * Math.exp(-(t - T(b.t) - .5) * 9) * Math.cos((t - T(b.t) - .5) * 25) : 1;
    iso.box(b.x, 1.6, z, 1.8, 1.8, 1.4 * sq, b.c);
  }
  iso.pop();
}

// ---------------------------------------------------------------- S2 · the markets and the London auction
function towers(iso, list, t3) { for (const b of list) { iso.box(b[0], b[1], 0, b[2], b[2], b[3], t3, { decal: I => {
  gridOnFace(I, b[0], b[0] + b[2], b[1] + b[2] + .005, .4, b[3] - .3, 2, Math.max(2, Math.round(b[3] / .9)), '#E8EEF4', .12, .2);
  gridOnFaceX(I, b[0] + b[2] + .005, b[1], b[1] + b[2], .4, b[3] - .3, 2, Math.max(2, Math.round(b[3] / .9)), '#C7D3E0', .12, .2); } });
  if (b[4]) iso.box(b[0] + .25, b[1] + .25, b[3], b[2] - .5, b[2] - .5, b[4], t3); } }
function island(iso, t, c, name, tIn, build, scale = 1) {
  if (t < tIn - .1) return;
  const f = seg(t, tIn, tIn + .7), rise = (1 - back(f, 1.6)) * -9;
  iso.push(c.x, c.y, rise, 0, scale); build(); iso.pop();
}
function auctionTilt(t) {     // BUY pan heavier, then SELL, then the rounds settle to level
  const v = t - LEAD;
  if (v < 26.0) return 0;
  if (v < 27.4) return .2 * eo(seg(v, 26.0, 27.0));
  if (v < 28.6) return lerp(.2, -.14, eio(seg(v, 27.5, 28.4)));
  if (v < 31.0) { const u = seg(v, 28.6, 30.8); return -.14 * Math.cos(u * Math.PI * 3.5) * (1 - u) ** 1.4; }
  return 0;
}
const ROUNDS = [[20.0, '$3,688'], [28.6, '$3,712'], [29.2, '$3,694'], [29.8, '$3,705'], [30.4, '$3,700']];
function london(iso, t) {
  const L = ST.L, des = ss(seg(t, T(18.4), T(19.2))) * (1 - ss(seg(t, T(20.4), T(21.0)))) * .85;
  iso.desat = des;
  island(iso, t, NY, 'NEW YORK', T(15.6), () => { plinth(iso, 0, 0, 8, 8, { band: C.slate }); towers(iso, [[-2.8, -2.8, 1.7, 6.0], [-.2, -3.0, 1.9, 8.4, .8], [-2.6, .2, 1.6, 4.4], [.6, .4, 1.7, 5.4]], C.slate); });
  island(iso, t, SH, 'SHANGHAI', T(16.4), () => { plinth(iso, 0, 0, 8, 8, { band: C.slate }); towers(iso, [[-2.6, -2.4, 1.7, 7.4, .9], [.2, -2.9, 1.9, 9.2, 1.2], [-1.6, .6, 1.6, 5.0], [1.0, .4, 1.4, 3.6]], C.slate); });
  iso.keep = true;
  const grow = 1 + .18 * back(seg(t, T(18.5), T(19.3)), 1.8) * (1 - ss(seg(t, T(20.4), T(21.2))));
  island(iso, t, L, 'LONDON', T(14.0), () => { plinth(iso, 0, 0, 12, 12, { band: C.slate }); hall(iso, t); }, grow);
  iso.keep = false;
}
function hall(iso, t) {
  const cut = ss(seg(t, T(20.7), T(21.2)));
  // floor + back walls
  iso.box(-4.6, -4.6, 0, 9.2, 7.2, .2, C.stone, { layer: .6 });
  iso.box(-4.6, -4.6, .2, 9.2, .35, 4.6, C.wall2, { layer: .6, decal: I => {
    if (cut <= 0) return;
    // two clocks: 10:30 and 3:00 (the two auctions)
    for (const [cx, hh, mm] of [[-3.55, 10, 30], [3.55, 3, 0]]) {
      const ring = []; for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU; ring.push(I.L(cx + Math.cos(a) * .62, -4.24, 3.3 + Math.sin(a) * .62)); }
      I.poly(ring, '#FBF4E6'); const g = I.g; g.save(); g.strokeStyle = C.ink; g.lineWidth = Math.max(1.5, I.cam.k * .05); g.beginPath(); ring.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
      const hand = (ang, len, lw) => { const a = I.L(cx, -4.23, 3.3), b = I.L(cx + Math.sin(ang) * len, -4.23, 3.3 + Math.cos(ang) * len); g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
      hand((hh % 12 + mm / 60) / 12 * TAU, .34, Math.max(2, I.cam.k * .07)); hand(mm / 60 * TAU, .5, Math.max(1.5, I.cam.k * .045)); g.restore();
    }
  } });
  iso.box(-4.6, -4.25, .2, .35, 6.85, 4.6, C.wall2, { layer: .6 });
  // price board on the back wall
  if (cut > 0) {
    iso.box(-2.7, -4.25, 2.45, 5.4, .14, 1.55, C.navy, { bias: .05 });
    let p = ROUNDS[0][1]; for (const r of ROUNDS) if (t >= T(r[0])) p = r[1];
    txt(iso, p, -1.9, -4.1, 2.75, { size: 1.05, face: '#F3EBD6', bias: .2 });
    txt(iso, '10:30', -4.05, -4.23, 2.25, { size: .36, face: C.ink, bias: .2 });
    txt(iso, '3:00', 3.15, -4.23, 2.25, { size: .36, face: C.ink, bias: .2 });
  }
  // skins
  if (cut < 1) {
    iso.alpha = 1 - cut;
    iso.push(0, cut * 3, 0);
    iso.box(-4.6, 2.25, .2, 9.2, .35, 4.3, C.wall, { decal: I => { I.poly([[-.8, 2.61, .2], [.8, 2.61, .2], [.8, 2.61, 2.6], [-.8, 2.61, 2.6]].map(v => I.L(...v)), '#6E5A48'); } });
    iso.box(-4.6, 2.6, 0, 9.2, 1.4, .22, C.stone); iso.box(-4.4, 3.2, 0, 8.8, .9, .12, C.stone);
    for (let i = 0; i < 6; i++) iso.cyl(-3.75 + i * 1.5, 3.1, .22, .3, 4.1, C.cream, { n: 14 });
    iso.box(-4.7, 2.5, 4.3, 9.4, 1.1, .55, C.cream);
    txt(iso, 'LONDON', -2.0, 3.61, 4.42, { size: .5, face: C.ink, bias: .3 });
    iso.pop();
    iso.push(0, 0, cut * 4); iso.roof(-4.7, -4.7, 4.85, 9.4, 8.3, 1.6, C.slate, { ridge: 'y', gable: C.cream }); iso.pop();
    iso.push(cut * 3, 0, 0); iso.box(4.25, -4.25, .2, .35, 6.5, 4.3, C.wall, { decal: I => gridOnFaceX(I, 4.61, -3.6, 1.8, 1.0, 3.6, 3, 1, '#7F93A8') }); iso.pop();
    iso.alpha = 1;
  }
  if (cut <= 0) return;
  // the balance
  const th = auctionTilt(t), cy = -1.0, zb = 2.95;
  iso.cyl(0, cy, .2, .75, .25, C.graphite);
  iso.box(-.16, cy - .16, .45, .32, .32, 2.45, C.graphite);
  iso.sphere(0, cy, zb + .08, .26, C.graphite);
  const end = s => [s * 3 * Math.cos(th), cy, zb + s * 3 * Math.sin(th)];
  iso.line3([end(-1), end(1)], C.graphite[2], .2, { world: true });
  const nB = Math.floor(clamp(seg(t, T(25.6), T(27.0))) * 8), nS = Math.floor(clamp(seg(t, T(27.4), T(28.2))) * 8);
  for (const s of [-1, 1]) {
    const e = end(s), pz = e[2] - 1.35;
    for (const a of [0, 2.1, 4.2]) iso.line3([e, [e[0] + Math.cos(a) * .85, cy + Math.sin(a) * .85, pz + .12]], C.ink, 1.5, { bias: -.5 });
    iso.cyl(e[0], cy, pz, .95, .12, C.steel, { n: 22 });
    const n = s < 0 ? nB : nS, col = s < 0 ? C.teal : C.coral;
    for (let i = 0; i < n; i++) { const l = Math.floor(i / 4), q = i % 4; iso.box(e[0] - .6 + (q % 2) * .62, cy - .6 + Math.floor(q / 2) * .62, pz + .12 + l * .44, .56, .56, .42, col); }
  }
  // the bankers bidding
  const bid = (t0, t1) => inOut(t, T(t0), T(t1), .25);
  const paddle = c => (gg => { gg.strokeStyle = '#6B4A35'; gg.lineWidth = .025; gg.beginPath(); gg.moveTo(0, 0); gg.lineTo(0, -.16); gg.stroke(); gg.fillStyle = c; gg.fillRect(-.1, -.36, .2, .2); });
  const b1 = Math.max(bid(24.0, 27.2), bid(28.6, 29.0), bid(29.8, 30.2)), b2 = Math.max(bid(27.2, 28.4), bid(29.2, 29.6), bid(30.4, 30.8));
  P(iso, -3.4, 1.3, .2, who('banker1', { t, face: 1, armF: [lerp(.15, 2.7, b1), lerp(.2, -.2, b1)], hold: paddle(C.teal[1]), talk: b1 * .7, brow: b1 * .5 }));
  P(iso, 3.1, 1.55, .2, who('banker2', { t, face: -1, armF: [lerp(.15, 2.7, b2), lerp(.2, -.2, b2)], hold: paddle(C.coral[1]), talk: b2 * .7, brow: b2 * .5 }));
  P(iso, -1.9, -3.2, .2, who('banker3', { t, face: 1, look: -.4, tilt: -.06, talk: inOut(t, T(20.4), T(23.2)) * .6, armF: [.9, -.8] }));
  // the benchmark tag drops on the balance and is stamped
  if (t > T(31.3)) {
    const f = seg(t, T(31.3), T(31.85)), dz = (1 - eo(f)) * 6, sq = f >= 1 ? 1 + .1 * Math.exp(-(t - T(31.85)) * 8) * Math.sin((t - T(31.85)) * 30) : 1;
    iso.push(0, cy, 5.1 + dz);
    iso.line3([[-1.3, .1, 0], [0, .1, -1.9]], C.ink, 1.5); iso.line3([[1.3, .1, 0], [0, .1, -1.9]], C.ink, 1.5);
    iso.box(-2.5, -.1, 0, 5.0, .2, 1.5 * sq, C.cream, { bias: .2 });
    txt(iso, '≈ $3,700 / oz', -2.15, .11, .38, { size: .72, face: C.ink, bias: .4 });
    iso.pop();
  }
}

// ---------------------------------------------------------------- S3 · who moves the price
function priceZ(x) {
  let z = 3.4 + .32 * Math.sin(1.7 * x + .4) + .18 * Math.sin(4.3 * x + 1) + .1 * Math.sin(9.1 * x);
  z += 2.5 * eo(clamp((x - .2) / 2.4));
  z -= 2.0 * eo(clamp((x - 2.7) / 1.6));
  return z;
}
function ribbonHead(t) {
  const v = t - LEAD;
  if (v < 37.3) return -5;
  if (v < 39.0) return lerp(-5, -3.6, eo(seg(v, 37.3, 39.0)));
  if (v < 44.7) return lerp(-3.6, .2, seg(v, 39.0, 44.7));
  if (v < 48.6) return lerp(.2, 2.65, eio(seg(v, 44.7, 47.9)));
  return lerp(2.65, 4.6, eio(seg(v, 50.4, 51.9)));
}
const CROWD = (() => { const a = []; let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 30; i++) { let x, y; do { x = -5.6 + R() * 11.2; y = -2.8 + R() * 8.2; } while ((x > 2.2 && y > 1.8) || Math.abs(x) + Math.abs(y - 1) < .2); a.push({ x, y, buy: i % 2 === 0, k: i }); }
  a.sort((p, q) => (p.x + p.y) - (q.x + q.y)); return a; })();
function crowdTime(i) { return T(40.1) + (i < 6 ? i * .32 : i < 14 ? 1.92 + (i - 6) * .16 : 3.2 + (i - 14) * .06); }
function chart(iso, t) {
  iso.push(ST.C.x, ST.C.y, 0);
  plinth(iso, 0, 0, 13, 12);
  // the chart panel with a grid
  iso.box(-5.8, -5.1, 0, 11.6, .3, 8.4, C.cream, { decal: I => {
    const g = I.g, y = -4.79; g.save(); g.strokeStyle = 'rgba(46,37,34,.16)'; g.lineWidth = 1.2;
    for (let x = -5.2; x <= 5.4; x += 1.3) { const a = I.L(x, y, .5), b = I.L(x, y, 8.0); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    for (let z = 1; z <= 8; z += 1) { const a = I.L(-5.6, y, z), b = I.L(5.6, y, z); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    g.restore(); } });
  txt(iso, 'GOLD · $ / oz', -5.3, -4.78, 7.45, { size: .42, face: '#8A7A66', bias: .2 });
  // the price ribbon (drawn ahead of its head dot)
  const xh = ribbonHead(t), y0 = -4.7;
  if (xh > -4.95) {
    const pts = []; for (let x = -5; x < xh; x += .12) pts.push([x, priceZ(x)]); pts.push([xh, priceZ(xh)]);
    const Wr = iso.w(0, y0, 3); iso.add(Wr[0] + Wr[1] + Wr[2] + 3, () => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [xa, za] = pts[i], [xb, zb] = pts[i + 1];
        iso.face3([[xa, y0 + .55, za], [xb, y0 + .55, zb], [xb, y0 + .55, zb - .32], [xa, y0 + .55, za - .32]], C.gold, { both: true });
        iso.face3([[xa, y0, za], [xb, y0, zb], [xb, y0 + .55, zb], [xa, y0 + .55, za]], C.gold, { both: true });
      }
    });
    iso.sphere(xh, y0 + .3, priceZ(xh) + .12, .34, C.gold, { bias: 4 });
  }
  // the question, then the crowd that moves it
  const q = inOut(t, T(37.6), T(40.4), .3);
  if (q > 0) txt(iso, '?', 1.2, -3.6, 9.0 + Math.sin(t * 3) * .15, { size: 3.2 * back(seg(t, T(37.6), T(38.1)), 2) * (q < 1 && t > T(40) ? q : 1), extrude: .45, tri: tri('#3B3140'), weight: 700, bias: 3 });
  const darr = inOut(t, T(44.6), T(48.6), .4), rate = inOut(t, T(48.6), T(52.6), .4);
  CROWD.forEach((p, i) => {
    const t0 = crowdTime(i); if (t < t0) return;
    const s = back(seg(t, t0, t0 + .35), 2.2), cheer = p.buy ? darr : rate;
    const jump = cheer * Math.max(0, Math.sin((t + i * .37) * 7)) * .9;
    const c = p.buy ? C.teal[1] : C.coral[1];
    P(iso, p.x, p.y, 0, { t, seed: i * 1.7 + 1, h: 1.25 * s, face: p.x > 0 ? -1 : 1, skin: ['#C98B62', '#B97A55', '#E9C2A2', '#8E5B3E', '#A86D4B'][i % 5],
      hair: '#2A1E1E', hairStyle: ['short', 'bun', 'side', 'plait', 'grey'][i % 5], top: c, kind: i % 3 ? 'shirt' : 'kurta', legs: '#3A3340',
      armF: [lerp(.3, 2.6, Math.max(cheer, .35 + .2 * Math.sin(t * 2 + i))), -.2], jump, smile: .5 + cheer * .5, brow: cheer * .6, talk: cheer * .5 }, .2);
  });
  // fear: a storm cloud with rain; rates: a gauge and a weight
  const cloud = inOut(t, T(44.4), T(49.0), .5);
  if (cloud > 0) {
    const cx = -3.4 + (t - T(44.4)) * .25, cz = 10.2 - (1 - eo(cloud)) * 2;
    iso.alpha = 1;
    for (const [dx, dz, r] of [[0, 0, .9], [.9, .2, 1.0], [1.8, 0, .8], [.5, .6, .8], [1.3, .7, .75]]) iso.sphere(cx + dx, -2.6, cz + dz, r * eo(cloud), C.cloud, { hi: false });
    for (let i = 0; i < 10; i++) { const u = ((t * 1.6) + i * .13) % 1; const x = cx - .4 + (i % 5) * .6; iso.line3([[x, -2.6, cz - .6 - u * 3], [x - .12, -2.6, cz - 1.0 - u * 3]], '#7F93A8', 2, { a: cloud * (1 - u), bias: 2 }); }
  }
  const gz = inOut(t, T(48.4), DUR, .5);
  if (gz > 0) {
    iso.push(3.6, 3.2, (1 - back(seg(t, T(48.4), T(49.0)), 1.6)) * -4);
    iso.box(-.2, 0, 0, 2.4, 1.0, 1.9, C.steel);
    discY(iso, 1.0, 1.01, 1.0, .75, '#FBF4E6', { a0: 0, a1: Math.PI, center: true, bias: .2 });
    const nd = lerp(Math.PI * .85, Math.PI * .2, eio(seg(t, T(49.3), T(50.2))));
    iso.line3([[1.0, 1.02, 1.0], [1.0 + Math.cos(nd) * .65, 1.02, 1.0 + Math.sin(nd) * .65]], '#C2453A', 3, { bias: .4 });
    txt(iso, '%', .1, 1.02, .2, { size: .5, face: C.ink, bias: .3 });
    iso.pop();
  }
  if (t > T(50.2)) {
    const f = seg(t, T(50.2), T(50.55)), xw = 2.9, zt = priceZ(Math.min(xh, xw)) + .2;
    const z = lerp(14, zt, eo(f)), sq = f >= 1 ? 1 - .2 * Math.exp(-(t - T(50.55)) * 7) * Math.cos((t - T(50.55)) * 22) : 1;
    iso.box(xw - .8, -4.6, z, 1.6, 1.3, 1.2 * sq, C.graphite, { bias: 1.5 });
    txt(iso, '%', xw - .4, -3.28, z + .25, { size: .9, face: '#FBF4E6', bias: 1.8, weight: 700 });
  }
  iso.pop();
}

// ---------------------------------------------------------------- S4 · India imports
function bez(a, b, c, u) { const v = 1 - u; return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1], v * v * a[2] + 2 * v * u * b[2] + u * u * c[2]]; }
const PL_A = [ST.C.x + 2, ST.C.y - 6, 10], PL_E = [ST.I.x + 5.6, ST.I.y - 6.6, .45], PL_B = [PL_E[0], PL_E[1] - 16, 6];
function planePose(t) {
  const v = t - LEAD;
  if (v < 52.4) return null;
  if (v < 55.6) { const u = eio(seg(v, 52.4, 55.6)) * .98 + seg(v, 52.4, 55.6) * .02, p = bez(PL_A, PL_B, PL_E, u), q = bez(PL_A, PL_B, PL_E, Math.min(1, u + .01)); return { x: p[0], y: p[1], z: p[2], rot: Math.atan2(q[1] - p[1], q[0] - p[0]) }; }
  const r = eo(seg(v, 55.6, 57.4)); return { x: PL_E[0], y: PL_E[1] + r * 7.4, z: .45, rot: Math.PI / 2 };
}
function plane(iso, pose, t) {
  iso.push(pose.x, pose.y, pose.z, pose.rot, 1);
  const body = tri('#F1ECE3', .2, .2);
  iso.cyl(-2.6, 0, .9, .62, 5.2, body, { axis: 'x', n: 16 });
  iso.box(2.5, -.42, .55, .6, .84, .7, body);
  iso.box(-.6, -3.2, .85, 1.3, 6.4, .14, C.steel);
  iso.box(-2.6, -.08, 1.5, .9, .16, 1.3, C.slate);
  iso.box(-2.6, -1.2, 1.1, .7, 2.4, .1, C.steel);
  bar(iso, -1.2, -.25, 1.55, .9, C.gold, { bias: .5 });
  iso.pop();
}
function india(iso, t) {
  iso.push(ST.I.x, ST.I.y, 0);
  plinth(iso, 0, 0, 16, 15, { band: C.terra });
  // runway
  iso.flat([[4.3, -7.3], [6.9, -7.3], [6.9, 7.3], [4.3, 7.3]], .01, C.runway[0], { layer: .2 });
  for (let i = 0; i < 7; i++) iso.flat([[5.5, -6.6 + i * 2], [5.7, -6.6 + i * 2], [5.7, -5.6 + i * 2], [5.5, -5.6 + i * 2]], .02, '#F4EFE6', { layer: .21 });
  // 99 of 100: the Isotype grid of bars
  const g0 = T(54.4);
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10), c = i % 10, last = i === 99, t0 = last ? T(58.6) : g0 + r * .21 + c * .018;
    if (t < t0) continue; const s = back(seg(t, t0, t0 + .3), 2.4);
    iso.push(-7.3 + c * .5 + .18, -6.9 + r * .5 + .12, 0, 0, s);
    iso.box(0, 0, 0, .38, .26, .17, last ? C.terra : C.gold);
    iso.pop();
  }
  // the mine: 1–2 tonnes a year
  iso.box(-7.3, 1.2, 0, 4.9, 5.4, 1.0, C.soil); iso.box(-6.9, 1.6, 1.0, 4.0, 4.5, .9, C.soil); iso.box(-6.3, 2.0, 1.9, 2.8, 3.4, .5, C.grass);
  quad(iso, [[-2.39, 3.1, 0], [-2.39, 4.1, 0], [-2.39, 4.1, .85], [-2.39, 3.1, .85]], tri('#3D2E28'), { bias: .05 });
  iso.line3([[-2.4, 3.35, .03], [1.0, 3.35, .03]], '#6B5040', 2); iso.line3([[-2.4, 3.85, .03], [1.0, 3.85, .03]], '#6B5040', 2);
  const cart = eio(seg(t, T(59.2), T(60.4)));
  if (t > T(59.0)) { const x = lerp(-2.8, -.6, cart); iso.box(x, 3.25, .05, .9, .7, .45, C.terra); bar(iso, x + .25, 3.4, .5, .45, C.gold, { bias: .1 }); }
  // the bank
  iso.box(-1.8, -6.7, 0, 5.0, 3.6, .25, C.stone);
  iso.box(-1.6, -6.5, .25, 4.6, 2.8, 2.6, C.wall, { decal: I => gridOnFaceX(I, 3.01, -6.2, -4.0, .8, 2.4, 2, 1, '#7F93A8') });
  for (let i = 0; i < 4; i++) iso.cyl(-1.2 + i * 1.25, -3.35, .25, .22, 2.6, C.cream, { n: 12 });
  iso.box(-1.75, -3.7, 2.85, 4.9, .9, .4, C.cream);
  iso.roof(-1.8, -6.7, 3.25, 5.0, 3.9, .9, C.terra, { ridge: 'x' });
  txt(iso, 'BANK', -.1, -2.79, 2.95, { size: .36, face: C.ink, bias: .3 });
  // the plane lands
  const pose = planePose(t);
  iso.pop();
  if (pose) plane(iso, pose, t);
  iso.push(ST.I.x, ST.I.y, 0);
  // handler carries the crate to the bank; the clerk pays in dollars
  const carry = seg(t, T(61.6), T(63.4));
  if (t > T(57.0)) {
    const hx = lerp(4.2, .9, eio(carry)), hy = lerp(1.2, -2.5, eio(carry)), walking = carry > 0 && carry < 1;
    const holding = t < T(63.6);
    P(iso, hx, hy, 0, who('runner', { t, face: -1, walk: walking ? t * 9 : null, armF: holding ? [1.3, -1.0] : [.1, .2], armB: holding ? [1.1, -1.0] : undefined,
      hold: holding ? (gg => { gg.fillStyle = C.gold[1]; gg.fillRect(-.12, -.2, .3, .16); gg.fillStyle = C.gold[0]; gg.fillRect(-.12, -.24, .3, .05); }) : null, smile: .7 }));
  }
  const pay = inOut(t, T(63.8), T(66.6), .3);
  P(iso, .2, -2.45, .25, who('clerk', { t, face: 1, armF: pay > 0 ? [lerp(.1, 1.6, pay), -.3] : [.2, .2], talk: pay * .7, smile: .7,
    hold: pay > 0 ? (gg => { gg.fillStyle = C.mint[1]; gg.fillRect(-.02, -.12, .28, .14); gg.fillStyle = '#FBF4E6'; gg.fillRect(.08, -.08, .08, .06); }) : null }), .6);
  iso.pop();
  // the dollar note flies back up the route
  const fly = seg(t, T(65.0), T(66.8));
  if (fly > 0 && fly < 1) {
    const a = [ST.I.x + .9, ST.I.y - 2.6, 2.2], b = [ST.C.x + 2, ST.C.y + 4, 2], u = eio(fly), p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), a[2] + Math.sin(Math.PI * u) * 6];
    iso.push(p[0], p[1], p[2], -2.3 + Math.sin(t * 6) * .2); iso.box(-.6, -.3, 0, 1.2, .6, .06, C.mint); iso.pop();
  }
}

// ---------------------------------------------------------------- S5 · the maths
const TAPE = [['$3,700 / oz', 68.9], ['× ₹92 per $', 73.9], ['÷ 31.1 g × 10', 76.4], ['= ₹1,10,000', 78.0], ['+ 15% DUTY', 80.8], ['= ₹1,26,000', 86.9]];
const LH = .62, TZ0 = 1.35;
function tapeN(t) { return TAPE.reduce((s, l) => s + eo(seg(t, T(l[1]), T(l[1]) + .4)), 0); }
function lineZ(i, n) { return TZ0 + .42 + (n - 1 - i) * LH; }
function maths(iso, t) {
  iso.push(ST.M.x, ST.M.y, 0);
  plinth(iso, 0, 0, 14, 11);
  // adding machine + paper roll
  iso.box(-5.4, -2.4, 0, 7.6, 2.6, 1.3, C.graphite, { decal: I => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { const x = -5.0 + c * .8, y = -2.0 + r * .7; I.poly([[x, y, 1.301], [x + .55, y, 1.301], [x + .55, y + .45, 1.301], [x, y + .45, 1.301]].map(v => I.L(...v)), c > 6 ? '#E9B8A8' : '#EDE7DC'); } } });
  iso.cyl(-5.3, -2.05, 1.6, .5, 7.4, tri('#FBF8F2', .1, .12), { axis: 'x', n: 18 });
  // the tape rises; each line prints at the slot and is pushed up
  const n = tapeN(t), top = TZ0 + .55 + n * LH;
  if (n > 0) {
    { const Wp = iso.w(-1.6, -1.25, TZ0); quad(iso, [[-5.6, -1.25, TZ0], [2.4, -1.25, TZ0], [2.4, -1.25, top], [-5.6, -1.25, top]], tri('#FFFDF7', .05, .1), { depth: Wp[0] + Wp[1] + Wp[2] + .2 }); }
    iso.cyl(-5.6, -1.55, top, .32, 8.0, tri('#FFFDF7', .05, .14), { axis: 'x', n: 14, bias: .1 });
    TAPE.forEach(([s, v], i) => {
      const tp = T(v) + .3; if (t < tp) return;
      const f = clamp(seg(t, tp, tp + .45)), len = s.length * .42 * f, z = lineZ(i, n) + .1;
      iso.line3([[-5.0, -1.22, z], [-5.0 + len, -1.22, z]], i === 5 ? '#9A3A24' : '#6B625C', i === 5 ? .2 : .13, { world: true, bias: 2, cap: 'butt' });
    });
    // the duty stamp: 6% → 15%
    if (t > T(83.2)) {
      const f = seg(t, T(83.2), T(83.45)), s = lerp(1.6, 1, eo(f)), z = lineZ(4, n) - .25;
      iso.push(.8, -1.2, z + .2, 0, s * .6);
      const rect = [[-.1, 0, -.55], [2.6, 0, -.55], [2.6, 0, .62], [-.1, 0, .62]];
      iso.line3([...rect, rect[0]], '#6B4A9A', Math.max(3, iso.cam.k * .07), { bias: 2.6 });
      iso.pop();
    }
  }
  // the clerk stamps
  const raise = inOut(t, T(82.4), T(83.25), .3), slam = inOut(t, T(83.25), T(84.4), .15);
  P(iso, 3.3, -.3, 0, who('clerk', { t, face: -1, armF: raise > 0 && slam <= 0 ? [lerp(.2, 2.6, raise), -.6] : slam > 0 ? [1.6, -.2] : [.2, .2],
    hold: (raise > 0 || slam > 0) ? (gg => { gg.fillStyle = '#6B4A35'; gg.fillRect(-.03, -.16, .06, .14); gg.fillStyle = C.duty[1]; gg.fillRect(-.1, -.02, .2, .06); }) : null,
    brow: raise * .6, talk: inOut(t, T(80.2), T(85.0)) * .5, smile: .6 }), .2);
  // the dollar ↔ rupee balance
  iso.push(3.8, 2.2, 0);
  iso.box(-.3, -.4, 0, .6, .8, .9, C.graphite);
  iso.box(-2.4, -.5, .9, 4.8, 1.0, .14, C.wood, { bias: .1 });
  const note = ph(t, T(73.6)), coins = Math.round(lerp(0, 12, clamp(seg(t, T(74.4), T(75.6)))) + lerp(0, 5, clamp(seg(t, T(94.4), T(95.6)))));
  if (note) { const f = popA(t, T(73.6)); iso.push(-1.4, 0, 1.06, 0, f); iso.box(-.75, -.4, 0, 1.5, .8, .1, C.mint, { bias: 1.5 }); iso.box(-.75, -.4, .1, 1.5, .8, .08, C.mint, { bias: 1.51 }); iso.pop(); }
  for (let i = 0; i < coins; i++) iso.cyl(1.4, 0, 1.06 + i * .13, .44, .11, C.steel, { n: 18, bias: i * .01 });
  iso.pop();
  iso.pop();
}

// ---------------------------------------------------------------- S6 · Zaveri Bazaar
const SHOPS_BACK = [[-7.1, 2.6, 2.8, '#E9B7A3', C.teal], [-4.3, 2.6, 3.2, '#CFE0D4', C.maroon], [1.9, 2.5, 2.9, '#F1D6A8', C.slate], [4.6, 2.6, 3.3, '#D9CBE6', C.coral]];
function zaveri(iso, t) {
  iso.push(ST.Z.x, ST.Z.y, 0);
  plinth(iso, 0, 0, 16, 12);
  for (const [x, w, h, wc, aw] of SHOPS_BACK) {
    iso.box(x, -5.4, 0, w, 2.8, h, tri(wc, .2, .18), { decal: I => { I.poly([[x + .35, -2.59, .15], [x + w - .35, -2.59, .15], [x + w - .35, -2.59, 1.9], [x + .35, -2.59, 1.9]].map(v => I.L(...v)), '#4B5D66'); } });
    for (let i = 0; i < 4; i++) { const a = x + i * w / 4, b = a + w / 4; quad(iso, [[a, -2.6, 2.3], [b, -2.6, 2.3], [b, -1.7, 1.95], [a, -1.7, 1.95]], i % 2 ? C.cream : aw, { bias: .2 }); }
  }
  // the association building, taller, in the middle
  iso.box(-1.6, -5.6, 0, 3.4, 3.0, 4.8, C.wall, { decal: I => gridOnFace(I, -1.4, 1.6, -2.59, 1.6, 4.5, 3, 2, '#7F93A8') });
  iso.box(-1.75, -2.65, 3.75, 3.7, .12, .7, C.navy);
  txt(iso, 'ASSOCIATION', -1.55, -2.52, 3.92, { size: .38, face: '#F3EBD6', bias: .3 });
  // the gate
  iso.box(-7.7, -2.2, 0, .5, .5, 3.9, C.terra); iso.box(-7.7, 1.8, 0, .5, .5, 3.9, C.terra);
  iso.box(-7.8, -2.4, 3.9, .7, 4.9, .8, C.terra);
  txt(iso, 'ZAVERI BAZAAR', -7.08, 2.2, 4.05, { plane: 'yz', size: .5, face: '#FBF0D8', weight: 700, bias: .3 });
  // front stalls (low)
  for (const [x, w] of [[-7.0, 2.4], [-4.2, 2.4], [2.4, 2.2], [5.0, 2.2]]) { iso.box(x, 3.4, 0, w, 1.6, 1.1, C.wood); quad(iso, [[x, 3.4, 1.9], [x + w, 3.4, 1.9], [x + w, 5.2, 1.5], [x, 5.2, 1.5]], C.maroon, { bias: .1 }); }
  // people in the lane
  for (let i = 0; i < 4; i++) { const u = ((t * .045 + i * .27) % 1), x = lerp(-6.5, 6.5, i % 2 ? u : 1 - u), y = -.9 + (i % 2) * 1.4;
    P(iso, x, y, 0, who(['trader', 'aunty', 'clerk', 'banker2'][i], { t, seed: i + 11, h: 1.9, face: i % 2 ? 1 : -1, walk: t * 8 + i, smile: .6 }), .2); }
  // the runner who carries the sheets
  const hand = inOut(t, T(103.2), T(105.4), .3);
  P(iso, 1.9, -1.4, 0, who('runner', { t, face: -1, armF: hand > 0 ? [lerp(.2, 2.2, hand), -.4] : [.2, .2], smile: .8, brow: hand * .5 }), .3);
  // AM and PM sheets
  for (const [lab, tv, x, sun] of [['AM', 102.8, -1.6, 1], ['PM', 103.2, .6, 0]]) {
    if (t < T(tv)) continue;
    const f = back(seg(t, T(tv), T(tv) + .5), 1.7), away = seg(t, T(105.0), T(105.8));
    if (away >= 1) continue;
    const z = lerp(2.4, 5.4, f) + Math.sin(t * 2 + x) * .1;
    iso.push(x, -2.2, z, 0, 1 - eo(away));
    iso.box(0, 0, 0, 1.9, .1, 2.2, C.cream, { bias: .2 });
    discY(iso, .95, .11, 1.5, .38, sun ? '#E9B23F' : '#3C5A86', { bias: .3 });
    if (!sun) discY(iso, 1.08, .12, 1.58, .3, '#FBF4E6', { bias: .35 });
    txt(iso, lab, .45, .12, .35, { size: .62, face: C.ink, bias: .4, weight: 700 });
    iso.pop();
  }
  iso.pop();
  // the sheets fly to three cities; each board shows a slightly different rate
  CITY.forEach((c, j) => {
    const tIn = T(104.8 + j * .25);
    iso.push(c.x, c.y, 0);
    const up = back(seg(t, tIn, tIn + .6), 1.6);
    if (t > tIn) {
      iso.push(0, 0, (1 - up) * -6);
      plinth(iso, 0, 0, 6, 5);
      iso.box(-2.4, -2.2, 0, 2.6, 2.0, 2.2, tri(['#F1D6A8', '#E9B7A3', '#CFE0D4'][j], .2, .18));
      iso.box(.6, -.4, .2, 1.9, .2, 1.5, C.chalk);
      iso.box(.7, -.5, 0, .2, .2, .3, C.wood); iso.box(2.3, -.5, 0, .2, .2, .3, C.wood);
      if (j === 1) { const tr = eio(seg(t, T(108.6), T(110.6))); iso.push(lerp(-6, -1.2, tr), lerp(5, 1.4, tr), 0, Math.atan2(-3.6, 4.8)); iso.box(-.9, -.4, .2, 1.8, .8, .9, C.slate); iso.box(.9, -.4, .2, .6, .8, .7, C.cream); iso.cyl(-.5, .4, .2, .2, .1, C.graphite, { axis: 'y' }); iso.cyl(.9, .4, .2, .2, .1, C.graphite, { axis: 'y' }); iso.pop(); }
      iso.pop();
    }
    iso.pop();
    // the sheet in flight
    const fl = seg(t, T(105.0 + j * .2), T(106.2 + j * .2));
    if (fl > 0 && fl < 1) { const a = [ST.Z.x + 1.0, ST.Z.y - 2.2, 5.2], b = [c.x + 1.5, c.y - .3, 2.0], u = eio(fl);
      iso.push(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u) + Math.sin(Math.PI * u) * 4, Math.sin(t * 5 + j) * .3); iso.box(-.4, -.05, 0, .8, .1, .95, C.cream); iso.pop(); }
  });
}

// ---------------------------------------------------------------- screen-space overlays
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function cubeChip(g, x, y, s, c) { const t3 = tri(c); const p = (a, b, z) => [x + (a - b) * C30 * s, y + ((a + b) * S30 - z) * s];
  const f = (pts, col) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...p(...q)) : g.moveTo(...p(...q))); g.closePath(); g.fillStyle = col; g.fill(); };
  f([[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], t3[1]); f([[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], t3[2]); f([[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], t3[0]); }
function card(g, x, y, w, h, a, o = {}) {
  g.save(); g.globalAlpha = a;
  g.fillStyle = 'rgba(46,37,34,.10)'; roundRect(g, x + 5, y + 7, w, h, 14); g.fill();
  g.fillStyle = o.fill || '#FFF9EE'; roundRect(g, x, y, w, h, 14); g.fill();
  g.strokeStyle = C.ink; g.lineWidth = 2.5; roundRect(g, x, y, w, h, 14); g.stroke();
  g.restore();
}
// rich text: **word** in the highlight colour; returns width
function richLine(g, s, x, y, size, color, hi, measureOnly) {
  const parts = s.split('**'); let w = 0;
  for (let i = 0; i < parts.length; i++) { g.font = `${i % 2 ? 700 : 600} ${size}px ${FONT}`; const pw = g.measureText(parts[i]).width; if (!measureOnly) { g.fillStyle = i % 2 ? hi : color; g.fillText(parts[i], x + w, y); } w += pw; }
  return w;
}
function wrap(g, s, size, maxW) {
  const words = s.split(' '); const lines = []; let cur = '';
  for (const wd of words) { const tr = cur ? cur + ' ' + wd : wd; const open = (tr.split('**').length - 1) % 2; if (richLine(g, tr.replace(/\*\*/g, ''), 0, 0, size, '', '', true) > maxW && cur) { lines.push(cur); cur = wd; } else cur = tr; }
  lines.push(cur);
  // keep **…** pairs balanced per line
  for (let i = 0; i < lines.length; i++) { if ((lines[i].split('**').length - 1) % 2) { lines[i] += '**'; if (lines[i + 1] !== undefined) lines[i + 1] = '**' + lines[i + 1]; } }
  return lines;
}
function subtitle(g, t) {
  const s = SUBS.find(c => t >= c.t0 && t < c.t1); if (!s) return;
  const a = Math.min(eo(seg(t, s.t0, s.t0 + .25)), 1 - ss(seg(t, s.t1 - .12, s.t1)) * (SUBS[SUBS.length - 1] === s ? 0 : 1));
  const size = 46, maxW = 820, lines = wrap(g, s.text, size, maxW);
  const lw = Math.max(...lines.map(l => richLine(g, l.replace(/\*\*/g, ''), 0, 0, size, '', '', true)));
  const w = lw + 110, h = lines.length * 60 + 40, x = (W - w) / 2, y = 1500 - h;
  const draw = eo(seg(t, s.t0, s.t0 + .3));
  card(g, x, y, w, h, a);
  g.save(); g.globalAlpha = a; cubeChip(g, x + 34, y + h / 2 - 6, 15, '#E0A531'); g.restore();
  g.save(); g.globalAlpha = a; g.beginPath(); g.rect(x, y, 70 + (w - 70) * draw, h); g.clip(); g.textBaseline = 'middle';
  lines.forEach((l, i) => richLine(g, l, x + 76, y + 20 + 30 + i * 60, size, C.ink, HI));
  g.restore();
}
const HEADS = [[0, 11.9, 'WHO SETS THIS?'], [11.9, 37.3, 'LONDON · NEW YORK · SHANGHAI'], [37.3, 52.6, 'NO ONE · EVERYONE'], [52.6, 66.9, '99% IMPORTED'],
  [66.9, 98.0, '$ → ₹ → DUTY'], [98.0, 114.5, 'AM · PM RATE'], [114.5, 126.6, '22K + MAKING + GST'], [126.6, 999, 'LONDON + DOLLAR + DUTY']];
function headline(g, t) {
  const v = t - LEAD; const h = HEADS.find(x => v >= x[0] && v < x[1]); if (!h) return;
  const a = Math.min(eo(seg(v, h[0] + .1, h[0] + .45)), h[1] > 900 ? 1 : 1 - ss(seg(v, h[1] - .25, h[1])));
  let fs = 44; g.save(); g.letterSpacing = '5px'; let tw; for (;;) { g.font = `600 ${fs}px ${FONT}`; tw = g.measureText(h[2]).width; if (tw + 120 <= 940 || fs <= 30) break; fs -= 2; } g.restore();
  const w = tw + 120, x = (W - w) / 2, y = 330 - (1 - a) * 20;
  card(g, x, y, w, 84, a, { fill: '#FFF6E6' }); g.save(); g.globalAlpha = a; cubeChip(g, x + 36, y + 36, 16, '#E0A531'); g.restore();
  g.save(); g.globalAlpha = a; g.beginPath(); g.rect(x, y, 70 + (w - 70) * eo(seg(v, h[0] + .2, h[0] + .7)), 84); g.clip();
  g.font = `600 ${fs}px ${FONT}`; g.letterSpacing = '5px'; g.fillStyle = C.ink; g.textBaseline = 'middle'; g.fillText(h[2], x + 80, y + 45); g.restore();
}
function chip(g, t, t0, t1, x, y, label, color, o = {}) {
  if (t < t0 || t > t1) return;
  const a = inOut(t, t0, t1, .3), s = back(seg(t, t0, t0 + .4), 2);
  g.save(); g.font = `700 ${o.size || 36}px ${FONT}`; g.letterSpacing = '2px'; const tw = g.measureText(label).width; g.restore();
  const w = tw + 84, h = (o.size || 36) + 34;
  g.save(); g.translate(x, y); g.scale(s, s); g.translate(-w / 2, -h / 2);
  card(g, 0, 0, w, h, a); g.save(); g.globalAlpha = a; cubeChip(g, 28, h / 2 - 6, 12, color); g.restore();
  g.save(); g.globalAlpha = a; g.font = `700 ${o.size || 36}px ${FONT}`; g.letterSpacing = '2px'; g.fillStyle = C.ink; g.textBaseline = 'middle'; g.fillText(label, 60, h / 2 + 2); g.restore();
  if (o.cross) { const c = ss(seg(t, t0 + .35, t0 + .6)); if (c > 0) { g.strokeStyle = '#C2453A'; g.lineWidth = 6; g.lineCap = 'round'; g.globalAlpha = a; g.beginPath(); g.moveTo(16, h / 2 + 2); g.lineTo(16 + (w - 32) * c, h / 2 + 2); g.stroke(); } }
  g.restore();
}
const scr = (iso, x, y, z) => iso.P(x, y, z);
function pins(g, iso, t) {
  const L = ST.L, pinA = (t0, t1) => t > t0 && t < t1 ? Math.min(seg(t, t0, t0 + 1.0), 1 - ss(seg(t, t1 - .3, t1))) : 0;
  const pp = (wx, wy, wz, a, o) => { if (a <= 0) return; const p = iso.P(wx, wy, wz); if (p[0] < -200 || p[0] > W + 200 || p[1] < 0 || p[1] > H) return; pin(iso, wx, wy, wz, Object.assign({ a, ts: 34, ns: 52, up: 120, len: 50 }, o)); };
  // S2 markets
  pp(L.x - 3, L.y - 1, 3.6, pinA(T(26.0), T(31.0)), { title: 'BUY', dir: -1, up: 140, dot: C.teal[1] });
  pp(L.x + 3, L.y - 1, 3.6, pinA(T(27.6), T(31.0)), { title: 'SELL', dir: 1, up: 140, dot: C.coral[1] });
  // S3
  pp(ST.C.x, ST.C.y + 1.5, 1.6, pinA(T(41.2), T(44.4)), { title: 'LAKHON LOG', dir: 1, up: 220 });
  // S4 India
  const I = ST.I;
  pp(I.x - 5, I.y - 4.4, .3, pinA(T(56.2), T(61.6)), { title: 'BAHAR SE', num: '99%+', dir: -1, up: 300, len: 40 });
  pp(I.x - 2.6, I.y - 2.4, .2, pinA(T(58.8), T(61.6)), { title: 'DESH KI KHAAN', dir: 1, up: 200, dot: C.terra[1] });
  pp(I.x - .6, I.y + 3.5, .9, pinA(T(60.1), T(62.0)), { title: 'SAAL MEIN', num: '1–2 t', dir: 1, up: 160 });
  // S5 maths
  const M = ST.M, n = tapeN(t);
  // S6 cities
  CITY.forEach((c, j) => pp(c.x + 1.5, c.y - .3, 1.7, pinA(T(106.4 + j * .3), T(114.4)), { title: ['SHEHAR A', 'SHEHAR B', 'SHEHAR C'][j], num: ['₹1,27,650', '₹1,27,400', '₹1,27,900'][j], dir: j === 0 ? -1 : 1, up: [150, 120, 90][j], len: 30, ns: 42 }));
  // S7 shop
  const S = ST.S;
  pp(S.x - 2.75, S.y - 2.65, 1.75, pinA(T(116.3), T(126.2)), { title: '22K = 91.6% SONA', dir: -1, up: 230, len: 30 });
}
// upright place labels: a map-label card on a leader, so every board and building is named in plain type
function tag(g, iso, wx, wy, wz, title, a, color, o = {}) {
  if (a <= 0) return;
  const p = iso.P(wx, wy, wz); if (p[0] < -100 || p[0] > W + 100 || p[1] < 120 || p[1] > H) return;
  const fs = o.size || 36, sub = o.sub;
  g.save(); g.font = `700 ${fs}px ${FONT}`; g.letterSpacing = '3px'; const tw = g.measureText(title).width;
  g.font = `600 ${Math.round(fs * .62)}px ${FONT}`; g.letterSpacing = '1px'; const sw = sub ? g.measureText(sub).width : 0; g.restore();
  const w = Math.max(tw, sw) + 82, h = sub ? fs + 54 : fs + 30;
  const up = o.up ?? 90, cx = clamp(p[0] + (o.dx || 0), 70 + w / 2, 1010 - w / 2), cy = Math.max(430 + h / 2, p[1] - up - h / 2);
  const e = eo(a), s = back(clamp(a * 1.4), 1.8);
  g.save(); g.globalAlpha = Math.min(1, a * 1.5);
  g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(lerp(p[0], cx, e), lerp(p[1], cy + h / 2, e)); g.stroke();
  g.beginPath(); g.arc(p[0], p[1], 7, 0, TAU); g.fillStyle = '#FFF9EE'; g.fill(); g.stroke();
  g.translate(cx, cy); g.scale(s, s); g.translate(-w / 2, -h / 2);
  card(g, 0, 0, w, h, 1, { fill: '#FFF9EE' });
  cubeChip(g, 30, (sub ? fs * .62 : h / 2) - 4, 13, color);
  g.fillStyle = C.ink; g.textBaseline = 'middle'; g.font = `700 ${fs}px ${FONT}`; g.letterSpacing = '3px'; g.fillText(title, 58, sub ? fs * .66 + 4 : h / 2 + 2);
  if (sub) { g.font = `600 ${Math.round(fs * .62)}px ${FONT}`; g.letterSpacing = '1px'; g.fillStyle = '#7A6B5E'; g.fillText(sub, 58, fs + 26); }
  g.restore();
}
function tags(g, iso, t) {
  const A = (v0, v1) => t > T(v0) && t < T(v1) ? Math.min(seg(t, T(v0), T(v0) + .5), 1 - ss(seg(t, T(v1) - .3, T(v1)))) : 0;
  const S = ST.S, L = ST.L, I = ST.I, Z = ST.Z, CH = ST.C;
  tag(g, iso, S.x - .4, S.y - .5, 2.8, "JEWELLER'S SHOP", A(0.3, 4.6), '#9E3B3B', { up: 40, dx: 300 });
  tag(g, iso, L.x - .5, L.y - .5, 6.4, 'LONDON', A(14.4, 20.6), '#5B7FA6', { up: 120, size: 40, sub: 'sabse bada bazaar' });
  tag(g, iso, NY.x - 1, NY.y - 1, 8.6, 'NEW YORK', A(15.8, 19.2), '#5B7FA6', { up: 70 });
  tag(g, iso, SH.x - 1, SH.y - 2, 10.4, 'SHANGHAI', A(16.6, 19.2), '#5B7FA6', { up: 70 });
  tag(g, iso, L.x, L.y - 4.4, 5.0, 'LONDON AUCTION HALL', A(21.0, 24.4), '#5B7FA6', { up: 70, dx: 60, sub: 'roz 2 baar auction: 10:30 · 3:00' });
  tag(g, iso, L.x - 3.4, L.y + 1.3, 2.3, 'BANKS', A(24.4, 26.0), '#2E3F5C', { up: 120, sub: 'kharidne-bechne wale' });
  tag(g, iso, CH.x, CH.y - 5, 8.4, 'WORLD GOLD PRICE', A(37.6, 44.4), '#E0A531', { up: 60, sub: '$ per ounce' });
  tag(g, iso, I.x - 1, I.y - 1, 1.0, 'INDIA', A(55.4, 58.6), '#C8643C', { up: 330, size: 44, dx: 60 });
  tag(g, iso, I.x + 5.6, I.y + 4, .1, 'AIRPORT', A(55.8, 58.4), '#9CA0A8', { up: 80 });
  tag(g, iso, I.x - 5, I.y + 3.6, 2.4, 'GOLD MINE', A(58.8, 62.2), '#C8643C', { up: 110, sub: 'desh ki khaan' });
  tag(g, iso, I.x + .7, I.y - 5.2, 4.2, 'BANK', A(61.8, 66.6), '#2E3F5C', { up: 110, sub: 'chune hue banks hi import karte' });
  tag(g, iso, Z.x - 7.4, Z.y, 4.7, 'ZAVERI BAZAAR', A(98.8, 102.6), '#C8643C', { up: 60, sub: 'Mumbai ka sona bazaar' });
  tag(g, iso, Z.x + .1, Z.y - 4.1, 4.8, "JEWELLERS' ASSOCIATION", A(100.8, 102.8), '#2E3F5C', { up: 60, size: 32 });
  tag(g, iso, S.x - 2.5, S.y - 3.0, 3.0, "JEWELLER'S SHOP", A(114.6, 116.2), '#9E3B3B', { up: 90 });
}
// the maths as an upright card above the adding machine (the machine prints the same lines as ink on its tape)
function calcCard(g, iso, t) {
  const a = inOut(t, T(68.6), T(92.4), .4); if (a <= 0) return;
  const M = ST.M, x = 150, y = 440, w = 780, rh = 70, top = 84;
  const rows = [
    ['London rate', '$3,700 / oz', 68.9], ['dollar rate', '× ₹92', 73.9], ['1 oz = 31.1 g → 10 g', '÷ 31.1 × 10', 76.4],
    ['import se pehle', '= ₹1,10,000', 78.0, 'line'], ['import duty', '+ 15%', 80.8, 'duty'], ['10 g · 24K', '= ₹1,26,000', 86.9, 'total'],
  ];
  const n = rows.filter(r => t >= T(r[2])).length, h = top + Math.max(1, n) * rh + (t > T(89.7) ? 52 : 22);
  const hh = lerp(h, h, 1);
  // leader from the card to the paper tape
  const an = iso.P(M.x - 1.6, M.y - 1.22, TZ0 + .55 + tapeN(t) * LH);
  g.save(); g.globalAlpha = a; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(an[0], an[1]); g.lineTo(clamp(an[0], x + 40, x + w - 40), y + hh); g.stroke();
  g.beginPath(); g.arc(an[0], an[1], 7, 0, TAU); g.fillStyle = '#FFF9EE'; g.fill(); g.stroke(); g.restore();
  card(g, x, y, w, hh * eo(a), a, { fill: '#FFFDF6' });
  g.save(); g.globalAlpha = a; g.beginPath(); g.rect(x, y, w, hh * eo(a)); g.clip();
  g.save(); cubeChip(g, x + 34, y + 38, 14, '#E0A531'); g.restore();
  g.fillStyle = C.ink; g.textBaseline = 'middle'; g.font = `700 32px ${FONT}`; g.letterSpacing = '4px'; g.fillText('HISAAB · 10 g SONA', x + 62, y + 44); g.letterSpacing = '0px';
  g.strokeStyle = 'rgba(46,37,34,.25)'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(x + 26, y + 76); g.lineTo(x + w - 26, y + 76); g.stroke(); g.setLineDash([]);
  rows.forEach(([lab, val, tv, kind], i) => {
    if (t < T(tv)) return;
    const f = eo(seg(t, T(tv), T(tv) + .35)), ry = y + top + i * rh + rh / 2, ch = Math.ceil(clamp(seg(t, T(tv) + .1, T(tv) + .55)) * val.length);
    g.save(); g.globalAlpha = a * f;
    if (kind === 'line' || kind === 'total') { g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w - 330, ry - rh / 2 + 4); g.lineTo(x + w - 30, ry - rh / 2 + 4); g.stroke(); }
    g.font = `500 30px ${FONT}`; g.fillStyle = '#7A6B5E'; g.textAlign = 'left'; g.fillText(lab, x + 34 + (1 - f) * 16, ry);
    const col = kind === 'duty' ? '#6B4A9A' : kind === 'total' ? '#9A3A24' : C.ink;
    g.font = `${kind === 'total' ? 700 : 600} ${kind === 'total' ? 48 : 42}px ${FONT}`; g.fillStyle = col; g.textAlign = 'right'; g.fillText(val.slice(0, ch), x + w - 34, ry + 2);
    if (kind === 'duty' && t > T(83.2)) { // the duty stamp: 6% → 15% from May 2026 (upright)
      const sf = seg(t, T(83.2), T(83.45)), sc = lerp(1.5, 1, eo(sf));
      g.save(); g.globalAlpha = a * Math.min(1, sf * 3); g.translate(x + 420, ry); g.scale(sc, sc);
      g.font = `700 26px ${FONT}`; const sw = g.measureText('MAY 2026: 6% → 15%').width + 36;
      g.strokeStyle = '#6B4A9A'; g.lineWidth = 3.5; roundRect(g, -sw / 2, -24, sw, 48, 8); g.stroke();
      g.fillStyle = '#6B4A9A'; g.textAlign = 'center'; g.fillText('MAY 2026: 6% → 15%', 0, 2); g.restore();
    }
    if (kind === 'total' && t > T(88.2)) { // ring + note: about the 24K bazaar rate
      const rf = eo(seg(t, T(88.2), T(88.8)));
      g.strokeStyle = HI; g.lineWidth = 4; g.beginPath(); g.ellipse(x + w - 150, ry + 2, 150, 40, 0, -Math.PI / 2, -Math.PI / 2 + TAU * rf); g.stroke();
      if (t > T(89.8)) { g.globalAlpha = a * eo(seg(t, T(89.8), T(90.2))); g.font = `700 28px ${FONT}`; g.fillStyle = HI; g.textAlign = 'left'; g.fillText('≈ 24K bazaar rate', x + 34, ry + 34); }
    }
    g.restore();
  });
  g.restore();
}
function receipt(g, iso, t) {   // S7: the bill as a callout card anchored on the bill paper
  const a = inOut(t, T(116.3), T(126.4), .35); if (a <= 0) return;
  const S = ST.S, an = iso.P(S.x - 1.1, S.y - 2.65, 1.56);
  const x = 610, y = 560, w = 400, h = 330;
  g.save(); g.strokeStyle = C.ink; g.lineWidth = 2; g.globalAlpha = a; g.beginPath(); g.moveTo(an[0], an[1]); g.lineTo(lerp(an[0], x, eo(a)), lerp(an[1], y + h, eo(a))); g.stroke();
  g.beginPath(); g.arc(an[0], an[1], 7, 0, TAU); g.fillStyle = C.paper; g.fill(); g.stroke(); g.restore();
  card(g, x, y, w, h * eo(a), a, { fill: '#FFFDF6' });
  g.save(); g.globalAlpha = a; g.beginPath(); g.rect(x, y, w, h * eo(a)); g.clip();
  g.fillStyle = C.ink; g.textBaseline = 'middle'; g.font = `700 30px ${FONT}`; g.letterSpacing = '3px'; g.fillText('BILL', x + 28, y + 40); g.letterSpacing = '0px';
  g.strokeStyle = 'rgba(46,37,34,.25)'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(x + 24, y + 70); g.lineTo(x + w - 24, y + 70); g.stroke(); g.setLineDash([]);
  const row = (t0, yy, s1, col) => { const f = eo(seg(t, t0, t0 + .35)); if (f <= 0) return; g.save(); g.globalAlpha = a * f; g.font = `600 34px ${FONT}`; g.fillStyle = col || C.ink; g.fillText(s1, x + 28 + (1 - f) * 20, yy); g.restore(); };
  row(T(116.4), y + 112, '22K sona');
  row(T(119.6), y + 180, '+ Making');
  if (t > T(120.4)) { // the 8–25% slider
    const f = eo(seg(t, T(120.4), T(120.8))), k = lerp(0, 1, eio(seg(t, T(122.0), T(123.0)))) * (1 - .45 * eio(seg(t, T(123.2), T(124.0))));
    const bx = x + 40, bw = w - 80, by = y + 228;
    g.save(); g.globalAlpha = a * f; g.lineCap = 'round'; g.strokeStyle = '#E3D7C2'; g.lineWidth = 10; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bw, by); g.stroke();
    g.strokeStyle = HI; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bw * k, by); g.stroke();
    g.beginPath(); g.arc(bx + bw * k, by, 14, 0, TAU); g.fillStyle = '#FFF'; g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke();
    g.font = `600 24px ${FONT}`; g.fillStyle = C.ink; g.fillText('8%', bx - 8, by + 32); g.textAlign = 'right'; g.fillText('25%', bx + bw + 10, by + 32); g.restore();
  }
  row(T(125.0), y + 296, '+ GST 3% (poora bill)', '#6B4A9A');
  g.restore();
}
function equation(g, iso, t) {   // S8: labels over the three blocks, then the arrow to the board
  const S = ST.S, L = [[-5.5, 'LONDON', 129.9], [-3.1, 'DOLLAR', 131.3], [-.7, 'DUTY', 132.8]];
  L.forEach(([x, s, tv], i) => {
    const f = eo(seg(t, T(tv), T(tv) + .4)); if (f <= 0) return;
    const p = iso.P(S.x + x, S.y + 2.5, 1.5);
    g.save(); g.globalAlpha = f; haloText(g, s, p[0], p[1] - 24 - (1 - f) * 16, { font: `700 34px ${FONT}`, align: 'center', track: 2, hw: 9 });
    if (i < 2) { const q = iso.P(S.x + x + 1.2, S.y + 3.4, .7); haloText(g, '+', q[0], q[1] + 10, { font: `700 44px ${FONT}`, align: 'center', hw: 9, color: HI }); }
    g.restore();
  });
  if (t > T(133.6)) { const f = eo(seg(t, T(133.6), T(134.3))); const a = iso.P(S.x + .4, S.y + 2.5, .7), b = iso.P(S.x + 1.6, S.y + 1.7, 1.4);
    g.save(); g.strokeStyle = HI; g.lineWidth = 5; g.setLineDash([12, 9]); g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); g.stroke(); g.restore();
    ring(g, iso.P(S.x + 3.7, S.y + 1.6, 2.0)[0], iso.P(S.x + 3.7, S.y + 1.6, 2.0)[1], 150, f, t, f > .9 ? 'RATE' : null, { color: HI, ts: 32 }); }
}
function huidInset(g, iso, t) {
  const a = inOut(t, T(135.0), T(139.3), .4); if (a <= 0) return;
  const S = ST.S, an = iso.P(S.x - 2.75, S.y - 2.65, 1.7);
  inset(iso, an[0], an[1], 540, 760, 215, Math.min(1, seg(t, T(135.0), T(135.9))) * (a < 1 && t > T(138) ? a : 1), (gg, cx, cy, R) => {
    gg.fillStyle = '#7E2F33'; gg.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    gg.save(); gg.translate(cx, cy + R * .15); gg.scale(1, .55);
    gg.beginPath(); gg.arc(0, 0, R * .78, 0, TAU); gg.arc(0, 0, R * .5, 0, TAU, true); gg.fillStyle = C.gold[2]; gg.fill('evenodd');
    gg.translate(0, -R * .22); gg.beginPath(); gg.arc(0, 0, R * .78, 0, TAU); gg.arc(0, 0, R * .5, 0, TAU, true); gg.fillStyle = C.gold[1]; gg.fill('evenodd'); gg.restore();
    gg.save(); gg.translate(cx, cy - R * .02); gg.fillStyle = '#5A3A10'; gg.textAlign = 'center'; gg.textBaseline = 'middle';
    gg.font = `700 ${R * .2}px ${FONT}`; gg.fillText('22K916', -R * .02, R * .4);
    gg.restore();
    gg.save(); gg.fillStyle = 'rgba(255,249,238,.95)'; roundRect(gg, cx - R * .7, cy - R * .62, R * 1.4, R * .36, 12); gg.fill(); gg.strokeStyle = C.ink; gg.lineWidth = 2.5; gg.stroke();
    gg.fillStyle = C.ink; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.font = `700 ${R * .16}px ${FONT}`; gg.fillText('HUID · 6 akshar', cx, cy - R * .44); gg.restore();
  });
}
function ounceInset(g, iso, t) {
  const a = inOut(t, T(33.6), T(37.4), .4); if (a <= 0) return;
  const L = ST.L, an = iso.P(L.x + 2.5, L.y - 1.0, 5.85);
  inset(iso, an[0], an[1], 770, 1120, 175, Math.min(1, seg(t, T(33.6), T(34.5))) * (t > T(36.5) ? a : 1), (gg, cx, cy, R) => {
    gg.fillStyle = '#F6EEDD'; gg.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    gg.save(); gg.translate(cx - R * .25, cy - R * .12);
    gg.beginPath(); gg.ellipse(0, R * .12, R * .42, R * .2, 0, 0, TAU); gg.fillStyle = C.gold[2]; gg.fill();
    gg.beginPath(); gg.ellipse(0, 0, R * .42, R * .2, 0, 0, TAU); gg.fillStyle = C.gold[0]; gg.fill();
    gg.beginPath(); gg.ellipse(0, 0, R * .32, R * .14, 0, 0, TAU); gg.strokeStyle = C.gold[2]; gg.lineWidth = 3; gg.stroke();
    gg.fillStyle = C.ink; gg.font = `700 ${R * .22}px ${FONT}`; gg.textAlign = 'center'; gg.fillText('1 oz', 0, -R * .32); gg.restore();
    gg.fillStyle = HI; gg.font = `700 ${R * .3}px ${FONT}`; gg.textAlign = 'center'; gg.fillText('≈ 31 g', cx + R * .02, cy + R * .58);
    gg.strokeStyle = C.ink; gg.lineWidth = 3; gg.beginPath(); gg.moveTo(cx + R * .25, cy - R * .12); gg.lineTo(cx + R * .55, cy - R * .12); gg.stroke();
    gg.beginPath(); gg.moveTo(cx + R * .48, cy - R * .2); gg.lineTo(cx + R * .56, cy - R * .12); gg.lineTo(cx + R * .48, cy - R * .04); gg.stroke();
  });
}
function bubble(g, x, y, s, a) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = `700 36px ${FONT}`; const w = g.measureText(s).width + 50, h = 64;
  g.fillStyle = '#FFFDF6'; roundRect(g, x - w / 2, y - h, w, h, 30); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2.5; g.stroke();
  g.beginPath(); g.moveTo(x - 14, y - 2); g.lineTo(x - 30, y + 22); g.lineTo(x + 6, y - 2); g.closePath(); g.fillStyle = '#FFFDF6'; g.fill(); g.stroke();
  g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y - h / 2 + 2); g.restore(); }

// ---------------------------------------------------------------- render
let ISO = null;
export function render(g, t) {
  if (!ISO) ISO = new Iso(g, W, VIEW_H);
  const iso = ISO; iso.g = g; iso.cam = camAt(t); iso.desat = 0; iso.keep = false; iso.alpha = 1;
  background(g, iso, t);
  const near = (s, r = 26) => { const d = Math.hypot(iso.cam.x - s.x, iso.cam.y - s.y); return d < 560 / iso.cam.k + r; };
  routes(iso, t);
  if (near(ST.S)) shop(iso, t);
  if (near(ST.L, 40)) london(iso, t);
  if (near(ST.C)) chart(iso, t);
  if (near(ST.I) || (t > T(52) && t < T(57))) india(iso, t);
  if (near(ST.M)) maths(iso, t);
  if (near(ST.Z, 40)) zaveri(iso, t);
  iso.flush();
  // overlays (screen space)
  pins(g, iso, t);
  tags(g, iso, t);
  calcCard(g, iso, t);
  ounceInset(g, iso, t);
  receipt(g, iso, t);
  equation(g, iso, t);
  huidInset(g, iso, t);
  // S1 chips
  chip(g, t, T(7.35), T(11.7), 300, 560, 'SUNAR', '#9E3B3B', { cross: 1 });
  chip(g, t, T(8.5), T(11.7), 760, 560, 'SARKAR', '#7A5CA6', { cross: 1 });
  chip(g, t, T(10.6), T(11.7), 540, 670, 'KOI EK AADMI', '#5B7FA6', { cross: 1 });
  // S3 chips
  chip(g, t, T(45.6), T(48.6), 540, 520, 'DARR ↑  →  GOLD ↑', '#2F8F83');
  chip(g, t, T(49.4), T(52.6), 540, 520, 'US RATE ↑  →  GOLD ↓ (aksar)', '#D9604A', { size: 32 });
  // S5 chips
  chip(g, t, T(93.2), T(98.0), 540, 520, 'LONDON $: SAME', '#5B7FA6');
  chip(g, t, T(94.8), T(98.0), 540, 610, '₹ GIRA  →  ZYAADA ₹', '#B9C0C8');
  chip(g, t, T(96.8), T(98.0), 540, 700, 'SONA MEHENGA ↑', '#E0A531');
  // S6 chip
  chip(g, t, T(110.2), T(114.4), 540, 520, '+ TRANSPORT  + MARGIN', '#5B7FA6');
  // S8 bargaining
  if (t > T(139.4)) { const p = iso.P(ST.S.x - 2.3, ST.S.y - 1.55, 2.5); bubble(g, p[0] + 40, p[1] - 30, 'MAKING ↓ ?', eo(seg(t, T(139.6), T(140.0)))); }
  headline(g, t);
  subtitle(g, t);
}

// ---------------------------------------------------------------- sound events (film time)
export function events() {
  const ev = [], E = (v, type, o = {}) => ev.push(Object.assign({ t: +T(v).toFixed(3), type }, o)), F = (t, type, o = {}) => ev.push(Object.assign({ t: +t.toFixed(3), type }, o));
  // chalk: rub then write
  E(1.0, 'rub', { d: 1.0 }); for (let i = 0; i < RATE_NEW.length; i++) E(2.2 + i * 1.7 / RATE_NEW.length, 'chalk');
  E(4.8, 'pop', { v: 1.2 });
  E(7.35, 'pop'); E(8.5, 'pop'); E(10.6, 'pop');
  E(14.0, 'thump', { v: .8 }); E(15.6, 'thump', { v: .6 }); E(16.4, 'thump', { v: .6 });
  E(14.6, 'tick'); E(15.9, 'tick'); E(16.7, 'tick'); E(18.5, 'pop');
  E(20.7, 'paper', { d: .4 });
  for (let i = 0; i < 8; i++) { E(25.6 + i * 1.4 / 8, 'tick'); E(27.4 + i * .8 / 8, 'tick'); }
  for (const r of ROUNDS.slice(1)) E(r[0], 'click');
  E(31.85 - .5, 'thump'); E(32.85, 'stamp');
  E(37.6, 'pop', { v: 1.1 });
  for (let i = 0; i < CROWD.length; i++) F(crowdTime(i), 'tick', { v: .7 });
  E(44.5, 'rumble', { d: 1.6 }); E(49.4, 'click'); E(50.55, 'thump', { v: 1.2 });
  for (let i = 0; i < 99; i++) F(T(54.4) + Math.floor(i / 10) * .21 + (i % 10) * .018, 'tick', { v: .35 });
  E(55.6, 'thump', { v: .7 }); E(58.6, 'pop'); E(59.2, 'roll', { d: 1.2 }); E(63.5, 'thump', { v: .6 }); E(64.0, 'paper', { d: .3 });
  for (const [, v] of TAPE) E(v, 'print', { d: .45 });
  E(73.6, 'pop'); for (let i = 0; i < 12; i++) E(74.4 + i * .1, 'plop', { v: .6 }); for (let i = 0; i < 5; i++) E(94.4 + i * .24, 'plop', { v: .6 });
  E(83.25, 'stamp', { v: 1.2 }); E(88.3, 'pop'); E(83.0, 'pop', { v: .7 }); E(93.2, 'pop', { v: .7 }); E(94.8, 'pop', { v: .7 }); E(96.8, 'pop', { v: .7 });
  E(102.8, 'paper', { d: .3 }); E(103.2, 'paper', { d: .3 }); for (let j = 0; j < 3; j++) { E(104.8 + j * .25, 'thump', { v: .5 }); E(106.4 + j * .3, 'pop', { v: .8 }); }
  E(108.6, 'roll', { d: 2.0 }); E(110.2, 'pop');
  E(115.0, 'paper', { d: .4 }); E(115.6, 'plop'); E(116.4, 'card'); E(119.6, 'card'); E(125.0, 'card');
  E(129.6, 'thump'); E(131.0, 'thump'); E(132.5, 'thump'); E(133.6, 'pop', { v: 1.1 });
  E(135.0, 'pop'); E(139.6, 'pop', { v: .8 });
  return ev.sort((a, b) => a.t - b.t);
}
