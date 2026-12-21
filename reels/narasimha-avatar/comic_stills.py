"""Paint one comic-book keyframe per shot in shots.py with Z-Image-Turbo (local ComfyUI). Usage: python comic_stills.py [--only s01_cave ...] [--seed N] [--redo]
Pictures go to frames_comic/<name>.png (gitignored)."""
import argparse, importlib.util, shutil, time
from pathlib import Path
P = Path(__file__).resolve().parent
def load(name, path):
    s = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
gs, sh = load('gs', P / 'gen_stills.py'), load('sh', P / 'shots.py')
ap = argparse.ArgumentParser(); ap.add_argument('--only', nargs='*'); ap.add_argument('--seed', type=int, default=21); ap.add_argument('--redo', action='store_true')
a = ap.parse_args(); out = P / 'frames_comic'; out.mkdir(exist_ok=True)
for i, (name, _, _, _, pic, _) in enumerate(sh.SHOTS):
    if (a.only and name not in a.only) or ((out / f'{name}.png').exists() and not a.redo): continue
    t0 = time.time()
    pid = gs.call('/prompt', {'prompt': gs.graph(f'{sh.STYLE} {pic}', 832, 1472, a.seed + i, f'comic_{name}')})['prompt_id']
    while True:
        time.sleep(2); h = gs.call(f'/history/{pid}').get(pid)
        if h: break
    img = h['outputs']['save']['images'][-1]
    shutil.copyfile(gs.COMFY / 'output' / img['subfolder'] / img['filename'], out / f'{name}.png'); print(name, f'{time.time() - t0:.0f}s', flush=True)
