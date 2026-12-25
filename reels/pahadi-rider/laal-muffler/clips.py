"""Laal Muffler: this reel's shots. The video code itself is reels/pahadi-rider/pahadi-chai/gen_ltx.py, used as it is.
  python clips.py --check | --only s3_her --redo --seed 7 | --join      (same options as gen_ltx.py)
Joining needs ComfyUI's own Python. Result: output/laal-muffler-silent.mp4, then sound.py adds the sound."""
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parent / 'pahadi-chai'))
import gen_ltx as ltx

STILL = 'Static shot: the framing never changes and the background never moves. '      # never write "tripod": the model paints one into the picture
CLIPS = {   # name: (first picture, None, frames = 8n+1, (first, last) frame used, dissolve in frames, prompt)
 's1_ride': ('s1_ride.png', None, 89, (4, 62), 0,
   'Smooth, fluid, continuous side tracking shot. The camera drives right beside the motorcycle at the same speed, keeping the two riders the same size in the picture. The old man rides steadily from left to right with both hands on the handlebar, his wife sits close behind him with her arms around his waist the whole time and smiles. Both wheels spin, the motorcycle bobs gently on its suspension, her red scarf flutters behind her in the wind. Behind them the pine trees pass from right to left, while the lake and the far mountains hardly move at all. In front of the motorcycle there is only flat, empty, smooth white snow at the bottom edge, streaking past from right to left, always lower than the wheels. The two riders, both wheels and the whole motorcycle are completely visible from start to end; every tree stands behind the motorcycle, on the far side of the road. Light snowflakes drift past.'),
 's2_cold': ('s2_fix.png', None, 73, (4, 52), 0,
   STILL + 'The camera is locked. Smooth, fluid, continuous motion. The old man is freezing: his shoulders shiver, and he rubs his two flat hands quickly against each other in front of his chest, up and down, to warm them. He looks to the left at the hearth, his mouth stays closed. He stays in the same place in the picture. The small fire inside the stone hearth on the left flickers softly.'),
 's3_her': ('s3_her.png', None, 89, (4, 54), 0,
   STILL + 'Close-up. Smooth, fluid, continuous motion. The grey-haired woman looks to the right and giggles softly, her shoulders shake a little, her eyes crinkle with joy and she tilts her head slightly. She stays in the same view and never turns towards the camera. She does not speak. The orange firelight flickers softly on her face. Her red scarf and braid hang still.'),
 's4_give': ('s4_give.png', None, 73, (4, 40), 0,
   STILL + 'Close-up of two old hands holding a red wool scarf. The hands move slowly and gently a little to the right, offering the scarf, the soft wool sways a little and its fringes swing. The fingers stay the same. The fire in the background flickers softly.'),
 's5_wrap': ('s5_wrap.png', None, 97, (8, 70), 0,
   STILL + 'Close two-shot. Smooth, fluid, continuous motion. The grey-haired woman gently tucks the end of the red scarf in at the old man\'s chest with small slow movements of her hands and laughs softly, looking at him. The old man shakes his head very slightly, then gives in with a warm closed-mouth smile and looks at her. The scarf stays wrapped around his neck. Nobody speaks. The orange firelight flickers softly on both of them, snow falls behind the window.'),
 's6_photo': ('s6_photo.png', None, 73, (2, 40), 0,
   STILL + 'A small framed photograph stands completely still on a wooden shelf next to an old wooden door. The two children in the photograph are only a printed picture and never move. Only the warm orange firelight flickers softly over the frame, the shelf and the door, and a few tiny specks of dust float in the light.'),
 's7_with': ('s7_with.png', None, 121, (0, 150), 0,          # made longer with longer('s7_with', 112, 150); farewell() lets her go
   STILL + 'A quiet portrait of an old couple sitting side by side on a wooden bench. They stay in the same place and the same pose from start to end, their hands rest still, their faces stay turned to each other with a gentle closed-mouth smile. They only breathe calmly and blink slowly. Nobody speaks. The small fire in the hearth on the left burns softly and flickers, snow falls behind the small window.'),
 's8_close': ('s8_close.png', None, 97, (4, 82), 0,
   STILL + 'Quiet emotional close-up of an old man who holds a red wool scarf to his cheek. His hand stays raised next to his mouth in exactly the same place from start to end, his fingers keep holding the wool against his beard and never let go and never go down. Only his face moves, very little and very slowly: he looks down to the left, breathes in the smell of the wool, softly closes his eyes and keeps them closed, and the corner of his mouth rises into a very small tender smile. The blue wall and the window behind him stay plain and unchanged. He stays silent. Calm air.'),
 's9_view': ('s9_view.png', None, 97, (2, 82), 0,
   'Static epic wide shot, the framing never changes. Soft snowflakes fall slowly and evenly. Thin smoke rises slowly from the chimney. The small window of the stone house glows warm and flickers a little like firelight. The motorcycle stands completely still on its stand, nobody is there. Thin mist drifts slowly between the far hills. The house, the trees and the mountains do not move.'),
}
def ease(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)
def zoom_out(k, count, start=1.8, hold=6, still=14):
    """The last shot is filmed with a still camera; this is the zoom: from near the house and the bike to the full picture, then still. Returns (left, top, size), all 0 to 1."""
    t = ease((k - hold) / (count - 1 - hold - still)); size = 1 / (start ** (1 - t)); return .75 * (1 - size), .84 * (1 - size), size

