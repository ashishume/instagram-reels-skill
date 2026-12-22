"""Give Ravana his ten heads: copies of his own painted heads are layered behind him, in frames s01 and s03.
Reads output/opts/, writes frames/s01_ravana.png and frames/s03_toe.png. Run with the ComfyUI venv python."""
import sys; sys.path.insert(0, 'output')
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import heads as h
al = lambda m: Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))
def rgba(im, fg): o = im.convert('RGBA'); o.putalpha(al(fg)); return o
def head(src, box, rot=0, k=1.):
    m = Image.new('L', src.size, 0); ImageDraw.Draw(m).ellipse(box, fill=255); a = Image.fromarray(np.minimum(np.asarray(m), np.asarray(src.getchannel('A')))); c = src.copy(); c.putalpha(a)
    c = c.crop(box); return c.resize((int(c.width * k), int(c.height * k)), Image.LANCZOS).rotate(rot, expand=True, resample=Image.BICUBIC)
def under(canvas, cut, bits):
    base = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    for im, x, y in bits: base.alpha_composite(im, (max(0, x), max(0, y)))
    base.alpha_composite(cut); return base
im, fg = h.walk(); c = rgba(im, fg)
bits = [(head(c, (72, 555, 178, 725), 8, .92), 6, 640), (head(c, (650, 555, 752, 725), -8, .92), 722, 640), (head(c, (236, 425, 348, 612), 0, .9), 288, 372)]
out = im.convert('RGBA'); out.alpha_composite(under(im, c, bits)); out.convert('RGB').save(h.O.parent.parent / 'frames/s01_ravana.png')
im, fg = h.toe(); A = np.asarray(im).astype(int); fg &= ~((np.arange(A.shape[0])[:, None] > 560) & (A[..., 1] > 175)); fg[585:, :] &= np.asarray(im)[585:, :, 0].astype(int) - np.asarray(im)[585:, :, 2] > 40; fg = h.clean(fg); c = rgba(im, fg)
bits = [(head(c, (150, 240, 246, 362), 14), 118, 318), (head(c, (616, 296, 712, 412), -14), 622, 350)]
rav = under(im, c, bits); rav = rav.crop(rav.getbbox()); rav.save(h.O.parent.parent / 'frames/ravana_cutout.png'); rav = rav.resize((430, int(rav.height * 430 / rav.width)), Image.LANCZOS).rotate(-24, expand=True, resample=Image.BICUBIC)
bg = Image.open(h.O / 's03_toe_a_1.png').convert('RGB'); a = np.asarray(bg).astype(float).copy(); x0, x1, y0, y1 = 455, 800, 90, 440
L, R = a[y0:y1, x0-14:x0].mean(1), a[y0:y1, x1:x1+14].mean(1); w = np.linspace(0, 1, x1 - x0)[None, :, None]; a[y0:y1, x0:x1] = L[:, None] * (1 - w) + R[:, None] * w
bg = Image.fromarray(a.astype('uint8')).convert('RGBA'); bg.convert('RGB').save(h.O.parent.parent / 'frames/s03_plate.png'); bg.alpha_composite(rav, (832 - rav.width + 20, 70)) if rav.width - 20 <= 832 else None
bg.convert('RGB').save(h.O.parent.parent / 'frames/s03_toe.png')
# light repaint so the added heads share the same line and paint
import repaint as r
F = h.O.parent.parent / 'frames'
d = Image.open(F / 's01_ravana.png'); q = d.crop((60, 930, 90, 965)); d.paste(q, (56, 868)); d.save(F / 's01_ravana.png')
r.paint(d, 'The demon king Ravana with ten heads in golden crowns, black moustaches, purple shawl, golden armour and a sword strides forward on green grass, palace walls behind.', F / 's01_ravana.png', .22, 5)
r.paint(Image.open(F / 's03_toe.png'), 'A giant sky blue bare foot with a gold anklet under a yellow dhoti on a stone doorstep. Far away in the blue sky the ten-headed king Ravana in a purple shawl flies away over green hills.', F / 's03_toe.png', .2, 5)
