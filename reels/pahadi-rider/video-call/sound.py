"""Video Call: the natural sound. Real recordings and tools from Pahadi Chai (reels/pahadi-rider/pahadi-chai/soundkit.py), plus the giggles from voice_fx.py. No words are spoken anywhere. The phone's vibration is calculated here, as in Aadhi Bench.
Usage: E:/AI/ComfyUI/venv/Scripts/python.exe sound.py     reads output/video-call-silent.mp4, writes output/video-call.mp4"""
from clips import CLIPS, LONG, P, START             # also makes the pahadi-chai folder importable
import av, numpy as np
import soundkit as kit
from soundkit import S, air, amp, filt, n

PLAY_TAKE, GIGGLE_TAKE, WOMAN_TAKE = 'play_3', 'giggle_3', 'woman_2'      # the takes used in the reel
cut, t = [0.], 0.                      # start of each shot, then the end of the film
for _, _, _, (a, b), fade, _ in CLIPS.values(): t += (b - a - fade) / 24; cut.append(t)
RIDE, PLAY, GIRL, WITH, SMILE, CALL, HER, HANGUP, TEARS, VIEW, END = cut; T = n(END); curve = lambda *pts: kit.curve(T, *pts)
F0, F1 = WITH + START / 24, WITH + (START + LONG) / 24      # the children begin to fade, the children are gone


def own(name, most=9., gate=.04):      # a take from voice_fx.py, trimmed to where it can be heard
    r = av.AudioResampler(format='fltp', layout='stereo', rate=S); b = []
    with av.open(str(P / 'audio' / f'{name}.flac')) as c:
        for f in c.decode(audio=0): b += [q.to_ndarray() for q in r.resample(f)]
    x = np.concatenate(b, 1).T.astype(float); e = np.abs(x).max(1); on = np.flatnonzero(e > e.max() * gate)
    return filt(x[max(on[0] - n(.05), 0):on[-1] + n(.15)][:n(most)], 160, 'highpass')
def put(x, at, db, most=9.):           # place one sound in the film, softly in and out
    x = kit.level(x[:n(most)].copy(), db); k = n(.08); x[:k] *= np.linspace(0, 1, k)[:, None]; x[-k:] *= np.linspace(1, 0, k)[:, None]
    out = np.zeros((T, 2)); i = n(at); m = min(len(x), T - i); out[i:i + m] = x[:m]; return out
def far(x): return air(filt(filt(np.vstack([x, np.zeros((n(1.2), 2))]), 350, 'highpass'), 2400, 'lowpass'), .75, 2.6)      # like an echo from across the valley


bike = air(kit.engine(T, 2.35) * curve((0, -6), (.5, -3), (1.8, -7), (2.3, -14), (2.45, -90), (END, -90)), .10, .9)      # slows down, idles, goes off after he has stopped
wind = kit.breeze(T) * curve((0, -2), (PLAY, -5), (F0, -5), (F1, 0), (SMILE + 1, -2), (CALL, -5), (HER, -14), (HANGUP, -5), (TEARS, -3), (VIEW + 1, 0), (END, 0))
quiet = ((F0, 0), (F1 - 1, -10), (F1, -60))                # the birds grow quiet as slowly as the children fade
wood = kit.forest(T) * curve((0, -5), (PLAY, 0), *quiet, (TEARS, -60), (TEARS + 2, -8), (VIEW + 1, 1), (END, 2))
near = kit.songbirds(T, (.3, 5., 1.8, -31, .7), (PLAY + .3, 0., 2.1, -31, .2), (GIRL + .5, 2.4, 1.6, -32, .8), (VIEW + .3, 2.4, 1.6, -30, .7), (VIEW + 1.7, 5., 1.5, -29, .25)) * curve((0, 0), *quiet, (TEARS, -60), (TEARS + 1, 0), (END, 0))
play, giggle, woman = own(PLAY_TAKE), own(GIGGLE_TAKE), own(WOMAN_TAKE, 2.2)
last = np.zeros((n(6), 2)); w = play[:n(6)]; last[:len(w)] = kit.level(w.copy(), -26); g = kit.level(giggle[:n(4)].copy(), -27); last[n(1.4):n(1.4) + len(g)] += g
near_us = put(last, WITH, -26) * curve((0, 0), (F0, 0), (F0 + 1.6, -9), (F1 - .6, -45), (F1, -90), (END, -90))
away = put(far(last), WITH, -30) * curve((0, -40), (F0, -30), (F0 + 1.4, 0), (F1 - .8, -8), (F1 + .1, -40), (F1 + .4, -90), (END, -90))
kids = (put(far(giggle), 1.55, -36, .9) + put(play, PLAY, -25, GIRL - PLAY + .15) + put(giggle, GIRL - .05, -24, WITH - GIRL + .15)
        + near_us + away + put(far(giggle), VIEW + 1.1, -35, 2.1))      # first heard before they are seen; at the very end once more, like an echo
phone = filt(filt(woman, 500, 'highpass'), 3200, 'lowpass')
call = put(phone, CALL + .5, -33, 1.6) + air(put(woman, HER + .15, -30, 1.7), .2, .5)
def hum(sec=.42):                      # a phone motor on a wooden bench: a low hum with a soft start and stop and a little rattle
    k = np.arange(n(sec)) / S; rng = np.random.default_rng(5); wob = np.cumsum(filt(rng.normal(size=len(k)), 12, 'lowpass')); f = 2 * np.pi * (168 * k + wob / max(abs(wob).max(), 1e-9) * .25)
    x = sum(a * np.sin(m * f) for m, a in ((1, 1), (2, .5), (3, .22), (4, .1))) + .12 * filt(rng.normal(size=len(k)), 900, 'lowpass') * (np.sin(f) > .6)
    return (x * np.minimum(1, np.minimum(k / .05, (sec - k) / .09)).clip(0))[:, None] * np.ones((1, 2))
buzz = air(put(hum(), CALL - 1.0, -32) + put(hum(), CALL - .42, -32), .15, .5)

if __name__ == '__main__':
    kit.finish({'bike': bike, 'wind': wind, 'forest': wood, 'songbirds': near, 'kids': kids, 'call': call, 'buzz': buzz}, CLIPS, cut, P / 'output', 'video-call')
