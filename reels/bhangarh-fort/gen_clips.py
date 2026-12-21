"""Animate the stills with local LTX-2.3 image-to-video (ComfyUI on 127.0.0.1:8188), one clip per shot, long enough for the longest language.
Usage: python gen_clips.py [--only s07_spell ...] [--redo] [--seed 42] [--wait]   (--wait: keep going as stills appear)"""
import argparse, importlib.util, shutil, time
from pathlib import Path
import timing
P = Path(__file__).resolve().parent; s = importlib.util.spec_from_file_location('g', P.parent / 'andha-kuan/gen_ltx.py'); g = importlib.util.module_from_spec(s); s.loader.exec_module(g); g.PREFIX = 'bhangarh'
STYLE = 'The exposure and brightness stay constant from the first frame to the last frame, the scene stays fully visible the whole time. Strong, natural, continuous motion of the characters and the environment from the first frame. Keep the same faces, clothes, painting style and lighting as the first frame. One continuous uninterrupted action shot that keeps moving until the end.'
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--only', nargs='*'); ap.add_argument('--redo', action='store_true'); ap.add_argument('--seed', type=int, default=42); ap.add_argument('--wait', action='store_true')
    a = ap.parse_args(); todo = [(i, q) for i, q in enumerate(timing.shots()[0]) if (not a.only or q['id'] in a.only) and (a.redo or not g.clip_path(q['id']))]; last = time.time()
    while todo:
        k = next((k for k, (_, q) in enumerate(todo) if (P / f"frames/{q['name']}.png").exists()), None)
        if k is None:
            if not a.wait or time.time() - last > 900: print('no still for', [q['id'] for _, q in todo]); return
            time.sleep(5); continue
        i, q = todo.pop(k); time.sleep(1); img = f"bhangarh_{q['name']}.png"; shutil.copyfile(P / f"frames/{q['name']}.png", g.COMFY / 'input' / img)
        n = g.frames_for({'start': q['start'], 'end': q['end'] + .5}); t = time.time()
        pid = g.call('/prompt', {'prompt': g.graph(img, f"{q['motion']} {STYLE}", n, a.seed + i * 10, q['id'])})['prompt_id']
        while not (h := g.call(f'/history/{pid}').get(pid)): time.sleep(2)
        last = time.time(); print(q['id'], n, 'frames', h.get('status', {}).get('status_str'), f'{last - t:.0f}s', flush=True)
if __name__ == '__main__': main()
