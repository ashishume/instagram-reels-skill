"""Build a narrated trend reel from one file, reels/trends/<slug>/reel.json, or reels/<series>/part-<n>-<slug>/reel.json (its format is in ../references/reel-json.md).
Run with ComfyUI's Python:  E:/AI/ComfyUI/venv/Scripts/python.exe make.py <slug> <step>

  check    read reel.json and look for mistakes (makes nothing)
  voice    record the narration with the local voice, and time shots and subtitles     (--only 2 5 records those lines again)
  frames   paint one picture per shot with Codex, in the Pahadi Rider style            (--only s02 --redo paints one again)
  clips    bring the pictures to life with the local LTX-2.3 model                     (--only s02 --redo makes another take)
  video    cut, subtitles, sound effects, mix, cover, .srt -> output/<slug>.mp4
  all      every step in this order. Finished pictures and clips are kept, so it can be started again after a stop

ComfyUI is started for the clips if it is not running, and closed again afterwards.
The painting, animation and sound tools are the Pahadi Rider ones (reels/pahadi-rider/pahadi-chai), used as they are."""
import argparse, json, math, os, re, subprocess as sp, sys, time, urllib.request, wave
from pathlib import Path

HERE = Path(__file__).resolve().parent; REELS = HERE.parents[2] / 'reels'; TOOLS = REELS / 'pahadi-rider/pahadi-chai'
MAYA, COMFY = Path('E:/AI/maya2/venv/Scripts/python.exe'), Path(os.environ.get('COMFY_DIR', 'E:/AI/ComfyUI')); COMFY_PY = COMFY / 'venv/Scripts/python.exe'
W, H, FPS, MAX_SHOT, REST = 1080, 1920, 24, 9, 20          # REST: seconds between clips, so the graphics card can cool
TALL = ('Very tall, narrow 9:16 phone-screen portrait, exactly 1080 by 1920 pixels, the height 1.78 times the width. The main subject sits in the middle of the picture, with simple, quiet background in the lower quarter. '
        'Bright and readable, never a dark picture. Any people are invented, ordinary people, not a likeness of anyone real. No text, no letters, no numbers, no signs, no logos, no brand names, no watermark, no border.')
LOOKS = {   # "look" in reel.json: (painting style, how it moves, what to avoid)
 'pahadi': ('Style: hand-painted 1980s Japanese cel-anime film still. Gouache-painted background with visible brushwork, clean thin ink outlines and flat cel colours on people and objects, soft bloom around lights, fine film grain. Calm, cinematic. ' + TALL,
            'Hand-painted 1980s cel anime film with full, fluid animation. Keep exactly the same painting style, people, objects and colours as the first frame. One continuous shot, no cuts, no text.',
            'photorealistic, morphing, distorted face, extra fingers, extra limbs, duplicate person, still picture, frozen, text, letters, subtitles, watermark, scene cut, lightning, flicker'),
 'epic': ('Style: a frame from a grand hand-painted Japanese animated fantasy feature film. Lush gouache and watercolour backgrounds with visible brushwork, towering sunlit cumulus clouds, deep layered distance and rich natural detail; characters in clean fine ink lines with soft flat cel colours and expressive, dignified faces. Epic cinema composition: dramatic camera angle, huge sense of scale, strong foreground, middle and far layers, wind in cloth and hair, golden rim light and drifting dust or embers. Warm saffron, copper and ash white against deep blue. ' + TALL,
          'Grand hand-painted Japanese animated feature film with full, fluid, weighty animation. Wind moves cloth, hair, dust and clouds in every layer. Keep exactly the same painting style, people, objects and colours as the first frame. One continuous shot, no cuts, no text.',
          'photorealistic, 3d render, morphing, distorted face, extra fingers, duplicate person, still picture, frozen, text, letters, subtitles, watermark, scene cut, lightning, flicker, strobe'),
 'real': ('Style: a real photograph, a frame from a high-end documentary shot on a full-frame cinema camera with a 35 mm lens. Natural skin with pores, real materials, soft daylight, gentle depth of field, natural warm colours. Not a drawing, not a cartoon, not a 3D render. ' + TALL,
          'Real live-action documentary footage with natural, believable movement and physics. Keep exactly the same people, faces, objects, light and colours as the first frame. One continuous shot, no cuts, no text.',
          'cartoon, anime, drawing, 3d render, plastic skin, morphing, distorted face, bad teeth, extra fingers, extra limbs, duplicate person, still picture, frozen, text, letters, subtitles, watermark, scene cut, flicker')}
INK, CREAM, AMBER = (38, 34, 40), (255, 248, 232), (255, 200, 92)


VER = ''                     # '-v2' with --v 2: reel-v2.json with its own timeline, voice and video, next to the first version, which stays as it is


def read(slug):
    P = next((d for d in [REELS / 'trends' / slug, *sorted(REELS.glob(f'*/{slug}')), *sorted(REELS.glob(f'*/part-[0-9]*-{slug}'))] if (d / 'reel.json').exists()), REELS / 'trends' / slug); f = P / f'reel{VER}.json'
    if not f.exists(): raise SystemExit(f'{f} does not exist yet')
    return P, json.loads(f.read_text(encoding='utf-8'))


