"""Assemble the Vamana reel: LTX clips cut to the voiceover, headline tags, subtitle cards, the mix, and an .srt.
Usage: E:/AI/ComfyUI/venv/Scripts/python.exe build_video.py -> output/vamana-avatar.mp4 (1080x1920, 24 fps)
OFFSET skips the first frames of a clip where its start is weak."""
import wave
from pathlib import Path
import av, numpy as np
from PIL import Image, ImageDraw, ImageFont
import shots as sh
W, H, FPS, SR = 1080, 1920, 24, 48000
OFFSET = {'s07_three': 10, 's13_grow': 14, 's15_earth': 19}; TAKE = {'s13_grow': 2, 's23_face': 2}   # TAKE: clip number to use instead of the newest
F, FH = ImageFont.truetype('C:/Windows/Fonts/trebucbd.ttf', 50), ImageFont.truetype('C:/Windows/Fonts/trebucbd.ttf', 46)
INK = (40, 24, 12); SHOTS, CARDS, TOTAL = sh.timed()

def overlay(im, t, head):
    d = ImageDraw.Draw(im); tw = FH.getlength(head) + 64
    d.rounded_rectangle([(W - tw) / 2, 312, (W + tw) / 2, 392], 18, fill=(255, 246, 222), outline=INK, width=5); d.text((W / 2, 352), head, font=FH, fill=(196, 62, 18), anchor='mm')
    text = next((c[2] for c in CARDS if c[0] - .04 <= t < c[1]), None)
    if not text: return im
    words = []; hl = False   # (text, highlighted, glued to the word before)
    for k, part in enumerate(text.split('**')):
        for j, w in enumerate(part.split()): words.append((w, k % 2, j == 0 and k > 0 and not part[0].isspace() and not text.split('**')[k - 1][-1:].isspace() and bool(text.split('**')[k - 1])))
    groups = []
    for w in words: groups[-1].append(w) if w[2] and groups else groups.append([w])
    wid = lambda g: sum(F.getlength(x[0]) for x in g); sp = F.getlength(' '); lines, cur = [], []
    for g in groups:
        if cur and sum(wid(q) + sp for q in cur + [g]) > 800: lines.append(cur); cur = []
        cur.append(g)
    lines.append(cur)
    if len(lines) == 2:                                          # balance the two lines, no lonely last word
        row = lambda q: sum(map(wid, q)) + sp * (len(q) - 1); k = min(range(1, len(groups)), key=lambda k: max(row(groups[:k]), row(groups[k:]))); lines = [groups[:k], groups[k:]]
    assert len(lines) <= 2, text; y = 1440 - (len(lines) - 1) * 33
    for ln in lines:
        x = (W - sum(map(wid, ln)) - sp * (len(ln) - 1)) / 2
        for g in ln:
            for w, h, _ in g: d.text((x, y), w, font=F, fill=(255, 216, 40) if h else 'white', stroke_width=7, stroke_fill=INK, anchor='lm'); x += F.getlength(w)
            x += sp
        y += 66
    return im

def clip(name):
    own = sh.P / f'output/clips/{name}.mp4'   # a hand-animated shot (toe_flick.py) wins over the LTX clip
    if own.exists(): return [x.to_image() for x in av.open(str(own)).decode(video=0)]
    f = sorted(Path('E:/AI/ComfyUI/output/vamana_cartoon').glob(f'{name}_{TAKE[name]:05}_.mp4' if name in TAKE else f'{name}_*.mp4'))[-1]
    fr = [x.to_image() for x in av.open(str(f)).decode(video=0)]
    if name == 's11_warn':
        v = clip('s11_vishnu')[20:]; w, h = v[0].size; v = [x.crop((int(w * .06), int(h * .115), int(w * .945), h)).resize((w, h), Image.LANCZOS) for x in v]   # reframed so the tag and subtitle miss both faces
        fr = fr[:63] + v + v[-2:-14:-1]   # cut to the golden Vishnu on "sab kuch le lenge"
    if name == 's16_heaven': fr = fr[45::-1]                     # backwards: the foot sweeps in over the sun
    if name == 's17_ask':                                       # the model adds a second tiny king: hold the river bank from the first frame
        w, h = fr[0].size; y = (np.arange(h) / h - .745) / .015; m = Image.fromarray(np.repeat((np.clip(y, 0, 1) * 255).astype('uint8')[:, None], w, 1)); fr = [Image.composite(fr[0], x, m) for x in fr]
    return fr

def main():
    out = av.open(str(sh.P / 'output/vamana-avatar.mp4'), 'w', options={'movflags': '+faststart'}); s = out.add_stream('libx264', rate=FPS); s.width, s.height, s.pix_fmt = W, H, 'yuv420p'; s.options = {'crf': '15', 'preset': 'faster'}
    au = out.add_stream('aac', rate=SR); au.layout = 'stereo'; au.bit_rate = 256000; n = 0
    for name, st, en, head, *_ in SHOTS:
        fr, need = clip(name), round(en * FPS) - n; off = min(OFFSET.get(name, 0), max(0, len(fr) - need))
        if len(fr) < need: print(name, 'SHORT', len(fr), need)
        for k in range(need):
            im = fr[min(off + k, len(fr) - 1)].resize((1097, H), Image.LANCZOS).crop((8, 0, 8 + W, H))
            vf = av.VideoFrame.from_image(overlay(im, n / FPS, head)); vf.pts = n; n += 1
            for p in s.encode(vf): out.mux(p)
    for p in s.encode(): out.mux(p)
    w = wave.open(str(sh.P / 'output/mix.wav')); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).T.astype(np.float32) / 32768
    for q in range(0, a.shape[1], 1024):
        af = av.AudioFrame.from_ndarray(np.ascontiguousarray(a[:, q:q + 1024]), format='fltp', layout='stereo'); af.sample_rate = SR; af.pts = q
        for p in au.encode(af): out.mux(p)
    for p in au.encode(): out.mux(p)
    out.close(); ts = lambda t: f'{int(t//3600):02}:{int(t//60%60):02}:{int(t%60):02},{int(t*1000%1000):03}'
    (sh.P / 'output/subtitles_hinglish.srt').write_text('\n'.join(f'{i}\n{ts(a)} --> {ts(b)}\n{c.replace("**", "")}\n' for i, (a, b, c) in enumerate(CARDS, 1)), encoding='utf8'); print(n, 'frames', n / FPS, 's')
if __name__ == '__main__': main()
