import json,re,pathlib,subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile
P=pathlib.Path
s=P('script/SCRIPT.md').read_text()
cards=re.findall(r'^\d+\. `(.+?)`',s,re.M)
times=[0,2.6,5,6.9,9.7,11.85,15.6,19.9,22,24.2,26.5,29.1,31.5,34.3,37.4,40.6,44.3,47.2,49.5,51.5,53.7,57.4,59.5,61.9,63.8,68.7,73.1,77.8,81.9,84.3,87.5,90.3,93.9,97,99.45,101.8,104,106.2,108.9,111.25,113.25,116.1,118.7,122.7,126.55,128.8,131.35,133.6,136.6,140.35,143.6]
assert len(times)==len(cards)+1
cues=[dict(start=a,end=b,text=c) for a,b,c in zip(times,times[1:],cards)]
def ts(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
P('output/subtitles_hinglish.srt').write_text(''.join(f'{i+1}\n{ts(times[i])} --> {ts(times[i+1])}\n{c.replace("**","")}\n\n' for i,c in enumerate(cards)))
def dump(obj):return json.dumps(obj,ensure_ascii=False,indent=1)
P('script/cues.json').write_text(dump(cues))
turns=[.15,5.1,9.73,19.87,24.18,29.15,34.33,40.58,44.24,49.5,57.4,63.84,84.28,90.3,99.45,101.82,108.91,113.26,116.1,126.58,131.37,136.64,140.39,143.35]
seg=[dict(start=a,end=b,role=r) for a,b,r in zip(turns,turns[1:],re.findall('^(Raja|Matsya|Narrator):',s,re.M))]
P('audio/segments.json').write_text(dump(seg))
sr=48000
y=np.zeros(149*sr)
v=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i','audio/review-d4-v2/Full-dialogue.mp3','-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
y[:len(v)]=v
env=np.sqrt(np.mean(y.reshape(-1,1600)**2,axis=1))
P('html/cues.js').write_text('const cues='+dump(cues)+',turns='+dump(seg)+',speech='+json.dumps(np.minimum(1,env*11).round(3).tolist()))
rng=np.random.default_rng(8)
t=np.arange(len(y))/sr
def smooth(x):return .5-.5*np.cos(np.pi*np.clip(x,0,1))
def noise(lo,hi):
 a=signal.sosfilt(signal.butter(3,[lo,hi],btype='bandpass',fs=sr,output='sos'),rng.normal(size=len(y)))
 return a/a.std()
storm=smooth((t-108)/10)*smooth((144-t)/12)
end=smooth((t-142)/2)
y+=(noise(95,650)+.29*noise(800,3600))*(.002+.005*storm+.009*end)*(.69+.21*np.sin(2.4*t)+.1*np.sin(4.7*t))
y+=noise(2100,6500)*storm*.0024
for start,f in [(143.7,146.83),(144.08,220),(144.68,293.66),(145.43,330),(146.27,293.66)]:
 a=int(start*sr);u=t[a:]-start
 for h in range(1,7):
  y[a:]+=.047/h**1.6*np.sin(2*np.pi*h*f*u+.15*np.sin(25*u))*np.exp(-u*(1.05+.24*h))*smooth(u/.018)
wavfile.write('output/mix.wav',sr,(y*smooth((149-t)/1.12)*smooth(t/.08)).astype('float32'))
