"""Cut the six voice takes into lines and stitch them in script order.
Reads audio/review-d1/{Narrator,Brahma,Manu,Hiranyaksh,Varun,Varaha}.mp3, writes audio/vo_final.wav,
audio/review-d1/Full-dialogue.mp3 and audio/segments.json."""
import json, pathlib, subprocess
import numpy as np

P = pathlib.Path(__file__).resolve().parent
A = P / 'audio/review-d1'
SR = 48000
# seconds in each take where the next line's audio begins (end of the pause between lines)
CUTS = {
    'Narrator': [8.947, 16.573, 22.212, 28.560, 36.409, 41.683, 47.428, 52.895, 56.435],
    'Brahma': [8.622, 16.118, 23.063, 29.321, 35.657, 42.401],
    'Manu': [5.702, 12.539, 17.426],
    'Hiranyaksh': [6.405, 8.678, 15.676, 18.638],
    'Varun': [],
    'Varaha': [7.428],
}
ORDER = ['Manu', 'Brahma',                                                  # 1 the nose
         'Narrator', 'Manu', 'Brahma',                                      # 2 nowhere to live
         'Brahma', 'Narrator', 'Manu', 'Brahma', 'Narrator',                # 3 the dive
         'Narrator', 'Hiranyaksh', 'Varun', 'Hiranyaksh', 'Narrator',       # 4 looking for a fight
         'Narrator', 'Hiranyaksh', 'Narrator', 'Hiranyaksh',                # 5 in the way
         'Narrator', 'Varaha',                                              # 6 earth first
         'Brahma', 'Narrator', 'Hiranyaksh', 'Varaha', 'Narrator',          # 7 before sunset
         'Brahma', 'Manu', 'Brahma']                                        # 8 a place to live
# silence after the line with this index; every other turn gets 0.33 s
GAPS = {1: 1.5, 4: .8, 9: .9, 14: .9, 18: 1.0, 20: .9, 25: 1.2, 26: .6}


def load(path, *af):
    cmd = ['ffmpeg', '-v', 'error', '-i', str(path), *af, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-']
    return np.frombuffer(subprocess.check_output(cmd), dtype='<f4').copy()


def trim(x, floor=10 ** (-45 / 20), pad=.05):
    n = SR // 100
    rms = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n, n)])
    on = np.flatnonzero(rms > floor)
    a, b = max(0, on[0] * n - int(pad * SR)), min(len(x), (on[-1] + 1) * n + int(2 * pad * SR))
    y = x[a:b].copy()
    f = int(.01 * SR)
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    return y


def loudness(path):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(path), '-af', 'ebur128', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    return float(out.rsplit('I:', 1)[1].split('LUFS')[0])


lines = {}
for role, cuts in CUTS.items():
    x = load(A / f'{role}.mp3') * 10 ** ((-16 - loudness(A / f'{role}.mp3')) / 20)  # balance the voices
    edges = [0] + [int((c - .08) * SR) for c in cuts] + [len(x)]
    lines[role] = [trim(x[a:b]) for a, b in zip(edges, edges[1:])]
    assert len(lines[role]) == ORDER.count(role), role

parts, seg, t, seen = [np.zeros(int(.5 * SR))], [], .5, {r: 0 for r in CUTS}
for i, role in enumerate(ORDER):
    clip = lines[role][seen[role]]
    seen[role] += 1
    gap = GAPS.get(i, .33) if i < len(ORDER) - 1 else 2.0
    seg.append(dict(start=round(t, 3), end=round(t + len(clip) / SR, 3), role=role))
    parts += [clip, np.zeros(int(gap * SR))]
    t += (len(clip) + int(gap * SR)) / SR
y = np.concatenate(parts).astype('<f4')
(P / 'audio/segments.json').write_text(json.dumps(seg, indent=1) + '\n')

raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-']
m = subprocess.run(['ffmpeg', '-hide_banner', *raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json',
                    '-f', 'null', '-'], input=y.tobytes(), capture_output=True, check=True).stderr.decode()
m = json.JSONDecoder().raw_decode(m[m.rindex('{'):])[0]
norm = (f"loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
        f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
subprocess.run(['ffmpeg', '-v', 'error', '-y', *raw, '-af', norm, '-ar', str(SR), str(P / 'audio/vo_final.wav')],
               input=y.tobytes(), check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(P / 'audio/vo_final.wav'), '-b:a', '192k',
                str(A / 'Full-dialogue.mp3')], check=True)
print(f'{len(seg)} lines, {len(y) / SR:.1f} s')
for i, s in enumerate(seg):
    print(f"{i:2d} {s['role']:10s} {s['start']:7.2f} {s['end']:7.2f} {s['end'] - s['start']:5.2f}")
