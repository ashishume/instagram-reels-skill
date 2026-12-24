"""Pahadi Chai: make the video clips with the local LTX-2.3 model, then join them into the reel.

Run on the PC with ComfyUI open on 127.0.0.1:8188. The clips need only the standard library;
joining needs av, numpy and pillow, which ComfyUI's own Python already has.
  python gen_ltx.py --check           is ComfyUI ready? (makes nothing)
  python gen_ltx.py                   all six clips, then output/pahadi-chai-silent.mp4 (mix.py adds the sound)
  python gen_ltx.py --only n1_track --redo --seed 7    try another take
  python gen_ltx.py --join            only join the newest clips
Set COMFY_DIR if ComfyUI is not in E:/AI/ComfyUI. The graph follows reels/andha-kuan/gen_ltx.py.
Each clip starts from one painting and the model moves everything after it. An end picture (LTXVAddGuide)
is possible but unused: a pinned end tends to freeze and then snap.
Other reels import this file and bring their own CLIPS: see reels/pahadi-rider/do-cup-chai/clips.py.
"""
import argparse, json, os, shutil, time, urllib.request, urllib.error
from itertools import islice
from pathlib import Path

P = Path(__file__).resolve().parent
COMFY = Path(os.environ.get('COMFY_DIR', 'E:/AI/ComfyUI'))
URL = os.environ.get('COMFY_URL', 'http://127.0.0.1:8188')
W, H, FPS, PREFIX = 768, 1344, 24, 'pahadi_chai'
CK = 'ltx-2.3-22b-dev-fp8.safetensors'
TE = 'gemma_3_12B_it_fp4_mixed.safetensors'
LORA = 'ltx_2.3_22b_distilled_1.1_lora_dynamic_fro09_avg_rank_111_bf16.safetensors'
UPS = 'ltx-2.3-spatial-upscaler-x2-1.1.safetensors'

STYLE = ('Hand-painted 1980s cel anime film with full, fluid animation. Keep exactly the same painting style, character, motorcycle and colours as the first frame. '
         'One continuous shot, no cuts, no text.')
