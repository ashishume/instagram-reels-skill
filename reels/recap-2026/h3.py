"""2026 Recap: the moving shots with MiniMax H3 on this PC (free, about 6 minutes a clip). Same shots and words as clips.py.
  python h3.py o1_room jan          name=7 for another take with seed 7
The clips land in <ComfyUI>/output/recap_2026/; build.py picks the newest of each. The runner is the one of the Sati series, part 5."""
import os, subprocess as sp, sys, time
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parent / 'shiva-sati/part-5-sati-tandav/script/v2')); import clips as h3
import importlib.util as iu
spec = iu.spec_from_file_location('recap_clips', P / 'clips.py'); rc = iu.module_from_spec(spec); spec.loader.exec_module(rc)

h3.F = P / 'frames'; OUT = h3.C / 'output/recap_2026'
LOOK = ('Hand-painted 2D animated feature film, watercolour and gouache with thin ink outlines, exactly the look of the first picture, from the first to the last frame; never realistic, never 3D. '
        'Full, fluid, lively hand-drawn animation in the tradition of classic Japanese animated feature films: hair, cloth, water, clouds and light always in motion, natural weight and acting, never a still picture with a moving camera. One continuous shot, no cuts, no text. The man keeps his exact face, beard, curly hair, dark brown skin and clothes. ')
SOUND = {'o1_room': 'steady rain on a window at night', 'jan': 'a distant, low sea and a little wind', 'apr_rise': 'a deep, growing rumble of a huge wave', 'apr_crash': 'a huge wave breaking, then muffled churning water',
         'may_sink': 'deep, muffled underwater silence, a few bubbles', 'may_floor': 'deep, muffled underwater silence', 'jul': 'gentle river water, birds', 'sep': 'almost silence, soft lapping water', 'oct': 'a quiet river at night',
         'nov': 'steady rain on a window', 'dec_push': 'small waves on a beach, wood sliding over sand', 'dec_sea': 'open sea, oars in water', 'end_room': 'quiet morning birds', 'end_desk': 'quiet morning birds', 'ny_lantern': 'small waves on a beach, soft distant fireworks', 'ny_sky': 'soft distant fireworks over water, oars'}
