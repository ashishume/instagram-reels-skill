"""Voice plus quiet foley: high wind over the sky scenes, sea wash at the surface, underwater hush, two low boar roars,
splashes, low mace thumps and the slap, followed by a held silence. No music, no whooshes, no chimes or bells.
Run with the Lemo-Opuscar venv. Writes output/mix.wav."""
import subprocess, pathlib, numpy as np
from scipy import signal
from scipy.io import wavfile

P = pathlib.Path(__file__).resolve().parent
SR, DUR = 48000, 165.6
n = int(DUR * SR)
t = np.arange(n) / SR
vo = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(P / 'audio/vo_final.wav'), '-ar', str(SR),
                                            '-ac', '1', '-f', 'f32le', '-']), dtype='<f4')
y = np.zeros(n)
y[:min(len(vo), n)] += vo[:n]
rng = np.random.default_rng(7)


def band(lo, hi, m=n):
    a = signal.sosfilt(signal.butter(3, [lo, hi], btype='bandpass', fs=SR, output='sos'), rng.normal(size=m))
    return a / a.std()


def env(spans, ramp=1.0):
    e = np.zeros(n)
    for a, b, lvl in spans:
        e = np.maximum(e, lvl * np.clip((t - a) / ramp, 0, 1) * np.clip((b - t) / ramp, 0, 1))
    return e


def place(sig, at, gain):
    i = int(at * SR)
    j = min(n, i + len(sig))
    y[i:j] += gain * sig[:j - i]


def roar(d):
    m = int(d * SR)
    tt = np.arange(m) / SR
    f = 62 + 10 * np.sin(2 * np.pi * 5.5 * tt) + 14 * np.sin(np.pi * tt / d)
    saw = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR)
    s = signal.sosfilt(signal.butter(4, 420, fs=SR, output='sos'), saw + .6 * band(60, 500, m))
    e = np.clip(tt / .12, 0, 1) * np.clip((d - tt) / .35, 0, 1)
    return s / np.abs(s).max() * e


def thump(f0=70, d=.5):
    m = int(d * SR)
    tt = np.arange(m) / SR
    s = np.sin(2 * np.pi * f0 * tt * (1 - .3 * tt)) * np.exp(-tt * 9)
    s += .5 * signal.sosfilt(signal.butter(2, 900, fs=SR, output='sos'), rng.normal(size=m)) * np.exp(-tt * 40)
    return s / np.abs(s).max()


def splash(d=1.3):
    m = int(d * SR)
    tt = np.arange(m) / SR
    s = band(250, 2600, m) * np.exp(-tt * 3.2) * np.clip(tt / .03, 0, 1)
    return s / np.abs(s).max()


wind = band(150, 900) * (.7 + .3 * np.sin(.8 * t) * np.sin(.33 * t))
sea = band(90, 1500) * (.45 + .55 * (.5 + .5 * np.sin(2 * np.pi * t / 6.2)) ** 2)
under = band(60, 380) * (.7 + .3 * np.sin(.4 * t))
room = band(200, 3000)
hush = np.clip(np.abs(t - 145.6) / .9, 0, 1) ** 2 * (t > 144.8) + (t <= 144.8)  # silence after the slap
y += wind * env([(0, 56, .008)]) * hush
y += sea * env([(0, 56, .006), (108.9, 165.6, .012)]) * hush
y += under * env([(56, 109.2, .045)], 1.5)
y += room * env([(60.8, 89.3, .002)])
for at, d, g in [(11.85, .8, .10), (42.85, 1.0, .12)]:
    place(roar(d), at, g)
for at, g in [(45.25, .05), (109.35, .06), (113.6, .035), (128.7, .04)]:
    place(splash(), at, g)
for at in [121.22, 123.72, 126.22, 127.5]:
    place(thump(75), at, .09)
place(thump(58, .9), 144.83, .16)
y *= np.clip((DUR - t) / 1.8, 0, 1)
(P / 'output').mkdir(exist_ok=True)
wavfile.write(P / 'output/mix.wav', SR, y.astype('float32'))
print('mix', DUR, 's')
