"""Aakhri Taanka, Part 1. Run with numpy, scipy, soundfile and ffmpeg.
Sources stay local in audio/review-d1. See CREDITS for the two score options.
"""
from pathlib import Path
import subprocess as sp
import numpy as np
from scipy import signal as sig
from scipy.ndimage import gaussian_filter1d
import soundfile as sf
import json

P=Path(__file__).resolve().parent
A=P/'audio/review-d1'
OUT=P/'output'
OUT.mkdir(exist_ok=True)
S=48000
T=67.0
rng=np.random.default_rng(311)
def n(t): return round(t*S)
def time(t): return np.arange(n(t))/S
def amp(db): return 10**(db/20)
def rms(x): return np.sqrt(np.mean(x*x)+1e-16)
def level(x,d): return x*(amp(d)/rms(x))
def filt(x,band,mode='bandpass',order=2):
    return sig.sosfilt(sig.butter(order,band,btype=mode,fs=S,output='sos'),x,axis=0)
def edge(x,a=.012,b=.025):
    z=x.copy()
    for arr,d in [(z,a),(z[::-1],b)]:
        k=min(n(d),len(z))
        if k: arr[:k]*=np.sin(np.linspace(0,np.pi/2,k)).reshape((-1,)+(1,)*(z.ndim-1))**2
    return z
def src(f,st=0,d=0,ch=1):
    cmd=['ffmpeg','-v','error','-ss',str(st),'-i',str(A/f)]
    if d: cmd+=['-t',str(d)]
    buf=sp.check_output(cmd+['-vn','-ar',str(S),'-ac',str(ch),'-f','f32le','-'])
    return np.frombuffer(buf,'<f4').reshape((-1,ch)).astype(float).squeeze()
def speed(x,factor):
    return sig.resample_poly(x,1000,round(factor*1000),axis=0)
def put(bus,start,x,pan=0):
    i=n(start)
    x=x[:len(bus)-i]
    if x.ndim==1: x=x[:,None]*np.sqrt([1-pan,1+pan])
    bus[i:i+len(x)]+=x
def env(duration,points):
    return np.interp(time(duration),*zip(*points))
def noise(t,band):
    return filt(rng.normal(size=n(t)),band)
def space(bus,start,x,volume,tail=.65):
    # A few early reflections followed by a diffuse, dark tail.
    for c in range(2):
        t=time(tail)
        ir=level(noise(tail,(180,3800)),0)*np.exp(-7*t/tail)
        ir/=np.linalg.norm(ir)
        for ms,g in [(2,.52),(17,.33),(29,.21)]:
            ir[n((ms+3*c)/1000)]+=g
        ret=sig.fftconvolve(x,ir)*amp(volume)
        i=n(start+.026+.004*c)
        bus[i:i+len(ret),c]+=ret[:len(bus)-i]
def bus(): return np.zeros((n(T),2))
vo,room,fx,score,refs= [bus() for _ in range(5)]
takes=P/'audio/tara'
clips={role:src(takes/(role+'.wav')) for role in ('Narrator','Didi','Tara')}
segments=[]
def say(role,a,b,at,rate=1,gain=0,wet=-21):
    v=speed(clips[role][n(a):n(b)],rate)
    v=filt(v,(85,14300))
    if role=='Tara':
        # The first syllable is just behind the cloth.
        v=filt(v,(185,7600))
        blend=np.interp(np.arange(len(v))/S,[0,.22,.82],[.83,.6,0])
        v=v*(1-blend)+filt(v,1900,'lowpass')*blend
    if role=='Narrator':
        v-=.20*filt(v,6200,'highpass')
    v=edge(v,.009,.045)
    # Phrase-by-phrase levelling, retaining inhalations.
    v=level(v,-21+gain)
    v=.79*np.tanh(v/.79)
    put(vo,at,v,.055 if role=='Tara' else 0)
    space(room,at,v,wet,.88 if role!='Didi' else .53)
    segments.append(dict(role=role,start=at,end=round(at+len(v)/S,3)))
    return v
