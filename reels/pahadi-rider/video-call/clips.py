"""Video Call: this reel's shots. The video code itself is reels/pahadi-rider/pahadi-chai/gen_ltx.py, used as it is.
  python clips.py --check | --only s3_girl --redo --seed 7 | --join      (same options as gen_ltx.py)
Joining needs ComfyUI's own Python. Result: output/video-call-silent.mp4, then sound.py adds the sound."""
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parent / 'pahadi-chai'))
import gen_ltx as ltx

STILL = 'Static shot: the framing never changes and the background never moves. '      # never write "tripod": the model paints one into the picture
CLIPS = {   # name: (first picture, None, frames = 8n+1, (first, last) frame used, dissolve in frames, prompt)
 's1_arrive': ('s1_arrive.png', None, 89, (15, 70), 0,
   STILL + 'The motorcycle rolls forward very slowly at walking speed for only one or two metres towards the bench, its wheels barely turning, slows down even more and comes to a gentle complete stop beside the tea house. The old man puts his left boot flat on the gravel, the rear suspension settles softly and he sits still. The brake light glows. White steam rises slowly from the brass samovar, the small flags and golden leaves stir in a light breeze.'),
 's2_play': ('s2_play.png', None, 121, (0, 57), 0,     # made at half speed; every_second('s2_play') keeps the frames that move, so (0, 57) counts those
   'Very slow motion. ' + STILL + 'Smooth, fluid, continuous motion. Two small children run across the grass from left to right in very slow motion: the girl in the yellow sweater runs in front, laughing with closed eyes, her braids and her skirt float, and the boy in the blue sweater runs behind her with outstretched arms, laughing. Both keep facing right. Their legs move naturally one after the other. They move forward only a little and stay inside the picture. Behind them the old man sits still on the bench, watches them and smiles, holding his glass in the same place. The glass at the left end of the bench does not move.'),
 's3_girl': ('s3_fix.png', None, 89, (0, 41), 0,     # made at half speed, like s2_play
   'Very slow motion. ' + STILL + 'Smooth, fluid, continuous motion. The little girl giggles happily, her whole face laughs, her shoulders shake very gently, her eyes crinkle, her braids and red ribbons sway softly. She stays in the same place in the middle of the picture. Behind her the boy laughs and holds his golden leaves. Nobody speaks.'),
 's4_with': ('s4_with.png', None, 121, (0, 120), 0,
   STILL + 'A quiet portrait of two small children who pose for a photograph. They stand rooted to the same spot from start to end, hand in hand, feet together, legs straight and motionless, both shoes planted on the grass. Nobody walks, nobody steps, nobody comes nearer. Only their faces move: they giggle quietly with closed happy eyes, blink, and tilt their heads a tiny bit. Behind them the old man sits still on the bench and smiles. Nobody speaks.'),
 's5_smile': ('s5_smile.png', None, 73, (8, 54), 0,
   STILL + 'Close-up. The old man looks at the grass on the left. His head stays turned to the left the whole time, never turns towards the camera and hardly moves. His mouth stays closed, no teeth. Little by little his smile gets smaller and disappears, the corners of his mouth sink, his eyebrows draw together softly and his eyes become sad and wet. His eyes stay open and look down to the left. He stays silent. Calm air, his scarf and hair hang still.'),
 's6_call': ('s6_fix.png', None, 73, (2, 57), 0,
   STILL + 'The camera is locked and nothing slides sideways. The old man holds the phone completely still in his hand, always in the same place in the picture. On the phone screen the young man in the upper half waves his raised hand from side to side and smiles, and the young woman in the lower half waves her raised hand from side to side and laughs, snow falls softly behind her. The lake shimmers softly.'),
 's7_daughter': ('s7_daughter.png', None, 73, (2, 48), 0,
   STILL + 'Close-up. Smooth, fluid, continuous motion. The young woman laughs silently with her whole face, her shoulders shake a little, her eyes crinkle. Then she looks a little lower, her laugh slowly becomes a tender, quiet smile and her eyes shine. She keeps holding the glass in the same place. She does not speak. Snow falls slowly behind the window.'),
 's8_end': ('s8_fix.png', None, 73, (22, 56), 0,
   STILL + 'Close-up from the side. The old man smiles at the phone and nods once gently, then his thumb taps the phone, its cool light on his face goes out, and he lowers the phone slowly down out of the picture. His smile fades. He does not speak. He keeps looking to the right.'),
 's9_tears': ('s9_tears.png', None, 97, (5, 70), 0,
   STILL + 'Emotional close-up. Smooth, fluid, continuous motion. One single tear rolls slowly down the old man\'s cheek into his grey beard. He lifts the small glass to his lips, takes one slow small sip and lowers it again to below his chin. His wet eyes blink slowly once and a very small loving smile appears. His head hardly moves. He stays silent. Thin steam rises from the glass. Calm air, his scarf hangs still.'),
 's10_view': ('s10_view.png', None, 97, (0, 81), 0,
   'Static epic wide shot, the framing never changes. The old man sits quietly on the bench with his back to us and only breathes calmly. The motorcycle stands completely still on its stand. The sun rises very slowly over the ridge and warm golden light spreads across the peaks and the lake. Thin mist drifts slowly over the water, the reflection shimmers softly, thin steam rises from the glass on the bench, the small flags stir. The birch leaves only tremble on their branches; the open sky stays clear and empty.'),
}
def ease(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)
def cool(amount):
    """The warm light leaves with the children. amount: part of the shot (0 to 1) -> how far it has cooled (0 to 1)."""
    def look(p, k, count):
        a = amount(k / (count - 1)); p = p.copy(); p[..., 0] *= 1 - .12 * a; p[..., 1] *= 1 - .055 * a; return p
    return look
