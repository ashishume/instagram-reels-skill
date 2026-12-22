"""Paint one 2D cartoon keyframe per shot with Z-Image-Turbo (ComfyUI on 127.0.0.1:8188) into frames/.
Usage: python gen_stills.py [--only s01_ravana ...] [--seed 31] [--redo]"""
import argparse, importlib.util, shutil, time
import shots as sh
s = importlib.util.spec_from_file_location('gs', sh.P.parent / 'narasimha-avatar/gen_stills.py'); gs = importlib.util.module_from_spec(s); s.loader.exec_module(gs)
ap = argparse.ArgumentParser(); ap.add_argument('--only', nargs='*'); ap.add_argument('--seed', type=int, default=31); ap.add_argument('--redo', action='store_true'); ap.add_argument('--tries', type=int, default=0, help='paint N options per shot into output/opts/ instead')
a = ap.parse_args(); out = sh.P / 'frames'; out.mkdir(exist_ok=True)
for i, (name, _, _, pic, _) in enumerate(sh.S):
    if (a.only and name not in a.only) or ((out / f'{name}.png').exists() and not a.redo and not a.tries): continue
    if a.tries:
        o = sh.P / 'output/opts'; o.mkdir(parents=True, exist_ok=True)
        for k in range(a.tries):
            sd = a.seed + i + 100 * k; pid = gs.call('/prompt', {'prompt': gs.graph(f'{sh.style(name)} {pic}', 832, 1472, sd, f'vamana_{name}')})['prompt_id']
            while not (h := gs.call(f'/history/{pid}').get(pid)): time.sleep(1)
            img = h['outputs']['save']['images'][-1]; shutil.copyfile(gs.COMFY / 'output' / img['subfolder'] / img['filename'], o / f'{name}_{k}.png')
        print(name, flush=True); continue
    pid = gs.call('/prompt', {'prompt': gs.graph(f'{sh.style(name)} {pic}', 832, 1472, a.seed + i, f'vamana_{name}')})['prompt_id']
    while not (h := gs.call(f'/history/{pid}').get(pid)): time.sleep(1)
    if h['status']['status_str'] != 'success': print(name, 'FAILED', str(h['status'])[:800], flush=True); continue
    img = h['outputs']['save']['images'][-1]; shutil.copyfile(gs.COMFY / 'output' / img['subfolder'] / img['filename'], out / f'{name}.png'); print(name, flush=True)
