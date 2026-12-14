// Page entry: sizes the canvas to the viewport, lays out in 1080×1920 units, exposes render(t), DUR, EV, READY.
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
cv.width = innerWidth; cv.height = innerHeight;
for (const f of ['400 40px Jost', '500 40px Jost', '600 40px Jost', '700 40px Jost', '600 40px Inter', '700 40px Inter', '800 40px Inter']) await document.fonts.load(f, 'A1₹$');
await document.fonts.ready;
const film = await import('./film.js');
window.DUR = film.DUR; window.FPS = 60; window.EV = film.events();
window.render = async t => {
  const S = innerWidth / 1080;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(S, 0, 0, S, 0, 0);
  if (Q.has('test')) { const m = await import('./tests.js'); m[Q.get('test')](g, t, Q); }
  else film.render(g, t, Q);
  if (Q.has('safe')) { g.setTransform(S, 0, 0, S, 0, 0); g.strokeStyle = 'rgba(0,150,255,.8)'; g.lineWidth = 3; g.strokeRect(60, 300, 960, 1240); }
};
window.READY = true;
