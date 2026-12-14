const FPS = 60,
  W = 1080,
  H = 1920,
  ink = "#2B2219",
  paper = "#E9DCC0",
  milk = "#fff6df",
  red = "#bd382f",
  teal = "#216560",
  rose = "#f2bcaa",
  gold = "#D9B158",
  ice = "#CFE6EE",
  card = "#F5E9C4",
  sc = "IM Fell English SC",
  bold = "Lilita One",
  num = "Old Standard TT",
  sans = "Noto Sans",
  PI = Math.PI,
  { sin, cos } = Math;
film.width = innerWidth;
film.height = innerHeight;
const main = film.getContext("2d"),
  art = {},
  canvas = () =>
    Object.assign(document.createElement("canvas"), { width: W, height: H }),
  pages = [canvas(), canvas()],
  grain = canvas(),
  atlas = canvas();
let g, now, bounds;
const clamp = (x) => Math.max(0, Math.min(1, x)),
  ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x)),
  pop = (x) => ((x = clamp(x) - 1), 1 + 2.5 * x * x * x + 1.5 * x * x),
  u = (a, d = 0.45) => ease((now - a) / d),
  p = (a, d = 0.45) => pop((now - a) / d),
  q = () => Math.floor(now * 12) / 12;
function at(x, y, a, s, fn, sy = s) {
  if (!s || !sy) return;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, sy);
  fn();
  g.restore();
}
function shadow(n) {
  g.shadowColor = n ? "#422b2050" : "transparent";
  g.shadowBlur = n * 0.65;
  g.shadowOffsetX = n * 0.52;
  g.shadowOffsetY = n;
}
function paint(c, l = 0, col = ink) {
  if (c) {
    g.fillStyle = c;
    g.fill();
  }
  if (l) {
    g.lineWidth = l;
    g.strokeStyle = col;
    g.stroke();
  }
}
function rect(x, y, w, h, c, l = 0, r = 0, col) {
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, r);
  paint(c, l, col);
}
function dot(x, y, r, c, l = 0) {
  g.beginPath();
  g.arc(x, y, r, 0, 2 * PI);
  paint(c, l);
}
function path(a, c, l = 0, col) {
  g.beginPath();
  a.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (c) g.closePath();
  paint(c, l, col);
}
const line = (x, y, X, Y, w = 3, c = ink) =>
  path(
    [
      [x, y],
      [X, Y],
    ],
    null,
    w,
    c,
  );
