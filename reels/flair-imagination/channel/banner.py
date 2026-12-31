"""Channel banner: puts the name on frames/channel.png (2560 x 1440). YouTube shows only the middle 1546 x 423 on phones, so the name stays inside it."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
im = Image.open('frames/channel.png').convert('RGB').resize((2560, 1440), Image.LANCZOS); F = 'C:/Windows/Fonts/ARLRDBD.TTF'; C = 1262
def put(t, size, y, top, low):
    global im
    f = ImageFont.truetype(F, size); x = C - f.getlength(t) / 2; box = f.getbbox(t)
    for blur, col, w in ((26, (255, 190, 90, 120), 10), (10, (20, 5, 60, 230), 9)):
        g = Image.new('RGBA', im.size); ImageDraw.Draw(g).text((x, y + (6 if blur == 10 else 0)), t, font=f, fill=col, stroke_width=w, stroke_fill=col); im = Image.alpha_composite(im.convert('RGBA'), g.filter(ImageFilter.GaussianBlur(blur))).convert('RGB')
    ImageDraw.Draw(im).text((x, y), t, font=f, fill=(44, 16, 96), stroke_width=7, stroke_fill=(44, 16, 96))
    m = Image.new('L', im.size); ImageDraw.Draw(m).text((x, y), t, font=f, fill=255); c = Image.new('RGB', im.size); d = ImageDraw.Draw(c); a, b = y + box[1], y + box[3]
    for r in range(a, b + 1): k = (r - a) / (b - a); d.line((0, r, 2560, r), fill=tuple(int(p + (q - p) * k) for p, q in zip(top, low)))
    im.paste(c, (0, 0), m); print(t, 'x', round(x), round(x + f.getlength(t)), 'y', a, b)
put('Flair', 190, 520, (255, 255, 255), (255, 226, 150)); put('Imagination', 146, 716, (255, 236, 160), (255, 176, 50))
im.save('output/channel-banner.jpg', quality=93); o = Image.new('RGB', (1546, 870 + 20 + 423), 'white'); o.paste(im.resize((1546, 870), Image.LANCZOS), (0, 0)); o.paste(im.crop((507, 508, 2053, 931)), (0, 890)); o.save('output/banner-check.jpg')
