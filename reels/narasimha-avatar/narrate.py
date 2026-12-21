"""One-minute Narasimha narration with the local Maya 2 Native voice model (E:/AI/maya2, no credits, no internet).

Each paragraph is recorded a few times per voice into audio/raw/<voice>/p<n>_s<seed>.wav (24 kHz mono).
Usage: E:/AI/maya2/venv/Scripts/python.exe narrate.py [--voices Vasant Anirban] [--seeds 1 2 3] [--only 1 6]
Maya's fast path needs Triton, which is Linux-only, so this uses its plain PyTorch path instead.
"""
import argparse, os, sys, time, types
from pathlib import Path
os.environ.setdefault('HF_HOME', 'E:/AI/cache/hf')
sys.path.insert(0, 'E:/AI/maya2/src')
import numpy as np, soundfile as sf, torch

P = Path(__file__).resolve().parent
TEXT = [
    'हिरण्यकशिपु ने विष्णु को पूरे ब्रह्मांड में ढूँढा, पर एक जगह देखना भूल गया।',
    'उसे अपने भाई की मौत का बदला लेना था। पर वह सिर्फ़ बाहर देखना जानता था, इसलिए विष्णु वहाँ छुप गए, जहाँ उसने कभी झाँका ही नहीं।',
    'उसे वरदान था कि न इंसान उसे मार सके, न जानवर, न दिन में, न रात में, न अंदर, न बाहर।',
    'प्रह्लाद ने कहा, विष्णु हर जगह हैं। वह हँसकर बोला, "तो इस खंभे में क्यों नहीं?" और खंभे पर मुक्का मार दिया।',
    'उसमें से नरसिंह निकले, न इंसान, न जानवर। शाम को, चौखट पर, उन्होंने उसका अंत कर दिया।',
    'प्रह्लाद ने हाथ जोड़कर बस एक वरदान माँगा: मेरे पिताजी को माफ़ कर दीजिए। नरसिंह मुस्कुराए, और उसे मुक्ति मिल गई।',
    'पर विष्णु थे कहाँ? वह उसकी अपनी साँस के साथ उसके दिल में उतर गए थे। जिसे वह दुनिया भर में ढूँढता रहा, वह बस एक साँस दूर था।',
]


def row_exponential(B, V, seeds, ctrs, level=0):
    """PyTorch stand-in for Maya's Triton noise kernel: same distribution, repeatable per seed."""
    out = torch.empty(B, V, device=seeds.device)
    for i, (s, c) in enumerate(zip(seeds.tolist(), ctrs.tolist())):
        g = torch.Generator(device=seeds.device).manual_seed((s * 1_000_003 + c * 64 + level) % (2 ** 63))
        out[i].exponential_(1, generator=g)
    return out.clamp_min(1e-12)


def load():
    k = types.ModuleType('serve.fast_depth_kernels'); k.row_exponential = row_exponential
    sys.modules['serve.fast_depth_kernels'] = k
    import serve.fast_backbone as fb
    init = fb.StaticBackbone.__init__
    fb.StaticBackbone.__init__ = lambda self, *a, **kw: init(self, *a, **{**kw, 'attention': 'gather'})
    from maya3 import Maya3TTS
    return Maya3TTS.from_pretrained('maya-research/maya2-native', max_seats=1, use_graphs=False, fuse_rope=False, fused_depth=False)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voices', nargs='*', default=['Vasant', 'Anirban'])
    ap.add_argument('--seeds', nargs='*', type=int, default=[1, 2, 3])
    ap.add_argument('--only', nargs='*', type=int)
    a = ap.parse_args()
    t0 = time.time(); tts = load(); print(f'loaded in {time.time() - t0:.0f} s', flush=True)
    for v in a.voices:
        d = P / 'audio/raw' / v.lower(); d.mkdir(parents=True, exist_ok=True)
        for n, text in enumerate(TEXT, 1):
            if a.only and n not in a.only: continue
            for s in a.seeds:
                t = time.time(); tts.engine.depth.generator.manual_seed(s)
                wav, info = tts.generate(text, lang='hi', voice=v, seed=s, return_info=True)
                sf.write(d / f'p{n}_s{s}.wav', wav, 24000)
                print(f"{v} p{n} s{s}: {len(wav) / 24000:.1f} s of audio in {time.time() - t:.0f} s, stop={info.get('reason')}", flush=True)
    tts.close()


if __name__ == '__main__':
    main()
