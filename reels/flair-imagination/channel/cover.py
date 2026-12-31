"""Puts a title on a painted cover: python cover.py <picture> <out.jpg> "LINE 1" "LINE 2"   (1080 x 1920; the title stays inside the part that the profile grid shows)"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
src, out, *lines = sys.argv[1:]; im = ImageOps.fit(Image.open(src).convert('RGB'), (1080, 1920), Image.LANCZOS); F = 'C:/Windows/Fonts/ARLRDBD.TTF'
def font(t, w):
    s = 200
    while ImageFont.truetype(F, s).getlength(t) > w: s -= 2
    return ImageFont.truetype(F, s)
def put(t, f, y, fill, edge):
    global im
    x = (1080 - f.getlength(t)) / 2; sh = Image.new('RGBA', im.size); ImageDraw.Draw(sh).text((x, y + 10), t, font=f, fill=(0, 0, 0, 210), stroke_width=edge, stroke_fill=(0, 0, 0, 210))
    im = Image.alpha_composite(im.convert('RGBA'), sh.filter(ImageFilter.GaussianBlur(12))).convert('RGB'); ImageDraw.Draw(im).text((x, y), t, font=f, fill=fill, stroke_width=edge, stroke_fill=(24, 14, 60))
a, b = font(lines[0], 640), font(lines[1], 900)
put(lines[0], a, 262, 'white', 9); put(lines[1], b, 262 + a.size + 6, (255, 196, 40), 11); im.save(out, quality=94)
