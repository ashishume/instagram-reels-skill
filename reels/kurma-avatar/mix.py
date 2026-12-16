"""Voice plus quiet foley beds: sea wash, wind, a low stone scrape while Mandar turns, and underwater hush.
No music, no whooshes, no chimes or bells. Run with the Lemo-Opuscar venv. Writes output/mix.wav."""
import subprocess, pathlib, numpy as np
from scipy import signal
from scipy.io import wavfile

P = pathlib.Path(__file__).resolve().parent
SR, DUR = 48000, 150.6
n = int(DUR * SR)
t = np.arange(n) / SR
vo = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(P / 'audio/vo_final.wav'), '-ar', str(SR),
                                            '-ac', '1', '-f', 'f32le', '-']), dtype='<f4')
y = np.zeros(n)
y[:min(len(vo), n)] += vo[:n]
rng = np.random.default_rng(11)


def band(lo, hi):
    a = signal.sosfilt(signal.butter(3, [lo, hi], btype='bandpass', fs=SR, output='sos'), rng.normal(size=n))
    return a / a.std()


def env(spans, ramp=1.0):
    e = np.zeros(n)
    for a, b, lvl in spans:
        e = np.maximum(e, lvl * np.clip((t - a) / ramp, 0, 1) * np.clip((b - t) / ramp, 0, 1))
    return e


sea = band(90, 1500) * (.45 + .55 * (.5 + .5 * np.sin(2 * np.pi * t / 6.2)) ** 2)
wind = band(150, 900) * (.7 + .3 * np.sin(.8 * t) * np.sin(.33 * t))
under = band(60, 380) * (.7 + .3 * np.sin(.4 * t))
# stone grinding on stone: low rumble, gated by the back-and-forth of the churn
grind = band(40, 220) * (.55 + .45 * np.abs(np.sin(1.25 * t)))
room = band(200, 3000)

y += sea * env([(0, 10.6, .016), (54.1, 84.8, .013), (89.6, 94.6, .012), (102.6, 121, .009), (128, 133, .010), (146, 150.6, .007)])
y += wind * env([(0, 10.6, .010), (54.1, 81, .007), (103, 115, .004)])
y += under * env([(84.8, 89.8, .05), (94.2, 102.8, .05), (121, 128.2, .04), (132.5, 150.6, .04)], 1.4)
y += grind * env([(0, 10.4, .03), (54.1, 77, .03), (103.2, 121, .02), (128.2, 150.6, .015)], 1.5)
y += room * env([(11, 54.1, .0025)])
y *= np.clip((DUR - t) / 1.8, 0, 1)
(P / 'output').mkdir(exist_ok=True)
wavfile.write(P / 'output/mix.wav', SR, y.astype('float32'))
print('mix', DUR, 's')
