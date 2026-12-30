"""Make clips with MiniMax H3 on this PC. clips.py clips.json name [name ...]
A job: {"first": "x.png", "last": "y.png" (optional), "prompt": "...", "length": 124, "seed": 1, "pins": [["z.png", 60]]}"""
import json,sys,time,urllib.request,subprocess as sp,os
from pathlib import Path
from PIL import Image, ImageOps
C=Path('E:/AI/ComfyUI'); F=Path('E:/github/instagram-reels-skill/reels/shiva-sati/part-5-sati-tandav/frames'); PY=C/'venv/Scripts/python.exe'; U='http://127.0.0.1:8188'
W,H=768,1344
def up():
    try: urllib.request.urlopen(U+'/system_stats',timeout=3); return True
    except OSError: return False
def pic(f,W=W,H=H):
    n=f'tandav_{W}_'+f; ImageOps.fit(Image.open(F/f).convert('RGB'),(W,H),Image.LANCZOS).save(C/'input'/n); return n
def graph(n,j):
    N=lambda c,**i:{'class_type':c,'inputs':i}; L=j.get('length',124); W,H=j.get('size',[768,1344]); P=lambda f: pic(f,W,H)
    g=dict(u=N('UNETLoader',unet_name='minimax_h3_fl2va_pruned_w6a8.safetensors',weight_dtype='default'),te=N('CLIPLoader',clip_name='qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors',type='minimax',device='default'),
     vv=N('VAELoader',vae_name='minimax_h3_video_vae_int8_convrot.safetensors'),av=N('VAELoader',vae_name='minimax_h3_audio_vae_fp32.safetensors'),
     img=N('LoadImage',image=P(j['first'])),i2v=N('MiniMaxH3ImageToVideo',clip=['te',0],vae=['vv',0],prompt=j['prompt'],width=W,height=H,length=L,first_frame=['img',0]),
     lo=N('LoraLoaderModelOnly',model=['u',0],lora_name='minimax_h3_fl2v_turbo_8step_v1.0_comfyui_bf16.safetensors',strength_model=1.0))
    if j.get('last'): g['img2']=N('LoadImage',image=P(j['last'])); g['i2v']['inputs']['last_frame']=['img2',0]
    c=['i2v',0]
    for k,(f,i) in enumerate(j.get('pins',[])): g[f'p{k}']=N('LoadImage',image=P(f)); g[f'g{k}']=N('MiniMaxH3AddGuide',positive=c,latent=['i2v',1],vae=['vv',0],image=[f'p{k}',0],frame_idx=i); c=[f'g{k}',0]
    m=['lo',0] if j.get('turbo',True) else ['u',0]
    g.update(gd=N('BasicGuider',model=m,conditioning=c),no=N('RandomNoise',noise_seed=j.get('seed',1)),sm=N('KSamplerSelect',sampler_name='res_multistep'),sg=N('BasicScheduler',model=m,scheduler='simple',steps=8 if j.get('turbo',True) else 20,denoise=1.0),
     s=N('SamplerCustomAdvanced',noise=['no',0],guider=['gd',0],sampler=['sm',0],sigmas=['sg',0],latent_image=['i2v',1]),dv=N('VAEDecode',samples=['s',0],vae=['vv',0]),da=N('VAEDecodeAudio',samples=['s',0],vae=['av',0]),
     cv=N('CreateVideo',images=['dv',0],audio=['da',0],fps=24.0),save=N('SaveVideo',video=['cv',0],filename_prefix='tandav/'+n,format='auto',codec='auto'))
    return g
def run(n,j):
    t=time.time(); r=json.load(urllib.request.urlopen(urllib.request.Request(U+'/prompt',json.dumps({'prompt':graph(n,j)}).encode(),{'Content-Type':'application/json'})))
    while True:
        time.sleep(3); h=json.load(urllib.request.urlopen(U+'/history/'+r['prompt_id'])).get(r['prompt_id'])
        if h: break
    st=h['status']; print(n,st['status_str'],f'{time.time()-t:.0f} s',[m[1].get('exception_message') for m in st['messages'] if m[0]=='execution_error'],flush=True)
if __name__=='__main__':
    J=json.load(open(sys.argv[1],encoding='utf-8')); mine=None
    if not up():
        mine=sp.Popen([str(PY),'main.py'],cwd=C,env={**os.environ,'HF_HOME':'E:/AI/cache/hf'},stdout=open(C/'output/tandav/comfy.log','w'),stderr=sp.STDOUT)
        for _ in range(90):
            if up(): break
            time.sleep(2)
    try:
        for n in sys.argv[2:]: run(n,J[n]); time.sleep(8)
    finally:
        if mine: mine.terminate(); mine.wait()
