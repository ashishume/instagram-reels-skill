from pathlib import Path
import numpy as np, soundfile as sf,json
from scipy.signal import sosfilt,butter
root=Path(__file__).resolve().parent
out=root/'output'
events=json.loads((out/'events.json').read_text())
v,s=sf.read(root/'audio/vo_final.wav')
assert s==48000
n=round(s*events['dur'])
rng=np.random.default_rng(924)
def noise(n,f):
 return sosfilt(butter(2,f,fs=s,output='sos'),rng.normal(size=n))
a=noise(n,900)*.00065
v=np.tanh(v*.20/np.std(v))*.83
a[:min(n,len(v))]+=v[:n]
for e in events['ev']:
 kind=e['type']
 f,tau,amp={'stamp':(430,.032,.22),'slap':(1400,.024,.155),'snip':(3000,.011,.095),'pin':(1700,.009,.08),'pop':(320,.018,.12),'tear':(2200,.065,.08)}[kind]
 t=np.arange(round(.32*s))/s
 x=noise(len(t),f)
 if kind=='tear':x*=.5+.5*np.sin(t*230)
 x=x/max(abs(x))*np.exp(-t/tau)*amp
 if kind in ['stamp','slap','pop']:x+=amp*.55*np.sin(650*t)*np.exp(-t/.021)
 if kind=='snip':x+=np.roll(x,1640)*.72
 i=round(e['t']*s)
 a[i:i+len(x)]+=x[:len(a)-i]
sf.write(out/'mix.wav',np.tanh(a),s,subtype='PCM_24')
