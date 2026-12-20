"""Opening card for a later part: says which part this is and asks viewers to watch the earlier part first.
Usage: python startcard.py <frame.png> <out.jpg> <part number>   (same look as endcard.py)
"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
src, out = sys.argv[1], sys.argv[2]
part = int(sys.argv[3]) if len(sys.argv) > 3 else 2
F = '/System/Library/Fonts/Supplemental/Impact.ttf'
im = Image.open(src).convert('RGB').resize((1280, 1920), Image.LANCZOS).crop((100, 0, 1180, 1920))
im = ImageEnhance.Brightness(im).enhance(0.6)
grad = Image.new('L', (1, 1920))
for y in range(1920): grad.putpixel((0, y), int(120 + 100*abs(y-960)/960))
im = Image.composite(Image.new('RGB', im.size, (5, 6, 12)), im, grad.resize(im.size).point(lambda v: v*0.55))
d = ImageDraw.Draw(im)
CREAM = (244, 238, 230); YEL = (255, 222, 150); RED = (200, 50, 42)

def text(y, s, size, fill, stroke=8):
    f = ImageFont.truetype(F, size); w = d.textlength(s, font=f)
    while w > 940: size -= 4; f = ImageFont.truetype(F, size); w = d.textlength(s, font=f)
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text(((1080-w)/2, y), s, font=f, fill=(0, 0, 0, 220), stroke_width=stroke+6, stroke_fill=(0, 0, 0, 220))
    sh = sh.filter(ImageFilter.GaussianBlur(14)); im.paste(sh, (0, 0), sh)
    d.text(((1080-w)/2, y), s, font=f, fill=fill, stroke_width=stroke, stroke_fill=(5, 6, 12))

def stamp(y, s, size, rot):
    global d
    f = ImageFont.truetype(F, size); w = d.textlength(s, font=f)
    st = Image.new('RGBA', (int(w)+90, int(size*1.7)), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
    sd.rounded_rectangle((0, 0, st.width-1, st.height-1), 10, fill=RED)
    sd.text((45, int(size*.28)), s, font=f, fill=(255, 255, 255))
    st = st.rotate(rot, expand=True, resample=Image.BICUBIC); im.paste(st, ((1080-st.width)//2, y), st)
    d = ImageDraw.Draw(im)

text(360, 'ANDHA KUAN', 140, CREAM)
stamp(530, f'PART {part}', 96, -3)
text(800, 'PEHLE', 110, CREAM)
prev = 'PART 1' if part == 2 else ('PART 1 AUR 2' if part == 3 else f'PART 1 SE {part-1}')
text(930, f'{prev} DEKHIYE', 132, YEL)
text(1100, 'warna kahani samajh nahi aayegi', 62, CREAM, stroke=6)
# "where to find it" pill
f = ImageFont.truetype(F, 58); s = 'Part 1 profile par hai' if part == 2 else ('Part 1 aur 2 profile par hain' if part == 3 else 'Pichhle parts profile par hain'); w = d.textlength(s, font=f)
bx0, by0 = (1080-w-100)/2, 1290; d.rounded_rectangle((bx0, by0, bx0+w+100, by0+100), 50, outline=CREAM, width=5)
d.text((bx0+50, by0+14), s, font=f, fill=CREAM)
text(1430, '@daily_new_stories9', 92, YEL, stroke=6)
im.save(out, quality=93)
print('wrote', out)
