// The Car Buying Map: Transit Map style (Lemo-Opuscar), 1080x1920 reel.
// Seven coloured lines run from the SHOWROOM hub to the KAM BILL hub; a cartoon car draws each line as the VO
// describes the route, pop-up paper characters stand at each line's first station, and the reel ends on the whole
// network plus a Hinglish follow line printed on the sheet. render(t) is a pure function of t.
// Camera, paper pass and line geometry follow the Transit Map demo's techniques (gl.js, rounded(), basis()).
(function () {
'use strict';
// ------------------------------------------------------------ basics
const FPS = 60, SW = 1080, SH = 1920, G = 100, DEG = Math.PI / 180;
const FOCAL = 960 / Math.tan(16 * DEG);          // 32° vertical field of view on a 1920-tall frame
const LEAD = 0.4, VO_END = 141.04, DUR = 146.6;  // film time = VO time + LEAD
const INK = '#1B1C1E', GREY = '#4A4740', PAPER = '#F2EEE5', RED = '#E3002B';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, f) => a + (b - a) * f;
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const back = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const F = (w, px) => `${w} ${px}px Inter`;
const rgbOf = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const rgba = (c, a) => `rgba(${rgbOf(c).join(',')},${a})`;

// ------------------------------------------------------------ network (G units; y grows south)
const HUB_Y = 6, KAM_Y = 40, STUB = .6;
const LINES = [
  { n: 1, name: 'CSD', plate: 'ROUTE 1 · CSD', color: '#5E8C1F', zone: 'FAUJI', who: 'fauji', stamp: ['GST ≈ HALF', 17.6],
    st: [[15, 'Fauji Canteen'], [19, 'GST ≈ aadha'], [23, 'Badi car: lakhon tak'], [27, 'Rank ke hisaab limit'], [31, 'Kuch saal mein 1 baar']],
    keys: [10.0, 13.2, 17.6, 20.3, 23.7, 26.4, 28.4] },
  { n: 2, name: 'LEASE', plate: 'ROUTE 2 · COMPANY LEASE', color: '#1E6FD9', zone: 'NAUKRI', who: 'office', stamp: ['PRE-TAX RENT', 33.0],
    st: [[13, 'Company Lease'], [19, 'Kiraya pre-tax'], [24, 'Insurance + Service'], [29, 'Upar slab, zyada bachat'], [33, 'HR se poochho']],
    keys: [28.6, 30.9, 33.0, 36.4, 39.2, 42.3, 45.5] },
  { n: 3, name: 'DEC', plate: 'ROUTE 3 · YEAR-END STOCK', color: '#F07C00', zone: 'SABKE LIYE', who: 'dealer', stamp: ['BIGGEST DISCOUNT', 50.5],
    st: [[11, 'December Stock'], [17, 'Sabse bada discount'], [25, 'RC: Mfg saal'], [33, 'Discount > resale loss']],
    keys: [45.9, 47.6, 50.5, 53.3, 60.0, 62.9] },
  { n: 4, name: 'DEMO', plate: 'ROUTE 4 · DEMO CAR', color: '#8B4CC2', zone: '', who: 'demo', stamp: ['10–20% OFF', 67.4],
    st: [[11, 'Demo Car'], [18, '10–20% kam'], [25, 'Warranty bachi'], [30, 'Brake · Clutch · Tyre']],
    keys: [63.2, 64.6, 67.4, 70.2, 72.3, 75.0] },
  { n: 5, name: 'AUCTION', plate: 'ROUTE 5 · BANK AUCTION', color: '#00A09A', zone: '', who: 'mechanic', stamp: ['BELOW MARKET', 83.9],
    st: [[12, 'Bank Auction'], [18, 'EMI miss, gaadi wapas'], [24, 'Market se sasti'], [30, 'Mechanic + Challan']],
    keys: [75.2, 76.9, 78.6, 83.9, 87.8, 90.6] },
  { n: 6, name: 'SCRAP', plate: 'ROUTE 6 · SCRAP CERTIFICATE', color: '#A0522D', zone: 'PURANI GAADI', who: 'uncle', stamp: ['FEE WAIVED', 97.9],
    st: [[14, 'Scrap Centre'], [18, 'Certificate'], [22, 'Registration fee maaf'], [26, 'Road tax chhoot']],
    keys: [90.8, 93.6, 96.0, 97.9, 101.2, 102.8] },
  { n: 7, name: 'BH', plate: 'ROUTE 7 · BH PLATE', color: '#D6338A', zone: 'MULTI-STATE', who: 'officer', stamp: ['TAX EVERY 2 YRS', 112.4],
    st: [[16, 'BH Plate'], [20, 'Office 4+ states'], [26, 'Road tax har 2 saal'], [29, 'No re-registration'], [31.5, 'RTO se confirm']],
    keys: [102.9, 105.2, 107.2, 112.4, 115.4, 118.8, 121.6] },
];
// walking transfers between neighbouring lines at the same y (station index on each line)
const LINKS = [
  { a: [0, 1], b: [1, 1], name: 'Tax bachat' },
  { a: [2, 0], b: [3, 0], name: 'Dealer yard' },
  { a: [3, 3], b: [4, 3], name: 'Mechanic check' },
  { a: [5, 3], b: [6, 2], name: 'Road tax' },
];
const BONUS = { x: 8.0, y: 42.6, from: [10.1, 40.35], t0: 122.4, t1: 124.4 };
const SHEET = [0, 0, 28.6 * G, 49 * G];

function rounded(pts, r) {   // dense polyline with circular fillets (from the demo engine)
  const P = pts.filter((q, i) => { if (i === 0 || i === pts.length - 1) return true; const a = pts[i - 1], b = pts[i + 1];
    return Math.abs((q[0] - a[0]) * (b[1] - q[1]) - (q[1] - a[1]) * (b[0] - q[0])) > 1e-6; });
  const out = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const [ax, ay] = P[i - 1], [bx, by] = P[i], [cx, cy] = P[i + 1];
    let ux = ax - bx, uy = ay - by, vx = cx - bx, vy = cy - by;
    const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy); ux /= lu; uy /= lu; vx /= lv; vy /= lv;
    const ang = Math.acos(clamp(ux * vx + uy * vy, -1, 1));
    const tl = Math.min(r / Math.tan(ang / 2), lu * .45, lv * .45), rr = tl * Math.tan(ang / 2);
    const p1 = [bx + ux * tl, by + uy * tl], p2 = [bx + vx * tl, by + vy * tl];
    const bis = [ux + vx, uy + vy], bl = Math.hypot(...bis), d = rr / Math.sin(ang / 2);
    const ox = bx + bis[0] / bl * d, oy = by + bis[1] / bl * d;
    let a1 = Math.atan2(p1[1] - oy, p1[0] - ox), a2 = Math.atan2(p2[1] - oy, p2[0] - ox), da = a2 - a1;
    while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    out.push(p1); for (let k = 1; k < 12; k++) { const a = a1 + da * k / 12; out.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]); } out.push(p2);
  }
  out.push(P[P.length - 1]);
  const L = [0]; for (let i = 1; i < out.length; i++) L.push(L[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { p: out, L, total: L[L.length - 1] };
}
function pointAt(path, len) {
  const { p, L } = path; if (len <= 0) return p[0]; if (len >= path.total) return p[p.length - 1];
  let lo = 0, hi = L.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] < len) lo = m; else hi = m; }
  const f = (len - L[lo]) / (L[hi] - L[lo] || 1); return [lerp(p[lo][0], p[hi][0], f), lerp(p[lo][1], p[hi][1], f)];
}
const dirAt = (path, s) => { const a = pointAt(path, s - 3), b = pointAt(path, s + 3); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
function subPath(c, path, a, b) {
  if (b - a < .01) return false; const { p, L } = path; const s = pointAt(path, a); c.moveTo(s[0], s[1]);
  for (let i = 1; i < p.length; i++) { if (L[i] <= a) continue; if (L[i] >= b) break; c.lineTo(p[i][0], p[i][1]); }
  const e = pointAt(path, b); c.lineTo(e[0], e[1]); return true;
}
function project(path, x, y) {
  let best = 1e18, bl = 0; const { p, L } = path;
  for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const f = clamp(((x - ax) * dx + (y - ay) * dy) / l2), qx = ax + dx * f, qy = ay + dy * f, d = (x - qx) ** 2 + (y - qy) ** 2;
    if (d < best) { best = d; bl = L[i - 1] + f * (L[i] - L[i - 1]); } }
  return bl;
}
LINES.forEach((L, i) => {
  L.hx = 10.5 + i; L.X = 3 + 3.5 * i; const dx = Math.abs(L.X - L.hx);
  L.path = rounded([[L.hx, HUB_Y], [L.hx, HUB_Y + STUB], [L.X, HUB_Y + STUB + dx], [L.X, KAM_Y - STUB - dx], [L.hx, KAM_Y - STUB], [L.hx, KAM_Y]].map(q => [q[0] * G, q[1] * G]), .34 * G);
  L.sArc = L.st.map(s => project(L.path, L.X * G, s[0] * G));
  L.keyS = [0, ...L.sArc, L.path.total];
  L.t0 = L.keys[0]; L.t1 = L.keys[L.keys.length - 1];
  L.stT = L.keys.slice(1, -1);
});
function headS(L, t) {   // the car's arc position: eased per station, slows at stops but never halts mid-run
  const K = L.keys, S = L.keyS; if (t <= K[0]) return 0; if (t >= K[K.length - 1]) return S[S.length - 1];
  let i = 0; while (t > K[i + 1]) i++;
  const u = (t - K[i]) / (K[i + 1] - K[i]); return lerp(S[i], S[i + 1], .5 * u + .5 * ss(u));
}
LINKS.forEach(k => { const A = LINES[k.a[0]], B = LINES[k.b[0]]; k.y = A.st[k.a[1]][0]; k.xa = A.X; k.xb = B.X; k.t = Math.max(A.stT[k.a[1]], B.stT[k.b[1]]) + .15; });
const linkedSt = new Set(); LINKS.forEach(k => { linkedSt.add(k.a.join()); linkedSt.add(k.b.join()); });
const KAM_FIRST = LINES[0].t1;

