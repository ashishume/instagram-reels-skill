"""Measure word times in a voiceover (faster-whisper, CPU) and align them to the script's own Hindi words,
then write timing.json: subtitle card times and shot cut times for build_video.py.
Usage (maya2 venv python): python align_vo.py audio/elevenlabs/aman_v2.mp3"""
import sys, json, re, difflib
import av, numpy as np
from pathlib import Path
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
sys.stdout.reconfigure(encoding='utf8')
P = Path(__file__).resolve().parent
CARDS = ['हिरण्यकशिपु ने विष्णु को पूरे ब्रह्मांड में ढूँढा,', 'पर एक जगह देखना भूल गया।', 'उसे अपने भाई की मौत का बदला लेना था।', 'पर वह सिर्फ़ बाहर देखना जानता था,',
 'इसलिए विष्णु वहाँ छुप गए,', 'जहाँ उसने कभी झाँका ही नहीं।', 'उसे वरदान था कि न इंसान उसे मार सके, न जानवर,', 'न दिन में, न रात में,', 'न अंदर, न बाहर।',
 'प्रह्लाद ने कहा, विष्णु हर जगह हैं।', 'वह हँसकर बोला, "तो इस खंभे में क्यों नहीं?"', 'और खंभे पर मुक्का मार दिया।', 'उसमें से नरसिंह निकले, न इंसान, न जानवर।', 'शाम को, चौखट पर,',
 'उन्होंने उसका अंत कर दिया।', 'प्रह्लाद ने हाथ जोड़कर बस एक वरदान माँगा:', 'मेरे पिताजी को माफ़ कर दीजिए।', 'नरसिंह मुस्कुराए, और उसे मुक्ति मिल गई।', 'पर विष्णु थे कहाँ?',
 'वह उसकी अपनी साँस के साथ उसके दिल में उतर गए थे।', 'जिसे वह दुनिया भर में ढूँढता रहा,', 'वह बस एक साँस दूर था।']
# shot -> (first card, last card) 1-based; shot starts at its first card's start, ends where the next shot starts
SHOT_CARDS = [1, 2, 3, 5, 7, 8, 10, 12, 13, 14, 16, 18, 19, 21]
norm = lambda s: re.sub(r'[^\u0900-\u097F]', '', s).replace('\u093c', '')
mp3 = sys.argv[1]
c = av.open(mp3); rs = av.AudioResampler(format='flt', layout='mono', rate=16000); buf = []
for fr in c.decode(audio=0):
    for r in rs.resample(fr): buf.append(r.to_ndarray().reshape(-1))
x = np.concatenate(buf).astype(np.float32); total = len(x) / 16000
segs, _ = WhisperModel('small', device='cpu', compute_type='int8', download_root='E:/AI/cache/hf').transcribe(x, language='hi', beam_size=5, word_timestamps=True)
W = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
E = [(norm(w), ci) for ci, t in enumerate(CARDS) for w in t.split() if norm(w)]
print(len(W), 'heard', len(E), 'expected', f'{total:.2f}s')
# Needleman-Wunsch on words by character similarity
n, m = len(E), len(W); S = np.zeros((n + 1, m + 1)); gap = -.6
S[:, 0] = np.arange(n + 1) * gap; S[0, :] = np.arange(m + 1) * gap
sim = lambda a, b: 2 * difflib.SequenceMatcher(None, a, b).ratio() - 1
for i in range(1, n + 1):
    for j in range(1, m + 1): S[i, j] = max(S[i-1, j-1] + sim(E[i-1][0], W[j-1][0]), S[i-1, j] + gap, S[i, j-1] + gap)
i, j, match = n, m, {}
while i > 0 and j > 0:
    if abs(S[i, j] - (S[i-1, j-1] + sim(E[i-1][0], W[j-1][0]))) < 1e-9: 
        if sim(E[i-1][0], W[j-1][0]) > 0: match[i-1] = j-1
        i -= 1; j -= 1
    elif abs(S[i, j] - (S[i-1, j] + gap)) < 1e-9: i -= 1
    else: j -= 1
st = [None] * n; en = [None] * n
for k, jj in match.items(): st[k], en[k] = W[jj][1], W[jj][2]
known = [k for k in range(n) if st[k] is not None]; print(len(known), 'of', n, 'words matched')
for k in range(n):
    if st[k] is None:
        a = max((q for q in known if q < k), default=None); b = min((q for q in known if q > k), default=None)
        ta = en[a] if a is not None else 0.0; tb = st[b] if b is not None else total
        ka, kb = (a if a is not None else -1), (b if b is not None else n)
        f = (k - ka) / (kb - ka); st[k] = ta + (tb - ta) * (f - .5 / (kb - ka)); en[k] = st[k] + (tb - ta) / (kb - ka) * .8
card_t = []
for ci in range(len(CARDS)):
    ks = [k for k, (_, c_) in enumerate(E) if c_ == ci]; card_t.append((round(st[ks[0]], 2), round(en[ks[-1]], 2)))
card_t[0] = (0.0, card_t[0][1])
for ci in range(len(card_t) - 1):   # close gaps so a card never overlaps the next one
    s0, e0 = card_t[ci]; s1 = card_t[ci + 1][0]; card_t[ci] = (s0, round(min(max(e0, s0 + .5), s1 - .02), 2))
bounds = [card_t[c_ - 1][0] for c_ in SHOT_CARDS]; bounds[0] = 0.0; bounds.append(round(total, 2))
json.dump({'duration': round(total, 2), 'cards': card_t, 'shots': [[bounds[i], bounds[i + 1]] for i in range(len(SHOT_CARDS))]}, open(P / 'timing.json', 'w'), indent=1)
for ci, (a, b) in enumerate(card_t, 1): print(ci, a, b, CARDS[ci - 1])
print('shots', [[bounds[i], bounds[i + 1], round(bounds[i + 1] - bounds[i], 2)] for i in range(len(SHOT_CARDS))])
