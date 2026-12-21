"""English narration with the local Maya 2 Native voice model (no credits, no internet). One file per line so a weak line can be redone alone.
Usage: E:/AI/maya2/venv/Scripts/python.exe narrate_en.py --voices Vasant [--seeds 1 2 3] [--only 1 6]   ->  audio/en/raw/<voice>/p<n>_s<seed>.wav"""
import argparse, importlib.util, time
from pathlib import Path
import soundfile as sf
P = Path(__file__).resolve().parent
LINES = [   # (first subtitle card, cards covered, text)
    (1, 2, 'There is a fort in India, where a government board tells you to be gone by sunset.'),
    (3, 1, "It doesn't say why."),
    (4, 2, 'This is Bhangarh, and people call it one of the most haunted places in the world.'),
    (6, 2, 'The villagers say it began with a bottle of perfume.'),
    (8, 3, 'Four hundred years ago, this was a busy town, and a sorcerer named Singhia wanted its princess, Ratnavati.'),
    (11, 1, 'He knew she would never choose him.'),
    (12, 2, 'So when her maid went to buy perfume, he put a spell on the bottle.'),
    (14, 1, 'One drop, and she would have to come to him.'),
    (15, 2, 'But Ratnavati saw the trick, and threw the bottle at a huge rock.'),
    (17, 2, 'The spell went into the rock, and it was the rock that came to him.'),
    (19, 1, 'Dying under it, he cursed the town.'),
    (20, 1, 'Nobody who died there would ever be born again.'),
    (21, 2, 'A year later, they say, Ratnavati was killed in a war.'),
    (23, 2, 'Old records blame a famine in seventeen eighty-three for emptying the town.'),
    (25, 2, 'But today, its temples still have roofs, and its houses do not.'),
    (27, 1, 'Build one, the villagers say, and it falls in.'),
    (28, 1, 'So every evening, visitors walk out before dark.'),
    (29, 2, 'And if the villagers are right about the curse, the people who died here never could.'),
]
def main():
    s = importlib.util.spec_from_file_location('n', P.parent / 'narasimha-avatar/narrate.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
    ap = argparse.ArgumentParser(); ap.add_argument('--voices', nargs='*', default=['Vasant']); ap.add_argument('--seeds', nargs='*', type=int, default=[1, 2, 3]); ap.add_argument('--only', nargs='*', type=int); a = ap.parse_args(); tts = m.load()
    for v in a.voices:
        d = P / 'audio/en/raw' / v.lower(); d.mkdir(parents=True, exist_ok=True)
        for k, (_, _, text) in enumerate(LINES, 1):
            if a.only and k not in a.only: continue
            for sd in a.seeds:
                t = time.time(); tts.engine.depth.generator.manual_seed(sd); wav, info = tts.generate(text, lang='en', voice=v, seed=sd, return_info=True)
                sf.write(d / f'p{k}_s{sd}.wav', wav, 24000); print(v, f'p{k} s{sd} {len(wav) / 24000:.1f}s in {time.time() - t:.0f}s', info.get('reason'), flush=True)
    tts.close()
if __name__ == '__main__': main()
