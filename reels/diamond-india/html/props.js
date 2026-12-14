// Props for the diamond reel, drawn the Art Deco way (gold keyline, airbrushed volume, the diamond is the one colour).
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
const { C, TAU, clamp, lerp, seg, ss, eo, eio, mix, rgba, hash } = D;

export const ICE = '#9fe3f2', ICE_D = '#2f6f86', ICE_L = '#eafcff';
export const SKIN = '#c98d62', SKIN_L = '#ecb88f', SKIN_D = '#7a4a2e';
export const HENNA = '#7a2a18';

// ---------- the diamond (front view of a brilliant cut) ----------
// spin: 0..1 moves the inner facets sideways (a turning stone); glow: halo strength; part: draw-on 0..1.
export function diamond(g, x, y, r, o = {}) {
  const { alpha = 1, glow = 1, spin = 0, part = 1, rot = 0, sparkle = 1, color = ICE, rays = 0 } = o;
  if (r <= 0 || alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(rot);
  if (glow > 0) { D.glow(g, 0, 0, r * 2.6, color, .32 * glow); }
  if (rays > 0) D.sunburst(g, 0, 0, { rays: 28, r0: r * 1.15, r1: r * (1.15 + 1.1 * rays), mode: 'lines', w: 2, alpha: .75 * rays });
  const top = -.58 * r, gir = -.2 * r, bot = .92 * r, tw = .52 * r;
  const out = [[-tw, top], [tw, top], [r, gir], [0, bot], [-r, gir], [-tw, top]];
  if (part >= 1) {
    D.airbrush(g, out, { base: color, dark: mix(color, '#0a2733', .72), light: mix(color, '#ffffff', .7), dir: -2.2, bbox: [-r, top, r, bot] });
    // alternating facet planes (shift with spin)
    const s = ((spin % 1) + 1) % 1, cols = 6;
    for (let i = 0; i < cols; i++) {
      const f0 = (i + s) / cols, f1 = (i + .5 + s) / cols;
      const xa = lerp(-r, r, clamp(f0)), xb = lerp(-r, r, clamp(f1));
      if (xb <= xa) continue;
      g.save(); g.clip(D.toPath(out, true));
      g.beginPath(); g.moveTo(xa, gir); g.lineTo(xb, gir); g.lineTo(0, bot); g.closePath();
      g.fillStyle = rgba('#ffffff', .16 + .1 * Math.sin(i * 2.1 + s * 6)); g.fill();
      g.beginPath(); g.moveTo(lerp(-tw, tw, clamp(f0)), top); g.lineTo(lerp(-tw, tw, clamp(f1)), top); g.lineTo(xb, gir); g.lineTo(xa, gir); g.closePath();
      g.fillStyle = rgba('#0a2733', .12 + .08 * Math.cos(i * 1.7 + s * 5)); g.fill();
      g.restore();
    }
  }
  const lc = mix(color, '#ffffff', .35);
  D.gline(g, out, { w: Math.max(1.6, r * .035), part, color: part >= 1 ? lc : null, glow: .5 });
  if (part >= 1) {
    const fl = [[[-r, gir], [r, gir]], [[-tw, top], [-.42 * r, gir], [0, top], [.42 * r, gir], [tw, top]], [[-.42 * r, gir], [0, bot], [.42 * r, gir]], [[-r, gir], [-.15 * r, .55 * r]], [[r, gir], [.15 * r, .55 * r]]];
    for (const p of fl) D.gline(g, p, { w: Math.max(.8, r * .016), color: lc, alpha: .85 });
    if (sparkle) {
      const k = sparkle;
      D.sparkle(g, -.45 * r, -.42 * r, r * .32 * k, { alpha: .9 });
      D.sparkle(g, .62 * r, -.05 * r, r * .2 * k, { alpha: .7, rot: .4 });
    }
  }
  g.restore();
}

// ---------- ring: gold band + stone ----------
export function ring(g, x, y, r, o = {}) {
  const { alpha = 1, stone = 1, glow = .8, tilt = .38, spin = 0, sheen = .4 } = o;
  g.save(); g.globalAlpha *= alpha;
  g.lineWidth = r * .16; g.strokeStyle = D.goldGrad(g, x - r, y - r, x + r, y + r, { sheen });
  g.beginPath(); g.ellipse(x, y, r, r * tilt, 0, Math.PI, TAU); g.stroke();      // back half
  g.beginPath(); g.ellipse(x, y, r, r * tilt, 0, 0, Math.PI); g.stroke();        // front half
  D.gline(g, D.arcPts(x, y, r * 1.08, 0, Math.PI, 30, r * tilt * 1.08), { w: 1.4 });
  // setting
  D.drawShape(g, [[x - r * .22, y - r * tilt * .9], [x + r * .22, y - r * tilt * .9], [x + r * .12, y - r * tilt * .9 - r * .18], [x - r * .12, y - r * tilt * .9 - r * .18]], { lw: 1.4 });
  if (stone > 0) diamond(g, x, y - r * tilt * .9 - r * .5, r * .48 * stone, { glow, spin });
  g.restore();
}

// ---------- hand (wrist at x,y, pointing along ang; 0 = up) ----------
export function hand(g, x, y, s, ang = 0, o = {}) {
  const { mehendi = 0, ringOn = 0, skin = SKIN, curl = 0, alpha = 1, thumbOut = .5, cuff = null } = o;
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(ang); g.scale(s, s);
  const sk = (p, base = skin) => D.airbrush(g, p, { base, light: mix(base, '#fff1dc', .4), dark: mix(base, '#2a1206', .55), dir: -2.3, rim: .8, rimColor: 'rgba(243,217,139,.8)' });
  if (cuff) { const p = new Path2D(); p.roundRect(-30, -4, 60, 34, 6); D.airbrush(g, p, { base: cuff, bbox: [-30, -4, 30, 30] }); D.gline(g, [[-30, -4], [30, -4]], { w: 2 }); D.gline(g, [[-30, 4], [30, 4]], { w: 1 }); }
  // palm
  const palm = new Path2D(); palm.roundRect(-24, -62, 48, 62, [14, 14, 10, 10]); sk(palm);
  // fingers: index..little
  const F = [[-17, 46, .04], [-5.5, 52, 0], [6, 49, -.02], [17, 38, -.06]];
  F.forEach(([fx, L, a], i) => {
    const len = L * (1 - curl * .45);
    g.save(); g.translate(fx, -60); g.rotate(a);
    const p = new Path2D(); p.roundRect(-5.6, -len, 11.2, len + 6, 5.6); sk(p);
    if (mehendi) { g.strokeStyle = rgba(HENNA, .85 * mehendi); g.lineWidth = 1.1; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(-4, -len * k / 4); g.lineTo(4, -len * k / 4); g.stroke(); } g.beginPath(); g.arc(0, -len + 5, 3, 0, TAU); g.fillStyle = rgba(HENNA, .9 * mehendi); g.fill(); }
    if (i === 2 && ringOn > 0) { // ring finger
      g.fillStyle = D.goldGrad(g, -7, -len * .55, 7, -len * .4, { sheen: .5 }); g.fillRect(-7, -len * .52, 14, 4.6);
      diamond(g, 0, -len * .52 - 6, 7.5 * ringOn, { glow: .9 * ringOn, sparkle: ringOn });
    }
    g.restore();
  });
  // thumb
  g.save(); g.translate(-22, -26); g.rotate(-.9 * thumbOut - .2);
  const th = new Path2D(); th.roundRect(-6, -34, 12, 38, 6); sk(th); g.restore();
  if (mehendi) { // palm pattern: circle mandala + vine
    g.save(); g.globalAlpha *= mehendi; g.strokeStyle = HENNA; g.lineWidth = 1.3;
    g.beginPath(); g.arc(0, -30, 11, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, -30, 6, 0, TAU); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.beginPath(); g.arc(Math.cos(a) * 14.5, -30 + Math.sin(a) * 14.5, 2, 0, TAU); g.stroke(); }
    g.beginPath(); g.moveTo(-14, -6); g.quadraticCurveTo(0, -14, 14, -6); g.stroke();
    g.restore();
  }
  g.restore();
}

