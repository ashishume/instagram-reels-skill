"""The finished voice and its exact timing, made on the Mac from the approved ElevenLabs take. Already done: the PC does not need this file.
Cuts "aadhi neend mein" (the sources say Jatayu was asleep, not half asleep), adds four longer breaths between scenes, evens out the level.
Reads audio/ranga_take1.mp3 (stays on the Mac), audio/words.json (word times in the take) and reel.json.
Writes audio/voice.wav, audio/timeline.json (read by skills/trend-reel/scripts/make.py) and script/subtitles_hinglish.srt."""
import json, pathlib, subprocess
import numpy as np

P = pathlib.Path(__file__).resolve().parent
SR, LEAD, HOLD = 48000, .3, 2.5
CUT = ((19.56, 19.72), (20.40, 20.54))                        # the words between these two quiet places go
BREATHS = [(12.24, .3), (47.86, .4), (59.36, .5), (76.80, .6)]  # (time in the take, seconds of silence to add)
# Every line of reel.json: its subtitle cards as (time in the take, text). ** marks the highlight.
CARDS = [
    [(.26, 'Sita ne kaha,'), (1.74, '“Tum Ravan ko **rok nahi** paoge.”')],
    [(4.18, 'Phir bhi ek **boodha pakshi**'), (6.02, 'akela **Ravan ke saamne** khada ho gaya.')],
    [(8.32, 'Use pata tha ki uski **jaan** ja sakti hai.'), (10.92, 'Toh phir woh **lada kyun**?')],
    [(12.48, 'Us pakshi ka naam **Jatayu** tha.'), (14.98, 'Woh Ram ke pita, **Raja Dasharath** ke dost the.')],
    [(18.34, 'Us din woh **ped par** the,'), (21.04, 'jab unhone **Sita ki pukaar** suni.')],
    [(23.22, 'Unhone Ravan se kaha,'), (24.76, '“Main **boodha** hoon, aur tum jawaan ho.')],
    [(27.32, 'Tumhare paas **rath** hai, **hathiyaar** hain.')],
    [(29.84, 'Par **mere dekhte hue**,'), (31.32, 'tum Sita ko **nahi le ja sakte**.”')],
    [(33.58, 'Phir **aasmaan** mein ladai hui.')],
    [(35.54, 'Jatayu ne Ravan ka **dhanush** tod diya,'), (37.80, 'aur uska **rath** bhi tod diya.')],
    [(39.56, 'Ravan **zameen par** aa gira.')],
    [(41.36, 'Par Jatayu ab **thak chuke** the.')],
    [(43.86, 'Ravan ne unke **pankh** kaat diye,'), (46.10, 'aur Sita ko lekar chala gaya.')],
    [(48.10, 'Jab **Ram** wahan pahunche,'), (49.58, 'toh unhe laga ki isi pakshi ne Sita ko **khaa liya** hai.')],
    [(53.00, 'Tab Jatayu ne **aakhri saanson** mein kaha,')],
    [(55.20, '“Sita ko **Ravan** le gaya hai,'), (58.16, '**dakshin** ki taraf.”')],
    [(59.70, 'Ram unhe **gale laga kar** ro pade.')],
    [(62.26, 'Unhone kaha ki Jatayu unke liye'), (64.76, '**pita Dasharath** jaise hain.')],
    [(66.58, 'Aur Ram ne **apne haathon se**'), (68.64, 'unka **antim sanskaar** kiya.')],
    [(70.74, 'Jatayu Sita ko **bacha nahi** paaye the.')],
    [(73.44, 'Par Ram ko **Ravan ka naam** unhone hi bataya tha.')],
    [(77.06, '**Jeetna** hamesha hamare haath mein nahi hota.')],
    [(80.26, 'Par **galat ke saamne** khade hona,'), (82.48, 'hamesha **hamare haath mein** hota hai.')],
]

x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(P / 'audio/ranga_take1.mp3'), '-ar', str(SR),
                                           '-ac', '1', '-f', 'f32le', '-']), dtype='<f4').copy()


def quiet(lo, hi, w=.012):  # the quietest moment between two times
    w = int(w * SR)
    at = range(int(lo * SR), int(hi * SR), 48)
    e = [float(np.sqrt(np.mean(x[i:i + w] ** 2))) for i in at]
    k = int(np.argmin(e))
    print(f'cut at {(at[k] + w // 2) / SR:.3f} s, level {20 * np.log10(e[k] + 1e-9):.0f} dB')
    return at[k] + w // 2


