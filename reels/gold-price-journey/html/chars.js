// Hand-drawn people for the isometric board. Billboards: origin at the feet, unit = 1 world unit, drawn in 2D.
// Flat two-tone shading (light from upper-left), no outlines on bodies; small dark features for faces.
// Every character breathes, blinks on its own rhythm, can talk (mouth flaps), gesture (shoulder/elbow angles),
// walk (leg swing + bob) and react (brows, head tilt, little jump). Pure functions of time.
import { tri, mix, hex, clamp, lerp, TAU } from './engine.js';

const dk = (c, f = .22) => hex(mix(c, '#2A1E2C', f));
const lt = (c, f = .18) => hex(mix(c, '#FFF7E6', f));
const blinkAt = (t, seed) => { // 0 open … 1 shut, a blink every 2.6–4.4 s, 0.14 s long
  const per = 2.6 + (seed * 7.31 % 1.8), ph = ((t + seed * 3.7) % per) / per * per;
  return ph < .14 ? Math.sin(ph / .14 * Math.PI) : 0;
};
function limb(g, x0, y0, a1, l1, a2, l2, w, col, hand, handR) {
  // angles: 0 = straight down, positive = forward (toward +x before facing flip)
  const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1;
  const x2 = x1 + Math.sin(a1 + a2) * l2, y2 = y1 + Math.cos(a1 + a2) * l2;
  g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  if (hand) { g.beginPath(); g.arc(x2, y2, handR, 0, TAU); g.fillStyle = hand; g.fill(); }
  return [x2, y2];
}

