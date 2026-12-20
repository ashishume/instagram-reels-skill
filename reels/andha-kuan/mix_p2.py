"""Andha Kuan, Part 2 (script draft 2): voice track + full audio mix.
Voices in audio/p2 (ElevenLabs): narrator.mp3 (one take, cut into pieces at its pauses), buzurg, pandit, scream.
New effects in audio/p2: pebble, stonedoor, stairs, marble. The rest are reused from audio/raw and audio/p1v2.
Cues are written in narrator time (word times in audio/p2/words.json) and mapped onto the final timeline with at().
Writes output/andha-kuan-part2-vo.wav, output/andha-kuan-part2.wav/.mp3 and audio/p2/segments.json.
"""
from pathlib import Path
import json, subprocess as sp
import numpy as np
from scipy import signal as sig
from scipy.ndimage import gaussian_filter1d
import soundfile as sf

P = Path(__file__).resolve().parent
RAW, P1, NEW, MUS, OUT = P/'audio/raw', P/'audio/p1v2', P/'audio/p2', P/'audio/music', P/'output'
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
def cut(x, a, b): return x[n(a):n(b)]

# ---------- voice track ----------
nar = load(NEW/'narrator.mp3')
# (narrator from, to, gap after) -- cuts sit in the narrator's own pauses
PIECES = [(0.00, 6.65, None),          # S1 "Subah ... ikkeesvaan bachcha"   -> then Buzurg + Pandit
          (6.65, 12.10, 1.5),          # S1 "Gauri ne ek shabd nahi kaha..."
          (12.10, 22.75, 2.6),         # S2 up to "kankad giraaya..."         -> pebble falls
          (22.75, 27.85, 1.6),         # S2 "koi aawaaz nahi aayi..."
          (27.85, 45.95, 1.6),         # S3 sawaal
          (45.95, 65.45, 2.0),         # S4 khushboo                          -> "EK MAHINA BAAD"
          (65.45, 80.45, 2.2),         # S5 grahan                            -> wind stops
          (80.45, 108.67, 3.2),        # S6 aakriti, up to "seedhiyaan khul gayin" -> stone door
          (108.67, 127.10, None),      # S7 up to "Gauri ne woh chehra dekha" -> HIT, marble, scream
          (127.10, 134.88, 2.4)]       # S7 whisper "...Kisi ne nahi suni"
buz, pdt, scr = load(NEW/'buzurg.mp3'), load(NEW/'pandit.mp3'), load(NEW/'scream.mp3')
ENDCARD = 3.0
segs, MAP, parts, t = [], [], [], 0.0
def add(x, who):
    global t
    parts.append((t, x)); segs.append({'who': who, 'start': round(t,2), 'end': round(t+len(x)/S,2)}); t += len(x)/S
def gap(d):
    global t
    t += d
for i,(a,b,g) in enumerate(PIECES):
    MAP.append((a, b, t)); add(fade(cut(nar,a,b),.01,.03)*(amp(3) if i == 9 else 1), f'narrator {i}')   # lift the closing whisper
    if i == 0:
        gap(.6); add(buz, 'buzurg'); gap(.5); add(pdt, 'pandit'); gap(.8)
    elif i == 8:
        HIT = t + .15; gap(1.0); SCREAM = t; add(scr, 'gauri scream'); gap(4.6)
    else:
        gap(g)
END = round(t + ENDCARD, 2)
T = n(END)
vo = np.zeros((T,2))
for at_, x in parts: vo[n(at_):n(at_)+len(x)] += x
def at(tn):
    for a,b,o in MAP:
        if a <= tn <= b: return o + tn - a
    raise ValueError(tn)
json.dump({'end': END, 'hit': round(HIT,2), 'scream': round(SCREAM,2), 'endcard': round(END-ENDCARD,2),
           'map': [[a,b,round(o,3)] for a,b,o in MAP], 'segments': segs}, open(NEW/'segments.json','w'), indent=1)

# ---------- effects ----------
fx, amb = np.zeros((T,2)), np.zeros((T,2))
def put(bus, t0, x, db):
    x = x*amp(db)/rms(x); i = n(t0); x = x[:T-i]; bus[i:i+len(x)] += x
r = {k: load(RAW/f'{k}.mp3') for k in ('rain','wolf','shutter','breath','heart','boom','crowd','hum','thunder','sting','moan','wolves2')}
p1 = {k: load(P1/f'{k}.mp3') for k in ('marbles','dog','rope')}
w = {k: load(NEW/f'{k}.mp3') for k in ('pebble','stonedoor','stairs','marble')}

# S1 grey dawn at the well
put(amb, 0.0, fade(lp(cut(r['breath'],0,10),500),1.5,3), -36)           # low dawn wind
put(amb, 0.3, fade(lp(cut(r['crowd'],0,8),1400),1.5,2.5), -37)          # villagers, muffled
put(fx, at(4.35), fade(lp(r['boom'],400),.02,2), -27)                   # "ikkeesvaan bachcha"
put(amb, at(6.65)-6, fade(lp(cut(r['wolves2'],2,12),1800),1,3), -42)    # distant dawn howls under the elders
# S2 the marble and the pebble
put(fx, at(17.4), fade(cut(p1['marbles'],.48,1.4),.01,.2), -33)         # "neela kancha"
put(fx, at(22.6), w['pebble'], -24)                                     # pebble drops, never lands
put(fx, at(24.7), fade(lp(r['boom'],250),.4,3), -29)                    # "jaise kuan ka koi tala hi na ho" rumble
# S3 the questions
put(fx, at(33.2), fade(cut(r['heart'],0,8),.5,2), -31)                  # slow heartbeat under the clues
put(fx, at(35.3), fade(cut(p1['rope'],1.2,3.6),.05,.4), -32)            # "gaanthein ... kholi thi"
put(fx, at(39.3), pan(fade(lp(cut(p1['dog'],0,1.6),2500),.01,.02),-.5), -35)  # "kutte chup kyun the"
# S4 the scent (rain returns)
put(amb, at(45.95), fade(lp(cut(r['rain'],0,20),1800),1.5,2), -39)
put(fx, at(46.8), pan(fade(cut(r['breath'],4,6.5),.2,.6),.3), -31)      # breathes in the chunni
put(fx, at(58.5), pan(verb(fade(cut(r['moan'],0,3),.3,1),1.5,.5),-.4), -38)   # "kahin bahut paas"
# S5 one month later, the eclipse warning
put(fx, at(65.5), fade(lp(cut(r['thunder'],0,7),700),.4,2), -30)        # "Ek mahina beet gaya"
for k, tn in enumerate((73.3, 74.1, 75.0)):                              # shutters slam one by one
    put(fx, at(tn), pan(fade(r['shutter'],.02,.4), (-.6,.5,-.1)[k]), -27-2*k)
