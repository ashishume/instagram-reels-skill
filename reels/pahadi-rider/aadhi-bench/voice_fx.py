"""Aadhi Bench: make her soft laugh on this PC, with the sound half of LTX-2.3 (no downloads, no credits).
  python voice_fx.py laugh 1 2 3        makes takes with these seeds: audio/laugh_1.flac ...
sound.py says which take is used. Needs ComfyUI running, like clips.py."""
import shutil, sys, time
from clips import P, ltx

ASK = {
 'laugh': ('s3_her.png', 'Documentary field recording, dry close microphone, natural sound only. An elderly woman lets out one short, warm, quiet chuckle, breathy and irregular, half through her nose, '
           'then a small happy sigh. After that only a faint outdoor breeze. There is no music, no score, no singing, no humming, no talking.'),
}


def make(kind, seed, length=97):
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
