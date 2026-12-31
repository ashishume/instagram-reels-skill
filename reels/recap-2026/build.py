"""2026 Recap: puts the film together from timeline.json -> output/recap-2026-silent.mp4 (1080x1920, 24 fps). sound.py adds the sound.
  python build.py                    the whole film
  python build.py --draft            half size and fast, to judge the pacing
  python build.py --stills 4.4 13.6  single frames -> output/stills/      --sheet: one frame every 2 s on one page
For every shot it takes the first of: the LTX clip, the painting (with a slow zoom), a grey card with the shot's name. So it always runs,
even when nothing is painted yet, and it says what is still missing. Needs av, numpy and pillow (ComfyUI's Python)."""
import argparse, json, os
from concurrent.futures import ProcessPoolExecutor
from fractions import Fraction
from functools import lru_cache
from pathlib import Path
import av, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

P = Path(__file__).resolve().parent
CLIPS = Path(os.environ.get('COMFY_DIR', 'E:/AI/ComfyUI')) / 'output/recap_2026'
T = json.loads((P / 'timeline.json').read_text(encoding='utf-8')); SHOTS, FPS, LENGTH = T['shots'], T['fps'], T['length']
K = float(os.environ.get('RECAP_SCALE', 1)); W, H = int(1080 * K), int(1920 * K)
FONT = next((f for f in (os.environ.get('RECAP_FONT', ''), 'C:/Windows/Fonts/georgia.ttf', '/System/Library/Fonts/Supplemental/Georgia.ttf') if f and Path(f).exists()), None)
for i, s in enumerate(SHOTS): s['end'] = SHOTS[i + 1]['start'] if i + 1 < len(SHOTS) else LENGTH
BY = {s['id']: s for s in SHOTS}

clamp = lambda x, a=0., b=1.: min(max(x, a), b)
ease = lambda x: (lambda p: p * p * (3 - 2 * p))(clamp(x))
font = lru_cache(None)(lambda size: ImageFont.truetype(FONT, int(size * K)) if FONT else ImageFont.load_default(int(size * K)))


# ---------------------------------------------------------------- pictures
def cover(im, zoom=1.):                  # fill 9:16, cropped around the centre
    s = min(im.width / W, im.height / H) / zoom; w, h = W * s, H * s; x, y = (im.width - w) / 2, (im.height - h) / 2
    return im.convert('RGB').resize((W, H), Image.LANCZOS, (x, y, x + w, y + h))

def newest(name):
    hits = sorted(CLIPS.glob(f'{name}_*.mp4'), key=lambda p: p.stat().st_mtime); return hits[-1] if hits else None

@lru_cache(3)
def video(path):
    with av.open(str(path)) as c:
        rate = float(c.streams.video[0].average_rate); return [cover(f.to_image()) for f in c.decode(video=0)], rate

@lru_cache(4)
def painting(name):
    photo = P / 'frames/private' / f"{BY.get(name, {}).get('photo')}.png"           # the user's own photo, shown as it is
    if photo.exists():                                                                  # photo_x: which part of a wide photo stays, 0 = left, 1 = right
        im = Image.open(photo).convert('RGB'); w = min(im.width, round(im.height * 9 / 16)); x = round((im.width - w) * BY[name].get('photo_x', .5)); return im.crop((x, 0, x + w, im.height))
    f = P / 'frames' / f'{name}.png'
    if f.exists(): return Image.open(f).convert('RGB')
    n = [s['id'] for s in SHOTS].index(name) if name in BY else 0
    im = Image.new('RGB', (1080, 1920), tuple(int(v) for v in np.array([70, 90, 110]) + 14 * (n % 4))); d = ImageDraw.Draw(im)
    if BY.get(name, {}).get('screen'): d.rounded_rectangle((250, 420, 830, 1500), 50, fill=(0, 255, 0))
    d.text((540, 960), name, font=ImageFont.truetype(FONT, 70) if FONT else None, fill=(215, 220, 225), anchor='mm' if FONT else None); return im

def moving(name, t, need):               # t: seconds since this painting came in
    f = None if BY.get(name, {}).get('photo') else newest(name)
    if not f: return cover(painting(name), 1.02 + .05 * clamp(t / max(need, .1)))
    fr, rate = video(f); speed = BY.get(name, {}).get('speed') or min(1., (len(fr) - 1) / rate / max(need, .1))     # slower only when the clip is too short
    x = clamp(t * rate * speed, 0, len(fr) - 1); i = int(x); a = x - i
    return fr[i] if a < .06 or i + 1 >= len(fr) else Image.blend(fr[i], fr[i + 1], a)

