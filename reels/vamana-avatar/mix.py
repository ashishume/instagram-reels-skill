"""Voice plus dry foley, all effects synthesised here (no music, no whooshes, no bells). Cues follow the shots in shots.py.
Usage: E:/AI/maya2/venv/Scripts/python.exe mix.py -> output/mix.wav (48 kHz stereo, -14 LUFS)"""
import av, numpy as np, soundfile as sf
from scipy import signal as sig
from scipy.ndimage import maximum_filter1d, uniform_filter1d
import shots as sh
S = 48000; SH, CARDS, TOTAL = sh.timed(); T = int(TOTAL * S); rng = np.random.default_rng(5)
at = {s[0]: (s[1], s[2]) for s in SH}; n = lambda t: int(round(t * S)); amp = lambda d: 10 ** (d / 20)
def filt(x, f, t): return sig.sosfilt(sig.butter(2, f, t, fs=S, output='sos'), x)
def noise(d): return rng.normal(size=n(d))
def fade(x, a, b):
    x = x.copy(); x[:n(a)] *= np.linspace(0, 1, n(a)); x[len(x) - n(b):] *= np.linspace(1, 0, n(b)); return x
v = np.concatenate([r.to_ndarray().reshape(-1) for rs in [av.AudioResampler(format='flt', layout='mono', rate=S)] for f in av.open(str(sh.P / 'audio/aman_take1.mp3')).decode(audio=0) for r in rs.resample(f)]).astype(float)
vo = np.zeros(T); i = n(sh.LEAD); vo[i:i + len(v)] = v[:T - i]; vo = filt(vo, 70, 'highpass')
env = np.sqrt(uniform_filter1d(vo ** 2, n(.03)) + 1e-9); vo *= amp(-19) / np.sqrt((vo[env > amp(-45)] ** 2).mean())
env = np.sqrt(uniform_filter1d(vo ** 2, n(.03)) + 1e-9); vo *= np.minimum(1, (env / amp(-18)) ** -.35)
fx = np.zeros((T, 2))
def put(x, t, db, pan=0.):
    pk = np.sqrt(uniform_filter1d(x ** 2, min(n(.12), len(x))).max() + 1e-12); x = x * amp(db) / pk; i = max(0, n(t)); x = x[:T - i]
    fx[i:i + len(x)] += np.stack([x * np.sqrt(1 - pan), x * np.sqrt(1 + pan)], 1)
def thud(f=60, d=.5, grit=.25):
    t = np.arange(n(d)) / S; return np.sin(2 * np.pi * (f * t + f * .05 * (1 - np.exp(-t * 25)))) * np.exp(-t * 9 / d * .6) + grit * filt(noise(d), 700, 'lowpass') * np.exp(-t * 30)
def sand(): t = np.arange(n(.16)) / S; return filt(noise(.16), [500, 2600], 'bandpass') * np.sin(np.pi * t / .16) ** 2 + .5 * filt(noise(.16), 160, 'lowpass') * np.exp(-t * 40)
def pop(f=190): t = np.arange(n(.09)) / S; return np.sin(2 * np.pi * (f * t + 900 * t ** 2)) * np.exp(-t * 45)
def fire(d):
    x = filt(noise(d), 420, 'lowpass') * .35
    for _ in range(int(d * 11)): k = rng.integers(0, len(x) - 900); x[k:k + 800] += filt(noise(800 / S), 1400, 'highpass') * np.exp(-np.arange(800) / rng.uniform(40, 220)) * rng.uniform(.2, 1)
    return fade(x, .25, .3)
def river(d): x = noise(d); m = .7 + .3 * np.sin(2 * np.pi * .37 * np.arange(len(x)) / S); return fade(filt(x, [280, 1500], 'bandpass') * m, .3, .35)
def pour(d):
    x = filt(noise(d), [700, 3800], 'bandpass') * .35; t = np.arange(n(.05)) / S
    for _ in range(int(d * 34)): k = rng.integers(0, len(x) - len(t)); f = rng.uniform(420, 1300); x[k:k + len(t)] += np.sin(2 * np.pi * (f * t + 2600 * t ** 2)) * np.exp(-t * 80) * rng.uniform(.2, .8)
    return fade(x, .15, .3)