// ------------------------------------------------------------ subtitles (VO time; **x** = red keyword)
const CUES = [
  [0.00, 'Showroom ka **price**, zyaadatar log wahi pay kar dete hain'],
  [4.44, 'Par wahi car, sahi raaste se, **kaafi sasti** mil sakti hai'],
  [8.76, 'Toh dekhte hain, kaunse **raaste** hain'],
  [10.98, 'Pehla hai fauji canteen, yaani **CSD**'],
  [14.62, 'Serving ya retired fauji ho, toh **GST lagbhag aadha**'],
  [20.00, 'Badi car pe yeh fark **lakhon** tak ja sakta hai'],
  [23.44, 'Rank ke hisaab se **price limit**, kuch saalon mein ek baar'],
  [28.78, 'Doosra, naukri walon ke liye **company car lease**'],
  [32.16, 'Kiraya **tax katne se pehle** salary se kat jaata hai'],
  [35.98, 'Insurance aur service **usi mein**'],
  [39.06, 'Tax slab jitna upar, **bachat** utni badi. HR se poochh lo'],
  [46.10, 'Teesra, **December** ka purana stock'],
  [48.56, 'Saal ke end mein **sabse bade discount**'],
  [52.80, 'Par RC pe **manufacturing saal** likha hota hai'],
  [56.20, 'Discount, resale ke **nuksaan se bada** hona chahiye'],
  [63.36, 'Chautha, **test drive** wali car'],
  [65.62, 'Aksar **10–20% kam** mein, warranty bhi bachi'],
  [71.74, '**Brake, clutch, tyre** check karwa lena'],
  [75.39, 'Paanchva, **bank ki auction**'],
  [77.08, 'EMI nahi bhari, toh bank gaadi **auction** mein bechta hai'],
  [82.76, 'Kai baar **market se sasti**'],
  [85.56, '**Mechanic** saath le jao, challan check karo'],
  [91.02, 'Ghar mein **purani gaadi** khadi hai? Scrap centre pe do'],
  [95.58, 'Certificate se **registration fees maaf**'],
  [99.70, 'Zyaadatar states mein **road tax mein chhoot**'],
  [103.06, 'Aur **number plate**'],
  [104.86, 'Sarkari naukri, ya company ke office **4+ states** mein'],
  [109.34, 'Toh aap **BH number** le sakte ho'],
  [111.58, 'Road tax **har 2 saal** mein thoda-thoda'],
  [115.02, 'Transfer pe **dobara registration nahi**. RTO se confirm karo'],
  [122.30, '**Insurance aur accessories**, bahar compare karke lo'],
  [127.74, 'Sirf **discount** mat poochho'],
  [131.00, 'Poochho, aapke liye **kaunsa raasta** khula hai'],
  [134.34, 'Wahi car, par bill **hazaaron se lakhon** tak kam'],
];
const CUE_END = 141.6;
window.CUES = CUES.map((c, i) => ({ t0: +(c[0] + LEAD).toFixed(3), t1: +((i + 1 < CUES.length ? CUES[i + 1][0] : CUE_END) + LEAD).toFixed(3), text: c[1].replace(/\*\*/g, '') }));

// top plate: [VO t0, t1, label, line index or -1, stamp?]
const PLATES = [
  ...LINES.map((L, i) => [i === 0 ? 12.4 : L.t0 + .5, i < 6 ? LINES[i + 1].t0 + .3 : 122.0, L.plate, i]),
  [122.3, 127.5, 'BONUS · COMPARE ADD-ONS', -2],
  [130.6, 141.0, 'ASK: WHICH ROUTE IS OPEN FOR ME?', -3],
];

// ------------------------------------------------------------ camera
function basis(c) {
  const th = c.head * DEG, ti = c.tilt * DEG;
  const Fv = [Math.sin(th) * Math.sin(ti), -Math.cos(th) * Math.sin(ti), -Math.cos(ti)];
  const R = [Math.cos(th), Math.sin(th), 0];
  const U = [Fv[1] * R[2] - Fv[2] * R[1], Fv[2] * R[0] - Fv[0] * R[2], Fv[0] * R[1] - Fv[1] * R[0]];
  const D = FOCAL / c.z;
  return { pos: [c.x - Fv[0] * D, c.y - Fv[1] * D, -Fv[2] * D], F: Fv, R, Up: U, focal: FOCAL, D, c };
}
function toScreen(b, x, y, z = 0) {
  const v = [x - b.pos[0], y - b.pos[1], z - b.pos[2]];
  const zc = v[0] * b.F[0] + v[1] * b.F[1] + v[2] * b.F[2]; if (zc <= 1) return null;
  const xc = v[0] * b.R[0] + v[1] * b.R[1] + v[2] * b.R[2], yc = v[0] * b.Up[0] + v[1] * b.Up[1] + v[2] * b.Up[2];
  return [540 + FOCAL * xc / zc, 960 - FOCAL * yc / zc, zc];
}
function toPlane(b, sx, sy, maxT) {
  const px = sx - 540, py = 960 - sy;
  const d = [b.F[0] * FOCAL + b.R[0] * px + b.Up[0] * py, b.F[1] * FOCAL + b.R[1] * px + b.Up[1] * py, b.F[2] * FOCAL + b.R[2] * px + b.Up[2] * py];
  const l = Math.hypot(...d); d[0] /= l; d[1] /= l; d[2] /= l;
  let t = d[2] < -1e-4 ? -b.pos[2] / d[2] : maxT; t = Math.min(t, maxT);
  return [b.pos[0] + d[0] * t, b.pos[1] + d[1] * t, t];
}
const V = (x, y, z, tilt, head, ap) => ({ x: x * G, y: y * G, z: z / 100, tilt, head, ap });   // z in px per G
function mixV(a, b, f, dip = 0) {
  const o = {}; for (const k of ['x', 'y', 'tilt', 'head', 'ap']) o[k] = lerp(a[k], b[k], f);
  o.z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), f)) * (1 - dip * Math.sin(Math.PI * f)); return o;
}
function rideV(L, t) {   // follow the car, aim a little ahead of it, gentle heading sway
  const s = headS(L, t), q = pointAt(L.path, Math.min(L.path.total, s + .75 * G));
  const fan = Math.abs(L.X - L.hx) * Math.SQRT2 * G + STUB * G;              // the diagonal fan at each end: wider view
  const wide = Math.max(ss(1 - (s - fan) / (1.6 * G)), ss(1 - (L.path.total - fan - s) / (1.6 * G)));
  const z = lerp(196, 126, wide);
  return { x: q[0], y: q[1], z: z / 100, tilt: 24, head: 5 * Math.sin(t * .35 + L.n), ap: 15 };
}
function camera(t) {   // t = VO time
  const A = V(13.5, 4.5, 118, 32, -6, 16), B = V(13.6, 5.7, 168, 36, 4, 20), C = V(13.5, 8.7, 100, 22, 0, 8);
  if (t < 4.4) return mixV(A, B, eio(seg(t, -0.4, 4.4)));
  if (t < LINES[0].t0 + .6) return mixV(B, C, eio(seg(t, 4.4, 8.2)));
  for (let i = 0; i < LINES.length; i++) {
    const L = LINES[i], next = LINES[i + 1], tEnd = next ? next.t0 + .6 : 122.0;
    if (t < tEnd) {
      const prev = i === 0 ? C : endV(LINES[i - 1]);
      const glide = i === 0 ? 2.2 : 1.6;
      const f = seg(t, L.t0 - (i === 0 ? 0 : .3), L.t0 + glide);
      let v = rideV(L, Math.min(t, L.t1));
      if (t > L.t1) v = mixV(v, endV(L), eio(seg(t, L.t1, L.t1 + .7)));
      return f < 1 ? mixV(prev, v, eio(f), i === 0 ? 0 : .5) : v;
    }
  }
  const BON = V(11.5, 41.4, 135, 14, 0, 6), WHOLE = V(13.9, 24.2, 31, 9, 0, 2), WHOLE0 = V(13.9, 26, 46, 20, -4, 6), FOL = V(13.6, 42.0, 60, 12, 0, 3);
  if (t < 127.6) return mixV(endV(LINES[6]), BON, eio(seg(t, 121.9, 123.0)), .3);
  if (t < 141.0) { const r = eio(seg(t, 127.6, 133.0)); const v = mixV(BON, WHOLE0, r, .1); return mixV(v, WHOLE, eio(seg(t, 132.0, 140.0))); }
  return mixV(WHOLE, FOL, eio(seg(t, 141.0, 143.0)));
}
function endV(L) { return V(lerp(L.hx, 13.5, .5), KAM_Y - 1.2, 122, 26, 0, 12); }

