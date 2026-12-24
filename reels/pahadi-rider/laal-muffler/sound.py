"""Laal Muffler: the natural sound. Real recordings and tools from Pahadi Chai (reels/pahadi-rider/pahadi-chai/soundkit.py), and her laugh from Aadhi Bench (always the same one). No words, no music.
No fire and no breeze through trees: the user heard them as glitches and as rain (2026-12-24). Only the low part of the wind is left, without any hiss.
Usage: E:/AI/ComfyUI/venv/Scripts/python.exe sound.py     reads output/laal-muffler-silent.mp4, writes output/laal-muffler.mp4"""
from clips import CLIPS, LONG, P, START             # also makes the pahadi-chai folder importable
import av, numpy as np
import soundkit as kit
from scipy import signal
from scipy.ndimage import uniform_filter
from soundkit import S, air, amp, filt, n

LAUGH, GIGGLE = 'laugh_13', 'laugh_12'      # the takes used in the reel
cut, t = [0.], 0.                      # start of each shot, then the end of the film
for _, _, _, (a, b), fade, _ in CLIPS.values(): t += (b - a - fade) / 24; cut.append(t)
RIDE, COLD, HER, GIVE, WRAP, PHOTO, WITH, CLOSE, VIEW, END = cut; T = n(END); curve = lambda *pts: kit.curve(T, *pts)
F0, F1 = WITH + START / 24, WITH + (START + LONG) / 24      # she begins to fade, she is gone


def read(path):
    r = av.AudioResampler(format='fltp', layout='stereo', rate=S); b = []
    with av.open(str(path)) as c:
        for f in c.decode(audio=0): b += [q.to_ndarray() for q in r.resample(f)]
    return np.concatenate(b, 1).T.astype(float)
def her(name, end):                    # one of her laughs up to second end, without the noise behind it
    x = read(P.parent / 'aadhi-bench/audio' / f'{name}.flac'); out = []
    for c in x.T:                      # the noise is measured where she is silent, then every pitch that is not clearly louder is turned down
        _, _, Z = signal.stft(c, S, nperseg=2048, noverlap=1536); M = np.abs(Z); floor = np.percentile(M, 30, axis=1)[:, None]; g = uniform_filter(np.clip((M / (floor + 1e-9) - 3) / 5, .02, 1), (3, 3)); out.append(signal.istft(Z * g, S, nperseg=2048, noverlap=1536)[1])
    x = np.stack(out, 1)[:n(end)]; k = n(.12); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2; e = np.abs(x).max(1); on = np.flatnonzero(e > e.max() * .04)
    return filt(x[max(on[0] - n(.05), 0):], 140, 'highpass')
def put(x, at, db, most=9.):           # place one sound in the film, softly in and out
    x = kit.level(x[:n(most)].copy(), db); k = n(.06); x[:k] *= np.linspace(0, 1, k)[:, None]; x[-k:] *= np.linspace(1, 0, k)[:, None]
    out = np.zeros((T, 2)); i = n(at); m = min(len(x), T - i); out[i:i + m] = x[:m]; return out
def far(x):                            # like an echo from long ago: the laugh itself, softer and darker, then three quiet repeats. No reverb, it smears the laugh into noise
    x = filt(filt(x, 300, 'highpass'), 2600, 'lowpass'); out = np.zeros((len(x) + n(1.3), 2))
    for k, (at, db) in enumerate(((0, 0), (.38, -9), (.76, -17), (1.14, -25))): out[n(at):n(at) + len(x)] += (filt(x, 2600 - 500 * k, 'lowpass') if k else x) * amp(db)
    return out


bike = air(kit.engine(T, 9.) * curve((0, -12), (.35, -3), (COLD - .15, -4), (COLD + .3, -20), (COLD + 1.3, -90), (END, -90)), .10, .9)      # it stops outside the house
low = kit.breeze(T)
for _ in range(3): low = filt(low, 380, 'lowpass')      # the leaves hiss like rain, so everything high goes
wind = kit.level(filt(low, 70, 'highpass'), -38) * curve((0, 0), (COLD, 0), (COLD + .8, -6), (F0, -6), (F1, -2), (VIEW, -2), (VIEW + .8, 0), (END, 0))
ha, small = her(LAUGH, 1.05), her(GIGGLE, 2.05)      # laugh_13 is clean for one second; after that comes a long noisy breath that sounds like rain or a glitch
laugh = put(small, HER + .15, -28, GIVE - HER) + put(ha, WRAP + .15, -25) + put(far(ha), F0 + .9, -38) + put(far(ha), VIEW + 1.0, -37)      # really there twice, then only an echo: while she fades, and at the end

if __name__ == '__main__':
    kit.finish({'bike': bike, 'wind': wind, 'laugh': laugh}, CLIPS, cut, P / 'output', 'laal-muffler')
