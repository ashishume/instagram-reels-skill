"""Andha Kuan Part 1 reel from the LTX-2.3 clips (gen_ltx.py): 1080x1920, 24 fps.

Timings, subtitles, hits and transitions come from scenes/part1.json; the voice mix is used as it is, followed by
a follow card for Part 2. Added on top of the model's motion: title hook, word-by-word captions, a count to twenty,
rain, fog, embers, scent motes, heartbeat pulses, closing eyelids and lightning.
Needs numpy, pillow and av (all inside ComfyUI's venv), so no separate ffmpeg install.
Usage: python animate_ltx.py [--workers 4]        full reel -> output/andha-kuan-part1-ltx.mp4
       python animate_ltx.py --stills 2 33.9 ...  preview frames -> output/p1-ltx-stills/
"""
import argparse, json, math, re, wave
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path
import av, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

P = Path(__file__).resolve().parent
CLIPS = Path('E:/AI/ComfyUI/output/andha_p1')
W, H, FPS = 1080, 1920, 24
FONT = 'C:/Windows/Fonts/impact.ttf'
AUDIO = P/'audios-andha-kuan/andha-kuan-part1-v2.wav'
OUT = P/'output/andha-kuan-part1-ltx.mp4'
CARD = 5.5                                   # follow card after the narration
CREAM, YEL, RED, WHITE = (244, 238, 230), (255, 214, 40), (200, 40, 34), (255, 255, 255)

SPEC = json.load(open(P/'scenes/part1.json', encoding='utf-8'))
WORDS = json.load(open(P/'audio/p1v2/words.json', encoding='utf-8'))
SHOTS = SPEC['shots']
END = SPEC['end']
TOTAL = END + CARD
XF = SPEC.get('crossfade', .5)
for s in SHOTS: s['name'] = Path(s['image']).stem

def clamp(x, a=0.0, b=1.0): return min(max(x, a), b)
def ease(p): p = clamp(p); return p*p*(3-2*p)

# ---------------------------------------------------------------- sources
@lru_cache(maxsize=3)
def clip(name):
    hits = sorted(CLIPS.glob(f'{name}_*.mp4'))
    if not hits: raise SystemExit(f'no clip for {name}: run gen_ltx.py first')
    with av.open(str(hits[-1])) as c:
        return [f.to_ndarray(format='rgb24') for f in c.decode(video=0)]

@lru_cache(maxsize=4)
def still(path): return Image.open(P/path).convert('RGB')

def source(shot, t):
    if shot['name'] == 's03a_twenty':        # the portraits stay a painting, so no face morphs
        return still(shot['image'])
    fr = clip(shot['name'])
    t0 = shot['start'] - XF/2
    need = shot['end'] - shot['start'] + XF
    rate = min(1.0, (len(fr)-1)/FPS/need)    # slow down only when the clip is shorter than the shot
    x = clamp((t - t0)*FPS*rate, 0, len(fr)-1)
    i = int(x); a = x - i
    if a < .06 or i+1 >= len(fr): return Image.fromarray(fr[i])
    if a > .94: return Image.fromarray(fr[i+1])
    return Image.blend(Image.fromarray(fr[i]), Image.fromarray(fr[i+1]), a)

def framed(shot, t, shake):
    img = source(shot, t)
    c = shot.get('camera', {}); a, b = c.get('from', {}), c.get('to', {})
    p = ease((t - shot['start'])/max(c.get('dur', shot['end']-shot['start']), 1e-3))
    g = lambda k, d: a.get(k, d) + (b.get(k, a.get(k, d)) - a.get(k, d))*p
    painted = shot['name'] == 's03a_twenty'
    strength = 1.0 if painted or 'dur' in c else .3      # the model already moves the camera
    z = max(1.02, 1 + (g('zoom', 1.0)-1)*strength)
    cx = .5 + (g('x', .5)-.5)*(1.0 if painted else .3)
    cy = .5 + (g('y', .5)-.5)*(1.0 if painted else .3)
    sw, sh = img.size
    base = min(sw/W, sh/H)
    bw, bh = W*base/z, H*base/z
    x0 = clamp(cx*sw - bw/2 + shake[0]*base, 0, sw-bw)
    y0 = clamp(cy*sh - bh/2 + shake[1]*base, 0, sh-bh)
    out = img.resize((W, H), Image.LANCZOS, box=(x0, y0, x0+bw, y0+bh))
    return out if painted else out.filter(ImageFilter.UnsharpMask(radius=2, percent=35, threshold=3))

