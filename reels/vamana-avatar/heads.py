import sys; sys.path.insert(0,'.')
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
O=Path('output/opts')
def clean(fg):
    lab,k=nd.label(fg); sz=nd.sum(fg,lab,range(1,k+1)); fg=nd.binary_fill_holes(lab==1+int(np.argmax(sz))); return nd.binary_erosion(fg,iterations=1)
def toe():
    im=Image.open(O/'s03_toe_0.png').convert('RGB'); a=np.asarray(im).astype(int); R,G,B=a[...,0],a[...,1],a[...,2]
    bg=((B-R>18)&(G>150))|((abs(R-G)<22)&(abs(G-B)<22)&(G>185)); bg|=(G>R+8)&(G>B)&(G>95); bg|=(R>190)&(G>195)&(B>185); fg=~bg; fg[640:]=False; return im,clean(fg)
def walk():
    im=Image.open(O/'s01_ravana_2.png').convert('RGB'); a=np.asarray(im).astype(int); ref=np.median(np.concatenate([a[:,:35],a[:,-35:]],1),1)[:,None]
    fg=np.abs(a-ref).max(2)>45; fg[740:]=False; fg[:380]=False; return im,clean(fg)
if __name__=='__main__':
    s=Image.new('RGB',(1664,700),(255,0,255))
    for i,(f,y) in enumerate(((toe,0),(walk,360))):
        im,fg=f(); s.paste(im.crop((0,y,832,y+700)),(i*832,0),Image.fromarray((fg*255).astype('uint8')).crop((0,y,832,y+700)))
    s.save('output/cut.jpg',quality=88)