say('Didi',.07,5.08,1.59,1,0,-20)
say('Narrator',0,6.27,7.05,.945,.1,-22)
say('Narrator',6.48,11.53,15.32,.946)
say('Narrator',11.82,14.43,21.18,.934,-.25)
say('Narrator',14.63,18.1,24.34,.936,-.6,-18)
say('Narrator',18.38,19.61,29.2,.946)
say('Narrator',19.8,23.08,30.88,.94)
say('Narrator',23.26,24.6,35.12,.925,.1,-16)
say('Narrator',24.88,28.72,39.48,.946)
say('Narrator',28.88,31.45,44.01,.94)
say('Narrator',31.57,34.85,47.65,.935,0,-20)
say('Narrator',35.04,38.27,51.73,.951,-.55,-18)
say('Tara',0,3.98,56.04,1.056,-.6,-16)
say('Didi',6.28,8.36,60.83,.968,.15,-19)
say('Didi',8.48,10.64,63.56,.966,.35,-19)
(P/'audio/segments.json').write_text(json.dumps(segments,indent=2)+'\n')
sf.write(P/'audio/vo_final.wav',vo.mean(axis=1),S,subtype='PCM_24')
# Rain at the shutter. Scattered impacts over a soft, wide wash.
for k in range(2):
    rain=level(noise(T,(240,4300)),-48)+level(noise(T,(1600,9400)),-53)
    for hit in rng.uniform(0,T-.11,1450):
        t=time(.09)
        s=noise(.09,(850,6300))*np.exp(-t*rng.uniform(54,160))
        rain[n(hit):n(hit)+len(t)]+=s*rng.uniform(.001,.018)
    fx[:,k]+=edge(rain,.12,.5)*env(T,[(0,1.4),(2,1.1),(9,.75),(26,.85),(33,.28),(42,.54),(53,.41),(55,.03),(60,.15),(65.6,0)])
def knock(at,g,pitch,pan):
    t=time(.34)
    x=sum(w*np.sin(2*np.pi*f*pitch*t)*np.exp(-t/tau) for w,f,tau in
          [(1,159,.038),(.65,302,.026),(.52,547,.016),(.42,865,.013),(.25,1510,.008)])
    x+=noise(.34,(600,5600))*np.exp(-t/.006)*1.55
    x+=level(noise(.34,(137,660)),0)*np.exp(-t/.029)*.62
    x=edge(x,.00085,.025)
    x*=amp(g)/abs(x).max()
    put(fx,at,x,pan)
    space(fx,at,x,-12,.55)
for t0,g,pan in [(.25,-9,-.18),(13.96,-12,.21),(28.16,-16,.16)]:
    for off,d,p in [(0,0,1),(.183,-2,1.07),(.825,.2,.96)]:
        knock(t0+off,g+d,p,pan)
def cloth(at,d,db):
    x=noise(d,(230,3100))
    movement=np.interp(time(d),np.linspace(0,d,round(30*d)),rng.uniform(.05,1,round(30*d))**2)
    x*=movement+.2
    db-=6
    put(fx,at,level(edge(x,d*.24,d*.52),db),-.15)
cloth(5.95,.83,-39)
cloth(33.94,.91,-42)
cloth(42.74,1.11,-40)
cloth(59.83,.81,-38)
# Hinged wooden lid. Uneven, slowing friction grains.
t=time(1.24)
phase=np.cumsum(2*np.pi*(384+39*np.sin(t*8)+27*t+4*np.sin(113*t))/S)
hinge=(np.sin(phase)+.52*np.sin(2.01*phase)+.18*np.sin(3*phase))
pulse=np.sin(2*np.pi*(34*t-10*t*t))**6
hinge*=pulse*(.68+np.sin(17*t)**2)
put(fx,29.95,level(edge(hinge,.15,.41),-37),.15)
def snip(at):
    t=time(.27)
    s=noise(.27,(2000,8800))*(.13+np.exp(-((t-.12)/.036)**2))*.24
    for off,mag in [(.01,.34),(.145,1),(.162,.62)]:
        u=np.maximum(t-off,0)
        s+=mag*np.exp(-u/.015)*(t>off)*(.75*noise(.27,(850,9500))+.32*np.sin(2*np.pi*1170*u)+.36*np.sin(2*np.pi*455*u))
    s+=np.exp(-np.maximum(t-.158,0)/.022)*(t>.158)*(.4*np.sin(2*np.pi*2745*t)+.34*np.sin(2*np.pi*3610*t))
    s=edge(s,.004,.065)
    s*=amp(-12)/abs(s).max()
    put(fx,at,s,.16)
    space(fx,at,s,-17,.38)
snip(46.73)
snip(55.14)
# The score ducks under speech, with two small openings for the musical cues.
def impact(at,db,d=1.8,pitch=1):
    t=time(d)
    ph=2*np.pi*(49*t+2.2*(1-np.exp(-32*t)))*pitch
    x=(np.sin(ph)+.58*np.sin(2*ph)+.27*np.sin(3*ph)+.13*np.sin(5*ph))*np.exp(-t*5/d)
    x+=level(noise(d,(55,145)), -8)*np.exp(-t*7/d)
    x=edge(x,.006,.25)
    put(score,at,x*amp(db)/np.max(abs(x)))