def wash(old, new, p, t):                # water runs down over `old` and leaves `new` behind
    a, b = np.asarray(old, np.float32), np.asarray(new, np.float32); x = np.arange(W) / K; y = np.arange(H)[:, None] / K
    edge = -260 + 2440 * ease(p) + 34 * np.sin(x / 95 + 2.1 * t) + 20 * np.sin(x / 37 - 3.3 * t) + 60 * np.sin(x / 340 + .8)
    d = edge - y; m = np.clip(d / 26, 0, 1)[..., None]                              # above the edge the water has passed
    grain = np.random.default_rng(5).random((H // 6 + 1, W // 6 + 1)); grain = np.asarray(Image.fromarray((grain * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255
    foam = np.clip(1 - np.abs(d - 30) / 46, 0, 1) * (.55 + .45 * grain) + np.clip(1 - np.abs(d - 120) / 110, 0, 1) * np.clip(grain * 2.4 - 1.3, 0, 1) * .8
    wet = np.clip(1 - np.abs(d + 26) / 40, 0, 1)[..., None] * .28                   # the sand just ahead gets darker
    out = (a * (1 - m) * (1 - wet) + b * m); f = np.clip(foam, 0, .95)[..., None]
    return Image.fromarray(np.clip(out * (1 - f) + np.float32([244, 249, 250]) * f, 0, 255).astype(np.uint8))


# ---------------------------------------------------------------- the phone
@lru_cache(2)
def green(name):                         # where the green screen is in the painting: soft mask and its box
    a = np.asarray(cover(painting(name)), np.int16); m = (a[..., 1] > 120) & (a[..., 1] - np.maximum(a[..., 0], a[..., 2]) > 60)
    if m.sum() < W * H * .05: raise SystemExit(f'{name}.png has no green phone screen; paint it again')
    ys, xs = np.where(m.sum(1) > W * .05)[0], np.where(m.sum(0) > H * .05)[0]
    mask = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2 * K))
    return mask, (int(xs[0]), int(ys[0]), int(xs[-1]) + 1, int(ys[-1]) + 1)

def recap_screen(t, tap):                # the first thing on the phone: "2026 Recap" and a play button
    im = Image.new('RGB', (540, 1170)); d = ImageDraw.Draw(im); f = lambda s: ImageFont.truetype(FONT, s) if FONT else ImageFont.load_default(s)
    for y in range(1170): c = y / 1170; d.line((0, y, 540, y), fill=(int(24 + 60 * c), int(44 + 62 * c), int(74 + 50 * c)))
    for k in range(3): d.line([(x, 780 + 70 * k + 16 * np.sin(x / (60 + 14 * k) + t * (1.4 - .3 * k))) for x in range(0, 541, 6)], fill=(150 - 25 * k, 180 - 20 * k, 195 - 15 * k), width=3)
    d.text((270, 330), '2026', font=f(130), fill=(250, 244, 230), anchor='mm'); d.text((270, 440), 'Recap', font=f(64), fill=(250, 244, 230), anchor='mm')
    press = np.exp(-((t - tap) / .12) ** 2); r = 62 - 10 * press; d.ellipse((270 - r, 610 - r, 270 + r, 610 + r), fill=(250, 244, 230)); d.polygon([(252, 580), (252, 640), (302, 610)], fill=(40, 66, 96))
    if t > tap:                          # a drop runs down the inside of the glass
        p = clamp((t - tap) / 1.3); y = 640 + 480 * p ** 1.6; x = 330 + 10 * np.sin(y / 40); d.line([(330 + 10 * np.sin(v / 40), v) for v in range(640, int(y) + 1, 4)] or [(330, 640)], fill=(176, 204, 218), width=5); d.ellipse((x - 11, y - 14, x + 11, y + 14), fill=(224, 240, 247))
    return im