def name(P):
    """The reel's slug: the folder's name, without the "part-1-" that a reel in a series folder has."""
    return re.sub(r'^part-\d+-', '', P.name)


def part(P, c):
    """The number a reel of a series shows on its cover: "part" in the cover's data, or the number in its folder's name. None for any other reel."""
    m = re.match(r'part-(\d+)-', P.name); return c.get('part') or (m and int(m[1]))


def shots(J):
    """Every line with a "shot" starts a new picture; a line without one stays on the picture before it. Its "cuts" follow as s03b, s03c ..."""
    return {f's{k:02}' + ('' if i == 0 else 'abcdefghij'[i]): (k, q) for k, l in enumerate(J['lines'], J.get('first', 1)) if l.get('shot') for i, q in enumerate([l['shot'], *l.get('cuts', [])])}


def own(P, q):
    """The user's own clip for this shot ("file" in reel.json), once it is there. Until then the painted picture is used."""
    f = P / q['file'] if q.get('file') else None; return f if f and f.exists() else None


def sounds(): return {k: v for k, v in json.loads((HERE.parent / 'sounds.json').read_text(encoding='utf-8')).items() if k[0] != '_'}


def check(P, J):
    bad, lib, S = [], sounds(), shots(J)
    if J.get('slug') != name(P): bad.append(f'"slug" must be the name of the folder, without "part-1-": {P.name}')
    if J.get('lang', 'en') not in ('en', 'hi'): bad.append('"lang" must be en or hi')
    if J.get('look', 'pahadi') not in LOOKS: bad.append(f'"look" must be one of {", ".join(LOOKS)}')
    if not J['lines'] or not J['lines'][0].get('shot'): bad.append('the first line needs a "shot"')
    for k, l in enumerate(J['lines'], 1):
        if not l.get('say', '').strip(): bad.append(f'line {k}: "say" is empty')
        if (l.get('sub') or l.get('say', '')).count('**') % 2: bad.append(f'line {k}: a ** is not closed')
        if '**' in l.get('say', ''): bad.append(f'line {k}: put the ** in "sub", not in "say"')
        if J.get('lang') == 'hi' and not l.get('sub'): bad.append(f'line {k}: Hindi needs a Hinglish "sub"')
        if len(l.get('tag', '')) > 26: bad.append(f'line {k}: the tag is longer than 26 letters')
        if l.get('tag') and (l.get('shot') or {}).get('note'): bad.append(f'line {k}: "tag" and "note" use the same place')
        for x in l.get('sfx', []):
            if x.get('sound') not in lib: bad.append(f'line {k}: unknown sound {x.get("sound")}. There are: {", ".join(lib)}')
        for f in ('picture', 'motion'):
            if l.get('shot') and not l['shot'].get(f): bad.append(f'line {k}: the shot has no "{f}"')
        if (e := (l.get('shot') or {}).get('end')) and e not in J.get('cast', {}): bad.append(f'line {k}: end {e} must be a name in "cast"')
        for r in (l.get('shot') or {}).get('refs', []):
            if r not in J.get('cast', {}) and (r not in S or S[r][0] >= k): bad.append(f'line {k}: ref {r} must be an earlier shot or a name in "cast"')
    for n, (k, q) in S.items():
        if len(n) == 3: continue
        if 'at' not in q: bad.append(f'{n}: a cut needs "at", in seconds from the start of line {k}')
        for f in ('picture', 'motion'):
            if not q.get(f): bad.append(f'{n}: the cut has no "{f}"')
        for r in [*q.get('refs', []), *([q['end']] if q.get('end') else [])]:
            if r not in J.get('cast', {}) and r not in list(S)[:list(S).index(n)]: bad.append(f'{n}: {r} must be an earlier shot or a name in "cast"')
    if (c := J.get('end_card')) and c.get('shot') not in S: bad.append('"end_card" needs a "shot" that exists')
    for f in J.get('end_card', {}).get('covers', []):
        if not (REELS / f).exists(): bad.append(f'end_card: reels/{f} does not exist')
    for x in J.get('bed', []):
        if x.get('sound') not in lib: bad.append(f'bed: unknown sound {x.get("sound")}')
    for f in {lib[x['sound']]['path'] for x in [*J.get('bed', []), *(x for l in J['lines'] for x in l.get('sfx', []))] if x.get('sound') in lib}:
        if not (REELS / f).exists(): bad.append(f'sound file missing: reels/{f}')
    if (m := re.match(r'part-(\d+)-', P.name)) and J.get('cover', {}).get('part', int(m[1])) != int(m[1]): bad.append(f'"cover": "part" must be {m[1]}, as in the name of the folder')
    if J.get('cover', {}).get('shot') not in S: bad.append('"cover" needs a "shot" that exists, e.g. s01')
    for need in (MAYA, COMFY_PY):
        if not need.exists(): bad.append(f'missing {need}')
    if bad: raise SystemExit('reel.json needs fixing:\n  ' + '\n  '.join(bad))
    n = sum(len(l['say'].split()) for l in J['lines']); print(f'reel.json is fine: {len(J["lines"])} lines, {len(S)} shots, {n} words, about {n / (2.2 if J.get('lang') == 'hi' else 2.8) + .35 * len(J["lines"]) + 2:.0f} s')