for at,g in [(6.6,-16),(21.06,-21),(34.91,-15),(46.92,-16)]:
    impact(at,g)
for t0 in [50.96,51.95,52.83,53.62,54.33,60.01,61.14,62.15,63.02,63.87,64.65]:
    g=-23 if t0>59 else -26
    impact(t0,g,.39,1.25)
    impact(t0+.228,g-4,.29,1.55)
# Soft bowed bass coloured with the sewing box resonances.
t=time(50)
for k in [0,1]:
    phi=2*np.pi*(55.0*t+.065*np.sin(2.24*t)+.042*k*t)
    bass=np.sin(phi)+.54*np.sin(phi*2.004)+.23*np.sin(phi*3.01)+.12*np.sin(phi*5.005)
    bass+=.32*np.sin(phi*2.12+.06*np.sin(4*t))
    score[n(5):n(55),k]+=level(bass,-35)*env(50,[(0,0),(3,.69),(9,.4),(15,.8),(20,.4),(25,1),(29.6,.05),(31,1),(38,.7),(41,.99),(43,.18),(47,1),(49.75,1.07),(50,0)])
base=src('The-Dread.mp3',1.3,49,2)
levelcurve=env(49,[(0,0),(2,.86),(6,.58),(10,.35),(14,.78),(16,.54),(21,.51),(27,.64),(28.8,.16),(31,.83),(35,.48),(39,1.1),(41,.16),(45,.92),(48.2,.95),(49,0)])
put(score,5.97,level(filt(base,(40,4600)),-32)*levelcurve[:,None])
# The private listening cut layers excerpts of the listener's references.
def excerpts():
    # Only the lower moan, fading before the cackling starts.
    w=speed(src('NwUKAtNaBXA.webm',.5,6.22),.864)
    w=level(edge(filt(w,(140,1850)),1.41,1.41),-36)
    put(refs,9.32,w,-.15)
    space(refs,9.32,w,-10,1.25)
    # Air pressure before the reveal, safely ahead of the film dialogue.
    d=level(edge(filt(src('_ANJdOqhsuk.webm',3.68,8.15),(45,1220)),.88,.74),-32)
    put(refs,26.91,d,.09)
    # The sung note belongs to Maa's appearance.
    song=src('8jJTq6_hhTg.webm',.13,4.85)
    song=level(edge(filt(song,(80,6500)),.18,1.74),-29.5)
    put(refs,36.44,song)
    space(refs,36.44,song,-8,2.1)

def render(name,music):
    # Smooth gain envelope from the dry speech.
    p=np.sqrt(np.mean(vo[:,0].reshape(-1,480)**2,axis=1))
    talk=gaussian_filter1d(np.minimum(p/.022,1),10)
    duck=1-.46*np.interp(np.arange(len(vo))/480,np.arange(len(talk)),talk)
    master=vo+room+fx+music*duck[:,None]
    master=edge(filt(master,32,'highpass'),.012,.48)
    mix=OUT/(name+'.wav')
    mp3=OUT/(name+'.mp3')
    raw=OUT/'temp-mix.wav'
    sf.write(raw,master,S,subtype='FLOAT')
    proc=sp.run(['ffmpeg','-hide_banner','-i',str(raw),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,check=True)
    stats=proc.stderr.decode().split('Summary:')[-1]
    lu=float(stats.split('I:')[1].split()[0])
    gain=-14.6-lu
    sp.run(['ffmpeg','-loglevel','error','-y','-i',str(raw),'-af',f'volume={gain}dB,aresample=192000,alimiter=limit=0.827:attack=5:release=85:level=0:latency=1,aresample=48000','-c:a','pcm_s24le',str(mix)],check=True)
    raw.unlink()
    sp.run(['ffmpeg','-loglevel','error','-y','-i',str(mix),'-b:a','256k','-metadata','title='+name.replace('-',' '),'-metadata','artist=Aakhri Taanka','-metadata','album=Part 1 • Audio review',str(mp3)],check=True)
    print(name,round(len(master)/S,2),'s',lu,'LUFS pre-master')
if __name__=='__main__':
    render('Aakhri-Taanka-1-Tara-Quiet',score)
    if all((A/(f+'.webm')).exists() for f in ('8jJTq6_hhTg','NwUKAtNaBXA','_ANJdOqhsuk')):
        excerpts()
        render('Aakhri-Taanka-1-Tara',score+refs)