// o: { t, seed, h, face(±1), skin, hair, hairStyle, top, top2, kind, legs, shoe, tie, specs, tash, beard, bindi, dupatta,
//      armF:[sh,el], armB:[sh,el], walk(phase|null), talk(0..1), smile(0..1), brow(-1..1), tilt, look(-1..1), jump, hold(g,hx,hy), holdB }
export function char(g, o) {
  const t = o.t || 0, seed = o.seed || 1, h = o.h || 2.2, f = o.face || 1, sk = o.skin || '#C98B62';
  const top = o.top || '#3C7FB1', top2 = dk(top, .2), legs = o.legs || '#3A3340', shoe = o.shoe || '#2A2230';
  const breathe = Math.sin(t * 2.1 + seed) * .006;
  const walking = o.walk != null, ph = walking ? o.walk : 0;
  const bob = walking ? Math.abs(Math.sin(ph)) * .025 : 0;
  const jump = o.jump || 0;
  g.save();
  // ground shadow (does not jump)
  g.beginPath(); g.ellipse(0, 0, .2 * h * (1 - jump * .3), .06 * h * (1 - jump * .3), 0, 0, TAU); g.fillStyle = 'rgba(60,40,50,.16)'; g.fill();
  g.scale(h, h); g.translate(0, -bob - jump * .18);
  g.scale(f, 1);
  const lean = (o.lean || 0) + (walking ? .04 : 0);
  // ---- legs
  const hipY = -.44, legL = .44, sw = walking ? Math.sin(ph) * .42 : 0;
  const legW = .085;
  const drawLeg = (a, knee, x) => {
    const kx = x + Math.sin(a) * legL * .5, ky = hipY + Math.cos(a) * legL * .5;
    const fx = kx + Math.sin(a - knee) * legL * .5, fy = ky + Math.cos(a - knee) * legL * .5;
    g.strokeStyle = legs; g.lineWidth = legW; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, hipY); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
    g.beginPath(); g.ellipse(fx + .03, fy - .005, .055, .028, 0, 0, TAU); g.fillStyle = shoe; g.fill();
  };
  const kneeB = walking ? Math.max(0, -Math.sin(ph)) * .5 : 0, kneeF = walking ? Math.max(0, Math.sin(ph)) * .5 : 0;
  g.save(); g.globalAlpha = 1; drawLeg(-sw, kneeB, -.03); g.restore();
  g.save(); g.rotate(lean);
  // ---- back arm (behind torso)
  const sh = -.79 + breathe, aB = o.armB || [walking ? Math.sin(ph) * .5 : -.08, .15];
  limb(g, -.1, sh + .02, aB[0], .2, aB[1], .19, .078, dk(top, .32), dk(sk, .12), .043);
  if (o.holdB) { g.save(); o.holdB(g); g.restore(); }
  g.restore();
  drawLeg(sw, kneeF, .03);
  g.save(); g.rotate(lean);
  // ---- torso
  const kind = o.kind || 'shirt';
  const tw = .155, hw = kind === 'kurta' ? .17 : kind === 'saree' ? .17 : .135, bot = kind === 'kurta' ? -.24 : kind === 'saree' ? -.06 : -.4;
  g.beginPath(); g.moveTo(-hw, bot); g.quadraticCurveTo(-tw - .015, -.6, -tw + .02, sh); g.quadraticCurveTo(0, sh - .03, tw - .02, sh);
  g.quadraticCurveTo(tw + .015, -.6, hw, bot); g.closePath(); g.fillStyle = top; g.fill();
  // shade side (far right)
  g.save(); g.clip(); g.beginPath(); g.moveTo(.04, bot - .02); g.lineTo(.07, sh - .05); g.lineTo(.3, sh - .05); g.lineTo(.3, bot); g.closePath(); g.fillStyle = top2; g.fill();
  if (kind === 'suit') { // shirt + tie V
    g.beginPath(); g.moveTo(-.045, sh); g.lineTo(.045, sh); g.lineTo(0, -.6); g.closePath(); g.fillStyle = '#F4EFE6'; g.fill();
    g.beginPath(); g.moveTo(-.014, sh + .01); g.lineTo(.014, sh + .01); g.lineTo(.02, -.62); g.lineTo(0, -.58); g.lineTo(-.02, -.62); g.closePath(); g.fillStyle = o.tie || '#C2453A'; g.fill();
  }
  if (kind === 'kurta') { g.fillStyle = dk(top, .12); g.fillRect(-.008, sh, .016, .2); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, sh + .05 + i * .05, .011, 0, TAU); g.fillStyle = '#F3E2B0'; g.fill(); } }
  if (kind === 'saree') { // pleats + pallu over the shoulder
    g.strokeStyle = dk(top, .15); g.lineWidth = .012; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-.05 + i * .035, -.42); g.lineTo(-.07 + i * .045, bot); g.stroke(); }
    g.beginPath(); g.moveTo(-tw, sh + .02); g.lineTo(tw - .02, sh); g.lineTo(-.02, -.44); g.lineTo(-hw + .01, -.5); g.closePath(); g.fillStyle = o.top3 || lt(top, .25); g.fill();
    g.fillStyle = '#E7B840'; g.fillRect(-hw, -.45, hw * 2, .022);
  }
  if (kind === 'apron') { g.beginPath(); g.moveTo(-.1, -.66); g.lineTo(.1, -.66); g.lineTo(.12, -.42); g.lineTo(-.12, -.42); g.closePath(); g.fillStyle = o.apron || '#F1E4C8'; g.fill(); }
  g.restore();
  if (o.dupatta) { g.beginPath(); g.moveTo(-tw + .01, sh); g.quadraticCurveTo(-.2, -.55, -.16, -.32); g.lineTo(-.11, -.33); g.quadraticCurveTo(-.13, -.55, -tw + .06, sh + .01); g.closePath(); g.fillStyle = o.dupatta; g.fill(); }
  // ---- neck + head
  const tilt = (o.tilt || 0) + Math.sin(t * 1.3 + seed * 2) * .02;
  g.fillStyle = dk(sk, .1); g.fillRect(-.03, sh - .05, .06, .06);
  g.save(); g.translate(0, sh - .135); g.rotate(tilt);
  const R = .132;
  // hair back layer
  const hc = o.hair || '#2A1E1E', hs = o.hairStyle || 'short';
  if (hs === 'bun') { g.beginPath(); g.arc(-.1, -.05, .055, 0, TAU); g.fillStyle = hc; g.fill(); }
  if (hs === 'plait') { g.strokeStyle = hc; g.lineWidth = .05; g.beginPath(); g.moveTo(-.08, 0); g.quadraticCurveTo(-.13, .12, -.1, .26); g.stroke(); g.beginPath(); g.arc(-.1, .27, .02, 0, TAU); g.fillStyle = '#D9534F'; g.fill(); }
  if (hs === 'long') { g.beginPath(); g.ellipse(-.03, .04, .13, .15, 0, 0, TAU); g.fillStyle = hc; g.fill(); }
  // ear
  g.beginPath(); g.ellipse(-.088, .012, .026, .034, 0, 0, TAU); g.fillStyle = dk(sk, .08); g.fill();
  // face
  g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = sk; g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.beginPath(); g.arc(-.075, .03, R, 0, TAU); g.fillStyle = dk(sk, .1); g.globalAlpha = .55; g.fill(); g.restore();
  // hair front
  g.fillStyle = hc;
  if (hs === 'bald') { g.beginPath(); g.arc(-.07, .01, .075, Math.PI * .55, Math.PI * 1.25); g.fill(); }
  else if (hs === 'grey') { g.fillStyle = '#C9C3BA'; g.beginPath(); g.arc(-.06, -.01, .09, Math.PI * .6, Math.PI * 1.45); g.fill(); }
  else { // a cap of hair cut by a soft hairline, covering the back of the head; side parting for 'side'
    const cut = hs === 'short' || hs === 'side' ? -.068 : -.06;
    g.save(); g.beginPath(); g.arc(0, 0, R + .012, 0, TAU); g.clip();
    g.beginPath(); g.moveTo(-.3, .06); g.lineTo(-.3, -.3); g.lineTo(.3, -.3); g.lineTo(.3, cut - .01);
    g.quadraticCurveTo(.06, cut + .012, hs === 'side' ? .0 : .02, cut - .02); g.quadraticCurveTo(-.03, cut + .01, -.05, cut + .03);
    g.quadraticCurveTo(-.06, .03, -.075, .06); g.closePath(); g.fill();
    g.restore();
    if (hs === 'plait' || hs === 'bun' || hs === 'long') { g.beginPath(); g.moveTo(.02, -R - .005); g.quadraticCurveTo(.025, -.1, .02, cut - .015); g.strokeStyle = lt(hc, .14); g.lineWidth = .008; g.stroke(); }
  }
  if (o.cap) { g.beginPath(); g.arc(0, -.02, R + .012, Math.PI, TAU); g.fillStyle = o.cap; g.fill(); g.fillRect(0, -.03, .16, .022); }
  // features (3/4 view, facing +x)
  const lk = (o.look || 0) * .012, bl = blinkAt(t, seed), ey = -.005;
  const eye = (x) => { g.beginPath(); g.ellipse(x + lk, ey, .017, .024 * (1 - bl * .92), 0, 0, TAU); g.fillStyle = '#2A1E24'; g.fill();
    if (bl < .5) { g.beginPath(); g.arc(x + lk + .005, ey - .008, .0055, 0, TAU); g.fillStyle = '#FFF'; g.fill(); } };
  eye(-.002); eye(.058);
  const br = (o.brow || 0) * .016;
  g.strokeStyle = dk(hc, -.1); g.lineWidth = .011; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-.02, -.045 - br); g.lineTo(.014, -.052 - br * 1.2); g.stroke();
  g.beginPath(); g.moveTo(.042, -.052 - br * 1.2); g.lineTo(.076, -.045 - br); g.stroke();
  if (o.specs) { g.strokeStyle = '#3B2F2A'; g.lineWidth = .008; g.beginPath(); g.arc(-.002, ey, .029, 0, TAU); g.stroke(); g.beginPath(); g.arc(.058, ey, .029, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(.027, ey); g.lineTo(.029, ey); g.moveTo(-.031, ey); g.lineTo(-.08, -.002); g.stroke(); }
  // nose
  g.beginPath(); g.moveTo(.092, .004); g.quadraticCurveTo(.116, .034, .09, .04); g.strokeStyle = dk(sk, .25); g.lineWidth = .01; g.stroke();
  // cheek
  g.beginPath(); g.arc(.08, .05, .022, 0, TAU); g.fillStyle = 'rgba(226,110,100,.3)'; g.fill();
  if (o.bindi) { g.beginPath(); g.arc(.028, -.07, .01, 0, TAU); g.fillStyle = '#C8323A'; g.fill(); }
  if (o.beard) { g.beginPath(); g.arc(.02, .02, R - .005, Math.PI * .05, Math.PI * .85); g.quadraticCurveTo(-.03, .06, .07, .05); g.fillStyle = o.beard; g.fill(); }
  // mouth: talk flaps between a small smile and an open oval
  const talk = o.talk || 0, sm = o.smile ?? .6;
  const open = talk > 0 ? (.5 + .5 * Math.sin(t * 22 + seed)) * (.5 + .5 * Math.sin(t * 9.3 + seed * 2)) * talk : 0;
  if (o.tash) { g.beginPath(); g.ellipse(.055, .045, .04, .014, -.1, 0, TAU); g.fillStyle = o.tash; g.fill(); }
  if (open > .12) { g.beginPath(); g.ellipse(.045, .072, .024, .006 + open * .024, 0, 0, TAU); g.fillStyle = '#5A2A2E'; g.fill(); }
  else { g.beginPath(); g.arc(.045, .055, .026, Math.PI * (.2 - sm * .1), Math.PI * (.8 + sm * .1) - Math.PI * .02); g.strokeStyle = '#5A2A2E'; g.lineWidth = .01; g.stroke(); }
  g.restore();
  // ---- front arm
  const aF = o.armF || [walking ? -Math.sin(ph) * .5 : .08, .2];
  const hand = limb(g, .1, sh + .02, aF[0], .2, aF[1], .19, .082, dk(top, .06), sk, .045);
  if (o.hold) { g.save(); g.translate(hand[0], hand[1]); o.hold(g, aF[0] + aF[1]); g.restore(); }
  g.restore();
  g.restore();
}

