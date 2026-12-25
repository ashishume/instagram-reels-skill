"""Do Cup Chai: this reel's shots. The video code itself is reels/pahadi-rider/pahadi-chai/gen_ltx.py, used as it is.
  python clips.py --check | --only s2_arrive --redo --seed 7 | --join      (same options as gen_ltx.py)
Joining needs ComfyUI's own Python. Result: output/do-cup-chai-silent.mp4, then sound.py adds the sound."""
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parent / 'pahadi-chai'))
import gen_ltx as ltx

CLIPS = {   # name: (first picture, None, frames = 8n+1, (first, last) frame used, dissolve in frames, prompt)
 's1_ride': ('s1_ride.png', None, 105, (4, 100), 0,
   'Side tracking shot. The camera drives right beside the motorcycle at the same speed, keeping the rider the same size in the picture. The old man rides steadily from left to right, both wheels spin, the motorcycle bobs gently on its suspension, his red scarf flutters behind him in the wind. The gravel road, dry golden grass and white birch trunks pass from right to left, the near ones quickly and the ones further back more slowly, while the lake and the far snow mountains hardly move at all. Every tree is a whole birch tree with its trunk standing on the ground beside the road; nothing floats or hangs in the open blue sky. The gravel road looks the same all the way.'),
 's2_arrive': ('s2_arrive.png', None, 113, (0, 84), 0,
   'The camera stands completely still on a tripod. The motorcycle rolls forward very slowly at walking speed for only one or two metres, its wheels barely turning, slows down even more and comes to a gentle complete stop beside the tea house. The old man puts his left boot flat on the gravel, the rear suspension settles softly and he sits still. The brake light glows. White steam rises slowly from the brass samovar, the small flags and golden leaves stir in a light breeze. The tea house, the bench and the mountains do not move.'),
 's3_two': ('s3_two.png', None, 57, (0, 36), 0,
   'Close-up, the camera is still. The old man holds up two fingers to order two cups. The hand stays in the same shape, makes one small calm nod forward from the wrist and comes back. White steam rises steadily from the brass samovar and drifts away, the lantern flame flickers softly, the golden leaves and small flags stir in a light breeze.'),
 's4_walk': ('s4_walk.png', None, 97, (2, 86), 0,
   'The camera follows slowly behind the old man at the same walking speed. He walks away from us towards the empty wooden bench with calm, careful, natural steps, one foot after the other, his weight shifting from leg to leg, holding both glasses of chai level so that nothing spills. The bench comes slowly nearer. Golden grass and leaves stir in a light breeze.'),
 's5_empty': ('s5_empty.png', None, 81, (0, 52), 0,
   'The camera is locked on a tripod and does not move or zoom. The old man lets go of the glass standing on the bench and slowly draws his right hand back along the wood to his side, then looks quietly at the empty place on the bench. The whole time he keeps holding his own glass of chai in his left hand on his knee, and it stays there. The glass on the bench stays standing in the same spot. Thin steam rises straight up from it and fades. Golden leaves and small flags stir in a light breeze.'),
 's6_sip': ('s6_fix.png', None, 89, (0, 86), 0,
   'Close-up. The old man lifts the small glass of hot chai to his lips, tilts it and takes a sip, then lowers it slowly to just below his chin and keeps holding it there in front of him, swallows, and a small warm smile appears while his eyes soften. He stays seated in the same place in the picture. Thin steam curls up from the chai. His scarf hangs still around his neck. Calm air. The camera is locked and does not move.'),
 's7_place': ('s7_place.png', None, 81, (2, 74), 0,
   'Close-up, the camera is still. The old hand rests on the folded red scarf, strokes it once very gently with the thumb, then lifts slowly and moves away to the left out of the picture. The folded scarf and the full glass of chai stay lying and standing exactly where they are on the wooden bench. Thin steam rises straight up from the chai. Warm sunlight grows a little brighter on the wood.'),
 's8_back': ('s8_fix.png', None, 73, (0, 64), 12,
   'Seen from behind, the camera is locked and still. The old man sits quietly on the left side of the bench and holds his glass of chai in his raised right hand beside his face the whole time; the glass never leaves his hand and his arm stays bent close to his body. He breathes calmly, turns his head slowly a little to the right towards the empty place beside him, and lifts his glass a tiny bit as a greeting. Nothing is put on the bench. The folded red scarf and the one glass at the end of the bench stay exactly where they are. Thin steam rises. The lake shimmers softly, the small flags and golden leaves stir.'),
 's9_view': ('s9_fix.png', None, 113, (0, 112), 0,
   'Epic cinematic wide shot. The camera is locked on a tripod: no camera movement, no zoom, no pan, the framing never changes. The old man sits quietly on the bench and breathes calmly. The motorcycle stands completely still on its stand. The hanging end of the red scarf on the bench sways gently in a light breeze, thin steam rises from the glass beside it, the small flags stir. The sun rises very slowly over the ridge and warm light spreads across the peaks. The reflection in the lake shimmers softly. A few small golden leaves fall from the birch tree on the right.'),
}
def zoom_out(k, count, start=1.45, hold=8):
    """The last shot is filmed with a still camera; this is the zoom: from near the bench to the full picture. Returns (left, top, size), all 0 to 1."""
    t = min(max((k - hold) / (count - 1 - 2 * hold), 0), 1); t = t * t * (3 - 2 * t)
    size = 1 / (start ** (1 - t)); return .06 * (1 - size) / (1 - 1 / start), 1 - size, size       # keeps the bottom edge, slides a little to the left


SEED = {n: 42 + 10 * i for i, n in enumerate(CLIPS)} | {'s1_ride': 142, 's5_empty': 182, 's6_sip': 193, 's8_back': 212}   # the takes used in the reel
ltx.P, ltx.PREFIX, ltx.CLIPS, ltx.SEED, ltx.ZOOM = P, 'do_cup_chai', CLIPS, SEED, {'s9_view': zoom_out}

if __name__ == '__main__':
    ltx.main('do-cup-chai-silent.mp4')