// ---------- ring box (lacquer, opens) ----------
export function ringBox(g, x, y, s, open = 1, o = {}) {
  const { color = C.burg, stone = 1, label = null, glow = 1, spin = 0 } = o;
  g.save(); g.translate(x, y);
  const w = 150 * s, h = 82 * s;
  // base
  const base = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
  D.airbrush(g, base, { base: color, rim: 1.5 }); D.gline(g, [...base, base[0]], { w: 2.2 });
  D.gline(g, [[-w / 2, h * .3], [w / 2, h * .3]], { w: 1 });
  // cushion + ring
  const cy = -2 * s;
  g.beginPath(); g.ellipse(0, cy, w * .44, 14 * s, 0, 0, TAU); g.fillStyle = '#efe3c6'; g.fill();
  // lid: hinged at the back edge, rises as it opens
  const lh = 86 * s, ang = eio(open) * 1.9;
  const ly = cy - 10 * s, tipY = ly - Math.sin(ang) * lh, depth = Math.cos(ang) * lh * .35;
  const lid = [[-w / 2, ly], [w / 2, ly], [w / 2 - 6 * s, tipY - depth * .2], [-w / 2 + 6 * s, tipY - depth * .2]];
  if (open < .5) { // closed-ish: lid in front
    if (open > 0) ring(g, 0, cy - 26 * s, 34 * s, { stone, glow: glow * open, spin });
    D.airbrush(g, lid, { base: color, rim: 1.4 }); D.gline(g, [...lid, lid[0]], { w: 2.2 });
  } else {
    D.airbrush(g, lid, { base: mix(color, '#000000', .25), rim: 1.4 });
    D.gline(g, [...lid, lid[0]], { w: 2.2 });
    const inner = [[-w / 2 + 10 * s, ly - 6 * s], [w / 2 - 10 * s, ly - 6 * s], [w / 2 - 14 * s, tipY + 8 * s], [-w / 2 + 14 * s, tipY + 8 * s]];
    g.fillStyle = '#efe3c6'; g.globalAlpha = .9; g.fill(D.toPath(inner, true)); g.globalAlpha = 1;
    ring(g, 0, cy - 26 * s, 34 * s, { stone, glow, spin });
  }
  if (label) T.goldText(g, label, 0, h + 52 * s, { size: 36 * s, font: T.FONTS.deco, track: 6, sy: 1.2 });
  g.restore();
}

