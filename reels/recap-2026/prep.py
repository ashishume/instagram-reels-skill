"""Get the user's own files ready. Put the originals in private/ (never committed), then: python prep.py [--check]
  Feb.mov, march.MOV, august.MOV  -> private/cut/*.mp4  short, upright, 1080x1920, 24 fps, normal colours (two of them are HDR)
  and the exact frames that the paintings start from   -> frames/private/*.png
  June.DNG, July.heic                                  -> frames/private/june.png, boat.png
If the PC cannot open DNG or HEIC, export both as JPG (June.jpg, July.jpg) into private/; those are used first.
Needs av, numpy and pillow (ComfyUI's Python)."""
import sys
from fractions import Fraction
from pathlib import Path
import av, numpy as np
from PIL import Image, ImageOps

P = Path(__file__).resolve().parent; SRC, CUT, REF = P / 'private', P / 'private/cut', P / 'frames/private'
W, H, FPS = 1080, 1920, 24
VIDEOS = {  # original: (cut name, start, seconds, {picture: second in the original})
  'Feb.mov':    ('feb.mp4', 1.0, 3.0, {'feb_start': 2.3, 'you_feb': 5.5}),                  # bird overhead; the painting takes over at 2.3
  'march.MOV':  ('march.mp4', 2.0, 3.0, {'march_start': 3.2, 'you_march': 8.5}),            # the foam reaches him at about 4.0
  'august.MOV': ('august_hills.mp4', 84.2, 2.2, {}),                                        # an arm points at the hills
}
STILLS = {'June': 'june', 'July': 'boat'}


def find(stem, exts):
    have = {f.name.lower(): f for f in SRC.iterdir()} if SRC.is_dir() else {}
    return next((have[(stem + e).lower()] for e in exts if (stem + e).lower() in have), None)


def hlg_to_sdr(f, w, h):
    """iPhone HDR (HLG, BT.2020) to normal colours. Shown as it is, it looks grey and washed out."""
    a = f.reformat(width=w, height=h, format='yuv444p16le').to_ndarray()
    if a.shape[-1] == 3: a = np.moveaxis(a, -1, 0)            # PyAV versions differ: colours last or first
    y, cb, cr = a.reshape(3, h, w).astype(np.float32) / 256
    y, cb, cr = (y - 16) / 219, (cb - 128) / 224, (cr - 128) / 224
    e = np.clip(np.stack([y + 1.4746 * cr, y - .16455 * cb - .57135 * cr, y + 1.8814 * cb], -1), 0, 1)
    lin = np.where(e <= .5, e * e / 3, (np.exp((e - .55991073) / .17883277) + .28466892) / 12)
    lum = lin @ np.float32([.2627, .678, .0593]); lin = lin * np.maximum(lum, 1e-5)[..., None] ** .2 / .203 * .82
    lin = lin @ np.float32([[1.6605, -.1246, -.0182], [-.5876, 1.1329, -.1006], [-.0728, -.0083, 1.1187]]); lin = np.maximum(lin, 0)
    lin = np.where(lin < .7, lin, .7 + .3 * np.tanh((lin - .7) / .3))
    return (np.where(lin <= .0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - .055) * 255 + .5).astype(np.uint8)


def frames(path, start, seconds):
    """(time in the original, upright 1080x1920 picture)"""
    with av.open(str(path)) as c:
        v = c.streams.video[0]; v.thread_type = 'AUTO'; hlg = None
        c.seek(int(max(start - .5, 0) / v.time_base), stream=v)
        for f in c.decode(v):
            t = float(f.pts * v.time_base)
            if t < start - 1e-3: continue
            if t > start + seconds: return
            if hlg is None: hlg = int(f.color_trc) == 18
            turn = getattr(f, 'rotation', 0) or (-90 if f.width > f.height else 0)
            w, h = (H, W) if turn % 180 else (W, H)
            a = hlg_to_sdr(f, w, h) if hlg else f.reformat(width=w, height=h, format='rgb24').to_ndarray()
            yield t, np.ascontiguousarray(np.rot90(a, round(turn / 90)))


def video(src, name, start, seconds, pics):
    CUT.mkdir(parents=True, exist_ok=True); REF.mkdir(parents=True, exist_ok=True); k = 0
    with av.open(str(CUT / name), 'w') as o:
        st = o.add_stream('libx264', rate=FPS, options={'crf': '14'}); st.width, st.height, st.pix_fmt, st.time_base = W, H, 'yuv420p', Fraction(1, FPS)
        for t, a in frames(src, start, seconds):
            while k < seconds * FPS and t >= start + k / FPS - 1e-3:
                f = av.VideoFrame.from_ndarray(a, 'rgb24'); f.pts = k; k += 1
                for pk in st.encode(f): o.mux(pk)
        for pk in st.encode(): o.mux(pk)
    for pic, at in pics.items(): Image.fromarray(next(frames(src, at, 1))[1]).save(REF / f'{pic}.png')
    print(f'{src.name} -> private/cut/{name} ({k} frames)', *(f'frames/private/{p}.png' for p in pics))


def still(path):
    if path.suffix.lower() == '.dng':
        import rawpy
        with rawpy.imread(str(path)) as r: return Image.fromarray(r.postprocess(use_camera_wb=True))
    if path.suffix.lower() == '.heic':
        import pillow_heif; pillow_heif.register_heif_opener()
    return ImageOps.exif_transpose(Image.open(path)).convert('RGB')


if __name__ == '__main__':
    vids = {n: find(Path(n).stem, ['.mov', '.mp4']) for n in VIDEOS}; pics = {n: find(n, ['.jpg', '.jpeg', '.png', '.dng', '.heic']) for n in STILLS}
    for n, f in {**vids, **pics}.items(): print(f'{n:11s}', 'found ' + f.name if f else 'MISSING in private/')
    if '--check' in sys.argv: raise SystemExit(0 if all([*vids.values(), *pics.values()]) else 1)
    for n, f in vids.items():
        if f: video(f, *VIDEOS[n])
    for n, f in pics.items():
        if not f: continue
        try: im = still(f)
        except ImportError as e: print(f'{f.name}: {e.name} is not installed. Export it as {n}.jpg into private/ and run this again.'); continue
        REF.mkdir(parents=True, exist_ok=True); im.thumbnail((2000, 2000)); im.save(REF / f'{STILLS[n]}.png'); print(f'{f.name} -> frames/private/{STILLS[n]}.png')
