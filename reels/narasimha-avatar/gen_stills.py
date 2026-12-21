"""Paint the Narasimha keyframes with Z-Image-Turbo on the local ComfyUI (127.0.0.1:8188), then copy them to frames/.

Usage: python gen_stills.py [--only court lion] [--seed 7] [--redo] [--size 832 1472]
Each entry of SHOTS becomes frames/<name>.png. The same STYLE text is added to every prompt so the series looks the same.
Standard library only. Animate the stills afterwards with the LTX-2.3 image-to-video script (see gen_clips.py).
"""
import argparse, json, shutil, time, urllib.request, urllib.error
from pathlib import Path

P = Path(__file__).resolve().parent
COMFY = Path('E:/AI/ComfyUI')
URL = 'http://127.0.0.1:8188'
UNET = 'z_image_turbo_int8_convrot.safetensors'
CLIP = 'qwen_3_4b_fp8_mixed.safetensors'
VAE = 'ae.safetensors'

STYLE = ('2D animated Indian mythology cartoon, clean thin dark ink outlines, flat cel shading with soft gradients, '
         'semi-realistic anime-style faces with expressive eyes, softly painted detailed background, '
         'cool blue moonlight mixed with warm golden lamp light, vertical frame.')

SHOTS = {
    'court': 'A small five year old Indian boy with short black hair and a red tilak, bare chested in a saffron dhoti with a thin white sacred thread, '
             'stands calmly with folded hands in a carved stone palace hall at dusk. Behind him a huge angry Indian demon king with a black moustache, '
             'a tall pointed golden mukut crown with red jewels, gold earrings and a red silk shawl bends down and points a finger at him.',
    'lion': 'Close-up of Narasimha, the fierce Hindu lion god, mid-roar, in front of a split stone pillar with blinding golden light streaming out. His head is a real lion head, '
            'not cute: furrowed angry brow, intense glowing golden eyes, wrinkled snarling muzzle, huge fangs, thick wild orange mane, under a tall pointed golden Indian mukut crown with red gems. '
            'Gold necklace on a muscular human chest, sharp golden nails on his raised hand. Dramatic low angle.',
    'pillar': 'A huge angry Indian demon king in a tall golden mukut crown and red shawl punches a carved stone pillar with his fist inside a palace hall at dusk. A hairline crack of blinding golden light '
              'runs up the pillar and dust falls. Behind him a calm small boy in a saffron dhoti watches with folded hands.',
    'search': 'Night. An angry Indian demon king with a black moustache, a tall golden mukut crown and a red shawl walks through a blue moonlit mountain cave, '
              'a golden trident in one hand and a burning torch in the other.',
}


def graph(prompt, w, h, seed, name):
    n = lambda c, **i: {'class_type': c, 'inputs': i}
    return {
        'unet': n('UNETLoader', unet_name=UNET, weight_dtype='default'),
        'clip': n('CLIPLoader', clip_name=CLIP, type='lumina2', device='default'),
        'vae': n('VAELoader', vae_name=VAE),
        'pos': n('CLIPTextEncode', clip=['clip', 0], text=prompt),
        'neg': n('ConditioningZeroOut', conditioning=['pos', 0]),
        'sd': n('ModelSamplingAuraFlow', model=['unet', 0], shift=3.0),
        'lat': n('EmptySD3LatentImage', width=w, height=h, batch_size=1),
        'ks': n('KSampler', model=['sd', 0], seed=seed, steps=8, cfg=1.0, sampler_name='res_multistep', scheduler='simple',
                positive=['pos', 0], negative=['neg', 0], latent_image=['lat', 0], denoise=1.0),
        'dec': n('VAEDecode', samples=['ks', 0], vae=['vae', 0]),
        'save': n('SaveImage', images=['dec', 0], filename_prefix=f'narasimha_stills/{name}'),
    }


def call(path, data=None):
    req = urllib.request.Request(URL + path, json.dumps(data).encode() if data else None, {'Content-Type': 'application/json'})
    try:
        return json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e:
        raise SystemExit(f'ComfyUI rejected the request: {e.read().decode()[:3000]}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', nargs='*'); ap.add_argument('--redo', action='store_true')
    ap.add_argument('--seed', type=int, default=7); ap.add_argument('--size', nargs=2, type=int, default=[832, 1472])
    a = ap.parse_args()
    out = P / 'frames'; out.mkdir(exist_ok=True)
    for i, (name, text) in enumerate(SHOTS.items()):
        if a.only and name not in a.only: continue
        if (out / f'{name}.png').exists() and not a.redo:
            print(name, 'exists, skipped', flush=True); continue
        t0 = time.time()
        pid = call('/prompt', {'prompt': graph(f'{STYLE} {text}', a.size[0], a.size[1], a.seed + i, name)})['prompt_id']
        while True:
            time.sleep(2)
            h = call(f'/history/{pid}').get(pid)
            if h: break
        if h.get('status', {}).get('status_str') != 'success':
            print(name, 'FAILED', json.dumps(h.get('status', {}).get('messages', [])[-1:])[:1500], flush=True); continue
        img = h['outputs']['save']['images'][-1]
        shutil.copyfile(COMFY / 'output' / img['subfolder'] / img['filename'], out / f'{name}.png')
        print(f'{name}: {time.time() - t0:.0f} s', flush=True)


if __name__ == '__main__':
    main()
