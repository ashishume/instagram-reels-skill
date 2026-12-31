"""2026 Recap: music and sound. Reads "sounds", "silence" and "drop" in timeline.json, and the recordings in audio/ (see audio/README.md).
Usage: python sound.py     output/recap-2026-silent.mp4 -> output/recap-2026.mp4     (needs numpy, scipy, av: ComfyUI's Python)
  python sound.py --song [--at 138]   also puts the "song" of timeline.json in, from second 138 of audio/song.mp3 -> output/recap-2026-song-138.mp4, to listen to on this PC
A missing recording is named and left out, so a first version can always be heard. The beat drop is made here, so it lands exactly on the wave."""
import argparse, json, sys
from pathlib import Path
import av, numpy as np

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parent / 'pahadi-rider/pahadi-chai'))
import soundkit as kit
from soundkit import S, n

T = json.loads((P / 'timeline.json').read_text(encoding='utf-8')); END = n(T['length'])


def load(name):
    f = next((f for e in ('.wav', '.mp3', '.m4a', '.flac', '.ogg') if (f := P / 'audio' / (name + e)).exists()), None)
    if not f: return None
    r = av.AudioResampler(format='fltp', layout='stereo', rate=S); b = []
    with av.open(str(f)) as c:
        for x in c.decode(audio=0): b += [q.to_ndarray() for q in r.resample(x)]
    return np.concatenate(b, 1).T.astype(float)

def drop():                            # a deep falling boom and a dark rush of water; no whoosh before it, only the silence
    k = n(3.2); t = np.arange(k) / S; f = 34 + 62 * np.exp(-t * 7); boom = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / S)) * np.exp(-t * 1.5)
    rush = kit.filt(np.random.default_rng(2).normal(size=(k, 2)), 420, 'lowpass'); rush *= (np.exp(-t * 1.9) * np.minimum(1, t / .004))[:, None] / np.abs(rush).max()
    return (boom[:, None] * .5 + rush * .42) * np.minimum(1, (k - np.arange(k)) / n(.4))[:, None]

def layers(song=None):
    out, missing = {}, []
    for i, s in enumerate(T['sounds'] + ([song] if song else [])):
        x = load(s['file'])
        if x is None: missing.append(s['file']); continue
        x = x[n(s.get('at', 0)):]
        k = n(s['to']) - n(s['from']); x = kit.loop(x, k, min(2., len(x) / S / 4)) if len(x) < k else x[:k].copy()
        if s.get('lowpass'): x = kit.filt(x, s['lowpass'], 'lowpass')
        x = kit.level(x, s['db']); a, b = map(n, s['fade'])
        if a: x[:a] *= np.sin(np.linspace(0, np.pi / 2, a))[:, None]
        if b: x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b))[:, None]
        y = np.zeros((END, 2)); y[n(s['from']):n(s['to'])] = x; out[f"{s['file']}_{i}"] = y
    y = np.zeros((END, 2)); d = drop(); y[n(T['drop']):n(T['drop']) + len(d)] = d; out['drop'] = y
    a, b = T['silence']; gate = np.ones(END); gate[n(a):n(b)] = 0
    for k in out: out[k] = out[k] * gate[:, None]
    return out, sorted(set(missing))

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--song', action='store_true'); ap.add_argument('--at', type=float, default=T['song']['at']); ap.add_argument('--to', type=float, default=T['length']); a = ap.parse_args()
    L, missing = layers({**T['song'], 'at': a.at} if a.song else None)
    if missing: print('missing in audio/:', ', '.join(missing))
    (P / 'output').mkdir(exist_ok=True); shots = [s for s in T['shots'] if s['start'] < a.to]; cut = [s['start'] for s in shots] + [a.to]; L = {k: x[:n(a.to)].copy() for k, x in L.items()}
    kit.finish(L, [s['id'] for s in shots], cut, P / 'output', 'recap-2026', f'recap-2026-song-{a.at:g}' + (f'-to-{a.to:g}s' if a.to < T['length'] else '') if a.song else None)
