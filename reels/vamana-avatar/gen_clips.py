"""Animate the cartoon keyframes in frames/ with local LTX-2.3 image-to-video (ComfyUI on 127.0.0.1:8188), 24 fps.
Usage: python gen_clips.py --only s06_arrives s07_three [--seed 42] [--frames 81] [--redo]. Clips: E:/AI/ComfyUI/output/vamana_cartoon/"""
import argparse, importlib.util, shutil, time
import shots as sh
s = importlib.util.spec_from_file_location('g', sh.P.parent / 'andha-kuan/gen_ltx.py'); g = importlib.util.module_from_spec(s); s.loader.exec_module(g)
g.PREFIX = 'vamana_cartoon'
STYLE = ('Smooth hand-drawn 2D cartoon animation, lively and natural, characters move with weight. Keep exactly the same drawing style, characters, faces, hands and colours as the first frame. '
         'One continuous shot, no cuts, no text.')
ap = argparse.ArgumentParser(); ap.add_argument('--only', nargs='*'); ap.add_argument('--seed', type=int, default=42); ap.add_argument('--frames', type=int); ap.add_argument('--redo', action='store_true')
a = ap.parse_args()
PLATE = {'s03_toe': ('s03_plate', 'A giant bare foot stands completely still on the stone doorstep. The yellow dhoti stirs very softly, small white clouds drift slowly across the sky, the bush leaves tremble. Empty sky, nobody else. Locked static camera.')}   # Ravana is added by toe_flick.py
EXTRA = [('s11_vishnu', 57, 'The boy stands still, blinks and smiles knowingly. Behind him the tall see-through golden light figure of the god glows brighter and shimmers softly. Locked static camera.')]   # cutaway inside s11_warn, frame made by cutaway.py
times = {} if a.frames else {x[0]: x for x in sh.timed()[0]}
for i, (name, _, _, _, motion) in enumerate(sh.S + [(e[0], 0, 0, 0, e[2]) for e in EXTRA]):
    if (a.only and name not in a.only) or (g.clip_path(name) and not a.redo): continue
    src, motion = PLATE.get(name, (name, motion)); image = f'vamana_{name}.png'; shutil.copyfile(sh.P / 'frames' / f'{src}.png', g.COMFY / 'input' / image)
    n = a.frames or dict((e[0], e[1]) for e in EXTRA).get(name) or g.frames_for({'start': times[name][1], 'end': times[name][2]}); t0 = time.time()
    gr = g.graph(image, f'{motion} {STYLE}', n, a.seed + i * 10, name); gr['pre']['inputs']['img_compression'] = 35
    pid = g.call('/prompt', {'prompt': gr})['prompt_id']
    while not (h := g.call(f'/history/{pid}').get(pid)): time.sleep(2)
    print(f'{name}: {n} frames, {h["status"]["status_str"]}, {time.time() - t0:.0f} s', '' if h['status']['status_str'] == 'success' else str(h['status'])[:900], flush=True)
