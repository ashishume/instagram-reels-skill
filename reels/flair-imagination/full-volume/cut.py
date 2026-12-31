"""Joins the shots of story.py into one video: python cut.py -> output/full-volume.mp4 (1080 x 1920, 24 pictures a second, no voice).
CUT: clip, first frame, number of frames, loudness of the clip's own sounds, loudness of the tune."""
import av, numpy as np
from fractions import Fraction
from pathlib import Path
from PIL import Image
from scipy.signal import butter, sosfilt
O = Path(__file__).resolve().parent / 'output'; FPS, SR = 24, 48000
# The cuts sit on the beat of the tune: one beat is 13.48 pictures, the first one falls on picture 10, when Grandma's eyes open.
CUT = [
 ('s0_hook_1', 15, 37, 1.0, .75), ('s1_walk_1', 4, 40, .5, .7), ('s2_dog_2', 6, 27, .5, .8), ('s3_dance_1', 19, 54, .5, .95),
 ('s4_turn_1', 8, 41, .7, .6), ('s5_lift_1', 12, 40, .5, .7), ('s6_truck_1', 4, 41, .6, 1.05),
]
MUSIC, BEAT = 'music_1', 10 / FPS; BAR = 4 * .5617
PARTS = [(2.26, 2.26 + 3 * BAR), (2.26 + BAR, 10.8)]      # the steady part of the tune; it goes back two bars once, so that it is long enough

def sound(f):
    c = av.open(str(f)); r = av.AudioResampler('fltp', 'stereo', SR); a = [x.to_ndarray() for q in c.decode(audio=0) for x in r.resample(q)]
    return np.concatenate(a, 1).astype(np.float32)

def main():
    T = sum(c[2] for c in CUT); N = T * SR // FPS; fx = np.zeros((2, N), np.float32); vol = np.zeros(N, np.float32); t = 0
    out = av.open(str(O / 'full-volume.mp4'), 'w', options={'movflags': '+faststart'})
    v = out.add_stream('libx264', FPS, options={'crf': '17', 'preset': 'medium'}); q = v.codec_context; q.width, q.height, q.pix_fmt, q.time_base = 1080, 1920, 'yuv420p', Fraction(1, FPS)
    s = out.add_stream('aac', SR); s.codec_context.bit_rate = 192000; s.codec_context.layout = 'stereo'; s.codec_context.format = 'fltp'
    v.codec_context.open(); s.codec_context.open(); n = 0
    for name, a, k, own, tune in CUT:
        f = O / f'clip/{name}.mp4'; fr = [x.to_image() for x in av.open(str(f)).decode(video=0)][a:a + k]; assert len(fr) == k, f'{name} is too short: {len(fr)}'
        for im in fr:
            q = av.VideoFrame.from_image(im.resize((1080, 1920), Image.LANCZOS)); q.pts, q.time_base = n, Fraction(1, FPS); n += 1; out.mux(v.encode(q))
        i, m = t * SR // FPS, k * SR // FPS; w = sound(f)[:, a * SR // FPS:][:, :m]; e = min(480, w.shape[1] // 2); w[:, :e] *= np.linspace(0, 1, e); w[:, -e:] *= np.linspace(1, 0, e)
        fx[:, i:i + w.shape[1]] += w * own; vol[i:i + m] = tune; t += k
    out.mux(v.encode())
    w = sound(O / f'clip/{MUSIC}.mp4'); q = 480; f = np.linspace(0, 1, q); p = [w[:, int(a * SR):int(b * SR) + (q if j == 0 else 0)].copy() for j, (a, b) in enumerate(PARTS)]
    p[0][:, -q:] = p[0][:, -q:] * f[::-1] + p[1][:, :q] * f; m = np.concatenate([p[0], p[1][:, q:]], 1); m /= np.sqrt((m ** 2).mean()) + 1e-6; z = int(BEAT * SR); mu = np.zeros((2, N), np.float32); g = min(N - z, m.shape[1]); mu[:, z:z + g] = m[:, :g]
    vol = np.convolve(vol, np.ones(2400) / 2400, 'same')                      # soft steps between shots
    i = (T - CUT[-1][2]) * SR // FPS; low = sosfilt(butter(2, 140, fs=SR, output='sos'), mu); mu[:, i:] += .6 * low[:, i:]     # more bass once the truck's speaker is seen
    x = mu * vol * .16 + fx * .8; e = int(.12 * SR); x[:, -e:] *= np.linspace(1, 0, e); x = np.tanh(x * 1.1); x *= .89 / max(np.abs(x).max(), 1e-6)
    for p in range(0, N, 1024):
        b = np.ascontiguousarray(x[:, p:p + 1024].astype(np.float32)); q = av.AudioFrame.from_ndarray(b, 'fltp', 'stereo'); q.sample_rate, q.pts, q.time_base = SR, p, Fraction(1, SR); out.mux(s.encode(q))
    out.mux(s.encode()); out.close(); print(f'{T / FPS:.2f} s, tune {m.shape[1] / SR:.1f} s')

if __name__ == '__main__': main()
