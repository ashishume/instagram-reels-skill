"""Andha Kuan, Part 3 (script draft 2): voice track + full audio mix.
Voices in audio/p3 (ElevenLabs eleven_v4): narrator.mp3 (one take, cut at its pauses), pandit.mp3 (five lines, cut at
its pauses), gauri.mp3 (question + push shout), oldwoman.mp3, bittu.mp3. Every voice is levelled to the same loudness.
New effects in audio/p3; the rest are reused from audio/raw, audio/p1v2 and audio/p2.
Cues are written in narrator time and mapped onto the final timeline with at().
Music: "Unseen Horrors" for the present, "The Dread" for the 40-years-ago flashback (both Kevin MacLeod, CC BY 4.0).
Writes output/andha-kuan-part3-vo.wav, output/andha-kuan-part3.wav/.mp3 and audio/p3/segments.json.
"""
from pathlib import Path
import json, subprocess as sp
import numpy as np
from scipy import signal as sig
from scipy.ndimage import gaussian_filter1d
import soundfile as sf

P = Path(__file__).resolve().parent
RAW, P1, P2, NEW, MUS, OUT = P/'audio/raw', P/'audio/p1v2', P/'audio/p2', P/'audio/p3', P/'audio/music', P/'output'
S = 48000
def n(t): return int(round(t*S))
def amp(db): return 10**(db/20)
def rms(x): return np.sqrt(np.mean(x**2)+1e-12)
def load(path, st=0, d=0, ch=2):
    cmd = ['ffmpeg','-v','error','-ss',str(st),'-i',str(path)] + (['-t',str(d)] if d else [])
    buf = sp.check_output(cmd+['-ar',str(S),'-ac',str(ch),'-f','f32le','-'])
    return np.frombuffer(buf,'<f4').reshape(-1,ch).astype(float)
def fade(x, a=.02, b=.05):
    x = x.copy(); ka, kb = min(n(a),len(x)), min(n(b),len(x))
    if ka: x[:ka] *= np.linspace(0,1,ka)[:,None]
    if kb: x[-kb:] *= np.linspace(1,0,kb)[:,None]
    return x
def lp(x, f): return sig.sosfilt(sig.butter(2,f,'lowpass',fs=S,output='sos'),x,axis=0)
def hp(x, f): return sig.sosfilt(sig.butter(2,f,'highpass',fs=S,output='sos'),x,axis=0)
def pan(x, p):
    m = x.mean(1); return np.stack([m*np.sqrt((1-p)/2), m*np.sqrt((1+p)/2)],1)*1.41
def verb(x, size=1.2, wet=.35):
    t = np.arange(n(size))/S
    ir = np.random.default_rng(7).normal(size=(len(t),2))*np.exp(-5*t/size)[:,None]
    ir /= np.abs(ir).sum(0)**.5*8
    w = np.stack([sig.fftconvolve(x[:,c],ir[:,c]) for c in range(2)],1)
    out = np.zeros_like(w); out[:len(x)] += x*(1-wet); out += w*wet
    return out
def cut(x, a, b): return x[n(a):n(b)]
def quiet(x, a, b):
    """centre of the quietest 150 ms inside [a, b] (seconds), for cutting in a pause"""
    e = np.convolve(x[n(a):n(b)].mean(1)**2, np.ones(n(.15))/n(.15), 'valid')
    return a + (np.argmin(e) + n(.075))/S
def level(x, target=-20):
    """bring a voice clip's active (non-silent) loudness to target dBFS"""
    m = np.abs(x).max(1); act = x[m > amp(-40)]
    return x*amp(target)/rms(act if len(act) else x)

# ---------- voice track ----------
nar = load(NEW/'narrator.mp3')
WIN = [(3.3,4.6),(19.0,20.2),(40.9,42.2),(55.5,56.7),(74.9,76.0),(83.0,84.2),(103.0,104.5),(110.2,111.5),
       (116.6,117.7),(142.4,143.6),(154.7,155.7),(160.9,162.2),(178.4,179.8),(195.0,196.3)]
