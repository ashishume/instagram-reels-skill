"""Paint the series' character sheets with the Codex CLI into refs/.
Usage: python gen_ref.py him_young bike_new ...       several are painted side by side
       python gen_ref.py him_young --out him_young_b  another take under a new name
Prompts and the pictures each one is painted from ("refs") are in refs/prompts.json. MODEL / EFFORT can be set in the environment."""
import argparse, json, os, shutil, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

P = Path(__file__).resolve().parent
J = json.loads((P / 'refs/prompts.json').read_text(encoding='utf-8'))


def paint(name, out):
    dst, s = P / 'refs' / f'{out}.png', J['sheets'][name]
    if dst.exists(): return f'{dst.name} already exists; give another --out name'
    imgs = [x for r in s['refs'] for x in ('-i', str(P / 'refs' / f'{r}.png'))]
    ask = (f'Use your image generation tool to create ONE image and save it unchanged (copy it, do not edit or redraw) as refs/{out}.png. '
           f'Do nothing else. Image: {s["prompt"]} {J["style"] if s.get("scene") else J["sheet"] + " " + J["style"]} {J["tall"] if s.get("scene") else J["wide"]}')
    cmd = [shutil.which('codex'), 'exec', '-m', os.environ.get('MODEL', 'gpt-6.3-astra'), '-c', f'model_reasoning_effort={os.environ.get("EFFORT", "low")}',
           '--skip-git-repo-check', '--sandbox', 'workspace-write', '-C', str(P), *imgs, '-']
    r = subprocess.run(cmd, input=ask, capture_output=True, text=True, encoding='utf-8', errors='replace')
    return f'ok {dst.name}' if dst.exists() else f'FAILED {name}:\n{(r.stdout + r.stderr)[-1500:]}'


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('names', nargs='+', choices=list(J['sheets'])); ap.add_argument('--out')
    a = ap.parse_args()
    if a.out and len(a.names) > 1: ap.error('--out works with one name')
    with ThreadPoolExecutor(4) as ex:
        for line in ex.map(lambda n: paint(n, a.out or n), a.names): print(line, flush=True)
