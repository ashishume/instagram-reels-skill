"""A 3-second 3D-cartoon clip: a boy walks and listens to music. Two steps, both free on this PC:
  python make.py picture          three start pictures with Z-Image  -> output/picture_<seed>.png
  python make.py video <seed>     MiniMax H3 brings that picture to life -> output/boy-walking-music_<seed>_<take>.mp4   (optional: take number)
"""
import json, os, shutil, subprocess as sp, sys, time
from pathlib import Path
P = Path(__file__).resolve().parent; R = P.parent.parent; OUT = P / 'output'; OUT.mkdir(exist_ok=True)
sys.path[:0] = [str(R / 'narasimha-avatar'), str(R / 'shiva-sati/part-5-sati-tandav/script/v2')]
import gen_stills as gs, clips as h3

STYLE = ('Stylized 3D animated feature film look, exaggerated appealing character proportions, large expressive eyes, smooth stylized skin with soft subsurface glow, '
         'realistic fabric and materials, cinematic warm morning light, soft rim light, shallow depth of field, high-end 3D render. ')
PICTURE = ('Vertical frame, full body from head to shoes, seen from the front at a slight angle: a cheerful 12 year old Indian boy with messy curly black hair, brown skin and big brown eyes '
           'walks towards the camera on a sunny small-town street, mid-stride, one foot forward. He wears big orange over-ear headphones, a yellow hoodie, blue jeans rolled at the ankle and white sneakers, '
           'a small backpack on his shoulders. Eyes half closed in joy, a happy smile, one hand loosely raised with snapping fingers. Colourful houses with flower pots, green trees and soft golden light behind him. No text, no letters, no logos.')
MOTION = ('Stylized 3D animated feature film, exactly the look of the first picture from the first to the last frame. One continuous shot, no cuts, no text. '
          'The boy walks towards the camera with a bouncy, confident walk in time with the music: clear full steps, heels landing and toes pushing off, knees bending, hips and shoulders swinging, arms swinging. '
          'He nods his head to the beat, snaps his fingers, smiles wider and blinks. His curls, hoodie strings and backpack bounce with every step. '
          'The camera glides backwards in front of him at his walking speed and keeps his whole body in view. Leaves sway, soft light and leaf shadows slide over him, the street moves past behind him. '
          'He keeps exactly the same face, headphones and clothes. '
          'Audio: a soft, happy lo-fi beat, light sneaker footsteps on the beat, a few birds. No speech, no singing.')

def comfy():
    if h3.up(): return None
    p = sp.Popen([str(h3.PY), 'main.py'], cwd=h3.C, env={**os.environ, 'HF_HOME': 'E:/AI/cache/hf'}, stdout=open(OUT / 'comfy.log', 'w'), stderr=sp.STDOUT)
    for _ in range(90):
        if h3.up(): return p
        time.sleep(2)
    p.terminate(); raise SystemExit('ComfyUI did not start, see output/comfy.log')

def go(g, node):
    t = time.time(); pid = gs.call('/prompt', {'prompt': g})['prompt_id']
    while not (h := gs.call(f'/history/{pid}').get(pid)): time.sleep(2)
    if h['status']['status_str'] != 'success': raise SystemExit(json.dumps(h['status'])[:2500])
    f = next(x for v in h['outputs'][node].values() if isinstance(v, list) for x in v if isinstance(x, dict) and 'filename' in x)
    print(f'{time.time() - t:.0f} s', flush=True); return h3.C / 'output' / f['subfolder'] / f['filename']

if __name__ == '__main__':
    mine = comfy()
    try:
        if sys.argv[1] == 'picture':
            for seed in map(int, sys.argv[2:] or [11, 12, 13]):
                g = gs.graph(STYLE + PICTURE, 832, 1472, seed, 'x'); g['save']['inputs']['filename_prefix'] = f'boy_walk/pic_{seed}'
                shutil.copyfile(go(g, 'save'), OUT / f'picture_{seed}.png')
        else:
            seed, take = int(sys.argv[2]), int((sys.argv[3:] or [1])[0]); h3.F = OUT
            g = h3.graph('x', dict(first=f'picture_{seed}.png', prompt=MOTION, length=73, seed=take)); g['save']['inputs']['filename_prefix'] = f'boy_walk/clip_{seed}_{take}'   # 73 frames at 24 a second = 3 s
            shutil.copyfile(go(g, 'save'), OUT / f'boy-walking-music_{seed}_{take}.mp4')
    finally:
        if mine: mine.terminate(); mine.wait()