WORDS = {   # what moves; stronger than in clips.py, so that no shot looks like a still picture with a zoom
 'o1_room': 'Rain streams down the window and the city lights shimmer through it. The man breathes, his shoulders rise and fall, his thumb scrolls and taps on the phone, he tilts his head and leans closer; the white light of the screen flickers over his face, beard and hands. The curtain and the leaves of the plant sway. The camera glides forward over his shoulder towards the phone, whose glow grows until it is bright.',
 'jan': 'Uneasy calm before a disaster, everything stays grey and dim to the end: no sun, no blue sky, no patches of light, no waves coming in. The water is leaving: thin sheets of water slide away from the man over the wet grey sand, out towards the horizon, and the sand behind them is left bare and shining; the far line of sea gets thinner. The stranded boats creak and tip slowly onto their sides. Strong wind blows his white shirt and his curly hair; he takes one slow step forward and stops. Dark clouds roll in and it gets darker. The camera moves slowly forward behind him.',
 'apr_rise': 'From the very first moment the gigantic wave rises higher and higher and curls over, its shadow falls over the beach and the man, water rushes up its face, spray blows from the golden crest. It never breaks. The small man takes half a step back, his shirt flaps in the wind, he looks up at it. The camera pushes in slowly from below.',
 'apr_crash': 'Deep under water, dark blue-black, always below the surface: no waves, no surface, no white-out. The open cardboard box stays in the middle of the picture for the whole shot and tumbles over and over, its flaps beating open and shut; the blank white card on its dark lanyard whips and spins in a circle around it, papers twist and fold, the pen turns, the plant loses its leaves. All of them stay in view, circling in one slow, heavy whirlpool, and sink a little. Streams of small bubbles and torn foam spiral through the dark water. The camera sways and rolls gently with the current. Slowly the water gets darker and calmer.',
 'may_sink': 'The man sinks slowly and peacefully, as in a dream: his shirt billows, his curly hair waves, his arms and legs drift and turn gently, his fingers open, his eyes blink. The phone turns over and over above his hand and floats away, its light growing weaker. Bubbles wobble upwards past him, soft beams of light from the surface sway through the blue. The camera sinks along and circles him slowly.',
 'may_floor': 'He sits hugging his knees and breathes; his hair and shirt wave in the slow current. The thin thread of light shimmers and grows brighter and wider. He slowly lifts his head, opens his arms, stretches out one hand and touches the light, and it glows on his fingers and face. Sand grains whirl up, small particles float through the beam. The camera moves slowly closer. Gentle and hopeful.',
 'jul': 'Golden light bursts out through the doorway of roots and spreads over the water in glittering waves. The empty white boat glides out towards the man, rocking, pushing ripples ahead of it. The dark bird beats its wings and flies out over the camera. Leaves and hanging roots sway, light spots wander. The man lifts his head, takes a step towards the boat and reaches out his hand. The camera moves slowly forward past him.',
 'sep': 'Seen from above. The boat rocks and turns slowly on the smooth water, rings spread out from it. The reflected white clouds drift across the whole picture. The man breathes deeply, the blanket rises and falls, he blinks, turns his head and smiles faintly; his hair stirs. The green leaf spins and floats past in its ripples. The camera slowly rises.',
 'oct': 'Hundreds of oil lamps bob and drift past on the river, flames flicker, golden light dances on the waves. The man breathes, closes his eyes and slowly bows his head over his folded hands, his hair and sleeves move in the breeze. The white kash grass sways in waves, thin clouds pass the moon. The bird turns its head and ruffles its feathers. Gentle ripples and glints of light pass over the dignified face in the reflection, which itself stays calm, unchanged and still.',
 'nov': 'Rain streams down the window, the neem branches toss in the wind outside. Steam curls up from both cups, the curtain moves, the lamp light flickers warmly. The two people breathe; his thumb strokes the back of her hand, she turns her hand and closes her fingers around his, her gold bangles slide. The camera moves slowly closer to the hands.',
 'dec_push': 'He heaves with his whole body: his feet dig in and slip in the wet sand, his legs drive, his shirt flaps, step by step the wooden boat slides forward, splashes into the water and begins to float and rock. Waves break around it and run back, spray and sunlight glitter, clouds drift, wood shavings blow over the sand. The camera moves along with him.',
 'dec_sea': 'The wooden boat climbs the big, smooth green wave, tips over the crest and glides down the other side in a burst of spray. The man rows with strong, full strokes, leaning forward and back, the oars dip and throw drops of light. The bird beats its wings ahead of him, clouds move, the sun glitters over the whole sea. The camera follows and rises, and the sea opens wider and wider.',
 'end_room': 'Gold sunlight moves across the room, dust sparkles in it, the last drops run down the window, the curtain and the leaves sway. The man breathes in deeply, blinks, turns his face to the window and a small, quiet smile grows; he runs a hand through his curly hair. The camera moves slowly closer.',
 'end_desk': 'The camera glides over the desk towards the small wet paper boat. Drops run down its folds and make rings in the little puddle, which glitters in the sun. Clouds drift behind the window, drops slide down the glass, the shadow of leaves sways over the wood, and the tiny bird flies across the sky.',
 'ny_lantern': 'New Year night. The man lifts the glowing paper lantern higher, smiles, and gently lets it go: it leaves his open hands, sways and floats up into the night sky, its warm light sliding over his face and shirt. He slowly lowers his arms and watches it rise, his hair and shirt move in the sea breeze. Fireworks open and fade one after another behind the clouds, their light flashes softly on the sea. Small waves run up the sand around his feet and back. More lanterns drift upwards far away. The camera rises slowly with the lantern.',
 'ny_sky': 'New Year night. Hundreds of glowing lanterns float slowly upwards and drift through the huge sky, big soft fireworks in gold, rose and turquoise bloom, fall in glittering threads and fade, and new ones open, all mirrored in the rippling water. The man sits in the boat and looks up, then takes the oars and rows calmly forward towards the light; rings and small waves spread from the oars. The bird beats its wings and flies ahead towards the horizon, where the golden first light of dawn grows brighter. The camera rises slowly and the view opens wider.',
}


def job(name, seed):
    return dict(first=f'{name}.png', length={'oct': 141, 'ny_sky': 175}.get(name, 124), seed=seed, prompt=f'{LOOK}{WORDS.get(name) or rc.SHOTS[name][1]} Audio: only natural sound, {SOUND[name]}. No music, no speech, no singing.')

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); graph = h3.graph; mine = None
    def named(n, j): g = graph(n, j); g['save']['inputs']['filename_prefix'] = f'recap_2026/{n}'; return g
    h3.graph = named
    if not h3.up():
        mine = sp.Popen([str(h3.PY), 'main.py'], cwd=h3.C, env={**os.environ, 'HF_HOME': 'E:/AI/cache/hf'}, stdout=open(OUT / 'comfy.log', 'w'), stderr=sp.STDOUT)
        for _ in range(90):
            if h3.up(): break
            time.sleep(2)
    try:
        for a in sys.argv[1:]: n, _, s = a.partition('='); h3.run(n, job(n, int(s or 1))); time.sleep(8)
    finally:
        if mine: mine.terminate(); mine.wait()
