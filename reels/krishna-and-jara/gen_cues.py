"""Subtitle cards and speaking turns for Krishna and Jara.

Writes html/cues.js (cues, turns, speech envelope), script/cues.json and
output/subtitles_hinglish.srt.

Card times: if audio/times.json exists (a list of card start times plus the
final end, measured on the voiceover take), those are used. Otherwise the
times are estimated from word counts so the animation can be built before the
take is locked. The speech envelope drives mouth movement; it comes from
audio/vo.mp3 when present, else from a synthetic pulse during each card.
"""
import json, pathlib, subprocess, math

P = pathlib.Path(__file__).resolve().parent
# (scene, role, card). One highlighted keyword per card.
CARDS = [
 (1, 'Jara', 'Prabhu, mere haathon aapko **baan** lag gaya'),
 (1, 'Jara', 'Aap mujhe **saza** kyun nahi de rahe?'),
 (1, 'Krishna', 'Jara, pehle **utho**'),
 (1, 'Krishna', 'Tumhein **darne** ki koi zaroorat nahi hai'),
 (2, 'Narrator', '**Bhagavat Puran** ke mutabik'),
 (2, 'Narrator', '**Balram ji** ke prasthaan ke baad'),
 (2, 'Narrator', 'Shri Krishna ek **peepal** ke neeche baith gaye'),
 (2, 'Narrator', 'Unka **baaya paanv** daahini jaangh par tha'),
 (2, 'Narrator', 'Paanv ka talwa **kamal** ki tarah laal tha'),
 (3, 'Narrator', 'Wahin **Jara** naam ka ek shikaari tha'),
 (3, 'Narrator', 'Door se use laga ki woh **hiran** ka chehra hai'),
 (3, 'Narrator', 'Uska **baan** seedha Krishna ke paanv mein laga'),
 (4, 'Narrator', 'Paas aakar Jara ne dekha, saamne toh **Bhagwan** hain'),
 (4, 'Narrator', 'Apne **chaar bhujaaon** waale roop mein'),
 (4, 'Narrator', 'Woh kaanpte hue **charnon** mein gir pada'),
 (4, 'Jara', '**Madhusudan**, mujhe maaf kar dijiye'),
 (4, 'Jara', 'Mujhse itni badi **bhool** kaise ho gayi?'),
 (5, 'Krishna', 'Jara, utho. **Daro mat**'),
 (5, 'Krishna', 'Jo hua, woh meri hi **ichchha** se hua'),
 (5, 'Krishna', 'Ab tum meri aagya se **Vaikunth** jaao'),
 (6, 'Narrator', 'Jara ne **teen baar** parikrama ki'),
 (6, 'Narrator', 'Unhein **pranaam** kiya aur Vaikunth chala gaya'),
 (6, 'Narrator', 'Kuch samay baad Krishna ne **aankhein** band ki'),
 (6, 'Narrator', 'Aur apne **dhaam** laut gaye'),
 (6, 'Narrator', 'Jara **saza** maangne aaya tha'),
 (6, 'Narrator', 'Krishna ne use apne hi **dhaam** mein jagah di'),
]
# Words actually spoken per card (estimate only; the subtitle trims a few).
SPOKEN = [7, 7, 3, 7, 4, 6, 9, 8, 8, 7, 12, 9, 10, 7, 8, 5, 7, 4, 9, 7, 8, 7, 10, 5, 5, 9]
TAIL = 3.0  # seconds after the last word

tf = P / 'audio/times.json'
if tf.exists():
    times = json.loads(tf.read_text())
else:
    times, t, prev = [], .4, None
    for (sc, role, _), n in zip(CARDS, SPOKEN):
        if prev is not None:
            t += .9 if sc != prev[0] else .55 if role != prev[1] else .25
        times.append(round(t, 2)); t += .42 * n + .5; prev = (sc, role)
    times.append(round(t + TAIL, 2))
assert len(times) == len(CARDS) + 1

cues = [dict(start=times[i], end=round(times[i + 1] - (.05 if i + 1 < len(CARDS) else 0), 2),
             text=c[2], role=c[1], scene=c[0]) for i, c in enumerate(CARDS)]
turns = []
for q in cues:
    if turns and turns[-1]['role'] == q['role']:
        turns[-1]['end'] = q['end']
    else:
        turns.append(dict(start=q['start'], end=q['end'], role=q['role']))
dur = times[-1]

vo = P / 'audio/vo.mp3'
if vo.exists():
    import numpy as np
    y = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(vo), '-ar', '48000', '-ac', '1', '-f', 'f32le', '-']), dtype='<f4')
    y = y[:len(y) // 1600 * 1600]
    env = np.sqrt(np.mean(y.reshape(-1, 1600) ** 2, axis=1))
    speech = np.minimum(1, env * 11).round(3).tolist()
else:
    speech = []
    for i in range(int(dur * 30) + 1):
        t = i / 30
        on = any(q['start'] + .1 < t < q['end'] - .3 for q in cues)
        speech.append(round(on * max(0, math.sin(t * 17) * .5 + math.sin(t * 7.3) * .4 + .3), 3))

(P / 'script').mkdir(exist_ok=True)
(P / 'script/cues.json').write_text(json.dumps(cues, ensure_ascii=False, indent=1))
(P / 'html/cues.js').write_text('const cues=' + json.dumps(cues, ensure_ascii=False) + ',turns=' + json.dumps(turns)
                                 + ',DURATION=' + json.dumps(dur) + ',speech=' + json.dumps(speech) + ';')
def ts(t):
    n = round(t * 1000); return f'00:{n // 60000:02}:{n // 1000 % 60:02},{n % 1000:03}'
(P / 'output').mkdir(exist_ok=True)
(P / 'output/subtitles_hinglish.srt').write_text(''.join(
    f"{j + 1}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text'].replace('**', '')}\n\n" for j, c in enumerate(cues)))
print(len(cues), 'cards', dur, 's', 'measured' if tf.exists() else 'estimated')
