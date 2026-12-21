"""Shot list for the one-minute Narasimha reel (comic-book look), timed to the ElevenLabs "Aman" take 1 (55.9 s).
Times are seconds in the voiceover. Edit here, then rerun comic_stills.py / comic_clips.py / build_video.py."""

STYLE = ('Vintage Indian mythology comic book illustration, bold black ink linework, flat saturated gouache colours, halftone shading, '
         'dramatic poses, 1970s Amar Chitra Katha style. No text, no lettering, no speech bubbles. Vertical frame.')
KING = ('the demon king Hiranyakashipu, a huge muscular dark-skinned man with a thick black moustache and beard, a tall pointed golden Indian mukut crown with red jewels, '
        'gold earrings, a pearl necklace, a red silk shawl and a yellow dhoti')
BOY = 'little Prahlad, a small five year old Indian boy with short black hair, a red tilak on his forehead, a thin white sacred thread and a saffron dhoti'
LION = ('Narasimha, a muscular man with a real lion head, a thick orange mane, a tall golden mukut crown, gold necklace and armbands, a green silk waist cloth and sharp golden nails')
VISHNU = 'Lord Vishnu, a calm blue-skinned man with four arms holding a conch, a discus, a mace and a lotus, a tall golden crown, a yellow dhoti and a gentle smile'

# name, start, end, headline, picture prompt, motion prompt
SHOTS = [
 ('s01_cave', 0.00, 3.60, 'HE LOOKED EVERYWHERE',
  f'Night. {KING} strides angrily through a blue moonlit mountain cave holding a golden trident in one hand and a burning torch in the other, searching.',
  'The king strides forward through the cave, the torch flame flickers on the rock walls, his shawl sways and he turns his head, searching. The camera tracks him slowly.'),
 ('s02_peak', 3.60, 6.04, 'HE LOOKED EVERYWHERE',
  f'Wide view at night: tiny {KING} stands on a rocky mountain peak, silhouetted against an enormous sky full of stars and a giant moon, trident raised, the whole universe vast below him.',
  'Slow camera pull back, stars twinkle, thin clouds drift past the moon, the tiny king slowly turns his head looking in every direction.'),
 ('s03_vishnu', 6.04, 10.00, 'EARLIER',
  f'Wide shot of a grand palace hall: {VISHNU} stands perfectly still and calm, glowing softly. Far across the hall {KING} charges toward him with a raised trident, a long distance between them.',
  'The king charges forward angrily across the hall, Vishnu stays completely still and calm with a soft glow around him. Slow push in.'),
 ('s04_breath', 10.00, 14.84, 'EARLIER',
  f'Close-up of {KING} with his eyes closed taking one deep hard breath, a thin glowing golden thread of light flowing into his nostril, in an empty palace hall. Only golden sparkles remain where Vishnu stood.',
  'The thin golden thread of light flows slowly into the king as he breathes in, golden sparkles drift in the empty hall. Slow push in.'),
 ('s05_ring', 14.84, 18.56, 'NO WAY TO DIE',
  f'{KING} stands proud and arrogant in a palace hall, a glowing golden ring of light circling around his body like armour.',
  'The glowing golden ring slowly rotates around the king like armour, the king smirks proudly. Slow push in.'),
 ('s06_rings', 18.56, 22.24, 'NO WAY TO DIE',
  f'{KING} standing in the centre of the palace hall as three glowing golden rings of light close around his body like armour, bright golden sparks.',
  'Three golden rings spin and tighten around the king like armour, golden sparks fly, the king laughs with his head thrown back.'),
 ('s07_boy', 22.24, 26.90, 'THE PILLAR',
  f'Wide shot in a palace hall at dusk: towering {KING} stands on one side glaring down, and {BOY} stands calmly with folded hands several steps away from him, a carved stone pillar between them.',
  'Static camera, both characters stay fully in frame the whole time. The king throws back his head and laughs scornfully, then points at the pillar, his mouth moving as he mocks. The small boy stands calm, blinks slowly and keeps his hands folded. The lamp flames flicker.'),
 ('s08_punch', 26.90, 29.52, 'THE PILLAR',
  f'{KING} punches a carved stone pillar with his fist inside a palace hall at dusk, a crack of blinding golden light running up the pillar, dust falling. {BOY} watches calmly in the background.',
  'The king punches the stone pillar, dust falls, the crack widens and blinding golden light pours out. The boy stays calm. Camera shakes then pushes in.'),
 ('s09_emerge', 29.52, 33.36, 'NEITHER, NOR',
  f'{LION} bursts roaring out of a split stone pillar in a palace hall at dusk, blinding golden light behind him, stone debris flying.',
  'The pillar explodes apart, the lion-headed god steps out of the golden light roaring, his mane blowing, debris flying. Slow push in.'),
 ('s10_dusk', 33.36, 37.08, 'NEITHER, NOR',
  f'At a palace doorway at sunset, {LION} stands tall and majestic in the doorway, his chest heaving, while the defeated {KING} lies motionless on the stone threshold at his feet, golden dusk sky behind them, dramatic, no blood. The king\'s golden crown has rolled onto the floor.',
  'The golden sunset light glows, dust drifts, the lion-headed god holds still, his mane stirring in the breeze. Slow push in.'),
 ('s11_plea', 37.08, 41.50, 'THE ONE WISH',
  f'{BOY} kneeling with folded hands looking up pleading, and {LION} standing gently several steps away in warm golden light, palace doorway at dusk.',
  'The small boy looks up with folded hands, pleading, a tear on his cheek. The lion-headed god stands still and gentle, his mane stirring, warm golden light. Slow push in.'),
 ('s12_smile', 41.50, 45.72, 'THE ONE WISH',
  f'Close-up of {LION} smiling gently with kind eyes, one palm raised in blessing, soft golden light, small golden sparks of light rising upward.',
  'The lion-headed god smiles gently with kind eyes, raises his palm in blessing, small golden sparks of light rise upward. Slow push in.'),
 ('s13_heart', 45.72, 50.50, 'ONE BREATH AWAY',
  f'Close-up portrait of {KING} lying peacefully with his eyes closed and a serene face, a warm golden glow of light shining from inside his chest, a thin golden thread of light flowing into his heart, soft dusk light.',
  'The thin golden thread of light flows slowly into the chest and the glow inside the heart grows warmer and brighter. Slow push in.'),
 ('s14_end', 50.50, 55.92, 'ONE BREATH AWAY',
  f'Close-up of {BOY} with his eyes closed and a peaceful face, one hand pressed against his chest with the same warm golden glow under his palm, soft light.',
  'The boy breathes slowly and peacefully with closed eyes, the golden glow under his palm pulses gently. Slow push in.'),
]

