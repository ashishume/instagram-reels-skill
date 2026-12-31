"""Versions 2 and 3 of part 5: open on the Tandav, with a longer dance and music. Version 1's files are only read.
timeline.py 3 reads cuts-v3.json and writes reel-v3.json, audio/voice-v3.wav and audio/timeline-v3.json. Then: make.py sati-tandav video --v 3"""
import json, wave, re, copy, sys, shutil
import numpy as np, av
from pathlib import Path
P = Path('E:/github/instagram-reels-skill/reels/shiva-sati/part-5-sati-tandav'); S = Path(__file__).parent; SR = 48000; VN = sys.argv[1] if sys.argv[1:] else '2'
E = json.loads((S / f'cuts-v{VN}.json').read_text(encoding='utf-8'))          # the cut list: hook start, shifts, shots, music
J = json.loads((P / 'reel.json').read_text(encoding='utf-8')); T = json.loads((P / 'audio/timeline.json').read_text(encoding='utf-8'))
J['cast'].update(json.loads((P / 'reel-v2.json').read_text(encoding='utf-8'))['cast'])      # the portraits and poses painted for the new dance
HK, A, B = E['hook_at'], E['shift_a'], E['shift_b']; CUT = 27.0            # version 1 is silent from 24.7 to 29.9 s: the longer dance goes in there
# voice
with wave.open(str(P / 'audio/voice.wav')) as w: v = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
with av.open(str(P / 'audio/hook.mp3')) as c: r = av.AudioResampler('fltp', 'mono', SR); h = np.concatenate([g.to_ndarray()[0] for f in c.decode(audio=0) for g in r.resample(f)]).astype(float) * 10 ** (-2 / 20)
dur = T['duration'] + A + B; o = np.zeros(round(dur * SR) + SR); k = round(CUT * SR)
def lay(x, t): i = round(t * SR); x = x[:len(o) - i]; o[i:i + len(x)] += x
h0 = E.get('hook_from', 0); h = h[round(h0 * SR):]; lay(h, HK);      # hook_from: only the end of the recorded line
lay(v[:k], A); lay(v[k:], CUT + A + B)
with wave.open(str(P / f'audio/voice-v{VN}.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(o[:round(dur * SR)], -1, 1) * 32767).astype('<i2').tobytes())
# timeline
def move(l, d): l = copy.deepcopy(l); [q.__setitem__(x, round(q[x] + d, 3)) for q in [l, *l['cards']] for x in ('start', 'end')]; return l
L = [move(l, A if l['start'] < CUT else A + B) for l in T['lines']]
W = lambda s: [[w.strip('*'), '*' in w] for w in s.split()]
cards = [(0, 2.0, 'Yeh *Shiv *ka *Tandav hai,'), (2.04, 4.75, 'jisse poori srishti *kaanp *uthi thi.'), (4.84, 6.2, 'Par iski *shuruaat'), (6.24, 7.95, 'sirf *ek *khabar se hui thi.')]; cards = [(x - h0, y - h0, w) for x, y, w in cards if x >= h0]
hook = dict(start=HK, end=round(HK + 7.95 - h0, 3), cards=[dict(start=round(HK + x, 3), end=round(HK + y, 3), words=W(t)) for x, y, t in cards])
(P / f'audio/timeline-v{VN}.json').write_text(json.dumps({**T, 'duration': dur, 'lines': [hook, *L]}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
# shots. "t" is seconds from the start of the video, turned into "at" from the start of its line
C = J['cast']
def shot(q, start):
    pic = C[q['pic']]; pic = pic if isinstance(pic, str) else pic['picture']
    if not (P / 'clips' / q['clip']).exists(): (P / 'clips').mkdir(exist_ok=True); g = Path('E:/AI/ComfyUI/output/tandav') / q['clip']; shutil.copy2(g, P / 'clips' / q['clip']) if g.exists() else print('not made yet:', g.name)
    return dict(picture=pic, motion='Made with MiniMax H3, see "file".', file='clips/' + q['clip'], at=round(q['t'] - start, 3), cut=True, **{'from': q['from']}, speed=q.get('speed', 1), hits=q.get('hits', []))
o0 = [shot(q, HK) for q in E['opening']]; o0[0].pop('at')
l0 = dict(say=('' if h0 else 'ये शिव का तांडव है, जिससे पूरी सृष्टि काँप उठी थी। ') + 'पर इसकी शुरुआत, सिर्फ़ एक ख़बर से हुई थी।', sub=('' if h0 else 'Yeh **Shiv ka Tandav** hai, jisse poori srishti **kaanp uthi** thi. ') + 'Par iski **shuruaat** sirf **ek khabar** se hui thi.', shot=o0[0], cuts=o0[1:], sfx=E.get('sfx0', []))
N = J['lines']; N[0]['shot'] = {**N[0]['shot'], 'at': E['back_at'] - L[0]['start'], 'cut': False}
l4 = N[3]; l4['cuts'][0]['at'] = 2.75; l4['cuts'] = [l4['cuts'][0]] + [shot(q, L[3]['start']) for q in E['dance']]; l4['sfx'] = [q for q in l4['sfx'] if q['at'] < E.get('sfx4_until', 4)] + E['sfx4']
l5 = N[4]; s5 = [shot(q, L[4]['start']) for q in E['five']]; l5['shot'], l5['cuts'] = s5[0], s5[1:] + l5['cuts']; l5['sfx'] = E['sfx5']
if 'sfx6' in E: N[5]['sfx'] = E['sfx6']
J.update(first=0, lines=[l0, *N], music=E['music'], duck=E.get('duck', 8), recording='audio/hook.mp3 and audio/narration.mp3')
(P / f'reel-v{VN}.json').write_text(json.dumps(J, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n'); print(f'{dur:.1f} s;', [(n, l['start'], l['end']) for n, l in enumerate([hook, *L]) if n < 7])