a, b = (quiet(*c) for c in CUT)
gaps = [(quiet(t - .2, t + .2, .03), g) for t, g in BREATHS]
words = json.loads((P / 'audio/words.json').read_text(encoding='utf-8'))
end = min(len(x), int((words[-1][2] + .25) * SR))


def at(t):  # time in the take -> time in the reel
    return LEAD + t - ((b - a) / SR if t * SR > b else 0) + sum(g for c, g in gaps if t * SR > c)


f = int(.012 * SR)
marks = sorted([(a, 'cut')] + [(c, g) for c, g in gaps])
out, pos = [np.zeros(int(LEAD * SR))], 0
for c, what in marks:
    s = x[pos:c].copy()
    s[:f] *= np.linspace(0, 1, f)
    s[-f:] *= np.linspace(1, 0, f)
    out.append(s)
    if what == 'cut':
        pos = b
    else:
        out.append(np.zeros(int(what * SR)))
        pos = c
s = x[pos:end].copy()
s[:f] *= np.linspace(0, 1, f)
s[-f * 6:] *= np.linspace(1, 0, f * 6)
y = np.concatenate(out + [s, np.zeros(int(HOLD * SR))]).astype('<f4')

raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-']
m = subprocess.run(['ffmpeg', '-hide_banner', *raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                   input=y.tobytes(), capture_output=True, check=True).stderr.decode()
m = json.JSONDecoder().raw_decode(m[m.rindex('{'):])[0]
norm = (f"loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
        f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
subprocess.run(['ffmpeg', '-v', 'error', '-y', *raw, '-af', norm, '-ar', str(SR), '-c:a', 'pcm_s16le', str(P / 'audio/voice.wav')], input=y.tobytes(), check=True)


def split(text):  # [[word, highlighted], ...]
    out, hl = [], False
    for k, part in enumerate(text.split('**')):
        for i, w in enumerate(part.split()):
            if i == 0 and k and out and not part[0].isspace() and not text.split('**')[k - 1][-1:].isspace() and text.split('**')[k - 1]:
                out[-1][0] += w
            else:
                out.append([w, hl])
        hl = not hl
    return out


J = json.loads((P / 'reel.json').read_text(encoding='utf-8'))
assert len(J['lines']) == len(CARDS)
starts, lines = [at(c[0][0]) for c in CARDS], []
last_word = {i: max(w[2] for w in words if w[1] < (CARDS[i + 1][0][0] if i + 1 < len(CARDS) else 1e9) - .001) for i in range(len(CARDS))}
for i, (l, cs) in enumerate(zip(J['lines'], CARDS)):
    joined = ' '.join(t for _, t in cs)
    assert l['sub'] == joined, (i + 1, l['sub'], joined)
    e = at(last_word[i])
    st = [at(t) for t, _ in cs]
    lines.append(dict(start=round(st[0], 2), end=round(e, 2),
                      cards=[dict(start=round(p, 2), end=round(q, 2), words=split(t)) for p, q, (_, t) in zip(st, st[1:] + [e], cs)]))
dur = round(len(y) / SR, 2)
(P / 'audio/timeline.json').write_text(json.dumps(dict(voice='Ranga (ElevenLabs)', duration=dur, lines=lines), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

ts = lambda t: f'{int(t // 3600):02}:{int(t // 60 % 60):02}:{int(t % 60):02},{int(round(t % 1 * 1000)) % 1000:03}'
C = [c for l in lines for c in l['cards']]
(P / 'script/subtitles_hinglish.srt').write_text('\n'.join(
    f"{k}\n{ts(c['start'])} --> {ts(min(c['end'] + .5, C[k]['start'] if k < len(C) else 1e9))}\n{' '.join(w for w, _ in c['words'])}\n" for k, c in enumerate(C, 1)), encoding='utf-8')
print(f'{dur} s, {len(C)} cards')
S = [0.] + [l['start'] - .12 for l in lines[1:]] + [dur]
print('shots:', ' '.join(f's{i + 1:02} {q - p:.1f}' for i, (p, q) in enumerate(zip(S, S[1:]))))
