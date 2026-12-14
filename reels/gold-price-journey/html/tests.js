import { Iso, PAL, tri } from './engine.js';
import { char, who, CAST } from './chars.js';
export function cast(g, t) {
  g.fillStyle = '#F4EBD9'; g.fillRect(0, 0, 1080, 1920);
  const iso = new Iso(g, 1080, 1920); iso.cam = { x: 0, y: 0, z: 1, k: 110 };
  iso.box(-5, -5, -1, 10, 10, 1, PAL.cream, { layer: 0 }); iso.cam.k = 125; iso.cam.x = 0; iso.cam.y=0;
  const names = Object.keys(CAST);
  names.forEach((n, i) => {
    const r = (i / 3) | 0, c = i % 3, x = -2.6 + c * 2.6 + r * 2.2, y = -2.6 - c * 2.6 + r * 2.2 + 2.6;
    const pose = i === 0 ? { talk: 1, armF: [-1.6, -.4] } : i === 1 ? { armF: [-.6, -1.4], smile: 1, brow: .8 } : i === 3 ? { walk: t * 7 } : i === 7 ? { walk: t * 9 } : i === 4 ? { armF: [2.7, -.3], talk: .8, brow: 1 } : {};
    iso.bill(x, y, 0, gg => char(gg, who(n, { t, face: i % 2 ? -1 : 1, ...pose })));
  });
  iso.flush();
}
