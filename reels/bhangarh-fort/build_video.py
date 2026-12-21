"""Cut the animated shots to a voiceover: subtitles, headline tags, impact shakes and flashes on the sound hits, short dissolves.
Usage (ComfyUI venv python): build_video.py [hi|en] [--stills]     --stills writes a few composited frames only
1080x1920 at 24 fps, the frame rate of the LTX clips."""
import re, sys
from pathlib import Path
import av, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import timing
P = Path(__file__).resolve().parent; L = 'en' if 'en' in sys.argv[1:] else 'hi'; W, H, FPS = 1080, 1920, 24
CL = Path('E:/AI/ComfyUI/output/bhangarh'); SH, TL = timing.shots(L); CARDS = timing.sh.EN if L == 'en' else timing.sh.HI; T0 = [c[0] for c in TL['cards']]; DUR = TL['duration']
FB, FH = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 56), ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf', 40)
# clip in-points (s) and speed, so the action on screen lands on its sound. Filled in after looking at the clips.
EDIT = {'s04_bottle': (0, .8), 's08_drop': (0, .75), 's11_rock': (.85, 1), 's05_market': (.95, 1), 's10_throw': (0, .95), 's14_spirits': (1, 1), 's15_war': (0, .8), 's19_exit': (1.35, 1)}
PUSH = {'s13_curse': .12}   # extra camera push over the shot
glass, crash, vend = T0[16] - .85, T0[18] - 1.45, TL['cards'][29][1]
if L == 'en':   # same clips, moved so the action (clip second) lands on its sound
    st = {q['id']: q['start'] for q in SH}
    for k, sec, hit in (('s10_throw', 2.8, glass), ('s12_roll', 3.3, crash), ('s18_roof', 4.9, T0[27] - .85)): w = hit - st[k]; EDIT[k] = (max(0, sec - w), min(1, sec / w))
HITS = [(glass, .5, 10, (120, 255, 140)), (crash, 1.1, 26, None), (T0[20] - 1., .9, 9, None), (T0[27] - .85, .8, 16, None), (vend + 1.4, .5, 14, None)]   # time, length, shake px, flash colour
def words(card):
    o, hl = [], False
    for tok in re.split(r'(\*\*)', card):
        if tok == '**': hl = not hl; continue
        for j, w in enumerate(tok.split()):
            if j == 0 and o and not tok[0].isspace() and not hl: o[-1].append((w, hl))
            else: o.append([(w, hl)])
    return o
def subtitle(card):
    im = Image.new('RGBA', (W, 260)); ln, cur, cw, sp = [], [], 0, FB.getlength(' ')
    for w in words(card):
        l = sum(FB.getlength(t) for t, _ in w)
        if cur and cw + sp + l > 850: ln.append((cur, cw)); cur, cw = [], 0
        cw += (sp if cur else 0) + l; cur.append(w)
    ln.append((cur, cw)); y = 130 - len(ln) * 36
    for stroke in (True, False):
        yy = y
        for ws, w_ in ln:
            x = (W - w_) / 2
            for w in ws:
                for t, h in w:
                    ImageDraw.Draw(im).text((x, yy), t, font=FB, fill=(0, 0, 0, 230) if stroke else ((130, 255, 120, 255) if h else (255, 255, 255, 255)), stroke_width=8 if stroke else 0, stroke_fill=(0, 0, 0, 230)); x += FB.getlength(t)
                x += sp
            yy += 72
        if stroke: im = im.filter(ImageFilter.GaussianBlur(1.2))
    return im
def tag(t):
    im = Image.new('RGBA', (W, 80)); d = ImageDraw.Draw(im); sp = 7; w = sum(FH.getlength(c) + sp for c in t) - sp; x = (W - w) / 2
    d.rectangle([x - 34, 6, x + w + 34, 74], fill=(6, 8, 12, 165)); d.line([x - 34, 74, x + w + 34, 74], fill=(170, 30, 30, 255), width=3)
    for c in t: d.text((x, 17), c, font=FH, fill=(235, 225, 205, 255)); x += FH.getlength(c) + sp
    return im
SUB, TAG = [subtitle(c) for c in CARDS], {q['headline']: tag(q['headline']) for q in SH}
HL = []
for q in SH:
    if HL and HL[-1][0] == q['headline']: HL[-1][2] = q['end']
    else: HL.append([q['headline'], q['start'], q['end']])
def put(img, ov, y, a):
    if a <= 0: return
    if a < 1: ov = ov.copy(); ov.putalpha(ov.getchannel('A').point(lambda v: int(v * a)))
    img.paste(ov, (0, y), ov)
