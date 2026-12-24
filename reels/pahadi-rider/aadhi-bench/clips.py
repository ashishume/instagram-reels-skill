"""Aadhi Bench: this reel's shots. The video code itself is reels/pahadi-rider/pahadi-chai/gen_ltx.py, used as it is.
  python clips.py --check | --only s3_her --redo --seed 7 | --join      (same options as gen_ltx.py)
Joining needs ComfyUI's own Python. Result: output/aadhi-bench-silent.mp4, then sound.py adds the sound."""
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parent / 'pahadi-chai'))
import gen_ltx as ltx

STILL = 'Static shot: the framing never changes and the background never moves. '      # never write "tripod": the model paints one into the picture
CLIPS = {   # name: (first picture, None, frames = 8n+1, (first, last) frame used, dissolve in frames, prompt)
 's1_ride': ('s1_ride.png', None, 89, (4, 54), 0,
   'Smooth, fluid, continuous side tracking shot. The camera drives right beside the motorcycle at the same speed, keeping the two riders the same size in the picture. The old man rides steadily from left to right with both hands on the handlebar, his wife sits close behind him with her arms around his waist the whole time and smiles. Both wheels spin, the motorcycle bobs gently on its suspension, her red scarf and grey braid flutter behind her in the wind. The gravel road, dry golden grass and white birch trunks pass from right to left, the near ones quickly and the ones further back more slowly, while the lake and the far snow mountains hardly move at all. Every tree stands behind the motorcycle, on the far side of the road; nothing ever passes between the camera and the two riders except low blurred grass at the bottom edge.'),
 's2_chai': ('s2_fix.png', None, 89, (0, 52), 0,
   STILL + 'An old couple sits side by side on a wooden bench. The woman laughs softly, her shoulders shake a little with laughter, she tilts her head towards him and keeps looking at him. The old man smiles at her, his eyes crinkle and he nods gently once. Both keep holding their glasses of chai in the same place on their laps. The small flags and golden leaves stir in a light breeze.'),
 's3_her': ('s3_her.png', None, 137, (0, 56), 0,     # made at half speed; every_second('s3_her') keeps the frames that move, so (0, 56) counts those
   'Very slow motion. Static close-up. The grey-haired woman stays in the same side view the whole time: her face always points to the right side of the picture and never turns towards the camera. Very slowly she raises the one small glass with both hands, both hands always around the same glass, touches the rim to her lips for one tiny sip, and very slowly lowers it again to below her chin. The glass stays upright and full of brown chai. She keeps looking to the right with a warm loving smile, blinks once. Her lips keep their natural pale colour. She has one small gold nose stud. Thin steam curls up. Her red scarf and braid hang still. Calm air.'),
 's4_him': ('s4_him.png', None, 73, (10, 46), 0,
   STILL + 'Close-up. Smooth, fluid, continuous motion. The old man looks lovingly to the left, blinks once, his smile grows a little warmer, he breathes in, then slowly closes his eyes and keeps smiling with his eyes closed. His head hardly moves. Calm air.'),
 's5_with': ('s5_with.png', None, 41, (0, 24), 0,
   STILL + 'An old couple sits quietly side by side on a wooden bench and looks at each other with a gentle smile. They sit almost completely still and only breathe. Thin steam rises straight up from the glass standing on the bench. Nothing else moves.'),
 's5_gone': ('s5_gone.png', None, 105, (0, 94), 10,
   STILL + 'The old man sits alone on the bench, his face turned to the left side of the picture, looking at the empty place beside him, still smiling. For a long moment he does not move at all and keeps looking left. Then his smile slowly fades, his mouth closes, his eyes become sad and he lowers his eyes to the empty wooden bench on the left. His head stays turned to the left the whole time. His shoulders sink a little. He keeps holding his glass in the same place. The glass standing at the left end of the bench does not move, thin steam rises straight up from it. The daylight stays the same, bright and even.'),
 's5_close': ('s5_close.png', None, 97, (4, 94), 10,
   STILL + 'Emotional close-up. The old man looks down at the empty place on the left. His head stays turned to the left and hardly moves. His wet eyes tremble a little, he blinks slowly once, and one single tear rolls slowly down his cheek into his grey beard. His lips press together and quiver very slightly, he swallows and breathes in slowly, then a tiny sad loving smile appears for a moment. He stays silent. He wears the red scarf. Calm air, his hair hardly moves. The evening light stays the same.'),
 's6_tea': ('s6_tea.png', None, 73, (30, 70), 0,
   STILL + 'Close-up of a full glass of chai standing alone on an old wooden bench. The glass and the leaf stay completely still. A thin thread of steam rises straight up from the chai, becomes thinner and fades away. The golden grass behind stirs very softly, out of focus.'),
 's7_sip': ('s7_sip.png', None, 113, (14, 104), 12,
   'Static wide shot from behind. The picture frame never changes: both ends of the bench, the glass at its right end, the birch trunk and the tea house stay in exactly the same place in the picture from start to end. The old man lifts his glass of chai to his mouth, takes one slow small sip, lowers the glass to his chest and holds it there, still almost full of brown chai, then turns only his head slowly to the right and looks at the empty place beside him. He stays seated upright. Thin steam rises from the glass on the bench. The lake shimmers softly, the small flags and golden leaves stir.'),
 's8_view': ('s8_phone.png', None, 113, (0, 100), 0,
   'Static epic wide shot, the framing never changes. The old man sits quietly on the bench with his back to us, his head turned to the left, looking down at the phone beside him. He keeps this pose the whole time and only breathes calmly. The motorcycle stands completely still on its stand. Thin steam rises from the glass on the bench, the small flags stir, the reflection in the lake shimmers softly. A few small golden leaves fall from the birch tree on the right.'),
}
def zoom_out(k, count, start=1.7, hold=18, still=20):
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


