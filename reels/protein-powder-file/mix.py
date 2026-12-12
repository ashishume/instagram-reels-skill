# Score + foley + voice mix for "The Protein Powder File" (Halftone Dossier).
# Synth pop-print palette: kick, snare, clap, hats, square-ish bass, marimba pluck, music-box bell, triangle pad.
# Reads output/events.json (from core/render/events.mjs) and audio/vo_final.wav; writes output/mix.wav (48 kHz stereo).
import json, os, sys, wave
import numpy as np
from scipy.signal import lfilter, butter

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
ev = json.load(open(os.path.join(HERE, 'output', 'events.json')))
DUR = float(ev['dur'])
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
FX_L = np.zeros(N); FX_R = np.zeros(N)
rng = np.random.default_rng(11)
BPM = 100; BEAT = 60 / BPM; BAR = 4 * BEAT

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def _add(BL, BR, sig, t0, gain, pan):
    i = int(t0 * SR)
    if i >= N or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    sig = sig[: N - i] * gain
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    BL[i:i + len(sig)] += sig * l * 1.414; BR[i:i + len(sig)] += sig * r * 1.414
def add(sig, t0, gain=1.0, pan=0.0): _add(L, R, sig, t0, gain, pan)
def sfx(sig, t0, gain=1.0, pan=0.0): _add(FX_L, FX_R, sig, t0, gain, pan)
def env(n, a=0.002, d=0.2, hold=None, rel=0.05):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4))
    return e * np.exp(-np.maximum(0, t - a) / d) if hold is None else np.where(t < hold, e, e * np.exp(-(t - hold) / rel))
def lp(x, fc, o=2): b, a = butter(o, min(fc / (SR / 2), 0.99)); return lfilter(b, a, x)
def hp(x, fc, o=2): b, a = butter(o, fc / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)

# ---------- instruments ----------
def kick(g=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 50 + 110 * np.exp(-t * 28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    return np.tanh(s * 1.6) * g
def snare():
    n = int(0.22 * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 1500, 8000) * np.exp(-t * 18) * 0.7 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.5
def clap():
    n = int(0.25 * SR); out = np.zeros(n)
    for k, off in enumerate([0, 0.011, 0.022]):
        i = int(off * SR); m = n - i; t = np.arange(m) / SR
        out[i:] += bp(rng.standard_normal(m), 900, 5000) * np.exp(-t * (60 if k < 2 else 16))
    return out * 0.6
def snap():
    n = int(0.08 * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 2000, 7000) * np.exp(-t * 70) * 0.8
def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-t * (18 if open_ else 90)) * 0.35
def pluck(m, dur=0.35, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.35 * bright * np.sin(2 * np.pi * f * 3.99 * t) * np.exp(-t * 30)
         + 0.12 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 12))
    return s * np.minimum(1, t / 0.002)
def bell(m, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.6) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)
         + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 11))
    return s * np.minimum(1, t / 0.001)
def bass(m, dur=0.22):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m); ph = 2 * np.pi * f * t
    s = lp(np.sin(ph) + 0.35 * np.sign(np.sin(ph)) * 0.5 + 0.25 * np.sin(2 * ph), 1100)   # harmonics so it speaks on phones
    return s * env(n, 0.004, 0.18, hold=dur * 0.7, rel=0.03)
def pizz(m, dur=0.18):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m)
    return lp(np.sign(np.sin(2 * np.pi * f * t)) * 0.6 + np.sin(2 * np.pi * f * t), 1400) * np.exp(-t * 16) * np.minimum(1, t / 0.003)
def pad(ms, dur):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for m in ms:
        for det in (-0.12, 0.12):
            s += 2 / np.pi * np.arcsin(np.sin(2 * np.pi * mtof(m) * (1 + det / 100) * t))
    s = lp(s / (len(ms) * 2), 2200)
    return s * np.minimum(1, t / 0.25) * np.clip((dur - t) / 0.4, 0, 1)

# ---------- foley ----------
def stamp(big=False):
    n = int(0.9 * SR); t = np.arange(n) / SR
    f = 40 + 90 * np.exp(-t * 18)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (4 if big else 7))
    click = lp(rng.standard_normal(n), 3000) * np.exp(-t * 55)
    s = np.tanh((boom * 1.4 + click * 0.9) * 1.5)
    if big: s = s + hp(rng.standard_normal(n), 4000) * np.exp(-t * 3.2) * 0.35
    return s
