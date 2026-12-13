# Take 1 -> audio/vo_final.wav: cap long pauses, keep a few longer chapter breaths, 0.5 s lead-in, gentle atempo.
# Writes audio/timemap.json (take-1 time -> final time) for placing phrases.
import json, subprocess, sys, os, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000; TEMPO = 1.05; CAP = 0.42; LEAD = 0.5
src = f"{HERE}/audio/take1.mp3"
raw = subprocess.run(["ffmpeg","-v","error","-i",src,"-ar",str(SR),"-ac","1","-f","f32le","-"],capture_output=True).stdout
a = np.frombuffer(raw, np.float32)
log = subprocess.run(["ffmpeg","-hide_banner","-i",src,"-af","silencedetect=noise=-40dB:d=0.17","-f","null","-"],capture_output=True,text=True).stderr
sil = []
for line in log.splitlines():
    if "silence_end" in line:
        p = line.split(); e = float(p[4]); d = float(p[7]); sil.append((e-d, e))
# chapter breaths (take-1 times of the gap ends): before Golconda, before "wapas India", before the verdict, before the ask
LONG = {13.72: 0.7, 98.2: 0.75, 120.28: 0.65, 129.22: 0.5}
pieces, tmap, cur, out_t = [], [], 0.0, LEAD
for s, e in sil:
    if e >= len(a)/SR - 0.01: e = len(a)/SR
    keep = next((v for k, v in LONG.items() if abs(k - e) < 0.45), CAP)
    pieces.append(a[int(cur*SR):int(s*SR)]); tmap.append([cur, out_t]); out_t += s - cur
    gap = min(e - s, keep)
    pieces.append(np.zeros(int(gap*SR), np.float32)); out_t += gap; cur = e
pieces.append(a[int(cur*SR):]); tmap.append([cur, out_t])
y = np.concatenate([np.zeros(int(LEAD*SR), np.float32)] + pieces)
tmp = f"{HERE}/audio/_tight.f32"; y.tofile(tmp)
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i",tmp,"-af",f"atempo={TEMPO},apad=pad_dur=0.8","-ar",str(SR),"-c:a","pcm_s16le",f"{HERE}/audio/vo_final.wav"],check=True)
os.remove(tmp)
json.dump({"tempo": TEMPO, "lead": LEAD, "map": tmap}, open(f"{HERE}/audio/timemap.json","w"))
print("silences", len(sil), "final", round(len(y)/SR/TEMPO, 2))
