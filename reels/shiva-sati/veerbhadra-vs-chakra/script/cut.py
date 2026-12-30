"""Cut the fight: picture, shakes and fight sounds only (no voice, no music, no drums). cut.py [cuts.json]
CUTS: clip, first second used, seconds on screen, speed, [impacts in seconds from the start of the shot], loudness of the clip's own sound in dB."""
import json, math, sys, wave, av, numpy as np
from fractions import Fraction
from pathlib import Path
from PIL import Image, ImageFilter
H0 = Path(__file__).resolve().parent; P = H0.parent; REELS = P.parents[1]; sys.path.insert(0, str(REELS / 'pahadi-rider/pahadi-chai')); import soundkit as kit
E = json.loads((H0 / (sys.argv[1] if len(sys.argv) > 1 else 'cuts.json')).read_text(encoding='utf-8')); G = Path('E:/AI/ComfyUI/output/tandav'); W, H, FPS, S = 1080, 1920, 24, kit.S; n, amp = kit.n, kit.amp
def src(c): return G / (c if c.endswith('.mp4') else f'vc_{c}_00001_.mp4')
def frames(c):
    with av.open(str(src(c))) as f: return [x.to_ndarray(format='rgb24') for x in f.decode(video=0)]
def sound(c):
    r = av.AudioResampler('fltp', 'stereo', S)
    with av.open(str(src(c))) as f: return np.concatenate([q.to_ndarray() for x in f.decode(audio=0) for q in r.resample(x)], 1).T.astype(float)
