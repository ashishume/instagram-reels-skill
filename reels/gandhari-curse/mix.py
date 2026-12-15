"""Voiceover plus quiet foley beds (wind, sea, forest air). No music, no whooshes, no chimes.
Run with the Lemo-Opuscar venv. Writes output/mix_raw.wav (build.sh normalises it to -14 LUFS)."""
import subprocess, pathlib, numpy as np
from scipy import signal
from scipy.io import wavfile

P = pathlib.Path(__file__).resolve().parent
SR, DUR = 48000, 176
t = np.arange(DUR * SR) / SR
y = np.zeros_like(t)
vo = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(P / 'audio/review-d2/Full-dialogue.mp3'),
                                            '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-']), dtype='<f4')
y[:min(len(vo), len(y))] += vo[:len(y)]
rng = np.random.default_rng(3)


def band(lo, hi):
    a = signal.sosfilt(signal.butter(3, [lo, hi], btype='bandpass', fs=SR, output='sos'), rng.normal(size=len(t)))
    return a / a.std()


def env(spans):
    e = np.zeros_like(t)
    for a, b, lvl in spans:
        e = np.maximum(e, lvl * np.clip((t - a) / 1.2, 0, 1) * np.clip((b - t) / 1.2, 0, 1))
    return e


wind = band(120, 900) * (.7 + .3 * np.sin(.9 * t) * np.sin(.37 * t))
sea = band(80, 1400) * (.45 + .55 * (.5 + .5 * np.sin(2 * np.pi * t / 6.5)) ** 2)
air = band(1500, 6000) * (.6 + .4 * np.sin(.5 * t))
y += wind * env([(12.7, 46.4, .010), (85.6, 91.2, .008), (104.9, 121.6, .012), (146.2, 150, .006), (153.4, 159.1, .007)])
y += sea * env([(46.4, 53.5, .008), (80, 85.6, .010), (91.2, 104.9, .006), (118, 125.1, .010), (150, 153.4, .022), (167.4, 176, .009)])
y += air * env([(0, 8.6, .003), (125.1, 146.2, .003), (159.1, 167.4, .002)])
y *= np.clip((DUR - t) / 2.5, 0, 1)
(P / 'output').mkdir(exist_ok=True)
wavfile.write(P / 'output/mix_raw.wav', SR, y.astype('float32'))
print('mix', DUR, 's')
