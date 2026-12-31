"""Record the narration of a trend reel with the local Maya 2 Native voice, check every line by listening back, and time the subtitles.
make.py runs this for you:  E:/AI/maya2/venv/Scripts/python.exe voice.py <reel folder> [--redo 2 5]
A finished recording of the whole script, e.g. from ElevenLabs, is used instead when reel.json has "recording": "audio/narration.mp3".
Reads reel.json. Writes audio/raw/<line>_s<seed>.wav, audio/voice.wav and audio/timeline.json. No credits and no internet."""
import argparse, difflib, hashlib, importlib.util, json, re, sys
from fractions import Fraction
from pathlib import Path
import av, av.filter, numpy as np, soundfile as sf
from scipy import signal as sig

REELS = Path(__file__).resolve().parents[3] / 'reels'; SR = 24000; LEAD, TAIL = .35, 1.8
VOICES = {'en': 'Akshat', 'hi': 'Vasant'}; GOOD = {'en': .93, 'hi': .8}       # share of the words that must be heard back correctly
bare = lambda s: s.replace('**', '')
NUM = set('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion percent kilometres kilometers'.split())
def match(lang, say, heard):
    """How much of the line was understood, 0 to 1. English is compared word by word without its numbers (Whisper writes those as digits); Hindi letter by letter, because spellings differ."""
    if lang == 'en': A, B = ([w for w in words(re.sub(r'[\d,.%]*\d[\d,.%]*', ' ', x)) if w not in NUM] for x in (say, heard))
    else: A, B = (re.sub(r'[\W\d_]|[\u093c\u0901\u0902]', '', x) for x in (say, heard))
    return difflib.SequenceMatcher(None, A, B, False).ratio()
words = lambda s: re.sub(r'[^\w\u0900-\u097f\' ]', ' ', bare(s).lower().replace('-', ' ')).split()


def tempo(x, r):
    if abs(r - 1) < .005: return x
    g = av.filter.Graph(); a, b, c = g.add_abuffer(sample_rate=SR, format='flt', layout='mono', time_base=Fraction(1, SR)), g.add('atempo', f'{r:.4f}'), g.add('abuffersink')
    a.link_to(b); b.link_to(c); g.configure(); f = av.AudioFrame.from_ndarray(x[None].astype(np.float32).copy(order='C'), format='flt', layout='mono')
    f.rate = SR; f.pts = 0; f.time_base = Fraction(1, SR); g.push(f); g.push(None); o = []
    while True:
        try: o.append(g.pull().to_ndarray().ravel())
        except (av.EOFError, av.BlockingIOError): return np.concatenate(o)


def trim(x):
    e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same')); on = np.where(e > .012)[0]
    if not len(on): return x
    x = x[max(0, on[0] - 1200):on[-1] + 2400].copy(); x *= .08 / np.sqrt((x[np.abs(x) > .01] ** 2).mean())
    m = 240; x[:m] *= np.linspace(0, 1, m); x[-m * 4:] *= np.linspace(1, 0, m * 4); return x


def cards(text):
    """Split a line into subtitle cards of at most two short rows, at punctuation where possible. A card is a list of [word, highlighted]."""
    ws, hl = [], False
    for part in re.split(r'(\*\*)', text):
        if part == '**': hl = not hl; continue
        for k, w in enumerate(part.split()):
            if k == 0 and ws and not part[0].isspace() and not re.match(r'[\w“‘(|]', w): ws[-1][0] += w      # a comma right after a highlighted word
            else: ws.append([w, hl])
    out, cur = [], []; size = lambda c: len(' '.join(w for w, _ in c))
    for w in ws:
        if w[0] == '|': out += [cur] if cur else []; cur = []; continue          # a card break asked for in reel.json
        if cur and size(cur + [w]) > 56: out.append(cur); cur = []
        cur.append(w)
        if size(cur) >= 20 and re.search(r'[,.?!:;।]$', w[0]): out.append(cur); cur = []
    if cur:
        if out and size(cur) < 12 and size(out[-1] + cur) <= 60: out[-1] += cur
        else: out.append(cur)
    return out


