"""Score and voice mix for Krishna and Jara. Writes output/mix.wav (48 kHz).

Voice: audio/vo.mp3 (the existing Krishna and Jara take). Under it: a soft
forest-wind bed, a low tanpura-like drone that warms in the last scene, and a
short plucked phrase on the final line. No whooshes, chimes or bells.
"""
import json, pathlib, subprocess, re
import numpy as np
from scipy import signal
from scipy.io import wavfile
P = pathlib.Path(__file__).resolve().parent
js = (P / 'html/cues.js').read_text()
dur = float(re.search(r'DURATION=([\d.]+)', js).group(1))
cues = json.loads(re.search(r'const cues=(\[.*?\]),turns', js).group(1))
sr = 48000
n = int((dur + .5) * sr)
t = np.arange(n) / sr
y = np.zeros(n)
vo = P / 'audio/vo.mp3'
if vo.exists():
    v = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(vo), '-ar', str(sr), '-ac', '1', '-f', 'f32le', '-']), dtype='<f4')
    y[:min(n, len(v))] += v[:n]
rng = np.random.default_rng(3)
def smooth(x): return .5 - .5 * np.cos(np.pi * np.clip(x, 0, 1))
def noise(lo, hi):
    a = signal.sosfilt(signal.butter(3, [lo, hi], btype='bandpass', fs=sr, output='sos'), rng.normal(size=n))
    return a / a.std()
start6 = next(q['start'] for q in cues if q['scene'] == 6)
# wind in the leaves
y += noise(180, 1400) * .0035 * (.7 + .3 * np.sin(.4 * t) * np.sin(.13 * t + 1))
# drone: Sa and Pa (C#3, G#3) with slow beating, warmer in the last scene
warm = .5 + .5 * smooth((t - start6) / 6)
for f, a in [(138.59, 1), (207.65, .6), (277.18, .45)]:
    for h in range(1, 5):
        y += .0045 * a / h ** 1.5 * warm * np.sin(2 * np.pi * f * h * t + .3 * np.sin(.7 * t * h))
# the arrow: a low thud when it lands (scene 3)
hit = next(q['start'] for q in cues if q['scene'] == 3 and 'baan' in q['text']) + .8 + 1.4
a = int(hit * sr); u = t[a:] - hit
y[a:] += .05 * np.sin(2 * np.pi * 70 * u) * np.exp(-u * 9)
# closing plucked phrase
end = cues[-1]['start'] + 1.0
for k, f in enumerate([277.18, 311.13, 369.99, 415.3, 369.99]):
    s0 = end + k * .55; a = int(s0 * sr)
    if a >= n: break
    u = t[a:] - s0
    for h in range(1, 7):
        y[a:] += .035 / h ** 1.6 * np.sin(2 * np.pi * h * f * u) * np.exp(-u * (1.1 + .3 * h)) * smooth(u / .015)
y *= smooth(t / .08) * smooth((dur + .5 - t) / 1.5)
(P / 'output').mkdir(exist_ok=True)
wavfile.write(P / 'output/mix.wav', sr, y.astype('float32'))
print('mix', round(dur, 2), 's', 'with VO' if vo.exists() else 'NO VO (score only)')
