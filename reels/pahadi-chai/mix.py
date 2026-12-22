"""Pahadi Chai: the natural sound bed. Real recordings only: one motorcycle, a breeze and mountain birds. No music, no voice.
Usage: E:/AI/ComfyUI/venv/Scripts/python.exe mix.py     (needs numpy, scipy, av)
Reads output/pahadi-chai-silent.mp4 (from gen_ltx.py) and audio/fx (see CREDITS); writes output/pahadi-chai.wav and output/pahadi-chai.mp4.
The cut times come from CLIPS in gen_ltx.py, so the engine follows the edit."""
import wave
from fractions import Fraction
from pathlib import Path
import av, numpy as np
from scipy import signal as sig
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from gen_ltx import CLIPS, FPS
P = Path(__file__).resolve().parent; S = 48000
n = lambda t: int(round(t * S)); amp = lambda d: 10 ** (np.asarray(d) / 20)

cut, t = [0.], 0.                      # start of each shot, then the end of the film
for _, _, _, (a, b), fade_out, _ in CLIPS.values(): t += (b - a - fade_out) / FPS; cut.append(t)
RIDE, BACK, PARK, SIP, SMILE, VIEW, END = cut; T = n(END)


def load(i):
    r = av.AudioResampler(format='fltp', layout='stereo', rate=S); b = []
    with av.open(str(P / f'audio/fx/{i}.mp3')) as c:
        for f in c.decode(audio=0): b += [q.to_ndarray() for q in r.resample(f)]
    return np.concatenate(b, 1).T.astype(float)
def filt(x, f, kind, order=2): return sig.sosfiltfilt(sig.butter(order, f, kind, fs=S, output='sos'), x, axis=0)
def curve(*pts):                       # volume in dB over film time, drawn through (seconds, dB) points
    ts, db = zip(*pts); return amp(np.interp(np.arange(T) / S, ts, db))[:, None]
def level(x, db): return x * amp(db) / np.sqrt((x ** 2).mean())
def loop(x, length, over=2.):          # equal-power joins, so the repeat is not heard
    k = n(over); ramp = np.sin(np.linspace(0, np.pi / 2, k))[:, None]; x = x.copy(); x[:k] *= ramp; x[-k:] *= ramp[::-1]
    out = np.zeros((length + len(x), 2)); i = 0
    while i < length: out[i:i + len(x)] += x; i += len(x) - k
    return out[k:length + k] if len(out) >= length + k else out[:length]
