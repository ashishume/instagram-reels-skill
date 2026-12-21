"""Animate the Part 1 stills with the local LTX-2.3 model (ComfyUI must be running on 127.0.0.1:8188).

Each shot in scenes/part1.json becomes one image-to-video clip in <ComfyUI>/output/andha_p1/.
This is the API form of the "LTX-2.3 photo to video" workflow, without prompt enhancement or audio decode.
Usage: python gen_ltx.py [--only s01_well s07h_scream] [--redo] [--seed 42]
Standard library only.
"""
import argparse, json, math, shutil, time, urllib.request, urllib.error
from pathlib import Path

P = Path(__file__).resolve().parent
COMFY = Path('E:/AI/ComfyUI')
URL = 'http://127.0.0.1:8188'
W, H, FPS = 768, 1344, 24
MAXF = 241                      # 10 s, longer than any shot, so no clip has to be slowed down
PREFIX = 'andha_p1'

STYLE = ('Hand-painted 2D Indian horror animation; keep exactly the same illustration style, characters and colours '
         'as the first frame. Smooth, natural, restrained motion. One continuous shot, no cuts, no text.')
MOTION = {
 's01_well': 'Night, heavy rain falls steadily. The peepal leaves and hanging roots sway in the wind, rain rings ripple in the puddles, the window lamp of the distant hut flickers. The camera slowly pushes in toward the old stone well.',
 's01b_rim': 'Looking down into a black bottomless well at night. Rain drops fall away into the darkness, water trickles down the wet rim stones. Thin cold mist slowly swirls deep inside. The camera slowly descends into the black hole.',
 's01c_dadi': 'The frightened old grandmother whispers, her lips moving, her eyes slowly shifting to look out of the barred window, her fingers tightening on the sill. The diya flame flickers, rain falls outside. The camera slowly pushes in on her face.',
 's02a_scent': 'Glowing violet ribbons of scented smoke rise and coil out of the well and drift away toward the sleeping houses. Rain falls, leaves sway. The camera holds almost still with a gentle push in.',
 's02b_child': 'The worried mother holds her sleeping child tighter, her eyes darting toward the door, breathing fast. The child\'s nose twitches as he sleeps. Violet glowing smoke creeps along the floor from under the door. The diya flickers.',
 's03b_chappal': 'Grey misty morning. A single small slipper lies still on the wet stone rim of the well. Fog drifts slowly past, leaves sway, a water drop falls from the slipper. The camera slowly pushes in.',
 's03c_footprints': 'Grey misty morning. Small bare footprints in the dust lead to the old well. A light wind blows dust across the ground, a dry leaf skitters, fog rolls behind the well. The camera glides low and slowly forward along the footprints.',
 's04a_planks': 'At night in the rain the village men hammer nails into wooden planks covering the well, their arms swinging the hammers up and down, sparks fly from the nail, lantern light flickers, they look around nervously.',
 's04b_broken': 'Broken wooden planks hang into the black well. A splintered board slowly tips and falls down into the darkness, rain falls, water drips from the broken wood. The camera slowly pushes in toward the black depth.',
 's04c_rope': 'An empty rope cot in a dark hut at dawn. The loose rope on the floor lies untied, the open wooden door creaks and moves slightly in the wind, the diya flame flickers, rain falls outside. The camera slowly pushes in toward the rope.',
 's04d_crowd': 'The villagers argue anxiously in a huddle in the rain at night, mouths moving, hands gesturing, eyes darting, heads turning toward each other. Lantern flames flicker.',
 's05a_puja': 'Temple puja at dusk. The small havan fire flickers and crackles, sparks rise. The children sit with folded hands and closed eyes, breathing softly, the mothers behind sway gently and exhale with relief. The camera slowly pushes in.',
 's05b_pandit': 'The calm old priest gently strokes the bowing boy\'s head with his palm and smiles kindly, speaking softly. Smoke rises from the sacred fire, the diya flickers, rain falls outside.',
 's06a_siblings': 'The little boy flicks glass marbles across the floor and laughs happily, his shoulders shaking. His older sister smiles and braids her long hair with her fingers. The diya flame flickers warmly.',
 's06b_sleep': 'The girl softly hums and gently strokes her sleeping little brother\'s hair. He breathes slowly, holding her red scarf in his fist. The lantern flame flickers warmly, rain falls outside the window.',
 's06c_shutter': 'The girl peers anxiously through the gap of the wooden shutter, blinking, her eyes moving, her fingers slowly curling on the wood, breathing nervously. Rain falls outside. The camera slowly pushes in on her eyes.',
 's07a_awake': 'Night. The girl lies wide awake holding her sleeping brother\'s hand tightly, her frightened eyes moving from side to side, she blinks and swallows. The boy breathes slowly. Lightning briefly lights the window.',
 's07b_mist': 'Glowing violet smoke snakes in slowly through the crack of the closed shutter, winds across the floor and curls around the two sleeping children. The diya flame shrinks. Everything else is completely still.',
 's07c_eyes': 'Close-up of the girl fighting sleep as violet smoke swirls around her face. Her heavy eyelids droop slowly, she struggles to open them once, then they close completely and her head sinks.',
 's07d_fist': 'Morning light slowly grows across the woven mat. The tightly clenched fist trembles, then the fingers very slowly begin to loosen. Dust floats in the light.',
 's07e_empty': 'The open empty palm trembles and the fingers twitch in shock. The camera jolts closer.',
 's07f_bed': 'Grey morning. An empty sleeping mat with a rumpled blanket. A single blue glass marble rolls slowly across the mat toward the open door. Rain and mist move outside, the door swings a little. The camera slowly pushes in toward the door.',
 's07g_footprints': 'Small bare footprints lead from the doorway to the distant well. Mist rolls across the path, leaves sway, the wooden door creaks further open. The camera slowly moves forward through the doorway toward the well.',
 's07h_scream': 'The girl screams in terror, mouth wide, clutching her head, shaking, tears running down her cheeks, her hair and scarf blown by the wind. Rain pours behind her. The camera pushes in fast on her face.',
}