// ------------------------------------------------------------ paper texture (tileable, from the demo engine)
function paperTexture() {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  const img = g.createImageData(N, N), d = img.data, R = mulberry(7);
  const lat = (p, seed) => { const a = new Float32Array(p * p); const r = mulberry(seed); for (let i = 0; i < a.length; i++) a[i] = r(); return a; };
  const L1 = lat(16, 3), L2 = lat(64, 5), L3 = lat(256, 9);
  const vn = (a, p, x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const at = (i, j) => a[((j % p + p) % p) * p + ((i % p + p) % p)];
    return lerp(lerp(at(xi, yi), at(xi + 1, yi), ux), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), ux), uy); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, u = x / N, v = y / N;
    const cloud = .55 * vn(L1, 16, u * 16, v * 16) + .3 * vn(L2, 64, u * 64, v * 64) + .15 * vn(L3, 256, u * 256, v * 256);
    d[i] = cloud * 255; d[i + 1] = (R() * .6 + vn(L3, 256, u * 256, v * 256) * .4) * 255; d[i + 2] = 0; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const f = document.createElement('canvas'); f.width = f.height = N; const fg = f.getContext('2d'); fg.fillStyle = '#000'; fg.fillRect(0, 0, N, N);
  fg.strokeStyle = '#fff'; fg.lineCap = 'round';
  for (let k = 0; k < 2600; k++) { const x = R() * N, y = R() * N, a = R() * 6.283, l = 8 + R() * 34; fg.globalAlpha = .25 + R() * .6; fg.lineWidth = .6 + R() * 1.1;
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { fg.beginPath(); fg.moveTo(x + ox, y + oy); fg.quadraticCurveTo(x + ox + Math.cos(a + .8) * l * .5, y + oy + Math.sin(a + .8) * l * .5, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); fg.stroke(); } }
  const fd = fg.getImageData(0, 0, N, N).data; const id2 = g.getImageData(0, 0, N, N); for (let i = 0; i < fd.length; i += 4) id2.data[i + 2] = fd[i]; g.putImageData(id2, 0, 0);
  return c;
}

// ------------------------------------------------------------ world drawing helpers
function haloText(c, txt, x, y, font, fill, halo = 5) {
  c.font = font; c.lineJoin = 'round'; c.lineWidth = halo; c.strokeStyle = 'rgba(242,238,229,.94)'; c.strokeText(txt, x, y); c.fillStyle = fill; c.fillText(txt, x, y);
}
function stopDot(c, x, y, color, k = 1) { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.arc(0, 0, 8.5, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4.6; c.strokeStyle = color; c.stroke(); c.restore(); }
function xDot(c, x, y, k = 1) { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5.5; c.strokeStyle = INK; c.stroke(); c.restore(); }
function ring(c, x, y, r, color, a, w = 4) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = w; c.strokeStyle = color; c.stroke(); c.restore(); }
function popK(t, t0) { const u = seg(t, t0, t0 + .28); return u <= 0 ? 0 : .6 + .4 * back(u); }
function hubCapsule(c, x0, x1, y, sc = 1, lw = 7, fill = '#fff', dash = null) {
  const pad = 24, w = (x1 - x0) / 2 + pad, h = pad, cx = (x0 + x1) / 2;
  c.save(); c.translate(cx, y); c.scale(sc, sc); c.beginPath(); c.roundRect(-w, -h, 2 * w, 2 * h, h);
  c.fillStyle = fill; c.fill(); if (dash) c.setLineDash(dash); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); c.restore();
}
function bullet(c, x, y, L, k) {
  if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k);
  c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fillStyle = L.color; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = '#fff'; c.font = F(800, 27); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L.n, 0, 1.5); c.restore();
}
// a cartoon hatchback seen from above, nose along +x; body in the line colour
function carTop(c, x, y, ang, color, k = 1, lights = 0) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k);
  if (lights > 0) {   // headlight beams on the paper, ahead of the nose
    const g = c.createRadialGradient(46, 0, 4, 70, 0, 70); g.addColorStop(0, `rgba(255,236,150,${.55 * lights})`); g.addColorStop(1, 'rgba(255,236,150,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(28, -12); c.lineTo(120, -40); c.lineTo(120, 40); c.lineTo(28, 12); c.closePath(); c.fill();
  }
  c.fillStyle = 'rgba(27,28,30,.18)'; c.beginPath(); c.roundRect(-30, -15, 64, 34, 13); c.fill();   // contact shadow
  c.fillStyle = INK; for (const [wx, wy] of [[-18, -17], [16, -17], [-18, 13], [16, 13]]) { c.beginPath(); c.roundRect(wx - 7, wy, 14, 5, 2); c.fill(); }
  c.beginPath(); c.roundRect(-32, -16, 64, 32, 12); c.fillStyle = color; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.roundRect(-14, -12, 28, 24, 7); c.fillStyle = 'rgba(255,255,255,.88)'; c.fill();               // roof
  c.fillStyle = '#9CC8E8'; c.beginPath(); c.moveTo(14, -12); c.lineTo(22, -10); c.lineTo(22, 10); c.lineTo(14, 12); c.closePath(); c.fill();   // windscreen
  c.beginPath(); c.moveTo(-14, -11); c.lineTo(-20, -9); c.lineTo(-20, 9); c.lineTo(-14, 11); c.closePath(); c.fill();                       // rear glass
  c.fillStyle = '#FFE27A'; c.beginPath(); c.arc(30, -10, 3.4, 0, 7); c.arc(30, 10, 3.4, 0, 7); c.fill();
  c.fillStyle = '#E3412B'; c.fillRect(-33, -12, 3, 5); c.fillRect(-33, 7, 3, 5);
  c.restore();
}

