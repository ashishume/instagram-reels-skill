import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
src, out = sys.argv[1], sys.argv[2]
part = int(sys.argv[3]) if len(sys.argv) > 3 else 1   # usage: endcard.py <frame.png> <out.jpg> <part number>
F='/System/Library/Fonts/Supplemental/Impact.ttf'
im=Image.open(src).convert('RGB').resize((1280,1920),Image.LANCZOS).crop((100,0,1180,1920))
im=ImageEnhance.Brightness(im).enhance(0.55)
# dark gradient so text reads
grad=Image.new('L',(1,1920))
for y in range(1920): grad.putpixel((0,y),int(120+100*abs(y-960)/960))
im=Image.composite(Image.new('RGB',im.size,(5,6,12)),im,grad.resize(im.size).point(lambda v:v*0.55))
d=ImageDraw.Draw(im)
def text(y,s,size,fill,stroke=8,spacing=0):
    f=ImageFont.truetype(F,size); w=d.textlength(s,font=f)
    while w>940: size-=4; f=ImageFont.truetype(F,size); w=d.textlength(s,font=f)
    sh=Image.new('RGBA',im.size,(0,0,0,0)); ImageDraw.Draw(sh).text(((1080-w)/2,y),s,font=f,fill=(0,0,0,220),stroke_width=stroke+6,stroke_fill=(0,0,0,220))
    im.paste(sh.filter(ImageFilter.GaussianBlur(14)),(0,0),sh.filter(ImageFilter.GaussianBlur(14)))
    d.text(((1080-w)/2,y),s,font=f,fill=fill,stroke_width=stroke,stroke_fill=(5,6,12))
    return size
CREAM=(244,238,230); YEL=(255,222,150); RED=(200,50,42)
text(420,'ANDHA KUAN',130,CREAM)
# red PART 1 khatam stamp
f=ImageFont.truetype(F,64); s=f'PART {part} KHATAM'; w=d.textlength(s,font=f)
st=Image.new('RGBA',(int(w)+80,110),(0,0,0,0)); sd=ImageDraw.Draw(st)
sd.rounded_rectangle((0,0,st.width-1,109),8,fill=RED); sd.text((40,18),s,font=f,fill=(255,255,255))
st=st.rotate(3,expand=True,resample=Image.BICUBIC); im.paste(st,((1080-st.width)//2,580),st)
d=ImageDraw.Draw(im)
text(830,'AAGE KI KAHANI',118,CREAM)
text(970,'JAANNE KE LIYE',118,CREAM)
# follow button
f=ImageFont.truetype(F,92); s='FOLLOW'; w=d.textlength(s,font=f)
bx0,by0=(1080-w-120)/2,1150; d.rounded_rectangle((bx0,by0,bx0+w+120,by0+140),70,fill=RED)
d.text((bx0+60,by0+18),s,font=f,fill=(255,255,255))
text(1340,'@daily_new_stories9',96,YEL,stroke=6)
text(1470,f'Part {part+1} jald aa raha hai...',58,CREAM,stroke=5)
im.save(out,quality=93)