C = [0.0] + [quiet(nar,a,b) for a,b in WIN] + [len(nar)/S]
# narrator pieces: 0 S1 chehra | 1 S2 tasveerein | 2 S3 Kamla | 3 S4 bukhaar | 4 S5 woh raat | 5 S5 teen raat | 6 S6 andha kuan
#                  7 S7 boodhi aurat | 8 S7 muskuraaye | 9 S8 badla | 10 S10 shawl | 11 S10 dhakka | 12 S10 aag | 13 S11 subah | 14 S12 andhe
pdt = load(NEW/'pandit.mp3'); pc = [0.0] + [quiet(pdt,a,b) for a,b in ((7.67,10.0),(15.29,17.37),(24.18,25.93),(37.75,39.53))] + [len(pdt)/S]
gau = load(NEW/'gauri.mp3');  gc = quiet(gau, 4.21, 5.68)
old, bit = load(NEW/'oldwoman.mp3'), load(NEW/'bittu.mp3')
segs, MAP, parts, t, mark = [], [], [], 0.0, {}
def spans(x, keep=.6, longest=.75):
    """chunks of x to keep: any silence longer than `longest` s is cut down to `keep` s (the [pause]s run long)"""
    e = np.sqrt(np.convolve(x.mean(1)**2, np.ones(n(.02))/n(.02), 'same')); q = e < amp(-46)
    out, i, N, a = [], 0, len(q), 0
    while i < N:
        if q[i]:
            j = i
            while j < N and q[j]: j += 1
            if (j-i)/S > longest and i > 0 and j < N:
                out.append((a, i + n(keep/2))); a = j - n(keep/2)
            i = j
        else: i += 1
    out.append((a, N)); return out
def squeeze(x):
    return np.concatenate([fade(x[a:b], .005, .005) for a, b in spans(x)])
def add(x, who, db=-20):
    global t
    x = fade(level(squeeze(x), db), .01, .04)
    parts.append((t, x)); segs.append({'who': who, 'start': round(t,2), 'end': round(t+len(x)/S,2)}); t += len(x)/S
def gap(d):
    global t
    t += d
def piece(i):
    x = cut(nar, C[i], C[i+1]); o = t
    for a, b in spans(x):
        MAP.append((C[i]+a/S, C[i]+b/S, o)); o += (b-a)/S
    add(x, f'narrator {i}')
piece(0);  gap(.3); mark['hit1'] = t; gap(1.1)
add(cut(pdt, pc[0], pc[1]), 'pandit 1'); gap(1.0)
piece(1);  gap(.4); add(cut(pdt, pc[1], pc[2]), 'pandit 2'); gap(1.6)
mark['flash'] = t
piece(2);  gap(1.0)
piece(3);  gap(.9)
piece(4);  gap(.2); mark['hit2'] = t; gap(2.0)
piece(5);  gap(1.5)
piece(6);  gap(1.3)
piece(7);  gap(.5); mark['old'] = t; add(verb(old,.6,.12), 'old woman', -22); gap(.8)
piece(8);  gap(1.3)
piece(9);  gap(.6); mark['present'] = t
add(cut(pdt, pc[2], pc[3]), 'pandit 3'); gap(.9)
mark['gauri'] = t; add(cut(gau, 0, gc), 'gauri'); gap(.5)
add(cut(pdt, pc[3], pc[4]), 'pandit 4'); gap(1.3)
piece(10); gap(.15); mark['shawl'] = t; gap(1.0)
piece(11); mark['shout'] = t; add(cut(gau, gc, len(gau)/S), 'gauri shout', -21); mark['hit3'] = t - .2; gap(1.3)
piece(12); gap(.4); mark['mainaa'] = t; add(verb(cut(pdt, pc[4], pc[5]), 1.4, .3), 'pandit 5', -23); gap(2.0)
piece(13); gap(1.5)
piece(14); gap(1.0); mark['bittu'] = t; add(bit, 'bittu', -21)
END = round(t + 4.5, 2)
T = n(END)
vo = np.zeros((T,2))
for at_, x in parts: vo[n(at_):n(at_)+len(x)] += x
def at(tn):
    for a,b,o in MAP:
        if tn <= b: return o + max(tn - a, 0)   # a cue inside a removed pause lands where the next chunk starts
    raise ValueError(tn)
json.dump({'end': END, 'marks': {k: round(v,2) for k,v in mark.items()},
           'map': [[round(a,3),round(b,3),round(o,3)] for a,b,o in MAP], 'segments': segs}, open(NEW/'segments.json','w'), indent=1)

# ---------- effects ----------
fx, amb = np.zeros((T,2)), np.zeros((T,2))
def put(bus, t0, x, db):
    x = x*amp(db)/rms(x); i = n(t0); x = x[:T-i]; bus[i:i+len(x)] += x