def shutter():
    n = int(0.16 * SR); out = np.zeros(n)
    for off in (0, 0.06):
        i = int(off * SR); m = n - i; t = np.arange(m) / SR
        out[i:] += bp(rng.standard_normal(m), 1200, 6000) * np.exp(-t * 110)
    return out * 0.9
def popf(f=900):
    n = int(0.12 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-t * 60))) / SR) * np.exp(-t * 35)
def clink(f=2600):
    n = int(0.3 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.3 * t)) * np.exp(-t * 22) * 0.4
def whoosh(dur=0.55, up=True):
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); out = np.zeros(n); sg = 512
    for i in range(0, n, sg):
        p = i / n; fc = 400 + 3500 * (p if up else 1 - p)
        out[i:i + sg] = bp(x[max(0, i - 2048):i + sg], fc * 0.7, fc * 1.3)[-len(x[i:i + sg]):]
    return out * np.sin(np.pi * t / dur) ** 2 * 1.2
def plop():
    n = int(0.25 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(260 * np.exp(-t * 6) + 80) / SR) * np.exp(-t * 14) * 0.9
def drip():
    n = int(0.15 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(700 + 900 * (1 - np.exp(-t * 40))) / SR) * np.exp(-t * 30) * 0.6
def paper(dur=0.4):
    n = int(dur * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 600, 5000) * np.sin(np.pi * t / dur) ** 1.5 * (0.6 + 0.4 * np.abs(np.sin(t * 70))) * 0.6
def tick():
    n = int(0.06 * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 2500, 9000) * np.exp(-t * 120) * 0.6 + popf(1400)[:n] * 0.3
def sparkle():
    out = np.zeros(int(1.4 * SR))
    for k, m in enumerate([79, 84, 88, 91, 96]):
        b = bell(m, 1.0) * 0.35; i = int(k * 0.07 * SR); out[i:i + len(b)] += b[: len(out) - i]
    return out

# ---------- score ----------
CHORDS = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]   # C G Am F
MEL = [72, None, 76, 79, None, 76, 74, None, 72, None, 74, 76, None, 79, 81, None]           # 8ths over 2 bars
def groove(t0, t1, layer):
    """layer: 'A' light, 'B' + hats/snaps, 'D' full + clap."""
    t = t0; b = 0
    while t < t1 - 0.01:
        root, ch = CHORDS[b % 4]
        for k in range(4):
            bt = t + k * BEAT
            if bt >= t1: break
            if k in (0, 2): add(kick(0.9), bt, 0.55)
            if k in (1, 3) and layer in ('B', 'D'): add(snap() if layer == 'B' else clap(), bt, 0.35, pan=0.2)
            for e in (0, 0.5):
                if bt + e * BEAT < t1: add(bass(root - 12 + (12 if e and k % 2 else 0), BEAT * 0.45), bt + e * BEAT, 0.42)
            if layer in ('B', 'D'):
                for e in (0, 0.5):
                    add(hat(), bt + e * BEAT, 0.28 if e else 0.18, pan=-0.3)
        for i in range(8):
            m = MEL[(b % 2) * 8 + i]; et = t + i * BEAT / 2
            if m is not None and et < t1: add(pluck(m - (12 if layer == 'A' else 0), 0.45), et, 0.22, pan=0.15)
        if layer == 'D':
            add(pad(ch, BAR), t, 0.10)
        t += BAR; b += 1

S2, S3, S4, S5, S6, S7 = 4.9, 12.1, 19.2, 30.8, 43.3, 48.8
groove(S2, S3, 'A')
groove(S3, S5 - 0.2, 'B')
# safety section: sparse pad + pizz, emptied before each stamp
for (a, b) in [(S5, 34.15), (34.9, 40.05), (40.8, S6)]:
    t = a
    while t < b - 0.05:
        add(pad([57, 60, 64], min(BAR, b - t)), t, 0.09)
        for k in range(4):
            if t + k * BEAT < b - 0.15: add(pizz([45, 52, 57, 52][k], 0.18), t + k * BEAT, 0.25)
        t += BAR
