# Voice + subtle dry foley + very low room tone for "The Gold Printing File" (v2, Tablet Sketch Explainer).
# Foley (pencil sounds removed on request): soft desk clicks, a paper rustle, a soft coin pop, a low thump, a paper slide when the page moves.
# House rules: no music; no whoosh, chime, bell, ding, sparkle, plink or clink; no high-pitched hits; no drum rolls.
# Every effect is low-passed and sits well under the voice.
# Reads output/events.json (core/render/events.mjs) and audio/vo_final.wav; writes output/mix.wav (48 kHz stereo).
import json, os, wave
import numpy as np
from scipy.signal import lfilter, butter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
ev = json.load(open(os.path.join(HERE, 'output', 'events.json')))
DUR = float(ev['dur']); N = int(SR * DUR)
FX = np.zeros((N, 2)); rng = np.random.default_rng(7)
def lp(x, fc, o=2): b, a = butter(o, min(fc / (SR / 2), .99)); return lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def add(sig, t0, g, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[:N - i] * g; l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
    FX[i:i + len(sig), 0] += sig * l; FX[i:i + len(sig), 1] += sig * r
def click():   # soft, low desk click (no transient above ~3 kHz)
    n = int(.05 * SR); t = np.arange(n) / SR
    return lp(rng.standard_normal(n), 2200) * np.exp(-t * 140) * .8
def paper(d=.32):
    n = int(d * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 400, 3200) * np.sin(np.pi * t / d) ** 1.6 * (.6 + .4 * np.abs(np.sin(t * 60))) * .5
def pop():     # soft low pop for a coin landing on the desk (not a clink)
    n = int(.1 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(180 + 260 * np.exp(-t * 60)) / SR) * np.exp(-t * 40) * .7
def thump():   # one soft low thump, no boom tail
    n = int(.45 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * np.cumsum(48 + 60 * np.exp(-t * 20)) / SR) * np.exp(-t * 9)
    return np.tanh(s * 1.3 + lp(rng.standard_normal(n), 900) * np.exp(-t * 60) * .3)
def pencil(d=.45, lo=900, hi=3000, g=.35):   # graphite on paper: band noise with stroke-rate grain
    d = max(.1, min(d, 2.5)); n = int(d * SR); t = np.arange(n) / SR
    env = np.minimum(1, t / .03) * np.minimum(1, (d - t) / .05)
    return bp(rng.standard_normal(n), lo, hi) * (.45 + .55 * np.abs(np.sin(t * (30 + 12 * rng.random())))) * env * g
def letter(d):   # handwriting: short scratches per letter group
    d = max(.15, min(d, 2.0)); n = int(d * SR); t = np.arange(n) / SR
    gate = (np.sin(2 * np.pi * t * 7.5 + rng.random() * 6) > -.2).astype(float); gate = lp(gate, 40)
    return bp(rng.standard_normal(n), 1000, 3200) * gate * np.minimum(1, (d - t) / .05) * .3
def colour(d):   # broad, soft colouring scrub, back and forth
    d = max(.15, min(d, 1.2)); n = int(d * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 300, 2600) * (.35 + .65 * np.abs(np.sin(t * 2 * np.pi * 4.5))) * np.sin(np.pi * t / d) * .4
def slide():     # the page moving under two fingers: low, soft paper drag, no swoosh
    d = .5; n = int(d * SR); t = np.arange(n) / SR
    return lp(bp(rng.standard_normal(n), 200, 1400), 1200) * np.sin(np.pi * t / d) ** 2 * .35
for e in ev['ev']:
    t, ty, v, d = e['t'], e['type'], e.get('v', 1), e.get('d', .3)
    if ty in ('click', 'tick', 'step'): add(click(), t, (.3 if ty != 'step' else .22) * v)
    elif ty == 'paper': add(paper(), t, .45 * v, pan=rng.uniform(-.2, .2))
    elif ty == 'coin': add(pop(), t, .3 * v, pan=rng.uniform(-.3, .1))
    elif ty == 'thump': add(thump(), t, .55 * v)
#    elif ty == 'pencil': add(pencil(d), t, .5 * v, pan=.1)
#    elif ty == 'light': add(pencil(d, 1200, 3000, .2), t, .5 * v, pan=.1)
#    elif ty == 'letter': add(letter(d), t, .5 * v, pan=.05)
#    elif ty == 'color': add(colour(d), t, .45 * v, pan=-.05)
    elif ty == 'slide': add(slide(), t, .5 * v)
import soundfile as sf
vo, sr = sf.read(os.path.join(HERE, 'audio', 'vo_final.wav')); assert sr == SR
if vo.ndim > 1: vo = vo.mean(1)
b, a = butter(2, 80 / (SR / 2), 'high'); vo = lfilter(b, a, vo)
def compress(x, thr=.18, ratio=3., att=.004, rel=.08):
    ka = np.exp(-1 / (att * SR)); kr = np.exp(-1 / (rel * SR)); g = np.ones_like(x); lvl = 0.; ax = np.abs(x)
    for i in range(len(x)):
        c = ka if ax[i] > lvl else kr; lvl = c * lvl + (1 - c) * ax[i]
        if lvl > thr: g[i] = (thr + (lvl - thr) / ratio) / lvl
    return x * g
vo = compress(vo); V = np.zeros(N); V[:min(N, len(vo))] = vo[:N]
def rms(x): m = np.abs(x) > 1e-4; return np.sqrt(np.mean(x[m] ** 2)) if m.any() else 1e-9
# foley peaks kept ~14 dB under the voice's RMS
pk = np.abs(FX).max()
if pk > 0: FX *= (rms(V) * 10 ** (-4 / 20)) / pk
bed = lp(rng.standard_normal(N), 250) * rms(V) * 10 ** (-30 / 20) / .3
out = FX + (V + bed)[:, None]
out = np.tanh(out); out *= .89 / np.abs(out).max()
os.makedirs(os.path.join(HERE, 'output'), exist_ok=True)
with wave.open(os.path.join(HERE, 'output', 'mix.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('mix ok', DUR, 's')