function font(f, s) {
  g.font = (f == num ? "700 " : f == sans ? "800 " : "") + s + 'px "' + f + '"';
  g.textAlign = "center";
  g.textBaseline = "middle";
}
function txt(t, x, y, s, f = sc, c = ink, max = 850) {
  font(f, s);
  let w = Math.min(max, g.measureText(t).width);
  g.fillStyle = c;
  g.fillText(t, x, y, max);
  let m = g.getTransform(),
    a = m.transformPoint({ x: x - w / 2, y: y - s * 0.55 }),
    b = m.transformPoint({ x: x + w / 2, y: y + s * 0.55 });
  bounds.push({ text: t, id: t, x0: a.x, y0: a.y, x1: b.x, y1: b.y });
}
function pic(k, i, x, y, w, h, a = 0, s = 5) {
  let im = art[k][i],
    r = Math.min(w / im.width, h / im.height);
  at(x, y, a, r, () => {
    shadow(s);
    g.drawImage(im, -im.width / 2, -im.height / 2);
  });
}
const obj = (...args) => pic("props", ...args);
function tag(t, x, y, w, h, a = 0, f = sc, c = ink, bg = milk, size = h * 0.6) {
  at(x, y, a, 1, () => {
    shadow(7);
    rect(0, 0, w, h, bg, 4);
    shadow(0);
    line(-w / 2 + 12, h / 2 - 10, w / 2 - 12, h / 2 - 10, 2, c);
    txt(t, 0, 0, size, f, c, w - 28);
  });
}
function rays(x, y, r, n = 16) {
  for (let i = 0; i < n; i++)
    at(x, y, (i * PI * 2) / n, 1, () =>
      path(
        [
          [-3, -r],
          [5, -r],
          [0, -r - 25 - 18 * sin(now * 6 + i)],
        ],
        ink,
      ),
    );
}
function pin(x, y) {
  dot(x, y, 10, gold, 3);
  line(x - 5, y + 2, x + 5, y - 2, 2);
}
function stamp(t, x, y, w, a, start) {
  let v = p(start, 0.33);
  if (v <= 0) return;
  at(x, y, -0.09, v, () => {
    rect(0, 0, w, 126, milk, 9, 4, red);
    rect(0, 0, w - 18, 108, null, 2, 0, red);
    txt(t, 0, 3, 86, a, red, w - 40);
  });
}
function diamond(x, y, w, a = 0) {
  obj(0, x, y, w, w, a, 6);
}
function texture() {
  g = grain.getContext("2d");
  let z = 174,
    rand = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 97000; i++) {
    g.fillStyle = i % 2 ? "#582d1415" : "#ffffff49";
    g.fillRect(rand() * W, rand() * H, i % 14 ? 2 : rand() * 10, rand() * 2);
  }
}
function map(data) {
  g = atlas.getContext("2d");
  rect(540, 960, W, H, "#b2c6c3");
  let { scale, translate } = data.transform,
    arcs = data.arcs.map((a) => {
      let x = 0,
        y = 0;
      return a.map(([i, j]) => [
        540 + 45 * ((x += i) * scale[0] + translate[0] - 24.76),
        915 - 50 * ((y += j) * scale[1] + translate[1] + 28.74),
      ]);
    });
  let countries = data.objects.countries.geometries;
  for (let j = 6; j > 0; j--)
    for (let a of arcs) path(a, null, j * 13, j % 2 ? "#8fa9a8" : "#a8bebb");
  countries.forEach((v, i) =>
    v.arcs.forEach((r) => {
      let a = arcs[r[0][0]];
      path(a, i ? ["#d6cba8", "#d4b8a2", "#bcc1a0"][i % 3] : "#dcc188", 3);
      g.save();
      g.clip();
      path(a, null, 25, "#fff7db70");
      g.restore();
    }),
  );
  g.setLineDash([8, 8]);
  for (let i = -5; i <= 5; i++) {
    line(529 + i * 225, 0, 529 + i * 225, H, 2, "#63432250");
    line(0, 978 + i * 250, W, 978 + i * 250, 2, "#63432250");
  }
  g.setLineDash([]);
  for (let i = 0; i < 8; i++)
    at(868, 472, (i * PI) / 4, 1, () =>
      path(
        [
          [-10, 0],
          [0, i % 2 ? -40 : -70],
          [10, 0],
        ],
        i % 2 ? milk : ink,
        2,
      ),
    );
  pin(868, 472);
}
function puppet(k, x, y, s, face, side = 0, reach = 0, tilt = 0, kneel = 0) {
  const t = q(),
    b = sin(t * 4 + x * 0.03),
    solo = art[k].length < 16,
    j = solo ? 4 : 8 + side * 4,
    dir = side ? -1 : 1;
  at(
    x,
    y + 5 * b * s,
    tilt + 0.018 * b,
    s,
    () => {
      if (solo)
        for (let h of [-1, 1])
          pic(k, h < 0 ? 8 : 9, h * 51, 239, 129, 193, h * 0.025 * b);
      if (kneel) {
        g.save();
        g.beginPath();
        g.rect(-130, -20, 260, 164);
        g.clip();
      }
      pic(k, j, 0, solo ? 78 : 131, solo ? 198 : 236, solo ? 203 : 315, 0, 11);
      if (kneel) {
        g.restore();
        at(-20, 190, 0, -1, () => pic(k, j + 3, 0, 0, 230, 180), 1);
      }
      function arm(h, X, Y) {
        let x = h * (solo ? 69 : 49),
          y = 39,
          dx = X - x,
          dy = Y - y,
          l = 85,
          d = Math.min(169, Math.hypot(dx, dy)),
          a = Math.atan2(dy, dx),
          z = Math.acos(d / (2 * l)),
          A = a + h * z,
          B = a - h * z;
        function bone(i, x, y, a, offset) {
          at(x, y, a - PI / 2 - offset, 1, () =>
            pic(k, i, 0, 44, 65, 124, 0, 3),
          );
          pin(x, y);
        }
        bone(j + 1, x, y, A, 0.37);
        bone(
          j + 2,
          x + l * cos(A),
          y + l * sin(A),
          B,
          k == "bride-groom" ? -0.4 : -0.11,
        );
      }
      arm(-dir, -dir * (104 + 15 * b), 179 + 12 * b);
      arm(
        dir,
        dir * (159 + 16 * b - 100 * Math.max(0, -reach)),
        95 - 87 * Math.abs(reach) + 10 * b,
      );
      let blink = (Math.round(t * 12) + Math.round(x)) % 41 === 0;
      if (blink && k == "elders") face = 3;
      if (blink && k == "proposal") face = side ? 2 : 3;
      if (blink && k == "bride-groom") face = side ? 3 : 1;
      let extra =
        (k == "proposal" && side && face == 2) || (k == "elders" && face == 1);
      at(
        0,
        -95,
        dir * 0.04 * b,
        extra ? 1.07 : 1,
        () => pic(k, face + side * 4, 0, 0, 270, 267, 0, 9),
        blink ? 0.94 : 1,
      );
    },
    s * (1 + 0.014 * b),
  );
}
function heart(x, y, w) {
  at(x, y, 0, w / 100, () => {
    g.beginPath();
    g.moveTo(0, 44);
    g.bezierCurveTo(-106, -35, -21, -65, 0, -25);
    g.bezierCurveTo(21, -65, 106, -35, 0, 44);
    paint(red, 4);
  });
}
function couple(k, t, s = 1) {
  let cafe = k == "proposal",
    old = k == "elders",
    r = ease(t / 0.65),
    e = t < 0.5 ? 0 : t < 1.15 ? 1 : t < 2 ? 2 : 3;
  at(540, 896, 0, s, () => {
    puppet(
      k,
      -227,
      -33,
      1.25,
      old ? [0, 2, 1, 3][e] : e,
      0,
      cafe && e == 1 ? -1 : 0.5,
      0.05 * r,
    );
    puppet(
      k,
      222,
      cafe ? 85 * r : -33,
      1.25,
      [1, 0, 2, 3][e],
      1,
      cafe ? 1.45 : 0.75,
      -0.07 * r,
      cafe && t > 0.35,
    );
    if (old) {
      rect(0, 204, 820, 62, "#cc9767", 5);
      obj(2, 142 - 148 * r, 98, 164, 159, -0.1);
    } else obj(cafe ? 2 : 1, 0, 55 - 35 * r, 169, 161, 0.08 * sin(now * 4), 13);
    if (t > 0.55) heart(0, -226 - 24 * sin(t * 3), 82 * pop((t - 0.55) * 2));
  });
}
function album() {
  let k = now < 1.44 ? "bride-groom" : now < 2.87 ? "proposal" : "elders",
    t = now - (k == "elders" ? 2.87 : k == "proposal" ? 1.44 : 0);
  for (let i = 0; i < 3; i++) {
    let active = ["bride-groom", "proposal", "elders"][i] == k;
    rect(
      540 + (i - ["bride-groom", "proposal", "elders"].indexOf(k)) * 939,
      856,
      909,
      970,
      ["#d9b9a6", "#bccab9", "#dcc493"][i],
      8,
    );
    if (active) {
      for (let h of [-1, 1])
        for (let l = 0; l < 9; l++)
          dot(
            540 + h * (423 - l * 28),
            412 + 68 * sin(l * 0.36),
            12,
            l % 2 ? red : gold,
            2,
          );
      txt("Why diamonds?", 540, 532, 78, bold);
      couple(k, t, 0.94);
    }
  }
}
function jewel() {
  let a = p(4.05, 0.58),
    end = now > 46;
  rays(540, 852, 327 + 8 * sin(now * 2), 24);
  obj(1, 540, 855, 550 * a, 565 * a, 0.12 * sin(now * 2), 20);
  if (!end) {
    let d = u(4.38, 0.68);
    at(814, 648, -0.1, d, () => {
      dot(0, 0, 112, milk, 6);
      txt("?", 0, 13, 180, bold, red);
    });
    tag(
      now < 7.08 ? "Why a diamond?" : "The story",
      540,
      414,
      714,
      121,
      -0.027,
      bold,
      ink,
      card,
      78,
    );
  } else {
    tag(
      now < 50 ? "Rare stones" : "What sells a ring?",
      540,
      425,
      598,
      115,
      -0.03,
    );
    if (now > 49.8)
      at(540, 1150, 0, p(49.8, 0.38), () => {
        g.translate(-540, -1150);
        tear();
      });
  }
}
function tear() {
  let e = u(50.2, 0.56),
    jag = Array.from({ length: 18 }, (_, i) => [
      435 + 12 * sin(i * 29),
      1060 + i * 11,
    ]);
  for (let h of [-1, 1])
    at(h * 36 * e, h * -38 * e, 0, 1, () => {
      let x = h < 0 ? 159 : 892;
      shadow(9 + 22 * sin(e * PI));
      path([[x, 1060], ...jag, [x, 1247]], h < 0 ? milk : card, 5);
      shadow(0);
      txt(
        h < 0 ? "STONE" : "STORY",
        h < 0 ? 298 : 662,
        1158,
        h < 0 ? 64 : 108,
        bold,
        h < 0 ? ink : red,
      );
    });
}
function mine() {
  g.drawImage(atlas, 0, 0);
  tag("1870", 250, 422, 254, 128, -0.04, num, ink, card, 91);
  tag("South Africa", 630, 443, 430, 89, -0.035, sc, ink, milk, 59);
  let v = p(10.75, 0.55);
  if (v) {
    line(540, 915, 540, 915 - 170 * v, 8);
    dot(540, 915 - 170 * v, 32, red, 5);
    dot(530, 903 - 170 * v, 8, milk);
    tag("Kimberley", 742, 659, 286, 78, 0.04, sc, ink, milk, 47);
  }
  let j = p(12.25, 0.55);
  puppet(
    "miner",
    269,
    881 - 72 * Math.abs(sin(q() * 4)) * (1 - u(13.2)),
    1.27 * j,
    now < 13 ? 0 : now < 15.45 ? 1 : now < 16.65 ? 2 : 3,
    0,
    sin(q() * 7),
  );
  if (j) pic("miner", 10, 447, 882, 210 * j, 270 * j, 0.52 * sin(q() * 7));
  for (let i = 0; i < 30; i++) {
    let r = clamp((now - 14.85 - i * 0.078) / 0.73);
    if (!r) continue;
    diamond(
      540 + (210 + 139 * sin(i * 17)) * r,
      912 + 330 * r * r - 151 * sin(PI * r) - Math.floor(i / 7) * 53,
      106 * r,
      i + r * 5,
    );
  }
}
function scale() {
  let v = u(18.4, 1.58),
    r = u(20.95);
  tag("Supply", 299, 447, 362, 112, -0.055);
  tag("Price", 779, 413 + 87 * v, 300, 101, 0.05, sc, red);
  puppet(
    "trader",
    785,
    862,
    1.19,
    now < 19.96 ? 0 : now < 21 ? 3 : 1,
    0,
    r * sin(q() * 17),
    -0.04,
  );
  if (!r) pic("trader", 10, 675, 736 + 34 * sin(q() * 8), 105, 123, 0.3);
  obj(4, 377, 988, 420, 496);
  line(175, 874 + 61 * v, 575, 874 - 61 * v, 14, ink);
  line(175, 874 + 61 * v, 575, 874 - 61 * v, 8, gold);
  pin(377, 874);
  for (let i of [-1, 1])
    obj(i < 0 ? 5 : 6, 377 + i * 201, 992 - i * 61 * v, 207, 270);
  for (let i = 0; i < 9; i++) {
    let d = u(18.1 + i * 0.18, 0.49);
    if (d)
      diamond(
        176 + 47 * sin(i * 5),
        558 + d * (483 + 61 * v - 37 * Math.floor(i / 3)),
        78,
        i * 0.35,
      );
  }
  stamp("PRICE ↓", 517, 1230, 428, bold, 19.97);
}
function vault() {
  tag("Supply held back", 540, 407, 743, 108, -0.017, bold);
  tag(
    "Top 5 miners ≈ 70% of output (2024)",
    534,
    546,
    819,
    98,
    0.015,
    num,
    ink,
    milk,
    52,
  );
  let r = u(24.82, 1.12),
    d = u(25.92, 0.46),
    a = u(23.6, 1.28) * 2 * PI;
  obj(7, 739, 900, 429, 430);
  if (r > 0) {
    dot(298, 933, 168, "#d2c7ab", 3);
    for (let i = -150; i <= 150; i += 17) {
      let w = Math.sqrt(165 * 165 - i * i);
      line(298 - w, 933 + i, 298 + w, 933 + i, 2, "#948a74");
    }
  }
  if (r < 1)
    at(298 + 456 * r, 933 - 191 * sin(r * PI), r * 0.32, 1 - 0.76 * r, () => {
      shadow(5 + 38 * sin(r * PI));
      dot(0, 0, 177, card, 4);
      shadow(0);
      for (let i = 0; i < 12; i++)
        diamond(107 * sin(i * 3.9), 90 * cos(i * 7), 102, i);
      g.setLineDash([14, 10]);
      g.beginPath();
      g.arc(0, 0, 158, 0, a);
      paint(null, 5);
      g.setLineDash([]);
      if (!r) obj(14, 155 * cos(a), 155 * sin(a), 127, 127, a - 1.9);
    });
  if (d) at(579 + 165 * d, 902, 0, d, () => obj(8, 0, 0, 332, 350), 1);
  obj(15, 249, 1214, 254, 222);
  diamond(279, 1081 - 267 * (1 - u(26.25, 0.85)), 73, now);
  if (d) {
    puppet("trader", 492, 1103, 0.54, 2);
    tag("Price ↑", 770, 1250 - 80 * u(26.3, 1.25), 282, 88, -0.04, bold, teal);
  }
}
function ad() {
  let c = u(35.45, 0.55);
  for (let i = 0; i < 3; i++) {
    let v = p(28.45 + i * 0.46, 0.48);
    if (!v) continue;
    at(540, 856, (i - 1) * 0.056, 0.82 + 0.18 * v, () => {
      shadow(5 + 41 * Math.abs(1 - v));
      rect(0, 0, 827, 878, milk, 4);
      shadow(0);
      for (let j = -380; j < 409; j += 19)
        for (let h of [-1, 1])
          line(h * 18, j, h * (340 + 43 * sin(j)), j, 4, "#ad9880");
    });
  }
  rect(540, 903, 802, 695, c ? "#f3c7ab" : "#eddfc2", 5);
  tag("1947", 251, 427, 252, 119, -0.06, num, ink, card, 84);
  txt("Engagements", 667, 488, 62, sc, ink, 487);
  let v = p(30, 0.68);
  if (v)
    at(540, 890, 0, 0.55 + 0.44 * v, () => {
      g.translate(-540, -890);
      if (!c) g.filter = "sepia(0.85)";
      couple("proposal", Math.max(0, now - 32.9), 0.91);
    });
  if (now < 32.3) {
    let z = 1 - u(31.77, 0.53);
    obj(1, 543, 878, 264 * z, 276 * z, 0.14 * sin(now * 3));
  }
  if (now > 35.8) rays(540, 902, 119, 10);
}
function lab() {
  let v = u(40.44, 0.75);
  if (now < 42.72) {
    for (let i of [-1, 1]) {
      let x = 540 + i * 218;
      rect(x, 850, 428, 925, i < 0 ? "#e6c497" : "#bcded8", 5);
      txt(i < 0 ? "Natural" : "Lab-grown", x, 469, 62, sc, ink, 396);
      puppet(
        i < 0 ? "miner" : "scientist",
        x,
        819,
        0.95,
        now < 40.12 ? 0 : i < 0 ? 3 : 1,
        0,
        1,
      );
      if (i > 0) obj(11, x + 73, 1120, 222, 238);
      else pic("miner", 11, x - 55, 1131, 206, 228);
      diamond(
        x - i * 141 * v,
        1020 - 110 * sin(v * PI) + 67 * v,
        150,
        0.15 * sin(now * 5),
      );
    }
    if (v) {
      obj(10, 613, 1062, 441 * v, 230 * v, 0.22);
      tag("Same carbon", 532, 1248, 548, 105, -0.04, bold, teal);
    }
  } else {
    tag("Natural diamonds", 540, 419, 804, 113, -0.025, bold);
    txt("US retail · one carat", 540, 551, 53);
    tag("2022", 246, 707, 240, 100, -0.04, num);
    for (let i = 0; i < 7; i++)
      line(145, 801 + i * 68, 920, 801 + i * 68, 2, "#a89b80");
    let d = u(42.89, 1.97);
    let y = 817 + 366 * d;
    path(
      Array.from({ length: 101 }, (_, i) => [
        174 + i * 7 * d,
        817 + 3.66 * d * i,
      ]),
      null,
      14,
      red,
    );
    diamond(174 + 700 * d, y, 133, now);
    stamp("−⅓", 688, 809, 305, num, 44.73);
  }
}
function ask() {
  tag("Natural ya lab-grown?", 540, 437, 846, 137, -0.024, bold, ink, card, 81);
  for (let i of [-1, 1]) {
    let x = 540 + i * 223,
      a = now - 53.48 - (i + 1) * 0.28,
      z = pop(a / 0.55);
    at(x, 865, 0.036 * sin(now * 3 + i), 1, () => {
      obj(a > 0.18 ? 2 : 3, 0, 0, 369, 352 + 45 * z, 0, 17);
      if (a > 0.28) rays(0, -63, 160 + 9 * sin(now * 4), 9);
      tag(
        i < 0 ? "NATURAL" : "LAB",
        0,
        277,
        367,
        107,
        i * 0.02,
        sc,
        ink,
        milk,
        57,
      );
    });
  }
  if (now > 55.52)
    at(540, 1296 + 7 * sin(now * 3), -0.02, p(55.52), () => {
      path(
        [
          [-250, -54],
          [250, -54],
          [250, 40],
          [33, 40],
          [0, 69],
          [-20, 40],
          [-250, 40],
        ],
        teal,
        4,
      );
      txt("Comment karo ↓", 0, -4, 55, bold, milk);
    });
}
function caption() {
  const cue = CUES.filter((c) => c.t0 <= now).pop();
  if (!cue) return;
  let words = [],
    high = false;
  for (let w of cue.text.split(" ")) {
    if (w.startsWith("**")) high = true;
    let t = w.replaceAll("**", ""),
      f = /[0-9⅓]/.test(t) ? num : sans;
    font(f, 47);
    words.push({ t, f, c: high ? red : ink, w: g.measureText(t).width });
    if (
      w.lastIndexOf("**") > 0 ||
      (high && w.includes("**") && !w.startsWith("**"))
    )
      high = false;
  }
  let width = (a) => a.reduce((s, w) => s + w.w + 12, -12),
    rows = [words];
  if (width(words) > 802) {
    let k = 1;
    for (let i = 1; i < words.length; i++)
      if (
        Math.abs(width(words.slice(0, i)) - width(words) / 2) <
        Math.abs(width(words.slice(0, k)) - width(words) / 2)
      )
        k = i;
    rows = [words.slice(0, k), words.slice(k)];
  }
  let w = Math.min(872, Math.max(...rows.map(width)) + 64);
  shadow(6);
  rect(512, 1446, w, rows.length == 1 ? 107 : 157, card, 6, 3);
  shadow(0);
  rows.forEach((a, j) => {
    let l = width(a),
      x = -l / 2;
    at(
      512,
      1451 + 60 * (j - (rows.length - 1) / 2),
      0,
      Math.min(1, 803 / l),
      () => {
        for (let z of a) {
          txt(z.t, x + z.w / 2, 0, 47, z.f, z.c);
          x += z.w + 12;
        }
      },
      1,
    );
  });
}
window.EV = Object.entries({
  slap: [1.44, 2.87, 9.52, 28.82, 29.28, 29.74, 36],
  pop: [4.54, 13.12, 16.18, 53.72, 54.29],
  pin: [11.06, 41.99],
  stamp: [20.19, 26.33, 44.98],
  snip: [23.84, 24.19, 24.58],
  tear: [50.25],
}).flatMap(([type, ts]) => ts.map((t) => ({ type, t })));
let scenes = [
  [0, album, "#d9b9a6"],
  [4.05, jewel, "#e4d3ad"],
  [9.5, mine, "#c3cfc6"],
  [SEC.scale, scale, "#dcc597"],
  [SEC.vault, vault, "#b5c6b9"],
  [SEC.ad, ad, "#d6bd9b"],
  [SEC.lab, lab, "#cfd2bf"],
  [SEC.end, jewel, "#d9b9a6"],
  [SEC.ask, ask, "#e0c9a2"],
];
function panel(i, x, slot) {
  let [start, draw, bg] = scenes[i];
  g = pages[slot].getContext("2d");
  g.save();
  rect(540, 960, W, H, paper);
  let z = 0.952 + 0.044 * ease((now - start) / (start >= 9.5 && start < SEC.lab ? 8.5 : 6)),
    shake = EV.filter(
      (e) => e.type == "stamp" && now > e.t && now < e.t + 0.24,
    ).length;
  g.translate(540 + shake * 6 * sin(now * 85), 960 + 5 * sin(now * 1.48));
  g.scale(z, z);
  g.translate(-540, -960);
  rect(540, 960, 1046, 1870, bg, 9);
  g.beginPath();
  g.rect(21, 30, 1038, 1860);
  g.clip();
  for (let y = 50; y < 1890; y += 23)
    if (y < 328 || y > 1550)
      for (let a = 30; a < 1058; a += 23) dot(a, y, 3, "#8b523e29");
  draw();
  g.restore();
  main.drawImage(pages[slot], x, 0);
}
window.render = (t) => {
  now = t;
  bounds = [];
  main.setTransform(innerWidth / W, 0, 0, innerHeight / H, 0, 0);
  main.fillStyle = paper;
  main.fillRect(0, 0, W, H);
  let i = scenes.findLastIndex((a) => t >= a[0]),
    r = i ? u(scenes[i][0], 0.28) : 1;
  if (r < 1) panel(i - 1, -W * r, 0);
  panel(i, W * (1 - r), 1);
  g = main;
  let labels = bounds;
  bounds = [];
  caption();
  bounds = labels;
  main.drawImage(grain, 0, 0);
};
window.TEXTS = (t) => {
  if (t !== now) render(t);
  return bounds;
};
(async () => {
  let data = await (await fetch("parts/index.json")).json();
  await Promise.all(
    Object.entries(data).map(
      async ([k, v]) =>
        (art[k] = await Promise.all(
          v.order.map(async (i) => {
            let a = new Image();
            a.src = "parts/" + k + "_" + i + ".png";
            await a.decode();
            return a;
          }),
        )),
    ),
  );
  await Promise.all(
    [sc, bold, num, sans, "IM Fell English"].map((f) =>
      document.fonts.load('48px "' + f + '"'),
    ),
  );
  texture();
  map(await (await fetch("africa.json")).json());
  render(0);
  window.READY = true;
})();
