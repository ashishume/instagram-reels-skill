"""Animate the Z-Image keyframes in frames/ with the local LTX-2.3 image-to-video model (ComfyUI on 127.0.0.1:8188).

Usage: python gen_clips.py [--only court lion] [--redo] [--seed 42]
Reuses the LTX-2.3 graph from reels/andha-kuan/gen_ltx.py. Clips land in <ComfyUI>/output/narasimha_clips/<name>_*.mp4.
"""
import argparse, importlib.util, shutil, time
from pathlib import Path

P = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('g', P.parent / 'andha-kuan/gen_ltx.py')
g = importlib.util.module_from_spec(spec); spec.loader.exec_module(g)
g.PREFIX = 'narasimha_clips'

STYLE = ('Smooth 2D cartoon animation. Keep exactly the same illustration style, characters, faces and colours as the first frame. '
         'Natural, expressive motion, no morphing, one continuous shot, no cuts, no text.')
MOTION = {
    'court': 'The angry king leans in, shakes his pointing finger and shouts, his eyes glaring. The small boy stands calm, blinks slowly and looks up with folded hands. The lamp flame flickers and the moon glows. Slow gentle push in.',
    'lion': 'The lion-headed god throws back his head and roars, his jaws open wide, his thick mane blowing, golden light flickering behind the cracked pillar. Slow push in.',
    'pillar': 'The king punches the stone pillar, dust falls, the crack widens and golden light pours out. The boy stays calm. Slow camera shake then a gentle push in.',
    'search': 'The king strides forward through the cave, the torch flame flickers on the rock walls, his shawl sways and he turns his head, searching. The camera tracks him slowly.',
}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--only', nargs='*'); ap.add_argument('--redo', action='store_true'); ap.add_argument('--seed', type=int, default=42)
    a = ap.parse_args()
    for i, (name, mv) in enumerate(MOTION.items()):
        src = P / 'frames' / f'{name}.png'
        if not src.exists() or (a.only and name not in a.only): continue
        if g.clip_path(name) and not a.redo: print(name, 'exists, skipped', flush=True); continue
        image = f'narasimha_{name}.png'; shutil.copyfile(src, g.COMFY / 'input' / image)
        n, t0 = 97, time.time()
        pid = g.call('/prompt', {'prompt': g.graph(image, f'{mv} {STYLE}', n, a.seed + i * 10, name)})['prompt_id']
        while True:
            time.sleep(5)
            h = g.call(f'/history/{pid}').get(pid)
            if h: break
        ok = h.get('status', {}).get('status_str') == 'success'
        print(f'{name}: {"ok" if ok else "FAILED"} {time.time() - t0:.0f} s', flush=True)

if __name__ == '__main__':
    main()
