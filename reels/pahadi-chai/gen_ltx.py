"""Pahadi Chai: make the video clips with the local LTX-2.3 model, then join them into the reel.

Run on the PC with ComfyUI open on 127.0.0.1:8188. The clips need only the standard library;
joining needs av, numpy and pillow, which ComfyUI's own Python already has.
  python gen_ltx.py --check           is ComfyUI ready? (makes nothing)
  python gen_ltx.py                   both clips, then output/pahadi-chai.mp4
  python gen_ltx.py --only c1_ride --redo --seed 7     try another take
  python gen_ltx.py --join            only join the newest clips
Set COMFY_DIR if ComfyUI is not in E:/AI/ComfyUI. The graph follows reels/andha-kuan/gen_ltx.py,
plus an end picture (LTXVAddGuide), so the bike rides from the first painting to the second.
"""
import argparse, json, os, shutil, time, urllib.request, urllib.error
from pathlib import Path

P = Path(__file__).resolve().parent
COMFY = Path(os.environ.get('COMFY_DIR', 'E:/AI/ComfyUI'))
URL = os.environ.get('COMFY_URL', 'http://127.0.0.1:8188')
W, H, FPS, PREFIX = 768, 1344, 24, 'pahadi_chai'
FADE = 24                       # frames of dissolve between the clips
CK = 'ltx-2.3-22b-dev-fp8.safetensors'
TE = 'gemma_3_12B_it_fp4_mixed.safetensors'
LORA = 'ltx_2.3_22b_distilled_1.1_lora_dynamic_fro09_avg_rank_111_bf16.safetensors'
UPS = 'ltx-2.3-spatial-upscaler-x2-1.1.safetensors'

STYLE = ('Hand-painted 1980s cel anime film; keep exactly the same painting style, characters and colours as the first frame. '
         'Smooth, slow, natural motion. One continuous shot, no cuts, no text.')
CLIPS = {   # name: (first picture, end picture or None, frames = 8n+1, prompt)
 'c1_ride': ('k1_start.png', 'k2_arrive.png', 241,
   'Sunrise over a vast Himalayan valley. A lone rider on an old green motorcycle with a glowing headlamp rides steadily along the hill road from behind the pine trees, following the road towards the small tea stall, growing larger as he comes near. He slows down, turns onto the grass, stops beside the wooden bench and puts one boot down. The camera flies slowly and smoothly forward the whole time, from the wide view to the tea stall. Clouds drift through the valley and a little dust trails behind the wheels.'),
 'c2_sip': ('k3_sip.png', None, 169,
   'An old rider with grey hair and a red scarf sits by the mountains at sunrise with a small glass of hot chai. He slowly raises the glass, takes one small sip, lowers it, breathes out and smiles softly with his eyes closed. Thin steam curls up from the chai, his scarf moves gently in the breeze, clouds drift slowly behind him and the golden light grows warmer. The camera pushes in very slowly.'),
}
NEG = 'photorealistic, morphing, distorted face, extra fingers, extra limbs, second rider, duplicate motorcycle, text, watermark, scene cut'