// a few ready-made people (palette per role, never reused for two meanings)
export const CAST = {
  sunar:   { skin: '#B97A55', hair: '#2B211F', hairStyle: 'bald', top: '#F4EBDA', kind: 'kurta', legs: '#E9DFCC', shoe: '#6B4A35', specs: 1, tash: '#2B211F', seed: 1.3, h: 2.3 },
  didi:    { skin: '#C98B62', hair: '#1F1718', hairStyle: 'plait', top: '#2F8F83', top3: '#E7B840', kind: 'saree', legs: '#2F8F83', shoe: '#7A3B2E', bindi: 1, seed: 2.7, h: 2.15 },
  banker1: { skin: '#E9C2A2', hair: '#7A5236', hairStyle: 'short', top: '#2E3F5C', kind: 'suit', legs: '#26324A', tie: '#C2453A', seed: 3.1, h: 2.3 },
  banker2: { skin: '#8E5B3E', hair: '#1E1616', hairStyle: 'bun', top: '#4E6B8C', kind: 'suit', legs: '#33465E', tie: '#E7B840', seed: 4.4, h: 2.2 },
  banker3: { skin: '#F0CDB0', hair: '#C9C3BA', hairStyle: 'grey', top: '#6C5A7A', kind: 'suit', legs: '#4B3F57', tie: '#2F8F83', seed: 5.9, h: 2.25 },
  clerk:   { skin: '#B97A55', hair: '#231B1B', hairStyle: 'side', top: '#E0E7EE', kind: 'shirt', legs: '#34404E', seed: 6.2, h: 2.2 },
  trader:  { skin: '#A86D4B', hair: '#231B1B', hairStyle: 'short', top: '#D9773F', kind: 'kurta', legs: '#F1E6D2', shoe: '#5B3A28', tash: '#231B1B', seed: 7.7, h: 2.25 },
  runner:  { skin: '#9C6243', hair: '#1D1616', hairStyle: 'short', top: '#E7B840', kind: 'shirt', legs: '#3A4A5E', cap: '#C8473A', seed: 8.8, h: 2.05 },
  aunty:   { skin: '#B97A55', hair: '#2A2020', hairStyle: 'bun', top: '#B84A6A', top3: '#F0C24E', kind: 'saree', legs: '#B84A6A', shoe: '#5A2E24', bindi: 1, seed: 9.1, h: 2.1 },
};
export const who = (name, extra) => Object.assign({}, CAST[name], extra);
