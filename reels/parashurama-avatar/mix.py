"""Voice plus quiet foley beds: courtyard air, river, a small fire that dies down, and the pot's water spilling and running back.
No music here (it is added in the Edits app), no whooshes, no chimes or bells. Run with the Lemo-Opuscar venv. Writes output/mix.wav."""
import json, pathlib, re, subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = pathlib.Path(__file__).resolve().parent
SR = 48000
DUR = float(re.search(r'DUR=([\d.]+)', (P / 'html/cues.js').read_text())[1])
S = json.loads((P / 'audio/segments.json').read_text())
r = lambda x: x + S['lead'] + sum(g for c, g in S['breaths'] if x > c - .03)
n = int(DUR * SR)
t = np.arange(n) / SR
vo = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(P / 'audio/vo_final.wav'), '-ar', str(SR),
                                            '-ac', '1', '-f', 'f32le', '-']), dtype='<f4')
y = np.zeros(n)
y[:min(len(vo), n)] += vo[:n]
rng = np.random.default_rng(6)


def band(lo, hi):
    a = signal.sosfilt(signal.butter(3, [lo, hi], btype='bandpass', fs=SR, output='sos'), rng.normal(size=n))
    return a / a.std()


def env(spans, ramp=.8):
    e = np.zeros(n)
    for a, b, lvl in spans:
        e = np.maximum(e, lvl * np.clip((t - a) / ramp, 0, 1) * np.clip((b - t) / ramp, 0, 1))
    return e


air = band(180, 1400) * (.7 + .3 * np.sin(.7 * t) * np.sin(.31 * t))
river = band(250, 2600) * (.7 + .3 * np.sin(1.9 * t) * np.sin(.6 * t))
water = band(350, 2200) * (.6 + .4 * np.abs(np.sin(11 * t) * np.sin(4.3 * t)))
# fire: a low bed with dull, soft crackles
crackle = np.zeros(n)
for k in rng.integers(0, n - 2400, int(DUR * 16)):
    crackle[k:k + 2400] += rng.normal(size=2400) * np.exp(-np.arange(2400) / rng.uniform(90, 420)) * rng.uniform(.2, 1)
crackle = signal.sosfilt(signal.butter(2, [250, 2400], btype='bandpass', fs=SR, output='sos'), crackle)

y += air * env([(-1, r(12.4), .006), (r(22.2), r(42.2), .006), (r(45.6), DUR, .006)], 1.2)
y += river * env([(r(12.2), r(20.6), .016)])
y += water * env([(r(18.2), r(20.5), .012)], .5)
y += (.012 * band(80, 420) + .05 * crackle) * env([(r(20.2), r(22.6), 1)], .5) * np.clip((r(23) - t) / 2.6, 0, 1)
y += water * env([(r(42.85), r(45.1), .045)], .5)  # the pot spills, then the courtyard is still
y += water * env([(r(57), r(58.7), .022)], .5)  # and the water goes back
y *= np.clip((DUR - t) / 1.2, 0, 1)
(P / 'output').mkdir(exist_ok=True)
wavfile.write(P / 'output/mix.wav', SR, y.astype('float32'))
print('mix', DUR, 's')
