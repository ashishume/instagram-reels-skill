"""2026 Recap: the moving shots. The video code is reels/pahadi-rider/pahadi-chai/gen_ltx.py, used as it is.
  python clips.py --check | --only apr_rise dec_push | --only jan --redo --seed 7
With --only, just those pictures have to be painted already. The clips land in <ComfyUI>/output/recap_2026/; build.py picks the newest of each.
o2_pov and end_pov are not here on purpose: the phone has to hold still, so build.py moves the camera over the painting."""
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parent / 'pahadi-rider/pahadi-chai'))
import gen_ltx as ltx

SHOTS = {   # name: (frames = 8n+1, prompt)
 'o1_room': (81, 'The camera drifts slowly forward over his right shoulder towards the glowing phone in his hands. The white glow grows brighter and larger. Rain runs down the window behind. His thumbs move a little, his head stays still.'),
 'jan': (89, 'Locked wide shot. The far line of sea draws back slowly, thin streams of water run away over the wet sand towards the horizon. The stranded boats do not move. The man stands completely still, only his shirt stirs once. Heavy clouds creep closer.'),
 'feb': (73, 'The camera is still. Wind moves his hair and the loose shirt. He slowly turns his head towards the sea and the smile fades a little. The bird glides across the sky. The dark line on the horizon grows slowly. Small waves glitter.'),
 'mar': (97, 'The camera is still. The wave slides up the sand around the sitting man, white foam spreads and then runs back. He slowly leans back, puts both hands on the sand behind him with open arms and looks up into the light. The clouds drift.'),
 'apr_rise': (57, 'Low, slow push-in. The gigantic wave rises higher and higher and curls over until its shadow covers the beach and the man. Water runs up the face of the wave, spray blows from the crest. The small man stands still.'),
 'apr_crash': (97, 'Violent churning water. The cardboard box tumbles over and over, papers, the blank card on its lanyard and the plant spin past the camera from upper left to lower right. Bubbles and foam swirl, then everything slowly gets darker and calmer.'),
 'may_sink': (97, 'Very slow. The man sinks gently and calmly, his shirt and hair float, his arms drift. The phone turns slowly beside him, its glow gets weaker. A few bubbles rise. The camera sinks along with him.'),
 'may_floor': (97, 'Almost still. The man sits on the sea floor and breathes calmly. Very slowly he lifts his head towards the thin thread of light, which grows a little brighter. Tiny particles float through the light. The camera is locked.'),
 'jun': (121, 'The camera is still. The friends talk and move gently, the string lights sway and flicker softly. The man on the left smiles and nods, then slowly turns his eyes away to the dark water. Leaves stir in the night breeze.'),
 'jul': (121, 'The light in the natural doorway grows stronger and spreads across the water. The empty boat glides slowly out of the light towards the man and comes to rest at the bank. The bird flies out through the doorway, over the camera. The man lifts his head.'),
 'aug': (97, 'The boat glides slowly forward through the green tunnel. Spots of sunlight wander over the four people and the deck, the leaves sway, the water ripples past. The four stay in their places and smile softly; only hair and clothes move a little.'),
 'sep': (121, 'Seen from above, the camera is locked. The boat turns only a tiny bit on the smooth water. The man lies still, breathes calmly and blinks. The reflected clouds drift slowly. The single ripple around the leaf spreads out and fades.'),
 'oct': (145, 'Very slow and peaceful. The oil lamps float gently past, their flames flicker, golden light moves on the water. The face in the reflection stays calm, still and unchanged, only light and small ripples pass over it. The man bows his head slightly with folded hands.'),
 'nov': (121, 'The camera is locked. Rain runs down the window. Thin steam rises from both cups. The two hands stay together, his thumb strokes her hand once, very gently.'),
 'dec_push': (89, 'He leans in and pushes with both arms, his feet dig into the wet sand, and the small wooden boat slides forward into the water and begins to float. Small waves break around it, sunlight glitters. The camera glides along to the right with him.'),
 'dec_sea': (97, 'The wooden boat rises smoothly over the big gentle wave and glides down the other side towards the sun. The man rows with calm, even strokes. The bird flies ahead. The camera pulls slowly back and up, and the sea opens wider and wider.'),
 'end_room': (65, 'The camera is still. The man breathes out, looks to the window and a small quiet smile appears. The sunlight on the wall grows a little warmer, dust floats in the light.'),
 'end_desk': (65, 'The camera pushes in very slowly on the small wet paper boat. One drop of water runs down its side into the little puddle. Sunlight glitters on it. Far away in the sky the tiny bird flies out of the picture.'),
}
ltx.STYLE = ('Hand-painted animated feature film with soft watercolour backgrounds and full, fluid animation. Keep exactly the same painting style, people, faces and colours as the first frame. '
             'One continuous shot, no cuts, no text.')
ltx.NEG = 'photorealistic, morphing, distorted face, changing face, extra fingers, extra limbs, extra people, still picture, frozen, text, letters, watermark, scene cut, flicker'
ltx.P, ltx.PREFIX = P, 'recap_2026'
ltx.CLIPS = {k: (f'{k}.png', None, n, (0, n), 0, prompt) for k, (n, prompt) in SHOTS.items()}
ltx.SEED = {k: 42 + 10 * i for i, k in enumerate(SHOTS)}      # write the seed of each chosen take here

if __name__ == '__main__':
    if '--only' in sys.argv:        # so that a test shot does not need all the other paintings
        want = [a for a in sys.argv[sys.argv.index('--only') + 1:] if a in SHOTS]
        ltx.CLIPS = {k: v for k, v in ltx.CLIPS.items() if k in want} or ltx.CLIPS
    ltx.main('recap-2026-rough.mp4')     # a plain rough cut; the real film comes from build.py