# Hinglish subtitle cards: (start, end, text with **highlight**)
CARDS = [
 (0.00, 3.60, 'Hiranyakashipu ne Vishnu ko **poore brahmand** mein dhoondha,'),
 (3.64, 6.00, 'par **ek jagah** dekhna bhool gaya.'),
 (6.04, 8.56, 'Use apne bhai ki maut ka **badla** lena tha.'),
 (8.60, 10.88, 'Par woh sirf **bahar** dekhna jaanta tha,'),
 (10.92, 12.72, 'isliye Vishnu wahan **chhup** gaye,'),
 (12.80, 14.80, 'jahan usne kabhi **jhaanka** hi nahi.'),
 (14.84, 18.56, 'Use vardaan tha ki na **insaan** use maar sake, na **janwar**,'),
 (18.64, 20.32, 'na **din** mein, na **raat** mein,'),
 (20.40, 21.96, 'na **andar**, na **bahar**.'),
 (22.24, 24.32, '**Prahlad** ne kaha, Vishnu **har jagah** hain.'),
 (24.72, 27.36, 'Woh hanskar bola, "Toh is **khambhe** mein kyun nahi?"'),
 (27.40, 29.44, 'Aur khambhe par **mukka** maar diya.'),
 (29.52, 33.28, 'Usmein se **Narsimha** nikle, na insaan, na janwar.'),
 (33.36, 35.12, '**Shaam** ko, **chaukhat** par,'),
 (35.16, 37.04, 'unhone uska **ant** kar diya.'),
 (37.08, 40.40, 'Prahlad ne haath jodkar bas **ek vardaan** maanga:'),
 (40.48, 42.72, '"Mere pitaji ko **maaf** kar dijiye."'),
 (42.80, 45.68, 'Narsimha **muskuraye**, aur use **mukti** mil gayi.'),
 (45.72, 47.44, 'Par Vishnu the **kahaan**?'),
 (47.52, 51.52, 'Woh uski apni **saans** ke saath uske **dil** mein utar gaye the.'),
 (51.60, 53.76, 'Jise woh duniya bhar mein dhoondhta raha,'),
 (53.80, 55.92, 'woh bas ek **saans** door tha.'),
]

# If align_vo.py has measured the current voiceover, its times replace the hand-typed ones above.
import json as _j, os as _o
_f = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), 'timing.json')
if _o.path.exists(_f):
    _t = _j.load(open(_f))
    SHOTS = [(s[0], float(a), float(b)) + tuple(s[3:]) for s, (a, b) in zip(SHOTS, _t['shots'])]
    CARDS = [(float(a), float(b), c[2]) for c, (a, b) in zip(CARDS, _t['cards'])]