CLIPS = {   # name: (first picture, end picture or None, frames = 8n+1, (first, last) frame used, dissolve into the next clip in frames, prompt)
 'n1_track': ('n1_track.png', None, 105, (6, 96), 0,
   'Side tracking shot. The camera drives right beside the motorcycle at the same speed, keeping the rider the same size in the picture. The old man rides fast from left to right, both wheels spin quickly, the motorcycle bobs gently on its suspension, his red scarf flaps hard in the wind behind him. The road surface, grass, flowers, roadside stones and pine trunks rush past from right to left in the foreground and just behind him, while the far snow mountains slide by only very slowly.'),
 'n2_back': ('n2_back.png', None, 89, (4, 78), 0,
   'The camera follows close behind the motorcycle at the same speed. Seen from behind, the old man rides away along the road towards the small tea stall with the glowing bulb. The road rushes towards and under the camera, flowers and pine trees sweep past on both sides, the tea stall ahead grows steadily larger, he leans gently into the curve, his red scarf flutters and the rear wheel spins.'),
 'n3_roll': ('n3_roll.png', None, 97, (2, 76), 0,
   'The old man with the grey beard rides the motorcycle slowly across the grass from left to right, both wheels turning, slows down smoothly and comes to a complete stop. He puts one boot down on the grass, the front suspension dips and settles, and the round headlamp switches off. He keeps looking to the right at the mountains, his face in profile. The camera glides gently to the right along with him. The grass bends in the breeze, clouds drift through the valley.'),
 'n5_glass': ('n5_glass.png', None, 73, (2, 52), 0,
   'Extreme close-up. The old man slowly tilts the small glass and takes a long quiet sip of hot chai. The milky brown tea moves inside the glass and catches the golden sunlight, thin steam rises softly, his throat moves as he swallows and his fingers shift slightly on the glass. His wool scarf stays wrapped around his neck and hangs still. Calm air, no wind. The camera drifts slowly sideways.'),
 'n4_side': ('n4_side.png', None, 97, (2, 80), 12,
   'Close-up side profile. The old man lifts the glass of hot chai to his lips, tilts it and takes a sip, then lowers it a little, swallows, closes his eyes and breathes out with a small content smile. Thin steam curls up from the chai, his grey hair and red scarf move in the breeze. The camera pushes in smoothly.'),
 'n6_view': ('n6_view.png', None, 113, (0, 104), 0,
   'Epic cinematic wide shot. The camera pulls straight back slowly and rises a little, so the mountain view opens up wider and wider, while the old man on the bench and the parked motorcycle both stay in the middle of the picture the whole time. He lifts his glass, sips and lowers it again. The motorcycle stands still on its stand. White clouds roll through the valley, sun rays move across the ridges, the grass and wild flowers sway and his red scarf stirs gently in the breeze.'),
}
SEED = {'n1_track': 42, 'n2_back': 52, 'n3_roll': 62, 'n5_glass': 153, 'n4_side': 72, 'n6_view': 55}   # the takes used in the reel
ZOOM = {'n6_view': 1.07}         # enlarge and keep the right side: hides a stray leaf at the left edge
LOOK = {}                        # name: function(picture, frame, frames used) -> picture; colour or light added while joining
NEG = 'photorealistic, morphing, distorted face, extra fingers, extra limbs, second rider, duplicate motorcycle, riding backwards, still picture, frozen, text, watermark, scene cut'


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
        'pre': n('LTXVPreprocess', image=['fit', 0], img_compression=35),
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
        g['preL'] = n('LTXVPreprocess', image=['fitL', 0], img_compression=35)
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
    for name, (first, last, length, _, _, prompt) in CLIPS.items():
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
    first, last, length, _, _, prompt = CLIPS[name]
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
    """Trim the clips and cut (or dissolve) them together: 1080x1920, 24 fps, no sound track."""
    import av, numpy as np
    from fractions import Fraction
    from PIL import Image
    def read(p, zoom):
        with av.open(str(p)) as c:
            for k, f in enumerate(c.decode(video=0)):
                im = f.to_image(); w, h = im.size
                if callable(zoom):           # a moving zoom: zoom(frame) gives (left, top, size) as parts of a 9:16 picture
                    s = min(w / 1080, h / 1920); fw, fh = 1080 * s, 1920 * s; l, t, z = zoom(k); x, y = (w - fw) / 2 + l * fw, (h - fh) / 2 + t * fh
                    yield np.asarray(im.resize((1080, 1920), Image.LANCZOS, (x, y, x + z * fw, y + z * fh)), np.float32); continue
                s = max(1080 / w, 1920 / h) * zoom
                im = im.resize((round(w * s), round(h * s)), Image.LANCZOS); x, y = im.width - 1080 if zoom > 1 else (im.width - 1080) // 2, (im.height - 1920) // 2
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
        for p, (name, (_, _, _, (first, last), fade, _)) in zip(paths, CLIPS.items()):
            buf, k = [], 0
            for fr in islice(read(p, (lambda k, z=ZOOM[name], a=first, n=last - first: z(k - a, n)) if callable(ZOOM.get(name)) else ZOOM.get(name, 1)), first, last):
                if name in LOOK: fr = LOOK[name](fr, k, last - first)
                if k < len(tail):
                    t = (k + 1) / (len(tail) + 1); t = t * t * (3 - 2 * t); fr = tail[k] * (1 - t) + fr * t
                k += 1; buf.append(fr)
                if len(buf) > fade: put(buf.pop(0))
            tail = buf
        for pk in st.encode(): o.mux(pk)
    print(f'{out}: {total} frames, {total / FPS:.1f} s')


def main(out):
    ap = argparse.ArgumentParser()
    ap.add_argument('--check', action='store_true'); ap.add_argument('--join', action='store_true')
    ap.add_argument('--only', nargs='*', choices=list(CLIPS)); ap.add_argument('--redo', action='store_true'); ap.add_argument('--seed', type=int)
    a = ap.parse_args()
    if a.check: raise SystemExit(0 if check() else 1)
    if not a.join:
        if not check(): raise SystemExit(1)
        for name in CLIPS:
            if a.only and name not in a.only: continue
            if newest(name) and not a.redo: print(name, 'exists, skipped'); continue
            make(name, SEED[name] if a.seed is None else a.seed)
    clips = [newest(n) for n in CLIPS]
    if all(clips): join(clips, P / 'output' / out); print('now run mix.py for the sound')
    else: print('not joined yet, clips missing:', [n for n, c in zip(CLIPS, clips) if not c])


if __name__ == '__main__': main('pahadi-chai-silent.mp4')
