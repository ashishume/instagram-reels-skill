"""Paint frames with the Codex CLI (same job as gen_frame.sh, but runs on Windows too).
Usage: python gen_frame.py n1_track n2_back ...        several shots are painted side by side
       python gen_frame.py n1_track --out n1_track_b   another take under a new name
A shot listed in "_refs" of frames/prompts.json is painted from those reference pictures. MODEL / EFFORT can be set in the environment.
Another reel uses the same script: REEL=../do-cup-chai python gen_frame.py s1_ride   (paints from that reel's frames/prompts.json)"""
import argparse, json, os, shutil, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

P = Path(os.environ.get('REEL', Path(__file__).parent)).resolve()
J = json.loads((P / 'frames/prompts.json').read_text(encoding='utf-8'))


def paint(shot, out):
    dst = P / 'frames' / f'{out}.png'
    if dst.exists(): return f'{dst.name} already exists; give another --out name'
    imgs = [x for r in J['_refs'].get(shot, []) for x in ('-i', str(P / 'frames' / f'{r}.png'))]
    ask = (f'Use your image generation tool to create ONE image and save it unchanged (copy it, do not edit or redraw) as frames/{out}.png. '
           f'Do nothing else. Image: {J["shots"][shot]} {J["_style"]}')
    cmd = [shutil.which('codex'), 'exec', '-m', os.environ.get('MODEL', 'gpt-6.3-astra'), '-c', f'model_reasoning_effort={os.environ.get("EFFORT", "low")}',
           '--skip-git-repo-check', '--sandbox', 'workspace-write', '-C', str(P), *imgs, '-']
    r = subprocess.run(cmd, input=ask, capture_output=True, text=True, encoding='utf-8', errors='replace')
    return f'ok {dst.name}' if dst.exists() else f'FAILED {shot}:\n{(r.stdout + r.stderr)[-1500:]}'


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('shots', nargs='+', choices=list(J['shots'])); ap.add_argument('--out')
    a = ap.parse_args()
    if a.out and len(a.shots) > 1: ap.error('--out works with one shot')
    with ThreadPoolExecutor(3) as ex:
        for line in ex.map(lambda s: paint(s, a.out or s), a.shots): print(line, flush=True)
