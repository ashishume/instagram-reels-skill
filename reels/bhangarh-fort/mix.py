"""Bhangarh: voice + horror effects. Every effect is tied to a script card (1-30), so both languages share the same cues.
Usage: E:/AI/maya2/venv/Scripts/python.exe mix.py [hi|en]   (needs numpy, scipy, av, soundfile)
Reads audio/<lang>/cards.json: voice file, start time of each card in that file, and extra silence to insert before a card.
Writes output/bhangarh-<lang>.wav/.mp3 (full mix), -voice.wav, -fx.wav, and audio/<lang>/timeline.json (card times in the mix).
Effects: Mixkit, by id, in audio/fx (see CREDITS)."""
import json, sys
from pathlib import Path
import av, numpy as np, soundfile as sf
from scipy import signal as sig
from scipy.ndimage import maximum_filter1d, uniform_filter1d
P = Path(__file__).resolve().parent; L = sys.argv[1] if len(sys.argv) > 1 else 'hi'; S = 48000
LEAD, TAIL = .35, 2.7
n = lambda t: int(round(t * S)); amp = lambda d: 10 ** (d / 20)
def load(p):
    r = av.AudioResampler(format='fltp', layout='stereo', rate=S); b = []
    for f in av.open(str(p)).decode(audio=0): b += [q.to_ndarray() for q in r.resample(f)]
    return np.concatenate(b + [q.to_ndarray() for q in r.resample(None)], 1).T.astype(float)
def filt(x, f, t): return sig.sosfilt(sig.butter(2, f, t, fs=S, output='sos'), x, axis=0)
def fade(x, a, b):
    x = x.copy(); ka, kb = min(n(a), len(x)), min(n(b), len(x))
    if ka: x[:ka] *= np.linspace(0, 1, ka)[:, None]
    if kb: x[-kb:] *= np.linspace(1, 0, kb)[:, None] ** 1.5
    return x
