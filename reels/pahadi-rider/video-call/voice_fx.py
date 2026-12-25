"""Video Call: make the children's giggles on this PC, with the sound half of LTX-2.3 (no downloads, no credits). No words, only laughter.
  python voice_fx.py play 1 2 3        makes takes with these seeds: audio/play_1.flac ...
Kinds: play (both children playing), giggle (the little girl), woman (the grown-up daughter, one soft laugh).
sound.py says which takes are used. Needs ComfyUI running, like clips.py."""
import shutil, sys, time
from clips import P, ltx

END = 'After that only a faint outdoor breeze. There is no music, no score, no singing, no humming, no talking, no words.'
ASK = {
 'play': ('s2_play.png', 'Documentary field recording, natural sound only. Two small children play tag on a meadow and giggle: bright, playful, breathless, irregular childish laughter, small quick footsteps in dry grass and leaves. ' + END),
 'giggle': ('s3_fix.png', 'Documentary field recording, close microphone, natural sound only. A six-year-old girl giggles happily: a light, playful, bubbling, irregular childish giggle with little breaths in between. ' + END),
 'woman': ('s7_daughter.png', 'Documentary recording, close microphone, natural sound only. A young woman lets out one short, soft, warm laugh through her breath, then goes quiet. There is no music, no talking, no words.'),
}


def make(kind, seed, length=121):
    pic, prompt = ASK[kind]; shutil.copyfile(P / 'frames' / pic, ltx.COMFY / 'input' / f'{ltx.PREFIX}_{pic}')
    g = ltx.graph(f'{ltx.PREFIX}_{pic}', None, prompt, length, seed, kind)
    for k in ('sep2', 's2', 'g2', 'av2', 'i2v2', 'ups', 'crop1', 'dec', 'vid', 'save', 'noise2', 'sig2', 'up'): g.pop(k)
    g['snd'] = {'class_type': 'LTXVAudioVAEDecode', 'inputs': {'samples': ['sep1', 1], 'audio_vae': ['avae', 0]}}
    g['save'] = {'class_type': 'SaveAudio', 'inputs': {'audio': ['snd', 0], 'filename_prefix': f'{ltx.PREFIX}/{kind}_{seed}'}}
    pid = ltx.call('/prompt', {'prompt': g})['prompt_id']
    while not (h := ltx.call(f'/history/{pid}').get(pid)): time.sleep(2)
    if h['status']['status_str'] != 'success': raise SystemExit(str(h['status']['messages'][-1:])[:1500])
    f = h['outputs']['save']['audio'][0]; (P / 'audio').mkdir(exist_ok=True); dst = P / 'audio' / f'{kind}_{seed}.flac'
    shutil.copyfile(ltx.COMFY / 'output' / f['subfolder'] / f['filename'], dst); print(dst, flush=True)


if __name__ == '__main__':
    for s in sys.argv[2:]: make(sys.argv[1], int(s))
