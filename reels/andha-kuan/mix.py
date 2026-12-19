"""Andha Kuan, Part 1: full audio mix (voices + horror SFX + score).
Needs numpy, scipy, soundfile and ffmpeg. Sources live in audio/raw and audio/music (ignored by git).
Writes output/andha-kuan-part1.wav / .mp3 and audio/segments.json (line timings for the animation).
"""
from pathlib import Path
import subprocess as sp, json
import numpy as np
from scipy import signal as sig
from scipy.ndimage import gaussian_filter1d
import soundfile as sf

P = Path(__file__).resolve().parent
RAW, MUS, OUT = P/'audio/raw', P/'audio/music', P/'output'
OUT.mkdir(exist_ok=True)
S = 48000
NARR_RATE = 1.10          # narrator atempo (house limit 1.15)

def n(t): return int(round(t*S))
def amp(db): return 10**(db/20)
def rms(x): return np.sqrt(np.mean(x**2)+1e-12)
def load(path, st=0, d=0, tempo=1.0, ch=2):
    cmd = ['ffmpeg','-v','error','-ss',str(st),'-i',str(path)]
    if d: cmd += ['-t',str(d)]
    af = f'atempo={tempo}' if tempo != 1 else 'anull'
    buf = sp.check_output(cmd+['-af',af,'-ar',str(S),'-ac',str(ch),'-f','f32le','-'])
    return np.frombuffer(buf,'<f4').reshape(-1,ch).astype(float)
def fade(x, a=.02, b=.05):
    x = x.copy(); ka, kb = min(n(a),len(x)), min(n(b),len(x))
    if ka: x[:ka] *= np.linspace(0,1,ka)[:,None]
    if kb: x[-kb:] *= np.linspace(1,0,kb)[:,None]
    return x
def bp(x, lo, hi): return sig.sosfilt(sig.butter(2,[lo,hi],'bandpass',fs=S,output='sos'),x,axis=0)
def lp(x, f): return sig.sosfilt(sig.butter(2,f,'lowpass',fs=S,output='sos'),x,axis=0)
def pan(x, p):  # -1 left .. +1 right
    m = x.mean(1); return np.stack([m*np.sqrt((1-p)/2), m*np.sqrt((1+p)/2)],1)*1.41
def verb(x, size=1.2, wet=.35):
    t = np.arange(n(size))/S
    ir = np.random.default_rng(7).normal(size=(len(t),2))*np.exp(-5*t/size)[:,None]
    ir /= np.abs(ir).sum(0)**.5*8
    w = np.stack([sig.fftconvolve(x[:,c],ir[:,c]) for c in range(2)],1)
    out = np.zeros_like(w); out[:len(x)] += x*(1-wet); out += w*wet
    return out

T = 175.0
vo, fx, amb = (np.zeros((n(T),2)) for _ in range(3))
def put(bus, at, x, db=None):
    if db is not None: x = x*amp(db)/rms(x)
    i = n(at); x = x[:len(bus)-i]; bus[i:i+len(x)] += x
    return at+len(x)/S

# ---- voices ----------------------------------------------------------------
narr = load(RAW/'narrator.mp3', tempo=NARR_RATE)
def nb(a, b): return fade(narr[n(a/NARR_RATE):n(b/NARR_RATE)], .01, .08)
NB = [(0,13.14),(15.07,28.79),(29.87,42.53),(43.46,50.03),(51.01,65.41),
      (66.45,74.33),(75.15,83.44),(84.60,98.75),(99.78,118.0)]
N = [nb(a,b) for a,b in NB]
def src_to_tl(block, t_src, start): return start + (t_src-NB[block][0])/NARR_RATE
g = load(RAW/'gauri.mp3')
G = [fade(g[n(a):n(b)],.01,.08) for a,b in [(0,4.70),(6.08,10.46),(11.95,19.44)]]
v = {k: fade(load(RAW/f'{k}.mp3'),.01,.1) for k in ('maa','buzurg','ramdeen','pandit')}

segs = []
def say(at, x, who, text, db=-20):
    end = put(vo, at, x, db); segs.append({'who':who,'start':round(at,2),'end':round(end,2),'text':text}); return end

sfx = {k: load(RAW/f'{k}.mp3') for k in
       ('rain','wolf','wolves2','shutter','heart','boom','crowd','door','fire','witch',
        'sting','breath','charcoal','moan','thunder','hum')}

