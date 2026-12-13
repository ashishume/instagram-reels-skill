from PIL import Image, ImageDraw
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'output'
a=Image.new('RGB',(6*270,4*480),'#f1e8d2')
for i,f in enumerate(sorted((out/'stills').glob('t_*.jpg'),key=lambda p:float(p.stem[2:]))):
 b=Image.open(f).resize((270,480));d=ImageDraw.Draw(b)
 d.rectangle((15,75,255,385),outline='#00a7a7')
 d.line((240,275,240,385),fill='red')
 d.text((20,32),f.stem,fill='black')
 a.paste(b,(270*(i%6),480*(i//6)))
a.save(out/'contact.jpg',quality=94)