def rumble(d, up=True): x = filt(noise(d), 95, 'lowpass'); w = np.linspace(.15, 1, len(x)) if up else np.linspace(1, .1, len(x)); return fade(x * w, .2, .25)
def cloth(): t = np.linspace(0, 1, n(.35)); return filt(noise(.35), [900, 3000], 'bandpass') * np.sin(np.pi * t) ** 2
put(fade(filt(noise(TOTAL), 240, 'lowpass'), .2, .6), 0, -50)                                  # very low room tone
a, b = at['s01_ravana']
for k, t in enumerate(np.arange(a + .15, b - .1, .62)): put(thud(58, .4), t, -23, (-1) ** k * .15)      # heavy steps
a, b = at['s03_toe']; put(pop(150), a + .42, -17); put(thud(75, .35, .5), a + .43, -17); put(thud(48, .5), b - .55, -31, .4)
for nm in ('s05_yagya', 's06_arrives', 's07_three', 's08_laugh', 's09_reply', 's10_guru', 's11_warn'):
    a, b = at[nm]; put(fire(b - a + .25), a - .1, -33 if nm == 's05_yagya' else -37, -.35); put(river(b - a + .25), a - .1, -41, .3)
for t in np.arange(at['s06_arrives'][0] + .1, at['s06_arrives'][1] - .1, .4): put(sand(), t, -29)
a, b = at['s12_promise']; put(pour(b - a - .5), a + .35, -27); put(river(b - a), a, -42, .3)
a = at['s13_grow'][0]; b = at['s14_giant'][1]; put(rumble(b - a), a, -24); put(sand(), a + .3, -28, .3)
a, b = at['s15_earth']; put(thud(38, 1.4, .5), a + 1.04, -13); put(rumble(1.8, False), a + 1.1, -23)
a, b = at['s16_heaven']; put(thud(44, 1.1, .3), a + 1.45, -16); put(rumble(1.0, False), a + 1.5, -26)
a, b = at['s19_bow']; put(cloth(), a + .5, -33); put(thud(85, .25, .6), a + .15, -26)                    # crown set down
a, b = at['s20_crown']; put(river(b - a), a, -37)
a, b = at['s21_sutal']; put(pour(b - a), a, -36, .3); put(river(b - a), a, -39, -.3)
a, b = at['s22_reveal']; put(thud(82, .4, .5), CARDS[25][0] + .3, -20)                                   # mace meets stone
a, b = at['s24_feet']; put(cloth(), a + .3, -37)
e = np.sqrt(uniform_filter1d(vo ** 2, n(.05)) + 1e-12); talk = uniform_filter1d((maximum_filter1d(e, n(.3)) > amp(-38)).astype(float), n(.18)); fx *= amp(-4 * talk)[:, None]
mix = vo[:, None] + fx; k = n(.5); mix[-k:] *= np.linspace(1, 0, k)[:, None]
def lufs(x):
    y = sig.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0); y = sig.lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0)
    h = n(.1); p = np.add.reduceat((y ** 2).sum(1), np.arange(0, len(y) - h, h))[:-1]; b = np.convolve(p, np.ones(4), 'valid') / (4 * h); f = lambda z: -.691 + 10 * np.log10(z + 1e-12); b = b[f(b) > -70]; return f(b[f(b) > f(b.mean()) - 10].mean())
def limit(x, c=amp(-1.6)): k = np.minimum(1, c / (maximum_filter1d(np.abs(x).max(1), n(.008)) + 1e-9)); return x * uniform_filter1d(k, n(.004))[:, None]
G = 1.
for _ in range(6): m = limit(mix * G); G *= amp(-14 - lufs(m))
m = limit(mix * G); sf.write(sh.P / 'output/mix.wav', m, S, subtype='PCM_16'); print(f'{len(m)/S:.2f} s, {lufs(m):.1f} LUFS, peak {20*np.log10(abs(m).max()):.1f} dB')
