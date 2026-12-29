"""The finished voice and its exact timing, made from the one ElevenLabs take (audio/shardul_take1.mp3, not in the repo).
Shortens three long pauses at the start and adds five longer breaths between scenes. No word is changed.
Writes audio/voice.wav, audio/timeline.json (read by skills/trend-reel/scripts/make.py) and script/subtitles_hinglish.srt.
Run with ComfyUI's Python: E:/AI/ComfyUI/venv/Scripts/python.exe make_voice.py"""
import json, pathlib, wave
import av, numpy as np

P = pathlib.Path(__file__).resolve().parent; SR, LEAD, HOLD, END = 48000, .3, 2.5, 87.1
PAUSES = [(2.64, -.3), (5.28, -.35), (8.39, -.3), (40.40, .2), (46.42, .3), (61.64, .5), (74.63, .4), (81.98, .4)]   # (middle of a pause in the take, seconds to add or take away)
CARDS = [   # one entry per line of reel.json: its subtitle cards as (time in the take, text). ** marks the highlight
    [(.0, 'Ravan jis Sita ko **Lanka** le gaya,')],
    [(3.08, 'woh **asli Sita** thi hi nahi.')],
    [(5.79, 'Yeh raaz **Lakshman** ko bhi pata nahi tha.')],
    [(8.86, 'Toh phir woh **kaun** thi?'), (10.47, 'Aur baad mein uska **kya hua**?')],
    [(12.44, 'Yeh kahani Valmiki Ramayan mein nahi,'), (15.10, '**Devi Bhagwat Puran** mein hai.')],
    [(17.30, 'Vanvaas mein **Agni Dev**,'), (18.98, 'ek **brahman** ban kar Ram ke paas aaye.')],
    [(21.44, 'Unhone kaha,'), (22.60, '“Sita ka **haran** hone waala hai.')],
    [(24.90, '**Asli Sita** ko mujhe de dijiye.'), (27.11, 'Samay aane par, main unhe **lauta dunga**.”')],
    [(29.85, 'Phir unhone bilkul Sita jaisi,'), (32.26, 'ek **Chhaya Sita** banayi.')],
    [(34.16, 'Ram ka **dil** bahut dukha,'), (36.32, 'par woh **maan gaye**.')],
    [(37.72, 'Aur yeh **raaz** unhone kisi ko nahi bataya.')],
    [(40.64, 'Ravan usi **Chhaya Sita** ko le gaya.')],
    [(43.24, 'Lanka ki **qaid**,'), (44.52, 'Sita ki jagah **usne** kaati.')],
    [(46.64, 'Yuddh ke baad,'), (47.86, '**agni pariksha** bhi Chhaya Sita ki hui.')],
    [(50.43, 'Aur usi waqt,'), (51.64, 'Agni Dev **asli Sita** ko wapas le aaye.')],
    [(54.47, 'Ram ko unki **Sita mil gayi**.')],
    [(56.86, 'Par Chhaya Sita **akeli** reh gayi.')],
    [(59.39, 'Usne poocha,'), (60.51, '“Ab main **kya karun**?”')],
    [(61.86, 'Ram aur Agni Dev ne kaha,'), (63.96, '“**Pushkar** jaakar tapasya karo.”')],
    [(65.93, 'Wahan usne **Shiv ji** se'), (67.65, '**paanch baar** ek hi vardaan maanga,'), (70.03, '“Mujhe **pati** dijiye.”')],
    [(71.52, 'Shiv ji muskuraye,'), (72.89, '“Tumhe **paanch pati** milenge.”')],
    [(74.82, 'Agle yug mein,'), (75.91, 'woh ek **yagya kund** se prakat hui.')],
    [(78.05, 'Is baar uska naam tha,'), (81.12, '**Draupadi**.')],
    [(82.21, 'Jise duniya ne sirf **chhaya** samjha,'), (85.05, 'uski bhi apni ek **kahani** thi.')],
]

rs = av.AudioResampler('flt', 'mono', SR)
with av.open(str(P / 'audio/shardul_take1.mp3')) as c: x = np.concatenate([a.to_ndarray().ravel() for f in [*c.decode(audio=0), None] for a in rs.resample(f)])
fade = int(.012 * SR); out, pos = [np.zeros(int(LEAD * SR))], 0
def piece(a, b):
    s = x[a:b].copy(); s[:fade] *= np.linspace(0, 1, fade); s[-fade:] *= np.linspace(1, 0, fade); return s
for t, g in PAUSES:
    a, b = int((t + min(g, 0) / 2) * SR), int((t - min(g, 0) / 2) * SR)      # a negative number cuts that much out of the middle of the pause
    assert np.sqrt((x[a:b + 480] ** 2).mean()) < .01, f'{t} is not a pause'
    out += [piece(pos, a), np.zeros(int(max(g, 0) * SR))]; pos = b
y = np.concatenate(out + [piece(pos, int(END * SR)), np.zeros(int(HOLD * SR))]); y *= .9 / np.abs(y).max()
with wave.open(str(P / 'audio/voice.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
at = lambda t: LEAD + t + sum(g for p, g in PAUSES if t > p)      # time in the take -> time in the reel

def split(text):      # [[word, highlighted], ...]; a comma right after a highlighted word stays with it
    o = []
    for k, part in enumerate(text.split('**')):
        for i, w in enumerate(part.split()):
            if i == 0 and k and o and not part[0].isspace() and not (text.split('**')[k - 1] or ' ')[-1].isspace(): o[-1][0] += w
            else: o.append([w, bool(k % 2)])
    return o

lines = json.loads((P / 'reel.json').read_text(encoding='utf-8'))['lines']; assert len(lines) == len(CARDS), (len(lines), len(CARDS)); L = []
for i, (l, cs) in enumerate(zip(lines, CARDS)):
    assert l['sub'] == ' '.join(t for _, t in cs), (i + 1, l['sub']); st = [at(t) for t, _ in cs]
    e = at(CARDS[i + 1][0][0]) - .3 if i + 1 < len(CARDS) else at(END)
    L.append(dict(start=round(st[0], 2), end=round(e, 2), cards=[dict(start=round(p, 2), end=round(q, 2), words=split(t)) for p, q, (_, t) in zip(st, st[1:] + [e], cs)]))
dur = round(len(y) / SR, 2); (P / 'audio/timeline.json').write_text(json.dumps(dict(voice='Shardul K (ElevenLabs)', duration=dur, lines=L), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
ts = lambda t: f'{int(t // 3600):02}:{int(t // 60 % 60):02}:{int(t % 60):02},{round(t % 1 * 1000) % 1000:03}'; C = [c for l in L for c in l['cards']]
(P / 'script/subtitles_hinglish.srt').write_text('\n'.join(f"{k}\n{ts(c['start'])} --> {ts(min(c['end'] + .5, C[k]['start'] if k < len(C) else 1e9))}\n{' '.join(w for w, _ in c['words'])}\n" for k, c in enumerate(C, 1)), encoding='utf-8')
S = [0.] + [l['start'] - .12 for l in L[1:]] + [dur]; print(f'{dur} s, {len(C)} cards; shots:', ' '.join(f's{i + 1:02} {q - p:.1f}' for i, (p, q) in enumerate(zip(S, S[1:]))))