// ---------- India (Natural Earth 1:10m, India point of view, public domain; simplified) ----------
const INDIA = [[78.92, 33.39], [79.10, 33.29], [79.46, 33.25], [79.33, 32.99], [79.62, 32.73], [79.44, 32.53], [79.32, 32.59], [79.11, 32.47], [79.08, 32.37], [78.94, 32.35], [78.77, 32.46], [78.74, 32.63], [78.38, 32.55], [78.46, 32.23], [78.74, 31.96], [78.67, 31.77], [78.82, 31.61], [78.70, 31.51], [78.75, 31.31], [78.92, 31.27], [79.07, 31.46], [79.13, 31.44], [79.40, 31.02], [79.58, 30.94], [79.85, 30.95], [80.22, 30.73], [80.18, 30.56], [80.60, 30.46], [81.00, 30.21], [80.87, 30.20], [80.37, 29.76], [80.39, 29.60], [80.21, 29.42], [80.26, 29.20], [80.13, 29.11], [80.04, 28.84], [80.33, 28.63], [80.49, 28.56], [80.56, 28.68], [80.91, 28.44], [81.17, 28.36], [81.30, 28.13], [81.40, 28.16], [81.86, 27.85], [82.03, 27.91], [82.40, 27.68], [82.68, 27.69], [82.75, 27.49], [83.13, 27.44], [83.28, 27.33], [83.39, 27.47], [83.85, 27.35], [83.83, 27.43], [84.12, 27.51], [84.29, 27.38], [84.61, 27.31], [84.64, 27.03], [84.82, 27.01], [85.29, 26.74], [85.61, 26.85], [85.83, 26.57], [86.01, 26.65], [86.28, 26.61], [86.71, 26.41], [87.04, 26.58], [87.11, 26.40], [87.30, 26.35], [87.42, 26.43], [87.59, 26.38], [87.87, 26.46], [88.01, 26.37], [88.17, 26.74], [87.97, 27.11], [88.02, 27.49], [88.16, 27.77], [88.10, 27.93], [88.59, 28.11], [88.80, 28.01], [88.86, 27.86], [88.74, 27.53], [88.89, 27.32], [88.73, 27.15], [88.83, 27.10], [88.85, 26.95], [88.91, 26.98], [89.10, 26.82], [89.34, 26.85], [89.81, 26.70], [90.13, 26.75], [90.35, 26.90], [90.72, 26.77], [91.30, 26.77], [91.42, 26.87], [91.52, 26.80], [91.83, 26.86], [91.88, 26.80], [91.89, 26.88], [92.07, 26.89], [91.99, 27.12], [92.09, 27.29], [91.98, 27.47], [91.73, 27.46], [91.60, 27.53], [91.64, 27.78], [91.56, 27.85], [91.95, 27.72], [92.24, 27.87], [92.30, 27.79], [92.57, 27.85], [92.74, 27.99], [92.64, 28.06], [92.68, 28.13], [93.21, 28.34], [93.19, 28.43], [93.32, 28.60], [93.45, 28.67], [93.93, 28.68], [93.99, 28.84], [94.35, 29.02], [94.29, 29.15], [94.60, 29.32], [94.78, 29.17], [95.37, 29.04], [95.49, 29.07], [95.56, 29.25], [95.72, 29.22], [95.80, 29.35], [96.14, 29.37], [96.24, 29.24], [96.35, 29.27], [96.33, 29.18], [96.17, 29.11], [96.20, 28.94], [96.37, 29.04], [96.46, 28.99], [96.60, 28.71], [96.50, 28.69], [96.30, 28.42], [97.12, 28.37], [97.32, 28.22], [97.29, 28.10], [97.36, 27.99], [97.33, 27.89], [97.22, 27.90], [96.86, 27.60], [96.88, 27.44], [97.12, 27.09], [96.87, 27.17], [96.71, 27.36], [96.14, 27.26], [95.41, 26.70], [95.12, 26.61], [95.04, 26.29], [95.15, 26.05], [95.00, 25.92], [95.01, 25.74], [94.61, 25.39], [94.55, 25.20], [94.69, 25.14], [94.71, 25.03], [94.30, 24.33], [94.13, 23.86], [93.71, 24.01], [93.46, 23.96], [93.31, 24.06], [93.43, 23.68], [93.37, 23.13], [93.27, 23.01], [93.14, 23.03], [93.18, 22.88], [93.07, 22.69], [93.17, 22.26], [93.14, 22.19], [93.02, 22.20], [92.98, 22.00], [92.88, 21.96], [92.68, 22.15], [92.58, 21.98], [92.50, 22.70], [92.36, 22.93], [92.26, 23.71], [92.19, 23.65], [92.15, 23.73], [92.02, 23.64], [91.92, 23.72], [91.94, 23.50], [91.74, 23.27], [91.80, 23.09], [91.59, 22.94], [91.39, 23.26], [91.37, 23.06], [91.31, 23.10], [91.29, 23.36], [91.14, 23.63], [91.36, 24.10], [91.58, 24.10], [91.63, 24.22], [91.70, 24.14], [91.73, 24.23], [91.88, 24.16], [91.90, 24.34], [92.11, 24.41], [92.22, 24.89], [92.38, 24.84], [92.48, 24.93], [92.03, 25.18], [91.64, 25.12], [91.24, 25.20], [90.36, 25.15], [89.82, 25.28], [89.83, 25.98], [89.65, 26.22], [89.56, 26.14], [89.61, 26.07], [89.54, 25.96], [89.34, 26.00], [89.12, 26.15], [89.04, 26.38], [88.94, 26.44], [88.89, 26.39], [89.02, 26.23], [88.66, 26.26], [88.71, 26.33], [88.66, 26.42], [88.37, 26.61], [88.32, 26.47], [88.46, 26.45], [88.50, 26.35], [88.16, 26.14], [88.09, 25.83], [88.26, 25.79], [88.53, 25.50], [88.77, 25.50], [88.84, 25.33], [88.98, 25.28], [88.92, 25.17], [88.44, 25.19], [88.32, 24.87], [88.11, 24.92], [88.02, 24.65], [88.11, 24.50], [88.48, 24.32], [88.74, 24.29], [88.68, 24.15], [88.71, 23.93], [88.58, 23.86], [88.54, 23.65], [88.77, 23.49], [88.70, 23.25], [88.96, 23.20], [88.84, 22.98], [88.94, 22.85], [88.93, 22.55], [89.08, 22.15], [89.06, 21.94], [88.91, 21.97], [89.08, 21.62], [88.89, 21.65], [88.86, 21.77], [88.86, 21.64], [88.81, 21.69], [88.79, 21.57], [88.71, 21.58], [88.76, 22.13], [88.63, 21.95], [88.66, 22.21], [88.57, 21.56], [88.49, 21.56], [88.50, 21.95], [88.46, 21.62], [88.39, 21.60], [88.33, 21.72], [88.31, 21.61], [88.26, 21.80], [88.31, 21.57], [88.25, 21.55], [88.15, 21.96], [88.20, 22.17], [88.01, 22.24], [87.91, 22.42], [87.97, 22.24], [88.13, 22.18], [88.16, 22.09], [87.83, 21.73], [87.20, 21.55], [86.92, 21.33], [86.84, 21.08], [86.97, 20.81], [86.88, 20.78], [87.04, 20.70], [86.75, 20.49], [86.72, 20.37], [86.81, 20.42], [86.69, 20.29], [86.75, 20.31], [86.50, 20.18], [86.43, 20.00], [86.15, 20.14], [86.37, 19.96], [86.27, 19.91], [85.48, 19.67], [85.43, 19.70], [85.58, 19.75], [85.57, 19.88], [85.44, 19.90], [85.27, 19.78], [85.12, 19.48], [85.25, 19.66], [85.39, 19.69], [85.33, 19.58], [85.58, 19.69], [85.18, 19.48], [84.79, 19.12], [84.74, 19.15], [84.74, 19.03], [84.11, 18.30], [83.45, 17.92], [83.34, 17.72], [83.25, 17.72], [83.30, 17.66], [83.24, 17.59], [82.37, 17.11], [82.25, 16.93], [82.31, 16.85], [82.37, 16.91], [82.31, 16.58], [81.76, 16.32], [81.41, 16.38], [81.26, 16.33], [81.01, 15.78], [80.91, 15.85], [80.90, 16.03], [80.81, 15.72], [80.78, 15.88], [80.67, 15.91], [80.28, 15.70], [80.05, 15.09], [80.14, 14.57], [80.20, 14.57], [80.17, 14.34], [80.05, 14.21], [80.14, 14.23], [80.31, 13.44], [80.14, 13.73], [80.14, 13.62], [80.09, 13.69], [80.05, 13.62], [80.12, 13.50], [80.33, 13.43], [80.33, 13.20], [80.18, 12.53], [79.94, 12.22], [79.79, 11.77], [79.75, 11.58], [79.82, 11.38], [79.68, 11.30], [79.83, 11.34], [79.86, 10.29], [79.63, 10.33], [79.76, 10.26], [79.56, 10.30], [79.59, 10.34], [79.29, 10.25], [79.28, 10.04], [78.91, 9.47], [79.07, 9.30], [79.34, 9.32], [79.45, 9.16], [78.99, 9.28], [78.41, 9.10], [78.18, 8.88], [78.16, 8.75], [78.22, 8.77], [78.11, 8.66], [78.06, 8.36], [77.51, 8.08], [77.31, 8.13], [77.00, 8.37], [76.54, 8.91], [76.67, 9.01], [76.53, 8.95], [76.36, 9.33], [76.24, 9.95], [76.34, 9.70], [76.36, 9.82], [76.36, 9.52], [76.50, 9.53], [76.41, 9.57], [76.39, 9.84], [76.18, 10.11], [76.24, 10.24], [76.15, 10.22], [75.74, 11.37], [75.32, 11.90], [75.39, 11.97], [75.19, 12.02], [74.83, 12.82], [74.94, 12.88], [74.82, 12.86], [74.69, 13.38], [74.67, 13.63], [74.74, 13.65], [74.69, 13.71], [74.66, 13.66], [74.50, 14.03], [74.43, 14.24], [74.51, 14.25], [74.42, 14.30], [74.35, 14.51], [74.43, 14.48], [74.36, 14.57], [74.30, 14.53], [74.34, 14.61], [74.28, 14.61], [74.25, 14.72], [74.10, 14.79], [74.24, 14.88], [74.11, 14.85], [73.91, 15.08], [73.96, 15.15], [73.89, 15.34], [73.78, 15.41], [73.97, 15.37], [73.80, 15.45], [73.87, 15.54], [73.77, 15.50], [73.74, 15.57], [73.84, 15.66], [73.72, 15.63], [73.45, 16.07], [73.49, 16.19], [73.45, 16.11], [73.30, 16.53], [73.38, 16.52], [73.31, 16.60], [73.37, 16.61], [73.19, 17.31], [73.25, 17.28], [73.13, 17.56], [73.20, 17.59], [73.12, 17.63], [73.04, 18.07], [72.93, 18.22], [72.94, 18.29], [73.06, 18.19], [73.07, 18.27], [72.91, 18.36], [72.91, 18.52], [73.01, 18.47], [72.86, 18.68], [72.93, 18.83], [73.00, 18.73], [72.98, 18.87], [72.90, 18.89], [73.06, 19.02], [72.99, 19.00], [72.97, 19.16], [72.82, 18.90], [72.77, 18.95], [72.79, 19.31], [73.05, 19.22], [72.76, 19.38], [72.75, 19.48], [72.88, 19.53], [72.72, 19.54], [72.73, 19.78], [72.68, 19.75], [72.65, 19.85], [72.95, 20.76], [72.90, 20.87], [72.84, 20.84], [72.89, 20.98], [72.77, 21.02], [72.85, 21.05], [72.81, 21.13], [72.62, 21.11], [72.73, 21.20], [72.56, 21.39], [72.75, 21.45], [72.58, 21.42], [72.82, 21.64], [73.13, 21.76], [72.55, 21.67], [72.57, 21.85], [72.73, 21.99], [72.54, 21.91], [72.50, 21.98], [72.58, 22.19], [72.75, 22.16], [72.92, 22.27], [72.47, 22.23], [72.39, 22.25], [72.40, 22.37], [72.33, 22.26], [72.15, 22.28], [72.31, 22.23], [72.31, 22.08], [72.17, 21.98], [72.10, 22.01], [72.03, 21.94], [72.16, 21.93], [72.17, 21.84], [72.06, 21.90], [72.10, 21.84], [72.00, 21.86], [72.00, 21.80], [72.17, 21.79], [72.30, 21.63], [72.10, 21.21], [71.14, 20.77], [70.74, 20.72], [70.05, 21.15], [68.94, 22.30], [69.07, 22.48], [69.07, 22.40], [69.20, 22.41], [69.21, 22.27], [69.48, 22.34], [69.52, 22.45], [69.62, 22.36], [69.73, 22.48], [69.79, 22.42], [69.97, 22.54], [70.18, 22.56], [70.38, 22.90], [70.50, 22.98], [70.50, 23.10], [70.40, 23.07], [70.39, 22.94], [70.13, 22.99], [70.14, 22.93], [69.83, 22.86], [69.72, 22.75], [69.59, 22.76], [68.87, 23.02], [68.55, 23.26], [68.61, 23.33], [68.54, 23.42], [68.42, 23.45], [68.49, 23.51], [68.41, 23.49], [68.41, 23.62], [68.82, 23.88], [68.43, 23.71], [68.33, 23.59], [68.14, 23.61], [68.28, 23.67], [68.16, 23.76], [68.26, 23.94], [68.72, 23.97], [68.75, 24.33], [68.84, 24.24], [68.90, 24.32], [68.96, 24.26], [69.56, 24.28], [69.71, 24.17], [69.97, 24.17], [70.10, 24.30], [70.42, 24.40], [70.56, 24.42], [70.57, 24.27], [70.76, 24.23], [71.08, 24.41], [70.98, 24.46], [70.95, 24.58], [71.06, 24.68], [70.85, 25.16], [70.65, 25.40], [70.65, 25.67], [70.25, 25.71], [70.06, 25.98], [70.16, 26.53], [69.82, 26.58], [69.50, 26.74], [69.53, 27.13], [70.34, 28.01], [70.53, 28.02], [70.71, 27.74], [70.83, 27.70], [71.87, 27.96], [71.91, 28.14], [72.15, 28.35], [72.35, 28.77], [72.93, 29.05], [73.23, 29.54], [73.37, 29.93], [73.94, 30.19], [73.85, 30.37], [74.32, 30.89], [74.66, 31.08], [74.51, 31.18], [74.62, 31.46], [74.49, 31.71], [74.55, 31.83], [74.83, 32.03], [75.29, 32.15], [75.36, 32.26], [75.02, 32.47], [74.69, 32.47], [74.63, 32.59], [74.67, 32.84], [74.57, 32.75], [74.35, 32.77], [73.62, 33.12], [73.57, 33.39], [73.64, 33.54], [73.40, 34.38], [73.44, 34.52], [73.62, 34.56], [73.74, 34.78], [74.02, 34.88], [74.12, 35.11], [73.72, 35.22], [73.69, 35.36], [73.77, 35.52], [73.31, 35.60], [73.13, 35.72], [73.15, 35.82], [73.09, 35.88], [72.79, 35.84], [72.52, 35.90], [72.59, 36.02], [72.53, 36.10], [72.59, 36.26], [72.98, 36.47], [73.09, 36.60], [73.08, 36.70], [73.88, 36.71], [73.71, 36.89], [74.04, 36.82], [74.66, 37.05], [74.87, 36.91], [75.10, 36.99], [75.35, 36.92], [75.43, 36.72], [75.73, 36.72], [75.98, 36.45], [76.72, 36.16], [76.84, 35.86], [77.47, 35.65], [77.52, 35.48], [78.10, 35.54], [78.28, 35.69], [78.66, 35.85], [79.13, 35.84], [79.29, 35.98], [79.74, 35.80], [80.00, 35.84], [80.11, 35.68], [80.29, 35.61], [80.33, 35.48], [80.05, 34.67], [79.87, 34.66], [79.70, 34.52], [79.71, 34.42], [79.52, 34.43], [79.55, 34.21], [79.41, 34.02], [78.90, 33.98], [79.01, 33.63], [78.90, 33.62], [78.92, 33.39]];
export const PLACES = { golconda: [78.4, 17.4], surat: [72.8, 21.2] };
export function indiaXY(cx, cy, k) { return ([lon, lat]) => [cx + (lon - 82.3) * k, cy - (lat - 22) * k * 1.05]; }
export function india(g, cx, cy, k, o = {}) {
  const { part = 1, fill = 1, glow = .4, alpha = 1 } = o;
  const P = indiaXY(cx, cy, k), pts = INDIA.map(P);
  g.save(); g.globalAlpha *= alpha;
  if (fill > 0) {
    g.save(); g.globalAlpha *= fill;
    g.lineJoin = 'round'; D.airbrush(g, pts, { base: C.emerald, dark: C.emeraldD, light: C.emeraldL, rim: 1.5 });
    g.clip(D.toPath(pts, true)); g.globalAlpha *= .25;
    D.sunburst(g, cx, cy, { rays: 40, r1: 22 * k, mode: 'lines', w: 1.2, alpha: .5 });
    g.restore();
  }
  // coast: a soft outer halo line + the engraved gold line, round joins (a mitred twin spikes on a detailed coast)
  if (fill > .5) D.gline(g, pts, { w: 7, part, alpha: .25 * fill, join: 'round', cap: 'round' });
  D.gline(g, pts, { w: 2.6, part, glow, join: 'round', cap: 'round' });
  g.restore();
  return P;
}

