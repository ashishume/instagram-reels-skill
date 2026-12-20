"""Andha Kuan, Part 1 (3-part story, script draft 4): full audio mix.
Voice track: output/andha-kuan-part1-vo-v2.mp3 (assembled from audio/p1v2, line timings in audio/p1v2/segments.json).
Every effect is tied to a word in the voiceover or something on screen (cue sheet in script/SCRIPT.md).
Needs numpy, scipy, soundfile and ffmpeg. Writes output/andha-kuan-part1-v2.wav / .mp3.
"""
from pathlib import Path
import subprocess as sp
import numpy as np
from scipy import signal as sig
from scipy.ndimage import gaussian_filter1d
import soundfile as sf

P = Path(__file__).resolve().parent
RAW, NEW, MUS, OUT = P/'audio/raw', P/'audio/p1v2', P/'audio/music', P/'output'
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
def pan(x, p):
    m = x.mean(1); return np.stack([m*np.sqrt((1-p)/2), m*np.sqrt((1+p)/2)],1)*1.41
def verb(x, size=1.2, wet=.35):
    t = np.arange(n(size))/S
    ir = np.random.default_rng(7).normal(size=(len(t),2))*np.exp(-5*t/size)[:,None]
    ir /= np.abs(ir).sum(0)**.5*8
    w = np.stack([sig.fftconvolve(x[:,c],ir[:,c]) for c in range(2)],1)
    out = np.zeros_like(w); out[:len(x)] += x*(1-wet); out += w*wet
    return out

vo = load(OUT/'andha-kuan-part1-vo-v2.mp3')
END = 143.5
T = n(END)
vo = np.pad(vo, ((0, max(0, T-len(vo))), (0,0)))[:T]
fx, amb = np.zeros((T,2)), np.zeros((T,2))
def put(bus, at, x, db):
    x = x*amp(db)/rms(x); i = n(at); x = x[:T-i]; bus[i:i+len(x)] += x

r = {k: load(RAW/f'{k}.mp3') for k in ('rain','wolf','shutter','breath','heart','boom','crowd','witch','fire','hum','thunder','sting')}
w = {k: load(NEW/f'{k}.mp3') for k in ('hammer','planks','rope','marbles','giggle','dog')}
def cut(x, a, b): return x[n(a):n(b)]

