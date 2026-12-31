"""Monster Under the Bed: a 12-second 3D-cartoon story, no voice. Free, on this PC. Uses the tools of ../full-volume/story.py.
  python story.py design [seed ...]       the two characters in their room, with Z-Image -> output/pic/design_<seed>.png
  python story.py pictures [shot[=seed]]  start pictures with FLUX.2 Klein               -> output/pic/<shot>.png
  python story.py clips [shot[=seed]]     MiniMax H3                                     -> output/clip/<shot>_<seed>.mp4
  python story.py music [seed]            the tune, with H3's sound part                 -> output/clip/music_<seed>.mp4
"""
import importlib.util as iu, shutil, sys, time
from pathlib import Path
P = Path(__file__).resolve().parent; OUT = P / 'output'
for d in ('pic', 'clip'): (OUT / d).mkdir(parents=True, exist_ok=True)
sp = iu.spec_from_file_location('fv', P.parent / 'full-volume/story.py'); fv = iu.module_from_spec(sp); sp.loader.exec_module(fv); fv.OUT = OUT; mk, gs, h3 = fv.mk, fv.gs, fv.h3

LOOK = ('Stylized 3D animated feature film look, exaggerated appealing proportions, large expressive eyes, smooth stylized skin, rich detailed fur, high-end 3D render, vertical frame. '
        'Night, but clearly readable: soft blue moonlight from the window, gentle warm rim light. No text, no letters, no logos. ')
GIRL = 'a small 6 year old girl with freckles, short messy ginger hair and turquoise pyjamas with little white stars'
MONSTER = 'a huge, round, shaggy monster with long mustard-yellow and brown striped fur, big floppy moose-like ears, one tiny crooked horn, big round amber eyes, a wide mouth with two small blunt lower teeth and large soft paws'
ROOM = "a cosy child's bedroom with a wooden bed, a patchwork quilt, a round window with the full moon, toys on a shelf and a small moon-shaped night light on the bedside table"
DESIGN = f'In {ROOM}: {GIRL} sits upright in the bed on the left, holding a small brown teddy bear, and looks up at {MONSTER}, who stands right beside the bed on the right, so tall that his ears nearly touch the ceiling. Both full body and clearly visible.'
D = 'design_1'; G = 'the same girl as in the reference picture (freckles, messy ginger hair, turquoise pyjamas with white stars)'
CAT = 'a tiny fluffy charcoal-grey kitten with a white chest, white whiskers, big pointed ears and huge round amber eyes'
PIC = {   # name: (reference pictures, words)
 's1_eyes': ([D], 'The same bedroom at night, camera on the floor looking straight at the long side of the same wooden bed. The patchwork quilt hangs down a little, below it the wide dark gap under the bed. In the darkness under the bed two big round glowing amber eyes stare at the camera. Nobody else is in the picture, the bed above is only partly visible. Wooden floor, rug, one small toy car, blue moonlight.'),
 's1_dark': (['s1_eyes'], 'The same picture, everything unchanged. Only the two glowing eyes are gone: under the bed there is only darkness.'),
 's2_scared': ([D], f'Close-up of {G} alone, sitting in her bed, terrified: she holds the patchwork quilt up to her chin with both hands, eyes huge and wide open, eyebrows raised, mouth pressed into a wobbly line, looking down towards the floor. The round moon window behind her. No monster, no animal, nobody else.'),
 's3_paw': (['s1_dark', 'ref_cat'], 'The picture of the first reference, same bed, same floor. Out of the black darkness under the bed one slim front leg of the grey kitten of the second reference picture reaches flat over the wooden floor: a small, round, soft cat paw with short smooth grey fur and four small thin curved claws stretched out, touching the floorboards. Clearly the paw of a house cat, slim leg, low, close to the floor. Only the leg is visible, the kitten itself is hidden in the black darkness. A long thin shadow of the paw in the moonlight, a little spooky.'),
 's4_shadow': (['s4_shadow_3'], 'The same picture, everything unchanged. Only the hand of the shadow changes: the five fingers become one round, soft, closed cat paw like a mitten, with four very short claws. A shadow of a cat paw, not of a human hand.'),
 's5_peek': (['ref_girl'], 'The same girl lies on her tummy on the wooden bedroom floor at night and looks under her bed straight into the camera, which is under the bed: her face is close, near the floor, eyes wide with fear, eyebrows raised, lips pressed together. In both hands in front of her chin she holds one yellow flashlight, switched off. The dark wooden edge of the bed runs across the top of the picture, soft blue moonlit room behind her. Exactly one flashlight. No quilt.'),
 's6_kitten': (['ref_cat'], 'The same tiny fluffy grey kitten with white chest, white whiskers and huge round amber eyes, close-up, crouches on a wooden floor deep under a bed, front paws together, head a little tilted, looks innocently into the camera. The dark wooden underside of the bed is close above its ears. The round warm beam of a flashlight lights only the kitten, everything around it is black darkness. A little dust and one lost sock beside it. No window, no moon, no quilt.'),
 's8_cuddle': (['s8_raw'], 'The same picture, everything unchanged. Only remove the small toy car and the wooden bedpost at the right and lower edge: there is only the patchwork quilt.'),
 's9_dark': (['s1_dark'], 'The same picture, same camera, everything unchanged, only one thing is new: the small grey fluffy tail of a kitten and the hand of a sleeping child in a turquoise pyjama sleeve hang down relaxed over the edge of the bed. Under the bed only darkness.'),
 's9_eyes': (['s9_dark'], 'The same picture, everything unchanged. Only in the darkness under the bed two gigantic round glowing green eyes have opened, very far apart, each eye almost as high as the whole gap under the bed.'),
}
Q = ' Audio: only {}. No music, no speech, no singing, no voice.'; NIGHT = 'Night, blue moonlight, the light stays the same. '
SMALL = [256, 448]
CLIP = {   # name: (frames, last picture, words, more). 24 frames a second; H3 takes 17 x n + 5 frames
 's1_dark': (39, 's1_eyes', NIGHT + 'The camera creeps slowly forward over the floor towards the black gap under the bed. In the darkness two big round glowing amber eyes suddenly open, look left, look right and stare into the camera.' + Q.format('a quiet night room, one slow wooden creak'), {}),
 's2_scared': (39, None, NIGHT + 'The girl hears a noise and gasps, her eyes get even bigger, she pulls the quilt higher up to her nose and trembles, her eyes dart down to the floor and back. The camera pushes in quickly.' + Q.format('a tiny frightened gasp, rustling cloth'), {}),
 's3_paw': (56, 's3_paw', NIGHT + 'Out of the darkness under the bed a slim grey cat leg comes out slowly, the small round paw feels its way over the floor, stretches out its thin curved claws, taps and scratches the wood. The camera stays low and still.' + Q.format('small claws scratching slowly on wood'), {'first': 's3_dark'}),
 's4_shadow': (56, None, NIGHT + 'The big soft shadow on the wall rises and grows taller and taller over the girl, its pointed ears twitch, its raised round paw moves up. It stays a flat grey shadow without a face. The girl slowly turns her head to it, shakes with fear and shrinks down behind the quilt. The camera stays still.' + Q.format('a low creak of wood, the girl breathing fast'), {}),
 's5_peek': (73, None, 'The frightened girl trembles, the flashlight in her hands shakes, she looks into the camera with wide eyes and holds her breath. Then, after one second, she sees something: her eyebrows go up, her face melts, her eyes shine and she breaks into a big, relieved, delighted smile and tilts her head. The camera stays still.' + Q.format('fast breathing, then a small relieved giggle'), {}),
 's6_kitten': (56, 's6_kitten', 'At first black darkness with only two glowing eyes. Then the beam of a flashlight falls on it and shows a tiny fluffy grey kitten sitting there. The kitten squints in the light, blinks, tilts its head, opens its mouth and gives a tiny meow, then looks into the camera with huge innocent eyes. Its eyes are always bright golden amber, exactly as in the dark, never green and never blue. Its fur stays plain smoky grey without stripes, chest white. The camera stays still.' + Q.format('a click of a switch, one tiny cute kitten meow'), {'first': 's6_dark', 'pins': [['s6_kitten.png', 14]]}),
 's8_cuddle': (56, None, NIGHT + 'The girl giggles, hugs the kitten tightly and rubs her cheek on its head, the kitten snuggles into her and purrs. Then she sighs happily, closes her eyes and falls asleep smiling. The camera moves slowly closer.' + Q.format('a soft giggle, a purring kitten'), {}),
 's9_dark': (56, 's9_eyes', NIGHT + 'The child and the kitten sleep in the bed, the hand and the small tail hang down, the tail swings slowly. For a moment nothing happens. Then in the black gap under the bed two gigantic round glowing green eyes open, blink once and look up at the tail. The camera stays still.' + Q.format('calm breathing, a purring kitten, then one deep, low, slow growling purr'), {}),
 'music_a': (192, None, 'A dark bedroom at night. Audio: only music, studio quality: playful spooky cartoon tiptoe tune, plucked pizzicato strings, soft bassoon, celesta, light and sneaky, slowly more tense, about 100 beats a minute. No voice, no singing, no speech, no noise.', {'first': 's9_dark', 'size': SMALL}),
 'music_b': (175, None, 'A child sleeps happily. Audio: only music, studio quality: a warm, tender, sweet cartoon lullaby, music box, soft strings and glockenspiel in a major key, about 100 beats a minute, starting at once. No voice, no singing, no speech, no noise.', {'first': 's8_cuddle', 'size': SMALL}),
}