def flows(a, b, us, steps=60):
    """Pictures between two pictures, at the parts us (0 to 1) of the way. The same idea as between() in Video Call, but for any moment, not only halfway. Returns the pictures and how badly the two disagree at the worst place."""
    import numpy as np, torch, torch.nn.functional as F
    dev = 'cuda' if torch.cuda.is_available() else 'cpu'; A, B = (torch.from_numpy(np.array(x, np.float32)).permute(2, 0, 1)[None].to(dev) / 255 for x in (a, b)); H, W = A.shape[2:]
    def warp(x, f):                # f: movement as a part of the picture, any size
        h, w = x.shape[2:]; f = F.interpolate(f, (h, w), mode='bilinear', align_corners=False).permute(0, 2, 3, 1)
        y, u = torch.meshgrid(torch.linspace(-1 + 1 / h, 1 - 1 / h, h, device=dev), torch.linspace(-1 + 1 / w, 1 - 1 / w, w, device=dev), indexing='ij'); return F.grid_sample(x, torch.stack([u, y], -1)[None] + f, padding_mode='border', align_corners=False)
    flow = torch.zeros(1, 2, H // 64, W // 64, device=dev)
    for d in (32, 16, 8, 4):
        size = (H // d, W // d); sa, sb = (F.interpolate(x, size, mode='area') for x in (A, B)); flow = F.interpolate(flow, (max(size[0] // 2, 4), max(size[1] // 2, 4)), mode='bilinear', align_corners=False).detach().requires_grad_(True); opt = torch.optim.Adam([flow], 4e-3 if d > 8 else 2e-3)
        for _ in range(steps):
            e = torch.sqrt((warp(sa, -flow) - warp(sb, flow)) ** 2 + 1e-4).mean(); s = torch.sqrt((flow[..., 1:] - flow[..., :-1]) ** 2 + 1e-7).mean() + torch.sqrt((flow[..., 1:, :] - flow[..., :-1, :]) ** 2 + 1e-7).mean()
            opt.zero_grad(); (e + .6 * s).backward(); opt.step()
    out = []
    with torch.no_grad():
        worst = float(F.avg_pool2d((warp(A, -flow) - warp(B, flow)).abs().mean(1, keepdim=True), 32, 8).max())
        for u in us:
            wa, wb = warp(A, -2 * u * flow), warp(B, 2 * (1 - u) * flow); off = F.avg_pool2d((wa - wb).abs().mean(1, keepdim=True), 9, 1, 4); k = ((off - .04) / .08).clamp(0, 1); w = u * (1 - k) + (u > .5) * k      # where the two do not agree, only one is shown: no double edges
            out.append(((wa * (1 - w) + wb * w)[0].permute(1, 2, 0).cpu().numpy() * 255).clip(0, 255).astype(np.uint8))
    return out, worst
def write(src, name, pics):
    """Saves pictures as the next file number of a clip."""
    import av
    from fractions import Fraction
    dst = src.with_name(f'{name}_{int(src.stem.split("_")[-2]) + 1:05d}_.mp4')
    with av.open(str(dst), 'w') as o:
        st = o.add_stream('libx264', rate=24, options={'crf': '8', 'preset': 'medium'}); st.height, st.width = pics[0].shape[:2]; st.pix_fmt, st.time_base = 'yuv444p', Fraction(1, 24)
        for i, a in enumerate(pics):
            f = av.VideoFrame.from_ndarray(a, 'rgb24'); f.pts = i
            for p in st.encode(f): o.mux(p)
        for p in st.encode(): o.mux(p)
    return dst
def longer(name, turn, count):
    """Makes a clip in which nobody moves longer: up to frame turn, then backwards. Frame 0, the painting itself, is left out."""
    import av
    src = ltx.newest(name); fr = [f.to_ndarray(format='rgb24') for f in av.open(str(src)).decode(video=0)]; order = [*range(1, turn + 1), *range(turn - 1, 0, -1)][:count]; print(write(src, name, [fr[i] for i in order]), len(order), 'frames')
def plain_wall(name, box, clean):
    """Evens out a dark patch the model put on a blue wall. box: x0, y0, x1, y1 where it may be; clean: a piece of the same wall that is right. Only blue wall is touched, never skin, beard or wool."""
    import av, numpy as np
    from scipy import ndimage as nd
    src = ltx.newest(name); out = []; x0, y0, x1, y1 = box; a, b, c, d = clean
    for f in av.open(str(src)).decode(video=0):
        p = f.to_ndarray(format='rgb24').astype(np.float32); q = p[y0:y1, x0:x1]; want = np.median(p[b:d, a:c].reshape(-1, 3), 0); blue = q[..., 2] - q[..., 0]
        wall = np.clip((blue - 25) / 25, 0, 1) * np.clip((q[..., 2] - 45) / 25, 0, 1); hard = (wall > .9).astype(np.float32); m = nd.gaussian_filter(hard, 12) + 1e-3; low = np.stack([nd.gaussian_filter(q[..., k] * hard, 12) / m for k in range(3)], -1)
        edge = np.ones(q.shape[:2], np.float32); r = np.linspace(0, 1, 30); edge[:, :30] *= r; edge[:30] *= r[:, None]; edge[-30:] *= r[::-1, None]
        q += (want - low) * (wall * edge * (m > .05))[..., None]; out.append(p.clip(0, 255).astype(np.uint8))
    print(write(src, name, out))
def glide(name, frames, limit=.16, leave=()):
    """The model likes to move drawn people only on every second or third frame. This keeps the drawn positions and lets everything glide evenly between them. leave: drawn positions after which nothing is changed. A blink or a hand that opens has no picture in between and breaks into pieces, so look at every new picture of a face or hand. Writes the next file number of the clip."""
    import av, numpy as np
    src = ltx.newest(name); fr = [f.to_ndarray(format='rgb24') for f in av.open(str(src)).decode(video=0)]; small = [f[::4, ::4].astype(float).mean(2) for f in fr]; d = [abs(a - b).mean() for a, b in zip(small[1:], small)]
    lo, hi = frames; hi = min(hi, len(fr)); keys = [lo] + [i for i in range(lo + 1, hi) if d[i - 1] > .45 * max(d[max(lo, i - 3):i + 2])]; out, done, bad = list(fr), 0, []
    for a, b in zip(keys, keys[1:]):
        if 1 < b - a <= 4:
            pics, worst = flows(fr[a], fr[b], [(i - a) / (b - a) for i in range(a + 1, b)]); bad.append((round(worst, 3), a))
            if worst < limit and a not in leave: out[a + 1:b] = pics; done += len(pics)
    dst = write(src, name, out)
    print(src.name, '->', dst.name, len(keys), 'drawn positions,', done, 'pictures between them; worst', sorted(bad)[::-1][:6])


KEEP = {}
def fit(im, w, h):
    """The middle of a picture, as large as possible, in w x h."""
    from PIL import Image
    iw, ih = im.size; s = max(w / iw, h / ih); x, y = (iw - w / s) / 2, (ih - h / s) / 2; return im.resize((w, h), Image.LANCZOS, (x, y, iw - x, ih - y))
def full(name, i):
    """Frame i of a clip as a 1080x1920 picture."""
    import av, numpy as np
    if name not in KEEP: KEEP[name] = [np.asarray(fit(f.to_image(), 1080, 1920)) for f in av.open(str(ltx.newest(name))).decode(video=0)]
    return KEEP[name][min(max(i, 0), len(KEEP[name]) - 1)].astype(np.float32)


START, LONG = 24, 104         # she begins to fade at this frame of the shot, and needs this many frames until nothing is left (104 = 4.3 s)
LINE_UP = (1.03692, 1.05447, .034837)      # frames/s7_gone.png is cut a little differently from s7_with.png: width, height and shift that lay one exactly on the other (measured)
def quiet_room():
    """The painting without her and without the fire, lined up with the clip, as soft as a video frame and in the colours of the clip."""
    import numpy as np
    from PIL import Image
    from scipy.ndimage import gaussian_filter
    if 'room' not in KEEP:
        a, d, c = LINE_UP; w, h = 768, 1344; im = fit(Image.open(P / 'frames/s7_gone.png').convert('RGB'), w, h)
        im = im.transform((w, h), Image.AFFINE, (a, 0, (1 - a + c) * w / 2, 0, d, (1 - d) * h / 2), Image.BICUBIC).resize((1080, 1920), Image.LANCZOS)
        g = gaussian_filter(np.asarray(im, np.float32), (.8, .8, 0)); like = np.mean([full('s7_with', i) for i in (20, 40, 60)], 0); part = lambda q: q[1330:1500, 540:560].mean((0, 1)); wall = lambda q: q[560:900, 60:380].mean((0, 1))
        KEEP['room'] = np.clip(g * (wall(like) / wall(g)), 0, 255)
    return KEEP['room']
def where():
    """Two soft masks (0 to 1): where she is, and where the fire and its light on the stones are."""
    import numpy as np
    from scipy.ndimage import binary_opening, gaussian_filter, label, maximum_filter
    if 'her' not in KEEP:
        a = np.mean([full('s7_with', i) for i in (0, 30, 60, 90)], 0); d = gaussian_filter(np.abs(a - quiet_room()).mean(2), 4) > 14; d[:940] = False; d[1850:] = False; d[:, 535:] = False; d[:, :225] = False
        d = binary_opening(d, iterations=5); n, _ = label(d); big = np.bincount(n.ravel())[1:].argmax() + 1; m = maximum_filter((n == big).astype(np.float32), 41); m = gaussian_filter(m, 9)
        KEEP['her'] = (m * np.clip((548 - np.arange(1080)) / 8, 0, 1) * np.clip((1864 - np.arange(1920)) / 10, 0, 1)[:, None])[..., None]      # the painting ends at line 1868
        yy, xx = np.mgrid[:1920, :1080]; f = np.clip((262 - xx) / 24, 0, 1) * np.clip((yy - 1050) / 40, 0, 1) * np.clip((1560 - yy) / 60, 0, 1); KEEP['fire'] = (f * (1 - KEEP['her'][..., 0])).astype(np.float32)[..., None]
    return KEEP['her'], KEEP['fire']
def blue(p, a):
    """The firelight leaves the room: a = 0 warm, 1 quiet blue. The red scarf keeps most of its colour, and the window is blue already."""
    import numpy as np
    red = np.clip((p[..., 0] - 1.9 * np.maximum(p[..., 1], p[..., 2])) / 40, 0, 1)[..., None]; night = np.clip((p[..., 2] - p[..., 0]) / 30, 0, 1)[..., None]; k = a * (1 - .55 * red) * (1 - .8 * night); return p * (1 - k * np.array([.50, .33, -.02], np.float32))
def farewell(p, t, count):
    """Shot 7, t = frame of the shot. She goes very slowly, from her shoes up, her face last, with a breath of warm light in her. The fire sinks with her and the room turns blue."""
    import numpy as np
    p = full('s7_with', t); wall = lambda q: q[560:900, 60:380].mean((0, 1))
    if 'light' not in KEEP: KEEP['light'] = np.mean([wall(full('s7_with', j)) for j in (20, 40, 60)], 0)
    p = np.clip(p * (KEEP['light'] / wall(p)), 0, 255); g = quiet_room(); her, fire = where()
    yy, xx = np.mgrid[:1920, :1080].astype(np.float32); far = np.clip(np.hypot((xx - 370) / 420, (yy - 1080) / 800), 0, 1)
    c = np.clip((t - START - (1 - far) * LONG * .28) / (LONG * .72), 0, 1); left = (1 - c ** 1.7)[..., None]; burn = 1 - ease((t - START) / (LONG * .85))
    q = p * (1 - her) + (p * left + g * (1 - left)) * her; q = q * (1 - fire) + (q * burn + g * (1 - burn)) * fire
    q = q + (np.array([255, 214, 150], np.float32) - q) * (4 * left * (1 - left) * her * np.clip(np.abs(p - g).mean(2) / 40, 0, 1)[..., None] * .14)
    return blue(q, ease((t - START - LONG * .2) / (LONG * .85)))


SEED = {'s1_ride': 242, 's2_cold': 352, 's3_her': 62, 's4_give': 72, 's5_wrap': 82, 's6_photo': 92, 's7_with': 102, 's8_close': 412, 's9_view': 122}      # the takes in the film; then glide() on s3 (leave=[13, 15, 23], a fast turn and a blink), s4, s5 (leave=[66], a blink), s8, nothing on s2 (rubbing hands break), plain_wall() on s8 and longer() on s7
ltx.P, ltx.PREFIX, ltx.CLIPS, ltx.SEED, ltx.ZOOM = P, 'laal_muffler', CLIPS, SEED, {'s9_view': zoom_out}
ltx.LOOK = {'s7_with': farewell}
ltx.NEG = ltx.NEG.replace('second rider, ', '') + ', talking, speaking, choppy motion, low frame rate, repeated frames'

if __name__ == '__main__':
    ltx.main('laal-muffler-silent.mp4')
