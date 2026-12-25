"""Turn the approved take into the reel's voice track.
Adds a 0.5 s lead-in and three longer breaths the script asks for (after the courtyard falls silent,
before "Kuch nahi, Maa" and before the last sentence), then levels it to -14 LUFS.
Reads audio/vikas_take1.mp3, writes audio/vo_final.wav and audio/segments.json."""
import json, pathlib, subprocess
import numpy as np

P = pathlib.Path(__file__).resolve().parent
SR, LEAD = 48000, .5
BREATHS = [(45.80, .8), (71.88, .5), (72.92, .7)]  # (time in the take, seconds of silence to add)

x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(P / 'audio/vikas_take1.mp3'), '-ar', str(SR),
                                           '-ac', '1', '-f', 'f32le', '-']), dtype='<f4').copy()
w = int(.03 * SR)
parts, cuts, last = [np.zeros(int(LEAD * SR))], [], 0
fade = int(.02 * SR)
for t, gap in BREATHS:
    lo, hi = int((t - .22) * SR), int((t + .22) * SR)
    e = [np.sqrt(np.mean(x[i:i + w] ** 2)) for i in range(lo, hi, 240)]
    c = lo + 240 * int(np.argmin(e)) + w // 2  # quietest point near the pause
    a = x[last:c].copy()
    a[-fade:] *= np.linspace(1, 0, fade)
    if last:
        a[:fade] *= np.linspace(0, 1, fade)
    parts += [a, np.zeros(int(gap * SR))]
    cuts.append([round(c / SR, 3), gap])
    print(f'breath at {c / SR:.3f} s, level there {20 * np.log10(min(e) + 1e-9):.0f} dB')
    last = c
a = x[last:].copy()
a[:fade] *= np.linspace(0, 1, fade)
a[-fade * 3:] *= np.linspace(1, 0, fade * 3)
y = np.concatenate(parts + [a, np.zeros(int(.5 * SR))]).astype('<f4')
(P / 'audio/segments.json').write_text(json.dumps(dict(lead=LEAD, breaths=cuts, voice_end=round((len(y) / SR) - .5, 3)), indent=1) + '\n')
raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-']
m = subprocess.run(['ffmpeg', '-hide_banner', *raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                   input=y.tobytes(), capture_output=True, check=True).stderr.decode()
m = json.JSONDecoder().raw_decode(m[m.rindex('{'):])[0]
norm = (f"loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
        f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
subprocess.run(['ffmpeg', '-v', 'error', '-y', *raw, '-af', norm, '-ar', str(SR), str(P / 'audio/vo_final.wav')], input=y.tobytes(), check=True)
print('voice ends', len(y) / SR - .5, 'input', m['input_i'], 'LUFS')