r = {k: load(RAW/f'{k}.mp3') for k in ('fire','hum','witch','rain','heart','sting','boom','shutter','breath','moan')}
p1 = {k: load(P1/f'{k}.mp3') for k in ('hammer',)}
w = {k: load(NEW/f'{k}.mp3') for k in ('mob','door','crying','lullaby','pestle','shovel','cart','conch','havan','collapse')}
rng = np.random.default_rng(3)
def noise(d): return rng.normal(size=(n(d),2))
# shawl rip: a short bright cloth whoosh
k = np.linspace(0,1,n(.38)); rip = hp(lp(noise(.38),6500),900)*(np.minimum(k*12,1)*np.exp(-6*k))[:,None]
# camphor flash: a low swelling whoosh into a roar
k = np.linspace(0,1,n(2.6)); whoosh = lp(noise(2.6),1800)*(np.minimum(k*5,1)*np.exp(-2.2*k))[:,None]

# S1-S2 the chamber under the well
put(fx, 0.0, fade(verb(load(P2/'scream.mp3'),3.5,.85)[n(1.0):],.05,2.5), -32)   # Part 2's scream still echoing
put(amb, 0.0, fade(lp(cut(r['fire'],0,mark['flash']),2200),1.0,2.0), -40)        # diyas burning
put(fx, mark['hit1'], r['sting'], -18); put(fx, mark['hit1']+.05, r['boom'], -19) # "Pandit Bhairavnath ka tha"
put(fx, at(16.2), verb(fade(lp(r['hum'],2500),.8,2),2.0,.5), -35)               # Bittu humming the lullaby
# S3 flashback: Kamla
put(fx, at(24.8), fade(cut(w['pestle'],0,6),.3,1.5), -36)                       # "jadi-booti"
put(fx, at(32.2), verb(fade(cut(w['lullaby'],0,8.5),.8,2.5),1.2,.3), -33)      # "woh ek lori sunaati thi"
# S4 the fever
put(amb, at(41.4), fade(cut(w['cart'],0,6),.4,2.5), -37)                        # off to Kashi
put(fx, at(48.9), verb(fade(w['conch'],.1,2),1.5,.3), -34)                      # "chhota beta mar gaya"
put(fx, at(54.9), pan(verb(fade(lp(r['witch'],3000),.3,1.5),2.0,.6),-.5), -38)   # "woh chudail hai" (the only witch cue)
# S5 that night
put(amb, at(56.6), fade(cut(w['mob'],0,18),1.2,2.5), -35)                       # torches, the mob
put(fx, at(63.95), w['door'], -27)                                              # "darwaze par aaye the"
put(fx, at(66.3), fade(cut(r['heart'],0,8),.3,1.0), -33)                        # "mere bachchon ko chhod do"
put(fx, mark['hit2'], r['sting'], -18); put(fx, mark['hit2']+.05, r['boom'], -19)  # "phenk diya gaya tha" [HIT]
put(fx, mark['hit2']+1.0, fade(cut(p1['hammer'],0,3.2),.02,.8), -31)              # planks nailed over the mouth
put(fx, at(76.0), fade(lp(cut(w['crying'],0,8),1600),1.0,2.0), -36)             # three nights of crying from below
put(fx, at(82.5), pan(fade(r['shutter'],.02,.4),.4), -29)                        # "kaan band kar liye the"
# S6 the plants burn, the Pandit comes home
put(fx, at(84.2), fade(cut(r['fire'],2,8),.5,2.0), -36)
put(amb, at(91.2), fade(cut(w['cart'],6,11),.6,2.0), -38)
# S7 the deathbed
put(amb, at(103.4), fade(lp(cut(r['rain'],0,mark['present']-at(103.4)),1800),1.5,2.0), -40)  # rain on the thatch
put(fx, at(114.0), fade(lp(r['boom'],300),.02,2.5), -28)                        # "woh bas muskuraaye the"
# S8 the revenge
put(fx, at(117.5), verb(fade(cut(w['shovel'],0,5.5),.2,1.5),1.2,.3), -34)        # digging the tunnel
put(fx, at(123.2), fade(cut(w['pestle'],4,9),.3,1.5), -36)                      # Kamla's herbs, his hands now
put(fx, at(131.0), pan(fade(cut(r['breath'],4,6.5),.2,.6),.3), -34)              # Gauri remembers the smell
# S9 back in the chamber
put(amb, mark['present'], fade(lp(cut(r['fire'],0,20),2200),2.0,1.0), -39)
put(fx, mark['gauri']-.4, fade(cut(r['heart'],0,9),.4,1.5), -31)                # heartbeat under "Bittu kyun?"
# S10 the eclipse and the fire
put(fx, at(143.3), fade(lp(r['boom'],250),.4,3), -29)                           # "grahan shuru ho gaya"
put(fx, at(146.0), fade(cut(w['havan'],0,6),.05,1.5), -35)                               # the havan is lit
put(amb, at(148.0), fade(cut(r['fire'],0,20),1.0,1.0), -37)
put(fx, mark['shawl'], rip, -23)                                                # shawl pulled off
put(fx, mark['hit3'], r['sting'], -17); put(fx, mark['hit3']+.05, r['boom'], -18) # the push [HIT]
put(fx, mark['hit3']+.25, whoosh, -21)                                          # camphor goes up
put(fx, mark['hit3']+.6, fade(cut(w['havan'],5,11),.3,3.5), -31)               # the fire roars
put(fx, at(171.0), verb(fade(cut(w['lullaby'],2,10),1.2,3.0),2.0,.5), -35)     # Kamla's lullaby, far away, in the flames
# S11 the escape and the morning
put(fx, at(182.6), verb(fade(cut(w['collapse'],0,4.5),.05,2.0),1.5,.3), -26)               # "surang dhans gayi"
put(amb, at(184.0), fade(lp(cut(r['breath'],0,10),600),2.0,3.0), -44)           # soft morning air
# S12 Bittu's lullaby
put(fx, mark['bittu']-1.5, verb(fade(lp(r['hum'],3000),1.0,3.0),1.2,.3), -37)

