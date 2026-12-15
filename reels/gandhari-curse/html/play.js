// Gandhari Ka Shraap — painted plates and cut-outs (Codex, Pahari miniature look) moved in a 2.5D multiplane.
// window.render(t) draws one frame at second t; everything is a pure function of t.
const cv = document.querySelector('canvas'); let c = cv.getContext('2d');
const W = 1080, H = 1920, WW = 1280, WH = 1920, PI = Math.PI, { sin, cos, min, max, abs } = Math;
cv.width = innerWidth; cv.height = innerHeight;
let T = 0;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const ss = (a, b, t = T) => { let x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const rnd = i => { let x = sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// keyframes [[u, a, b, …], …] → values at u (eased)
function K(u, k) { if (u <= k[0][0]) return k[0].slice(1); for (let i = 0; i < k.length - 1; i++) { let a = k[i], b = k[i + 1]; if (u < b[0]) { let v = (u - a[0]) / (b[0] - a[0]); v = v * v * (3 - 2 * v); return a.slice(1).map((q, j) => q + (b[j + 1] - q) * v); } } return k.at(-1).slice(1); }

// ---------- assets ----------
const PLATES = ['forest', 'kurukshetra', 'dwarka', 'gate', 'hall', 'shore', 'balcony', 'prabhasa', 'prabhasa_after', 'sky', 'road', 'flood', 'ashram', 'sea_end'].map(n => 'plate_' + n);
const CUTS = ['k_seated', 'k_folded', 'k_bust', 'k_back', 'k_reeds', 'k_bless', 'k_vision', 'g_walk', 'g_curse', 'g_face', 'pandavas', 'sages', 'sage_curse', 'youths_samba', 'ugrasena', 'musala', 'drummer', 'reeds', 'feast', 'satyaki', 'kritavarma', 'fight', 'balarama', 'shesha', 'jara_bow', 'jara_kneel', 'daruka', 'caravan', 'arjuna_bow', 'robbers', 'vyasa', 'arjuna_sit', 'feather'];
const IMG = {};
let pending = PLATES.length + CUTS.length;
const loaded = () => { if (--pending === 0) document.fonts.ready.then(() => { render(0); window.READY = true; }); };
for (const n of [...PLATES, ...CUTS]) { const im = new Image(); im.onload = im.onerror = loaded; im.src = 'img/' + n + (n.startsWith('plate_') ? '.jpg' : '.png'); IMG[n] = im; }
const ok = n => IMG[n] && IMG[n].naturalWidth > 0;

// ---------- camera (world = a 2:3 plate drawn 1280×1920) ----------
let CAM = { x: 640, y: 960, z: 1.1 };
function cam(x, y, z) { let hw = 540 / z, hh = 960 / z; CAM = { x: clamp(x, hw, WW - hw), y: clamp(y, hh, WH - hh), z }; }
function camK(u, k) { let [x, y, z] = K(u, k); cam(x, y, z); }
function L(p, fn) { c.save(); let z = 1 + (CAM.z - 1) * p; c.translate(540, 960); c.scale(z, z); c.translate(-(640 + (CAM.x - 640) * p), -(960 + (CAM.y - 960) * p)); fn(); c.restore(); }
function A(a, fn) { if (a <= 0.001) return; c.save(); c.globalAlpha *= min(1, a); fn(); c.restore(); }
function shake(a) { c.translate(a * sin(T * 53), a * cos(T * 47)); }

function plate(n, blur = 0, tint = null) {
  if (!ok(n)) { c.fillStyle = '#efe3c8'; c.fillRect(-200, -200, WW + 400, WH + 400); return; }
  const im = IMG[n], s = max(WW / im.naturalWidth, WH / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
  c.save(); if (blur) c.filter = `blur(${blur}px)`;
  c.drawImage(im, (WW - w) / 2, (WH - h) / 2, w, h); c.restore();
  if (tint) { c.fillStyle = tint; c.fillRect(-200, -200, WW + 400, WH + 400); }
}
// a cut-out with its anchor (default: bottom centre) at world x,y and height h
function sprite(n, x, y, h, o = {}) {
  if (!ok(n)) return;
  const im = IMG[n], w = h * im.naturalWidth / im.naturalHeight, ph = o.ph || 0;
  c.save(); c.globalAlpha *= o.a ?? 1;
  if (o.blur) c.filter = `blur(${o.blur}px)`;
  c.translate(x, y + (o.bob ? -abs(sin(T * (o.bobf || 6) + ph)) * o.bob : 0));
  if (o.sh) { c.save(); c.globalAlpha *= .22; c.fillStyle = '#5a3414'; c.beginPath(); c.ellipse(0, 0, w * .32, h * .025, 0, 0, 2 * PI); c.fill(); c.restore(); }
  c.rotate((o.rot || 0) + (o.sw ?? .006) * sin(T * 1.1 + ph));
  const br = o.br ?? .007; c.scale((o.flip ? -1 : 1) * (1 - br * .4 * sin(T * 2.1 + ph)), 1 + br * sin(T * 2.1 + ph));
  const ay = o.mid ? h / 2 : h;
  if (o.reveal !== undefined) { c.beginPath(); c.rect(-w, -ay + h * (1 - o.reveal), 2 * w, h * o.reveal + 4); c.clip(); }
  c.drawImage(im, -w / 2, -ay, w, h);
  if (o.sheen !== undefined) { // a band of light sweeping across the figure only
    const b = sheenBuf(w, h); const g = b.getContext('2d'); g.clearRect(0, 0, b.width, b.height);
    g.drawImage(im, 0, 0, b.width, b.height); g.globalCompositeOperation = 'source-atop';
    const gx = b.width * (o.sheen * 1.6 - .3), gr = g.createLinearGradient(gx - 120, 0, gx + 120, b.height * .3);
    gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(.5, 'rgba(255,248,225,.75)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, b.width, b.height); g.globalCompositeOperation = 'source-over';
    c.drawImage(b, -w / 2, -ay, w, h);
  }
  c.restore();
}
let _sheen = null; function sheenBuf(w, h) { if (!_sheen) _sheen = document.createElement('canvas'); _sheen.width = min(900, Math.ceil(w)); _sheen.height = Math.ceil(_sheen.width * h / w); return _sheen; }
const P = (n, x, y, h, fx, fy) => { // world point of a fraction (fx, fy) of a sprite drawn by sprite(n,x,y,h)
  if (!ok(n)) return [x, y - h / 2]; const im = IMG[n], w = h * im.naturalWidth / im.naturalHeight; return [x - w / 2 + fx * w, y - h + fy * h]; };

// ---------- living details ----------
function glow(x, y, r, a, col = '255,226,150') { if (a <= 0) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
function dust(n, a, wind = 60, col = '214,180,120', y0 = 0, y1 = WH) {
  for (let i = 0; i < n; i++) { const x = ((rnd(i) * 1700 + T * wind * (0.6 + rnd(i + 9))) % 1700) - 200, y = y0 + rnd(i + 3) * (y1 - y0) + 30 * sin(T * .7 + i), r = 40 + 120 * rnd(i + 5);
    glow(x, y, r, a * (.25 + .35 * rnd(i + 7)), col); } }
function leaves(n, a, col = ['#6f8f3a', '#a7a33f', '#c98d2f']) {
  for (let i = 0; i < n; i++) { const sp = 50 + 60 * rnd(i), y = ((rnd(i + 2) * 2200 + T * sp) % 2200) - 140, x = rnd(i + 4) * 1400 - 60 + 60 * sin(T * .9 + i * 2);
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(T * (1 + rnd(i)) + i); c.scale(1, .55 + .45 * sin(T * 2 + i));
    c.fillStyle = col[i % col.length]; c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(13, 0, 0, 18); c.quadraticCurveTo(-13, 0, 0, -16); c.fill(); c.restore(); } }
function petals(n, a) { leaves(n, a, ['#f4b3c2', '#f7d36b', '#ffffff', '#f19a9a']); }
function crows(n, a, y0 = 300, sp = 1) {
  for (let i = 0; i < n; i++) { const x = ((rnd(i) * 1500 + T * 90 * sp * (.7 + rnd(i + 1))) % 1600) - 200, y = y0 + rnd(i + 2) * 260 + 20 * sin(T * 1.4 + i), f = sin(T * 8 + i * 1.7), s = .8 + .6 * rnd(i + 3);
    c.save(); c.globalAlpha *= a; c.strokeStyle = '#2d2420'; c.lineWidth = 4 * s; c.lineCap = 'round'; c.beginPath();
    c.moveTo(x - 22 * s, y - 10 * f * s); c.quadraticCurveTo(x - 8 * s, y - 3 * s, x, y + 3 * s); c.quadraticCurveTo(x + 8 * s, y - 3 * s, x + 22 * s, y - 10 * f * s); c.stroke(); c.restore(); } }
function shafts(a, ang = .35, col = '255,236,180') {
  c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i++) { const x = 100 + i * 260 + 60 * sin(T * .2 + i), w = 70 + 60 * rnd(i);
    c.save(); c.translate(x, -100); c.rotate(ang); const g = c.createLinearGradient(-w, 0, w, 0);
    const k = a * (.35 + .25 * sin(T * .5 + i * 2)); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.5, `rgba(${col},${k})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(-w, 0, 2 * w, 2600); c.restore(); }
  c.restore(); }
function smoke(x, y, a, n = 10) { for (let i = 0; i < n; i++) { const v = ((T * .18 + i / n) % 1); glow(x + 60 * sin(T * .6 + i) * v + 40 * v, y - v * 520, 40 + 110 * v, a * (1 - v) * .5, '235,225,210'); } }
function shimmer(y0, y1, a, sp = 1) {
  c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(255,255,250,.85)'; c.lineCap = 'round';
  for (let i = 0; i < 60; i++) { const y = y0 + rnd(i) * (y1 - y0), x = ((rnd(i + 1) * 1500 + T * 26 * sp * (rnd(i + 2) - .3)) % 1500) - 110, l = 20 + 50 * rnd(i + 3);
    c.globalAlpha = a * (.25 + .5 * (.5 + .5 * sin(T * 2.4 + i))); c.lineWidth = 2 + 3 * (y - y0) / (y1 - y0 + 1); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); }
  c.restore(); }
function glints(x, y, w, h, n, a, col = '255,232,160') { for (let i = 0; i < n; i++) { const k = .5 + .5 * sin(T * (3 + 4 * rnd(i)) + i * 9); glow(x + rnd(i) * w, y + rnd(i + 1) * h, 6 + 16 * k, a * k, col); } }
function clouds(a, sp, y0 = 120, col = 'rgba(255,248,236,.8)') {
  c.save(); c.globalAlpha *= a; c.fillStyle = col;
  for (let i = 0; i < 7; i++) { const x = ((rnd(i) * 1800 + T * sp * (60 + 60 * rnd(i + 1))) % 1900) - 300, y = y0 + rnd(i + 2) * 500, s = .7 + .8 * rnd(i + 3);
    for (const [dx, dy, rx, ry] of [[-80, 10, 90, 40], [0, -18, 110, 58], [95, 6, 85, 40], [10, 24, 170, 30]]) { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, 2 * PI); c.fill(); } }
  c.restore(); }
function arrow(x, y, len, ang, a = 1) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang);
  c.strokeStyle = '#8a6537'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-len / 2, 0); c.lineTo(len / 2, 0); c.stroke();
  c.fillStyle = '#5b5f66'; c.strokeStyle = '#2e2a26'; c.lineWidth = 3; c.beginPath(); c.moveTo(len / 2 + 44, 0); c.lineTo(len / 2 - 4, -15); c.lineTo(len / 2 + 6, 0); c.lineTo(len / 2 - 4, 15); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#e9e2cf'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-len / 2 + 8, 0); c.lineTo(-len / 2 - 26, s * 20); c.lineTo(-len / 2 + 40, s * 4); c.closePath(); c.fill(); c.strokeStyle = '#8a6537'; c.stroke(); }
  c.restore(); }
function ripples(x, y, a) { for (let i = 0; i < 4; i++) { const v = (T * .25 + i / 4) % 1; c.save(); c.globalAlpha *= a * (1 - v) * .7; c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 40 + 320 * v, 10 + 70 * v, 0, 0, 2 * PI); c.stroke(); c.restore(); } }
function waveBand(top, a) { // stylised curling waves rising over the city
  c.save(); c.globalAlpha *= a;
  for (let r = 0; r < 4; r++) { const y = top + r * 120, ph = r * 1.3;
    c.fillStyle = ['#7fb7c4', '#5d9fb2', '#4a8aa1', '#3f7b92'][r]; c.beginPath(); c.moveTo(-200, WH + 400);
    for (let x = -200; x <= WW + 200; x += 20) c.lineTo(x, y + 26 * sin(x * .012 + T * 2.2 + ph) + 14 * sin(x * .031 - T * 1.4));
    c.lineTo(WW + 200, WH + 400); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 6; c.beginPath();
    for (let x = -200; x <= WW + 200; x += 20) { const yy = y + 26 * sin(x * .012 + T * 2.2 + ph) + 14 * sin(x * .031 - T * 1.4); x === -200 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
  for (let i = 0; i < 40; i++) glow(rnd(i) * WW, top - 20 + 40 * sin(T * 3 + i), 18 + 20 * rnd(i + 1), .55, '255,255,255');
  c.restore(); }
function haze(a, col = '246,228,196') { if (a <= 0) return; c.fillStyle = `rgba(${col},${a})`; c.fillRect(-300, -300, WW + 600, WH + 600); }

// ---------- shots: [start, end, draw(t, u), fade-in seconds] ----------
const SHOTS = [];
const shot = (a, b, f, x = .5) => SHOTS.push([a, b, f, x]);

// 1 · the hook: a foot, an arrow, then Gandhari
const KS = [640, 1700, 980]; // k_seated in the forest: x, y, height
shot(0, 8.6, (t, u) => {
  const [fx, fy] = P('k_seated', ...KS, FOOT[0], FOOT[1]);
  camK(u, [[0, fx, fy, 2.7], [.5, fx, fy - 20, 2.45], [1, 640, 1180, 1.15]]);
  L(1, () => { plate('plate_forest'); });
  L(1, () => { sprite('k_seated', ...KS, { br: .004, sh: 1 }); arrow(fx + 150, fy + 70, 260, -.08); });
  L(1.25, () => shafts(.9));
  leaves(16, .9);
}, 0);
shot(8.6, 12.7, (t, u) => {
  cam(640, 900, lerp(1.15, 1.3, u));
  L(1, () => { plate('plate_kurukshetra', 8); dust(10, .5, 90); });
  L(1.1, () => sprite('g_face', lerp(560, 600, u), 1960, 1650, { br: .003 }));
  dust(8, .6, 160, '220,190,140');
}, 0);

// 2 · Kurukshetra: the curse and the smile
shot(12.7, 18.2, (t, u) => {
  camK(u, [[0, 420, 1000, 1.2], [1, 820, 1040, 1.18]]);
  L(1, () => { plate('plate_kurukshetra'); smoke(1050, 980, .6); crows(6, .9, 320); });
  L(1, () => sprite('g_walk', lerp(260, 760, u), 1640, 980, { bob: 6, bobf: 3.2, sh: 1, sw: .01 }));
  L(1.3, () => dust(12, .7, 120));
});
shot(18.2, 23.7, (t, u) => {
  camK(u, [[0, 640, 1080, 1.12], [1, 700, 1020, 1.22]]);
  L(1, () => { plate('plate_kurukshetra'); crows(4, .7, 300, .6); });
  L(1, () => sprite('k_folded', 360, 1420, 760, { sh: 1, flip: KFOLD_FLIP }));
  L(1.15, () => sprite('g_curse', 860, 1900, 1280, { sh: 1, flip: GCURSE_FLIP, sw: .012 }));
  L(1.3, () => dust(14, .55 + .3 * u, 150));
});
shot(23.7, 29.6, (t, u) => {
  const [gx, gy] = P('g_curse', 700, 2050, 1700, .5, .3);
  camK(u, [[0, gx - 60, gy, 1.25], [1, gx + 60, gy + 40, 1.45]]);
  L(1, () => plate('plate_kurukshetra', 6, 'rgba(200,150,90,.08)'));
  L(1, () => sprite('g_curse', 700, 2050, 1700, { flip: GCURSE_FLIP, sw: .015, br: .006 }));
  c.save(); shake(2 * ss(23.7, 24.2) * (1 - ss(25, 26))); dust(22, .9, 260, '225,190,130'); c.restore();
}, 0);
shot(29.6, 34.1, (t, u) => {
  cam(640, 960, lerp(1.1, 1.22, u));
  L(1, () => { plate('plate_kurukshetra', 10); dust(10, .6, 200); });
  L(1.05, () => sprite('g_face', 640, 1990, 1700, { br: .004 }));
  dust(14, .8, 240, '225,190,130');
});
shot(34.1, 35.9, (t, u) => {
  cam(640, 1080, lerp(1.2, 1.32, u));
  L(1, () => plate('plate_kurukshetra'));
  L(1, () => sprite('pandavas', 640, 1660, 760, { sh: 1, br: .004 }));
  L(1.3, () => dust(8, .5, 80));
});
shot(35.9, 42.0, (t, u) => {
  cam(640, 1000, lerp(1.05, 1.18, u));
  L(1, () => { plate('plate_kurukshetra', 9); glow(640, 700, 700, .25); });
  L(1.05, () => sprite('k_bust', 640, 1990, 1500, { br: .004, sw: .003 }));
  dust(6, .35, 60);
});
shot(42.0, 46.4, (t, u) => {
  camK(u, [[0, 700, 1040, 1.15], [1, 640, 1000, 1.25]]);
  L(1, () => plate('plate_kurukshetra', 3));
  L(1, () => sprite('k_folded', 820, 1720, 1250, { sh: 1, flip: KFOLD_FLIP }));
  L(1.4, () => sprite('g_face', 140, 2150, 1500, { blur: 7, a: .95, flip: true }));
  L(1.3, () => dust(6, .4, 60));
});

// 3 · Dwarka, thirty-six years later
shot(46.4, 50.2, (t, u) => {
  camK(u, [[0, 640, 600, 1.45], [1, 640, 1050, 1.15]]);
  L(1, () => { plate('plate_dwarka'); shimmer(1150, 1900, .7); crows(5, .5, 520, .5); });
  clouds(.7 * (1 - u), 6 - 5 * u, 100);
});
shot(50.2, 53.5, (t, u) => {
  camK(u, [[0, 760, 1040, 1.15], [1, 640, 1080, 1.2]]);
  L(1, () => plate('plate_gate'));
  L(1, () => sprite('sages', lerp(1160, 700, u), 1700, 700, { flip: SAGES_FLIP, bob: 5, bobf: 3, sh: 1 }));
});
shot(53.5, 58.4, (t, u) => {
  camK(u, [[0, 640, 1080, 1.12], [1, 600, 1100, 1.22]]);
  L(1, () => plate('plate_gate'));
  L(1, () => sprite('sages', 1000, 1620, 600, { flip: SAGES_FLIP, sh: 1 }));
  L(1.1, () => sprite('youths_samba', 430, 1780, 820, { sh: 1, bob: 3, bobf: 5 }));
});
shot(58.4, 63.4, (t, u) => {
  const [x, y] = P('youths_samba', 560, 1900, 1150, .5, .35);
  camK(u, [[0, x, y, 1.25], [1, x + 30, y, 1.4]]);
  L(1, () => plate('plate_gate', 5));
  L(1, () => sprite('youths_samba', 560, 1900, 1150, { bob: 4, bobf: 5 }));
});
shot(63.4, 70.9, (t, u) => {
  camK(u, [[0, 640, 820, 1.25], [1, 640, 900, 1.42]]);
  L(1, () => { plate('plate_gate', 4); haze(.18 * ss(63.6, 65), '120,96,80'); });
  clouds(.55, 9, 40, 'rgba(240,232,220,.7)');
  L(1.1, () => sprite('sage_curse', 640, 2000, 1650, { br: .005 }));
  glow(640, 500, 600, .2 * sin(PI * u));
});
shot(70.9, 73.85, (t, u) => {
  camK(u, [[0, 640, 1000, 1.12], [1, 640, 1080, 1.6]]);
  L(1, () => plate('plate_hall'));
  L(1, () => { sprite('musala', 640, 1060, 300, { mid: 1, rot: -.35, sw: 0, br: 0 }); glints(480, 1000, 320, 120, 6, .7, '255,255,255'); });
});
shot(73.85, 77.4, (t, u) => {
  camK(u, [[0, 600, 1100, 1.15], [1, 680, 1120, 1.25]]);
  L(1, () => plate('plate_hall'));
  L(1, () => { sprite('ugrasena', 640, 1720, 820, { sh: 1 }); for (let i = 0; i < 18; i++) { const v = (T * .5 + i / 18) % 1; glow(700 + 160 * rnd(i) + 80 * v, 1500 - 260 * v, 10 + 20 * v, .5 * (1 - v), '70,70,74'); } });
});
shot(77.4, 80.0, (t, u) => {
  camK(u, [[0, 500, 1080, 1.15], [1, 780, 1080, 1.15]]);
  L(1, () => plate('plate_gate'));
  L(1, () => sprite('drummer', lerp(240, 980, u), 1720, 820, { bob: 10, bobf: 6, sh: 1, sw: .02 }));
});
shot(80.0, 85.6, (t, u) => {
  camK(u, [[0, 640, 1250, 1.2], [1, 640, 1350, 1.4]]);
  L(1, () => { plate('plate_shore'); shimmer(1150, 1700, .7, 1.4); glints(150, 1380, 1000, 300, 30, .8 * (1 - ss(83, 85.6))); });
  L(1, () => sprite('reeds', 640, 1800, 950, { reveal: ss(81, 85), sw: .02 }));
  L(1.4, () => sprite('reeds', 1180, 2050, 900, { reveal: ss(82, 85.4), sw: .03, blur: 5 }));
});

// 4 · omens and Prabhasa
shot(85.6, 91.2, (t, u) => {
  camK(u, [[0, 700, 900, 1.12], [1, 620, 960, 1.25]]);
  L(1, () => { plate('plate_balcony'); crows(9, .9, 260, .8); haze(.12, '214,176,120'); });
  L(.9, () => A(.32 * ss(87.8, 89.5), () => sprite('g_face', 900, 980, 900, { br: .002 })));
  L(1.1, () => sprite('k_back', 420, 2000, 1350, { br: .004 }));
  dust(8, .5, 70);
});
shot(91.2, 95.8, (t, u) => {
  camK(u, [[0, 480, 1080, 1.15], [1, 800, 1080, 1.15]]);
  L(1, () => { plate('plate_prabhasa'); shimmer(800, 1100, .5); });
  L(1, () => sprite('feast', 640, 1760, 680, { br: .006, bob: 2, bobf: 2 }));
  glow(300, 1300, 400, .15); glow(950, 1250, 400, .15);
});
shot(95.8, 99.5, (t, u) => {
  camK(u, [[0, 640, 1080, 1.15], [1, 600, 1060, 1.3]]);
  L(1, () => plate('plate_prabhasa', 3));
  L(1, () => { sprite('kritavarma', 960, 1760, 1080, { flip: KRITA_FLIP, sh: 1 }); sprite('satyaki', 360, 1820, 1150, { flip: SATY_FLIP, sh: 1, sw: .012 }); });
});
shot(99.5, 104.9, (t, u) => {
  const [x, y] = P('satyaki', 460, 2050, 1600, .5, .3);
  camK(u, [[0, x, y, 1.2], [1, x - 20, y + 20, 1.35]]);
  L(1, () => plate('plate_prabhasa', 7));
  L(1.2, () => sprite('kritavarma', 1150, 2000, 1400, { flip: KRITA_FLIP, blur: 6 }));
  L(1, () => sprite('satyaki', 460, 2050, 1600, { flip: SATY_FLIP, sw: .015 }));
});
shot(104.9, 106.6, (t, u) => {
  cam(640, 1100, lerp(1.15, 1.3, u));
  L(1, () => { plate('plate_prabhasa'); sprite('fight', 640, 1700, 620); });
  c.save(); shake(4); dust(30, .9, 300, '215,180,130'); c.restore();
}, .3);
shot(106.6, 115, (t, u) => {
  const [x, y] = P('k_reeds', 640, 1960, 1550, .55, .4);
  camK(u, [[0, x, y + 60, 1.12], [1, x, y, 1.45]]);
  L(1, () => { plate('plate_prabhasa_after', 8); dust(14, .6, 120); });
  L(1, () => sprite('k_reeds', 640, 1960, 1550, { sheen: ss(110.5, 114.5), sw: .004 }));
  const [rx, ry] = P('k_reeds', 640, 1960, 1550, REEDS_TOP[0], REEDS_TOP[1]);
  L(1, () => glints(rx - 60, ry - 40, 120, 160, 10, ss(111, 113)));
});
shot(115, 118.05, (t, u) => {
  cam(640, 1150, lerp(1.25, 1.4, u));
  L(1, () => plate('plate_prabhasa_after', 6));
  c.save(); shake(5);
  L(1, () => { sprite('fight', 640, 1800, 900); glints(250, 1150, 800, 400, 24, .9, '255,255,255'); });
  dust(34, 1, 340, '215,180,130'); c.restore();
}, .25);
shot(118.05, 121.6, (t, u) => {
  camK(u, [[0, 640, 1250, 1.55], [1, 640, 1100, 1.1]]);
  L(1, () => { plate('plate_prabhasa_after'); shimmer(820, 1080, .5); });
  L(1, () => sprite('k_back', 860, 1760, 560, { sh: 1, br: .003 }));
  dust(12, .5 * (1 - u), 40);
});

// 5 · Balarama, the forest, the arrow
shot(121.6, 125.1, (t, u) => {
  camK(u, [[0, 640, 1250, 1.2], [1, 640, 1000, 1.25]]);
  L(1, () => { plate('plate_shore'); shimmer(1150, 1700, .6); });
  L(1, () => { sprite('balarama', 560, 1800, 760, { sh: 1, br: .004 });
    const v = ss(122.2, 125.1); glow(560, 1400 - 500 * v, 380, .45 * sin(PI * clamp(v * 1.2)), '255,255,250');
    sprite('shesha', 560 + 380 * v * v, 1080 - 700 * v, 520 * (1 - .35 * v), { a: ss(122.2, 122.9) * (1 - ss(124.4, 125.1)), sw: .03 }); });
});
shot(125.1, 129.1, (t, u) => {
  camK(u, [[0, 640, 1180, 1.15], [1, 640, 1200, 1.35]]);
  L(1, () => plate('plate_forest'));
  L(1, () => sprite(...['k_seated', ...KS], { br: .004, sh: 1 }));
  L(1.25, () => shafts(.8)); leaves(12, .8);
});
shot(129.1, 132.9, (t, u) => {
  camK(u, [[0, 560, 1250, 1.2], [1, 640, 1250, 1.35]]);
  L(1, () => plate('plate_forest', 2));
  L(1, () => sprite('k_seated', 900, 1480, 470, { br: .003 }));
  L(1.35, () => sprite('jara_bow', 360, 1940, 720, { flip: JARA_FLIP, br: .01 }));
  L(1.6, () => { c.save(); c.filter = 'blur(6px)'; leaves(8, .8, ['#4f6f2a', '#6f8f3a']); c.restore(); });
});
shot(132.9, 134.7, (t, u) => {
  cam(640 + 160 * u, 1150, 1.3);
  L(1, () => plate('plate_forest', 12));
  const x = lerp(-150, 1300, u);
  for (let k = 1; k < 6; k++) arrow(x - k * 70, 1040, 300, 0, .12);
  arrow(x, 1040, 300, 0);
  leaves(10, .7);
}, .2);
shot(134.7, 137.7, (t, u) => {
  camK(u, [[0, 640, 1180, 1.12], [1, 680, 1160, 1.28]]);
  L(1, () => plate('plate_forest', 3));
  const ga = ss(134.8, 135.8);
  L(1, () => { glow(780, 1150, 650, .55 * ga); c.save(); c.translate(780, 1100); c.rotate(T * .08); c.globalAlpha *= .25 * ga;
    for (let i = 0; i < 24; i++) { c.rotate(PI / 12); c.fillStyle = '#fff2c8'; c.fillRect(-6, 120, 12, 700); } c.restore();
    sprite('k_vision', 780, 1720, 1100, { br: .004, a: ga }); sprite('jara_kneel', 330, 1800, 560, { flip: JARAK_FLIP, sh: 1, br: .012 }); });
});
shot(137.7, 142.9, (t, u) => {
  camK(u, [[0, 640, 1200, 1.15], [1, 600, 1250, 1.32]]);
  L(1, () => { plate('plate_forest', 2); glow(760, 1200, 600, .3); });
  L(1, () => { sprite('k_bless', 780, 1760, 1150, { br: .004 }); sprite('jara_kneel', 330, 1800, 560, { flip: JARAK_FLIP, sh: 1, br: .01 }); });
  L(1.25, () => shafts(.7)); leaves(10, .7);
});
shot(142.9, 146.2, (t, u) => {
  camK(u, [[0, 640, 1450, 1.3], [1, 640, 700, 1.3]]);
  L(1, () => { plate('plate_sky'); glow(640, 900, 900, .55 * ss(143, 145)); });
  L(1, () => { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(520, 0, 760, 0);
    g.addColorStop(0, 'rgba(255,230,160,0)'); g.addColorStop(.5, `rgba(255,240,190,${.7 * ss(143, 144.5)})`); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.fillRect(480, 0, 320, WH); c.restore(); });
  petals(26, .95);
}, .7);

// 6 · Dwarka sinks; Vyasa
shot(146.2, 147.8, (t, u) => {
  cam(640, 1080, 1.15);
  L(1, () => plate('plate_road'));
  L(1, () => sprite('daruka', lerp(160, 1100, u), 1720, 760, { bob: 14, bobf: 9, sh: 1, flip: DARUKA_FLIP }));
  dust(10, .6, 160);
});
shot(147.8, 150.0, (t, u) => {
  camK(u, [[0, 520, 1080, 1.15], [1, 700, 1080, 1.2]]);
  L(1, () => plate('plate_road'));
  L(1, () => sprite('caravan', lerp(520, 760, u), 1760, 720, { bob: 3, bobf: 4, sh: 1 }));
  dust(10, .5, 50);
});
shot(150.0, 153.4, (t, u) => {
  camK(u, [[0, 640, 1080, 1.15], [1, 640, 1000, 1.08]]);
  L(1, () => { plate('plate_dwarka'); A(ss(151.4, 152.4), () => plate('plate_flood')); });
  L(1.1, () => waveBand(lerp(2000, 1050, ss(150, 152.2)) + 300 * ss(152.2, 153.4), .6 * (1 - ss(151.8, 153.0))));
  for (let i = 0; i < 30; i++) glow(rnd(i) * 1080, 1500 - ((T * 200 + rnd(i + 1) * 900) % 900), 14, .5 * ss(150.6, 151.4), '255,255,255');
});
shot(153.4, 155.3, (t, u) => {
  cam(640, 1080, lerp(1.15, 1.25, u));
  L(1, () => plate('plate_road'));
  L(1, () => sprite('caravan', 360, 1700, 620, { sh: 1 }));
  L(1.15, () => sprite('robbers', lerp(1250, 860, u), 1840, 760, { bob: 10, bobf: 8, flip: ROBBER_FLIP, sh: 1 }));
  dust(16, .7, -180);
}, .3);
shot(155.3, 159.1, (t, u) => {
  const [x, y] = P('arjuna_bow', 640, 1990, 1600, .5, .35);
  camK(u, [[0, x, y, 1.15], [1, x, y, 1.35]]);
  L(1, () => plate('plate_road', 8));
  c.save(); shake(2.5 * ss(156, 157)); L(1, () => sprite('arjuna_bow', 640, 1990, 1600, { sw: .02, br: .01 })); c.restore();
  dust(8, .4, 60);
});
shot(159.1, 167.4, (t, u) => {
  camK(u, [[0, 640, 1150, 1.12], [1, 640, 1180, 1.3]]);
  L(1, () => { plate('plate_ashram'); smoke(640, 1450, .7); });
  L(1, () => { sprite('arjuna_sit', 370, 1780, 760, { flip: ARJ_FLIP, sh: 1, br: .005 }); sprite('vyasa', 880, 1780, 900, { flip: VYASA_FLIP, sh: 1, br: .004 }); });
  leaves(6, .5);
}, .7);

// ending · a still sea where Dwarka stood, one peacock feather, then the whole story becomes one painting
shot(167.4, 176, (t, u) => {
  const v = ss(167.4, 171.5);
  cam(640, lerp(1250, 1050, v), lerp(1.5, 1.1, v));
  L(1, () => { plate('plate_sea_end'); shimmer(900, 1900, .5, .6); ripples(620 + 50 * ss(167.4, 172), 1380, 1); });
  L(1, () => sprite('feather', 620 + 50 * ss(167.4, 172), 1385 + 6 * sin(T * 1.3), 220, { mid: 1, rot: -.5 + .06 * sin(T * .9), sw: 0, br: 0 }));
  glow(640, 520, 700, .25);
}, 1.0);

// sprite facing (set after the images are made: true flips the figure)
let FOOT = [.59, .76], REEDS_TOP = [.92, .02];
let KFOLD_FLIP = false, GCURSE_FLIP = true, SAGES_FLIP = true, KRITA_FLIP = false, SATY_FLIP = true, JARA_FLIP = false, JARAK_FLIP = false, DARUKA_FLIP = false, ROBBER_FLIP = true, ARJ_FLIP = true, VYASA_FLIP = true;

// ---------- compositing ----------
let buf = document.createElement('canvas'), bc = buf.getContext('2d');
function drawShot(i, t) { const [a, b, f] = SHOTS[i]; c.save(); f(t, clamp((t - a) / (b - a))); c.restore(); }
function stage(t) {
  let i = max(0, SHOTS.findLastIndex(s => t >= s[0]));
  drawShot(i, t);
  const n = SHOTS[i + 1];
  if (n && n[3] > 0 && t > n[0] - n[3]) {
    if (buf.width !== cv.width) { buf.width = cv.width; buf.height = cv.height; }
    const main = c, tr = main.getTransform(); c = bc; c.setTransform(tr); c.lineJoin = c.lineCap = 'round';
    drawShot(i + 1, t); c = main;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = ss(n[0] - n[3], n[0]); c.drawImage(buf, 0, 0); c.restore();
  }
}

// ---------- text ----------
const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const HEADS = [[0.2, 'HOW DID KRISHNA DIE?'], [12.9, "A MOTHER'S CURSE"], [46.6, '36 YEARS LATER'], [85.8, 'PRABHASA'], [121.8, 'THE LAST ARROW'], [146.4, 'THE END OF AN ERA']];
function headline() {
  const h = HEADS.findLast(x => T >= x[0]); if (!h) return;
  const a = ss(h[0], h[0] + .4) * (1 - ss(h[0] + 3.4, h[0] + 3.9)); if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.font = `700 50px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(h[1]).width / 2 + 46, y = 380 + 10 * (1 - ss(h[0], h[0] + .4));
  c.fillStyle = 'rgba(251,243,225,.94)'; rr(540 - w, y - 44, 2 * w, 88, 10); c.fill();
  c.strokeStyle = '#b8862b'; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(184,134,43,.5)'; c.lineWidth = 2; rr(540 - w + 8, y - 36, 2 * w - 16, 72, 6); c.stroke();
  c.fillStyle = '#7a2414'; c.fillText(h[1], 540, y + 2); c.restore();
}
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function subtitle() {
  const card = CUES.find(a => T >= a.start && T < a.end); if (!card) return;
  c.save(); c.globalAlpha = ss(card.start, card.start + .18) * (1 - ss(card.end - .12, card.end)); c.font = `600 50px ${FONT}`; c.textBaseline = 'middle';
  const lines = [[]]; let bold = false;
  for (const word of card.text.split(' ')) { const b = word.startsWith('**') || bold; if (word.startsWith('**')) bold = true; if (word.endsWith('**') || word.endsWith('**?')) bold = false;
    const str = word.replaceAll('**', ''); c.font = `${b ? 700 : 600} 50px ${FONT}`; const width = c.measureText(str + ' ').width; if (lines.at(-1).reduce((n, v) => n + v.width, 0) + width > 860) lines.push([]); lines.at(-1).push({ str, width, b }); }
  const sp = c.measureText(' ').width, hh = lines.length * 31 + 26, y = 1440 + 6 * (1 - ss(card.start, card.start + .2));
  const wmax = max(...lines.map(l => l.reduce((n, v) => n + v.width, 0) - sp)) / 2 + 44;
  c.fillStyle = 'rgba(251,243,225,.95)'; rr(540 - wmax, y - hh, 2 * wmax, 2 * hh, 22); c.fill(); c.strokeStyle = '#b8862b'; c.lineWidth = 4; c.stroke();
  lines.forEach((line, j) => { let x = 540 - (line.reduce((n, v) => n + v.width, 0) - sp) / 2;
    for (const v of line) { c.fillStyle = v.b ? '#a8321c' : '#3b2414'; c.font = `${v.b ? 700 : 600} 50px ${FONT}`; c.fillText(v.str, x, y + 2 + 62 * (j - (lines.length - 1) / 2)); x += v.width; } });
  c.restore();
}

// ---------- frame ----------
const fr = document.createElement('canvas'); fr.width = W; fr.height = H; const fc = fr.getContext('2d');
window.render = t => {
  T = t; const sx = cv.width / W, sy = cv.height / H;
  const p = ss(171.2, 173.4);
  if (p > 0) { // the film shrinks into a gilded page: the story as one painting
    const main = c; c = fc; c.setTransform(1, 0, 0, 1, 0, 0); c.lineJoin = c.lineCap = 'round'; stage(t); grade(); c = main;
    c.setTransform(sx, 0, 0, sy, 0, 0);
    c.fillStyle = '#f6ecd6'; c.fillRect(0, 0, W, H);
    const k = lerp(1, .74, p), w = W * k, h = H * k, x = (W - w) / 2, y = lerp(0, 150, p);
    c.save(); c.globalAlpha = p; c.fillStyle = '#b8862b'; c.fillRect(x - 22, y - 22, w + 44, h + 44); c.fillStyle = '#7a2414'; c.fillRect(x - 12, y - 12, w + 24, h + 24); c.fillStyle = '#e2bf6a'; c.fillRect(x - 6, y - 6, w + 12, h + 12); c.restore();
    c.drawImage(fr, x, y, w, h);
    c.save(); c.globalAlpha = ss(172.4, 173.6); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#7a2414'; c.font = `700 58px ${FONT}`; c.fillText('Gandhari Ka Shraap', 540, y + h + 110);
    c.fillStyle = '#6b4a2a'; c.font = `500 34px ${FONT}`; c.fillText('Mahabharata · Stri Parva · Mausala Parva', 540, y + h + 170); c.restore();
    return;
  }
  c.setTransform(sx, 0, 0, sy, 0, 0); c.lineJoin = c.lineCap = 'round';
  stage(t); grade(); headline(); subtitle();
};
function grade() {
  const v = c.createRadialGradient(540, 960, 650, 540, 960, 1250); v.addColorStop(0, 'rgba(120,70,20,0)'); v.addColorStop(1, 'rgba(120,70,20,.22)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  const f = ss(0, .6) * (1 - ss(175.2, 176)); if (f < 1) { c.fillStyle = `rgba(246,236,214,${1 - f})`; c.fillRect(0, 0, W, H); }
}
window.DUR = 176; window.FPS = 60; window.EV = [];
window.TEXTS = t => { const out = []; const card = CUES.find(a => t >= a.start && t < a.end); if (card) out.push({ id: 'sub' + card.start, text: card.text.replaceAll('**', ''), x0: 90, y0: 1340, x1: 990, y1: 1540 }); return out; };
