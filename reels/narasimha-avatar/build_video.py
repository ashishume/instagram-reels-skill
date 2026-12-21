"""Assemble the final comic-book reel: LTX clips cut to the ElevenLabs voiceover, Hinglish subtitle cards, headline tags.
Usage: python build_video.py [--audio audio/elevenlabs/aman_v2.mp3] [--out output/narasimha-comic.mp4] [--crf 10] [--preview]
Run with the ComfyUI venv python (has PyAV + Pillow): E:/AI/ComfyUI/venv/Scripts/python.exe build_video.py
--preview writes a few composited keyframe stills instead of rendering video."""
import argparse, importlib.util, re
from pathlib import Path
import av, numpy as np
from PIL import Image, ImageDraw, ImageFont
P = Path(__file__).resolve().parent
s = importlib.util.spec_from_file_location('sh', P / 'shots.py'); sh = importlib.util.module_from_spec(s); s.loader.exec_module(sh)
W, H, FPS, TAIL = 1080, 1920, 24, 0.6
CLIPS = Path('E:/AI/ComfyUI/output/narasimha_comic')
FB, FH = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 62), ImageFont.truetype('C:/Windows/Fonts/impact.ttf', 56)
WHITE, GOLD = (255, 255, 255), (255, 214, 0)

def card_lines(text, maxw=900):
    # tokens: (word, highlighted, attach_to_previous); punctuation right after a **word** stays glued to it
    out, hl = [], False
    for tok in re.split(r'(\*\*)', text):
        if tok == '**': hl = not hl; continue
        parts = tok.split()
        for j, w in enumerate(parts):
            out.append((w, hl, j == 0 and bool(out) and not tok[:1].isspace() and not hl and not out[-1][0].endswith(('?', ':'))))
    lines, cur, cw = [], [], 0
    sp = FB.getlength(' ')
    for w, h, glue in out:
        l = FB.getlength(w)
        if glue and cur: cur[-1] = (cur[-1][0] + w, cur[-1][1], cur[-1][2] + [(w, h)]); cw += l; continue
        if cur and cw + sp + l > maxw: lines.append(cur); cur, cw = [], 0
        cw += (sp if cur else 0) + l; cur.append((w, h, [(w, h)]))
    return lines + [cur]

def draw_card(img, text):
    d = ImageDraw.Draw(img); lines = card_lines(text); lh = 82; y = 1360 - (len(lines) - 1) * lh // 2
    for ln in lines:
        tw = sum(FB.getlength(w) for w, _, _ in ln) + FB.getlength(' ') * (len(ln) - 1); x = (W - tw) / 2
        for _, _, segs in ln:
            for w, h in segs:
                d.text((x, y), w, font=FB, fill=GOLD if h else WHITE, stroke_width=8, stroke_fill=(0, 0, 0)); x += FB.getlength(w)
            x += FB.getlength(' ')
        y += lh

def draw_headline(img, text):
    d = ImageDraw.Draw(img); tw = FH.getlength(text) + 70; x0 = (W - tw) / 2
    d.rectangle([x0, 250, x0 + tw, 340], fill=(200, 30, 30), outline=(0, 0, 0), width=6)
    d.text((W / 2, 295), text, font=FH, fill=(255, 235, 140), anchor='mm')

def compose(frame, t):
    img = frame.convert('RGB').resize((W, H), Image.LANCZOS)
    shot = next((x for x in sh.SHOTS if x[1] - 1e-6 <= t < x[2]), sh.SHOTS[-1]); draw_headline(img, shot[3])
    card = next((c for c in sh.CARDS if c[0] - .02 <= t <= c[1] + .12), None)
    if card: draw_card(img, card[2])
    return img

def clip_frames(name):
    f = sorted(CLIPS.glob(f'{name}_*.mp4'))[-1]
    with av.open(str(f)) as c: return [fr.to_image() for fr in c.decode(video=0)]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--audio', default=str(P / 'audio/elevenlabs/aman_v2.mp3')); ap.add_argument('--out', default=str(P / 'output/narasimha-comic.mp4'))
    ap.add_argument('--crf', default='10'); ap.add_argument('--preview', action='store_true'); a = ap.parse_args()
    Path(a.out).parent.mkdir(exist_ok=True)
    if a.preview:
        for name, st, en, *_ in sh.SHOTS:
            compose(Image.open(P / 'frames_comic' / f'{name}.png'), (st + en) / 2).save(P / 'output' / f'prev_{name}.jpg', quality=90)
        return
    total = round((sh.SHOTS[-1][2] + TAIL) * FPS)
    out = av.open(a.out, 'w'); v = out.add_stream('libx264', rate=FPS); v.width, v.height, v.pix_fmt = W, H, 'yuv420p'
    v.options = {'crf': a.crf, 'preset': 'slow', 'profile': 'high'}
    au = out.add_stream('aac', rate=48000); au.layout = 'mono'; au.bit_rate = 320000
    f0 = 0
    for k, (name, st, en, *_ ) in enumerate(sh.SHOTS):
        f1 = total if k == len(sh.SHOTS) - 1 else round(en * FPS)
        fr = clip_frames(name); print(name, f'need {f1 - f0} frames, clip has {len(fr)}', flush=True)
        for i in range(f1 - f0):
            need = f1 - f0; src = i if need <= len(fr) else round(i * (len(fr) - 1) / (need - 1))   # slow a short clip a little instead of freezing it
            img = compose(fr[min(src, len(fr) - 1)], (f0 + i) / FPS)
            vf = av.VideoFrame.from_image(img); vf.pts = f0 + i
            for p in v.encode(vf): out.mux(p)
        f0 = f1
    for p in v.encode(): out.mux(p)
    rs = av.AudioResampler(format='fltp', layout='mono', rate=48000); pts = 0
    with av.open(a.audio) as src:
        for fr in src.decode(audio=0):
            for r in rs.resample(fr):
                r.pts = None
                for p in au.encode(r): out.mux(p)
        for r in rs.resample(None):
            for p in au.encode(r): out.mux(p)
    for p in au.encode(): out.mux(p)
    out.close(); print('wrote', a.out)

if __name__ == '__main__':
    main()