# ---------- score (Kevin MacLeod, CC BY 4.0) ----------
F0, F1 = mark['flash'], mark['present']
tt = np.arange(T)/S
uh = load(MUS/'Unseen-Horrors.mp3', st=4.0)
uh2 = load(MUS/'Unseen-Horrors.mp3', st=4.0+F0)      # the present picks up where it left off
dr = load(MUS/'The-Dread.mp3')
def lay(x, start):
    y = np.zeros((T,2)); x = x[:T-n(start)]; y[n(start):n(start)+len(x)] = x; return y
U = lay(uh[:n(F0+2)], 0) + lay(uh2, F1-2)
D = lay(dr, F0-1)
gu = np.interp(tt, [0,3,F0-1,F0+1,F1-2,F1+1,mark['hit3']-.1,mark['hit3'],mark['hit3']+4,mark['bittu'],END-2,END],
                   [.6,.9,.9,0,0,.9,1.2,0,.7,.8,.9,0])
gd = np.interp(tt, [F0-1,F0+1.5,F1-2,F1+.5], [0,1,1,0])
for h in (mark['hit1'], mark['hit2']):
    gu *= 1-.75*np.exp(-((tt-h-.4)/0.9)**2); gd *= 1-.75*np.exp(-((tt-h-.4)/0.9)**2)
music = U*(amp(-30)/rms(uh))*gu[:,None] + D*(amp(-31)/rms(dr))*gd[:,None]

# ---------- mix: the voice always sits on top ----------
env_ = np.sqrt(np.convolve(vo.mean(1)**2, np.ones(480)/480, 'same'))
talk = gaussian_filter1d(np.minimum(env_/0.02, 1), n(.12))
master = vo*amp(4) + fx*(1-.25*talk)[:,None] + amb*(1-.45*talk)[:,None] + music*(1-.6*talk)[:,None]
master = np.tanh(master*1.2)/1.2
sf.write(OUT/'andha-kuan-part3-vo.wav', vo, S, subtype='PCM_24')
raw = OUT/'tmp3.wav'; sf.write(raw, master, S, subtype='FLOAT')
st = sp.run(['ffmpeg','-hide_banner','-i',str(raw),'-af','ebur128','-f','null','-'],capture_output=True).stderr.decode()
lu = float(st.split('Summary:')[-1].split('I:')[1].split()[0])
wav, mp3 = OUT/'andha-kuan-part3.wav', OUT/'andha-kuan-part3.mp3'
sp.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af',f'volume={-14-lu}dB,alimiter=limit=0.7:level=0,volume=1.2dB,aresample=192000,alimiter=limit=0.84:level=0,aresample=48000','-c:a','pcm_s24le',str(wav)],check=True)
def lufs(f):
    e = sp.run(['ffmpeg','-hide_banner','-i',str(f),'-af','ebur128','-f','null','-'],capture_output=True).stderr.decode()
    return float(e.split('Summary:')[-1].split('I:')[1].split()[0])
fix = OUT/'tmp3b.wav'; wav.rename(fix)   # the limiter adds about +1 LU: trim back to -14
sp.run(['ffmpeg','-v','error','-y','-i',str(fix),'-af',f'volume={-14-lufs(fix)}dB','-c:a','pcm_s24le',str(wav)],check=True); fix.unlink()
sp.run(['ffmpeg','-v','error','-y','-i',str(wav),'-b:a','192k',str(mp3)],check=True)
raw.unlink()
print('wrote', mp3, 'length', END, {k: round(v,2) for k,v in mark.items()})