# Scene 1 — the smell
put(amb, 0.0, fade(sfx['rain'][:n(5.6)],.5,.4), -30)          # rain + crickets
put(amb, 5.5, fade(lp(sfx['rain'],1800)[n(5.6):],.1,1.5), -40)   # after the bang: crickets gone, muffled rain
put(fx, 0.4, pan(fade(sfx['wolf'],.05,1.5),-.4), -31)
t = say(1.2, v['maa'], 'Maa', 'Khidki band kar de... aaj Amavasya hai.', -23)
put(fx, t+0.2, sfx['shutter'], -16)
t = say(t+1.4, N[0], 'Narrator', 'Scene 1')
put(fx, t-7.0, fade(sfx['heart'][:n(7.5)],.3,1), -27)
S1 = 0
# Scene 2 — twenty
s2 = t+1.0
put(amb, s2-0.5, fade(sfx['wolves2'],1,2), -34)
t = say(s2, N[1], 'Narrator', 'Scene 2')
put(fx, src_to_tl(1,23.77,s2)-0.15, sfx['boom'], -17)
# Scene 3 — the black thread
s3 = t+1.0
put(amb, s3, fade(sfx['crowd'][:n(5.5)],.8,1.5), -36)
t = say(s3, N[2], 'Narrator', 'Scene 3')
t = say(t+0.5, G[0], 'Gauri', 'Jo bhi bachche gaayab hue hain, un sabke haath mein yahi dhaaga tha.', -21)
put(fx, t+0.05, fade(sfx['crowd'][n(5.5):],.05,.8), -27)
t = say(t+0.9, v['buzurg'], 'Buzurg', 'Chup kar, ladki! Pandit ji pe shak karti hai?', -19)
t = say(t+0.7, N[3], 'Narrator', 'Scene 3b')
# Scene 4 — the same smoke
s4 = t+0.6
put(fx, s4, fade(sfx['door'][:n(4.5)],.02,.6), -24)
put(amb, s4+2.5, fade(sfx['fire'],1,2), -33)
t = say(s4+2.6, N[4], 'Narrator', 'Scene 4')
put(fx, t+0.1, pan(verb(fade(sfx['witch'],.02,1),2.0,.45),.5), -25)
t = say(t+2.6, G[1], 'Gauri', 'Kuan bhookha nahi hai... koi bachchon ko bula raha hai.', -22)
# Scene 5 — one more
s5 = t+1.0
put(fx, s5, sfx['sting'], -16)
t = say(s5+0.6, N[5], 'Narrator', 'Scene 5')
put(fx, t, pan(fade(sfx['breath'],.3,1),-.8), -26)
r_at = t+0.5
t = say(r_at, v['ramdeen'], 'Ramdeen', 'Bitiya, bhaag ja yahaan se. Bas ek aur... bas ek aur bachcha chahiye unhe.', -20)
put(fx, r_at+5.2, verb(fade(sfx['moan'],.3,1.2),1.6,.4), -28)
s5b = t+0.7
put(fx, s5b, fade(sfx['charcoal'][:n(4)],.05,.6), -27)
t = say(s5b, N[6], 'Narrator', 'Scene 5b')
put(fx, src_to_tl(6,80.61,s5b)-0.1, sfx['boom'], -18)
# Scene 6 — the new thread
s6 = t+1.2
put(amb, s6-0.6, fade(sfx['thunder'][:n(min(25,T))],.8,2.5), -31)
put(fx, s6-0.2, fade(sfx['door'][n(4.5):n(8)],.3,.5), -30)      # shutter creaks open
t = say(s6+0.4, N[7], 'Narrator', 'Scene 6')
hit6 = src_to_tl(7,94.02,s6+0.4)-0.2
put(fx, hit6, sfx['sting'], -18); put(fx, hit6+0.3, fade(sfx['heart'][:n(4)],.1,.8), -25)
t = say(t+0.6, G[2], 'Gauri', 'Yeh galti se nahi hua. Chintu ko le jaaya gaya hai... taaki main peeche aaun.', -21)
# Scene 7 — into the well
s7 = t+1.2
put(amb, s7-0.5, verb(fade(bp(sfx['hum'],150,5000),1.2,2.5),2.4,.55), -31)
t = say(s7+1.0, N[8], 'Narrator', 'Scene 7')
put(fx, t-1.8, pan(verb(fade(sfx['witch'][:n(4)],.02,.8),1.0,.25),-.7), -24)   # close witch laugh
silence_at = t+0.3
p_at = t+1.6
t = say(p_at, verb(v['pandit'],1.8,.3), 'Bhairavnath', 'Aa gayi, Gauri? Hum tera hi intezaar kar rahe the.', -19)
put(fx, t+0.35, sfx['boom'], -15)
END = t+5.0

# ---- score: "Unseen Horrors" (Kevin MacLeod, CC BY 4.0) -------------------
mus = load(MUS/'Unseen-Horrors.mp3', st=4.0, d=END)
mus = np.pad(mus, ((0, max(0, n(END)-len(mus))), (0,0)))[:n(END)]
tt = np.arange(n(END))/S
gain = np.interp(tt, [0,4,silence_at-1.5,silence_at,END], [0,1,1,0,0])
# dip under each hit
for h in [src_to_tl(1,23.77,s2), src_to_tl(6,80.61,s5b), hit6, s5]:
    gain *= 1-.85*np.exp(-((tt-h-.6)/0.9)**2)
music = np.zeros((n(T),2)); music[:n(END)] = mus*amp(-30)/rms(mus)*gain[:,None]

# ---- duck music + ambience under speech, sum, master ------------------------
env_ = np.sqrt(np.convolve(vo.mean(1)**2, np.ones(480)/480, 'same'))
talk = gaussian_filter1d(np.minimum(env_/0.02, 1), n(.12))
duck = (1-.55*talk)[:,None]
master = (vo + fx + amb*(1-.35*talk)[:,None] + music*duck)[:n(END)]
master = np.tanh(master*1.2)/1.2
raw = OUT/'tmp.wav'; sf.write(raw, master, S, subtype='FLOAT')
st = sp.run(['ffmpeg','-hide_banner','-i',str(raw),'-af','ebur128','-f','null','-'],capture_output=True).stderr.decode()
lu = float(st.split('Summary:')[-1].split('I:')[1].split()[0])
wav, mp3 = OUT/'andha-kuan-part1.wav', OUT/'andha-kuan-part1.mp3'
sp.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af',f'volume={-14-lu}dB,alimiter=limit=0.89:level=0','-c:a','pcm_s24le',str(wav)],check=True)
sp.run(['ffmpeg','-v','error','-y','-i',str(wav),'-b:a','256k',str(mp3)],check=True)
raw.unlink()
json.dump({'duration':round(END,2),'narrator_atempo':NARR_RATE,'lines':segs}, open(P/'audio/segments.json','w'), ensure_ascii=False, indent=1)
print(f'{END:.1f} s  pre-master {lu} LUFS ->', mp3)