// ------------------------------------------------------------ the map (world units, region-scaled context)
function drawMap(c, t, view) {
  const z = view.z * G;   // px per G at the aim
  const lod = (a, b) => ss((z - a) / (b - a));
  // cartouche: the film's title printed on the sheet, above the showroom
  {
    const cx = 13.5 * G, y0 = 1.45 * G, a = 1;
    c.save(); c.globalAlpha = a; c.fillStyle = INK; c.fillRect(cx - 3.75 * G, y0 - .62 * G, 7.5 * G, .1 * G);
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    haloText(c, 'THE CAR BUYING MAP', cx, y0 + .3 * G, F(900, .66 * G), INK, 0);
    haloText(c, 'Showroom se Kam Bill tak · ek kaalpanik naksha', cx, y0 + .78 * G, F(600, .25 * G), GREY, 0);
    c.restore();
  }
  // printed zones (who each route is for): appear as the line departs
  LINES.forEach((L, i) => {
    if (!L.zone) return; const a = .9 * ss(seg(t, L.t0, L.t0 + .8)); if (a <= 0) return;
    const x0 = (L.X - .7) * G, x1 = (i === 2 ? LINES[4].X + 2.9 : L.X + 2.9) * G, y0 = (HUB_Y + STUB + Math.abs(L.X - L.hx) + 1.0) * G, y1 = (KAM_Y - Math.abs(L.X - L.hx) - 1.6) * G;
    c.save(); c.globalAlpha = a; c.fillStyle = rgba(L.color, .075); c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, .3 * G); c.fill();
    c.setLineDash([.12 * G, .08 * G]); c.lineWidth = .025 * G; c.strokeStyle = rgba(L.color, .45); c.stroke(); c.setLineDash([]);
    c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = rgba(L.color, .9); c.font = F(800, .2 * G); c.fillText(L.zone, x0 + .18 * G, y0 + .14 * G);
    c.restore();
  });
  // KAM BILL before any line arrives: a dashed ghost capsule, then it falls into place
  const kx0 = 10.5 * G, kx1 = 16.5 * G, ky = KAM_Y * G;
  // lines
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const L of LINES) { const s = headS(L, t); if (s <= 0) continue; c.beginPath(); subPath(c, L.path, 0, s); c.lineWidth = .15 * G; c.strokeStyle = L.color; c.stroke(); }
  // bonus walk through the street: ink dots
  if (t > BONUS.t0) {
    const [fx, fy] = BONUS.from, n = 26, k = seg(t, BONUS.t0, BONUS.t1);
    c.fillStyle = INK; for (let i = 0; i <= n * k; i++) { const f = i / n; const x = lerp(fx, BONUS.x, f), y = lerp(fy, BONUS.y, f); c.beginPath(); c.arc(x * G, y * G, .028 * G, 0, 7); c.fill(); }
  }
  // walking transfers between neighbouring lines (white bar with ink outline)
  for (const k of LINKS) {
    const u = eo(seg(t, k.t, k.t + .5)); if (u <= 0) continue;
    const xa = k.xa * G, xb = lerp(k.xa, k.xb, u) * G, y = k.y * G;
    c.lineCap = 'butt'; c.beginPath(); c.moveTo(xa, y); c.lineTo(xb, y); c.lineWidth = .17 * G; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(xa, y); c.lineTo(xb, y); c.lineWidth = .06 * G; c.strokeStyle = '#fff'; c.stroke(); c.lineCap = 'round';
  }
  // hubs
  { const sk = popK(t, -0.2); hubCapsule(c, 10.5 * G, 16.5 * G, HUB_Y * G, sk || 1, 7); }
  if (t < KAM_FIRST - .42) hubCapsule(c, kx0, kx1, ky, 1, 4, 'rgba(255,255,255,.55)', [16, 12]);
  else {
    const u = seg(t, KAM_FIRST - .42, KAM_FIRST), sc = u < 1 ? lerp(3.0, 1, eio(u)) : 1;
    if (u < 1) { c.save(); c.globalAlpha = .25 * u; c.translate(30 * (1 - u), 40 * (1 - u)); hubCapsule(c, kx0, kx1, ky, sc, 0, '#000'); c.restore(); }
    c.save(); c.globalAlpha = u < 1 ? .4 + .6 * u : 1; hubCapsule(c, kx0, kx1, ky, sc, 7, t > 133.4 ? '#FFF4F4' : '#fff'); c.restore();
    for (const L of LINES) { const d = t - L.t1; if (d > 0 && d < .9) ring(c, (L.hx) * G, ky, lerp(.15, 1.6, eo(d / .9)) * G, L.color, 1 - d / .9, 6); }
    const d0 = t - KAM_FIRST; if (d0 > 0 && d0 < .9) ring(c, 13.5 * G, ky, lerp(1, 4.2, eo(d0 / .9)) * G, INK, .8 * (1 - d0 / .9), 6);
  }
  // stops on every line, and interchange markers at link stations
  LINES.forEach((L, i) => {
    L.st.forEach((s, j) => {
      const tl = L.stT[j]; if (t < tl) return; const k = popK(t, tl), x = L.X * G, y = s[0] * G;
      const d = t - tl; if (d < .6) ring(c, x, y, lerp(.1, .42, eo(d / .6)) * G, L.color, 1 - d / .6, 5);
      if (linkedSt.has(i + ',' + j)) { const lk = LINKS.find(q => q.a.join() === i + ',' + j || q.b.join() === i + ',' + j); const kk = popK(t, lk.t); if (kk > 0) xDot(c, x, y, kk); else stopDot(c, x, y, L.color, k); }
      else stopDot(c, x, y, L.color, k);
    });
  });
  if (t > BONUS.t1 - .1) { const k = popK(t, BONUS.t1 - .1); stopDot(c, BONUS.x * G, BONUS.y * G, RED, k * 1.3); }
  // the hook's headline, stamped on the sheet under the showroom
  if (t > 6.7) { const u = seg(t, 6.7, 6.95), k = lerp(1.7, 1, eo(u)); c.save(); c.translate(13.5 * G, 8.55 * G); c.rotate(-.04); c.scale(k, k); c.globalAlpha = u;
    c.font = F(900, .5 * G); const w = c.measureText('SAME CAR. LOWER BILL.').width; c.lineWidth = .06 * G; c.strokeStyle = RED; c.beginPath(); c.roundRect(-w / 2 - .22 * G, -.42 * G, w + .44 * G, .84 * G, .12 * G); c.stroke();
    c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SAME CAR. LOWER BILL.', 0, .03 * G); c.restore(); }
  // line bullets at the showroom stubs
  LINES.forEach((L, i) => bullet(c, L.hx * G, (HUB_Y + 1.15) * G, L, popK(t, 6.0 + i * .18) * .9));
  // labels
  const nameA = lod(70, 100);
  c.textBaseline = 'middle';
  LINES.forEach((L, i) => L.st.forEach((s, j) => {
    const tl = L.stT[j]; if (t < tl - .05) return; const a = ss(seg(t, tl - .05, tl + .35)) * nameA; if (a <= 0) return;
    const raise = linkedSt.has(i + ',' + j) ? -.34 : 0;
    c.save(); c.globalAlpha = a; c.textAlign = 'left';
    haloText(c, s[1], (L.X + .27) * G, (s[0] + raise) * G, F(700, .23 * G), INK, .06 * G); c.restore();
  }));
  for (const k of LINKS) { const a = ss(seg(t, k.t + .3, k.t + .8)) * nameA; if (a <= 0) continue;
    c.save(); c.globalAlpha = a; c.textAlign = 'center'; haloText(c, k.name, (k.xa + k.xb) / 2 * G, (k.y + .3) * G, F(600, .16 * G), GREY, .05 * G); c.restore(); }
  if (t > BONUS.t1) { const a = ss(seg(t, BONUS.t1, BONUS.t1 + .4)) * lod(40, 70); c.save(); c.globalAlpha = a; c.textAlign = 'left';
    haloText(c, 'Insurance + Accessories', (BONUS.x + .32) * G, (BONUS.y - .12) * G, F(700, .22 * G), INK, .06 * G);
    haloText(c, 'bahar compare karo', (BONUS.x + .32) * G, (BONUS.y + .2) * G, F(600, .18 * G), GREY, .06 * G); c.restore(); }
  // hub names (kept at every scale, they grow when the camera pulls out)
  const hk = clamp(Math.pow(110 / z, .6), 1, 2.4);
  c.textAlign = 'center';
  c.save(); c.translate(13.5 * G, (HUB_Y - .5) * G); c.scale(hk, hk);
  haloText(c, 'SHOWROOM', 0, -.18 * G, F(900, .34 * G), INK, .07 * G); c.restore();
  if (t > KAM_FIRST) { const a = ss(seg(t, KAM_FIRST, KAM_FIRST + .4)); c.save(); c.globalAlpha = a; c.translate(13.5 * G, (KAM_Y + .62) * G); c.scale(hk, hk);
    haloText(c, 'KAM BILL', 0, .12 * G, F(900, .36 * G), t > 133.4 ? RED : INK, .07 * G); c.restore(); }
  // you-are-here pulse on KAM BILL at the verdict
  if (t > 133.4) { for (let r = 0; r < 2; r++) { const ph = ((t - 133.4) * .8 + r * .5) % 1; ring(c, 13.5 * G, ky, lerp(.4, 3.4, ph) * G, RED, .7 * (1 - ph), 7); } }
  // traffic: small cars on every finished line
  for (const L of LINES) { if (t < L.t1 + .3) continue; const tot = L.path.total, gap = 5.5 * G, n = Math.floor(tot / gap);
    for (let k = 0; k < n; k++) { const s = (k * gap + (t - L.t1) * 1.7 * G + L.n * 77) % tot; if (s < .5 * G || s > tot - .5 * G) continue;
      const q = pointAt(L.path, s); carTop(c, q[0], q[1], dirAt(L.path, s), L.color, .62); } }
  // the drawing car (the tip), with a soft halo in the line colour
  for (const L of LINES) { if (t < L.t0 - .3 || t > L.t1 + .6) continue; const s = headS(L, t), q = pointAt(L.path, Math.max(s, 1)), ang = dirAt(L.path, Math.max(s, 4));
    const a = ss(seg(t, L.t0 - .3, L.t0)) * (1 - ss(seg(t, L.t1, L.t1 + .6)));
    const gr = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], 80); gr.addColorStop(0, rgba(L.color, .38 * a)); gr.addColorStop(1, rgba(L.color, 0));
    c.fillStyle = gr; c.beginPath(); c.arc(q[0], q[1], 80, 0, 7); c.fill();
    c.save(); c.globalAlpha = a; carTop(c, q[0], q[1], ang, L.color, 1.3, 1); c.restore(); }
  // the follow line, printed in the bottom margin at the end
  if (t > VO_END - .1) {
    const u = seg(t, VO_END - .1, VO_END + .6), cx = 13.6 * G;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = RED; c.fillRect(cx - 7.6 * G, 44.3 * G, 15.2 * G * eo(u), .12 * G);
    c.globalAlpha = ss(seg(t, VO_END + .15, VO_END + .7));
    haloText(c, 'Aisi aur informative videos ke liye,', cx, 45.55 * G, F(800, .76 * G), INK, 0);
    c.globalAlpha = ss(seg(t, VO_END + .5, VO_END + 1.1));
    haloText(c, 'is page ko FOLLOW karo!', cx, 46.75 * G, F(900, .92 * G), RED, 0);
    c.restore();
  }
}