# ---------------------------------------------------------------- atmosphere
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = (1 - .6*np.clip(np.hypot((XX-W/2)/(W*.64), (YY-H/2)/(H*.6))**2.3, 0, 1))[..., None].astype(np.float32)
EDGE = np.clip(np.hypot((XX-W/2)/(W*.6), (YY-H/2)/(H*.55)) - .45, 0, 1)[..., None].astype(np.float32)
_r = np.random.default_rng(5)
GRAIN = [np.asarray(Image.fromarray((_r.normal(0, .03, (H//2, W//2))*255+128).clip(0, 255).astype(np.uint8)).resize((W, H)),
                    np.float32)[..., None]/255 - .502 for _ in range(6)]
_n = Image.fromarray((_r.random((14, 28))*255).astype(np.uint8)).resize((1080, 480), Image.BICUBIC).filter(ImageFilter.GaussianBlur(14))
_n = np.asarray(_n, np.float32); _n = (_n-_n.min())/(np.ptp(_n))
FOG = np.concatenate([_n, _n[:, ::-1]], 1)     # 2160 wide, wraps without a seam

def rain(t, seed, density, angle, inward=False, mask_x=None):
    r = np.random.default_rng(seed)
    im = Image.new('L', (W//2, H//2), 0); d = ImageDraw.Draw(im)
    s, c = math.sin(math.radians(angle)), math.cos(math.radians(angle))
    for count, lo, hi, ln0, ln1, bright in ((int(170*density), 700, 900, 10, 20, 70), (int(36*density), 1300, 1600, 30, 60, 120)):
        x0, y0, v, ln = r.uniform(0, W/2, count), r.uniform(0, H/2, count), r.uniform(lo, hi, count), r.uniform(ln0, ln1, count)
        if inward:
            ang = x0/(W/2)*2*math.pi; ph = (y0/(H/2) + t*v/1300) % 1; rad = (1-ph)*H*.31
            for a, p, q, l in zip(ang, ph, rad, ln):
                x, y, l = W/4 + q*math.cos(a), H/4 + q*math.sin(a), l*(1-p)
                d.line((x, y, x + l*math.cos(a), y + l*math.sin(a)), fill=int(bright*(1-p*.7)), width=1)
        else:
            y = (y0 + v*c*t) % (H/2+80) - 40; x = (x0 + v*s*t) % (W/2+80) - 40
            for xi, yi, l in zip(x, y, ln): d.line((xi, yi, xi - l*s, yi - l*c), fill=bright, width=1)
    m = np.asarray(im.resize((W, H), Image.BILINEAR), np.float32)/255
    if mask_x: m = m*((XX/W >= mask_x[0]) & (XX/W <= mask_x[1]))
    return m[..., None]

def fog(img, t, start, amount, speed, color):
    off = int(t*speed) % 1080
    tex = np.concatenate([FOG, FOG[:, :1080]], 1)[:, off:off+1080]
    m = np.asarray(Image.fromarray((tex*255).astype(np.uint8)).resize((W, H), Image.BILINEAR), np.float32)/255
    m = (m*np.clip((YY/H - start)/.3, 0, 1)*amount)[..., None]
    return img + m*(np.array(color, np.float32) - img*.5)

PARTICLES = {  # colour, count, vertical speed px/s (negative rises), size, sway px, opacity
    'ember':  ((255, 150, 50), 55, -150, 4.0, 26, .95),
    'violet': ((190, 120, 255), 60, -38, 4.5, 46, .65),
    'dust':   ((215, 220, 235), 70, 16, 3.0, 30, .45),
}
SHOT_FX = {'s02a_scent': 'violet', 's02b_child': 'violet', 's07b_mist': 'violet', 's07c_eyes': 'violet',
           's05a_puja': 'ember', 's05b_pandit': 'ember', 's04a_planks': 'ember',
           's03b_chappal': 'dust', 's03c_footprints': 'dust', 's07d_fist': 'dust', 's07f_bed': 'dust', 's04c_rope': 'dust'}

def particles(layer, kind, t, seed):
    col, n, vy, size, sway, op = PARTICLES[kind]
    r = np.random.default_rng(seed)
    x0, y0 = r.uniform(0, W, n), r.uniform(0, H, n)
    v, ph, sz, br = r.uniform(.5, 1.5, n)*vy, r.uniform(0, 6.3, n), r.uniform(.35, 1, n)*size, r.uniform(.35, 1, n)
    d = ImageDraw.Draw(layer)
    for i in range(n):
        y = (y0[i] + v[i]*t) % H; x = (x0[i] + sway*math.sin(t*.9 + ph[i])) % W
        a = int(255*op*br[i]*(.75 + .25*math.sin(t*5 + ph[i]*3)))
        d.ellipse((x-sz[i]*2.4, y-sz[i]*2.4, x+sz[i]*2.4, y+sz[i]*2.4), fill=col + (a//7,))
        d.ellipse((x-sz[i]*.7, y-sz[i]*.7, x+sz[i]*.7, y+sz[i]*.7), fill=col + (a,))

# ---------------------------------------------------------------- text
@lru_cache(maxsize=64)
def font(size): return ImageFont.truetype(FONT, size)

def text_layer(words, size, colors, maxw=960, stroke=9):
    """Centred, wrapped words with a soft shadow. Returns a tight RGBA image."""
    f = font(size); space = f.getlength(' ')
    while max(f.getlength(w) for w in words) > maxw: size -= 4; f = font(size); space = f.getlength(' ')
    lines, cur, cw = [], [], 0
    for i, w in enumerate(words):
        wl = f.getlength(w)
        if cur and cw + space + wl > maxw: lines.append((cur, cw)); cur, cw = [], 0
        cw += (space if cur else 0) + wl; cur.append(i)
    lines.append((cur, cw))
    lh, pad = int(size*1.2), 50
    im = Image.new('RGBA', (W, lh*len(lines) + pad*2), (0, 0, 0, 0))
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh); d = ImageDraw.Draw(im)
    for li, (idx, lw) in enumerate(lines):
        x, y = (W-lw)/2, pad + li*lh
        for i in idx:
            ds.text((x, y+8), words[i], font=f, fill=(0, 0, 0, 235), stroke_width=stroke+8, stroke_fill=(0, 0, 0, 235))
            d.text((x, y), words[i], font=f, fill=colors[i] + (255,), stroke_width=stroke, stroke_fill=(5, 5, 10, 255))
            x += f.getlength(words[i]) + space
    return Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)), im)

def put(frame, layer, cy, scale=1.0, alpha=1.0, dx=0, angle=0):
    """Paste an RGBA layer centred on (W/2 + dx, cy)."""
    if alpha <= .01: return
    if scale != 1.0: layer = layer.resize((max(int(layer.width*scale), 1), max(int(layer.height*scale), 1)), Image.BICUBIC)
    if angle: layer = layer.rotate(angle, expand=True, resample=Image.BICUBIC)
    if alpha < 1: layer = layer.copy(); layer.putalpha(layer.getchannel('A').point(lambda v: int(v*alpha)))
    frame.paste(layer, (int((W-layer.width)/2 + dx), int(cy - layer.height/2)), layer)

def timed_words(sub):
    """Word start times: from the voice transcript when the counts agree, else by word length."""
    words = sub['text'].upper().split()
    heard = [w[0] for w in WORDS if sub['start']-.15 <= w[0] < sub['end']-.05]
    if len(heard) == len(words): return words, heard
    weight = np.array([len(re.sub(r'\W', '', w))+1.5 for w in words])
    starts = sub['start'] + (sub['end']-sub['start']-.15)*np.concatenate([[0], np.cumsum(weight)[:-1]])/weight.sum()
    return words, list(starts)

def chunks():
    out = []
    for sub in SPEC['subs']:
        words, starts = timed_words(sub)
        k = max(1, math.ceil(len(words)/4)); size = math.ceil(len(words)/k)
        for a in range(0, len(words), size):
            end = starts[a+size] if a+size < len(words) else sub['end']
            out.append((starts[a] if a else sub['start'], end, words[a:a+size], starts[a:a+size], sub))
    return out
CHUNKS = chunks()

@lru_cache(maxsize=16)
def chunk_layer(ci, active):
    _, _, words, _, sub = CHUNKS[ci]
    base = tuple(sub.get('color', WHITE)); hi = WHITE if 'color' in sub else YEL
    return text_layer(words, int(sub.get('size', 84)*1.08), [hi if i == active else base for i in range(len(words))])

def captions(frame, t):
    for ci, (st, en, words, starts, sub) in enumerate(CHUNKS):
        if not st <= t < en: continue
        k = clamp((t-st)/.12); out = clamp((en-t)/.06)
        if words[0] == 'BITTU!':
            f = int(t*FPS); r = np.random.default_rng(f); amp = 26*math.exp(-(t-st)*1.6) + 5
            lay = text_layer(['BITTU!'], 300, [(255, 60, 40)], maxw=1000, stroke=12)
            put(frame, lay, H*.70 + r.uniform(-amp, amp), scale=1.5 - .5*ease((t-st)/.18), alpha=clamp((en-t)/.3), dx=r.uniform(-amp, amp))
            return
        active = max([i for i, s0 in enumerate(starts) if s0 <= t] or [0])
        scale = 1.16 - .16*ease(k)
        if words[0] == 'KHAALI.': scale = 1.5 - .5*ease((t-st)/.2)
        put(frame, chunk_layer(ci, active), H*.715, scale=scale, alpha=min(k*1.6, 1, out))
        return

@lru_cache(maxsize=32)
def label(text, size, color, maxw=1000):
    return text_layer(text.split(), size, [color]*len(text.split()), maxw=maxw)

@lru_cache(maxsize=8)
def stamp(text, size, fill=RED):
    f = font(size); w = f.getlength(text)
    im = Image.new('RGBA', (int(w)+90, int(size*1.55)), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, im.width-1, im.height-1), 14, fill=fill + (255,))
    d.text((45, int(size*.16)), text, font=f, fill=(255, 255, 255, 255))
    return im

def titles(frame, t):
    if t < 3.6:                                              # opening hook, on screen from frame one (cover)
        a = clamp((3.6-t)/.4)
        put(frame, label('ANDHA KUAN', 190, CREAM), 300, scale=1.08 - .08*ease(t/.6), alpha=a)
        put(frame, stamp('PART 1', 86), 455, scale=1 + .5*(1-ease((t-.25)/.22)), alpha=a*clamp((t-.25)/.1), angle=-3)
    if 31.75 <= t < 34.8:                                    # the count of missing children
        n = 20 if t >= 33.86 else max(1, min(19, 1 + int(19*ease((t-31.8)/2.0))))
        hit = t >= 33.86
        put(frame, label(str(n), 330 if hit else 240, (255, 60, 40) if hit else CREAM), 400,
            scale=1.45 - .45*ease((t-33.86)/.22) if hit else 1.0, alpha=clamp((34.8-t)/.15))
    if 68.2 <= t < 71.0:
        put(frame, label('PUJA', 100, CREAM), 250, alpha=min(1, (t-68.2)/.25, (71.0-t)/.25))

def follow_card(t):
    """t = seconds since the narration ended."""
    well = source(SHOTS[0], 1.0 + t)
    sw, sh = well.size; z = 1.05 + .02*t; base = min(sw/W, sh/H)/z
    bg = well.resize((W, H), Image.BICUBIC, box=((sw-W*base)/2, (sh-H*base)/2, (sw+W*base)/2, (sh+H*base)/2))
    a = np.asarray(bg.filter(ImageFilter.GaussianBlur(7)), np.float32)/255*.42*VIG
    a = a + rain(t, 77, .8, 8)*.3
    im = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); particles(lay, 'violet', t, 41); im.paste(lay, (0, 0), lay)
    show = lambda at: clamp((t-at)/.25)
    pop = lambda at: 1.25 - .25*ease((t-at)/.3)
    put(im, label('ANDHA KUAN', 150, CREAM), 360, alpha=show(.1))
    put(im, stamp('PART 2', 130), 560, scale=pop(.5), alpha=show(.5), angle=-4)
    put(im, label('Gauri ab khud', 82, CREAM), 780, alpha=show(1.0))
    put(im, label('us kuan mein utregi...', 82, CREAM), 885, alpha=show(1.0))
    put(im, label('PART 2 ke liye', 100, WHITE), 1090, scale=pop(1.6), alpha=show(1.6))
    put(im, label('FOLLOW KAREIN', 150, YEL), 1245, scale=pop(1.9), alpha=show(1.9))
    beat = 1 + .035*math.exp(-((t % 1.1))*7)
    put(im, stamp('@daily_new_stories9', 90, (170, 40, 110)), 1440, scale=pop(2.3)*beat, alpha=show(2.3))
    put(im, label('on Instagram', 72, CREAM), 1575, alpha=show(2.6))
    return Image.fromarray((np.asarray(im, np.float32)*clamp(t/.5)).astype(np.uint8))

# ---------------------------------------------------------------- frame
PULSES = [28.5, 29.45, 30.4, 117.75, 118.7, 119.85]          # heartbeats

def shot_image(i, t, shake):
    d = SHOTS[i]; lt = t - d['start']
    img = np.asarray(framed(d, t, shake), np.float32)/255
    if 'tint' in d: img = img*np.array(d['tint'][::-1], np.float32)
    if d.get('fog'):
        fo = d['fog']
        img = fog(img, t, fo.get('from', .45), fo.get('amount', .22)*.7, fo.get('speed', 40), fo.get('color', [.75, .7, .62])[::-1])
    rn = d.get('rain')
    if rn:
        img = img + rain(t, 100+i, rn.get('density', 1)*.6, rn.get('angle', 8), rn.get('mode') == 'inward', rn.get('mask_x'))*.45
    kind = SHOT_FX.get(d['name'])
    if kind:
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); particles(lay, kind, t, 300+i)
        a = np.asarray(lay, np.float32)/255
        img = img*(1-a[..., 3:4]) + a[..., :3]*a[..., 3:4]
    if d.get('firelight'):
        img = img*(1 + d['firelight']*(math.sin(lt*9.3) + .6*math.sin(lt*23.1+1) + .4*math.sin(lt*4.1+2))/2)
    fi, fo_ = d.get('fade', [0, 0])
    if fi: img = img*clamp(lt/fi)
    if fo_: img = img*clamp((d['end']-t)/fo_)
    return img

def eyelids(img, t):
    """Gauri cannot stay awake: the lids drop, struggle open once, then shut."""
    if not 117.9 <= t < 121.0: return img
    k = float(np.interp(t, [117.9, 118.8, 119.35, 120.75, 121.0], [0, .55, .2, 1, 1]))
    curve = ((XX - W/2)/(W*.75))**2*H*.16
    top, bot = k*H*.62 - curve, H - k*H*.52 + curve
    m = np.clip((YY - top)/70, 0, 1)*np.clip((bot - YY)/70, 0, 1)
    if k >= .995: m = m*0
    return img*(m + (1-m)*.02)[..., None]

def frame(n):
    t = n/FPS
    if t >= END: return follow_card(t - END)
    shake = [0.0, 0.0]
    for k in SPEC['shakes']:
        dt = t - k['t']
        if 0 <= dt < k.get('dur', .6):
            e = k.get('amp', 14)*math.exp(-dt*7); shake[0] += e*math.sin(dt*71); shake[1] += e*math.cos(dt*53)
    cur = [i for i, s in enumerate(SHOTS) if s['start']-XF/2 <= t < s['end']+XF/2] or [len(SHOTS)-1]
    if len(cur) == 1: img = shot_image(cur[0], t, shake)
    else:
        i, j = cur[:2]; b = SHOTS[j]; w = clamp((t - (b['start']-XF/2))/XF); kind = b.get('transition')
        if kind == 'cut': img = shot_image(i if t < b['start'] else j, t, shake)
        elif kind == 'dip': img = shot_image(i if w < .5 else j, t, shake)*abs(1-2*w)
        else: img = shot_image(i, t, shake)*(1-w) + shot_image(j, t, shake)*w
    for L in SPEC['lightning']:
        dt = t - L['t']
        if 0 <= dt < .7:
            e = math.exp(-((dt-.03)/.04)**2) + .7*math.exp(-((dt-.2)/.06)**2) + .25*math.exp(-dt*5)*(dt > .2)
            e *= L.get('strength', .8); img = img*(1 + .9*e) + e*.16*np.array([.75, .9, 1], np.float32)
    beat = sum(math.exp(-(t-p)*6) for p in PULSES if 0 <= t-p < .8)
    if beat > .01: img = img*(1 - EDGE*beat*.9) + EDGE*beat*np.array([.45, 0, 0], np.float32)
    for hit in (33.86, 127.4, 137.55):                      # red flash on the three blows
        dt = t - hit
        if 0 <= dt < .6: img = img + np.array([.34, 0, 0], np.float32)*math.exp(-dt*8)
    img = eyelids(img, t)
    ce = math.hypot(*shake)
    if ce > 3:
        k = int(min(ce*.5, 12)); img = img.copy(); img[..., 0] = np.roll(img[..., 0], k, 1); img[..., 2] = np.roll(img[..., 2], -k, 1)
    img = img*np.array([.93, .98, 1.06], np.float32)        # cold night grade
    img = np.clip(img, 0, 1)**.88                          # lift the night shadows for phone screens
    img = img*VIG + GRAIN[(n//2) % len(GRAIN)]
    img = img*clamp((END - t)/.7)
    if beat > .01:
        z = 1 + .035*beat
        im = Image.fromarray((np.clip(img, 0, 1)*255).astype(np.uint8))
        im = im.resize((W, H), Image.BICUBIC, box=(W*(1-1/z)/2, H*(1-1/z)/2, W*(1+1/z)/2, H*(1+1/z)/2))
    else:
        im = Image.fromarray((np.clip(img, 0, 1)*255).astype(np.uint8))
    titles(im, t); captions(im, t)
    return im

# ---------------------------------------------------------------- output
def render_part(job):
    a, b, path = job
    with av.open(str(path), 'w') as out:
        v = out.add_stream('libx264', rate=FPS)
        v.width, v.height, v.pix_fmt = W, H, 'yuv420p'
        v.options = {'crf': '19', 'preset': 'medium'}
        for n in range(a, b):
            for p in v.encode(av.VideoFrame.from_image(frame(n))): out.mux(p)
        for p in v.encode(): out.mux(p)
    return path

def soundtrack():
    """The Part 1 mix untouched, then a low drone and slow heartbeat under the follow card."""
    with av.open(str(AUDIO)) as c:
        rs = av.AudioResampler(format='fltp', layout='stereo', rate=48000)
        blocks = [f.to_ndarray() for fr in c.decode(audio=0) for f in rs.resample(fr)]
        blocks += [f.to_ndarray() for f in rs.resample(None)]
    x = np.concatenate(blocks, 1)
    n_end = int(round(END*48000))
    x = x[:, :n_end]; x = np.pad(x, ((0, 0), (0, n_end - x.shape[1])))
    t = np.arange(int(CARD*48000))/48000
    bed = .035*np.sin(2*math.pi*55*t) + .02*np.sin(2*math.pi*82.4*t + .6*np.sin(2*math.pi*.23*t))
    for p in np.arange(.5, CARD-.6, 1.1):
        for off, amp in ((0, .22), (.24, .15)):
            u = t - p - off
            bed += amp*np.sin(2*math.pi*52*u)*np.exp(-np.clip(u, 0, None)*16)*(u >= 0)
    bed *= np.clip(t/.3, 0, 1)*np.clip((CARD - t)/1.0, 0, 1)
    return np.concatenate([x, np.stack([bed, bed]).astype(np.float32)], 1).astype(np.float32)

def join(parts, starts):
    audio = soundtrack()
    with av.open(str(OUT), 'w', options={'movflags': '+faststart'}) as out:
        with av.open(str(parts[0])) as first: v = out.add_stream_from_template(first.streams.video[0])
        a = out.add_stream('aac', rate=48000, layout='stereo'); a.bit_rate = 192000
        for path, st in zip(parts, starts):
            with av.open(str(path)) as c:
                for p in c.demux(video=0):
                    if p.dts is None: continue
                    off = int(round(st/FPS/p.time_base)); p.pts += off; p.dts += off; p.stream = v; out.mux(p)
        for i in range(0, audio.shape[1], 1024):
            f = av.AudioFrame.from_ndarray(np.ascontiguousarray(audio[:, i:i+1024]), format='fltp', layout='stereo')
            f.sample_rate, f.pts = 48000, i
            for p in a.encode(f): out.mux(p)
        for p in a.encode(): out.mux(p)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--workers', type=int, default=4); ap.add_argument('--stills', type=float, nargs='*')
    args = ap.parse_args(); OUT.parent.mkdir(exist_ok=True)
    if args.stills:
        d = P/'output/p1-ltx-stills'; d.mkdir(exist_ok=True)
        for t in args.stills: frame(int(round(t*FPS))).save(d/f't{t:07.2f}.jpg', quality=90)
        raise SystemExit
    total = int(round(TOTAL*FPS)); step = math.ceil(total/(args.workers*4))
    tmp = P/'output/p1-ltx-parts'; tmp.mkdir(exist_ok=True)
    jobs = [(a, min(a+step, total), tmp/f'part{a:05d}.mp4') for a in range(0, total, step)]
    with ProcessPoolExecutor(args.workers) as pool:
        for path in pool.map(render_part, jobs): print('rendered', path.name, flush=True)
    join([j[2] for j in jobs], [j[0] for j in jobs])
    print(f'wrote {OUT} ({TOTAL:.1f} s)')
