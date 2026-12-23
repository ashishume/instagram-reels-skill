"""Aadhi Bench: this reel's shots. The video code itself is reels/pahadi-chai/gen_ltx.py, used as it is.
  python clips.py --check | --only s3_her --redo --seed 7 | --join      (same options as gen_ltx.py)
Joining needs ComfyUI's own Python. Result: output/aadhi-bench-silent.mp4, then sound.py adds the sound."""
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parent / 'pahadi-chai'))
import gen_ltx as ltx

STILL = 'Static shot: the framing never changes and the background never moves. '      # never write "tripod": the model paints one into the picture
CLIPS = {   # name: (first picture, None, frames = 8n+1, (first, last) frame used, dissolve in frames, prompt)
 's1_ride': ('s1_ride.png', None, 89, (4, 76), 0,
   'Smooth, fluid, continuous side tracking shot. The camera drives right beside the motorcycle at the same speed, keeping the two riders the same size in the picture. The old man rides steadily from left to right with both hands on the handlebar, his wife sits close behind him with her arms around his waist the whole time and smiles. Both wheels spin, the motorcycle bobs gently on its suspension, her red scarf and grey braid flutter behind her in the wind. The gravel road, dry golden grass and white birch trunks pass from right to left, the near ones quickly and the ones further back more slowly, while the lake and the far snow mountains hardly move at all. Every tree stands behind the motorcycle, on the far side of the road; nothing ever passes between the camera and the two riders except low blurred grass at the bottom edge.'),
 's2_chai': ('s2_fix.png', None, 89, (0, 85), 0,
   STILL + 'An old couple sits side by side on a wooden bench. The woman laughs softly, her shoulders shake a little with laughter, she tilts her head towards him and keeps looking at him. The old man smiles at her, his eyes crinkle and he nods gently once. Both keep holding their glasses of chai in the same place on their laps. The small flags and golden leaves stir in a light breeze.'),
 's3_her': ('s3_her.png', None, 137, (0, 60), 0,     # made at half speed; every_second('s3_her') keeps the frames that move, so (0, 60) counts those
   'Very slow motion. Static close-up. The grey-haired woman stays in the same side view the whole time: her face always points to the right side of the picture and never turns towards the camera. Very slowly she raises the one small glass with both hands, both hands always around the same glass, touches the rim to her lips for one tiny sip, and very slowly lowers it again to below her chin. The glass stays upright and full of brown chai. She keeps looking to the right with a warm loving smile, blinks once. Her lips keep their natural pale colour. She has one small gold nose stud. Thin steam curls up. Her red scarf and braid hang still. Calm air.'),
 's4_him': ('s4_him.png', None, 73, (8, 46), 0,
   STILL + 'Close-up. Smooth, fluid, continuous motion. The old man looks lovingly to the left, blinks once, his smile grows a little warmer, he breathes in, then slowly closes his eyes and keeps smiling with his eyes closed. His head hardly moves. Calm air.'),
 's5_with': ('s5_with.png', None, 41, (0, 24), 0,
   STILL + 'An old couple sits quietly side by side on a wooden bench and looks at each other with a gentle smile. They sit almost completely still and only breathe. Thin steam rises straight up from the glass standing on the bench. Nothing else moves.'),
 's5_gone': ('s5_gone.png', None, 105, (0, 84), 0,
   STILL + 'The old man sits alone on the bench, his face turned to the left side of the picture, looking at the empty place beside him, still smiling. For a long moment he does not move at all and keeps looking left. Then his smile slowly fades, his mouth closes, his eyes become sad and he lowers his eyes to the empty wooden bench on the left. His head stays turned to the left the whole time. His shoulders sink a little. He keeps holding his glass in the same place. The glass standing at the left end of the bench does not move, thin steam rises straight up from it. The daylight stays the same, bright and even.'),
 's6_tea': ('s6_tea.png', None, 73, (28, 73), 0,
   STILL + 'Close-up of a full glass of chai standing alone on an old wooden bench. The glass and the leaf stay completely still. A thin thread of steam rises straight up from the chai, becomes thinner and fades away. The golden grass behind stirs very softly, out of focus.'),
 's7_sip': ('s7_sip.png', None, 113, (12, 108), 12,
   'Static wide shot from behind. The picture frame never changes: both ends of the bench, the glass at its right end, the birch trunk and the tea house stay in exactly the same place in the picture from start to end. The old man lifts his glass of chai to his mouth, takes one slow small sip, lowers the glass to his chest and holds it there, still almost full of brown chai, then turns only his head slowly to the right and looks at the empty place beside him. He stays seated upright. Thin steam rises from the glass on the bench. The lake shimmers softly, the small flags and golden leaves stir.'),
 's8_view': ('s8_phone.png', None, 113, (0, 108), 0,
   'Static epic wide shot, the framing never changes. The old man sits quietly on the bench with his back to us, his head turned to the left, looking down at the phone beside him. He keeps this pose the whole time and only breathes calmly. The motorcycle stands completely still on its stand. Thin steam rises from the glass on the bench, the small flags stir, the reflection in the lake shimmers softly. A few small golden leaves fall from the birch tree on the right.'),
}
def zoom_out(k, count, start=1.7, hold=22, still=24):
    """The last shot is filmed with a still camera; this is the zoom: from near the bench to the full picture, then still. Returns (left, top, size), all 0 to 1."""
    t = min(max((k - hold) / (count - 1 - hold - still), 0), 1); t = t * t * (3 - 2 * t)
    size = 1 / (start ** (1 - t)); return .06 * (1 - size) / (1 - 1 / start), .93 * (1 - size), size



