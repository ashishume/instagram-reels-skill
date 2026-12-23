"""Pahadi Chai: the natural sound bed. Real recordings only: one motorcycle, a breeze and mountain birds. No music, no voice.
Usage: E:/AI/ComfyUI/venv/Scripts/python.exe mix.py     (needs numpy, scipy, av)
Reads output/pahadi-chai-silent.mp4 (from gen_ltx.py) and audio/fx (see CREDITS); writes output/pahadi-chai.wav and output/pahadi-chai.mp4.
The cut times come from CLIPS in gen_ltx.py, so the engine follows the edit."""
from pathlib import Path
import soundkit as kit
from soundkit import air, n
from gen_ltx import CLIPS, FPS
P = Path(__file__).resolve().parent; curve = lambda *pts: kit.curve(T, *pts)

cut, t = [0.], 0.                      # start of each shot, then the end of the film
for _, _, _, (a, b), fade_out, _ in CLIPS.values(): t += (b - a - fade_out) / FPS; cut.append(t)
RIDE, BACK, PARK, SIP, SMILE, VIEW, END = cut; T = n(END)


# ---- the motorcycle: one unbroken take (cruise, slow down, idle), ending as he parks. Played 20% slower for an old, low engine.
OFF = SIP - .55                        # the engine is switched off here
bike = kit.engine(T, OFF)
bike *= curve((0, -14), (.5, -4), (BACK - .05, -3), (BACK + .1, -5), (PARK - .1, -5), (PARK + .1, -3), (OFF - .35, -4), (OFF - .02, -30), (OFF, -90), (END, -90))
bike = air(bike, .10, .9)

# ---- the breeze: fuller while he rides, soft and steady once he sits
wind = kit.breeze(T)
wind *= curve((0, 1), (PARK, 0), (SIP, -3), (SMILE, -4), (VIEW, -2), (VIEW + 1.6, 1), (END, 0))

# ---- birds: a real hill forest all through, and a few nearer songbirds after the engine stops
wood = kit.forest(T) * curve((0, -7), (PARK, -5), (OFF, -3), (SIP + .8, -2), (SMILE, 0), (SMILE + .8, 3), (END, 3))
near = kit.songbirds(T, (SIP + .35, .0, 2.1, -29, .35), (SMILE + .9, 2.4, 1.6, -31, .7), (VIEW + 1.3, 5.0, 2.6, -28, .25))


if __name__ == '__main__':
    kit.finish({'bike': bike, 'wind': wind, 'forest': wood, 'songbirds': near}, CLIPS, cut, P / 'output', 'pahadi-chai')