# Scene 1: the dark well (rain on screen)
put(amb, 0.0, fade(cut(r['rain'],0,17.5),.6,2.5), -31)
put(fx, 4.8, fade(lp(cut(r['breath'],0,4),600),.6,1.2), -33)        # low wind over the well mouth ("andhera kuan")
put(fx, 6.8, pan(fade(cut(r['wolf'],0,5),.05,1.5),-.5), -34)          # one distant howl, wide shot
put(fx, 11.2, fade(r['shutter'],.02,.4), -26)                         # Dadi leans to her window
# Scene 2: the smell
put(amb, 17.0, fade(lp(cut(r['rain'],17.5,30),1500),1.5,2), -39)     # rain softens
put(fx, 19.9, pan(fade(cut(r['breath'],4,6.5),.2,.6),.3), -30)      # "meethi khushboo"
put(fx, 29.0, fade(cut(r['heart'],0,6),.3,1.5), -27)                  # "ek bachcha gaayab"
# Scene 3: twenty (morning, quiet)
put(fx, 33.75, r['boom'], -17)                                        # "bees bachche"
# Scene 4: nothing works
put(fx, 48.7, fade(cut(w['hammer'],.6,3.6),.02,.3), -25)             # "patron se dhak diya"
put(fx, 53.5, verb(fade(cut(w['planks'],.4,4.7),.02,.6),1.5,.3), -24) # "andar gire mile"
put(fx, 55.5, fade(cut(w['rope'],1.2,4.2),.05,.4), -29)              # "charpai se baandha"
put(amb, 61.5, fade(cut(r['crowd'],0,4),.4,1.2), -34)                # "Koi kehta"
put(fx, 63.3, pan(verb(fade(cut(r['witch'],0,2.2),.02,.8),2.0,.5),.6), -31)   # only on "chudail"
# Scene 5: puja (no horror sounds)
put(amb, 68.3, fade(cut(r['fire'],0,12),1,1.5), -34)                 # havan
# Scene 6: Gauri and Bittu
put(fx, 83.8, fade(cut(w['marbles'],.48,4.1),.02,.4), -31)           # Bittu rolls marbles
put(fx, 86.0, fade(cut(w['giggle'],0,1.0),.02,.25), -30)             # Bittu laughs
put(fx, 89.3, fade(cut(r['hum'],0,4.5),.5,1.5), -33)                 # Gauri hums at night
put(amb, 89.5, fade(lp(cut(r['rain'],0,21),2000),2,.25), -39)        # light rain returns; cut dead at 110.5
# Scene 7: the last night
put(fx, 100.2, fade(lp(cut(r['thunder'],0,7),900),.5,2), -31)       # "agli Amavasya"
put(fx, 110.6, pan(fade(cut(w['dog'],0,1.6),.01,.02),-.6), -31)     # bark cut off ("Kutte chup")
put(fx, 113.6, fade(r['shutter'],.02,.4), -30)                      # "khidki se"
put(fx, 115.6, fade(cut(r['breath'],4,6.5),.2,.6), -31)              # "khushboo andar aayi"
hb = cut(r['heart'],0,5); hb *= np.linspace(1,0,len(hb))[:,None]**1.5
put(fx, 117.3, hb, -27)                                               # "aankhein band", slowing to nothing
put(fx, 127.35, r['sting'], -17)                                     # "khaali"
put(fx, 129.9, fade(cut(r['thunder'],0,6),.2,1.5), -27)             # "bistar khaali"
put(fx, 138.95, r['boom'], -15)                                      # after "BITTU!"

# Score: "Unseen Horrors" (Kevin MacLeod, CC BY 4.0)
mus = load(MUS/'Unseen-Horrors.mp3', st=4.0, d=END)
mus = np.pad(mus, ((0, max(0, T-len(mus))), (0,0)))[:T]
tt = np.arange(T)/S
gain = np.interp(tt, [0,3,58.8,59.4,61.4,62.2,68.0,69.0,80.0,81.0,117.0,119.0,END],
                     [0,1,1,.35,.35,1,1,1.25,1.25,1,1,0,0])     # hush on "pyaar se kholi ho", warmer under puja, out from "aankhein band"
for h in (33.75, 127.35):
    gain *= 1-.85*np.exp(-((tt-h-.5)/0.9)**2)
music = mus*amp(-30)/rms(mus)*gain[:,None]
ambg = np.interp(tt, [0,59.0,59.4,61.4,61.8,110.4,110.6,END], [1,1,.3,.3,1,1,0,0])   # wind and rain cut dead on "hawa ruk gayi"
amb *= ambg[:,None]

env_ = np.sqrt(np.convolve(vo.mean(1)**2, np.ones(480)/480, 'same'))
talk = gaussian_filter1d(np.minimum(env_/0.02, 1), n(.12))
master = vo*amp(4) + fx + amb*(1-.35*talk)[:,None] + music*(1-.55*talk)[:,None]
master = np.tanh(master*1.2)/1.2
raw = OUT/'tmp.wav'; sf.write(raw, master, S, subtype='FLOAT')
st = sp.run(['ffmpeg','-hide_banner','-i',str(raw),'-af','ebur128','-f','null','-'],capture_output=True).stderr.decode()
lu = float(st.split('Summary:')[-1].split('I:')[1].split()[0])
wav, mp3 = OUT/'andha-kuan-part1-v2.wav', OUT/'andha-kuan-part1-v2.mp3'
sp.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af',f'volume={-14-lu}dB,alimiter=limit=0.89:level=0','-c:a','pcm_s24le',str(wav)],check=True)
sp.run(['ffmpeg','-v','error','-y','-i',str(wav),'-b:a','192k',str(mp3)],check=True)
raw.unlink()
print('wrote', mp3, 'length', END)
