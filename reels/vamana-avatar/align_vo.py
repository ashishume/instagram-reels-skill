"""Measure word times in the voiceover (faster-whisper, CPU), match them to the script's words and write timing.json.
Usage: E:/AI/maya2/venv/Scripts/python.exe align_vo.py   (HF_HOME=E:/AI/cache/hf)"""
import json, re, difflib, sys
import av, numpy as np
from faster_whisper import WhisperModel
import shots as sh
sys.stdout.reconfigure(encoding='utf8')
norm = lambda s: re.sub(r'[^\u0900-\u097F]', '', s).replace('\u093c', '').replace('ँ', 'ं')
c = av.open(str(sh.P / 'audio/aman_take1.mp3')); rs = av.AudioResampler(format='flt', layout='mono', rate=16000)
x = np.concatenate([r.to_ndarray().reshape(-1) for f in c.decode(audio=0) for r in rs.resample(f)]).astype(np.float32); total = len(x) / 16000
segs, _ = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=12).transcribe(x, language='hi', beam_size=1, word_timestamps=True, condition_on_previous_text=False)
W = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
E = [(norm(w), i) for i, (_, t) in enumerate(sh.CARDS) for w in t.split()]
n, m, gap = len(E), len(W), -.6
sim = lambda a, b: 2 * difflib.SequenceMatcher(None, a, b).ratio() - 1
D = np.zeros((n + 1, m + 1)); D[:, 0] = np.arange(n + 1) * gap; D[0] = np.arange(m + 1) * gap
for i in range(1, n + 1):
    for j in range(1, m + 1): D[i, j] = max(D[i-1, j-1] + sim(E[i-1][0], W[j-1][0]), D[i-1, j] + gap, D[i, j-1] + gap)
i, j, hit = n, m, {}
while i and j:
    if abs(D[i, j] - D[i-1, j-1] - sim(E[i-1][0], W[j-1][0])) < 1e-9: i -= 1; j -= 1; hit[i] = j
    elif abs(D[i, j] - D[i-1, j] - gap) < 1e-9: i -= 1
    else: j -= 1
print(m, 'heard', n, 'expected', len(hit), 'matched', f'{total:.2f} s')
cards = []
for ci in range(len(sh.CARDS)):
    ks = [k for k in range(n) if E[k][1] == ci]; got = [W[hit[k]] for k in ks if k in hit]
    cards.append([round(float(got[0][1]), 2), round(float(got[-1][2]), 2)]); print(ci + 1, cards[-1], '' if ks[0] in hit and ks[-1] in hit else 'EDGE WORD NOT HEARD', sh.CARDS[ci][0])
lev = lambda t: 20 * np.log10(np.sqrt(np.mean(x[int(t * 16000):int((t + .03) * 16000)] ** 2)) + 1e-6)
for k, cd in enumerate(cards):   # Whisper starts a word at the end of the last one: move each start to where the sound begins
    t = cd[0]
    while t < cd[0] + .6 and lev(t) < -42: t += .02
    cd[0] = round(t, 2)
json.dump({'duration': round(total, 2), 'cards': cards}, open(sh.P / 'timing.json', 'w'), indent=1)