def verb(x, size, wet):
    t = np.arange(n(size)) / S; ir = np.random.default_rng(7).normal(size=(len(t), 2)) * np.exp(-5.5 * t / size)[:, None]
    ir = filt(ir, 4500, 'lowpass'); ir /= np.sqrt((ir ** 2).sum(0))
    w = np.stack([sig.fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1) * wet; w[:len(x)] += x * (1 - wet * .6); return w
def pitch(x, k): return np.stack([sig.resample_poly(x[:, c], int(100 / k), 100) for c in (0, 1)], 1)   # k<1: lower and slower
def loop(x, d):
    x = fade(x, .5, .5); out = np.zeros((n(d) + len(x), 2)); i = 0
    while i < n(d): out[i:i + len(x)] += x; i += len(x) - n(.5)
    return out[:n(d)]

# ---- voice: spread out where an effect needs room, then deepen and level it
C = json.load(open(P / f'audio/{L}/cards.json')); vo = load(P / f'audio/{L}' / C['voice']); st = C['starts']; gaps = {int(k): v for k, v in C['gaps'].items()}
cuts = sorted(gaps); parts, a, t, T0, end = [], 0., LEAD, {}, len(vo) / S
for c in range(1, 31):
    if c in gaps:
        b = st[c - 1] - .06; parts.append((t, vo[n(a):n(b)])); t += b - a + gaps[c]; a = b
    T0[c] = t + st[c - 1] - a
parts.append((t, vo[n(a):])); VEND = t + end - a; T = n(VEND + TAIL); v = np.zeros((T, 2))
for at, x in parts: x = fade(x, .008, .02); v[n(at):n(at) + len(x)] += x[:T - n(at)]
v = filt(v, 65, 'highpass'); v += filt(filt(v, 90, 'highpass'), 190, 'lowpass') * .45; v += filt(v, 2800, 'highpass') * .18   # weight + clarity
env = np.sqrt(uniform_filter1d((v ** 2).mean(1), n(.03)) + 1e-9); act = env > amp(-45); v *= amp(-19) / np.sqrt((v[act] ** 2).mean())
env = np.sqrt(uniform_filter1d((v ** 2).mean(1), n(.03)) + 1e-9); v *= np.minimum(1, (env / amp(-20)) ** -.4)[:, None]
v = verb(v, .7, .10)[:T]
json.dump({'duration': round(T / S, 2), 'cards': [[round(T0[c], 2), round(T0[c + 1] - .05 if c < 30 else VEND, 2)] for c in range(1, 31)]}, open(P / f'audio/{L}/timeline.json', 'w'), indent=1)

# ---- effects
fx, bed = np.zeros((T, 2)), np.zeros((T, 2)); F = {}
def g(i): return F.setdefault(i, load(P / f'audio/fx/{i}.mp3')).copy()
def put(x, t, db, pan=0., bus=None):
    """db = loudest 0.3 s of the effect, in dBFS"""
    bus = fx if bus is None else bus; pk = np.sqrt(uniform_filter1d((x ** 2).mean(1), min(n(.3), len(x))).max() + 1e-12)
    x = x * amp(db) / pk * np.array([np.sqrt((1 - pan)), np.sqrt((1 + pan))]); i = max(0, n(t)); x = x[:T - i]; bus[i:i + len(x)] += x
def seg(i, a, d, fa=.3, fb=.6): return fade(g(i)[n(a):n(a + d)], fa, fb)
def span(i, c0, c1, db, a=0, off0=0, off1=0, **k):
    d = T0[c1] + off1 - T0[c0] - off0; put(fade(loop(g(i)[n(a):], d), 1., 1.2), T0[c0] + off0, db, **k)
END = T / S
put(fade(loop(g(1162)[:n(38)], END), .3, 1.), 0, -31, bus=bed)                       # ruin wind, whole reel
put(fade(loop(filt(g(2749), 900, 'lowpass'), T0[8]), .2, 2), 0, -30, bus=bed)        # dread drone, now
put(fade(loop(filt(g(2749), 900, 'lowpass'), END - T0[12]), 3, .8), T0[12], -29, bus=bed)
# 1 the board
put(g(565), 0, -17); put(verb(g(1163), 1.5, .4), T0[2] + .9, -29, .5); put(verb(g(201), 2., .45), T0[4] - .85, -19, -.2)
# 2 the name: far voices of the dead
put(verb(filt(seg(469, 24, 8, 1.5, 2), 2200, 'lowpass'), 2.5, .6), T0[5], -29, -.4); put(g(559), T0[8] - .7, -21)
# 3 the living town, then the spell
span(368, 8, 12, -29, off0=-.3); span(353, 8, 12, -31, pan=.4)
span(494, 11, 15, -25); put(verb(pitch(g(302), .82), 1.6, .5), T0[12] + .6, -25, .5); put(verb(pitch(g(302), .75), 1.6, .5), T0[14] + .1, -24, -.5)
put(verb(fade(g(2240)[:n(1.1)], .1, .4), .6, .3), T0[15] - 1.0, -27, .3)
# 4 the bottle breaks, the rock wakes, rolls, and lands on him
glass = T0[17] - .85; put(verb(g(759), 1.2, .3), glass, -14, .2); put(g(565), glass + .02, -19)
crash = T0[19] - 1.45
rng = np.random.default_rng(3); d = crash - glass - .6; q = rng.normal(size=(n(d), 2)); w = np.linspace(0, 1, len(q))[:, None]
roll = filt(q, 110, 'lowpass') * 3 + filt(q, [150, 600], 'bandpass') * .5; roll *= w ** 2 * (.65 + .35 * np.sin(np.cumsum(2 * np.pi * (3 + 6 * w[:, 0]) / S)))[:, None]
put(fade(roll, .3, .03), glass + .6, -17); put(seg(403, 0, 7), crash - 4.5, -24, .3)
put(verb(g(2175), 1.8, .35), crash - .3, -14, .1); put(g(1703), crash, -10); put(g(2937)[n(.18):], crash + .05, -17)
put(verb(pitch(g(391), .92), 2.6, .45), crash + .15, -17, -.1)                       # his dying scream, echoing off the hills
# 5 the curse spreads, then the war
put(verb(pitch(g(302), .7), 2., .55), T0[19] + .8, -25, -.5); put(verb(pitch(g(1960)[:n(3)], .8), 2., .5), T0[20], -29, .4)
put(verb(g(351), 2.2, .35), T0[21] - 1.0, -15); put(verb(g(2201), 1.8, .4), T0[21] - .55, -19, .5)
span(376, 21, 23, -25, off1=.4); span(461, 21, 23, -29); put(verb(g(2785), 1.8, .3), T0[21] + .3, -24, -.4); put(g(2780), T0[22] - 1.2, -22)
for k, (i, dt, p) in enumerate([(2776, .2, .6), (2765, .8, -.6), (76, 1.3, .5), (2763, 1.9, .3), (2797, 2.5, -.4)]): put(verb(g(i), .8, .25), T0[21] + 1.2 + dt * .9, -24, p)
put(verb(g(2201), 2.4, .5), T0[23] - 1.0, -15, .1); put(verb(g(2175), 2., .4), T0[23] - .75, -20, -.6)
# 6 famine wails, roofs
put(verb(seg(469, 0, 9, 1, 2.5), 1.8, .4), T0[23], -25, .2); put(g(559), T0[26] + .7, -22)
put(verb(g(1703), 1., .2), T0[28] - .85, -15, -.3); put(seg(403, 1, 6), T0[28] - .8, -24, .3)
# 7 sunset: they never got out
put(verb(g(190), 1.4, .4), T0[28] + 1.4, -28, .4); span(494, 29, 30, -24, off1=3.3)
put(verb(seg(469, 14, 14, 3, 2), 2.6, .6), T0[29], -23, -.3); put(verb(pitch(g(302), .75), 2.2, .6), T0[30] + .2, -24, .5)
put(verb(g(349)[n(1.2):n(4.2)], 2.6, .7), VEND - .1, -19); put(verb(g(2175), 2.6, .6), VEND + .35, -20, -.4); put(verb(g(201), 1.4, .4), VEND + 1.35, -13); put(g(565), VEND + 1.37, -15)

# ---- duck effects under the voice, sum, master to -14 LUFS
e = np.sqrt(np.maximum(uniform_filter1d((v ** 2).mean(1), n(.05)), 0)); talk = uniform_filter1d((maximum_filter1d(e, n(.3)) > amp(-38)).astype(float), n(.18))
fx *= amp(-8 * talk)[:, None]; bed *= amp(-2 * talk)[:, None]; fx = fade(fx + bed, .02, .35)
def lufs(x):
    y = sig.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    y = sig.lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0); h = n(.1); p = np.add.reduceat((y ** 2).sum(1), np.arange(0, len(y) - h, h))[:-1]
    b = np.convolve(p, np.ones(4), 'valid') / (4 * h); f = lambda z: -.691 + 10 * np.log10(z + 1e-12); b = b[f(b) > -70]; return f(b[f(b) > f(b.mean()) - 10].mean())
