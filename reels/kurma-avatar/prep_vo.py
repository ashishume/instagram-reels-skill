"""Cut the four voice takes into lines and stitch them in script order.
Reads audio/review-d4/{Narrator,Bali,Indra,Kurma}.mp3, writes audio/vo_final.wav,
audio/review-d4/Full-dialogue.mp3 and audio/segments.json."""
import json, pathlib, subprocess
import numpy as np

P = pathlib.Path(__file__).resolve().parent
A = P / 'audio/review-d4'
SR = 48000
# seconds in each take where the next line's audio begins (end of the pause between lines)
CUTS = {
    'Bali': [3.692, 7.436, 12.015, 14.680, 19.144, 21.543, 25.796, 29.704, 33.585, 36.503],
    'Indra': [5.347, 12.289, 17.562, 20.444, 24.018, 28.465, 32.171, 34.258],
    'Kurma': [6.364],
    'Narrator': [10.967, 23.134, 30.646, 40.143, 46.296],
}
ORDER = ['Bali', 'Indra', 'Bali',
         'Narrator', 'Bali', 'Indra', 'Bali', 'Indra', 'Bali', 'Indra', 'Bali', 'Indra', 'Bali',
         'Narrator', 'Bali', 'Indra', 'Narrator',
         'Indra', 'Kurma', 'Bali',
         'Narrator', 'Bali', 'Narrator', 'Indra', 'Bali',
         'Indra', 'Kurma', 'Narrator']
# silence after the line with this index; every other turn gets 0.33 s
GAPS = {2: .9, 12: .8, 16: 1.0, 17: .9, 19: .6, 24: .6, 26: 2.0}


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
    gap = GAPS.get(i, .33) if i < len(ORDER) - 1 else 1.5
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
    print(f"{i:2d} {s['role']:8s} {s['start']:7.2f} {s['end']:7.2f} {s['end'] - s['start']:5.2f}")
