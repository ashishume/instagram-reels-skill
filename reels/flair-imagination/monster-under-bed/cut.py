"""Joins the shots into output/monster-under-bed.mp4 (1080 x 1920, 24 pictures a second, no voice).
CUT: clip, first frame (-8 = hold the first picture for 8 frames), number of frames, loudness of its own sounds (or a list: from frame, loudness). TUNES: file, start in it (s), first frame, last frame, loudness, fade in and out (s)."""
import av, numpy as np
from fractions import Fraction
from pathlib import Path
from PIL import Image
O = Path(__file__).resolve().parent / 'output'; FPS, SR = 24, 48000
from edit import CUT, TUNES

def sound(f):
    c = av.open(str(f)); r = av.AudioResampler('fltp', 'stereo', SR); return np.concatenate([x.to_ndarray() for q in c.decode(audio=0) for x in r.resample(q)], 1).astype(np.float32)

def fade(w, a, b):
    a, b = int(a * SR), int(b * SR)
    if a: w[:, :a] *= np.linspace(0, 1, a)
    if b: w[:, -b:] *= np.linspace(1, 0, b)
    return w

def main():
    T = sum(c[2] for c in CUT); at = lambda f: f * SR // FPS; x = np.zeros((2, at(T)), np.float32); n = 0
    out = av.open(str(O / 'monster-under-bed.mp4'), 'w', options={'movflags': '+faststart'})
    v = out.add_stream('libx264', FPS, options={'crf': '17', 'preset': 'medium'}); q = v.codec_context; q.width, q.height, q.pix_fmt, q.time_base = 1080, 1920, 'yuv420p', Fraction(1, FPS)
    s = out.add_stream('aac', SR); q = s.codec_context; q.bit_rate, q.layout, q.format = 192000, 'stereo', 'fltp'; v.codec_context.open(); s.codec_context.open()
    for name, a, k, own in CUT:
        f = O / f'clip/{name}.mp4'; h = max(-a, 0); fr = [y.to_image() for y in av.open(str(f)).decode(video=0)]; fr = ([fr[0]] * h + fr)[a + h:a + h + k]; assert len(fr) == k, f'{name}: only {len(fr)}'
        w = fade(np.pad(sound(f), ((0, 0), (at(h), 0)))[:, at(a + h):at(a + h + k)].copy(), .01, .03); i = at(n); w = w[:, :x.shape[1] - i]; g = own if isinstance(own, list) else [(0, own)]; x[:, i:i + w.shape[1]] += w * np.interp(np.arange(w.shape[1]), [at(p) for p, _ in g], [y for _, y in g]).astype(np.float32); print(f'{n / FPS:5.2f} s  {name}')
        for im in fr: q = av.VideoFrame.from_image(im.resize((1080, 1920), Image.LANCZOS)); q.pts, q.time_base = n, Fraction(1, FPS); n += 1; out.mux(v.encode(q))
    out.mux(v.encode())
    for name, st, a, b, vol, i, o in TUNES:
        if not (O / f'clip/{name}.mp4').exists(): print('no tune yet:', name); continue
        w = sound(O / f'clip/{name}.mp4'); w = w / (np.sqrt((w ** 2).mean()) + 1e-6) * .13; w = fade(w[:, int(st * SR):][:, :at(b) - at(a)].copy(), i, o); x[:, at(a):at(a) + w.shape[1]] += w * vol
    x = np.tanh(fade(x, 0, .06) * 1.1); x *= .89 / max(np.abs(x).max(), 1e-6)
    for p in range(0, x.shape[1], 1024): q = av.AudioFrame.from_ndarray(np.ascontiguousarray(x[:, p:p + 1024]), 'fltp', 'stereo'); q.sample_rate, q.pts, q.time_base = SR, p, Fraction(1, SR); out.mux(s.encode(q))
    out.mux(s.encode()); out.close(); print(f'{T / FPS:.2f} s')

if __name__ == '__main__': main()
