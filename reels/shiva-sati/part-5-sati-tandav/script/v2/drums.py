"""Tandav music on an exact beat. Drums and horn are real recordings (Mixkit 2780, 559, 2785); the temple bell, manjira and tanpura are calculated.
drums.py out.wav bars [--calm] : 4 beats a bar at BPM, bar 1 starts at 0"""
import sys, wave, numpy as np, av, scipy.signal as ss
SR=48000; BPM=104.; B=60/BPM; FX='E:/github/instagram-reels-skill/reels/bhangarh-fort/audio/fx/'; rng=np.random.default_rng(9)
def load(f):
    with av.open(FX+f) as c: r=av.AudioResampler('fltp','stereo',SR); return np.concatenate([g.to_ndarray() for q in c.decode(audio=0) for g in r.resample(q)],1).T.astype(float)
filt=lambda x,f,k,o=2: ss.sosfiltfilt(ss.butter(o,f,k,fs=SR,output='sos'),x,axis=0)
def pitch(x,r): n=int(len(x)/r); i=np.arange(n)*r; return np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
def env(x,d,a=.001): n=min(len(x),int(d*SR)); x=x[:n].copy(); t=np.arange(n)/SR; x*=np.exp(-t*3.2/d)[:,None]; k=int(a*SR); x[:k]*=np.linspace(0,1,k)[:,None]; f=min(n//4,int(.02*SR)); x[-f:]*=np.linspace(1,0,f)[:,None]; return x/abs(x).max()
W=load('2780.mp3'); D=load('559.mp3'); H=load('2785.mp3')
def on(x,a,b):                                    # the exact start of the hit between a and b seconds
    m=abs(x[int(a*SR):int(b*SR)]).max(1); e=np.sqrt(np.convolve(m**2,np.ones(96)/96,'same')); d=np.diff(np.maximum.accumulate(e)); i=int(np.argmax(e>e.max()*.35)); return int(a*SR)+max(0,i-120)
hit=W[on(W,1.33,1.62):]; h2=W[on(W,1.02,1.16):][:int(.17*SR)]; h3=W[on(W,.82,.92):][:int(.16*SR)]; boom=D[on(D,0,.12):]
def click(f,d): n=int(d*SR); x=filt(rng.normal(size=(n,1)),[f*.6,min(f*1.7,20000)],'bandpass'); return np.repeat(x*np.exp(-np.arange(n)/SR*4/d)[:,None],2,1)
def skin(src,r,d,bright,f=2600):                  # a hit, tuned, with the crack of the stick that the recording has lost
    x=env(pitch(src,r),d); c=click(f,.03); x[:len(c)]+=c/abs(c).max()*bright; return x/abs(x).max()
BOOM=lambda: (lambda x:x/abs(x).max())(np.pad(env(pitch(boom,1.),2.6),((0,0),(0,0)))+np.pad(env(pitch(hit,.8),1.1),((0,max(0,int(min(len(boom),2.6*SR))-int(min(len(pitch(hit,.8)),1.1*SR)))),(0,0)))[:int(min(len(boom),2.6*SR))]*.9)
DHA=lambda: skin(hit,rng.uniform(1.02,1.07),.42,.22); GE=lambda: skin(h2,rng.uniform(1.1,1.18),.16,.12); NA=lambda: skin([h2,h3][rng.integers(2)],rng.uniform(2.3,2.5),.11,.5,3400); TI=lambda: skin(h3,rng.uniform(2.9,3.2),.07,.6,4300)
def bell(f,d):
    t=np.arange(int(d*SR))/SR; x=sum(a*np.exp(-t*k/d)*np.sin(2*np.pi*f*r*t+p) for r,a,k,p in ((.5,.35,3,0),(1,1,4,1),(1.003,.6,4,2),(1.19,.4,5,3),(1.5,.3,6,.5),(2.0,.5,7,1.5),(2.74,.35,9,2.2),(3.76,.2,12,.7),(5.1,.12,16,1.1))); x*=np.minimum(1,t/.002); return np.stack([x,np.roll(x,37)],1)/abs(x).max()
def pluck(f,d):
    n=int(d*SR); p=int(SR/f); e=np.zeros(n); e[:p]=filt(rng.normal(size=(p,1)),5000,'lowpass',1)[:,0]; x=ss.lfilter([1],np.r_[1,np.zeros(p-1),-.4985,-.4985],e); x=filt(x[:,None],[60,6000],'bandpass',1)[:,0]; t=np.arange(n)/SR; x*=np.minimum(1,t/.004)*np.minimum(1,(d-t)/.3); return np.stack([x,np.roll(x,211)],1)/abs(x).max()
def make(bars,calm=False,horn=True,stop=True):
    N=int((bars*4*B+3)*SR); dry=np.zeros((N,2)); amb=np.zeros((N,2)); marks=[]
    def put(x,beat,db,pan=0.,wet=.25,human=True):
        t=beat*B+(rng.normal(0,.0035) if human else 0); i=max(0,int(t*SR)); v=10**((db+(rng.normal(0,.7) if human else 0))/20); x=x[:N-i]*v*np.array([1-max(0,pan),1+min(0,pan)]); dry[i:i+len(x)]+=x; amb[i:i+len(x)]+=x*wet
    TK=[(0,'D',0),(.5,'N',-7),(.75,'T',-10),(1,'N',-5),(1.5,'G',-5),(1.75,'N',-8),(2,'D',-2),(2.5,'T',-9),(2.75,'N',-7),(3,'N',-5),(3.25,'T',-9),(3.5,'G',-5),(3.75,'N',-7)]
    FILL=[(0,'D',0),(.5,'N',-5),(1,'D',-2),(1.5,'N',-5),(2,'D',-1),(2.25,'N',-6),(2.5,'D',-2),(2.75,'N',-5),(3,'D',0),(3.25,'D',-3),(3.5,'D',-1),(3.75,'D',0)]
    K=dict(D=(DHA,0,-.1),G=(GE,-3,-.25),N=(NA,-3,.3),T=(TI,-6,.4))
    for b in range(bars):
        z=b*4; up=min(1,b/max(1,bars-1)); q=-7 if calm else -2.5*(1-up)
        put(BOOM(),z,-4+q,0,.35,False); marks.append(z*B)
        if not calm or b%2: put(BOOM(),z+2,-7+q,0,.3,False); marks.append((z+2)*B)
        for o,k,d in (FILL if (b%4==3 and not calm) else TK):
            if calm and k in 'T': continue
            f,db,pan=K[k]; put(f(),z+o,db+d+q,pan)
        for o in ((0,2) if calm else (0,1,2,3)): put(bell(2350,.5),z+o+(0 if calm else .5),-24+q/2,.45,.5)       # manjira
        if b%2==0: put(bell(196*1.5,3.4),z,-17+q/2,-.35,.7,False)
        if not calm and b%2:                                     # damaru: a quick, even rattle that grows into the next bar
            for i in range(12): put(TI(),z+3+i/12,-17+i*.55+q,.5*(-1)**i,.3)
    for b in range(bars*2):                                      # tanpura: Pa Sa Sa sa, under everything
        for i,f in enumerate((98*.75*2,196,196.4,98)): put(pluck(f,3.2),b*2+i*.5,-21,(-.4,.2,.4,0)[i],.4)
    if horn: x=filt(H[int(.0*SR):int(4.2*SR)],[90,3000],'bandpass'); x=x/abs(x).max(); k=int(1.5*SR); x[-k:]*=np.linspace(1,0,k)[:,None]**2; put(x,0,-13,0,.6,False)
    if stop: put(BOOM(),bars*4,1,0,.5,False); put(DHA(),bars*4,-3,0,.4,False); put(bell(196,3.),bars*4,-14,0,.7,False); marks.append(bars*4*B)
    n=int(1.9*SR); ir=rng.normal(size=(n,2))*np.exp(-np.arange(n)/SR*3.6)[:,None]; ir=filt(ir,[180,5200],'bandpass',1); ir/=np.sqrt((ir**2).sum(0)); wet=np.stack([ss.fftconvolve(amb[:,c],ir[:,c])[:N] for c in (0,1)],1)
    x=filt(dry+wet*.8,38,'highpass'); x-=.62*filt(x,85,'lowpass',1); x+=.9*filt(x,[180,900],'bandpass',1)+1.1*filt(x,1800,'highpass',1); x/=np.sqrt((x[:int(bars*4*B*SR)]**2).mean()); x=np.tanh(x*.17*1.6)/1.6; x*=.89/abs(x).max(); return x,[round(m,3) for m in marks]
def save(f,x):
    with wave.open(f,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
if __name__=='__main__':
    x,m=make(int(sys.argv[2]),'--calm' in sys.argv,'--nohorn' not in sys.argv,'--nostop' not in sys.argv); save(sys.argv[1],x); print(sys.argv[1],round(len(x)/SR,2),'s, beat',round(B,4),'big hits',m)
