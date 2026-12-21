"""Join the chosen English takes into one deep, slow narration and time the 30 subtitle cards to the words.
Each line is lowered to about 102 Hz (the Hindi narrator's pitch) by slowing it, which also gives the heavier pace.
Writes audio/en/akshat.wav and audio/en/cards.json (read by mix.py). Usage: E:/AI/maya2/venv/Scripts/python.exe assemble_en.py"""
import json, re
from fractions import Fraction
import av, av.filter, numpy as np, soundfile as sf
from scipy import signal as sig
import rate_en as R, timing
P, LINES, EN = R.P, R.LINES, timing.sh.EN; SR = 24000
TAKE = [3, 1, 3, 1, 3, 2, 2, 1, 2, 3, 2, 2, 3, 2, 1, 2, 1, 2]          # seed per line: clear words, lowest and most even pitch
PAUSE = [.45, .75, .5, .75, .45, .7, .4, .7, .55, .5, .5, .6, .7, .75, .4, .7, .5, 0]   # silence after each line; mix.py adds more where an effect needs room
words = lambda s: re.sub(r"[^a-z0-9' ]", ' ', s.lower().replace('**', '').replace('-', ' ')).split()
TEMPO, TIGHT = 1.06, .8   # keep the reel under 90 s: slightly faster at the same pitch, slightly shorter pauses
def tempo(x, r):
    g = av.filter.Graph(); a, b, c = g.add_abuffer(sample_rate=SR, format='flt', layout='mono', time_base=Fraction(1, SR)), g.add('atempo', str(r)), g.add('abuffersink'); a.link_to(b); b.link_to(c); g.configure()
    f = av.AudioFrame.from_ndarray(x[None].astype(np.float32).copy(order='C'), format='flt', layout='mono'); f.rate = SR; f.pts = 0; f.time_base = Fraction(1, SR); g.push(f); g.push(None); o = []
    while True:
        try: o.append(g.pull().to_ndarray().ravel())
        except (av.EOFError, av.BlockingIOError): return np.concatenate(o)
out, starts, t = [], [], 0.
for k, ((c0, nc, text), sd, gap) in enumerate(zip(LINES, TAKE, PAUSE), 1):
    x, _ = sf.read(P / f'audio/en/raw/akshat/p{k}_s{sd}.wav', dtype='float32'); f = R.f0(x, SR); q = float(np.clip(102 / f, .8, .92))
    x = sig.resample_poly(x, 100, round(100 * q)); x = tempo(x, TEMPO); gap *= TIGHT; e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same')); on = np.where(e > .012)[0]; x = x[max(0, on[0] - 1200):on[-1] + 2400].copy()
    x *= .08 / np.sqrt((x[np.abs(x) > .01] ** 2).mean()); m = 240; x[:m] *= np.linspace(0, 1, m); x[-m * 4:] *= np.linspace(1, 0, m * 4)
    at = [0.05]
    if nc > 1:
        ww = [(w.start, words(w.word)) for s in R.W.transcribe(sig.resample_poly(x, 2, 3).astype(np.float32), language='en', word_timestamps=True, beam_size=2)[0] for w in s.words]; i = 0
        for c in range(c0 + 1, c0 + nc):
            a = words(EN[c - 1])[:2]; i = next(j for j in range(i + 1, len(ww)) if ww[j][1][:1] == a[:1] and (len(a) < 2 or j + 1 == len(ww) or ww[j + 1][1][:1] == a[1:2])); at.append(ww[i][0])
    starts += [round(t + a, 2) for a in at]; out += [x, np.zeros(int(gap * SR))]; t += len(x) / SR + gap
    print(k, f'{f:.0f}->{f * q:.0f}Hz x{q:.2f} {len(x) / SR:.1f}s', [round(a, 2) for a in at], flush=True)
sf.write(P / 'audio/en/akshat.wav', np.concatenate(out), SR); print(len(starts), 'cards', f'{t:.1f}s')
json.dump({'voice': 'akshat.wav', 'starts': starts, 'gaps': {'17': .35, '19': 1.3, '21': .7, '23': .6, '28': .5}}, open(P / 'audio/en/cards.json', 'w'))