def cool(amount):
    """The warm light leaves with her. amount: part of the shot (0 to 1) -> how far it has cooled (0 to 1)."""
    def look(p, k, count):
        a = amount(k / (count - 1)); p = p.copy(); p[..., 0] *= 1 - .14 * a; p[..., 1] *= 1 - .07 * a; return p
    return look
def ease(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)


PHONE = (.2177, .8135, .0119, .0037, -.64)   # the phone at the start of the last clip (seed 422): centre x and y, half width and height (parts of the 9:16 picture), slant
CREEP = (-.000148, .000175, .0012)           # the camera in that clip creeps forward: how far the phone moves (x, y) and grows per frame. Measure both again for a new take.
def phone_light(p, k, count):
    """The phone on the bench lights up (soft pulses, like an incoming call) and stays in the right place while the picture zooms out."""
    import numpy as np
    on = ease((k - 6) / 5) * (.82 + .18 * np.cos((k - 11) / 24 * 2 * np.pi)); l, t, z = zoom_out(k, count); x, y, rx, ry, slant = PHONE; x, y, grow = x + CREEP[0] * k, y + CREEP[1] * k, 1 + CREEP[2] * k; rx, ry = rx * grow, ry * grow
    cx, cy, rx, ry = (x - l) / z * 1080, (y - t) / z * 1920, rx / z * 1080, ry / z * 1920
    yy, xx = np.ogrid[:1920, :1080]; dy = yy - cy; u, v = (xx - cx - slant * dy) / rx, dy / ry
    edge = np.maximum(np.abs(u), np.abs(v)); body, screen = np.clip((1.08 - edge) * 8, 0, 1), np.clip((np.minimum(.84 - np.abs(u), .74 - np.abs(v))) * 8, 0, 1); halo = np.exp(-(((xx - cx) / (rx * 3.2)) ** 2 + ((dy + ry) / (rx * 2.2)) ** 2))
    for part, colour in ((halo * .6, [176, 214, 255]), (body, [30, 34, 44]), (screen, [214, 234, 255])):      # glow in the air, dark edge of the phone, lit screen
        part = (on * part)[..., None].astype(np.float32); p = p + (np.array(colour, np.float32) - p) * part
    return p


def every_second(name):
    """The model likes to move drawn people only on every second frame. Made at half speed and thinned out here, the shot is smooth at normal speed. Writes the next file number of the clip."""
    import av, numpy as np
    from fractions import Fraction
    src = ltx.newest(name); fr = [f.to_ndarray(format='rgb24') for f in av.open(str(src)).decode(video=0)]
    small = [f[::4, ::4].mean(2) for f in fr]; d = [abs(a - b).mean() for a, b in zip(small[1:], small)]
    fr = fr[1 if sum(d[0::2]) > sum(d[1::2]) else 0::2]; out = src.with_name(f'{name}_{int(src.stem.split("_")[-2]) + 1:05d}_.mp4')
    with av.open(str(out), 'w') as o:
        st = o.add_stream('libx264', rate=24, options={'crf': '8', 'preset': 'medium'}); st.height, st.width = fr[0].shape[:2]; st.pix_fmt, st.time_base = 'yuv444p', Fraction(1, 24)
        for i, a in enumerate(fr):
            f = av.VideoFrame.from_ndarray(a, 'rgb24'); f.pts = i
            for p in st.encode(f): o.mux(p)
        for p in st.encode(): o.mux(p)
    print(src.name, '->', out.name, len(fr), 'frames')


SEED = {n: 42 + 10 * i for i, n in enumerate(CLIPS)} | {'s1_ride': 342, 's3_her': 762, 's4_him': 372, 's5_gone': 492, 's7_sip': 212, 's8_view': 422}   # the takes used in the reel
ltx.LOOK = {'s5_gone': cool(lambda x: ease((x - .1) / .8)), 's6_tea': cool(lambda x: 1), 's8_view': phone_light}
ltx.P, ltx.PREFIX, ltx.CLIPS, ltx.SEED, ltx.ZOOM = P, 'aadhi_bench', CLIPS, SEED, {'s8_view': zoom_out}
ltx.NEG = ltx.NEG.replace('second rider, ', '') + ', choppy motion, low frame rate, repeated frames'     # some takes move only on every second frame: compare neighbouring frames before choosing one

if __name__ == '__main__':
    ltx.main('aadhi-bench-silent.mp4')
