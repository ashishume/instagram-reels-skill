"""Reel cover from the last painting. Text stays inside the 3:4 profile-grid crop."""

import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
P = Path(__file__).resolve().parent; W, H = 1080, 1920
s = Image.open(P / 'frames/s20_trapped.png').convert('RGB'); w = s.height * 9 / 16; o = (s.width - w) / 2; im = s.resize((W, H), Image.LANCZOS, box=(o, 0, o + w, s.height))
g = Image.new('L', (1, H)); g.putdata([int(215 * max(0, min(1, (900 - y) / 420))) if y > 300 else 215 for y in range(H)]); im = Image.composite(Image.new('RGB', (W, H), (3, 5, 8)), im, g.resize((W, H)))
d = ImageDraw.Draw(im)
def line(t, y, size, col, font='C:/Windows/Fonts/georgiab.ttf'):
    f = ImageFont.truetype(font, size); d.text(((W - f.getlength(t)) / 2, y), t, font=f, fill=col, stroke_width=4, stroke_fill=(0, 0, 0))
line('BHANGARH', 345, 140, (240, 232, 215)); EN = 'en' in sys.argv
line('BE GONE' if EN else 'SURAJ DHALTE HI', 530, 66, (240, 232, 215)); line('BY SUNSET' if EN else 'NIKAL JAO', 615, 96, (225, 45, 40))
im.save(P / f"output/cover-{'en' if EN else 'hi'}.jpg", quality=93)
