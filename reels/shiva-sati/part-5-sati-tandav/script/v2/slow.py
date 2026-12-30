import sys,json,time,shutil,subprocess as sp,os,urllib.request
sys.path.insert(0,os.path.dirname(__file__)); import clips as h3      # slows a clip down with new in-between pictures: slow.py <clip.mp4> <new name> <first frame> <frames> <times slower>
src,out,a,n,m=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:6]); shutil.copy2(h3.C/'output/tandav'/src,h3.C/'input'/src)
N=lambda c,**i:{'class_type':c,'inputs':i}
g=dict(v=N('LoadVideo',file=src),c=N('GetVideoComponents',video=['v',0]),b=N('ImageFromBatch',image=['c',0],batch_index=a,length=n),m=N('FrameInterpolationModelLoader',model_name='film_net_fp16.safetensors'),f=N('FrameInterpolate',interp_model=['m',0],images=['b',0],multiplier=m),o=N('CreateVideo',images=['f',0],fps=24.0),s=N('SaveVideo',video=['o',0],filename_prefix='tandav/'+out,format='auto',codec='auto'))
h3.graph=lambda n,j:g; mine=None
if not h3.up():
    mine=sp.Popen([str(h3.PY),'main.py'],cwd=h3.C,env={**os.environ,'HF_HOME':'E:/AI/cache/hf'},stdout=open(h3.C/'output/tandav/comfy2.log','w'),stderr=sp.STDOUT)
    for _ in range(60):
        if h3.up(): break
        time.sleep(1)
try: h3.run(out,{})
finally:
    if mine: mine.terminate(); mine.wait()
