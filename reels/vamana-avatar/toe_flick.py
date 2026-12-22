"""Hand-animated hook shot: the guard's big toe flicks Ravana (all ten heads) away over the hills.
Uses the moving background clip of s03_plate (gen_clips.py --only s03_toe) if it exists, else the still, plus frames/ravana_cutout.png.
Usage: E:/AI/ComfyUI/venv/Scripts/python.exe toe_flick.py -> output/clips/s03_toe.mp4 (build_video.py prefers this clip)"""
import math, sys
from pathlib import Path
import av, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import map_coordinates
import shots as sh
W, H, FPS, N = 1098, 1920, 24, 72; HIT = .42; INK = (40, 24, 12)
r = Image.open(sh.P / 'frames/ravana_cutout.png').convert('RGBA'); a = np.asarray(r).copy(); R, G, B = (a[..., i].astype(int) for i in range(3))
sky = Image.fromarray((((B > R + 18) & (G > 150)) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)); a[..., 3] = np.minimum(a[..., 3], 255 - np.asarray(sky)); RAV = Image.fromarray(a)
def plates():
    f = sorted(Path('E:/AI/ComfyUI/output/vamana_cartoon').glob('s03_toe_*.mp4'))
    if '--still' in sys.argv or not f: return [Image.open(sh.P / 'frames/s03_plate.png').convert('RGB').resize((W, H), Image.LANCZOS)] * N
    fr = [x.to_image().resize((W, H), Image.LANCZOS) for x in av.open(str(f[-1])).decode(video=0)]; return [fr[min(i, len(fr) - 1)] for i in range(N)]
ease = lambda x: 1 - (1 - min(1, max(0, x))) ** 3; sm = lambda x: (lambda q: q * q * (3 - 2 * q))(np.clip(x, 0, 1))
yy, xx = np.mgrid[1380:1800, 640:1000].astype(float); WT = sm((xx - 745) / 130) * sm((1000 - xx) / 40) * sm((yy - 1390) / 150) * sm((1790 - yy) / 110)
def toe(im, lift):
    if abs(lift) < .5: return im
    p = np.asarray(im).astype(float); s = p[1380:1800, 640:1000]; c = [yy - 1380 + lift * WT, xx - 640]
    p[1380:1800, 640:1000] = np.stack([map_coordinates(s[..., k], c, order=1, mode='nearest') for k in range(3)], 2); return Image.fromarray(p.clip(0, 255).astype('uint8'))
def path(t):
    """centre x, y, width, angle of Ravana"""
    if t < HIT: q = t / HIT; return 790 - 25 * ease(q), 1090 + 40 * ease(q), 640, 5 * math.sin(q * 5)
    q = min(1, (t - HIT) / 1.55); e = ease(q); return 765 + 190 * e, 1130 - 720 * e + 60 * e * e, 640 * (1 - e) ** 1.15 + 10, -700 * e
def puff(d, x, y, s, al):
    for dx, dy, k in ((-.6, .1, .55), (.55, .15, .6), (0, -.25, .75), (.05, .3, .6)):
        q = s * k; d.ellipse([x + dx * s - q, y + dy * s - q, x + dx * s + q, y + dy * s + q], fill=(255, 246, 222, al), outline=INK + (al,), width=max(1, int(s / 14)))
def main():
    (sh.P / 'output/clips').mkdir(parents=True, exist_ok=True); out = av.open(str(sh.P / 'output/clips/s03_toe.mp4'), 'w'); s = out.add_stream('libx264', rate=FPS); s.width, s.height, s.pix_fmt = W, H, 'yuv420p'; s.options = {'crf': '10'}
    for i, bg in enumerate(plates()):
        t = i / FPS; u = t - HIT; lift = -14 * sm((t - .2) / .15) if u < -.05 else (92 * min(1, (u + .05) / .08) if u < .45 else 92 * (1 - float(sm((u - .45) / .3))))
        im = toe(bg, float(lift)).convert('RGBA'); top = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(top)
        if u > 0:
            for k in range(9):                                               # dust left along his path, fading
                tk = HIT + .05 + k * .085; age = t - tk
                if 0 < age < .75: x, y, w, _ = path(tk); puff(d, x, y + w * .12, max(5, w * .13) * (1 + age * .5), int(235 * (1 - age / .75)))
            if u < .2:                                                       # the hit itself
                n = 11; q = 1 + u * 5; pts = [(845 + math.cos(j * math.pi / n) * (150 if j % 2 else 78) * q, 1490 + math.sin(j * math.pi / n) * (150 if j % 2 else 78) * q) for j in range(2 * n)]
                d.polygon(pts, fill=(255, 216, 40, int(255 * (1 - u / .25))), outline=INK + (int(255 * (1 - u / .25)),))
        im.alpha_composite(top); x, y, w, ang = path(t)
        if u < 1.5:
            k = RAV.resize((max(2, int(w)), max(2, int(w * RAV.height / RAV.width))), Image.LANCZOS).rotate(ang, expand=True, resample=Image.BICUBIC); lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lay.paste(k, (int(x - k.width / 2), int(y - k.height / 2))); im.alpha_composite(lay)
        elif u < 1.85: puff(ImageDraw.Draw(im), x, y, 16 * (1 + (u - 1.5) * 2), int(255 * (1.85 - u) / .35))
        if 0 < u < .3: j = 9 * (1 - u / .3); im = im.transform((W, H), Image.AFFINE, (1, 0, j * math.sin(u * 70), 0, 1, j * math.cos(u * 60)), resample=Image.BICUBIC, fillcolor=(120, 170, 215, 255))
        f = av.VideoFrame.from_image(im.convert('RGB')); f.pts = i
        for p in s.encode(f): out.mux(p)
    for p in s.encode(): out.mux(p)
    out.close()
if __name__ == '__main__': main()
