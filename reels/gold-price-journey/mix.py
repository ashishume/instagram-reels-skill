# Voice + dry foley + very low room tone for "The Gold Price Journey" (Isometric Infographic).
# House rules: no music; no whoosh, chime, bell, ding, sparkle, plink or clink; every effect is low and dry.
# Foley: chalk scratch on the rate board, soft low pops for labels, paper thumps for landings, a dry duty stamp,
# paper flaps for rate sheets, an adding-machine ratchet for the tape, dull taps for rupee coins, a far low rumble
# under the storm cloud, soft rolls for the mine cart and the truck.
# Reads output/events.json (core/render/events.mjs) and audio/take1.mp3 (the user's VO, unchanged, delayed 0.5 s).
import json, os, subprocess, wave
import numpy as np
from scipy.signal import lfilter, butter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; LEAD = 0.5
ev = json.load(open(os.path.join(HERE, 'output', 'events.json')))
DUR = float(ev['dur']); N = int(SR * DUR)
FX = np.zeros((N, 2)); rng = np.random.default_rng(11)
def lp(x, fc, o=2): b, a = butter(o, min(fc / (SR / 2), .99)); return lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def add(sig, t0, g, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[:N - i] * g; l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
    FX[i:i + len(sig), 0] += sig * l; FX[i:i + len(sig), 1] += sig * r
def pop():      # soft low pop: a station lights
    n = int(.09 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(150 + 220 * np.exp(-t * 60)) / SR) * np.exp(-t * 45) * .7
def thump():    # paper thump: a capsule lands, a transfer is drawn
    n = int(.4 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * np.cumsum(52 + 55 * np.exp(-t * 22)) / SR) * np.exp(-t * 10)
    return np.tanh(s * 1.3 + lp(rng.standard_normal(n), 800) * np.exp(-t * 50) * .35)
def stamp():    # dry rubber stamp on paper
    n = int(.16 * SR); t = np.arange(n) / SR
    return np.tanh(lp(rng.standard_normal(n), 1200) * np.exp(-t * 55) * 1.4 + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 35) * .8) * .8
def paper(d=.28):   # a paper standee flips up
    n = int(d * SR); t = np.arange(n) / SR
    return lp(bp(rng.standard_normal(n), 300, 2600), 2200) * np.sin(np.pi * t / d) ** 1.5 * (.6 + .4 * np.abs(np.sin(t * 45))) * .55
def tick():     # a bullet springs in: tiny low click
    n = int(.04 * SR); t = np.arange(n) / SR
    return lp(rng.standard_normal(n), 1800) * np.exp(-t * 160) * .6
def crunch():   # the old car pressed into a block: low, dry, short
    n = int(.6 * SR); t = np.arange(n) / SR
    grit = lp(rng.standard_normal(n), 1500) * (np.abs(np.sin(t * 70)) > .55) * np.exp(-t * 6)
    return np.tanh(grit * .9 + np.sin(2 * np.pi * np.cumsum(70 - 25 * t) / SR) * np.exp(-t * 7) * .8) * .7
def roll(d):    # a small car rolling over paper: soft brown noise with a slow tyre rhythm, faded at both ends
    n = int(d * SR); t = np.arange(n) / SR
    x = lp(np.cumsum(rng.standard_normal(n)) * .02, 420); x -= lp(x, 30)
    env = np.minimum(1, t / .6) * np.minimum(1, (d - t) / .8) * (.75 + .25 * np.sin(2 * np.pi * 2.3 * t))
    return x / (np.abs(x).max() + 1e-9) * env * .5
def chalk():    # one chalk stroke: short scratchy band noise
    d = rng.uniform(.08, .16); n = int(d * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 1400, 4200) * np.sin(np.pi * t / d) * (.5 + .5 * (np.abs(np.sin(t * 160)) > .3)) * .45