def zoom_out(k, count, start=1.75, hold=6, still=14):
    """The last shot is filmed with a still camera; this is the zoom: from near the bench to the full picture, then still. Returns (left, top, size), all 0 to 1."""
    t = ease((k - hold) / (count - 1 - hold - still)); size = 1 / (start ** (1 - t)); return .06 * (1 - size) / (1 - 1 / start), .9 * (1 - size), size


def every_second(name):
    """The model likes to move drawn people only on every second frame. Made at half speed and thinned out here, the shot is smooth at normal speed. Writes the next file number of the clip. (Same as in Aadhi Bench.)"""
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


def between(a, b, steps=60):
    """The picture halfway between two pictures: finds how things moved from a to b, then moves both halfway. a, b: height x width x 3, 0 to 255."""
    import numpy as np, torch, torch.nn.functional as F
    A, B = (torch.from_numpy(np.array(x, np.float32)).permute(2, 0, 1)[None] / 255 for x in (a, b)); H_, W_ = A.shape[2:]
    def warp(x, f):                # f: movement as a part of the picture, any size
        h, w = x.shape[2:]; f = F.interpolate(f, (h, w), mode='bilinear', align_corners=False).permute(0, 2, 3, 1)
        y, u = torch.meshgrid(torch.linspace(-1 + 1 / h, 1 - 1 / h, h), torch.linspace(-1 + 1 / w, 1 - 1 / w, w), indexing='ij'); return F.grid_sample(x, torch.stack([u, y], -1)[None] + f, padding_mode='border', align_corners=False)
    flow = torch.zeros(1, 2, H_ // 64, W_ // 64)
    for d in (32, 16, 8, 4):
        size = (H_ // d, W_ // d); sa, sb = (F.interpolate(x, size, mode='area') for x in (A, B)); flow = F.interpolate(flow, (max(size[0] // 2, 4), max(size[1] // 2, 4)), mode='bilinear', align_corners=False).detach().requires_grad_(True); opt = torch.optim.Adam([flow], 4e-3 if d > 8 else 2e-3)
        for _ in range(steps):
            e = torch.sqrt((warp(sa, -flow) - warp(sb, flow)) ** 2 + 1e-4).mean(); s = torch.sqrt((flow[..., 1:] - flow[..., :-1]) ** 2 + 1e-7).mean() + torch.sqrt((flow[..., 1:, :] - flow[..., :-1, :]) ** 2 + 1e-7).mean()
            opt.zero_grad(); (e + .6 * s).backward(); opt.step()
    with torch.no_grad():
        wa, wb = warp(A, -flow), warp(B, flow); off = F.avg_pool2d((wa - wb).abs().mean(1, keepdim=True), 9, 1, 4); k = ((off - .04) / .08).clamp(0, 1) * .5      # where the two do not agree, only one of them is shown: no double edges
        m = wa * (.5 - k) + wb * (.5 + k)
    global worst; worst = float(F.avg_pool2d((wa - wb).abs().mean(1, keepdim=True), 32, 8).max())       # how badly the two disagree at the worst place
    return (m[0].permute(1, 2, 0).numpy() * 255).clip(0, 255)
def fill_in(name, frames=None):
    """For a good take that moves only on every second frame: each repeated picture is replaced by the one halfway between its neighbours. Writes the next file number of the clip."""
    import av, numpy as np
    from fractions import Fraction
    src = ltx.newest(name); fr = [f.to_ndarray(format='rgb24') for f in av.open(str(src)).decode(video=0)]; small = [f[::4, ::4].astype(float).mean(2) for f in fr]; d = [abs(a - b).mean() for a, b in zip(small[1:], small)]
    out, done, bad = list(fr), 0, []
    for i in range(1, len(fr) - 1):
        if (frames is None or frames[0] <= i < frames[1]) and d[i - 1] < .35 * d[i] and d[i] > 1:# a repeat of the picture before it
            m = between(fr[i - 1], fr[i + 1]).astype(np.uint8); bad.append((round(worst, 3), i))
            if worst < .1: out[i] = m; done += 1        # fast hands and feet break in between: there the drawn picture stays
    dst = src.with_name(f'{name}_{int(src.stem.split("_")[-2]) + 1:05d}_.mp4')
    with av.open(str(dst), 'w') as o:
        st = o.add_stream('libx264', rate=24, options={'crf': '8', 'preset': 'medium'}); st.height, st.width = fr[0].shape[:2]; st.pix_fmt, st.time_base = 'yuv444p', Fraction(1, 24)
        for i, a in enumerate(out):
            f = av.VideoFrame.from_ndarray(a, 'rgb24'); f.pts = i
            for p in st.encode(f): o.mux(p)
        for p in st.encode(): o.mux(p)
    print(src.name, '->', dst.name, done, 'pictures filled in of', len(bad), sorted(bad)[::-1][:60])


def clean_sky(name, down=520, reach=14):
    """Takes stray leaves out of the sky of a clip with a still camera: a pixel that is suddenly different gets its usual colour from the pictures around it. Writes the next file number."""
    import av, numpy as np
    from fractions import Fraction
    from scipy.ndimage import gaussian_filter, maximum_filter
    src = ltx.newest(name); fr = np.stack([f.to_ndarray(format='rgb24') for f in av.open(str(src)).decode(video=0)]); out = fr.copy(); edge = np.clip((down - np.arange(down)) / 60, 0, 1)[:, None]
    for i in range(len(fr)):
        a, b = max(0, i - reach), min(len(fr), i + reach + 1); usual = np.median(fr[a:b:2, :down], 0); odd = np.abs(fr[i, :down] - usual).max(2) > 22; m = (gaussian_filter(maximum_filter(odd.astype(np.float32), 15), 3) * edge)[..., None]
        out[i, :down] = fr[i, :down] * (1 - m) + usual * m
    dst = src.with_name(f'{name}_{int(src.stem.split("_")[-2]) + 2:05d}_.mp4')
    with av.open(str(dst), 'w') as o:
        st = o.add_stream('libx264', rate=24, options={'crf': '8', 'preset': 'medium'}); st.height, st.width = fr[0].shape[:2]; st.pix_fmt, st.time_base = 'yuv444p', Fraction(1, 24)
        for i, x in enumerate(out):
            f = av.VideoFrame.from_ndarray(x, 'rgb24'); f.pts = i
            for q in st.encode(f): o.mux(q)
        for q in st.encode(): o.mux(q)
    print(src.name, '->', dst.name)


KEEP = {}
def full(name, i):
    """Frame i of a clip as a 1080x1920 picture."""
    import av, numpy as np
    from PIL import Image
    if name not in KEEP:
        KEEP[name] = []
        for f in av.open(str(ltx.newest(name))).decode(video=0):
            im = f.to_image(); w, h = im.size; s = max(1080 / w, 1920 / h); x, y = (w - 1080 / s) / 2, (h - 1920 / s) / 2; KEEP[name].append(np.asarray(im.resize((1080, 1920), Image.LANCZOS, (x, y, w - x, h - y))))
    return KEEP[name][min(max(i, 0), len(KEEP[name]) - 1)].astype(np.float32)
def painting(name):
    """A painting, as soft as a video frame, 1080x1920."""
    import numpy as np
    from PIL import Image
    im = Image.open(P / f'frames/{name}.png').convert('RGB'); w, h = im.size; s = max(768 / w, 1344 / h); x, y = (w - 768 / s) / 2, (h - 1344 / s) / 2
    return np.asarray(im.resize((768, 1344), Image.LANCZOS, (x, y, w - x, h - y)).resize((1080, 1920), Image.LANCZOS), np.float32)
def grass():
    """The same place without the children: the painting s4_gone, in exactly the colours of the clip (the model warms them a little)."""
    import numpy as np
    from scipy.ndimage import gaussian_filter
    if 'grass' not in KEEP:
        g = painting('s4_gone'); g = gaussian_filter(g, (.8, .8, 0)); like = np.mean([full('s4_with', i) for i in (20, 40, 60)], 0)[1050:1850, 740:1060]; own = g[1050:1850, 740:1060]
        KEEP['grass'] = np.clip((g - own.mean((0, 1))) * (like.std((0, 1)) / own.std((0, 1))) + like.mean((0, 1)), 0, 255)
    return KEEP['grass']
def where_children():
    """How much each pixel belongs to the children (0 to 1): the place where the two paintings differ, a little wider with a soft edge. Never his boots."""
    import numpy as np
    from scipy.ndimage import binary_opening, gaussian_filter, maximum_filter
    if 'mask' not in KEEP:
        d = gaussian_filter(np.abs(painting('s4_with') - painting('s4_gone')).mean(2), 5) > 13; d[:780] = False; d[:, 800:] = False; d[:1015, 640:] = False; d = maximum_filter(binary_opening(d, iterations=4).astype(np.float32), 71); d[:792] = 0
        d[1015:, 560:720] = np.maximum(d[1015:, 560:720], d[1015:, 540:541]); m = gaussian_filter(d, 10); m[:998] *= np.clip((633 - np.arange(1080)) / 4, 0, 1); KEEP['mask'] = m[..., None]        # up to the edge of his boot, not further
    return KEEP['mask']


SPOT = (604, 620, 1004, 1331)       # shot 6: the part of the 1080x1920 picture that holds the phone. It is animated on its own, larger, or the two faces hardly move
GLASS = ((84, 84), (704, 84), (697, 590), (679, 690), (681, 780), (686, 1070), (636, 1165), (588, 1262), (568, 1317), (44, 1317))      # the phone's screen without the thumb, in a 788x1400 picture of SPOT
SCREEN = {'s6_screen': ('s6_screen.png', None, 73, (2, 57), 0,
   STILL + 'A phone screen with a video call, two pictures one above the other. In the upper picture the young man smiles and waves his raised open hand from side to side in a friendly way. In the lower picture the young woman laughs and waves her raised open hand from side to side, snow falls slowly behind her. Both nod a little and blink. The phone, its black frame, the line between the two pictures and the thumb stay completely still. Nobody speaks.')}
def screen_picture():
    """Cuts frames/s6_screen.png out of frames/s6_fix.png."""
    from PIL import Image
    im = Image.open(P / 'frames/s6_fix.png').convert('RGB'); w, h = im.size; s = max(1080 / w, 1920 / h); x, y = (w - 1080 / s) / 2, (h - 1920 / s) / 2
    im.resize((1080, 1920), Image.LANCZOS, (x, y, w - x, h - y)).crop(SPOT).resize((788, 1400), Image.LANCZOS).save(P / 'frames/s6_screen.png')
def call_screen(p, k, count):
    """Lays the larger, moving faces onto the phone, and follows the phone if the camera creeps."""
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
    l, t, r, b = SPOT; w, h = r - l, b - t; i = k + CLIPS['s6_call'][3][0]
    if 'glass' not in KEEP:
        m = Image.new('L', (788, 1400)); ImageDraw.Draw(m).polygon(GLASS, fill=255); KEEP['glass'] = np.asarray(m.filter(ImageFilter.GaussianBlur(3)).resize((w, h), Image.LANCZOS), np.float32)[..., None] / 255
        gray = lambda q: Image.fromarray(q.astype(np.uint8)).convert('L').filter(ImageFilter.GaussianBlur(1.5)); edge = lambda g: (lambda g: np.stack([np.gradient(g, axis=0), np.gradient(g, axis=1)]))(np.asarray(g, np.float32))
        frame = 1 - np.asarray(Image.fromarray((KEEP['glass'][..., 0] * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)), np.float32) / 255; first = edge(gray(full('s6_call', 0)).crop(SPOT)) * frame; last = gray(full('s6_call', 72)); best = (9e9,)
        for step, area in ((4, 28), (1, 4)):       # how much larger is the phone in the last picture, and where? (the camera creeps in)
            mid = best[1:] if len(best) > 1 else (1.03, 0, 0)
            for z in mid[0] + np.arange(-3, 4) * (.01 if step == 4 else .003):
                for dx in range(mid[1] - area, mid[1] + area + 1, step):
                    for dy in range(mid[2] - area, mid[2] + area + 1, step):
                        q = last.transform((w, h), Image.AFFINE, (z, 0, l + dx + (1 - z) * w / 2, 0, z, t + dy + (1 - z) * h / 2), Image.BILINEAR); e = np.abs(edge(q) * frame - first).mean(); best = min(best, (e, float(z), dx, dy))
        KEEP['move'] = best[1:]; print('phone moves: size, x, y', KEEP['move'])
    z, dx, dy = KEEP['move']; u = i / 72; z, dx, dy = 1 + (z - 1) * u, dx * u, dy * u; cx, cy = (l + r) / 2, (t + b) / 2
    face = full_picture('s6_screen', i); face = Image.fromarray(face).resize((w, h), Image.LANCZOS); big = Image.new('RGB', (1080, 1920)); big.paste(face, (l, t)); mask = np.zeros((1920, 1080, 1), np.float32); mask[t:b, l:r] = KEEP['glass']
    shift = lambda im: np.asarray(im.transform((1080, 1920), Image.AFFINE, (1 / z, 0, cx - (cx + dx) / z, 0, 1 / z, cy - (cy + dy) / z), Image.BICUBIC), np.float32); a = shift(Image.fromarray((mask[..., 0] * 255).astype(np.uint8)))[..., None] / 255
    return p * (1 - a) + shift(big) * a
def full_picture(name, i):
    """Frame i of a clip in its own size."""
    import av
    if name + '*' not in KEEP: KEEP[name + '*'] = [f.to_ndarray(format='rgb24') for f in av.open(str(ltx.newest(name))).decode(video=0)]
    return KEEP[name + '*'][min(i, len(KEEP[name + '*']) - 1)]


START, LONG = 10, 102         # the children begin to fade at this frame of the shot, and need this many frames until nothing is left (102 = 4.25 s)
STEADY = 90         # the clip of the bench shot flashes after this frame, so from here it plays backwards (everything in it stands still)
def bench(t):
    """Frame t of the bench shot, always in the same light."""
    import numpy as np
    p = full('s4_with', t if t <= STEADY else 2 * STEADY - t).astype(np.float32); part = lambda q: q[1050:1850, 740:1060].mean((0, 1))
    if 'light' not in KEEP: KEEP['light'] = np.mean([part(full('s4_with', i)) for i in (20, 40, 60)], 0)
    return np.clip(p * (KEEP['light'] / part(p)), 0, 255)
def farewell(p, t, count):
    """The bench shot, t = frame of the shot. The clip itself stands perfectly still, so only the children change: the empty grass comes through them very slowly, from the shoes up. Their faces go last, with a breath of warm light in them."""
    import numpy as np
    p = bench(t)
    yy, xx = np.mgrid[:1920, :1080].astype(np.float32); far = np.clip(np.hypot((xx - 370) / 420, (yy - 1010) / 800), 0, 1)
    c = np.clip((t - START - (1 - far) * LONG * .28) / (LONG * .72), 0, 1); left = (1 - c ** 1.7)[..., None]; m = where_children(); g = grass()
    q = p * (1 - m) + (p * left + g * (1 - left)) * m; q = q + (np.array([255, 214, 150], np.float32) - q) * (4 * left * (1 - left) * m * np.clip(np.abs(p - g).mean(2) / 40, 0, 1)[..., None] * .14)
    return cool(lambda x: ease((x - .45) / .55))(q, t, count)


SEED = {n: 42 + 10 * i for i, n in enumerate(CLIPS)} | {'s2_play': 352, 's3_girl': 162, 's4_with': 182, 's5_smile': 282, 's6_call': 192, 's7_daughter': 112, 's8_end': 122, 's9_tears': 132, 's10_view': 132}   # the takes used in the reel
# After animating: every_second('s2_play'), every_second('s3_girl'); fill_in for s5_smile (8, 54), s7_daughter (2, 48), s8_end (22, 56) and s9_tears (5, 70); clean_sky('s10_view'); the faces on the phone are SCREEN, seed 142.
ltx.P, ltx.PREFIX, ltx.CLIPS, ltx.SEED = P, 'video_call', CLIPS, SEED
ltx.ZOOM = {'s10_view': zoom_out}
ltx.LOOK = {'s6_call': call_screen, 's4_with': farewell}
ltx.NEG = ltx.NEG.replace('second rider, ', '') + ', talking, speaking, choppy motion, low frame rate, repeated frames'     # some takes move only on every second frame: compare neighbouring frames before choosing one

if __name__ == '__main__':
    ltx.main('video-call-silent.mp4')
