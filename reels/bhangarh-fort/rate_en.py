"""Rate every raw English line: words understood by Whisper, pitch in Hz, words per second. Usage: rate_en.py [voice ...]"""
import difflib, os, re, sys
os.environ.setdefault('HF_HOME', 'E:/AI/cache/hf')
import numpy as np, soundfile as sf
from scipy import signal as sig
from faster_whisper import WhisperModel
from narrate_en import LINES, P
W = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=8); norm = lambda s: re.sub(r"[^a-z0-9' ]", ' ', s.lower().replace('1783', 'seventeen eighty three').replace('400', 'four hundred').replace('-', ' ')).split()
def f0(x, sr):
    r = []
    for i in range(0, len(x) - 1200, 600):
        w = x[i:i + 1200] * np.hanning(1200)
        if np.sqrt((w ** 2).mean()) < .02: continue
        c = sig.fftconvolve(w, w[::-1])[1199:]; a, b = sr // 300, sr // 60; k = a + c[a:b].argmax()
        if c[k] > .4 * c[0]: r.append(sr / k)
    return np.median(r) if r else 0
if __name__ == '__main__':
    for d in sorted((P / 'audio/en/raw').iterdir()):
        if len(sys.argv) > 1 and d.name not in sys.argv[1:]: continue
        for f in sorted(d.glob('p*.wav'), key=lambda f: [int(q) for q in re.findall(r'\d+', f.stem)]):
            x, sr = sf.read(f, dtype='float32'); y = sig.resample_poly(x, 2, 3).astype(np.float32); t = LINES[int(re.findall(r'\d+', f.stem)[0]) - 1][2]
            h = ' '.join(s.text.strip() for s in W.transcribe(y, language='en', beam_size=2)[0]); r = difflib.SequenceMatcher(None, norm(t), norm(h)).ratio(); print(d.name, f.stem, f'match {r:.2f}  pitch {f0(x, sr):.0f}Hz  {len(norm(t)) / (len(x) / sr):.1f} w/s  {h}', flush=True)
