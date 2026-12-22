"""Repaint a crop or a hand-edited picture at full size with Z-Image-Turbo image-to-image (used for the guard's hidden-face shots and Ravana's ten heads).
paint(source PIL image, prompt, output path, denoise, seed)"""
import importlib.util, shutil, time
import shots as sh
s = importlib.util.spec_from_file_location('gs', sh.P.parent / 'narasimha-avatar/gen_stills.py'); gs = importlib.util.module_from_spec(s); s.loader.exec_module(gs)
def paint(im, prompt, out, denoise=.5, seed=1):
    nm = f'vamana_in_{out.stem}.png'; im.convert('RGB').resize((832, 1472)).save(gs.COMFY / 'input' / nm)
    g = gs.graph(f'{sh.STYLE} {prompt}', 832, 1472, seed, f'vamana_{out.stem}'); n = lambda c, **i: {'class_type': c, 'inputs': i}
    g['im'] = n('LoadImage', image=nm); g['lat'] = n('VAEEncode', pixels=['im', 0], vae=['vae', 0]); g['ks']['inputs'].update(denoise=denoise, steps=10)
    pid = gs.call('/prompt', {'prompt': g})['prompt_id']
    while not (h := gs.call(f'/history/{pid}').get(pid)): time.sleep(1)
    assert h['status']['status_str'] == 'success', str(h['status'])[:800]
    o = h['outputs']['save']['images'][-1]; shutil.copyfile(gs.COMFY / 'output' / o['subfolder'] / o['filename'], out)