// ---------- pin medallion with label ----------
export function pin(g, x, y, label, p = 1, o = {}) {
  if (p <= 0) return;
  const { side = 1, size = 34 } = o;
  const k = D.back(p);
  D.glow(g, x, y, 120 * k, '#ffd88a', .5 * p);
  D.sunburst(g, x, y, { rays: 16, r0: 14 * k, r1: 44 * k, mode: 'lines', w: 1.6, alpha: p });
  g.beginPath(); g.arc(x, y, 11 * k, 0, TAU); g.fillStyle = D.goldGrad(g, x - 12, y - 12, x + 12, y + 12, { sheen: .3 }); g.fill();
  diamond(g, x, y, 7 * k, { glow: 0, sparkle: 0 });
  if (label) {
    const a = ss(seg(p, .3, 1)), lx = x + side * 60;
    D.gline(g, [[x + side * 16, y], [lx - side * 8, y]], { w: 1.6, alpha: a });
    const tw = T.measure(g, label, size, T.FONTS.deco, size * .2), bx = side > 0 ? lx - 12 : lx - tw - 12;
    g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(6,5,4,.85)'; g.fillRect(bx, y - size * .75, tw + 24, size * 1.4); g.restore();
    D.gline(g, [[bx, y - size * .75], [bx + tw + 24, y - size * .75], [bx + tw + 24, y + size * .65], [bx, y + size * .65], [bx, y - size * .75]], { w: 1.4, alpha: a });
    T.goldText(g, label, lx, y + size * .38, { size, font: T.FONTS.deco, align: side > 0 ? 'left' : 'right', track: size * .2, sy: 1.15, alpha: a });
  }
}