def finish(a, t):
    for h, d, px, col in HITS:
        if 0 <= t - h < d:
            k = (1 - (t - h) / d) ** 2; z = 1 + .05 * k; w_, h_ = int(W * z), int(H * z); r = np.random.default_rng(int(t * FPS)); dx, dy = (r.uniform(-1, 1, 2) * px * k)
            x0, y0 = int(np.clip((w_ - W) / 2 + dx, 0, w_ - W)), int(np.clip((h_ - H) / 2 + dy, 0, h_ - H)); a = a.resize((w_, h_), Image.BILINEAR).crop((x0, y0, x0 + W, y0 + H))
            if col and t - h < .25: a = Image.blend(a, Image.new('RGB', (W, H), col), .55 * (1 - (t - h) / .25))
    c = max((i for i in range(30) if T0[i] <= t + .04), default=0)
    if t < TL['cards'][c][1] + .45: put(a, SUB[c], 1290, min(1, (t - T0[c] + .08) / .12))
    for h, s, e in HL:
        if s <= t < min(e, s + 4): put(a, TAG[h], 300, min(1, (t - s) / .3, (min(e, s + 4) - t) / .3))
    if t > DUR - .5: a = Image.eval(a, lambda v: int(v * max(0, (DUR - t) / .5)))
    return a
class Clip:
    """frames of one shot, read in order; a clip shorter than its slot is slowed slightly, never frozen"""
    def __init__(s, q, extra=.2):
        f = sorted(CL.glob(f"{q['id']}_0*.mp4"))[-1]; s.fr = [x.to_ndarray(format='rgb24') for x in av.open(str(f)).decode(video=0)]; s.q = q
        s.a, s.v = EDIT.get(q['id'], (0, 1)); s.v = min(s.v, (len(s.fr) - 1 - s.a * FPS) / ((q['end'] - q['start'] + extra) * FPS))
    def at(s, t):
        k = max(0, s.a * FPS + (t - s.q['start']) * FPS * s.v); i = min(int(k), len(s.fr) - 1); u = k - i; x = s.fr[i]
        if u > .05 and i + 1 < len(s.fr) and s.v < .98: x = (x * (1 - u) + s.fr[i + 1] * u).astype(np.uint8)
        im = Image.fromarray(x); z = 1 + PUSH.get(s.q['id'], 0) * max(0, min(1, (t - s.q['start']) / (s.q['end'] - s.q['start']))); h = min(im.height, im.width * 16 / 9) / z; w = h * 9 / 16; x0, y0 = (im.width - w) / 2, (im.height - h) * .6
        return im.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + w, y0 + h))
def main():
    X = 4 / FPS; N = round(DUR * FPS); O = P / 'output'; prev, cur, j = None, None, -1; HARD = {'s13_curse', 's14_spirits', 's12_roll', 's11_rock'}
    out = av.open(str(O / f'bhangarh-{L}.mp4'), 'w', options={'movflags': '+faststart'}); v = out.add_stream('libx264', rate=FPS); v.width, v.height, v.pix_fmt = W, H, 'yuv420p'; v.options = {'crf': '21', 'preset': 'medium', 'profile': 'high'}
    au = out.add_stream('aac', rate=48000); au.bit_rate = 320000; au.layout = 'stereo'
    for i in range(N):
        t = i / FPS
        while j + 1 < len(SH) and t >= SH[j + 1]['start'] - 1e-6: j += 1; prev, cur = cur, Clip(SH[j])
        im = cur.at(t); u = (t - cur.q['start']) / X
        if prev and u < 1 and cur.q['id'] not in HARD: im = Image.blend(prev.at(t), im, u)
        vf = av.VideoFrame.from_image(finish(im, t)); vf.pts = i; [out.mux(p) for p in v.encode(vf)]
    [out.mux(p) for p in v.encode()]; rs = av.AudioResampler(format='fltp', layout='stereo', rate=48000, frame_size=1024); pts = 0
    for f in list(av.open(str(O / f'bhangarh-{L}.wav')).decode(audio=0)) + [None]:
        for r in rs.resample(f): r.pts = pts; pts += r.samples; [out.mux(p) for p in au.encode(r)]
    [out.mux(p) for p in au.encode()]; out.close()
    ts = lambda s: f'{int(s // 3600):02}:{int(s // 60 % 60):02}:{int(s % 60):02},{int(s % 1 * 1000):03}'
    (O / f'bhangarh-{L}.srt').write_text('\n'.join(f"{k + 1}\n{ts(a)} --> {ts(b)}\n{CARDS[k].replace('**', '')}\n" for k, (a, b) in enumerate(TL['cards'])), encoding='utf-8'); print('done', N, 'frames')
if __name__ == '__main__':
    if '--stills' in sys.argv:
        for q in SH:
            m = (q['start'] + q['end']) / 2; s = Image.open(P / f"frames/{q['name']}.png").convert('RGB'); w = s.height * 9 / 16; o = (s.width - w) / 2; finish(s.resize((W, H), Image.LANCZOS, box=(o, 0, o + w, s.height)), m).save(P / f"output/prev_{q['id']}.jpg", quality=85)
    else: main()
