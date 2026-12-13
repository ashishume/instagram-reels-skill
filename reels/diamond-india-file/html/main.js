// Page contract for the Lemo renderer: window.render(t), window.DUR, window.EV, window.READY.
// Designed in 1080×1920 units; the backing store follows the viewport.
const cv = document.getElementById('c');
const k = innerWidth / 1080;
cv.width = Math.round(innerWidth); cv.height = Math.round(innerHeight);
const g = cv.getContext('2d');
await Promise.all(['80px Limelight', '80px Poiret', '600 40px Josefin', '400 40px Josefin', '700 40px Josefin', '80px Italiana'].map(f => document.fonts.load(f)));
const film = await import('./film.js');
film.init(cv.width, cv.height, k);
window.EV = film.events();
window.render = async t => film.render(g, t);
window.READY = true;
