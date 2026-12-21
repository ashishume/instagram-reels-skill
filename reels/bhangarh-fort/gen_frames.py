"""Paint the stills in shots.py with Codex CLI image generation (one image per call, low effort, to keep usage small).
Usage: python gen_frames.py [--only s09_trick ...] [--redo] [--jobs 3] [--model gpt-6.2-sol]"""
import argparse, importlib.util, re, shutil, subprocess as sp, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
P = Path(__file__).resolve().parent; s = importlib.util.spec_from_file_location('sh', P / 'shots.py'); sh = importlib.util.module_from_spec(s); s.loader.exec_module(sh)
ap = argparse.ArgumentParser(); ap.add_argument('--only', nargs='*'); ap.add_argument('--redo', action='store_true'); ap.add_argument('--jobs', type=int, default=3); ap.add_argument('--model', default='gpt-6.2-sol'); ap.add_argument('--note', default='')
a = ap.parse_args(); (P / 'frames').mkdir(exist_ok=True); CX = shutil.which('codex.cmd') or shutil.which('codex')
def collect(name, log):
    """Codex keeps each picture in ~/.codex/generated_images/<session id>/; copy it here."""
    m = re.search(r'session id: ([\w-]+)', log); hits = sorted((Path.home() / '.codex/generated_images' / m[1]).glob('*.png'), key=lambda p: p.stat().st_mtime) if m else []
    if hits: shutil.copyfile(hits[-1], P / f'frames/{name}.png')
def paint(x):
    name, _, _, refs, pic, _ = x; f = P / f'frames/{name}.png'
    if not pic or (a.only and name not in a.only) or (f.exists() and not a.redo): return
    if f.exists(): f.unlink()
    for k, v in sh.CAST.items(): pic = pic.replace(k, v)
    refs = [r for r in refs if (P / f'frames/{r}.png').exists()]
    look = f"Keep the same characters, places and painting style as the attached image. " if refs else ''
    msg = f'Use your image generation tool to create ONE image, then stop. Do not copy, move, check or edit any file and run no commands. {look}Image: {pic} {a.note} {sh.STYLE}'
    t = time.time(); r = sp.run([CX, 'exec', '-m', a.model, '-c', 'model_reasoning_effort=low', '--skip-git-repo-check', '--sandbox', 'read-only', '-C', str(P), *[y for r in refs for y in ('-i', str(P / f'frames/{r}.png'))], '-'], input=msg, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=560)
    log = r.stdout + r.stderr; (P / f'frames/.log_{name}.txt').write_text(log, encoding='utf-8'); collect(name, log); k = re.search(r'tokens used\s+([\d,]+)', log)
    print(name, 'ok' if f.exists() else 'FAILED ' + log[-700:], f'{time.time() - t:.0f}s', k[1] if k else '?', 'tokens', flush=True)
with ThreadPoolExecutor(a.jobs) as ex: list(ex.map(paint, sh.SHOTS))