WITH = []
def together(i):
    """Frame i of the clip with both of them, held perfectly still: its camera slides sideways, which is measured against the first frame and taken back. After the last frame it plays backwards (they hardly move)."""
    import av, numpy as np
    from PIL import Image
    if not WITH:
        fr = [f.to_image() for f in av.open(str(ltx.newest('s5_with'))).decode(video=0)]; w, h = fr[0].size; s = max(1080 / w, 1920 / h)
        prof = lambda im: np.fft.fft2((lambda a: (a - a.mean()) * np.outer(np.hanning(a.shape[0]), np.hanning(w)))(np.asarray(im.convert('L').crop((0, 130, w, 420)), float))); ref = prof(fr[0]); x, y = (w * s - 1080) / 2 / s, (h * s - 1920) / 2 / s; base = None
        for im in fr:
            c = np.conj(ref) * prof(im); c = np.roll(np.fft.ifft2(c / (np.abs(c) + 1e-6 * np.abs(c).max())).real, (145, w // 2), (0, 1)); v, u = np.unravel_index(c.argmax(), c.shape)
            m, o, e = c[v, u - 1:u + 2]; d = -(u - w // 2 + .5 * (m - e) / (m + e - 2 * o)); d = 0 if d < .3 else d      # how many pixels the picture has slid to the left
            q = np.asarray(im.resize((1080, 1920), Image.LANCZOS, (x, y, w - x, h - y)) if d <= 0 else im.transform((1080, 1920), Image.AFFINE, (1 / s, 0, x - d, 0, 1 / s, y), Image.BICUBIC), np.float32)
            if base is None: base = q
            n = int(np.ceil(max(d, 0) * s)) + 3; q = q.copy()
            if d > 0: q[:, :n + 12] = base[:, :n + 12] * (m := np.clip((n + 12 - np.arange(n + 12)) / 12, 0, 1)[None, :, None]) + q[:, :n + 12] * (1 - m)      # the uncovered edge comes from the first frame
            WITH.append(q); SLIDE.append(d)
    n = len(WITH) - 1; i %= 2 * n; return WITH[i if i <= n else 2 * n - i]
SLIDE = []


ALONE = []
def alone(i):
    """Frame i of the clip of him alone."""
    import av, numpy as np
    from PIL import Image
    if not ALONE:
        for f in av.open(str(ltx.newest('s5_gone'))).decode(video=0):
            im = f.to_image(); w, h = im.size; s = max(1080 / w, 1920 / h); x, y = (w - 1080 / s) / 2, (h - 1920 / s) / 2; ALONE.append(np.asarray(im.resize((1080, 1920), Image.LANCZOS, (x, y, w - x, h - y))))
    return ALONE[min(max(i, 0), len(ALONE) - 1)].astype(np.float32)


LEAN = 40                           # frames after she begins to fade: from here the clip of him alone plays, he leans towards her and then his head sinks
SCARF = (535, 895, 855, 1115)       # where the scarf is on him: left, top, right, bottom
def farewell(k):
    """The bench shot. k counts from the moment she begins to fade (below 0 she is simply there). She goes slowly, not in a blink: both clips start from paintings that match exactly, so only she and the scarf change.
    The red scarf appears on him, then she fades from the outside in; her face goes last (k 44 to 80), with a breath of warm light in her."""
    import numpy as np
    t = k + CLIPS['s5_with'][3][1]; soft = lambda v: (lambda c: c * c * (3 - 2 * c))(np.clip(v, 0, 1)); yy, xx = np.mgrid[:1920, :1080].astype(np.float32)
    p = alone(max(k - LEAN, 1)); p[1080:1420, :150] = alone(max(t * 7 // 8, 1))[1080:1420, :150]      # frame 0 is the painting itself, sharper than the rest: not used, or the picture would flicker. The steam runs on
    if k < 82:
        q = together(t); left = soft((.472 * 1080 - xx) / 8); box = soft((yy - SCARF[1]) / 14) * soft((SCARF[3] - yy) / 14) * soft((xx - SCARF[0]) / 14) * soft((SCARF[2] - xx) / 14)
        far = np.clip(np.hypot((xx - .34 * 1080) / 520, (yy - .49 * 1920) / 900), 0, 1); her = (1 - soft((k - (44 - 40 * far)) / 36)) * left * soft((xx - 135) / 20)
        his = (1 - left) * (1 - soft((k - LEAN + 14) / 14)); scarf = (box * soft((k - 2) / 24))[..., None]; q = q * (1 - scarf) + alone(0) * scarf
        glow = (4 * her * (1 - her) * np.clip(np.abs(q - p).mean(2) / 40, 0, 1))[..., None] * .16; a = np.maximum(her, his)[..., None]
        p = p * (1 - a) + q * a; p = p + (np.array([255, 214, 150], np.float32) - p) * glow
    return cool(lambda x: ease((x - .5) / .5))(p, max(k, 0), 94)


SEED = {n: 42 + 10 * i for i, n in enumerate(CLIPS)} | {'s1_ride': 342, 's3_her': 762, 's4_him': 372, 's5_gone': 492, 's5_close': 162, 's6_tea': 102, 's7_sip': 212, 's8_view': 422}   # the takes used in the reel
ltx.LOOK = {'s5_with': lambda p, k, count: farewell(k - count), 's5_gone': lambda p, k, count: farewell(k), 's6_tea': cool(lambda x: 1), 's8_view': phone_light}
ltx.P, ltx.PREFIX, ltx.CLIPS, ltx.SEED, ltx.ZOOM = P, 'aadhi_bench', CLIPS, SEED, {'s8_view': zoom_out}
ltx.NEG = ltx.NEG.replace('second rider, ', '') + ', choppy motion, low frame rate, repeated frames'     # some takes move only on every second frame: compare neighbouring frames before choosing one

if __name__ == '__main__':
    ltx.main('aadhi-bench-silent.mp4')