def air(x, wet=.25, size=1.6):         # open-valley distance: a soft, dark tail
    k = np.arange(n(size)) / S; ir = np.random.default_rng(3).normal(size=(len(k), 2)) * np.exp(-6 * k / size)[:, None]
    ir = filt(ir, 3500, 'lowpass'); ir /= np.sqrt((ir ** 2).sum(0))
    return x * (1 - wet) + np.stack([sig.fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1) * wet


# ---- the motorcycle: one unbroken take (cruise, slow down, idle), ending as he parks. Played 20% slower for an old, low engine.
OFF = SIP - .55                        # the engine is switched off here
raw = load(2725); low = np.stack([sig.resample_poly(raw[:, c], 5, 4) for c in (0, 1)], 1)
SRC_END = 14.55 * 1.25; bike = np.zeros((T, 2)); m = low[n(SRC_END - OFF):n(SRC_END)]; bike[:len(m)] = m
rms = np.sqrt(uniform_filter1d((bike ** 2).mean(1), n(.4)) + 1e-9); bike *= np.minimum((amp(-20) / rms) ** .55, amp(9))[:, None]   # bring the idle up towards the cruise
bike = filt(filt(bike, 45, 'highpass'), 4200, 'lowpass', 1)
bike *= curve((0, -14), (.5, -4), (BACK - .05, -3), (BACK + .1, -5), (PARK - .1, -5), (PARK + .1, -3), (OFF - .35, -4), (OFF - .02, -30), (OFF, -90), (END, -90))
bike = air(bike, .10, .9)

# ---- the breeze: fuller while he rides, soft and steady once he sits
b = load(2427)[n(3.5):n(12)]; b = b / np.sqrt(uniform_filter1d((b ** 2).mean(1), n(1.5)) + 1e-9)[:, None]
wind = level(filt(filt(loop(b, T), 110, 'highpass'), 6500, 'lowpass', 1), -31)
wind *= curve((0, 1), (PARK, 0), (SIP, -3), (SMILE, -4), (VIEW, -2), (VIEW + 1.6, 1), (END, 0))

# ---- birds: a real hill forest all through, and a few nearer songbirds after the engine stops
forest = filt(load(1234), 900, 'highpass')
wood = level(forest[n(20):n(20) + T], -33) * curve((0, -7), (PARK, -5), (OFF, -3), (SIP + .8, -2), (SMILE, 0), (SMILE + .8, 3), (END, 3))
song = filt(load(17), 1200, 'highpass'); near = np.zeros((T, 2))
for at, a, d, db, pan in ((SIP + .35, .0, 2.1, -29, .35), (SMILE + .9, 2.4, 1.6, -31, .7), (VIEW + 1.3, 5.0, 2.6, -28, .25)):
    x = level(song[n(a):n(a + d)], db).mean(1)[:, None] * np.array([[1 - pan, pan]]) * 1.4; k = n(.15); x[:k] *= np.linspace(0, 1, k)[:, None]; x[-k:] *= np.linspace(1, 0, k)[:, None]
    e = min(len(x), T - n(at)); near[n(at):n(at) + e] += x[:e]
near = air(near, .45)


def lufs(x):
    y = sig.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    y = sig.lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0); h = n(.1); p = np.add.reduceat((y ** 2).sum(1), np.arange(0, len(y) - h, h))[:-1]
    q = np.convolve(p, np.ones(4), 'valid') / (4 * h); f = lambda z: -.691 + 10 * np.log10(z + 1e-12); q = q[f(q) > -70]; return f(q[f(q) > f(q.mean()) - 10].mean())
def limit(x, c=amp(-1.6)):
    k = np.minimum(1, c / (maximum_filter1d(np.abs(x).max(1), n(.008)) + 1e-9)); return x * uniform_filter1d(k, n(.004))[:, None]


if __name__ == '__main__':
    mix = bike + wind + wood + near; k = n(.9); mix[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None]; G = 1.
    for _ in range(5): G *= amp(-16 - lufs(limit(mix * G)))      # -16 LUFS: gentle, not pushed
    m = limit(mix * G); O = P / 'output'; pcm = (np.clip(m, -1, 1) * 32767).astype('<i2')
    with wave.open(str(O / 'pahadi-chai.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(S); w.writeframes(pcm.tobytes())
    db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    print(f'{END:.2f} s  {lufs(m):.1f} LUFS  peak {20 * np.log10(np.abs(m).max()):.1f} dB')
    for nm, a, z in zip(CLIPS, cut, cut[1:]): print(f'  {nm:9s} {a:5.2f}-{z:5.2f}  bike {db(bike[n(a):n(z)] * G):5.0f}  wind {db(wind[n(a):n(z)] * G):5.0f}  forest {db(wood[n(a):n(z)] * G):5.0f}  songbirds {db(near[n(a):n(z)] * G):5.0f}')
    silent = O / 'pahadi-chai-silent.mp4'
    if silent.exists():
        with av.open(str(silent)) as src, av.open(str(O / 'pahadi-chai.mp4'), 'w', options={'movflags': '+faststart'}) as out:
            v = src.streams.video[0]; vo = out.add_stream_from_template(v); ao = out.add_stream('aac', rate=S); ao.bit_rate = 256000; ao.layout = 'stereo'
            for pk in src.demux(v):
                if pk.dts is not None: pk.stream = vo; out.mux(pk)
            for i in range(0, len(pcm), 1024):
                f = av.AudioFrame.from_ndarray(pcm[i:i + 1024].reshape(1, -1).copy(), format='s16', layout='stereo'); f.sample_rate = S; f.pts = i; f.time_base = Fraction(1, S)
                for pk in ao.encode(f): out.mux(pk)
            for pk in ao.encode(None): out.mux(pk)
        print(O / 'pahadi-chai.mp4')