def main():
    what, names = sys.argv[1], [a.partition('=') for a in sys.argv[2:]]; mine = mk.comfy()
    try:
        if what == 'design':
            for s in [int(n[0]) for n in names] or [1, 2, 3]:
                g = gs.graph(LOOK + DESIGN, 832, 1472, s, 'x'); g['save']['inputs']['filename_prefix'] = f'monster/design_{s}'; shutil.copyfile(mk.go(g, 'save'), OUT / f'pic/design_{s}.png')
        elif what == 'pictures':
            for n, _, s in names or [(k, '', '') for k in PIC]:
                refs, words = PIC[n]; print(n, end=' ', flush=True); shutil.copyfile(mk.go(fv.klein(refs, LOOK + words, int(s or 1), 'm_' + n), 'save'), OUT / f'pic/{n}.png')
        else:
            h3.F = OUT / 'pic'
            for n, _, s in names or [(k, '', '') for k in CLIP]:
                L, last, words, o = CLIP[n]; s = int(s or 1)
                g = h3.graph('x', dict(first=o.get('first', n) + '.png', last=last and f'{last}.png', prompt=words if n.startswith('music') else fv.KEEP + words, length=L, seed=s, size=o.get('size', [576, 1024]), pins=o.get('pins', [])))
                g['save']['inputs']['filename_prefix'] = f'monster/{n}_{s}'; print(n, s, end=' ', flush=True); shutil.copyfile(mk.go(g, 'save'), OUT / f'clip/{n}_{s}.mp4'); time.sleep(5)
    finally:
        if mine: mine.terminate(); mine.wait()
if __name__ == '__main__': main()