groove(S6, S7, 'D')
for k, m in enumerate([72, 76, 79, 84]): add(bell(m, 1.2), S6 + 2 * BAR + k * BEAT / 2, 0.12)
# verdict: soft pad, silence before SAFE, bell tag after
add(pad([60, 64, 67], 53.1 - S7), S7, 0.08)
for k, m in enumerate([72, 76, 79, 84, 88]): add(bell(m, 1.8), 55.4 + k * 0.12, 0.16)
add(pad([48, 55, 64], 2.4), 55.3, 0.07)

# ---------- foley from page events ----------
for e in ev['ev']:
    t, ty = e['t'], e['type']
    if ty == 'stamp':
        if e.get('small'): sfx(stamp(False), t, 0.5)
        else: sfx(stamp(bool(e.get('big'))), t, 0.95 if e.get('big') else 0.8)
    elif ty == 'shutter': sfx(shutter(), t, 0.5)
    elif ty in ('whoosh', 'wipe'): sfx(whoosh(0.45), t, 0.32)
    elif ty == 'zoom': sfx(whoosh(0.35), t - 0.1, 0.3)
    elif ty == 'rise': sfx(whoosh(1.2, True), t, 0.22)
    elif ty == 'plop': sfx(plop(), t, 0.45)
    elif ty == 'drip': sfx(drip(), t, 0.35, pan=0.2)
    elif ty == 'plink': sfx(clink(2200 + 800 * rng.random()), t, 0.35 * e.get('v', 1), pan=rng.uniform(-.4, .4))
    elif ty == 'pop': sfx(popf(1100), t, 0.35)
    elif ty == 'ding': sfx(bell(84, 0.8), t, 0.18)
    elif ty == 'tick': sfx(tick(), t, 0.5)
    elif ty == 'cut': sfx(paper(0.3), t, 0.3)
    elif ty == 'folder': sfx(paper(0.45), t, 0.5); sfx(plop(), t + 0.45, 0.4)
    elif ty == 'drawer': sfx(whoosh(0.5, False), t + 1.7, 0.3)
    elif ty == 'bell': pass

# room tone bed
bed = lp(rng.standard_normal(N), 300) * 0.012
L += bed; R += bed

# ---------- voice ----------
def read_wav(p):
    import soundfile as sf
    x, sr = sf.read(p)
    if x.ndim > 1: x = x.mean(1)
    assert sr == SR, sr
    return x
vo = read_wav(os.path.join(HERE, 'audio', 'vo_final.wav'))
vo = hp(vo, 80)
# gentle compression (peak-to-average control)
def compress(x, thr=0.18, ratio=3.0, att=0.004, rel=0.08):
    a = np.exp(-1 / (att * SR)); r = np.exp(-1 / (rel * SR)); g = np.ones_like(x); lvl = 0.0
    ax = np.abs(x)
    for i in range(len(x)):
        c = a if ax[i] > lvl else r
        lvl = c * lvl + (1 - c) * ax[i]
        if lvl > thr: g[i] = (thr + (lvl - thr) / ratio) / lvl
    return x * g
vo = compress(vo)
V = np.zeros(N); V[:min(N, len(vo))] = vo[:N]

# ---------- balance: voice ~10 dB over music (RMS), duck music under voice ----------
def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)) if np.any(np.abs(x) > 1e-4) else 1e-9
mus = (L + R) / 2
target_mus = rms(V) / (10 ** (10 / 20))
k = target_mus / rms(mus); L *= k; R *= k
envv = np.abs(V); envv = lfilter([1 - 0.9995], [1, -0.9995], envv)
duck = 1 - 0.45 * np.clip(envv / (envv.max() * 0.25 + 1e-9), 0, 1)
L *= duck; R *= duck
outL = L + FX_L * 0.6 + V; outR = R + FX_R * 0.6 + V
# soft clip + normalize to -1 dBFS peak (mux.sh does loudness)
outL = np.tanh(outL * 1.0); outR = np.tanh(outR * 1.0)
pk = max(np.abs(outL).max(), np.abs(outR).max()); outL *= 0.89 / pk; outR *= 0.89 / pk

os.makedirs(os.path.join(HERE, 'output'), exist_ok=True)
st = (np.stack([outL, outR], 1) * 32767).astype(np.int16)
with wave.open(os.path.join(HERE, 'output', 'mix.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print('mix ok', DUR, 's')