def phone(s, t):                         # the painting with the screen filled in, and the camera going into or coming out of the screen
    base, (mask, (x0, y0, x1, y1)) = cover(painting(s['id'])), green(s['id'])
    if s['screen'] == 'recap': inside = recap_screen(t, s['tap']); go = ease((t - s['end'] + s['dive']) / s['dive'])
    else: inside = shot(BY[s['screen']], BY[s['screen']]['end'] + min(t - s['start'], .3)); go = 1 - ease((t - s['start']) / s['pull'])
    k = max((x1 - x0) / inside.width, (y1 - y0) / inside.height); w, h = round(inside.width * k), round(inside.height * k); full = base.copy()
    full.paste(inside.resize((w, h), Image.LANCZOS), ((x0 + x1 - w) // 2, (y0 + y1 - h) // 2)); a = np.asarray(base).copy(); g = a[..., 1] > np.maximum(a[..., 0], a[..., 2]) + 25
    a[..., 1] = np.where(g, np.maximum(a[..., 0], a[..., 2]), a[..., 1])                # no green rim on the fingers
    im = Image.composite(full, Image.fromarray(a), mask); z = (max(W / (x1 - x0), H / (y1 - y0)) * 1.04) ** go; cw, ch = W / z, H / z
    cx, cy = W / 2 + ((x0 + x1) / 2 - W / 2) * min(1, go * 1.6), H / 2 + ((y0 + y1) / 2 - H / 2) * min(1, go * 1.6); cx, cy = clamp(cx, cw / 2, W - cw / 2), clamp(cy, ch / 2, H - ch / 2)
    return im.resize((W, H), Image.LANCZOS, (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))


# ---------------------------------------------------------------- one shot, one frame
def shot(s, t):
    """Shot s at film time t. It may be asked a little after its end, while the next one fades in."""
    if s.get('screen'): return phone(s, t)
    if 'freeze_at' in s: t = min(t, s['freeze_at'])
    u, need, real = t - s['start'], s['end'] - s['start'] + .8, s.get('real'); f = P / 'private/cut' / real['file'] if real else None
    if real and f.exists():
        fr, rate = video(f); now = fr[min(int(u * rate), len(fr) - 1)]
        if real['style'] == 'all' or u < real['play']: return now
        p = (u - real['play']) / real['wipe']; new = moving(s['id'], u - real['play'], need - real['play'])
        if p >= 1: return new
        return wash(now, new, p, t) if real['style'] == 'water' else Image.blend(now, new, ease(p))
    if 'if_missing' in s: s0 = BY[s['if_missing']]; return moving(s0['id'], t - s0['start'], s['end'] - s0['start'] + .8)
    im = moving(s['id'], u, need)
    if 'shake' in s and u < s['shake']:
        q = 26 * K * (1 - u / s['shake']) ** 2; dx, dy = q * np.sin(u * 71), q * np.cos(u * 57); m = 28 * K
        im = im.resize((W, H), Image.BICUBIC, (m + dx, m + dy, W - m + dx, H - m + dy))
    if 'glow_out' in s: im = Image.blend(im, Image.new('RGB', (W, H), (236, 243, 250)), ease((t - s['end'] + s['glow_out']) / s['glow_out']))
    return im

def level(t):
    b = T['battery']; now = next((i for i in range(len(b) - 1, -1, -1) if t >= b[i][0]), None)
    if now is None: return None
    prev = b[now - 1][1] if now else b[now][1]; return round(prev + (b[now][1] - prev) * ease((t - b[now][0]) / .9))

def soft_text(im, draw):                 # text with a soft dark glow, so it can be read on any picture
    lay = Image.new('L', im.size); draw(ImageDraw.Draw(lay)); glow = lay.filter(ImageFilter.GaussianBlur(13 * K)).point(lambda v: min(255, int(v * 1.9))); return lay, glow

def words(im, t):
    for w in T['words']:
        if not w['from'] <= t < w['to']: continue
        a = ease((t - w['from']) / .35) * (1 if w['to'] >= LENGTH else ease((w['to'] - t) / .3)); f = font(w.get('size', 58)); lines = ['']
        for x in w['text'].split():
            if lines[-1] and f.getlength(lines[-1] + ' ' + x) > 800 * K: lines.append(x)
            else: lines[-1] = (lines[-1] + ' ' + x).strip()
        if '\n' in w['text']: lines = w['text'].split('\n')                                # the line break is set by hand
        elif len(lines) == 2:              # two lines of about the same length
            ws = w['text'].split(); lines = min(([' '.join(ws[:i]), ' '.join(ws[i:])] for i in range(1, len(ws))), key=lambda l: max(map(f.getlength, l)))
        def draw(d):
            for i, l in enumerate(lines): d.text((W / 2, (w.get('y', 1420) + 1.31 * w.get('size', 58) * (i - (len(lines) - 1) / 2)) * K), l, font=f, fill=255, anchor='mm')
            if w.get('month'): d.text((W / 2, 340 * K), w['month'], font=font(44), fill=255, anchor='mm')
        lay, glow = soft_text(im, draw); im = Image.composite(Image.new('RGB', im.size, (8, 14, 22)), im, glow.point(lambda v: int(v * w.get('glow', .62) * a))); im = Image.composite(Image.new('RGB', im.size, (255, 252, 244)), im, lay.point(lambda v: int(v * a)))
    v = level(t)
    if v is None or t >= BY['end_pov']['start']: return im
    x, y, w, h = [q * K for q in (505, 388, 62, 28)]; colour = (232, 84, 72) if v <= 12 else (240, 200, 80) if v <= 24 else (255, 252, 244)
    shade = Image.new('L', im.size); ImageDraw.Draw(shade).rounded_rectangle((x - 5 * K, y - 5 * K, x + w + 11 * K, y + h + 5 * K), 10 * K, fill=110)      # so it can be seen on a bright sky
    im = Image.composite(Image.new('RGB', im.size, (8, 14, 22)), im, shade.filter(ImageFilter.GaussianBlur(7 * K))); d = ImageDraw.Draw(im)
    d.rounded_rectangle((x, y, x + w, y + h), 7 * K, outline=colour, width=max(1, round(3 * K))); d.rectangle((x + w + 2 * K, y + 9 * K, x + w + 6 * K, y + h - 9 * K), fill=colour); d.rectangle((x + 6 * K, y + 6 * K, x + 6 * K + (w - 12 * K) * max(v, 4) / 100, y + h - 6 * K), fill=colour)
    return im

def frame(t):
    i = max(k for k, s in enumerate(SHOTS) if t >= s['start'] - 1e-6); s = SHOTS[i]; im = shot(s, t); how, d = s['enter']
    if i and d and t < s['start'] + d:
        p = (t - s['start']) / d; old = shot(SHOTS[i - 1], t); im = wash(old, im, p, t) if how == 'water' else Image.blend(old, im, ease(p))
    a, b = T['silence']
    if a <= t < b: im = Image.blend(im, Image.new('RGB', im.size), .55 * ease((t - a) / (b - a)))      # half a second of held breath before the drop
    return words(im, t)

def chunk(job):
    a, b, path = job
    with av.open(str(path), 'w') as o:
        st = o.add_stream('libx264', rate=FPS, options={'crf': '15', 'preset': 'medium'}); st.width, st.height, st.pix_fmt, st.time_base = W, H, 'yuv420p', Fraction(1, FPS)
        for n in range(a, b):
            f = av.VideoFrame.from_image(frame(n / FPS)); f.pts = n - a
            for pk in st.encode(f): o.mux(pk)
        for pk in st.encode(): o.mux(pk)
    return path

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--draft', action='store_true'); ap.add_argument('--stills', nargs='+', type=float); ap.add_argument('--sheet', action='store_true'); ap.add_argument('--to', type=float, default=LENGTH, help='stop here, for a first part to look at'); ap.add_argument('--workers', type=int, default=4); a = ap.parse_args()
    if a.draft and K == 1: os.environ['RECAP_SCALE'] = '.5'; os.execv(os.sys.executable, [os.sys.executable, *os.sys.argv]) if os.name != 'nt' else os.sys.exit(__import__('subprocess').call([os.sys.executable, *os.sys.argv]))
    out = P / 'output'; out.mkdir(exist_ok=True)
    for s in SHOTS:
        if s['start'] >= a.to: break
        if s.get('photo') and (P / 'frames/private' / f"{s['photo']}.png").exists() or s.get('real', {}).get('style') == 'all' and (P / 'private/cut' / s['real']['file']).exists(): continue
        need = [] if s.get('screen') or s['id'] == 'aug_hills' else ([] if newest(s['id']) else ['clip'])
        if s['id'] != 'aug_hills' and not (P / 'frames' / f"{s['id']}.png").exists(): need.append('painting')
        if s.get('real') and not (P / 'private/cut' / s['real']['file']).exists(): need.append('your clip ' + s['real']['file'])
        if need: print(f"{s['id']:10s} missing: {', '.join(need)}")
    if a.stills or a.sheet:
        ts = a.stills or [x + .9 for x in range(0, LENGTH, 2)]
        (out / 'stills').mkdir(exist_ok=True); ims = [frame(t) for t in ts]
        if a.stills: [im.save(out / 'stills' / f'{t:05.2f}.png') for t, im in zip(ts, ims)]; return
        w, h = 216, 384; page = Image.new('RGB', (w * 8, h * -(-len(ims) // 8)))
        for i, im in enumerate(ims): page.paste(im.resize((w, h)), (w * (i % 8), h * (i // 8)))
        page.save(out / 'sheet.jpg', quality=88); print(out / 'sheet.jpg'); return
    total = round(a.to * FPS); cuts = [c for s in SHOTS if (c := round(s['start'] * FPS)) < total] + [total]
    jobs = [(x, y, out / f'.part{i:02d}.mp4') for i, (x, y) in enumerate(zip(cuts, cuts[1:]))]
    with ProcessPoolExecutor(a.workers) as ex: parts = list(ex.map(chunk, jobs))
    dst = out / ('recap-2026-draft.mp4' if K < 1 else 'recap-2026-silent.mp4')
    with av.open(str(dst), 'w', options={'movflags': '+faststart'}) as o:
        st, base = None, 0
        for (x, _, _), p in zip(jobs, parts):
            with av.open(str(p)) as c:
                v = c.streams.video[0]
                if st is None: st = o.add_stream_from_template(v); st.time_base = v.time_base
                off = round(x / FPS / v.time_base)
                for pk in c.demux(v):
                    if pk.dts is None: continue
                    pk.pts += off; pk.dts += off; pk.stream = st; o.mux(pk)
            p.unlink()
    print(f'{dst}: {total} frames, {total / FPS:.1f} s')

if __name__ == '__main__': main()