def rub(d):     # duster wiping the board: soft breathy noise
    n = int(d * SR); t = np.arange(n) / SR
    return lp(bp(rng.standard_normal(n), 200, 1800), 1500) * np.sin(np.pi * t / d) * (.7 + .3 * np.sin(2 * np.pi * 6 * t)) * .4
def click():    # a dry key / paddle click, low
    n = int(.05 * SR); t = np.arange(n) / SR
    return (lp(rng.standard_normal(n), 2400) * np.exp(-t * 120) + np.sin(2 * np.pi * 320 * t) * np.exp(-t * 90) * .5) * .6
def print_(d):  # adding machine: a few low ratchet ticks
    out = np.zeros(int(d * SR))
    for k in range(int(d / .055)):
        s = tick(); i = int(k * .055 * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out * .9
def plop():     # a coin set down on a stack: dull, low, no ring
    n = int(.08 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(210 + 120 * np.exp(-t * 80)) / SR) * np.exp(-t * 70) * .6 + lp(rng.standard_normal(n), 900) * np.exp(-t * 120) * .3
def rumble(d):  # far, soft low rumble under the storm cloud
    n = int(d * SR); t = np.arange(n) / SR
    x = lp(rng.standard_normal(n), 90, 3); x /= np.abs(x).max() + 1e-9
    return x * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .8) * .8
for e in ev['ev']:
    t, ty, v = e['t'], e['type'], e.get('v', 1)
    if ty == 'pop': add(pop(), t, .32 * v, pan=rng.uniform(-.2, .2))
    elif ty == 'thump': add(thump(), t, .5 * v)
    elif ty == 'stamp': add(stamp(), t, .42 * v)
    elif ty == 'paper': add(paper(), t, .4 * v, pan=-.15)
    elif ty == 'card': add(paper(.22), t, .22 * v)
    elif ty == 'tick': add(tick(), t, .25 * v)
    elif ty == 'crunch': add(crunch(), t, .45 * v)
    elif ty == 'roll': add(roll(e['d']), t, .2 * v)
    elif ty == 'chalk': add(chalk(), t, .3 * v, pan=.1)
    elif ty == 'rub': add(rub(e['d']), t, .3 * v, pan=.1)
    elif ty == 'click': add(click(), t, .22 * v)
    elif ty == 'print': add(print_(e['d']), t, .3 * v)
    elif ty == 'plop': add(plop(), t, .25 * v, pan=.2)
    elif ty == 'rumble': add(rumble(e['d']), t, .35 * v)
    else: raise SystemExit('unknown sound event: ' + ty)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, 'audio', 'take1.mp3'), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).astype(np.float64)
b, a = butter(2, 80 / (SR / 2), 'high'); vo = lfilter(b, a, vo)
def compress(x, thr=.18, ratio=3., att=.004, rel=.08):   # envelope follower, vectorised in blocks
    env = np.abs(x); out = np.empty_like(x); lvl = 0.; ka = np.exp(-1 / (att * SR)); kr = np.exp(-1 / (rel * SR))
    for i in range(len(x)):
        c = ka if env[i] > lvl else kr; lvl = c * lvl + (1 - c) * env[i]; out[i] = lvl
    g = np.where(out > thr, (thr + (out - thr) / ratio) / np.maximum(out, 1e-9), 1.)
    return x * g
vo = compress(vo)
V = np.zeros(N); i0 = int(LEAD * SR); m = min(N - i0, len(vo)); V[i0:i0 + m] = vo[:m]
def rms(x): k = np.abs(x) > 1e-4; return np.sqrt(np.mean(x[k] ** 2)) if k.any() else 1e-9
pk = np.abs(FX).max()
if pk > 0: FX *= (rms(V) * 10 ** (-5 / 20)) / pk        # foley peaks well under the voice
bed = lp(rng.standard_normal(N), 250) * rms(V) * 10 ** (-32 / 20) / .3
out = FX + (V + bed)[:, None]
out = np.tanh(out); out *= .89 / np.abs(out).max()
with wave.open(os.path.join(HERE, 'output', 'mix.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('mix ok', DUR, 's')