// ---------- plaque (stepped ends) with deco text ----------
export function plaque(g, text, cx, cy, p = 1, o = {}) {
  const { size = 44, font = T.FONTS.deco, pad = 34, color = null, alpha = 1, fill = 'rgba(8,6,4,.9)', glow = 0 } = o;
  const k = eio(clamp(p)); if (k <= 0) return;
  const tw = T.measure(g, text, size, font, size * .18), W = (tw + pad * 2) * ss(seg(k, 0, .7)), H = size * 1.7 * ss(seg(k, .2, .8));
  g.save(); g.globalAlpha *= alpha;
  if (glow) D.glow(g, cx, cy, W * .8, color || '#ffcf7a', .25 * glow, .5);
  const s = H * .18, hw = W / 2, hh = H / 2;
  const pts = [[cx - hw, cy - hh], [cx + hw, cy - hh], [cx + hw, cy - hh + s], [cx + hw + s, cy - hh + s], [cx + hw + s, cy + hh - s], [cx + hw, cy + hh - s], [cx + hw, cy + hh], [cx - hw, cy + hh], [cx - hw, cy + hh - s], [cx - hw - s, cy + hh - s], [cx - hw - s, cy - hh + s], [cx - hw, cy - hh + s], [cx - hw, cy - hh]];
  if (H > 2) { g.fillStyle = fill; g.fill(D.toPath(pts, true)); D.gline(g, pts, { w: 2.2, color, bb: [cx - hw, cy - hh, cx + hw, cy + hh] }); }
  const ta = ss(seg(k, .55, 1));
  if (ta > 0) T.goldText(g, text, cx, cy + size * .36, { size, font, track: size * .18, sy: 1.12, alpha: ta, fill: color || null });
  g.restore();
}

