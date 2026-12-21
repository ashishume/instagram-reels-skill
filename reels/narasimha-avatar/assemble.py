"""Join one take per paragraph into a preview narration (24 kHz mono, gaps like the script's // pauses).
Usage: python assemble.py <voice> [--seed 1] [--pick 1:2 4:3]   (paragraph:seed overrides) -> audio/narration_<voice>.wav"""
import argparse, numpy as np, soundfile as sf
from pathlib import Path
P = Path(__file__).resolve().parent
GAP = [.45, .6, .5, .6, .6, .6]   # pause after paragraphs 1..6
ap = argparse.ArgumentParser(); ap.add_argument('voice'); ap.add_argument('--seed', type=int, default=1); ap.add_argument('--pick', nargs='*', default=[])
a = ap.parse_args(); pick = {int(k): int(v) for k, v in (x.split(':') for x in a.pick)}
out = [np.zeros(int(.3 * 24000), np.float32)]; marks = []; t = .3
for n in range(1, 8):
    w, sr = sf.read(P / 'audio/raw' / a.voice / f'p{n}_s{pick.get(n, a.seed)}.wav', dtype='float32')
    w = w[np.abs(w) > .004][:] if False else w
    nz = np.flatnonzero(np.abs(w) > .01); w = w[max(nz[0] - 1200, 0): nz[-1] + 2400]   # trim silence either end
    marks.append((n, round(t, 2), round(t + len(w) / sr, 2))); out.append(w); t += len(w) / sr
    if n < 7: g = GAP[n - 1]; out.append(np.zeros(int(g * 24000), np.float32)); t += g
y = np.concatenate(out + [np.zeros(int(.4 * 24000), np.float32)]); y = y / max(np.abs(y).max(), 1e-6) * .89
sf.write(P / f'audio/narration_{a.voice}.wav', y, 24000); print(a.voice, f'{len(y) / 24000:.1f} s', marks)