// ------------------------------------------------------------ people (pop-up paper standees, drawn upright on screen)
const PEOPLE = {
  buyer:   { skin: '#C98B5E', hair: '#231a14', shirt: '#D84B3C', check: true, pants: '#3B5B8C', shoe: '#5a3b26', hairStyle: 'short' },
  fauji:   { skin: '#B97A4E', hair: '#1c1510', shirt: '#6B7A3A', pants: '#596630', shoe: '#2a2a22', hat: 'beret', hatC: '#8C2331', moustache: true, belt: true },
  office:  { skin: '#D59A6C', hair: '#2a1d17', shirt: '#7FB3E8', pants: '#2F3B52', shoe: '#2c2c33', hairStyle: 'bun', lanyard: '#E3412B', bag: true, female: true },
  dealer:  { skin: '#C48459', hair: '#1f1814', shirt: '#25335C', inner: '#fff', tie: '#F07C00', pants: '#25335C', shoe: '#1d1d22', hairStyle: 'side' },
  demo:    { skin: '#D09466', hair: '#3a281c', shirt: '#8B4CC2', pants: '#3a3d4a', shoe: '#2b2b2b', hairStyle: 'short', glasses: false },
  mechanic:{ skin: '#AF7148', hair: '#1a1410', shirt: '#00A09A', overall: true, pants: '#00A09A', shoe: '#33302b', hat: 'cap', hatC: '#F2B43A' },
  uncle:   { skin: '#C08257', hair: '#d8d4cc', shirt: '#EFE6CF', kurta: true, pants: '#EFE6CF', shoe: '#6b4b2e', hairStyle: 'bald', glasses: true, moustache: true },
  officer: { skin: '#C78A60', hair: '#21180f', shirt: '#F3EFE6', saree: '#D6338A', pants: '#D6338A', shoe: '#5b3a2a', hairStyle: 'long', female: true, bag: false, suitcase: true },
};
// pose: {la, lb, ra, rb} arm angles (rad, 0 = hanging down, + = towards the outside), smile, prop
function drawPerson(c, P, pose, t, seed) {
  const blink = ((t + seed * 1.7) % 3.4) < .13;
  const br = 1 + .012 * Math.sin(t * 2.4 + seed);
  c.save(); c.scale(1, br);
  const shapes = [];
  const ink = INK;
  // legs / skirt
  if (P.saree) shapes.push(g => { g.beginPath(); g.moveTo(-40, -120); g.lineTo(40, -120); g.lineTo(46, -6); g.lineTo(-46, -6); g.closePath(); return [P.saree]; });
  const sw = pose.walk ? 16 * Math.sin(pose.phase || 0) * pose.walk : 0, lift = pose.walk ? 6 * pose.walk : 0;
  const fl = [-17 + sw, -Math.max(0, Math.sin(pose.phase || 0)) * lift], fr = [17 - sw, -Math.max(0, -Math.sin(pose.phase || 0)) * lift];
  const leg = (hx, f) => g => { g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, -112); g.lineTo(f[0], -14 + f[1]); g.lineWidth = 30; g.strokeStyle = INK; g.stroke(); g.lineWidth = 23; g.strokeStyle = P.pants; g.stroke(); return null; };
  if (!P.saree) { shapes.push(leg(-15, fl)); shapes.push(leg(15, fr)); }
  if (P.kurta) shapes.push(g => { g.beginPath(); g.moveTo(-40, -120); g.lineTo(40, -120); g.lineTo(44, -60); g.lineTo(-44, -60); g.closePath(); return [P.shirt]; });
  shapes.push(g => { g.beginPath(); g.roundRect(fl[0] - 19, -12 + fl[1], 34, 14, 7); g.roundRect(fr[0] - 15, -12 + fr[1], 34, 14, 7); return [P.shoe]; });
  // torso
  shapes.push(g => { g.beginPath(); const bot = P.kurta ? -60 : -110; g.moveTo(-44, -206); g.quadraticCurveTo(0, -216, 44, -206); g.lineTo(P.kurta ? 46 : 40, bot); g.lineTo(P.kurta ? -46 : -40, bot); g.closePath(); return [P.shirt]; });
  if (P.saree) shapes.push(g => { g.beginPath(); g.moveTo(-44, -204); g.lineTo(-10, -208); g.lineTo(40, -112); g.lineTo(16, -112); g.closePath(); return [P.saree]; });
  if (P.inner) shapes.push(g => { g.beginPath(); g.moveTo(-14, -208); g.lineTo(14, -208); g.lineTo(0, -150); g.closePath(); return [P.inner]; });
  if (P.tie) shapes.push(g => { g.beginPath(); g.moveTo(-5, -204); g.lineTo(5, -204); g.lineTo(8, -160); g.lineTo(0, -150); g.lineTo(-8, -160); g.closePath(); return [P.tie]; });
  if (P.overall) shapes.push(g => { g.beginPath(); g.roundRect(-30, -170, 60, 62, 8); return ['#0B827D']; });
  if (P.belt) shapes.push(g => { g.beginPath(); g.rect(-40, -122, 80, 10); return ['#3a3524']; });
  if (P.lanyard) shapes.push(g => { g.beginPath(); g.moveTo(-14, -206); g.lineTo(0, -160); g.lineTo(14, -206); g.lineWidth = 4; g.strokeStyle = P.lanyard; g.stroke(); g.beginPath(); g.roundRect(-10, -162, 20, 24, 3); return ['#fff']; });
  if (P.check) shapes.push(g => { g.save(); g.beginPath(); g.moveTo(-44, -206); g.quadraticCurveTo(0, -216, 44, -206); g.lineTo(40, -110); g.lineTo(-40, -110); g.closePath(); g.clip();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 5; for (let x = -40; x <= 40; x += 16) { g.beginPath(); g.moveTo(x, -216); g.lineTo(x, -110); g.stroke(); } for (let y = -206; y <= -110; y += 16) { g.beginPath(); g.moveTo(-44, y); g.lineTo(44, y); g.stroke(); } g.restore(); return null; });
  // neck + head
  shapes.push(g => { g.beginPath(); g.roundRect(-11, -226, 22, 24, 6); return [P.skin]; });
  if (P.hairStyle === 'long') shapes.push(g => { g.beginPath(); g.roundRect(-38, -282, 76, 96, 30); return [P.hair]; });
  shapes.push(g => { g.beginPath(); g.ellipse(0, -258, 36, 40, 0, 0, 7); return [P.skin]; });
  shapes.push(g => { g.beginPath(); g.ellipse(-36, -254, 7, 10, 0, 0, 7); g.ellipse(36, -254, 7, 10, 0, 0, 7); return [P.skin]; });
  // hair
  shapes.push(g => { g.beginPath();
    if (P.hairStyle === 'bald') { g.ellipse(-33, -266, 7, 14, .2, 0, 7); g.ellipse(33, -266, 7, 14, -.2, 0, 7); }
    else if (P.hairStyle === 'bun') { g.arc(0, -300, 15, 0, 7); g.moveTo(-37, -258); g.bezierCurveTo(-40, -310, 40, -310, 37, -258); g.lineTo(28, -276); g.quadraticCurveTo(0, -286, -28, -276); g.closePath(); }
    else if (P.hairStyle === 'long') { g.moveTo(-38, -252); g.bezierCurveTo(-42, -312, 42, -312, 38, -252); g.lineTo(26, -278); g.quadraticCurveTo(0, -290, -26, -278); g.closePath(); }
    else if (P.hairStyle === 'side') { g.moveTo(-37, -256); g.bezierCurveTo(-40, -308, 42, -310, 38, -258); g.lineTo(30, -280); g.quadraticCurveTo(-6, -296, -24, -274); g.closePath(); }
    else { g.moveTo(-37, -256); g.bezierCurveTo(-38, -306, 38, -306, 37, -256); g.lineTo(30, -276); g.quadraticCurveTo(10, -270, 0, -282); g.quadraticCurveTo(-12, -272, -30, -276); g.closePath(); }
    return P.hat ? null : [P.hair]; });
  if (P.hat === 'beret') shapes.push(g => { g.beginPath(); g.ellipse(-4, -292, 42, 16, -.12, 0, 7); g.moveTo(-36, -284); g.lineTo(34, -290); return [P.hatC]; });
  if (P.hat === 'cap') shapes.push(g => { g.beginPath(); g.moveTo(-37, -268); g.bezierCurveTo(-36, -310, 36, -310, 37, -268); g.closePath(); g.roundRect(10, -274, 44, 10, 5); return [P.hatC]; });
  // arms (sleeve + hand), drawn after the torso so gestures read
  const arm = (side, a, b) => g => {
    const sx = side * 40, sy = -198, L1 = 58, L2 = 54, aa = side * a, bb = side * b;
    const ex = sx + L1 * Math.sin(aa), ey = sy + L1 * Math.cos(aa), hx = ex + L2 * Math.sin(aa + bb), hy = ey + L2 * Math.cos(aa + bb);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.lineWidth = 27; g.strokeStyle = ink; g.stroke(); g.lineWidth = 21; g.strokeStyle = P.saree && side > 0 ? P.skin : P.shirt; g.stroke();
    g.beginPath(); g.moveTo(ex, ey); g.lineTo(hx, hy); g.lineWidth = 21; g.strokeStyle = P.kurta || P.overall || P.saree ? P.skin : P.shirt; if (P.kurta || P.overall || P.saree) g.stroke();
    g.beginPath(); g.arc(hx, hy, 12, 0, 7); g.fillStyle = P.skin; g.fill(); g.lineWidth = 3.5; g.strokeStyle = ink; g.stroke();
    return { hx, hy };
  };
  // first pass: die-cut white border around the silhouette
  const sil = new Path2D(); sil.roundRect(-52, -318, 104, 322, 40);
  c.save(); c.shadowColor = 'rgba(40,30,20,.28)'; c.shadowBlur = 18; c.shadowOffsetY = 8;
  c.lineJoin = 'round'; c.lineWidth = 20; c.strokeStyle = '#fff'; c.fillStyle = '#fff';
  for (const s of shapes) { c.save(); const r = s(c); if (r) { c.stroke(); c.fill(); } c.restore(); }
  c.restore();
  for (const s of shapes) { c.save(); const r = s(c); if (r) { c.fillStyle = r[0]; c.fill(); c.lineWidth = 3.5; c.strokeStyle = ink; c.lineJoin = 'round'; c.stroke(); } c.restore(); }
  // face
  c.fillStyle = ink;
  if (blink) { c.lineWidth = 3; c.strokeStyle = ink; c.beginPath(); c.moveTo(-18, -262); c.lineTo(-8, -262); c.moveTo(8, -262); c.lineTo(18, -262); c.stroke(); }
  else { c.beginPath(); c.ellipse(-13, -262, 4.2, 5.6, 0, 0, 7); c.ellipse(13, -262, 4.2, 5.6, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-12, -264, 1.4, 0, 7); c.arc(14, -264, 1.4, 0, 7); c.fill(); }
  c.strokeStyle = ink; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-20, -274 - (pose.brow || 0)); c.lineTo(-8, -276 - (pose.brow || 0)); c.moveTo(8, -276 - (pose.brow || 0)); c.lineTo(20, -274 - (pose.brow || 0)); c.stroke();
  if (P.glasses) { c.lineWidth = 2.6; c.beginPath(); c.arc(-13, -262, 9, 0, 7); c.moveTo(-4, -262); c.lineTo(4, -262); c.arc(13, -262, 9, Math.PI, Math.PI + 7); c.stroke(); }
  c.fillStyle = 'rgba(214,92,80,.28)'; c.beginPath(); c.ellipse(-22, -246, 7, 4, 0, 0, 7); c.ellipse(22, -246, 7, 4, 0, 0, 7); c.fill();
  const sm = pose.smile ?? .6;
  if (P.moustache) { c.fillStyle = P.hairStyle === 'bald' ? '#cfc9bd' : P.hair; c.beginPath(); c.ellipse(-8, -243, 10, 4.5, .15, 0, 7); c.ellipse(8, -243, 10, 4.5, -.15, 0, 7); c.fill(); }
  c.lineWidth = 3; c.beginPath();
  if (pose.open) { c.ellipse(0, -236, 7, 5 + 2 * pose.open, 0, 0, 7); c.fillStyle = '#7a2b25'; c.fill(); c.stroke(); }
  else { c.moveTo(-10, -238); c.quadraticCurveTo(0, -238 + 10 * sm, 10, -238); c.stroke(); }
  if (P.female) { c.fillStyle = '#C0392B'; c.beginPath(); c.arc(0, -282, 2.4, 0, 7); c.fill(); }
  // arms and props on top
  const left = arm(-1, pose.la, pose.lb)(c), right = arm(1, pose.ra, pose.rb)(c);
  if (pose.prop) pose.prop(c, left, right, t);
  if (P.suitcase) { c.save(); c.translate(left.hx, left.hy + 8); c.beginPath(); c.roundRect(-30, 0, 60, 46, 6); c.fillStyle = '#7A4B2A'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = ink; c.stroke();
    c.beginPath(); c.roundRect(-10, -8, 20, 10, 4); c.stroke(); c.fillStyle = '#fff'; c.font = F(900, 18); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BH', 0, 24); c.restore(); }
  if (P.bag) { c.save(); c.beginPath(); c.roundRect(28, -150, 34, 40, 5); c.fillStyle = '#4b3a2e'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = ink; c.stroke(); c.restore(); }
  c.restore();
}
// props
const propCalendar = (c, l, r) => { c.save(); c.translate(r.hx + 4, r.hy - 34); c.rotate(-.12); c.beginPath(); c.roundRect(-26, -26, 52, 56, 5); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#F07C00'; c.fillRect(-26, -26, 52, 15); c.fillStyle = INK; c.font = F(900, 15); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DEC', 0, 8); c.font = F(800, 11); c.fillText('31', 0, 22); c.restore(); };
const propSticker = (c, l, r, t) => { c.save(); c.translate(r.hx + 6, r.hy - 18); c.rotate(-.2 + .08 * Math.sin(t * 3)); c.beginPath(); c.roundRect(-38, -16, 76, 32, 6); c.fillStyle = '#FFD84A'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.fillStyle = INK; c.font = F(900, 12); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TEST DRIVE', 0, 1); c.restore(); };
const propTorch = (c, l, r, t) => { c.save(); c.translate(r.hx, r.hy); const a = -.5 + .25 * Math.sin(t * 1.6); c.rotate(a);
  const g = c.createLinearGradient(10, 0, 150, 0); g.addColorStop(0, 'rgba(255,230,120,.65)'); g.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(14, -6); c.lineTo(150, -40); c.lineTo(150, 40); c.lineTo(14, 6); c.closePath(); c.fill();
  c.beginPath(); c.roundRect(-12, -7, 30, 14, 4); c.fillStyle = '#F2B43A'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore(); };
const propWallet = (c, l, r) => { c.save(); c.translate(r.hx + 6, r.hy - 4); c.beginPath(); c.roundRect(-16, -11, 32, 22, 4); c.fillStyle = '#6b4226'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#7CC36E'; c.fillRect(-12, -16, 22, 7); c.strokeRect(-12, -16, 22, 7); c.restore(); };
const propPhone = (c, l, r) => { c.save(); c.translate(r.hx + 2, r.hy - 14); c.rotate(.15); c.beginPath(); c.roundRect(-10, -18, 20, 34, 4); c.fillStyle = INK; c.fill(); c.fillStyle = '#9CC8E8'; c.fillRect(-7, -14, 14, 24); c.restore(); };

// pose at time t for each character (a = time since it popped up)
const P0 = { la: .12, lb: .05, ra: .12, rb: .05, smile: .6 };
const mixPose = (a, b, f) => { const o = { ...a }; for (const k of ['la', 'lb', 'ra', 'rb', 'smile', 'brow']) o[k] = lerp(a[k] || 0, b[k] || 0, f); o.prop = f > .5 ? b.prop : a.prop; o.open = f > .5 ? b.open : a.open; return o; };
function walkPose(p, w, ph) {   // blend arm swing into a pose while walking; props stay in hand
  if (w <= 0) return p; const o = { ...p }, sw = .32 * Math.sin(ph);
  o.la = lerp(p.la, .18 - sw, w); o.lb = lerp(p.lb, .25, w);
  if (!p.prop) { o.ra = lerp(p.ra, .18 + sw, w); o.rb = lerp(p.rb, .25, w); }
  o.walk = w; o.phase = ph; return o;
}
function poseFor(who, t, tp) {
  const a = t - tp, wave = Math.sin(t * 7);
  switch (who) {
    case 'buyer': {
      if (t < 4.4) return mixPose(P0, { la: .1, lb: .1, ra: .55, rb: 1.2, smile: .7, prop: propWallet }, eo(seg(t, -0.2, 1.0)));
      if (t < 125) { const s = { la: .1, lb: .1, ra: 2.5, rb: 1.9 + .25 * Math.sin(t * 9), smile: -.2, brow: 3 }; return mixPose({ la: .1, lb: .1, ra: .55, rb: 1.2, smile: .7, prop: propWallet }, s, eo(seg(t, 4.4, 4.9))); }
      return mixPose(P0, { la: .2, lb: .1, ra: 2.7 + .25 * wave, rb: .25, smile: 1, open: 1 }, eo(seg(t, 141.0, 141.6)));
    }
    case 'fauji': return mixPose(P0, { la: .08, lb: 0, ra: 2.35, rb: 2.15, smile: .5 }, eo(seg(a, .5, .9)));
    case 'office': return mixPose(P0, { la: .1, lb: .1, ra: .6, rb: 2.2, smile: 1, open: a > 1 && a < 1.6 ? 1 : 0 }, eo(seg(a, .5, .9)));
    case 'dealer': return mixPose(P0, { la: 1.2 + .1 * Math.sin(t * 2), lb: .2, ra: .5, rb: 1.6, smile: .8, prop: propCalendar }, eo(seg(a, .3, .8)));
    case 'demo': return mixPose(P0, { la: .1, lb: .05, ra: 1.0 + .15 * Math.sin(t * 3), rb: 1.3, smile: .9, prop: propSticker }, eo(seg(a, .3, .8)));
    case 'mechanic': return mixPose(P0, { la: .1, lb: .2, ra: 1.3, rb: .2, smile: .3, brow: 2, prop: propTorch }, eo(seg(a, .4, .9)));
    case 'uncle': return mixPose(P0, { la: .1, lb: .05, ra: 2.6 + .3 * wave, rb: .3, smile: .9 }, eo(seg(a, .5, .9)));
    case 'officer': return mixPose(P0, { la: .05, lb: 0, ra: .6, rb: 1.9, smile: .8, prop: propPhone }, eo(seg(a, .4, .9)));
  }
  return P0;
}
// side-view cars as standees: the showroom's hero car with a price tag, and the old car that gets scrapped
function carSide(c, color, t, opt = {}) {
  const sq = opt.squash || 0;
  c.save(); c.scale(1 + .3 * sq, 1 - .62 * sq);
  c.fillStyle = 'rgba(40,30,20,.22)'; c.beginPath(); c.ellipse(0, 4, 170, 16, 0, 0, 7); c.fill();
  const body = new Path2D(); body.moveTo(-160, -30); body.lineTo(-158, -78); body.quadraticCurveTo(-150, -96, -120, -100); body.lineTo(-90, -104); body.lineTo(-56, -150); body.quadraticCurveTo(-46, -160, -26, -160);
  body.lineTo(60, -160); body.quadraticCurveTo(80, -158, 96, -138); body.lineTo(122, -104); body.quadraticCurveTo(160, -98, 166, -70); body.lineTo(168, -30); body.quadraticCurveTo(168, -18, 154, -18); body.lineTo(-150, -18); body.quadraticCurveTo(-160, -18, -160, -30); body.closePath();
  c.save(); c.lineWidth = 22; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(body); c.fillStyle = '#fff'; c.fill(body); c.restore();
  c.fillStyle = color; c.fill(body); c.lineWidth = 4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(body);
  if (opt.rust) { c.save(); c.clip(body); c.fillStyle = 'rgba(120,60,20,.45)'; for (const [x, y, r] of [[-110, -60, 22], [40, -40, 18], [120, -70, 14], [-30, -130, 10]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.restore(); }
  c.fillStyle = '#BFE0F4'; c.beginPath(); c.moveTo(-78, -106); c.lineTo(-50, -146); c.lineTo(-6, -146); c.lineTo(-6, -106); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(6, -106); c.lineTo(6, -146); c.lineTo(58, -146); c.quadraticCurveTo(72, -144, 82, -130); c.lineTo(100, -106); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#FFE27A'; c.beginPath(); c.roundRect(150, -84, 16, 14, 5); c.fill(); c.stroke(); c.fillStyle = '#E3412B'; c.beginPath(); c.roundRect(-160, -84, 10, 16, 4); c.fill(); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(-20, -96); c.lineTo(-4, -96); c.moveTo(70, -96); c.lineTo(86, -96); c.stroke();
  const spin = (opt.spin || 0);
  for (const wx of [-96, 104]) { c.save(); c.translate(wx, -18); c.beginPath(); c.arc(0, 0, 32, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(0, 0, 16, 0, 7); c.fillStyle = '#c9c4ba'; c.fill();
    c.rotate(spin); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 3; k++) { const a = k * 2.09; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); } c.stroke(); c.restore(); }
  c.restore();
  if (opt.tag) {   // the price tag hangs from the mirror and swings
    c.save(); c.translate(-20, -110); c.rotate(.18 * Math.sin(t * 2.2) + (opt.tagKick || 0)); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 40); c.stroke();
    c.translate(0, 40); c.rotate(-.08); c.beginPath(); c.moveTo(-58, 8); c.lineTo(-40, -10); c.lineTo(66, -10); c.lineTo(66, 54); c.lineTo(-40, 54); c.lineTo(-58, 36); c.closePath();
    c.fillStyle = '#FFF6D8'; c.fill(); c.lineWidth = 3.5; c.stroke(); c.beginPath(); c.arc(-42, 22, 5, 0, 7); c.stroke();
    c.fillStyle = RED; c.font = F(900, 26); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₹ ₹ ₹', 12, 10); c.fillStyle = INK; c.font = F(800, 13); c.fillText('STICKER PRICE', 12, 36); c.restore();
  }
}
function certificate(c, k) { c.save(); c.scale(k, k); c.rotate(-.08); c.beginPath(); c.roundRect(-80, -56, 160, 112, 8); c.fillStyle = '#FFF9E8'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = '#A0522D'; c.lineWidth = 2; c.strokeRect(-70, -46, 140, 92); c.fillStyle = INK; c.font = F(900, 17); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CERTIFICATE', 0, -22);
  c.fillStyle = GREY; c.font = F(600, 11); c.fillText('of deposit · scrapped', 0, -2); c.beginPath(); c.arc(42, 26, 15, 0, 7); c.fillStyle = '#A0522D'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(35, 26); c.lineTo(41, 32); c.lineTo(50, 19); c.stroke();
  c.fillStyle = 'rgba(27,28,30,.3)'; c.fillRect(-60, 16, 70, 4); c.fillRect(-60, 28, 50, 4); c.restore(); }

// the standees: who, where on the sheet (G), when they pop up (VO time), how tall (G), until when
const STANDEES = [
  { who: 'buyer', x: 10.9, y: 5.4, tp: -.2, h: 2.1, until: 999, seed: 1 },
  { who: 'buyer', x: 13.5, y: 40.15, tp: 133.2, h: 3.0, until: 999, seed: 9 },
  ...LINES.map((L, i) => ({ who: L.who, x: L.X - 1.05, y: L.st[0][0] + .45, tp: L.stT[0] - .35, h: 2.3, until: 127.0, seed: i + 2, line: i })),
];
function walkY(i, t) {   // each route's person walks down beside the car, from the first station to the last
  const L = LINES[i], s = headS(L, t), q = pointAt(L.path, s), y0 = L.st[0][0] + .45, y1 = L.st[L.st.length - 1][0] + .45;
  return clamp(q[1] / G + .55, y0, y1);
}
const CARS = [ { kind: 'hero', x: 15.9, y: 5.5, tp: -.2, h: 1.35, until: 999 }, { kind: 'old', x: 21.2, y: 16.2, tp: LINES[5].stT[0] - .9, h: 1.2, until: 127.0 } ];
function standeeK(t, tp, until) { const u = seg(t, tp, tp + .5); const d = seg(t, until, until + .5); return { k: u <= 0 ? 0 : back(u), fade: 1 - d }; }
function drawStandees(c, t, b, view) {
  const items = [];
  for (const s of STANDEES) { const st = standeeK(t, s.tp, s.until); if (st.k <= 0 || st.fade <= 0) continue;
    let y = s.y, walk = 0, ph = 0;
    if (s.line != null) { const yA = walkY(s.line, t), yB = walkY(s.line, t + .1); y = yA; walk = clamp(Math.abs(yB - yA) / .1 / .7); ph = yA * 2 * Math.PI * 1.15; }
    const q = toScreen(b, s.x * G, y * G); if (!q) continue; items.push({ s, st, q, car: false, walk, ph }); }
  for (const s of CARS) { const st = standeeK(t, s.tp, s.until); if (st.k <= 0 || st.fade <= 0) continue; const q = toScreen(b, s.x * G, s.y * G); if (!q) continue; items.push({ s, st, q, car: true }); }
  items.sort((a, b2) => b2.q[2] - a.q[2]);
  for (const it of items) {
    const { s, st, q } = it; const pxPerU = FOCAL / q[2]; const hpx = s.h * G * pxPerU;
    if (hpx < 18 || q[0] < -300 || q[0] > SW + 300 || q[1] < -100 || q[1] > SH + 500) continue;
    const blur = clamp((view.ap || 0) * Math.abs(q[2] - b.D) / q[2] * .55, 0, 7);
    c.save(); c.globalAlpha = st.fade; if (blur > .6) c.filter = `blur(${blur.toFixed(1)}px)`;
    c.translate(q[0], q[1]);
    c.fillStyle = 'rgba(60,45,30,.20)'; c.beginPath(); c.ellipse(0, 0, hpx * .26, hpx * .045, 0, 0, 7); c.fill();
    c.scale(1, st.k);   // pop up from the paper
    if (it.car) {
      const k = hpx / 170; c.scale(k, k);
      if (s.kind === 'hero') carSide(c, '#E8453C', t, { tag: true, tagKick: t > 4.4 && t < 5.2 ? .3 * Math.sin((t - 4.4) * 12) * (1 - (t - 4.4) / .8) : 0 });
      else { const sq = eio(seg(t, LINES[5].stT[0] + .2, LINES[5].stT[0] + .75)); carSide(c, '#8E8A6B', t, { rust: true, squash: sq });
        const ck = seg(t, LINES[5].stT[1] - .25, LINES[5].stT[1] + .2); if (ck > 0) { c.save(); c.translate(0, -150 - 70 * eo(ck)); certificate(c, back(ck)); c.restore(); } }
    } else { const k = hpx / 320; c.scale(k, k); drawPerson(c, PEOPLE[s.who], walkPose(poseFor(s.who, t, s.tp), it.walk || 0, it.ph || 0), t, s.seed); }
    c.restore();
  }
}

// ------------------------------------------------------------ screen layer: route plate, subtitles
function wrapCue(c, text, maxW) {
  // words carry coloured parts; punctuation right after a red keyword joins that word (no stray space)
  const toks = []; let red = false;
  for (const part of text.split('**')) { const ws = part.split(' '); ws.forEach((w, i) => { if (!w) return;
    if (i === 0 && !part.startsWith(' ') && toks.length && /^[,.!?;:]/.test(w)) toks[toks.length - 1].parts.push({ w, red }); else toks.push({ parts: [{ w, red }] }); }); red = !red; }
  const lines = [[]]; let wNow = 0; const sp = c.measureText(' ').width;
  for (const tk of toks) { tk.parts.forEach(p => p.wd = c.measureText(p.w).width); const w = tk.parts.reduce((s, p) => s + p.wd, 0);
    if (wNow + w > maxW && lines[lines.length - 1].length) { lines.push([]); wNow = 0; } lines[lines.length - 1].push({ ...tk, wd: w }); wNow += w + sp; }
  return { lines, sp };
}
function drawSubtitle(c, t) {
  if (t > CUE_END) return; let i = -1; for (let k = 0; k < CUES.length; k++) if (t >= CUES[k][0] - .05) i = k; if (i < 0) return;
  const t0 = CUES[i][0], a = ss(seg(t, t0 - .05, t0 + .16)) * (1 - ss(seg(t, CUE_END - .25, CUE_END)));
  c.save(); c.font = F(800, 46); const { lines, sp } = wrapCue(c, CUES[i][1], 860);
  const lh = 58, h = lines.length * lh + 34; const widths = lines.map(l => l.reduce((s, tk) => s + tk.wd, 0) + sp * (l.length - 1)); const bw = Math.max(...widths) + 64;
  const cy = 1478 - (1 - eo(seg(t, t0 - .05, t0 + .22))) * -14; const y0 = cy - h / 2;
  c.globalAlpha = a; c.shadowColor = 'rgba(60,45,30,.25)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
  c.beginPath(); c.roundRect(540 - bw / 2, y0, bw, h, 22); c.fillStyle = 'rgba(252,249,242,.96)'; c.fill(); c.shadowColor = 'transparent';
  c.lineWidth = 3; c.strokeStyle = 'rgba(27,28,30,.85)'; c.stroke();
  c.textBaseline = 'middle';
  lines.forEach((l, j) => { let x = 540 - widths[j] / 2; const y = y0 + 17 + lh * j + lh / 2; for (const tk of l) { let px = x; for (const p of tk.parts) { c.fillStyle = p.red ? RED : INK; c.fillText(p.w, px, y); px += p.wd; } x += tk.wd + sp; } });
  c.restore();
}
function drawPlate(c, t) {
  for (const p of PLATES) {
    const [t0, t1, label, li] = p; if (t < t0 - .1 || t > t1 + .4) continue;
    const ain = eo(seg(t, t0, t0 + .45)), aout = 1 - ss(seg(t, t1, t1 + .35));
    const a = Math.min(ain, aout); if (a <= 0) continue;
    const L = li >= 0 ? LINES[li] : null, col = L ? L.color : RED;
    const y = 340 - 40 * (1 - ain), x0 = 90, w = 900, h = 112;
    c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(60,45,30,.25)'; c.shadowBlur = 20; c.shadowOffsetY = 8;
    c.beginPath(); c.roundRect(x0, y, w, h, 24); c.fillStyle = 'rgba(252,249,242,.97)'; c.fill(); c.shadowColor = 'transparent';
    c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.fillStyle = col; c.beginPath(); c.roundRect(x0, y, 16, h, [24, 0, 0, 24]); c.fill();
    let tx = x0 + 44;
    if (L) { c.beginPath(); c.arc(x0 + 82, y + h / 2, 34, 0, 7); c.fillStyle = col; c.fill(); c.fillStyle = '#fff'; c.font = F(900, 38); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L.n, x0 + 82, y + h / 2 + 2); tx = x0 + 136; }
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = INK;
    let fs = 44; c.font = F(900, fs); while (c.measureText(label).width > (x0 + w - 36 - tx) && fs > 26) { fs -= 2; c.font = F(900, fs); }
    if (L && L.stamp && t > L.stamp[1]) { c.font = F(900, Math.min(fs, 34)); fs = Math.min(fs, 34); }
    const yl = L && L.stamp && t > L.stamp[1] ? y + h / 2 - 20 : y + h / 2;
    c.fillText(label, tx, yl);
    if (L && L.stamp && t > L.stamp[1]) {   // stamp lands under the route name
      const u = seg(t, L.stamp[1], L.stamp[1] + .22), k = lerp(1.8, 1, eo(u));
      c.save(); c.translate(tx, y + h / 2 + 24); c.scale(k, k); c.globalAlpha *= u; c.font = F(900, 26); const sw = c.measureText(L.stamp[0]).width;
      c.rotate(-.03); c.lineWidth = 3.5; c.strokeStyle = RED; c.beginPath(); c.roundRect(-8, -18, sw + 16, 36, 6); c.stroke(); c.fillStyle = RED; c.fillText(L.stamp[0], 0, 1); c.restore();
    }
    c.restore();
  }
}

// ------------------------------------------------------------ frame
const glC = document.getElementById('gl'), ov = document.getElementById('ov'), oc = ov.getContext('2d');
const mapC = document.createElement('canvas'), mc = mapC.getContext('2d');
let plane = null;
function fit() { for (const k of [glC, ov]) { k.width = innerWidth; k.height = innerHeight; } }
fit();
function regionFor(b) {
  const maxT = b.D * 4.5, xs = [], ys = [];
  for (let i = 0; i <= 12; i++) for (const [sx, sy] of [[i * 90, 0], [i * 90, 1920], [0, i * 160], [1080, i * 160]]) { const q = toPlane(b, sx, sy, maxT); xs.push(q[0]); ys.push(q[1]); }
  let x0 = Math.min(...xs) - 30, x1 = Math.max(...xs) + 30, y0 = Math.min(...ys) - 30, y1 = Math.max(...ys) + 30;
  x0 = Math.max(x0, SHEET[0] - 40); y0 = Math.max(y0, SHEET[1] - 40); x1 = Math.min(x1, SHEET[2] + 40); y1 = Math.min(y1, SHEET[3] + 40);
  if (x1 <= x0) x1 = x0 + 10; if (y1 <= y0) y1 = y0 + 10;
  const near = toPlane(b, 540, 1920, maxT), zn = FOCAL / Math.max(1, near[2]);
  const want = 1.35 * Math.max(b.c.z, Math.min(zn, b.c.z * 2.2)) * (innerHeight / 1920);
  const s = Math.min(want, 4096 / (x1 - x0), 4096 / (y1 - y0));
  return { x0, y0, x1, y1, s };
}
function render(tFilm) {
  const t = tFilm - LEAD;
  if (glC.width !== innerWidth) fit();
  const view = camera(t), b = basis(view);
  const R = regionFor(b);
  const w = Math.max(2, Math.ceil((R.x1 - R.x0) * R.s)), h = Math.max(2, Math.ceil((R.y1 - R.y0) * R.s));
  if (mapC.width !== w || mapC.height !== h) { mapC.width = w; mapC.height = h; } else { mc.setTransform(1, 0, 0, 1, 0, 0); mc.clearRect(0, 0, w, h); }
  mc.setTransform(R.s, 0, 0, R.s, -R.x0 * R.s, -R.y0 * R.s);
  drawMap(mc, t, view);
  plane.draw(b, [R.x0, R.y0, R.x0 + w / R.s, R.y0 + h / R.s], mapC, { sheet: SHEET, focusD: b.D, aperture: view.ap || 0, vig: .1, dim: 0 });
  const SX = innerWidth / SW;
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, ov.width, ov.height); oc.setTransform(SX, 0, 0, SX, 0, 0);
  drawStandees(oc, t, b, view);
  drawPlate(oc, t);
  drawSubtitle(oc, t);
  if (window.__safe) { oc.strokeStyle = 'rgba(0,160,255,.8)'; oc.lineWidth = 3; oc.strokeRect(60, 300, 960, 1240); }
}
window.render = render; window.DUR = DUR; window.FPS = FPS;

// ------------------------------------------------------------ sound events (film time)
function events() {
  const ev = [], T = x => +(x + LEAD).toFixed(3);
  for (const L of LINES) {
    ev.push({ t: T(L.t0), type: 'roll', d: +(L.t1 - L.t0).toFixed(2) });
    L.stT.forEach(tl => ev.push({ t: T(tl), type: 'pop' }));
    ev.push({ t: T(L.t1), type: L === LINES[0] ? 'thump' : 'pop', v: 1.2 });
    if (L.stamp) ev.push({ t: T(L.stamp[1]), type: 'stamp' });
  }
  for (const k of LINKS) ev.push({ t: T(k.t), type: 'thump', v: .7 });
  for (const s of STANDEES) if (s.tp > 0) ev.push({ t: T(s.tp), type: 'paper' });
  ev.push({ t: T(LINES[5].stT[0] + .25), type: 'crunch' });
  ev.push({ t: T(BONUS.t1 - .1), type: 'pop' });
  for (const p of PLATES) ev.push({ t: T(p[0]), type: 'card' });
  LINES.forEach((L, i) => ev.push({ t: T(6.0 + i * .18), type: 'tick' }));
  ev.push({ t: T(133.4), type: 'thump', v: .8 }); ev.push({ t: T(6.7), type: 'stamp' });
  ev.push({ t: T(VO_END + .1), type: 'stamp' });
  return ev.sort((a, b) => a.t - b.t);
}
window.EV = events();

// ------------------------------------------------------------ boot
Promise.all(['600 20px Inter', '700 20px Inter', '800 20px Inter', '900 20px Inter'].map(f => document.fonts.load(f, 'A1₹'))).then(() => document.fonts.ready).then(() => {
  try { plane = window.makePlane(glC, paperTexture()); } catch (e) { console.warn('no WebGL: events only', e.message); plane = { draw() {} }; }
  render(0);
  window.READY = true;
});
})();