def fade(x, a=.015, b=.12):
    x = x.copy(); a, b = min(n(a), len(x) // 2), min(n(b), len(x) // 2); x[:a] *= np.sin(np.linspace(0, np.pi / 2, a))[:, None]; x[len(x) - b:] *= np.cos(np.linspace(0, np.pi / 2, b))[:, None]; return x
def loud(x, db):                                       # its loudest 0.2 s sits at db
    from scipy.ndimage import uniform_filter1d
    return x * amp(db) / np.sqrt(uniform_filter1d((x ** 2).mean(1), min(n(.2), len(x))).max() + 1e-12)
def boom(d=1.6):                                       # the weight of a blast: a falling sub tone and a burst of low air
    t = np.arange(n(d)) / S; f = 34 + 62 * np.exp(-t * 9); x = np.sin(2 * np.pi * np.cumsum(f) / S) * np.exp(-t * 3.2); r = np.random.default_rng(4).normal(size=(len(t), 2)); r = kit.filt(r, 260, 'lowpass') * np.exp(-t * 5)[:, None]
    return x[:, None] * .8 + r / abs(r).max() * .7
lib = json.loads((REELS.parent / 'skills/trend-reel/sounds.json').read_text(encoding='utf-8'))
def real(name): f = REELS / lib[name]['path']; kit.FX = f.parent; return kit.load(f.stem)
def pitch(x, r): k = int(len(x) / r); i = np.arange(k) * r; return np.stack([np.interp(i, np.arange(len(x)), x[:, j]) for j in (0, 1)], 1)
def tone(x):                                           # the clips rumble: less mud, more of what a phone speaker can play
    low = kit.filt(x, 130, 'lowpass', 1); mid = kit.filt(x, [220, 1100], 'bandpass', 1); high = kit.filt(x, 1100, 'highpass', 1); return x - .72 * low + 1.1 * mid + 3.2 * high
def clang(seed=1, d=1.5, f0=310):                      # trident on chakra: a real iron gate, hit hard, with the ring of a big plate
    r = np.random.default_rng(seed); g = real('gate-slam'); a = int(np.argmax(abs(g).max(1) > abs(g).max() * .3)); g = pitch(kit.filt(g[max(0, a - 200):], 250, 'highpass'), 1.35); m = n(d); t = np.arange(m) / S; o = np.zeros((m, 2)); g = g[:m]; o[:len(g)] += g / abs(g).max()
    for k, w in zip((1, 1.47, 2.09, 2.56, 3.39, 4.08, 5.21, 6.63, 8.2, 10.7), (.5, .5, .6, .4, .45, .3, .3, .22, .16, .1)):
        f = f0 * k * (1 + r.normal(0, .012))
        for c in (0, 1): o[:, c] += w * .5 * np.sin(2 * np.pi * f * (1 + .0012 * c) * t + r.uniform(0, 6)) * np.exp(-t * (2.2 + k * .75))
    z = kit.filt(r.normal(size=(m, 2)), 2400, 'highpass') * np.exp(-t * 26)[:, None]; return kit.air(np.tanh((o + z / abs(z).max() * .8) * 1.5), .22, 1.8)
T = sum(c['for'] for c in E['cuts']); N = n(T); total = np.zeros((N, 2))
def put(x, at): i = n(at); x = x[-i:] if i < 0 else x; i = max(0, i); x = x[:max(0, N - i)]; total[i:i + len(x)] += x
t0 = 0; starts = []
for c in E['cuts']:
    starts.append(t0); v = c.get('speed', 1); a = c.get('sound_from', c['from']); d = c['for'] + c.get('tail', .25); full = sound(c.get('sound', c['clip'])); x = full[n(a):n(a + d * v)]
    if v != 1: x = pitch(x, v)
    if 'deep' in c:                                    # a roar, lowered to the size of a giant, in two layers
        x = x * c.get('dry', .25); x = np.pad(x, ((0, max(0, n(d) - len(x))), (0, 0)))[:n(d)]
        for r, g in ((c['deep'], 1.), (c['deep'] * .74, .8)): y = pitch(full[n(a):n(a + d * r)], r); y = np.tanh(y / abs(y).max() * 1.8); x[:len(y)] += y[:n(d)] * g
    put(loud(fade(tone(x), .015, c.get('tail', .25)), c.get('db', -14)), t0)
    for h in c.get('hits', []): put(loud(fade(boom(), .002, .3), c.get('boom', -12)), t0 + h)
    for k, h in enumerate(c.get('clangs', [])): put(loud(fade(clang(len(starts) * 7 + k, f0=c.get('ring', 310) * (1 + .13 * k)), .001, .3), c.get('clang', -11)), t0 + h)
    t0 += c['for']
for q in E.get('sounds', []):
    x = real(q['sound']) if q['sound'] in lib else tone(sound(q['sound']))
    x = x[n(q.get('from', 0)):][:n(q.get('for', 99))]; put(loud(fade(x, q.get('in', .02), q.get('out', .4)), q['db']), q['at'])
for a, b, db in E.get('dips', []): i, j = n(a), n(b); k = np.minimum(1, np.minimum(np.arange(j - i), np.arange(j - i)[::-1]) / n(.05)); total[i:j] *= amp(db * k)[:, None]     # a breath of near silence before a blast
total = kit.filt(total, 28, 'highpass'); k = n(E.get('end_fade', 1.)); total[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None]; g = 1.
for _ in range(6): g *= amp(-13 - kit.lufs(kit.limit(total * g)))
pcm = (np.clip(kit.limit(total * g), -1, 1) * 32767).astype('<i2'); O = P / 'output'; O.mkdir(exist_ok=True); out = O / 'veerbhadra-vs-chakra.mp4'
with wave.open(str(O / 'mix.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(S); w.writeframes(pcm.tobytes())
bank = {}
with av.open(str(out), 'w', options={'movflags': '+faststart'}) as o:
    v = o.add_stream('libx264', rate=FPS, options={'crf': '17', 'preset': 'medium'}); v.width, v.height, v.pix_fmt, v.time_base = W, H, 'yuv420p', Fraction(1, FPS); au = o.add_stream('aac', rate=S); au.bit_rate = 256000; au.layout = 'stereo'; prev = -1
    for i in range(round(T * FPS)):
        t = i / FPS; j = max(k for k, s in enumerate(starts) if t >= s - 1e-6); c = E['cuts'][j]; u = t - starts[j]
        if c['clip'] not in bank: bank = {c['clip']: frames(c['clip'])}
        F = bank[c['clip']]; im = Image.fromarray(F[min(len(F) - 1, round((c['from'] + u * c.get('speed', 1)) * FPS))]); h = min(im.height, im.width * 16 / 9); w = h * 9 / 16; z = c.get('zoom', [1, 1]); z = z[0] + (z[1] - z[0]) * u / c['for']; cx, cy = c.get('at', [.5, .5]); x0 = (im.width - w) / 2 + (w - w / z) * cx; y0 = (im.height - h) / 2 + (h - h / z) * cy; w, h = w / z, h / z
        for a in c.get('hits', []):
            if 0 <= (d := u - a) < .55: k = math.exp(-d * 7); q = 1 + .07 * k; x0 += (w - w / q) / 2 + w * .02 * k * math.sin(d * 78); y0 += (h - h / q) / 2 + h * .015 * k * math.cos(d * 64); w, h = w / q, h / q
        x0, y0 = min(max(0, x0), im.width - w), min(max(0, y0), im.height - h); im = im.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + w, y0 + h)).filter(ImageFilter.UnsharpMask(1.6, 45, 2))
        if (b := T - t) < E.get('black', 0): im = Image.blend(Image.new('RGB', (W, H)), im, max(0, b / E['black']))
        f = av.VideoFrame.from_image(im); f.pts = i; [o.mux(p) for p in v.encode(f)]
    [o.mux(p) for p in v.encode()]
    for i in range(0, len(pcm), 1024): f = av.AudioFrame.from_ndarray(pcm[i:i + 1024].reshape(1, -1).copy(), format='s16', layout='stereo'); f.sample_rate = S; f.pts = i; f.time_base = Fraction(1, S); [o.mux(p) for p in au.encode(f)]
    [o.mux(p) for p in au.encode(None)]
print(f'{out.name}: {T:.2f} s, {out.stat().st_size / 1e6:.1f} MB, {kit.lufs(kit.limit(total * g)):.1f} LUFS; cuts at', [round(s, 2) for s in starts])
