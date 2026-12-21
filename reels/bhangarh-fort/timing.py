"""Shot start/end times for a language, from shots.py and audio/<lang>/timeline.json (written by mix.py)."""
import importlib.util, json
from pathlib import Path
P = Path(__file__).resolve().parent
s = importlib.util.spec_from_file_location('sh', P / 'shots.py'); sh = importlib.util.module_from_spec(s); s.loader.exec_module(sh)
def shots(lang='hi'):
    t = json.load(open(P / f'audio/{lang}/timeline.json')); c = t['cards']; st = [max(0, c[x[1][0] - 1][0] + x[1][1]) for x in sh.SHOTS]; st[0] = 0
    en = st[1:] + [t['duration']]
    return [dict(id=f'{x[0]}_c{x[1][0]}' if [y[0] for y in sh.SHOTS].count(x[0]) > 1 else x[0], name=x[0], start=a, end=b, headline=x[2], motion=x[5]) for x, a, b in zip(sh.SHOTS, st, en)], t
if __name__ == '__main__':
    for q in shots()[0]: print(q['id'], f"{q['start']:.2f}-{q['end']:.2f}  {q['end'] - q['start']:.2f}s")
