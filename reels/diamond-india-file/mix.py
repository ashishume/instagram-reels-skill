# Voice + very low room tone + dry foley from output/events.json. No music; no whooshes, chimes, bells or sparkles.
from pathlib import Path
import numpy as np, soundfile as sf, json
from scipy.signal import sosfilt, butter
root = Path(__file__).resolve().parent; out = root / 'output'
ev = json.loads((out / 'events.json').read_text())
v, s = sf.read(root / 'audio/vo_final.wav'); assert s == 48000
n = round(s * ev['dur']); rng = np.random.default_rng(1947)
def noise(m, f, kind='low'): return sosfilt(butter(2, f, btype=kind, fs=s, output='sos'), rng.normal(size=m))
a = noise(n, 700) * .0006                                  # room tone
v = np.tanh(v * .2 / np.std(v)) * .85
a[:min(n, len(v))] += v[:n]
SPEC = {  # type: (filter Hz, decay s, amp, body Hz)
 'click': (2600, .006, .05, 0),     # relay click of a bulb switching on
 'tap':   (1800, .012, .06, 260),   # stone set down on a counter
 'thump': (240, .05, .12, 70),      # soft door-leaf thump
 'slide': (1500, .09, .035, 0),     # paper slide
 'stamp': (420, .03, .16, 120),     # stamp thump
 'bolt':  (600, .04, .15, 90),      # vault bolt
}
for e in ev['ev']:
    f, tau, amp, body = SPEC[e['type']]
    t = np.arange(round(.4 * s)) / s
    x = noise(len(t), f, 'low' if e['type'] in ('thump', 'stamp', 'bolt') else 'high')
    if e['type'] == 'slide': x *= np.sin(np.pi * np.clip(t / .18, 0, 1))
    x = x / max(abs(x)) * np.exp(-t / tau) * amp
    if body: x += amp * .7 * np.sin(2 * np.pi * body * t) * np.exp(-t / (tau * 1.6))
    if e['type'] == 'bolt': x += np.roll(x, int(.09 * s)) * .8
    i = round(e['t'] * s); a[i:i + len(x)] += x[:max(0, len(a) - i)]
sf.write(out / 'mix.wav', np.tanh(a), s, subtype='PCM_24')
print('mix', round(n / s, 2), 's,', len(ev['ev']), 'foley events')
