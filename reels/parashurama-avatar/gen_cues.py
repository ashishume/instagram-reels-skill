"""Subtitle cards. Start times are word timings in the take (ElevenLabs Scribe), shifted by the breaths in audio/segments.json.
Writes script/cues.json, html/cues.js and output/subtitles_hinglish.srt."""
import json, pathlib

P = pathlib.Path(__file__).resolve().parent
S = json.loads((P / 'audio/segments.json').read_text())
DUR = 82.6
CARDS = [
    (0.24, 'Maa ki **aankh** khuli,'), (1.84, 'toh unka sabse chhota **beta** ro raha tha.'),
    (5.10, 'Unhone poocha, “Beta, tum **ro kyun** rahe ho?”'), (8.55, 'Parashuram **chup** the.'),
    (10.24, 'Woh Maa ko **sach** kaise bataate?'),
    (12.40, 'Us din Maa Renuka **Ganga** se paani lene gayi thin.'), (15.81, 'Wahan **Gandharvon ke raja** ko dekhkar'),
    (18.08, 'unka **mann** kuch pal ke liye bhatak gaya,'), (20.40, 'aur **yagya ka samay** nikal gaya.'),
    (22.31, 'Unke pati, rishi **Jamadagni**, sab samajh gaye.'), (25.68, '**Gusse** mein unhone apne beton se kaha,'),
    (27.88, '“Apni **maa** ko maar do.”'), (29.67, 'Bade beton ne yeh aadesh **nahi maana**.'),
    (32.00, 'Tab unhone **Parashuram** se kaha,'), (33.81, '“Apni maa ko bhi maaro, aur apne **bhaaiyon** ko bhi.”'),
    (36.80, 'Parashuram apne pita ke **tap ki shakti** jaante the.'), (40.40, 'Unhone **aadesh** maan liya,'),
    (42.16, 'aur ek hi pal mein poora aangan **shaant** ho gaya.'),
    (45.84, 'Pita khush hue aur bole, “**Jo chaaho**, maang lo.”'), (49.52, '“Meri maa aur mere bhaai phir se **jee uthein**.'),
    (53.68, 'Aur unhe kabhi yaad na aaye ki unhe **maine** maara tha.”'),
    (57.04, 'Agle hi pal sab aise **uth gaye**,'), (59.09, 'jaise gehri **neend** se jaage hon.'),
    (61.20, 'Maa ko **kuch yaad nahi** tha.'), (62.96, 'Par Parashuram ko **sab yaad tha**.'),
    (65.28, 'Isliye jab **Maa** ne poocha,'), (67.00, '“Beta, tum **ro kyun** rahe ho?”'),
    (69.03, 'toh unhone **aansu** ponchhe, aur muskura kar kaha,'), (71.91, '“**Kuch nahi**, Maa.'),
    (72.96, 'Aap bahut der se **so rahi** thin.”'),
]


def at(t):
    return t + S['lead'] + sum(g for c, g in S['breaths'] if t > c - .03)


cues = [dict(start=round(max(0, at(t) - .05), 2), text=x) for t, x in CARDS]
for a, b in zip(cues, cues[1:]):
    a['end'] = b['start']
cues[17]['end'] = round(at(45.77) + .45, 2)  # the silent courtyard stays free of text for a moment
cues[-1]['end'] = round(S['voice_end'] + 1.2, 2)
print(len(cues), 'cards, shortest', min((round(c['end'] - c['start'], 2), c['text']) for c in cues))
dump = lambda o: json.dumps(o, ensure_ascii=False, indent=1)
(P / 'script/cues.json').write_text(dump(cues) + '\n')
(P / 'html/cues.js').write_text(f'const DUR={DUR},LEAD={S["lead"]},BREATHS={json.dumps(S["breaths"])},cues={dump(cues)}\n')


def ts(t):
    n = round(t * 1000)
    return f'00:{n // 60000:02}:{n // 1000 % 60:02},{n % 1000:03}'


(P / 'output').mkdir(exist_ok=True)
(P / 'output/subtitles_hinglish.srt').write_text(''.join(
    f"{i + 1}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text'].replace('**', '')}\n\n" for i, c in enumerate(cues)))
