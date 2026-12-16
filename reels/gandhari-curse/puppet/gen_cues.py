"""Cues, speaking turns and mouth envelope for the puppet version of Gandhari Ka Shraap.

Uses the same card timings (../script/cues.json), the same line timings
(../audio/segments_review.json) and the same voiceover take
(../audio/review-d2/Full-dialogue.mp3) as the painted version.
Writes html/cues.js and output/subtitles_hinglish.srt.
"""
import json, pathlib, subprocess
import numpy as np
P = pathlib.Path(__file__).resolve().parent
G = P.parent
DUR = 176  # same length as ../mix.py
cues = json.loads((G / 'script/cues.json').read_text())
turns = json.loads((G / 'audio/segments_review.json').read_text())
v = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(G / 'audio/review-d2/Full-dialogue.mp3'),
                                          '-ar', '48000', '-ac', '1', '-f', 'f32le', '-']), dtype='<f4')
y = np.zeros(DUR * 48000, dtype='f4'); y[:min(len(v), len(y))] = v[:len(y)]
env = np.sqrt(np.mean(y.reshape(-1, 1600) ** 2, axis=1))
speech = np.minimum(1, env * 11).round(3).tolist()
(P / 'html/cues.js').write_text('const cues=' + json.dumps(cues, ensure_ascii=False) + ',turns=' + json.dumps(turns)
                                + ',DURATION=' + str(DUR) + ',speech=' + json.dumps(speech) + ';')
print(len(cues), 'cards,', len(turns), 'turns,', DUR, 's')
def ts(t):
    n = round(t * 1000); return f'00:{n // 60000:02}:{n // 1000 % 60:02},{n % 1000:03}'
(P / 'output').mkdir(exist_ok=True)
(P / 'output/subtitles_hinglish.srt').write_text(''.join(
    f"{j + 1}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text'].replace('**', '')}\n\n" for j, c in enumerate(cues)))