def frames_for(shot):
    need = (shot['end'] - shot['start'] + .5) * FPS
    return min(8 * math.ceil(need / 8) + 1, MAXF)


def graph(image, prompt, length, seed, name):
    ck = 'ltx-2.3-22b-dev-fp8.safetensors'
    n = lambda c, **i: {'class_type': c, 'inputs': i}
    return {
        'ck': n('CheckpointLoaderSimple', ckpt_name=ck),
        'te': n('LTXAVTextEncoderLoader', text_encoder='gemma_3_12B_it_fp4_mixed.safetensors', ckpt_name=ck, device='default'),
        'avae': n('LTXVAudioVAELoader', ckpt_name=ck),
        'lora': n('LoraLoaderModelOnly', model=['ck', 0], strength_model=.5,
                  lora_name='ltx_2.3_22b_distilled_1.1_lora_dynamic_fro09_avg_rank_111_bf16.safetensors'),
        'up': n('LatentUpscaleModelLoader', model_name='ltx-2.3-spatial-upscaler-x2-1.1.safetensors'),
        'pos': n('CLIPTextEncode', clip=['te', 0], text=prompt),
        'neg': n('CLIPTextEncode', clip=['te', 0], text='photorealistic, morphing, distorted face, extra fingers, text, watermark, scene cut'),
        'cond': n('LTXVConditioning', positive=['pos', 0], negative=['neg', 0], frame_rate=float(FPS)),
        'img': n('LoadImage', image=image),
        'fit': n('ResizeImageMaskNode', input=['img', 0], scale_method='lanczos',
                 **{'resize_type': 'scale dimensions', 'resize_type.width': W, 'resize_type.height': H, 'resize_type.crop': 'center'}),
        'pre': n('LTXVPreprocess', image=['fit', 0], img_compression=18),
        'empty': n('EmptyLTXVLatentVideo', width=W // 2, height=H // 2, length=length, batch_size=1),
        'i2v1': n('LTXVImgToVideoInplace', vae=['ck', 2], image=['pre', 0], latent=['empty', 0], strength=.7, bypass=False),
        'aud': n('LTXVEmptyLatentAudio', frames_number=length, frame_rate=FPS, batch_size=1, audio_vae=['avae', 0]),
        'av1': n('LTXVConcatAVLatent', video_latent=['i2v1', 0], audio_latent=['aud', 0]),
        'noise1': n('RandomNoise', noise_seed=seed),
        'g1': n('CFGGuider', model=['lora', 0], positive=['cond', 0], negative=['cond', 1], cfg=1.0),
        'samp1': n('KSamplerSelect', sampler_name='euler'),
        'sig1': n('ManualSigmas', sigmas='1.0, 0.99375, 0.9875, 0.98125, 0.975, 0.909375, 0.725, 0.421875, 0.0'),
        's1': n('SamplerCustomAdvanced', noise=['noise1', 0], guider=['g1', 0], sampler=['samp1', 0], sigmas=['sig1', 0], latent_image=['av1', 0]),
        'sep1': n('LTXVSeparateAVLatent', av_latent=['s1', 0]),
        'ups': n('LTXVLatentUpsampler', samples=['sep1', 0], upscale_model=['up', 0], vae=['ck', 2]),
        'i2v2': n('LTXVImgToVideoInplace', vae=['ck', 2], image=['pre', 0], latent=['ups', 0], strength=1.0, bypass=False),
        'av2': n('LTXVConcatAVLatent', video_latent=['i2v2', 0], audio_latent=['sep1', 1]),
        'crop': n('LTXVCropGuides', positive=['cond', 0], negative=['cond', 1], latent=['sep1', 0]),
        'g2': n('CFGGuider', model=['lora', 0], positive=['crop', 0], negative=['crop', 1], cfg=1.0),
        'noise2': n('RandomNoise', noise_seed=seed + 1),
        'samp2': n('KSamplerSelect', sampler_name='euler'),
        'sig2': n('ManualSigmas', sigmas='0.85, 0.7250, 0.4219, 0.0'),
        's2': n('SamplerCustomAdvanced', noise=['noise2', 0], guider=['g2', 0], sampler=['samp2', 0], sigmas=['sig2', 0], latent_image=['av2', 0]),
        'sep2': n('LTXVSeparateAVLatent', av_latent=['s2', 0]),
        'dec': n('VAEDecodeTiled', samples=['sep2', 0], vae=['ck', 2], tile_size=768, overlap=64, temporal_size=4096, temporal_overlap=4),
        'vid': n('CreateVideo', images=['dec', 0], fps=float(FPS)),
        'save': n('SaveVideo', video=['vid', 0], filename_prefix=f'{PREFIX}/{name}', format='auto', codec='auto'),
    }


def call(path, data=None):
    req = urllib.request.Request(URL + path, json.dumps(data).encode() if data else None, {'Content-Type': 'application/json'})
    try:
        return json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e:
        raise SystemExit(f'ComfyUI rejected the request: {e.read().decode()[:3000]}')


def clip_path(name):
    hits = sorted((COMFY / 'output' / PREFIX).glob(f'{name}_*.mp4'))
    return hits[-1] if hits else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', nargs='*'); ap.add_argument('--redo', action='store_true'); ap.add_argument('--seed', type=int, default=42)
    a = ap.parse_args()
    shots = json.load(open(P / 'scenes/part1.json', encoding='utf-8'))['shots']
    failed = []
    for i, shot in enumerate(shots):
        name = Path(shot['image']).stem
        if name not in MOTION or (a.only and name not in a.only):
            continue
        if clip_path(name) and not a.redo:
            print(name, 'exists, skipped', flush=True); continue
        image = f'andha_p1_{name}.png'
        shutil.copyfile(P / shot['image'], COMFY / 'input' / image)
        length, t0 = frames_for(shot), time.time()
        pid = call('/prompt', {'prompt': graph(image, f'{MOTION[name]} {STYLE}', length, a.seed + i * 10, name)})['prompt_id']
        while True:
            time.sleep(5)
            h = call(f'/history/{pid}').get(pid)
            if h:
                break
        st = h.get('status', {})
        if st.get('status_str') != 'success':
            failed.append(name)
            print(name, 'FAILED', json.dumps(st.get('messages', [])[-1:])[:1500], flush=True)
        else:
            print(f'{name}: {length} frames in {time.time() - t0:.0f} s', flush=True)
    print('done; failed:', failed or 'none', flush=True)


if __name__ == '__main__':
    main()
