"""Instagram cover from the toe shot (the guard's face stays hidden). Text sits inside the 3:4 grid crop (y 240-1680), x 60-1020.
Usage: E:/AI/ComfyUI/venv/Scripts/python.exe cover.py -> output/cover-vamana-avatar.jpg"""
from PIL import Image, ImageDraw, ImageFont
import shots as sh
W, H = 1080, 1920; INK, RED = (40, 24, 12), (196, 62, 18); f = lambda s: ImageFont.truetype('C:/Windows/Fonts/trebucbd.ttf', s)
im = Image.open(sh.P / 'frames/s03_toe.png').convert('RGB').resize((W, H), Image.LANCZOS)
out = Image.new('RGB', (W, H)); out.paste(im.crop((0, 0, W, 1)).resize((W, 45)), (0, 0)); out.paste(im, (0, 45)); im = out; d = ImageDraw.Draw(im)   # moved down so the grid crop keeps the crowns
x0, y0, x1, y1 = 90, 880, 990, 1245
d.rounded_rectangle([x0, y0, x1, y1], 28, fill=(255, 246, 222), outline=INK, width=7)
d.text((W / 2, y0 + 62), 'VAMANA AVATAR', font=f(40), fill=INK, anchor='mm')
d.text((W / 2, y0 + 162), 'Ek angoothe se', font=f(94), fill=RED, anchor='mm'); d.text((W / 2, y0 + 274), 'Raavan haar gaya', font=f(94), fill=INK, anchor='mm')
im.save(sh.P / 'output/cover-vamana-avatar.jpg', quality=93)