def times(P, J):
    f = P / f'audio/timeline{VER}.json'
    if not f.exists(): raise SystemExit('no voice yet: run the voice step first')
    T = json.loads(f.read_text(encoding='utf-8')); S = shots(J)
    if len(T['lines']) != len(J['lines']): raise SystemExit('the lines changed: run the voice step again')
    st = [0. if i == 0 else T['lines'][k - J.get('first', 1)]['start'] + q.get('at', -.12) for i, (k, q) in enumerate(S.values())]
    if any(b - a < .5 for a, b in zip(st, st[1:] + [T['duration']])): raise SystemExit('a shot is shorter than half a second or starts too late: check "at"')
    return T, {n: (a, b) for n, a, b in zip(S, st, st[1:] + [T['duration']])}


def voice(P, J, a):
    comfy_free()
    if sp.run([str(MAYA), str(HERE / 'voice.py'), str(P), *(['--redo', *a.only] if a.only else [])]).returncode: raise SystemExit('the voice step failed')
    for n, (s, e) in times(P, J)[1].items(): print(f'  {n} {s:6.2f}-{e:6.2f}  {e - s:.1f} s' + ('   TOO LONG: give one of its lines its own shot' if e - s > MAX_SHOT else ''))


def frames(P, J, a):
    os.environ['REEL'] = str(P); (P / 'frames').mkdir(exist_ok=True); (P / 'frames/prompts.json').exists() or (P / 'frames/prompts.json').write_text('{}'); sys.path.insert(0, str(TOOLS)); from gen_frame import picture; pic = lambda n: picture(P, n)      # its own picture, or the one the series shares
    F = P / 'frames'; A = {n: c if isinstance(c, dict) else dict(picture=c) for n, c in J.get('cast', {}).items()} | {n: q for n, (_, q) in shots(J).items() if not own(P, q)}
    todo = [n for n in A if (not a.only or n in a.only) and (a.redo or not pic(n).exists())]
    (F / 'prompts.json').write_text(json.dumps(dict(_style=LOOKS[J.get('look', 'pahadi')][0], shots={n: q['picture'] for n, q in A.items()}, _refs={n: q['refs'] for n, q in A.items() if q.get('refs')}), ensure_ascii=False, indent=1), encoding='utf-8')
    for n in todo:
        if (F / f'{n}.png').exists(): (F / 'old').mkdir(exist_ok=True); (F / f'{n}.png').replace(F / f'old/{n}_{int(time.time())}.png')
    while todo:                                                            # a picture that others are painted from comes first
        now = [n for n in todo if not set(A[n].get('refs', [])) & set(todo)]; todo = [n for n in todo if n not in now]
        sp.run([sys.executable, str(TOOLS / 'gen_frame.py'), *now], env={**os.environ, 'REEL': str(P)})
        if miss := [n for n in now if not pic(n).exists()]: raise SystemExit(f'not painted: {miss}. Run the frames step again')
    from PIL import Image
    A = [n for n in A if pic(n).exists()]                        # with --only, some may not be painted yet
    ims = [Image.open(pic(n)).convert('RGB') for n in A]
    for n, im in zip(A, ims):
        if not .5 < im.width / im.height < .62: print(f'CHECK {n}: {im.width}x{im.height} is not 9:16, its sides or top will be cropped')
    sheet(P / 'output/check-frames.jpg', [(n, [im]) for n, im in zip(A, ims)], 6)


def sheet(path, rows, per_row):
    from PIL import Image, ImageDraw, ImageFont
    w, h = 270, 480; k = len(rows[0][1]); im = Image.new('RGB', (per_row * k * w, math.ceil(len(rows) / per_row) * (h + 34)), 'white'); d = ImageDraw.Draw(im); f = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 24)
    for i, (n, ims) in enumerate(rows):
        x, y = i % per_row * k * w, i // per_row * (h + 34); d.text((x + 6, y + 3), n, 'black', f)
        for j, p in enumerate(ims): im.paste(p.resize((w - 6, h)), (x + j * w, y + 34))
    path.parent.mkdir(exist_ok=True); im.save(path, quality=88); print('look at', path)


def comfy_up():
    try: urllib.request.urlopen('http://127.0.0.1:8188/system_stats', timeout=4); return True
    except OSError: return False


def comfy_free():                          # hand the graphics memory to the voice model
    if comfy_up(): urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8188/free', b'{"unload_models": true, "free_memory": true}', {'Content-Type': 'application/json'}), timeout=30).read()


def movement(path):
    """Average change between frames, and how uneven it is: 1 = smooth, near 0 = moves only on every second frame."""
    import av, numpy as np
    with av.open(str(path)) as c: g = [f.reformat(192, 336, 'gray').to_ndarray().astype(float) for f in c.decode(video=0)]
    d = np.array([np.abs(b - a).mean() for a, b in zip(g, g[1:])]); a, b = sorted((np.median(d[::2]), np.median(d[1::2]))); return d.mean(), a / (b + 1e-9)


