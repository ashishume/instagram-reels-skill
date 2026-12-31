"""Natural sound tools shared by the Pahadi Rider reels (pahadi-chai/mix.py, do-cup-chai/sound.py): real recordings in, finished film out.
The recordings are in audio/fx next to this file (see CREDITS)."""
import wave
from fractions import Fraction
from pathlib import Path
import av, numpy as np
from scipy import signal as sig
from scipy.ndimage import maximum_filter1d, uniform_filter1d
FX = Path(__file__).resolve().parent / 'audio/fx'; S = 48000
n = lambda t: int(round(t * S)); amp = lambda d: 10 ** (np.asarray(d) / 20)


def load(i):
    r = av.AudioResampler(format='fltp', layout='stereo', rate=S); b = []
    with av.open(str(FX / f'{i}.mp3')) as c:
        for f in c.decode(audio=0): b += [q.to_ndarray() for q in r.resample(f)]
    return np.concatenate(b, 1).T.astype(float)
def filt(x, f, kind, order=2): return sig.sosfiltfilt(sig.butter(order, f, kind, fs=S, output='sos'), x, axis=0)
def curve(length, *pts):               # volume in dB over film time, drawn through (seconds, dB) points
    ts, db = zip(*pts); return amp(np.interp(np.arange(length) / S, ts, db))[:, None]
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


def engine(T, off):
    """The motorcycle: one unbroken take (cruise, slow down, idle), ending when the engine is switched off at `off` seconds. Played 20% slower for an old, low engine."""
    raw = load(2725); low = np.stack([sig.resample_poly(raw[:, c], 5, 4) for c in (0, 1)], 1)
    end = 14.55 * 1.25; bike = np.zeros((T, 2)); m = low[n(end - off):n(end)]; bike[:len(m)] = m
    rms = np.sqrt(uniform_filter1d((bike ** 2).mean(1), n(.4)) + 1e-9); bike *= np.minimum((amp(-20) / rms) ** .55, amp(9))[:, None]   # bring the idle up towards the cruise
    return filt(filt(bike, 45, 'highpass'), 4200, 'lowpass', 1)
def breeze(T):                         # soft wind through trees
    b = load(2427)[n(3.5):n(12)]; b = b / np.sqrt(uniform_filter1d((b ** 2).mean(1), n(1.5)) + 1e-9)[:, None]
    return level(filt(filt(loop(b, T), 110, 'highpass'), 6500, 'lowpass', 1), -31)
def forest(T, start=20): return level(filt(load(1234), 900, 'highpass')[n(start):n(start) + T], -33)
def songbirds(T, *calls):              # nearer birds: (film time, start in the recording, seconds, dB, left 0 - right 1)
    song = filt(load(17), 1200, 'highpass'); near = np.zeros((T, 2))
    for at, a, d, db, pan in calls:
        x = level(song[n(a):n(a + d)], db).mean(1)[:, None] * np.array([[1 - pan, pan]]) * 1.4; k = n(.15); x[:k] *= np.linspace(0, 1, k)[:, None]; x[-k:] *= np.linspace(1, 0, k)[:, None]
        e = min(len(x), T - n(at)); near[n(at):n(at) + e] += x[:e]
    return air(near, .45)


def lufs(x):
    y = sig.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    y = sig.lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0); h = n(.1); p = np.add.reduceat((y ** 2).sum(1), np.arange(0, len(y) - h, h))[:-1]
    q = np.convolve(p, np.ones(4), 'valid') / (4 * h); f = lambda z: -.691 + 10 * np.log10(z + 1e-12); q = q[f(q) > -70]; return f(q[f(q) > f(q.mean()) - 10].mean())
def limit(x, c=amp(-1.6)):
    k = np.minimum(1, c / (maximum_filter1d(np.abs(x).max(1), n(.008)) + 1e-9)); return x * uniform_filter1d(k, n(.004))[:, None]


def finish(layers, clips, cut, out, name, save=None):
    """Add the layers up at -16 LUFS (gentle, not pushed), print the levels and put the sound under out/name-silent.mp4 (or name-draft.mp4). `save`: another name for the result."""
    mix = sum(layers.values()); k = n(.9); mix[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None]; G = 1.
    for _ in range(5): G *= amp(-16 - lufs(limit(mix * G)))
    m = limit(mix * G); pcm = (np.clip(m, -1, 1) * 32767).astype('<i2')
    with wave.open(str(out / f'{save or name}.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(S); w.writeframes(pcm.tobytes())
    db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    print(f'{cut[-1]:.2f} s  {lufs(m):.1f} LUFS  peak {20 * np.log10(np.abs(m).max()):.1f} dB')
    for nm, a, z in zip(clips, cut, cut[1:]): print(f'  {nm:9s} {a:5.2f}-{z:5.2f}', *(f' {l} {db(x[n(a):n(z)] * G):5.0f}' for l, x in layers.items()))
    silent = next((f for k in ('silent', 'draft') if (f := out / f'{name}-{k}.mp4').exists()), None); name = save or name
    if not silent: return
    with av.open(str(silent)) as src, av.open(str(out / f'{name}.mp4'), 'w', options={'movflags': '+faststart'}) as o:
        v = src.streams.video[0]; vo = o.add_stream_from_template(v); ao = o.add_stream('aac', rate=S); ao.bit_rate = 256000; ao.layout = 'stereo'
        for pk in src.demux(v):
            if pk.dts is not None: pk.stream = vo; o.mux(pk)
        for i in range(0, len(pcm), 1024):
            f = av.AudioFrame.from_ndarray(pcm[i:i + 1024].reshape(1, -1).copy(), format='s16', layout='stereo'); f.sample_rate = S; f.pts = i; f.time_base = Fraction(1, S)
            for pk in ao.encode(f): o.mux(pk)
        for pk in ao.encode(None): o.mux(pk)
    print(out / f'{name}.mp4')
