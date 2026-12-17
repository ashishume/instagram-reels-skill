"""Aakhri Taanka, Part 2. Run with numpy, scipy, soundfile and ffmpeg.
Sources stay local in audio/review-d1. The three Short excerpts and the narrator edit use the Part 1 source folder.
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
REF=P.parent/'aakhri-taanka-part-1/audio/review-d1'
OUT=P/'output'
OUT.mkdir(exist_ok=True)
S=48000
T=86.0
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
clips={'Narrator':src(takes/'Narrator.wav'), 'Maa':src(takes/'Maa.mp3'), 'Didi':src(takes/'Didi.wav')}

# Repair the soft consonant in "jhapti" with the same speaker's "leti".
v=clips['Narrator']
old=src(REF/'Narrator2.mp3')
puff=v[n(17.699):n(17.720)].copy()
v[n(17.606):n(17.606)+len(puff)]=puff*np.exp(-np.arange(len(puff))/360)*.36
v[n(17.688):n(17.688)+n(.021)]=edge(old[n(5.707):n(5.707)+n(.021)],.001,.001)*2.1

# Restore the same consonant in "laalten" before the vowel.
attack=old[n(5.708):n(5.708)+n(.024)]*2.1
blend=np.clip(6*np.linspace(1,0,len(attack)),0,1)
part=v[n(36.212):n(36.212)+len(attack)]
part[:]=part*(1-blend)+attack*blend
segments=[]
def say(role,a,b,at,rate=1,gain=0,wet=-21,inside=False):
    v=speed(clips[role][n(a):n(b)],rate)
    v=filt(v,(85,14300))
    if role=='Narrator':
        v-=.20*filt(v,6200,'highpass')
    if role=='Maa':
        # Maa is at the foot of the bed. Give her a softer top and longer room.
        v=filt(v,7350,'lowpass')
        v+=.27*filt(v,(182,520))
    if inside:
        # The narrator has been pulled into the cloth doll.
        v=filt(v,(195,5750))
        box=filt(v,(470,1150))
        v+=.31*box
    v=level(edge(v,.011,.045),-21+gain)
    v=.79*np.tanh(v/.79)
    put(vo,at,v)
    space(room,at,v,wet,1.36 if role=='Maa' else (.40 if inside else .72))
    segments.append(dict(role=role,start=at,end=round(at+len(v)/S,3)))
    return v

say('Didi',.04,4.96,.06,.977,.2,-24)
say('Narrator',0,4.98,5.44,.945,0,-21)
say('Maa',.08,2.98,11.12,.97,-.6,-15)
say('Maa',3.77,5.84,14.52,.97,-.6,-15)
say('Maa',6.65,8.17,17.10,.952,-.85,-13)
say('Maa',8.95,12.14,20.11,.968,-.55,-16)
say('Narrator',6.10,9.88,24.06,.945)
say('Narrator',10.10,12,28.41,.925,-.1,-20)
say('Narrator',12.26,14.77,30.89,.932,-.3,-23)
say('Maa',12.86,15.63,34.19,.971,-.55,-16)
say('Maa',16.47,19.5,37.22,.971,-.55,-16)
say('Maa',20.21,21.17,40.95,.955,-.75,-16)
say('Maa',21.88,27.21,42.15,.975,-.55,-16)
say('Narrator',15.37,21.32,48.19,.95,.05,-20)
say('Narrator',21.6,22.83,55.09,.938,-.25,-20)
say('Narrator',22.93,24.43,57.04,.933,-.35,-23)
say('Narrator',24.91,27.56,60.23,.944,-.1,-17)
say('Narrator',27.73,32.14,63.79,.954,-.5,-17,True)
say('Didi',5.71,9.12,71.03,.972,-.85,-19)
say('Narrator',32.57,35.24,75.18,.95,-.25,-16,True)
say('Narrator',35.38,38.64,78.68,.935,-.1,-17,True)
(P/'audio/segments.json').write_text(json.dumps(segments,indent=2)+'\n')
sf.write(P/'audio/vo_final.wav',vo.mean(axis=1),S,subtype='PCM_24')
# Rain at the shutter. Scattered impacts over a soft, wide wash.
for k in range(2):
    rain=level(noise(T,(240,4300)),-48)+level(noise(T,(1600,9400)),-53)
    for hit in rng.uniform(0,T-.11,1450):
        t=time(.09)
        s=noise(.09,(850,6300))*np.exp(-t*rng.uniform(54,160))
        rain[n(hit):n(hit)+len(t)]+=s*rng.uniform(.001,.018)
    fx[:,k]+=edge(rain,.12,.5)*env(T,[(0,.36),(6,.69),(12,.4),(24,.59),(29,.22),(31,0),(33.6,0),(36,.48),(53,.43),(55,.15),(57,0),(59,0),(64,.28),(69,.13),(74,.64),(80,.3),(84,.47),(86,0)])
def knock(at,g,pitch,pan):
    t=time(.34)
    x=sum(w*np.sin(2*np.pi*f*pitch*t)*np.exp(-t/tau) for w,f,tau in
          [(1,159,.038),(.65,302,.026),(.52,547,.016),(.42,865,.013),(.25,1510,.008)])
    x+=noise(.34,(600,5600))*np.exp(-t/.006)*1.55
    x+=level(noise(.34,(137,660)),0)*np.exp(-t/.029)*.62
    x=edge(filt(x,2100,"lowpass"),.001,.025)*np.exp(-t/.041)
    x*=amp(g)/abs(x).max()
    put(fx,at,x,pan)
    space(fx,at,x,-20,.42)
def cloth(at,d,db):
    x=noise(d,(230,3100))
    movement=np.interp(time(d),np.linspace(0,d,round(30*d)),rng.uniform(.05,1,round(30*d))**2)
    x*=movement+.2
    db-=10
    put(fx,at,level(edge(x,d*.24,d*.52),db),-.15)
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
def impact(at,db,d=1.8,pitch=1):
    t=time(d)
    ph=2*np.pi*(49*t+2.2*(1-np.exp(-32*t)))*pitch
    x=(np.sin(ph)+.58*np.sin(2*ph)+.27*np.sin(3*ph)+.13*np.sin(5*ph))*np.exp(-t*5/d)
    x+=level(noise(d,(55,145)), -8)*np.exp(-t*7/d)
    x=edge(x,.006,.25)
    put(score,at,x*amp(db)/np.max(abs(x)))
# Grip, cloth, scissors and the hand signal. Keep the Part 1 spacing.
for start,d,db in [(4.86,.73,-37),(7.7,.53,-38),(23.32,.57,-41),(47.4,.71,-40),
                   (50.21,.95,-35),(60.22,.60,-40),(63.13,.54,-37),(70.46,.79,-41),
                   (74.22,1.11,-37),(77.62,.84,-38)]:
    cloth(start,d,db)
snip(59.12)
for off,g,p in [(0,-14,1),(.183,-16,1.07),(.825,-13,.96)]:
    knock(69.51+off,g,p,.12)

# Tara draws breath at the return. No new line of dialogue.
breath=src(REF.parent/'tara/Tara.wav',0,.213)
put(fx,59.78,level(edge(speed(breath,.91),.018,.04),-32),-.09)

# The lantern sleeve slides up, hits its stop, then cloth catches fire.
t=time(.56)
scrape=noise(.56,(1400,4400))*(.5+.27*np.sin(105*t)+.22*np.cos(256*t))
scrape+=.19*np.sin(2*np.pi*(837*t+96*t*t))
put(fx,82.06,level(edge(scrape,.09,.14),-40),.2)
t=time(.14)
stop=(noise(.14,(570,4410))+.32*np.sin(2*np.pi*690*t))*np.exp(-t/.022)
put(fx,82.55,level(edge(stop,.002,.04),-33),.2)
for side in [-1,1]:
    d=3.23
    fire=level(noise(d,(65,390)),-34)+level(noise(d,(850,3900)),-45)
    fire*=np.interp(time(d),np.linspace(0,d,32),rng.uniform(.48,1.08,32))
    for j in rng.uniform(0,2.7,16):
        t=time(.07)
        spark=noise(.07,(550,8600))*np.exp(-t*rng.uniform(55,335))
        fire[n(j):n(j)+len(t)]+=edge(spark,.0005,.004)*rng.uniform(.018,.089)
    put(fx,82.63,edge(fire,.14,2.26),side*.68)
for start in [4.89,10.54,23.74,33.67,48.08,51.11,59.42,82.78]:
    impact(start,-16.5 if start in [33.67,59.42] else -20,1.85)
for at in [38.9,40.14,41.34,42.44,43.49,44.48,45.37,46.16,46.89,47.54,
           48.17,48.79,49.42,50.03,50.62,51.23,51.82,52.39,52.95,53.50,54.03]:
    loud=np.interp(at,[38,43,48,52,54],[-29,-24,-21,-23,-18])
    impact(at,loud,.33,1.23)
    impact(at+.212,loud-4,.27,1.59)

# A quiet bowed pedal underneath the source clips. The two confessions are dry.
def pedal(at,d,freq,points):
    t=time(d)
    a=env(d,points)
    for ch in range(2):
        phase=2*np.pi*((freq+.036*ch)*t+.044*np.sin(2.54*t))
        low=np.sin(phase)+.67*np.sin(phase*2.002)+.26*np.sin(phase*3)+.13*np.sin(phase*5.023)
        near=.33*np.sin(phase*2.12+.21*np.sin(1.45*t))
        score[n(at):n(at+d),ch]+=level(low+near,-34)*a
pedal(4.43,26.45,55,[(0,0),(2,.8),(6,.98),(9,.5),(13,1),(16,.54),(20,.97),(23,1.2),(26.45,0)])
pedal(33.68,20.98,51.91,[(0,0),(1,.82),(7,.64),(11,.9),(14,1.22),(18,.8),(20.62,1.19),(20.98,0)])
pedal(59.42,9.25,49,[(0,0),(.42,1.15),(3,.91),(6,.4),(9.25,0)])
pedal(74.47,7.83,55,[(0,0),(1,.44),(4.4,.61),(7.48,.95),(7.83,0)])

# Music sources are the three recordings selected by the creator.
# Reprise the sung note from the moment we first saw Maa.
def cue(key,at,offset,length,rate,lo,hi,gain,fade_in,fade_out,pan,wet=-13):
    sound=src(REF/(key+'.webm'),offset,length)
    sound=speed(sound,rate)
    sound=level(edge(filt(sound,(lo,hi)),fade_in,fade_out),gain)
    put(refs,at,sound,pan)
    space(refs,at,sound,wet,1.55)
film='_ANJdOqhsuk'
cry='NwUKAtNaBXA'
song='8jJTq6_hhTg'
cue(film,4.63,3.82,8.1,.79,45,1500,-31,.7,1.7,-.09)
cue(song,18.64,.14,4.79,1,85,6800,-28,.18,1.68,.06,-8)
cue(cry,23.43,.44,6.19,.872,140,2070,-33,.91,1.36,-.14)
cue(cry,33.75,11.38,5.28,.857,95,1570,-32,.48,1.28,.16)
cue(film,41.48,3.94,11.43,.89,48,1980,-31,.88,.74,-.07)
cue(cry,59.50,2.42,4.25,.78,130,1970,-32,.1,2.2,.12)
cue(song,74.49,.27,4.51,.87,90,2400,-35,.37,2.24,-.14,-10)
cue(film,78.51,7.12,4.4,1.16,70,980,-33,.6,.44,.09)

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
    sp.run(['ffmpeg','-loglevel','error','-y','-i',str(mix),'-b:a','256k','-metadata','title='+name.replace('-',' '),'-metadata','artist=Aakhri Taanka','-metadata','album=Part 2 • Audio review',str(mp3)],check=True)
    print(name,round(len(master)/S,2),'s',lu,'LUFS pre-master')
if __name__=='__main__':
    render('Aakhri-Taanka-2-Tara',score+refs)