def clips(P, J, a):
    sys.path.insert(0, str(TOOLS)); import gen_ltx as ltx
    span = times(P, J)[1]; S = {n: q for n, q in shots(J).items() if not own(P, q[1])}; span = {n: span[n] for n in S}; _, ltx.STYLE, ltx.NEG = LOOKS[J.get('look', 'pahadi')]
    ltx.P, ltx.PREFIX = P, 'trend_' + re.sub(r'\W', '_', name(P)); talk = {n for n, (_, q) in S.items() if q.get('talk')}; plain = ltx.graph
    def graph(first, last, prompt, length, seed, name):
        """A shot with "talk" is made to our own voice: the narration goes in as finished sound, so the lips follow it."""
        g = plain(first, last, prompt, length, seed, name)
        if name in talk:
            s, f = span[name][0], f'{ltx.PREFIX}_{name}.wav'
            with wave.open(str(P / f'audio/voice{VER}.wav')) as w: sr = w.getframerate(); w.setpos(int(s * sr)); pcm = w.readframes(int(length / FPS * sr))
            with wave.open(str(ltx.COMFY / 'input' / f), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.ljust(int(length / FPS * sr) * 2, b'\0'))
            node = lambda c, **i: {'class_type': c, 'inputs': i}; g['voice'] = node('LoadAudio', audio=f); g['vlat'] = node('LTXVAudioVAEEncode', audio=['voice', 0], audio_vae=['avae', 0])
            g['keep'] = node('SolidMask', value=0., width=1024, height=1024); g['aud'] = node('SetLatentNoiseMask', samples=['vlat', 0], mask=['keep', 0])
        return g
    ltx.graph = graph
    ltx.CLIPS = {n: (f'{n}.png', f'{n}.png' if S[n][1].get('loop') else S[n][1].get('end') and f"{S[n][1]['end']}.png", 8 * math.ceil((e - s + .4) * FPS / 8) + 1, (0, 0), 0, S[n][1]['motion']) for n, (s, e) in span.items()}
    def stale(n):          # no clip, a clip that is too short for a new voice, or a clip older than its picture
        c = ltx.newest(n)
        if not c: return True
        import av
        with av.open(str(c)) as v: k = v.streams.video[0].frames
        if n in talk and c.stat().st_mtime < (P / f'audio/voice{VER}.wav').stat().st_mtime: return True      # the lips must match the new voice
        return k < (span[n][1] - span[n][0]) * FPS * .85 or c.stat().st_mtime < (P / f'frames/{n}.png').stat().st_mtime
    todo = [n for n in S if (not a.only or n in a.only) and (P / f'frames/{n}.png').exists() and (a.redo or stale(n))]; mine = None
    if late := [n for n in S if not (P / f'frames/{n}.png').exists()]: print('no picture yet, left for later:', *late)
    ltx.CLIPS = {n: ltx.CLIPS[n] for n in todo}
    if todo and not comfy_up():
        print('starting ComfyUI', flush=True); (P / 'output').mkdir(exist_ok=True)
        mine = sp.Popen([str(COMFY_PY), 'main.py'], cwd=COMFY, env={**os.environ, 'HF_HOME': 'E:/AI/cache/hf'}, stdout=open(P / 'output/comfyui.log', 'w'), stderr=sp.STDOUT)
        for _ in range(90):
            if comfy_up(): break
            if mine.poll() is not None: raise SystemExit(f'ComfyUI stopped by itself: see {P / "output/comfyui.log"}')
            time.sleep(2)
    try:
        if todo and not ltx.check(): raise SystemExit(1)
        for i, n in enumerate(todo):
            if i: time.sleep(REST)
            old = ltx.newest(n); seed = S[n][1].get('seed', 42 + 10 * S[n][0] + 300 * (ord(n[3]) - 96 if n[3:] else 0)) + (int(time.time()) % 900 + 1 if a.redo else 0); ltx.make(n, seed); mv, even = movement(ltx.newest(n))
            if mv < .25 or even < .4:
                print(f'{n}: {"hardly moves" if mv < .25 else "jerky"}, trying once more', flush=True); first = ltx.newest(n); time.sleep(REST); ltx.make(n, seed + 7); m2, e2 = movement(ltx.newest(n))
                if min(m2 / .25, 1) * min(e2 / .4, 1) < min(mv / .25, 1) * min(even / .4, 1): os.utime(first)      # the first take was better: keep it as the newest
    finally:
        if mine: mine.terminate(); mine.wait(); print('ComfyUI closed')
    import av
    rows = []
    for n in S:
        if ltx.newest(n):
            with av.open(str(ltx.newest(n))) as c: fr = [f.to_image() for f in c.decode(video=0)]
            k = min(len(fr) - 1, int((span[n][1] - span[n][0]) * FPS)); rows.append((n, [fr[0], fr[k // 2], fr[k]]))
    if rows: sheet(P / 'output/check-clips.jpg', rows, 2)
    return {n: ltx.newest(n) for n in S}


def mix(P, J, T):
    """Voice on top, real sounds under it. Writes output/<slug>.wav at -14 LUFS and returns the samples."""
    import numpy as np
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    sys.path.insert(0, str(TOOLS)); import soundkit as kit
    n, amp, S = kit.n, kit.amp, kit.S; N = n(T['duration']); lib = sounds()
    def sound(name):
        q = lib[name]; f = REELS / q['path']; kit.FX = f.parent; x = kit.load(f.stem)[n(q.get('from', 0)):]
        return kit.filt(x, q['lowpass'], 'lowpass') if q.get('lowpass') else x
    def put(bus, x, t, db, a=.05, b=.3):
        i = max(0, n(t)); x = x[:N - i].copy(); a, b = min(n(a), len(x) // 2), min(n(b), len(x) // 2); x[:a] *= np.linspace(0, 1, a)[:, None]; x[len(x) - b:] *= np.linspace(1, 0, b)[:, None]
        pk = np.sqrt(uniform_filter1d((x ** 2).mean(1), min(n(.3), len(x))).max() + 1e-12); bus[i:i + len(x)] += x * amp(db) / pk      # db = its loudest 0.3 s
    with wave.open(str(P / f'audio/voice{VER}.wav')) as w: v = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768; sr = w.getframerate()
    v = kit.sig.resample_poly(v, S // 1000, sr // 1000); v = np.pad(v, (0, max(0, N - len(v))))[:N]; v = np.stack([v, v], 1); v = kit.filt(v, 70, 'highpass'); v += kit.filt(v, 2800, 'highpass') * .15
    e = lambda x, s: np.sqrt(uniform_filter1d((x ** 2).mean(1), n(s)) + 1e-9); on = e(v, .03) > amp(-45); v *= amp(-19) / np.sqrt((v[on] ** 2).mean()); v *= np.minimum(1, (e(v, .03) / amp(-19)) ** -.35)[:, None]
    fx, bed = np.zeros((N, 2)), np.zeros((N, 2)); rng = np.random.default_rng(5)
    for q in J.get('bed', []):
        x = sound(q['sound']); o = J.get('first', 1); a = T['lines'][q['line'] - o]['start'] if q.get('line', o) > o else 0; b = T['lines'][q['to'] - o]['end'] + .3 if q.get('to') else T['duration']
        put(bed, kit.loop(x, n(b - a), min(2., len(x) / S / 4)), a, q.get('db', lib[q['sound']]['db']), .8, 1.)
    for l, t in zip(J['lines'], T['lines']):
        for q in l.get('sfx', []):
            x = sound(q['sound'])[n(q.get('from', 0)):]; put(fx, x[:n(q['for'])] if q.get('for') else x, t['start'] + q.get('at', 0), q.get('db', lib[q['sound']]['db']), .02, .5)
        if l.get('tag'):                                                   # a soft paper-dry thump when a headline lands
            k = np.arange(n(.16)) / S; x = np.sin(2 * np.pi * (70 * k + 3 * (1 - np.exp(-k * 40)))) * np.exp(-k * 32) + kit.sig.lfilter([.12], [1, -.88], rng.normal(size=len(k))) * np.exp(-k * 60) * .5
            put(fx, np.stack([x, x], 1), t['start'] + .05, -25, .002, .04)
    mus = np.zeros((N, 2))
    for q in J.get('music', []):                                           # our own 48 kHz wav, laid at "at" seconds. It goes down by "duck" dB while the voice speaks
        with wave.open(str(P / q['file'])) as w: x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float).reshape(-1, w.getnchannels()) / 32768
        x = np.repeat(x, 2, 1) if x.shape[1] == 1 else x; x = x[n(q.get('from', 0)):]; put(mus, x[:n(q['for'])] if q.get('for') else x, q.get('at', 0), q.get('db', -16), q.get('in', .02), q.get('out', 1.))
    talk = uniform_filter1d((maximum_filter1d(e(v, .05), n(.3)) > amp(-38)).astype(float), n(.2)); fx *= amp(-6 * talk)[:, None]; bed *= amp(-3 * talk)[:, None]; mus *= amp(-J.get('duck', 8) * uniform_filter1d(talk, n(.35)))[:, None]; fx = fx + mus; m = v + fx + bed; k = n(.8); m[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None]; G = 1.
    for _ in range(5): G *= amp(-14 - kit.lufs(kit.limit(m * G)))
    db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); t = talk > .5; print(f'sound: {kit.lufs(kit.limit(m * G)):.1f} LUFS, voice is {db(v[t]) - db((fx + bed)[t]):.0f} dB above the effects while talking')
    pcm = (np.clip(kit.limit(m * G), -1, 1) * 32767).astype('<i2')
    with wave.open(str(P / f'output/{name(P)}{VER}.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(S); w.writeframes(pcm.tobytes())
    return pcm


def video(P, J, a):
    import av, numpy as np
    from fractions import Fraction
    from PIL import Image, ImageDraw, ImageFilter, ImageFont
    sys.path.insert(0, str(TOOLS)); import gen_ltx as ltx
    ltx.PREFIX = 'trend_' + re.sub(r'\W', '_', name(P)); T, span = times(P, J); (P / 'output').mkdir(exist_ok=True); Q = {n: q for n, (_, q) in shots(J).items()}; src = {n: own(P, Q[n]) or ltx.newest(n) for n in span}
    if miss := [n for n, c in src.items() if not c]: raise SystemExit(f'clips missing: {miss}')
    font = lambda f, s: ImageFont.truetype(f'C:/Windows/Fonts/{f}', s); FS, FT = font('segoeuib.ttf', 54), font('georgiab.ttf', 44); sp_ = FS.getlength(' ')
    def subtitle(ws):
        wide = lambda r: sum(FS.getlength(w) for w, _ in r) + sp_ * (len(r) - 1); rows = [ws]
        if wide(ws) > 860: k = min(range(1, len(ws)), key=lambda k: max(wide(ws[:k]), wide(ws[k:]))); rows = [ws[:k], ws[k:]]
        im = Image.new('RGBA', (W, 190))
        for stroke in (True, False):
            for i, r in enumerate(rows):
                x, y = (W - wide(r)) / 2, 95 - 36 * len(rows) + 72 * i - 4
                for w, hl in r: ImageDraw.Draw(im).text((x, y), w, font=FS, fill=(*INK, 235) if stroke else (*(AMBER if hl else CREAM), 255), stroke_width=8 if stroke else 0, stroke_fill=(*INK, 235)); x += FS.getlength(w) + sp_
            if stroke: im = im.filter(ImageFilter.GaussianBlur(1.2))
        return im
    def card(t):
        im = Image.new('RGBA', (W, 100)); d = ImageDraw.Draw(im); w = FT.getlength(t); d.rounded_rectangle([(W - w) / 2 - 34, 8, (W + w) / 2 + 34, 92], 14, fill=(*CREAM, 240)); d.text((W / 2, 49), t, font=FT, fill=(*INK, 255), anchor='mm'); return im
    def put(im, ov, y, k):
        if k <= 0: return
        if k < 1: ov = ov.copy(); ov.putalpha(ov.getchannel('A').point(lambda v: int(v * k)))
        im.paste(ov, (0, round(y)), ov)
    C = [{**c, 'y': j.get('sub_y', 1330)} for j, l in zip(J['lines'], T['lines']) for c in l['cards']]; SUB = [subtitle(c['words']) for c in C]; ends = [min(c['end'] + .5, C[i + 1]['start'] if i + 1 < len(C) else 1e9) for i, c in enumerate(C)]
    TAG = [(t['start'], card(l['tag'].upper()), l.get('cards_at', 330)) for l, t in zip(J['lines'], T['lines']) if l.get('tag')]
    def number(v, label):
        """A live viewer count that runs up: red dot, big number, small label. Indian commas for Hindi reels."""
        t = f'{v:,}'
        if J.get('lang') == 'hi' and v > 99999: h = str(v); t = re.sub(r'(\d)(?=(\d\d)+$)', r'\1,', h[:-3]) + ',' + h[-3:]
        im = Image.new('RGBA', (W, 210)); d = ImageDraw.Draw(im); d.rounded_rectangle([210, 5, 870, 205], 26, fill=(*CREAM, 240)); d.ellipse([262, 66, 292, 96], fill=(214, 40, 52, 255)); d.text((565, 80), t, font=font('segoeuib.ttf', 96), fill=(*INK, 255), anchor='mm'); d.text((540, 168), label, font=font('segoeuib.ttf', 36), fill=(176, 84, 40, 255), anchor='mm'); return im
    COUNT = [(t['start'], t['end'], l['counter'], l.get('cards_at', 330) + 120) for l, t in zip(J['lines'], T['lines']) if l.get('counter')]
    def credit(t):
        """Who filmed the clip and what it shows, small, under the subtitles, for as long as the clip is on screen."""
        f = font('segoeui.ttf', 28); im = Image.new('RGBA', (W, 60)); d = ImageDraw.Draw(im); w = f.getlength(t) / 2 + 20; d.rounded_rectangle([W / 2 - w, 6, W / 2 + w, 54], 10, fill=(*INK, 190)); d.text((W / 2, 29), t, font=f, fill=(*CREAM, 255), anchor='mm'); return im
    CREDIT = [(*span[n], credit(q['credit'])) for n, q in Q.items() if n in span and q.get('credit') and own(P, q)]
    NOTE = [(*span[n], credit(q['note']), q.get('note_at', 330)) for n, q in Q.items() if n in span and q.get('note')]
    class Clip:
        def __init__(s, n):
            s.t0, e = span[n]; mine = own(P, Q[n]); s.fr = []; s.cam, s.len, s.hits = Q[n].get('cam'), e - s.t0, Q[n].get('hits', [])
            with av.open(str(src[n])) as c:
                fps = float(c.streams.video[0].average_rate); a = Q[n].get('from', 0) if mine else 0; fast = Q[n].get('speed', 1); nxt = a      # an own clip may have any frame rate: take the picture due at each 1/24 s
                for f in c.decode(video=0):
                    tf = f.time if mine else len(s.fr) / FPS
                    while tf + .5 / fps >= nxt and len(s.fr) < (e - s.t0 + .5) * FPS or not mine and tf >= nxt:
                        s.fr.append(f.to_ndarray(format='rgb24')); nxt = a + len(s.fr) / FPS * (fast if mine else 1)
                        if not mine: break
                    if mine and len(s.fr) >= (e - s.t0 + .5) * FPS: break
            s.v = min(1, (len(s.fr) - 1) / ((e - s.t0 + .25) * FPS))
            if s.v < .85: print(f'CHECK {n}: the clip is short and plays at {s.v:.0%} speed. Run the clips step again')
        def at(s, t):
            k = max(0, (t - s.t0) * FPS * s.v); i = min(round(k) if s.v == 1 else int(k), len(s.fr) - 1); x = s.fr[i]; u = k - i
            if s.v < 1 and u > .05 and i + 1 < len(s.fr): x = (x * (1 - u) + s.fr[i + 1] * u).astype(np.uint8)
            im = Image.fromarray(x); h = min(im.height, im.width * 16 / 9); w = h * 9 / 16; x0, y0 = (im.width - w) / 2, (im.height - h) / 2
            if s.cam:          # a slow camera move over the finished clip: eased, and in parts of a pixel, so it never jerks
                u = min(1, max(0, (t - s.t0) / s.len)); u = u * u * (3 - 2 * u); go = lambda k, d: (lambda a, b: a + (b - a) * u)(*s.cam.get(k, d))
                z = go('zoom', [1, 1]); x0 += (w - w / z) * go('x', [.5, .5]); y0 += (h - h / z) * go('y', [.5, .5]); w, h = w / z, h / z
            for a in s.hits:   # the picture jolts when a foot lands: "hits" are seconds from the start of the shot
                if 0 <= (d := t - s.t0 - a) < .5:
                    k = math.exp(-d * 9); z = 1 + .05 * k; x0 += (w - w / z) / 2 + w * .012 * k * math.sin(d * 75); y0 += (h - h / z) / 2 + h * .011 * k * math.cos(d * 62); w, h = w / z, h / z; x0, y0 = min(max(0, x0), im.width - w), min(max(0, y0), im.height - h)
            return im.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + w, y0 + h))
    EC = J.get('end_card'); CARD = EC and (span[EC['shot']][0], EC, [Image.open(REELS / f).convert('RGB') for f in EC.get('covers', [])])
    pcm = mix(P, J, T); names, X = list(span), 5 / FPS; N = round(T['duration'] * FPS); prev = cur = None; j = -1; cov = J['cover']; q0 = span[cov['shot']]; tcov = q0[0] + min(1., (q0[1] - q0[0]) / 2); out = P / f'output/{name(P)}{VER}.mp4'
    with av.open(str(out), 'w', options={'movflags': '+faststart'}) as o:
        v = o.add_stream('libx264', rate=FPS, options={'crf': str(J.get('crf', 18)), 'preset': 'medium'}); v.width, v.height, v.pix_fmt, v.time_base = W, H, 'yuv420p', Fraction(1, FPS); au = o.add_stream('aac', rate=48000); au.bit_rate = 256000; au.layout = 'stereo'
        for i in range(N):
            t = i / FPS
            while j + 1 < len(names) and t >= span[names[j + 1]][0] - 1e-6: j += 1; prev, cur = cur, Clip(names[j])
            im = cur.at(t); u = 1 if Q[names[j]].get('cut') else (t - cur.t0) / X
            if prev and u < 1: im = Image.blend(prev.at(t), im, max(0, u))
            if abs(t - tcov) < .5 / FPS and not VER: cover(P, im.copy(), cov)
            for c, ov, e in zip(C, SUB, ends):
                if c['start'] - .08 <= t < e: put(im, ov, c['y'], min(1, (t - c['start'] + .08) / .12)); break
            for s, ov, y in TAG:
                if s <= t < s + 3.2: k = min(1, (t - s) / .25); k = 1 - (1 - k) ** 3; put(im, ov, y - 40 * (1 - k), min(k, (s + 3.2 - t) / .3))
            for s, e, ov in CREDIT:
                if s <= t < e: put(im, ov, 1515, min(1, (t - s) / .2, (e - t) / .2))
            for s, e, ov, y in NOTE:
                if s <= t < e: put(im, ov, y, min(1, (t - s) / .2, (e - t) / .2))
            if CARD and t >= CARD[0]: im = end_card(im, t - CARD[0], *CARD[1:])
            for s, e, q, y in COUNT:
                if s <= t < e + .1: k = min(1, (t - s) / min(2.2, (e - s) * .7)); k = 1 - (1 - k) ** 3; a0 = q.get('start', 0); put(im, number(int(a0 + (q['to'] - a0) * k), q['label']), y, min(1, (t - s) / .2, (e + .1 - t) / .2))
            f = av.VideoFrame.from_image(im); f.pts = i; [o.mux(p) for p in v.encode(f)]
        [o.mux(p) for p in v.encode()]
        for i in range(0, len(pcm), 1024):
            f = av.AudioFrame.from_ndarray(pcm[i:i + 1024].reshape(1, -1).copy(), format='s16', layout='stereo'); f.sample_rate = 48000; f.pts = i; f.time_base = Fraction(1, 48000); [o.mux(p) for p in au.encode(f)]
        [o.mux(p) for p in au.encode(None)]
    ts = lambda s: f'{int(s // 3600):02}:{int(s // 60 % 60):02}:{int(s % 60):02},{int(s % 1 * 1000):03}'
    (P / f'output/{name(P)}{VER}.srt').write_text('\n'.join(f'{k}\n{ts(c["start"])} --> {ts(e if e < 1e8 else c["end"])}\n{" ".join(w for w, _ in c["words"])}\n' for k, (c, e) in enumerate(zip(C, ends), 1)), encoding='utf-8')
    print(f'{out}: {N / FPS:.1f} s, {out.stat().st_size / 1e6:.0f} MB')


def end_card(im, t, c, covers):
    """The last picture of a series: title at the top, the covers of the other parts coming in one after another, and where to watch them."""
    from PIL import Image, ImageDraw, ImageFont
    ease = lambda a, d=.5: 1 - (1 - min(1, max(0, (t - a) / d))) ** 3; font = lambda f, s: ImageFont.truetype(f'C:/Windows/Fonts/{f}', s); im = im.convert('RGBA')
    def layer(draw, k, dy=0):
        ov = Image.new('RGBA', im.size); draw(ov, ImageDraw.Draw(ov)); ov.putalpha(ov.getchannel('A').point(lambda v: int(v * k))); im.alpha_composite(ov if not dy else Image.new('RGBA', im.size)); dy and im.paste(ov, (0, round(dy)), ov)
    def text(s, y, f, size, fill): return lambda ov, d: d.text((W / 2, y), s, font=font(f, size), fill=(*fill, 255), anchor='mm', stroke_width=7, stroke_fill=(*INK, 215))
    if (k := ease(.15)) > 0: layer(text(c['title'], c.get('y', 330), 'georgiab.ttf', 92, AMBER), k, 30 * (1 - k))
    if c.get('sub') and (k := ease(.4)) > 0: layer(text(c['sub'], c.get('y', 330) + 100, 'segoeuib.ttf', 50, CREAM), k, 30 * (1 - k))
    n, w, g = len(covers), c.get('width', 200), 16; h = w * 4 // 3; x0, y0 = (W - n * w - (n - 1) * g) / 2, c.get('covers_y', 1130)
    for i, p in enumerate(covers):
        if (k := ease(.6 + .22 * i)) <= 0: continue
        top = (p.height - p.width * 4 / 3) / 2; pic = p.resize((w, h), Image.LANCZOS, box=(0, top, p.width, top + p.width * 4 / 3)); x = round(x0 + i * (w + g))
        def one(ov, d): d.rounded_rectangle([x - 6, y0 - 6, x + w + 6, y0 + h + 6], 18, fill=(*CREAM, 255)); m = Image.new('L', (w, h)); ImageDraw.Draw(m).rounded_rectangle([0, 0, w - 1, h - 1], 13, fill=255); ov.paste(pic, (x, y0), m); d.rounded_rectangle([x + w / 2 - 66, y0 + h + 18, x + w / 2 + 66, y0 + h + 68], 25, fill=(*AMBER, 255), outline=(*INK, 255), width=3); d.text((x + w / 2, y0 + h + 42), f'Part {i + 1}', font=font('segoeuib.ttf', 34), fill=(*INK, 255), anchor='mm')
        layer(one, k, 60 * (1 - k))
    if c.get('note') and (k := ease(.8 + .22 * n)) > 0: layer(lambda ov, d: (d.rounded_rectangle([W / 2 - 440, y0 + h + 98, W / 2 + 440, y0 + h + 208], 55, fill=(*CREAM, 245)), d.text((W / 2, y0 + h + 151), c['note'], font=font('segoeuib.ttf', 46), fill=(*INK, 255), anchor='mm')), k, 30 * (1 - k))
    return im.convert('RGB')


def cover(P, im, c):
    """The hook on a real frame of the reel, inside the 3:4 crop of the profile grid. A part of a series gets a big "PART 5" on top."""
    from PIL import ImageDraw, ImageFont
    font = lambda f, s: ImageFont.truetype(f'C:/Windows/Fonts/{f}', s); d = ImageDraw.Draw(im); L = c['title']; s = 96
    while max(font('georgiab.ttf', s).getlength(l) for l in L) > 820: s -= 4
    n = part(P, c); up = 44 if n else 0; h = 110 + up + len(L) * s * 1.18 + 40; y = 1640 - h; d.rounded_rectangle([80, y, 1000, 1640], 28, fill=CREAM)
    if n: d.rounded_rectangle([360, y - 72, 720, y + 58], 65, fill=AMBER, outline=INK, width=6); d.text((540, y - 8), f'PART {n}', font=font('segoeuib.ttf', 84), fill=INK, anchor='mm')
    y += up; d.text((540, y + 58), c.get('kicker', '').upper(), font=font('segoeuib.ttf', 38), fill=(176, 84, 40), anchor='mm')
    for i, l in enumerate(L): d.text((540, y + 110 + s * 1.18 * (i + .5)), l, font=font('georgiab.ttf', s), fill=INK, anchor='mm')
    for f in (P / f'output/cover-{name(P)}.jpg', REELS / f'covers/output/cover-{name(P)}.jpg'): f.parent.mkdir(parents=True, exist_ok=True); im.save(f, quality=94)
    print('cover', f)


def main():
    sys.stdout.reconfigure(encoding='utf-8'); STEPS = dict(voice=voice, frames=frames, clips=clips, video=video)
    ap = argparse.ArgumentParser(); ap.add_argument('slug'); ap.add_argument('step', choices=['check', *STEPS, 'all']); ap.add_argument('--only', nargs='*', default=[]); ap.add_argument('--redo', action='store_true'); ap.add_argument('--v', type=int, default=1, help='2 works on reel-v2.json and leaves the first version alone'); a = ap.parse_args(); global VER; VER = f'-v{a.v}' if a.v > 1 else ''
    if a.step == 'all' and (a.only or a.redo): ap.error('--only and --redo work with one step')
    P, J = read(a.slug); check(P, J)
    for n, f in STEPS.items():
        if a.step in (n, 'all'): print(f'\n== {n}', flush=True); f(P, J, a)


if __name__ == '__main__': main()
