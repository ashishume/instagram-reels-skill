"""Do Cup Chai: the natural sound. Same real recordings and tools as Pahadi Chai (reels/pahadi-rider/pahadi-chai/soundkit.py), placed for this film.
Usage: E:/AI/ComfyUI/venv/Scripts/python.exe sound.py     reads output/do-cup-chai-silent.mp4, writes output/do-cup-chai.mp4"""
from clips import CLIPS, P             # also makes the pahadi-chai folder importable
import soundkit as kit
from soundkit import air, n

cut, t = [0.], 0.                      # start of each shot, then the end of the film
for _, _, _, (a, b), fade, _ in CLIPS.values(): t += (b - a - fade) / 24; cut.append(t)
RIDE, ARRIVE, TWO, WALK, EMPTY, SIP, PLACE, BACK, VIEW, END = cut; T = n(END); curve = lambda *pts: kit.curve(T, *pts)

OFF = ARRIVE + 2.9                     # the bike has stood still for a second, then the engine is switched off
bike = kit.engine(T, OFF) * curve((0, -14), (.4, -4), (ARRIVE - .1, -4), (ARRIVE + .3, -7), (OFF - .35, -7), (OFF - .02, -30), (OFF, -90), (END, -90))
bike = air(bike, .10, .9)
wind = kit.breeze(T) * curve((0, 1), (ARRIVE, -1), (OFF, -4), (WALK, -3), (EMPTY, -4), (PLACE, -7), (BACK, -4), (VIEW + 1.5, 1), (END, 0))
wood = kit.forest(T) * curve((0, -7), (ARRIVE, -5), (OFF, -2), (TWO, 0), (EMPTY, 0), (PLACE, -6), (BACK, -2), (VIEW + 1, 3), (END, 3))
near = kit.songbirds(T, (TWO + .5, 0., 2.1, -31, .7), (EMPTY + .8, 2.4, 1.6, -31, .3), (PLACE + 1.6, 2.4, 1.6, -29, .65), (VIEW + .8, 5., 2.6, -28, .25))

if __name__ == '__main__':
    kit.finish({'bike': bike, 'wind': wind, 'forest': wood, 'songbirds': near}, CLIPS, cut, P / 'output', 'do-cup-chai')
