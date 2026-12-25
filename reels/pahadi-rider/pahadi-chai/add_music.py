"""Lay a song over a finished reel. The picture is copied, not re-encoded.
Usage: E:/AI/ComfyUI/venv/Scripts/python.exe add_music.py <reel.mp4> <song> <out.mp4> [--music 100] [--own 50] [--start 0]
--music and --own (the reel's own sound) are percentages, as on Instagram's sliders. The song is first made as loud as our reels (-16 LUFS).
The defaults are what the user chose for Video Call. --start is the second of the song to begin at.
Only use a song file you have a licence for."""
import argparse
from fractions import Fraction
import av, numpy as np
from soundkit import S, amp, limit, lufs, n


def read(path):
    r = av.AudioResampler(format='fltp', layout='stereo', rate=S); b = []
    with av.open(str(path)) as c:
        for f in c.decode(audio=0): b += [q.to_ndarray() for q in r.resample(f)]
    return np.concatenate(b, 1).T.astype(float)


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('reel'); p.add_argument('song'); p.add_argument('out')
    p.add_argument('--music', type=float, default=100); p.add_argument('--own', type=float, default=50); p.add_argument('--start', type=float, default=0); a = p.parse_args()
    own = read(a.reel) * a.own / 100; song = read(a.song)[n(a.start):][:len(own)]
    if len(song) < len(own): raise SystemExit(f'The song has only {len(song) / S:.1f} s left from there, the reel needs {len(own) / S:.1f} s')
    song = song * amp(-16 - lufs(song)) * a.music / 100
    i, o = n(.5), n(2); song[:i] *= np.linspace(0, 1, i)[:, None]; song[-o:] *= np.cos(np.linspace(0, np.pi / 2, o))[:, None]
    m = limit(own + song); pcm = (np.clip(m, -1, 1) * 32767).astype('<i2')
    with av.open(a.reel) as src, av.open(a.out, 'w', options={'movflags': '+faststart'}) as out:
        v = src.streams.video[0]; vo = out.add_stream_from_template(v); ao = out.add_stream('aac', rate=S); ao.codec_context.bit_rate = 256000; ao.codec_context.layout = 'stereo'
        for pk in src.demux(v):
            if pk.dts is not None: pk.stream = vo; out.mux(pk)
        for k in range(0, len(pcm), 1024):
            f = av.AudioFrame.from_ndarray(pcm[k:k + 1024].reshape(1, -1).copy(), format='s16', layout='stereo'); f.sample_rate = S; f.pts = k; f.time_base = Fraction(1, S)
            for pk in ao.encode(f): out.mux(pk)
        for pk in ao.encode(None): out.mux(pk)
    print(f'reel sound {lufs(own):.1f} LUFS at {a.own:.0f}%, song {lufs(song):.1f} LUFS at {a.music:.0f}%, together {lufs(m):.1f} LUFS, peak {20 * np.log10(np.abs(m).max()):.1f} dB\n{a.out}')