def limit(x, c=amp(-1.6)):
    k = np.minimum(1, c / (maximum_filter1d(np.abs(x).max(1), n(.008)) + 1e-9)); return x * uniform_filter1d(k, n(.004))[:, None]
mix = v + fx; G = 1.
for _ in range(5): m = limit(mix * G); G *= amp(-14 - lufs(m))
m = limit(mix * G); O = P / 'output'; O.mkdir(exist_ok=True)
for nm, x in (('', m), ('-voice', np.clip(v * G, -1, 1)), ('-fx', np.clip(fx * G, -1, 1))): sf.write(O / f'bhangarh-{L}{nm}.wav', x, S, subtype='PCM_16')
c = av.open(str(O / f'bhangarh-{L}.mp3'), 'w'); s = c.add_stream('libmp3lame', rate=S); s.bit_rate = 256000; s.layout = 'stereo'
fr = av.AudioFrame.from_ndarray((m.T.astype(np.float32)).copy(order='C'), format='fltp', layout='stereo'); fr.rate = S; fifo = av.AudioFifo(); fifo.write(fr)
while (q := fifo.read(1152)) is not None: [c.mux(p) for p in s.encode(q)]
if (q := fifo.read(0, partial=True)) is not None: [c.mux(p) for p in s.encode(q)]
[c.mux(p) for p in s.encode(None)]; c.close()
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); tk = talk > .5
print(f'{T / S:.2f}s  {lufs(m):.1f} LUFS  peak {20 * np.log10(np.abs(m).max()):.1f} dB  voice over effects while talking {r(v[tk]) - r(fx[tk]):.1f} dB')
for c0 in range(1, 31):
    z = slice(n(T0[c0]), n(T0[c0 + 1] - .1) if c0 < 30 else n(VEND)); print(c0, f'{T0[c0]:.1f}s {r(v[z]) - r(fx[z]):.0f}dB', end=' | ')
