"""Subtitle cards from script/SCRIPT.md, timed to the review voiceover.

Writes html/cues.js (for the page), script/cues.json and output/subtitles_hinglish.srt.
Card times come from the line timings in audio/segments_review.json and the
pauses inside each line (silencedetect on the take).
"""
import json, re, pathlib
P = pathlib.Path(__file__).resolve().parent
s = (P / "script/SCRIPT.md").read_text()
cards = re.findall(r"^\d+\. `(.+?)`", s, re.M)
times = [0.5, 4.6, 8.6, 12.7,
         13.0, 18.2, 21.9, 23.7, 25.9, 29.6, 34.1, 38.7, 43.7, 46.2,
         46.8, 51.9, 58.5, 63.5, 65.4, 71.0, 73.85, 77.4, 80.0, 85.5,
         86.1, 88.0, 91.0, 95.8, 99.5, 105.0, 115.0, 118.05, 119.9, 121.4,
         121.8, 125.0, 129.0, 132.9, 134.7, 137.7, 139.7, 142.9, 145.8,
         146.3, 153.4, 155.3, 159.2, 163.0, 165.2, 167.4]
# each scene's last card ends at its own time; the list holds start times plus scene ends
ends_at = {2: 12.7, 11: 46.2, 20: 85.5, 29: 121.4, 37: 145.8}
cues, i = [], 0
k = 0
while k < len(cards):
    a, b = times[i], times[i + 1]
    cues.append(dict(start=a, end=b, text=cards[k]))
    i += 2 if k in ends_at else 1
    k += 1
assert len(cues) == 44, len(cues)
(P / "script/cues.json").write_text(json.dumps(cues, ensure_ascii=False, indent=1))
seg = json.loads((P / "audio/segments_review.json").read_text())
(P / "html/cues.js").write_text("const CUES=" + json.dumps(cues, ensure_ascii=False) + ",TURNS=" + json.dumps(seg) + ";")
def ts(t):
    n = round(t * 1000); return f"00:{n // 60000:02}:{n // 1000 % 60:02},{n % 1000:03}"
(P / "output").mkdir(exist_ok=True)
(P / "output/subtitles_hinglish.srt").write_text("".join(
    f"{j + 1}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text'].replace('**', '')}\n\n" for j, c in enumerate(cues)))
print(len(cues), "cards")