put(amb, at(75.5), fade(lp(cut(r['rain'],5,10),1500),.5,1.5), -40)
# S6 the figure (wind cut dead on "hawa ruk gayi")
put(fx, at(81.6), pan(fade(cut(p1['dog'],0,1.6),.01,.02),.6), -34)      # last dog cut off
put(fx, at(86.0), verb(fade(lp(cut(w['stairs'],0,9),1200),.5,1.5),1.0,.2), -36)  # slow steps on dirt in the lane
put(fx, at(98.3), fade(cut(r['heart'],0,5),.2,1), -26)                  # "dil zor se dhadak raha tha"
put(fx, at(108.0), verb(fade(w['stonedoor'],.05,1.2),1.8,.35), -21)     # stone pressed, steps grind open
# S7 the descent and the face
put(fx, at(108.7)+.4, verb(fade(cut(w['stairs'],2,17),.6,1.5),2.2,.45), -31)   # down the spiral, cave echo
put(fx, at(113.3), verb(lp(fade(cut(r['hum'],0,9),1.5,2),2200),2.5,.6), -33)  # the lullaby from below
hb = cut(r['heart'],0,8)
put(fx, at(119.6), fade(hb,.3,.02), -25)                                 # heartbeat building, stops dead
put(fx, HIT, r['sting'], -16)                                           # "woh chehra dekha" [HIT]
put(fx, HIT+.1, r['boom'], -17)
put(fx, HIT+.55, verb(w['marble'],2.0,.5), -27)                          # the marble slips and rolls away
sc = np.zeros((n(6.5),2)); sc[:len(scr)] = scr
echo = verb(sc, 3.5, .75)
for k, d in enumerate((.42, .85, 1.3)):                                  # slap echoes off the well walls
    j = n(d); m = min(len(echo)-j, len(sc)); echo[j:j+m] += sc[:m]*(.35*.6**k)
tail = echo[n(len(scr)/S*.6):]                                           # echo tail only: dry scream is on the voice bus
put(fx, SCREAM+len(scr)/S*.6, fade(tail,.05,1.5), -20)
put(fx, END-ENDCARD, fade(lp(r['boom'],300),.02,2.5), -24)               # end card thud

# ---------- score: "Unseen Horrors" (Kevin MacLeod, CC BY 4.0) ----------
mus = load(MUS/'Unseen-Horrors.mp3', st=4.0, d=END)
mus = np.pad(mus, ((0, max(0, T-len(mus))), (0,0)))[:T]
tt = np.arange(T)/S
E = END-ENDCARD
gain = np.interp(tt, [0,4,at(65.45),at(80.45),at(80.45)+2,at(108.67),at(119.0),HIT-.05,HIT,E,E+.3,END],
                     [0,.7,1,1,.6,.6,1.15,1.25,0,0,.8,.6])   # enters low, thins when the wind stops, swells into the descent, gone after the HIT
for h in (at(24.7), at(108.0)):
    gain *= 1-.7*np.exp(-((tt-h-.5)/0.9)**2)
music = mus*amp(-30)/rms(mus)*gain[:,None]
ambg = np.interp(tt, [0,at(80.7),at(80.9),END], [1,1,0,0])               # all ambience cut dead on "hawa ruk gayi"
amb *= ambg[:,None]

env_ = np.sqrt(np.convolve(vo.mean(1)**2, np.ones(480)/480, 'same'))
talk = gaussian_filter1d(np.minimum(env_/0.02, 1), n(.12))
master = vo*amp(4) + fx + amb*(1-.35*talk)[:,None] + music*(1-.55*talk)[:,None]
master = np.tanh(master*1.2)/1.2
sf.write(OUT/'andha-kuan-part2-vo.wav', vo, S, subtype='PCM_24')
raw = OUT/'tmp.wav'; sf.write(raw, master, S, subtype='FLOAT')
st = sp.run(['ffmpeg','-hide_banner','-i',str(raw),'-af','ebur128','-f','null','-'],capture_output=True).stderr.decode()
lu = float(st.split('Summary:')[-1].split('I:')[1].split()[0])
wav, mp3 = OUT/'andha-kuan-part2.wav', OUT/'andha-kuan-part2.mp3'
sp.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af',f'volume={-14-lu}dB,alimiter=limit=0.7:level=0,volume=1.2dB,aresample=192000,alimiter=limit=0.84:level=0,aresample=48000','-c:a','pcm_s24le',str(wav)],check=True)
sp.run(['ffmpeg','-v','error','-y','-i',str(wav),'-b:a','192k',str(mp3)],check=True)
raw.unlink()
print('wrote', mp3, 'length', END, 'hit', round(HIT,2), 'scream', round(SCREAM,2))