def split(x, lines, hw):
    """Cut one recording of the whole script into its lines: the heard words say roughly where, the longest silence near there says exactly."""
    bare_ = lambda s: re.sub(r'[^\w\u0900-\u0963]|[\d_\u093c\u0901\u0902]', '', s.lower()); A = ''.join(bare_(l['say']) for l in lines); B, at = '', []
    for w in hw:
        b = bare_(w.word); at += [w.start + (w.end - w.start) * i / max(1, len(b)) for i in range(len(b))]; B += b
    xs, ys = [0], [0.]
    for b in difflib.SequenceMatcher(None, A, B, False).get_matching_blocks():
        if b.size >= 3: xs += [b.a, b.a + b.size - 1]; ys += [at[b.b], at[b.b + b.size - 1]]
    h = SR // 100; e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); quiet = e < max(.004, np.percentile(e, 90) * .05); cuts, k = [0], 0
    for l in lines[:-1]:
        k += len(bare_(l['say'])); g = float(np.interp(k, xs, ys)); a, b = max(cuts[-1] // h + 50, int((g - 1.2) * 100)), int((g + 1.2) * 100); best, run = (0, int(g * 100)), 0
        for i in range(a, min(b, len(quiet))):
            run = run + 1 if quiet[i] else 0
            if run > best[0]: best = (run, i - run // 2)
        cuts.append(best[1] * h)
    return [x[a:b] for a, b in zip(cuts, [*cuts[1:], len(x)])]


def edges(x):
    """Drop the silence around a line of a finished recording, without touching its loudness."""
    m = SR // 100; e = np.sqrt(np.convolve(x ** 2, np.ones(2 * m) / (2 * m), 'same')); on = np.where(e > .006)[0]
    x = x[max(0, on[0] - 5 * m):on[-1] + 12 * m].copy(); x[:m] *= np.linspace(0, 1, m); x[-4 * m:] *= np.linspace(1, 0, 4 * m); return x


def main():
    global SR
    ap = argparse.ArgumentParser(); ap.add_argument('reel', type=Path); ap.add_argument('--redo', nargs='*', type=int, default=[]); a = ap.parse_args()
    sys.stdout.reconfigure(encoding='utf-8'); J = json.loads((a.reel / 'reel.json').read_text(encoding='utf-8')); lang = J.get('lang', 'en'); voice = J.get('voice') or ('recording' if J.get('recording') else VOICES[lang])
    raw = a.reel / 'audio/raw'; raw.mkdir(parents=True, exist_ok=True); memo = a.reel / 'audio/takes.json'
    takes = json.loads(memo.read_text(encoding='utf-8')) if memo.exists() else {}      # line text -> every take made of it
    sys.path.insert(0, str(REELS / 'bhangarh-fort')); import rate_en as R      # its Whisper model and pitch meter
    tts = None
    def hear(x): return [w for s in R.W.transcribe(sig.resample_poly(x, 16000, SR).astype(np.float32), language=lang, word_timestamps=True, beam_size=2)[0] for w in s.words]
    done = None
    if J.get('recording'):
        SR = 48000; c = av.open(str(a.reel / J['recording'])); rs = av.AudioResampler('flt', 'mono', SR); x = np.concatenate([g.to_ndarray().ravel() for f in [*c.decode(audio=0), None] for g in rs.resample(f)]).astype(np.float32)
        x *= .08 / np.sqrt((x[np.abs(x) > .01] ** 2).mean()); done = [edges(y) for y in split(x, J['lines'], hear(x))]
    for n, l in enumerate([] if done else J['lines'], 1):
        key = f'{lang}|{voice}|{l["say"]}'; T = takes.setdefault(key, []); T[:] = [t for t in T if (raw / t['file']).exists()]
        want = len(T) + 3 if n in a.redo else 3
        while len(T) < want and (n in a.redo or len(T) < 1 or max(t['match'] for t in T) < GOOD[lang]):
            if tts is None:
                s = importlib.util.spec_from_file_location('n', REELS / 'narasimha-avatar/narrate.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); tts = m.load()
            sd = len(T) + 1; tts.engine.depth.generator.manual_seed(sd); wav, _ = tts.generate(l['say'], lang=lang, voice=voice, seed=sd, return_info=True)
            x = trim(np.asarray(wav, np.float32).ravel()); f = f'{hashlib.md5(key.encode()).hexdigest()[:8]}_s{sd}.wav'; sf.write(raw / f, x, SR)
            h = ' '.join(w.word.strip() for w in hear(x)); q = match(lang, l['say'], h)
            T.append(dict(file=f, match=round(q, 2), hz=float(R.f0(x, SR)), heard=h)); memo.write_text(json.dumps(takes, ensure_ascii=False, indent=1), encoding='utf-8')
            print(f'line {n} take {sd}: {q:.0%} understood, {len(x) / SR:.1f} s', flush=True)
    if tts: tts.close()

    pool = [[dict(hz=0)]] * len(done) if done else [takes[f'{lang}|{voice}|{l["say"]}'] for l in J['lines']]; hz = np.median([t['hz'] for T in pool for t in T if t['hz']] or [0])
    out, t, tl, weak = [np.zeros(int(LEAD * SR), np.float32)], LEAD, [], []
    for n, (l, T) in enumerate(zip(J['lines'], pool), 1):
        if done:
            x = done[n - 1]; h = ' '.join(w.word.strip() for w in hear(x)); q = match(lang, l['say'], h); print(f'line {n}: {q:.0%} understood, {len(x) / SR:.1f} s', flush=True); d = len(x) / SR
            if q < GOOD[lang]: weak.append((n, dict(match=q, heard=h)))
        else:
            new = T[-3:] if n in a.redo else [t for t in T if t.get('chosen')] or T; best = max(t['match'] for t in new)      # after --redo only the new takes count
            pick = min((t for t in new if t['match'] >= best - .02), key=lambda t: abs(t['hz'] - hz)); x, _ = sf.read(raw / pick['file'], dtype='float32')
            if pick['match'] < GOOD[lang]: weak.append((n, pick))
            if n in a.redo:
                for t_ in T: t_['chosen'] = t_ is pick
                memo.write_text(json.dumps(takes, ensure_ascii=False, indent=1), encoding='utf-8')
            k = float(np.clip(hz / pick['hz'], .94, 1.06)) if pick['hz'] and hz else 1       # the same speaker's pitch in every line, at the same pace
            x = tempo(sig.resample_poly(x, 1000, round(1000 * k)).astype(np.float32), J.get('speed', 1) / k); d = len(x) / SR
        say = words(l['say']); pos = np.cumsum([0] + [len(w) + 1 for w in say]) / max(1, sum(len(w) + 1 for w in say)); hw = [(w.start, words(w.word)) for w in hear(x)]; hw = [(s, w[0]) for s, w in hw if w]
        xs, ys = [0.], [0.]                                                    # place in the sentence -> seconds, from the words that were recognised
        for b in difflib.SequenceMatcher(None, say, [w for _, w in hw]).get_matching_blocks():
            for i in range(b.size):
                if pos[b.a + i] > xs[-1] and hw[b.b + i][0] > ys[-1]: xs.append(float(pos[b.a + i])); ys.append(float(hw[b.b + i][0]))
        xs.append(1.); ys.append(d); C = cards(l.get('sub') or l['say']); size = [sum(len(w) + 1 for w, _ in c) for c in C]; at = np.concatenate([[0], np.cumsum(size)[:-1]]) / sum(size)
        st = [t + float(np.interp(p, xs, ys)) for p in at]
        tl.append(dict(start=round(t, 2), end=round(t + d, 2), cards=[dict(start=round(s, 2), end=round(e, 2), words=c) for s, e, c in zip(st, st[1:] + [t + d], C)]))
        gap = l.get('pause', .35) if n < len(J['lines']) else J.get('tail', TAIL); out += [x, np.zeros(int(gap * SR), np.float32)]; t += d + int(gap * SR) / SR
    sf.write(a.reel / 'audio/voice.wav', np.concatenate(out), SR)
    (a.reel / 'audio/timeline.json').write_text(json.dumps(dict(voice=voice, duration=round(t, 2), lines=tl), ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'voice {voice}, {t:.1f} s'); [print(f'CHECK line {n}: only {p["match"]:.0%} understood. Heard: {p["heard"]}') for n, p in weak]


if __name__ == '__main__': main()
