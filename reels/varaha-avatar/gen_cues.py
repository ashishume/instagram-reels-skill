"""Subtitle cards and lip-sync data from the approved voice track.
Card starts are spread over each line by length, then snapped to the nearest pause in audio/vo_final.wav.
Writes script/cues.json, html/cues.js and output/subtitles_hinglish.srt."""
import json, pathlib, re, subprocess
import numpy as np

P = pathlib.Path(__file__).resolve().parent
SEG = json.loads((P / 'audio/segments.json').read_text())
END = 165.6  # last frame of the reel
CARDS = [
    ['Pitashri, aapki **naak** se', 'ye chhota sa **suar** kaise nikal aaya?'],
    ['Main khud **hairaan** hoon, Manu.', 'Abhi toh ye **angoothe** jitna tha,', 'aur dekho, ab **haathi** jitna ho gaya!'],
    ['**Bhagavat Puran** ke mutabik,', 'Brahma ji ne Manu ko **praja** badhaane', 'aur dharti par **raaj** karne ka aadesh diya.'],
    ['Par Pitashri, meri praja **rahegi kahaan**?', 'Dharti toh **paani** mein doobi padi hai.'],
    ['Main **srishti** banaane mein laga raha,', 'aur dharti doob gayi. Ab use **kaun** nikaalega?'],
    ['Ye koi **saadharan** janwar nahi lagta.', 'Kahin ye swayam **Bhagwan Vishnu** toh nahi?'],
    ['Haan, ye Vishnu hi the, **Varaha avatar** mein.', 'Woh garje aur seedha **paani** mein kood gaye.'],
    ['Itne gehre paani mein', 'woh **dharti** ko dhoondhenge kaise?'],
    ['Isiliye toh unhone **suar** ka roop liya hai, Manu.', 'Woh **soongh** kar dhoondh lenge.'],
    ['Par usi samundar mein', 'ek **asur** ladne ke liye kisi ko dhoondh raha tha.'],
    ['Diti ka beta **Hiranyaksh**', 'kandhe par **gada** liye', 'ladaai **dhoondhta** phir raha tha.'],
    ['Varun dev, uthaiye **shastra**', 'aur mujhse **yudh** kijiye!'],
    ['Maine ab **ladna** chhod diya hai, beta.', 'Tumhari takkar ke bas **Vishnu** hain.', 'Unse milo, **ghamand** utar jaayega.'],
    ['**Kahaan** milega woh Vishnu?'],
    ['**Narad muni** ne use raasta bata diya.', 'Par use nahi pata tha', 'ki uska ant ek **thappad** se hoga.'],
    ['Tal par Bhagwan ne **dharti** ko dhoondha', 'aur apne **daanton** par utha liya.'],
    ['Ruk ja, **janwar**!', 'Ye dharti hum rasatal waalon ki **amaanat** hai.', 'Tu ise **le nahi jaa** sakta!'],
    ['Dharti **dari** hui thi.', 'Isliye Bhagwan **bina kuch kahe** upar uthte gaye.'],
    ['Bhaag raha hai, **darpok**?'],
    ['Upar aakar unhone pehle dharti ko', '**paani** par tika diya.', 'Phir woh **mude**.'],
    ['Haan, hum **jungle ke janwar** hain.', 'Aur hum tum jaise **shikari kutton** ko hi dhoondhte hain.'],
    ['Prabhu, ise aur mat **khilaaiye**.', '**Sandhya** se pehle iska ant kijiye,', '**andhera** iske kaam aayega.'],
    ['Tabhi Bhagwan ki **gada** haath se chhoot gayi.'],
    ['Utha le apni **gada**.', '**Nihatte** par main vaar nahi karta.'],
    ['Asur hokar bhi tum **dharm** jaante ho.', 'Par tumhara **samay** poora hua.'],
    ['**Sudarshan** ne uski saari maaya kaat di,', 'aur Bhagwan ne kaan ke neeche', 'bas ek **thappad** maara.'],
    ['Aisi **maut** kise milti hai?', 'Bhagwan ka **chehra** dekhte hue usne praan chhode.'],
    ['Pitashri, ab meri praja ko', 'rehne ki **jagah** mil gayi.'],
    ['Haan, Manu.', 'Jo meri naak se **angoothe jitna** nikla tha,', 'wahi aaj **poori dharti** utha laaya.'],
]
assert len(CARDS) == len(SEG)

SR = 48000
y = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(P / 'audio/vo_final.wav'), '-ar', str(SR),
                                           '-ac', '1', '-f', 'f32le', '-']), dtype='<f4')
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(P / 'audio/vo_final.wav'), '-af', 'silencedetect=noise=-38dB:d=0.15',
                      '-f', 'null', '-'], capture_output=True, text=True).stderr
starts = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', log)]
ends = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', log)]
speech_on = np.array(ends)  # moments speech resumes after a pause

cues = []
for s, cards in zip(SEG, CARDS):
    a, b = s['start'], s['end']
    w = np.array([len(re.sub(r'\*', '', c)) for c in cards], float)
    t = a
    for i, card in enumerate(cards):
        if i:
            guess = a + (b - a) * w[:i].sum() / w.sum()
            near = speech_on[(speech_on > a + .3) & (speech_on < b - .3)]
            if len(near):
                j = np.abs(near - guess).argmin()
                if abs(near[j] - guess) < .9 and near[j] > t + .8:
                    guess = near[j]
            t = guess
        cues.append(dict(start=round(max(0, t - .05), 2), text=card))
seg_end = []
for s, cards in zip(SEG, CARDS):
    seg_end += [s['end']] * len(cards)
for i, c in enumerate(cues):
    c['end'] = cues[i + 1]['start'] if i + 1 < len(cues) else END - .2
    if i + 1 < len(cues) and cues[i + 1]['start'] - seg_end[i] >= 1.5:  # a held pause stays free of text
        c['end'] = round(seg_end[i] + .5, 2)
short = [(c['text'], round(c['end'] - c['start'], 2)) for c in cues if c['end'] - c['start'] < 1.2]
print(len(cues), 'cards; short:', short)
for c in cues: print(f"{c['start']:7.2f} {c['end']:7.2f}  {c['text']}")

dump = lambda o: json.dumps(o, ensure_ascii=False, indent=1)
(P / 'script/cues.json').write_text(dump(cues) + '\n')
env = np.sqrt(np.mean(y[:len(y) // 1600 * 1600].reshape(-1, 1600) ** 2, axis=1))
(P / 'html/cues.js').write_text('const cues=' + dump(cues) + ',turns=' + dump(SEG) + ',speech=' +
                                json.dumps(np.minimum(1, env * 9).round(3).tolist()) + '\n')


def ts(t):
    n = round(t * 1000)
    return f'00:{n // 60000:02}:{n // 1000 % 60:02},{n % 1000:03}'


(P / 'output').mkdir(exist_ok=True)
(P / 'output/subtitles_hinglish.srt').write_text(''.join(
    f"{i + 1}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text'].replace('**', '')}\n\n" for i, c in enumerate(cues)))