def graph(first, last, prompt, length, seed, name):
    n = lambda c, **i: {'class_type': c, 'inputs': i}
    size = {'resize_type': 'scale dimensions', 'resize_type.width': W, 'resize_type.height': H, 'resize_type.crop': 'center'}
    g = {
        'ck': n('CheckpointLoaderSimple', ckpt_name=CK),
        'te': n('LTXAVTextEncoderLoader', text_encoder=TE, ckpt_name=CK, device='default'),
        'avae': n('LTXVAudioVAELoader', ckpt_name=CK),
        'lora': n('LoraLoaderModelOnly', model=['ck', 0], strength_model=.5, lora_name=LORA),
        'up': n('LatentUpscaleModelLoader', model_name=UPS),
        'pos': n('CLIPTextEncode', clip=['te', 0], text=prompt),
        'neg': n('CLIPTextEncode', clip=['te', 0], text=NEG),
        'cond': n('LTXVConditioning', positive=['pos', 0], negative=['neg', 0], frame_rate=float(FPS)),
        'img': n('LoadImage', image=first),
        'fit': n('ResizeImageMaskNode', input=['img', 0], scale_method='lanczos', **size),
        'pre': n('LTXVPreprocess', image=['fit', 0], img_compression=18),
        'empty': n('EmptyLTXVLatentVideo', width=W // 2, height=H // 2, length=length, batch_size=1),
        'i2v1': n('LTXVImgToVideoInplace', vae=['ck', 2], image=['pre', 0], latent=['empty', 0], strength=.7, bypass=False),
        'aud': n('LTXVEmptyLatentAudio', frames_number=length, frame_rate=FPS, batch_size=1, audio_vae=['avae', 0]),
        'noise1': n('RandomNoise', noise_seed=seed), 'noise2': n('RandomNoise', noise_seed=seed + 1),
        'samp': n('KSamplerSelect', sampler_name='euler'),
        'sig1': n('ManualSigmas', sigmas='1.0, 0.99375, 0.9875, 0.98125, 0.975, 0.909375, 0.725, 0.421875, 0.0'),
        'sig2': n('ManualSigmas', sigmas='0.85, 0.7250, 0.4219, 0.0'),
        's1': n('SamplerCustomAdvanced', noise=['noise1', 0], guider=['g1', 0], sampler=['samp', 0], sigmas=['sig1', 0], latent_image=['av1', 0]),
        'sep1': n('LTXVSeparateAVLatent', av_latent=['s1', 0]),
        's2': n('SamplerCustomAdvanced', noise=['noise2', 0], guider=['g2', 0], sampler=['samp', 0], sigmas=['sig2', 0], latent_image=['av2', 0]),
        'sep2': n('LTXVSeparateAVLatent', av_latent=['s2', 0]),
    }
    c1, l1 = 'cond', ['i2v1', 0]
    if last:
        g['imgL'] = n('LoadImage', image=last)
        g['fitL'] = n('ResizeImageMaskNode', input=['imgL', 0], scale_method='lanczos', **size)
        g['preL'] = n('LTXVPreprocess', image=['fitL', 0], img_compression=18)
        g['end1'] = n('LTXVAddGuide', positive=['cond', 0], negative=['cond', 1], vae=['ck', 2], latent=['i2v1', 0], image=['preL', 0], frame_idx=-1, strength=.9)
        c1, l1 = 'end1', ['end1', 2]
    g['av1'] = n('LTXVConcatAVLatent', video_latent=l1, audio_latent=['aud', 0])
    g['g1'] = n('CFGGuider', model=['lora', 0], positive=[c1, 0], negative=[c1, 1], cfg=1.0)
    g['crop1'] = n('LTXVCropGuides', positive=[c1, 0], negative=[c1, 1], latent=['sep1', 0])
    g['ups'] = n('LTXVLatentUpsampler', samples=['crop1', 2], upscale_model=['up', 0], vae=['ck', 2])
    g['i2v2'] = n('LTXVImgToVideoInplace', vae=['ck', 2], image=['pre', 0], latent=['ups', 0], strength=1.0, bypass=False)
    c2, l2, final = 'crop1', ['i2v2', 0], ['sep2', 0]
    if last:
        g['end2'] = n('LTXVAddGuide', positive=['crop1', 0], negative=['crop1', 1], vae=['ck', 2], latent=['i2v2', 0], image=['preL', 0], frame_idx=-1, strength=1.0)
        c2, l2 = 'end2', ['end2', 2]
        g['crop2'] = n('LTXVCropGuides', positive=['end2', 0], negative=['end2', 1], latent=['sep2', 0])
        final = ['crop2', 2]
    g['av2'] = n('LTXVConcatAVLatent', video_latent=l2, audio_latent=['sep1', 1])
    g['g2'] = n('CFGGuider', model=['lora', 0], positive=[c2, 0], negative=[c2, 1], cfg=1.0)
    g['dec'] = n('VAEDecodeTiled', samples=final, vae=['ck', 2], tile_size=768, overlap=64, temporal_size=4096, temporal_overlap=4)
    g['vid'] = n('CreateVideo', images=['dec', 0], fps=float(FPS))
    g['save'] = n('SaveVideo', video=['vid', 0], filename_prefix=f'{PREFIX}/{name}', format='auto', codec='auto')
    return g


def call(path, data=None):
    req = urllib.request.Request(URL + path, json.dumps(data).encode() if data else None, {'Content-Type': 'application/json'})
    try:
        return json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e:
        raise SystemExit(f'ComfyUI rejected the request: {e.read().decode()[:3000]}')
    except urllib.error.URLError as e:
        raise SystemExit(f'ComfyUI is not answering on {URL} ({e.reason}). Start it first.')


def check():
    info, bad = call('/object_info'), []
    for name, (first, last, length, prompt) in CLIPS.items():
        for f in filter(None, (first, last)):
            if not (P / 'frames' / f).exists(): bad.append(f'missing picture frames/{f}')
        for k, v in graph(first, last, prompt, length, 1, name).items():
            node = info.get(v['class_type'])
            if not node: bad.append(f'missing node {v["class_type"]}'); continue
            need = node['input'].get('required', {})
            bad += [f'{v["class_type"]} needs input "{i}"' for i in need if i not in v['inputs']]
    for cls, field, want in (('CheckpointLoaderSimple', 'ckpt_name', CK), ('LTXAVTextEncoderLoader', 'text_encoder', TE),
                             ('LoraLoaderModelOnly', 'lora_name', LORA), ('LatentUpscaleModelLoader', 'model_name', UPS)):
        if want not in json.dumps(info.get(cls, {}).get('input', {})): bad.append(f'model not found: {want}')
    if not (COMFY / 'input').is_dir(): bad.append(f'{COMFY} is not the ComfyUI folder; set COMFY_DIR')
    d = call('/system_stats')['devices'][0]
    print(f'GPU {d["name"]}, {d["vram_total"] / 2**30:.0f} GB')
    print('ready' if not bad else 'NOT ready:\n  ' + '\n  '.join(sorted(set(bad))))
    return not bad


def newest(name):
    hits = sorted((COMFY / 'output' / PREFIX).glob(f'{name}_*.mp4'), key=lambda p: p.stat().st_mtime)
    return hits[-1] if hits else None


def make(name, seed):
    first, last, length, prompt = CLIPS[name]
    up = []
    for f in (first, last):
        if f: shutil.copyfile(P / 'frames' / f, COMFY / 'input' / f'{PREFIX}_{f}')
        up.append(f and f'{PREFIX}_{f}')
    t0 = time.time()
    pid = call('/prompt', {'prompt': graph(*up, f'{prompt} {STYLE}', length, seed, name)})['prompt_id']
    while not (h := call(f'/history/{pid}').get(pid)): time.sleep(5)
    st = h.get('status', {})
    if st.get('status_str') != 'success':
        raise SystemExit(f'{name} FAILED ' + json.dumps(st.get('messages', [])[-1:])[:1500])
    print(f'{name}: {length} frames in {time.time() - t0:.0f} s -> {newest(name)}', flush=True)


def join(paths, out):
    """Dissolve the clips together: 1080x1920, 24 fps, no sound track."""
    import av, numpy as np
    from fractions import Fraction
    from PIL import Image
    def read(p):
        with av.open(str(p)) as c:
            for f in c.decode(video=0):
                im = f.to_image(); w, h = im.size; s = max(1080 / w, 1920 / h)
                im = im.resize((round(w * s), round(h * s)), Image.LANCZOS); x, y = (im.width - 1080) // 2, (im.height - 1920) // 2
                yield np.asarray(im.crop((x, y, x + 1080, y + 1920)), np.float32)
    out.parent.mkdir(exist_ok=True); total = 0
    with av.open(str(out), 'w', options={'movflags': '+faststart'}) as o:
        st = o.add_stream('libx264', rate=FPS, options={'crf': '15', 'preset': 'slow'})
        st.width, st.height, st.pix_fmt, st.time_base = 1080, 1920, 'yuv420p', Fraction(1, FPS)
        def put(a):
            nonlocal total
            f = av.VideoFrame.from_ndarray(np.clip(a + .5, 0, 255).astype(np.uint8), 'rgb24'); f.pts = total; total += 1
            for pk in st.encode(f): o.mux(pk)
        tail = []
        for i, p in enumerate(paths):
            buf, k = [], 0
            for fr in read(p):
                if k < len(tail):
                    t = (k + 1) / (len(tail) + 1); t = t * t * (3 - 2 * t); fr = tail[k] * (1 - t) + fr * t
                k += 1; buf.append(fr)
                if len(buf) > (FADE if i < len(paths) - 1 else 0): put(buf.pop(0))
            tail = buf
        for pk in st.encode(): o.mux(pk)
    print(f'{out}: {total} frames, {total / FPS:.1f} s')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--check', action='store_true'); ap.add_argument('--join', action='store_true')
    ap.add_argument('--only', nargs='*', choices=list(CLIPS)); ap.add_argument('--redo', action='store_true'); ap.add_argument('--seed', type=int, default=42)
    a = ap.parse_args()
    if a.check: raise SystemExit(0 if check() else 1)
    if not a.join:
        if not check(): raise SystemExit(1)
        for i, name in enumerate(CLIPS):
            if a.only and name not in a.only: continue
            if newest(name) and not a.redo: print(name, 'exists, skipped'); continue
            make(name, a.seed + 10 * i)
    clips = [newest(n) for n in CLIPS]
    if all(clips): join(clips, P / 'output/pahadi-chai.mp4')
    else: print('not joined yet, clips missing:', [n for n, c in zip(CLIPS, clips) if not c])
