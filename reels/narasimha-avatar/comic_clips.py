"""Animate each comic keyframe with local LTX-2.3 image-to-video (ComfyUI on 127.0.0.1:8188). Usage: python comic_clips.py [--only s01_cave ...] [--redo] [--seed 42]
Clips land in E:/AI/ComfyUI/output/narasimha_comic/<name>_*.mp4 (768x1344, 24 fps), long enough for each shot's slot in the voiceover."""
import argparse, importlib.util, shutil, time
from pathlib import Path
P = Path(__file__).resolve().parent
def load(name, path):
    s = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
g, sh = load('g', P.parent / 'andha-kuan/gen_ltx.py'), load('sh', P / 'shots.py')
g.PREFIX = 'narasimha_comic'
STYLE = ('Keep exactly the same comic-book illustration style, characters, faces and colours as the first frame. Smooth natural motion, '
         'no morphing, one continuous shot, no cuts, no text.')
ap = argparse.ArgumentParser(); ap.add_argument('--only', nargs='*'); ap.add_argument('--redo', action='store_true'); ap.add_argument('--seed', type=int, default=42)
a = ap.parse_args()
for i, (name, st, en, _, _, motion) in enumerate(sh.SHOTS):
    if (a.only and name not in a.only) or (g.clip_path(name) and not a.redo): continue
    image = f'comic_{name}.png'; shutil.copyfile(P / 'frames_comic' / f'{name}.png', g.COMFY / 'input' / image)
    n = g.frames_for({'start': st, 'end': en}); t0 = time.time()
    pid = g.call('/prompt', {'prompt': g.graph(image, f'{motion} {STYLE}', n, a.seed + i * 10, name)})['prompt_id']
    while True:
        time.sleep(5); h = g.call(f'/history/{pid}').get(pid)
        if h: break
    print(f'{name}: {n} frames, {"ok" if h.get("status", {}).get("status_str") == "success" else "FAILED"} {time.time() - t0:.0f}s', flush=True)