// ---------- hats drawn over chars.js heads (local hip coords; s = figure scale) ----------
export function turban(g, x, y, s, o = {}) {      // x,y = crown centre in screen px
  const { color = '#d9a441', jewel = 1 } = o;
  g.save(); g.translate(x, y); g.scale(s, s);
  const p = new Path2D(); p.ellipse(0, 0, 11.5, 7.5, 0, 0, TAU);
  D.airbrush(g, p, { base: color, light: '#ffe7a8', dark: '#6b3d0e', rim: .7, bbox: [-11.5, -7.5, 11.5, 7.5] });
  g.strokeStyle = 'rgba(90,40,10,.55)'; g.lineWidth = .5;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(0, i * 1.6 + 1, 11 * Math.cos(i * .25), 2.6, -.2, Math.PI * .1, Math.PI * .95); g.stroke(); }
  // aigrette + jewel
  g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(3, -14, 1, -19); g.quadraticCurveTo(-1, -12, -1, -6); g.closePath(); g.fillStyle = '#f4ecdc'; g.fill();
  if (jewel) diamond(g, 0, -4.5, 3.2, { glow: .6 * jewel, sparkle: 0 });
  g.restore();
}
export function topHat(g, x, y, s, o = {}) {
  const { tilt = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
  const crown = [[-7.5, 0], [-8.2, -15], [8.2, -15], [7.5, 0]];
  D.airbrush(g, crown, { base: '#16131a', light: '#4b4456', dark: '#000000', rim: .6 });
  g.fillStyle = D.goldGrad(g, -8, -4, 8, 0, { sheen: .4 }); g.fillRect(-7.6, -4, 15.2, 2.4);
  const brim = new Path2D(); brim.ellipse(0, .4, 12.5, 2.6, 0, 0, TAU); D.airbrush(g, brim, { base: '#16131a', light: '#4b4456', bbox: [-12.5, -2, 12.5, 3] });
  D.gline(g, crown, { w: .7 });
  g.restore();
}

// ---------- lab machine (stepped chamber with jali arches) opening like a jewel box ----------
export function labMachine(g, cx, base, w, h, open = 0, t = 0) {
  const body = [[cx - w / 2, base], [cx - w / 2, base - h * .7], [cx - w * .4, base - h * .7], [cx - w * .4, base - h * .85], [cx - w * .25, base - h * .85], [cx - w * .25, base - h], [cx + w * .25, base - h], [cx + w * .25, base - h * .85], [cx + w * .4, base - h * .85], [cx + w * .4, base - h * .7], [cx + w / 2, base - h * .7], [cx + w / 2, base]];
  D.airbrush(g, body, { base: '#2b2130', light: '#6b5a78', dark: '#0a070c', rim: 1.6 });
  D.gline(g, [...body, body[0]], { w: 2.6 });
  // jali lattice bands
  g.save(); g.clip(D.toPath(body, true));
  for (let i = 0; i < 14; i++) { const x = cx - w / 2 + i * w / 13; D.gline(g, [[x, base - h * .16], [x + w / 26, base - h * .08], [x, base]], { w: 1, alpha: .6 }); }
  g.restore();
  // chamber window (arch) with two leaves
  const aw = w * .52, ah = h * .62, ab = base - h * .14;
  const inner = D.stepArchPts(cx, ab, aw, ah, { steps: 2 });
  g.save(); g.fillStyle = '#060504'; g.fill(D.toPath(inner, true)); g.restore();
  D.glow(g, cx, ab - ah * .4, aw * .9, '#bdefff', .35 * open);
  return { inner, cx, cy: ab - ah * .42, aw, ah, ab };
}
export function labLeaves(g, M, open) {
  const { inner, cx } = M;
  for (const sd of [-1, 1]) {
    g.save(); g.clip(D.toPath(inner, true));
    const x0 = Math.min(...inner.map(p => p[0])), x1 = Math.max(...inner.map(p => p[0])), y0 = Math.min(...inner.map(p => p[1])), y1 = Math.max(...inner.map(p => p[1]));
    const hw = (x1 - x0) / 2, w = hw * (1 - eio(open));
    const lx = sd < 0 ? cx - hw : cx + hw - w;
    if (w > 1) {
      const leaf = [[lx, y0], [lx + w, y0], [lx + w, y1], [lx, y1]];
      D.airbrush(g, leaf, { base: '#3a2a18', light: '#8a6a3a', dark: '#120c06', dir: sd < 0 ? 0 : Math.PI });
      for (let j = 1; j < 6; j++) D.gline(g, [[lx + 6, y0 + (y1 - y0) * j / 6], [lx + w - 6, y0 + (y1 - y0) * j / 6]], { w: 1, alpha: .6 });
      D.gline(g, [[sd < 0 ? lx + w : lx, y0], [sd < 0 ? lx + w : lx, y1]], { w: 3, glow: .5 });
    }
    g.restore();
  }
  D.gline(g, inner, { w: 2.4 });
}

// ---------- polishing wheel ----------
export function wheel(g, x, y, r, t, o = {}) {
  const { spark = 1 } = o;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#1a140c'; g.fill();
  D.gline(g, D.arcPts(x, y, r, 0, TAU, 60), { w: 2.4 });
  D.sunburst(g, x, y, { rays: 16, r0: r * .15, r1: r * .92, rot: t * 9, mode: 'lines', w: 1.6, alpha: .85 });
  D.gline(g, D.arcPts(x, y, r * .3, 0, TAU, 30), { w: 1.4 });
  if (spark) { D.sunburst(g, x - r * .7, y - r * .7, { rays: 9, r0: 6, r1: 42 + 18 * Math.sin(t * 20), a0: Math.PI * 1.05, a1: Math.PI * 1.55, mode: 'lines', w: 1.6, alpha: .9 * spark }); }
}

// ---------- bride icon ----------
export function bride(g, x, y, s, lit = 0, t = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const veil = [[0, -46], [20, -10], [24, 30], [-24, 30], [-20, -10]];
  const base = lit ? '#efe3c6' : '#3a3228';
  D.airbrush(g, veil, { base, light: lit ? '#ffffff' : '#5a4d3c', dark: lit ? '#9a8a68' : '#14100a', rim: lit ? 1 : 0 });
  g.beginPath(); g.arc(0, -30, 9, 0, TAU); g.fillStyle = lit ? SKIN_L : '#2a2218'; g.fill();
  D.gline(g, [...veil, veil[0]], { w: 1.2, alpha: lit ? 1 : .35 });
  if (lit) { D.glow(g, 10, 6, 26, ICE, .5 * lit); diamond(g, 12, 4, 5.5 * lit, { glow: 0, sparkle: lit }); }
  g.restore();
}
