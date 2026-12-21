"""720p copy under 30 MB for phone previews. Usage: phone.py [hi|en]"""
import sys
from fractions import Fraction
import av
L = 'en' if 'en' in sys.argv else 'hi'; i = av.open(f'output/bhangarh-{L}.mp4'); o = av.open(f'output/bhangarh-{L}-phone.mp4', 'w', options={'movflags': '+faststart'})
v = o.add_stream('libx264', rate=24); v.width, v.height, v.pix_fmt = 720, 1280, 'yuv420p'; v.bit_rate = 2200000; v.options = {'preset': 'medium', 'maxrate': '3500k', 'bufsize': '5000k'}
a = o.add_stream_from_template(i.streams.audio[0]); n = 0
for p in i.demux():
    if p.stream.type == 'audio':
        if p.dts is not None: p.stream = a; o.mux(p)
        continue
    for f in p.decode():
        g = f.reformat(720, 1280, 'yuv420p'); g.pts = n; g.time_base = Fraction(1, 24); n += 1; [o.mux(q) for q in v.encode(g)]
[o.mux(q) for q in v.encode()]; o.close()
