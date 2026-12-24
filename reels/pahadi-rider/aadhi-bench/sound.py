"""Aadhi Bench: the natural sound. Real recordings and tools from Pahadi Chai (reels/pahadi-rider/pahadi-chai/soundkit.py), plus her laugh from voice_fx.py. The phone's vibration is calculated here: two short hums of a small motor on wood.
Usage: E:/AI/ComfyUI/venv/Scripts/python.exe sound.py     reads output/aadhi-bench-silent.mp4, writes output/aadhi-bench.mp4"""
from clips import CLIPS, P             # also makes the pahadi-chai folder importable
import av, numpy as np
import soundkit as kit
from soundkit import S, air, amp, filt, n

LAUGH = 'laugh_13'                     # the take used in the reel
cut, t = [0.], 0.                      # start of each shot, then the end of the film
for _, _, _, (a, b), fade, _ in CLIPS.values(): t += (b - a - fade) / 24; cut.append(t)
RIDE, CHAI, HER, HIM, WITH, GONE, CLOSE, TEA, SIP, VIEW, END = cut; T = n(END); curve = lambda *pts: kit.curve(T, *pts)


def own(name):                         # a take from voice_fx.py, trimmed to where it can be heard
    r = av.AudioResampler(format='fltp', layout='stereo', rate=S); b = []
    with av.open(str(P / 'audio' / f'{name}.flac')) as c:
        for f in c.decode(audio=0): b += [q.to_ndarray() for q in r.resample(f)]
    x = np.concatenate(b, 1).T.astype(float); x = x[:n(2.55)]; e = np.abs(x).max(1); on = np.flatnonzero(e > e.max() * .04)
    return x[max(on[0] - n(.05), 0):on[-1] + n(.15)]
def put(x, at, db, most=9.):           # place one sound in the film, softly in and out
    x = kit.level(x[:n(most)].copy(), db); k = n(.06); x[:k] *= np.linspace(0, 1, k)[:, None]; x[-k:] *= np.linspace(1, 0, k)[:, None]
    out = np.zeros((T, 2)); i = n(at); m = min(len(x), T - i); out[i:i + m] = x[:m]; return out


bike = kit.engine(T, 9.) * curve((0, -14), (.4, -4), (CHAI - .1, -5), (CHAI + .5, -40), (CHAI + .6, -90), (END, -90))     # rides on, then the cut to the bench
bike = air(bike, .10, .9)
wind = kit.breeze(T) * curve((0, 1), (CHAI, -4), (GONE, -4), (GONE + 3.2, 0), (CLOSE + 1, -3), (TEA, -4), (TEA + .4, -7), (SIP, -4), (VIEW + 1.5, 0), (END, 0))
quiet = ((GONE, -1), (GONE + 1.7, -9), (GONE + 3.4, -60))      # the birds grow quiet as slowly as she fades
wood = kit.forest(T) * curve((0, -7), (CHAI, -1), *quiet, (SIP - .5, -60), (SIP + 1.5, -5), (VIEW + 1.5, 1), (END, 2))
near = kit.songbirds(T, (CHAI + .2, 0., 2.1, -31, .2), (HER + .6, 2.4, 1.6, -31, .3), (SIP + 1.9, 2.4, 1.6, -31, .7), (VIEW + 1.6, 5., 2.6, -29, .25)) * curve((0, 0), *quiet, (SIP, -60), (SIP + .5, 0), (END, 0))
ha = filt(own(LAUGH), 140, 'highpass')
far = air(filt(filt(ha, 350, 'highpass'), 2200, 'lowpass'), .75, 2.4)
echo = np.vstack([far, np.zeros((n(.5), 2))])
laugh = put(ha, CHAI + .4, -25) + put(ha, HIM + .1, -32) + put(echo, GONE + .9, -34) + put(echo, VIEW + 2., -33)      # like an echo: once while she fades, once at the end
def hum(sec=.42):                      # a phone motor on a wooden bench: a low hum with a soft start and stop and a little rattle
    k = np.arange(n(sec)) / S; rng = np.random.default_rng(5); wob = np.cumsum(filt(rng.normal(size=len(k)), 12, 'lowpass')) ; f = 2 * np.pi * (168 * k + wob / max(abs(wob).max(), 1e-9) * .25)
    x = sum(a * np.sin(m * f) for m, a in ((1, 1), (2, .5), (3, .22), (4, .1))) + .12 * filt(rng.normal(size=len(k)), 900, 'lowpass') * (np.sin(f) > .6)
    return (x * np.minimum(1, np.minimum(k / .05, (sec - k) / .09)).clip(0))[:, None] * np.ones((1, 2))
buzz = air(put(hum(), VIEW + .3, -34) + put(hum(), VIEW + .95, -35), .15, .5)

if __name__ == '__main__':
    kit.finish({'bike': bike, 'wind': wind, 'forest': wood, 'songbirds': near, 'laugh': laugh, 'buzz': buzz}, CLIPS, cut, P / 'output', 'aadhi-bench')
