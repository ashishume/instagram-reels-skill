"""Builds scenes/part2.json for animate.py: shots, camera moves, effects and subtitles for Andha Kuan Part 2.
Times are on the final audio timeline (output/andha-kuan-part2.wav, cue times from audio/p2/segments.json).
Run: python scenes/build_part2.py, then python animate.py scenes/part2.json --out output/andha-kuan-part2-video.mp4
"""
import json
from pathlib import Path
P = Path(__file__).resolve().parent
F = 'frames/p2/'
seg = json.load(open(P.parent/'audio/p2/segments.json'))
HIT, SCREAM, ENDC, END = seg['hit'], seg['scream'], seg['endcard'], seg['end']
COLD = [1.0, 1.0, 1.0]
DAWN = [1.02, 1.0, .97]                  # grey dawn: a touch less blue
RED = [.55, .62, 1.15]                   # BGR: underground diya red
MEM = [.8, .92, 1.08]                    # memory flash: warm, faded

def shot(img, a, b, **k): return dict(image=img if '/' in img else F+img+'.png', start=a, end=b, **k)
def cam(*keys): return {'keys': [[t, v] for t, v in keys]}

shots = [
    # ---- S1 SUBAH: the whole village at the well ----
    shot('p2_01_dawnwell', 0.0, 6.6, depth='ground', tint=DAWN,
         camera=cam((0, {'zoom': 1.0, 'x': .5, 'y': .32}), (6.6, {'zoom': 1.38, 'y': .58})),   # crane down from the treetops into the ring
         parallax={'dolly': .35, 'pan': [40, 0]}, sway=[{'from': 0, 'to': .35, 'amp': 4, 'freq': .2}],
         fog={'from': .45, 'amount': .22, 'speed': 25}),
    shot('p2_02_elder', 6.6, 12.2, depth='flat', tint=DAWN,
         camera=cam((0, {'zoom': 1.1, 'x': .45, 'y': .45}), (5.6, {'zoom': 1.32, 'x': .4, 'y': .4})),
         breathe={'from': .5, 'amp': 4, 'period': 4.2}, fog={'from': .6, 'amount': .14, 'speed': 20}),
    shot('p2_03_pandit', 12.2, 15.4, depth='flat', tint=DAWN,
         camera=cam((0, {'zoom': 1.25, 'x': .5, 'y': .42}), (3.2, {'zoom': 1.12, 'x': .5, 'y': .46}))),   # gentle pull back
    shot('p2_04_gauri_still', 15.4, 22.0, depth='flat', tint=DAWN,
         camera=cam((0, {'zoom': 1.05}), (5.5, {'zoom': 1.35, 'y': .45})), blur=[0, 0],
         breathe={'from': .6, 'amp': 3, 'period': 3.8}),
    # ---- S2 KANCHA ----
    shot('p2_05_rim_alone', 22.0, 25.4, depth='ground', tint=DAWN,
         camera=cam((0, {'zoom': 1.35, 'y': .55}), (3.4, {'zoom': 1.0, 'y': .5})),   # pull out: she is alone
         parallax={'dolly': .3}, sway=[{'from': 0, 'to': .4, 'amp': 5, 'freq': .25}], fog={'from': .5, 'amount': .2, 'speed': 30}),
    shot('p2_06_marble', 25.4, 30.1, depth='flat', tint=DAWN, transition='cut',
         camera=cam((0, {'zoom': 1.0, 'x': .5, 'y': .5}), (4.7, {'zoom': 1.45, 'x': .38, 'y': .66})),   # push onto the marble
         blur=[5, 0, 1.6]),                                                          # focus pull onto it
    shot('p2_07_drop', 30.1, 35.65, depth='radial', transition='cut',
         camera=cam((0, {'zoom': 1.0, 'roll': 0}), (2.6, {'zoom': 1.08, 'x': .5, 'y': .45}), (5.5, {'zoom': 1.38, 'x': .49, 'y': .5, 'roll': -12})),  # drops after the pebble
         parallax={'dolly': .3}),
    shot('p2_08_listen', 35.65, 41.0, depth='flat', handheld=3,
         camera=cam((0, {'zoom': 1.08}), (5.3, {'zoom': 1.3, 'y': .55}))),
    # ---- S3 SAWAAL: memory flashes ----
    shot('p2_09_think', 41.0, 47.0, depth='ground',
         camera=cam((0, {'zoom': 1.0, 'y': .55}), (6, {'zoom': 1.45, 'y': .4})), parallax={'dolly': .3},
         sway=[{'from': 0, 'to': .35, 'amp': 5, 'freq': .3}]),
    shot('frames/p1/s03c_footprints.png', 47.0, 49.3, depth='ground', tint=MEM, ripple=5, transition='whip',
         camera=cam((0, {'zoom': 1.0, 'y': .7}), (2.3, {'zoom': 1.35, 'y': .5})), parallax={'dolly': .4}),
    shot('frames/p1/s04c_rope.png', 49.3, 53.3, depth='flat', tint=MEM, ripple=5, transition='whip',
         camera=cam((0, {'zoom': 1.1, 'x': .5, 'y': .6}), (4, {'zoom': 1.45, 'x': .5, 'y': .7}))),
    shot('p2_11_dog', 53.3, 56.6, depth='ground', tint=MEM, ripple=4, transition='whip',
         camera=cam((0, {'zoom': 1.05, 'y': .6}), (3.3, {'zoom': 1.3, 'y': .62})), breathe={'from': .55, 'amp': 3, 'period': 2.6}),
    shot('p2_12_eyes', 56.6, 62.0, depth='flat', transition='cut',
         camera=cam((0, {'zoom': 1.0, 'y': .45}), (5.4, {'zoom': 1.4, 'y': .4})), handheld=1.5),
    # ---- S4 WAHI KHUSHBOO ----
    shot('p2_13_chunni', 62.0, 67.9, depth='flat', transition='dip',
         camera=cam((0, {'zoom': 1.05, 'y': .55}), (5.9, {'zoom': 1.38, 'x': .48, 'y': .38})),
         fog={'from': .15, 'amount': .2, 'speed': 22, 'color': [.85, .4, .75]},
         lights=[{'x': .84, 'y': .9, 'radius': 90, 'strength': .45}], breathe={'from': .55, 'amp': 4, 'period': 3.2}),
    shot('p2_14_memory', 67.9, 76.0, depth='flat',
         camera=cam((0, {'zoom': 1.2, 'y': .4}), (8.1, {'zoom': 1.02, 'y': .5})), ripple=2.5, blur=[2.5, 0, 2.5]),
    shot('p2_15_sleepless', 76.0, 81.5, depth='flat',
         camera=cam((0, {'zoom': 1.3, 'x': .5, 'y': .45}), (5.5, {'zoom': 1.05, 'x': .55, 'y': .5})),
         lights=[{'x': .91, 'y': .86, 'radius': 80, 'strength': .5}], breathe={'from': .45, 'amp': 3, 'period': 4.4}),
    # ---- S5 GRAHAN ----
    shot('p2_16_month', 81.5, 85.4, depth='ground', transition='dip',
         camera=cam((0, {'zoom': 1.0, 'y': .45}), (3.9, {'zoom': 1.2, 'y': .5})), parallax={'dolly': .3},
         sway=[{'from': 0, 'to': .55, 'amp': 11, 'freq': .45}],
         motes={'count': 40, 'speed': 70, 'drift': 60, 'size': 4, 'amount': .35, 'color': [.35, .75, .85]}),   # dry leaves blowing
    shot('p2_17_drummer', 85.4, 91.3, depth='ground',
         camera=cam((0, {'zoom': 1.3, 'x': .5, 'y': .55}), (5.9, {'zoom': 1.05, 'x': .5, 'y': .5})), parallax={'dolly': .3, 'pan': [-50, 0]},
         firelight=.05),
    shot('p2_18_shutters', 91.3, 93.2, depth='ground', transition='cut',
         camera=cam((0, {'zoom': 1.1, 'x': .45}), (1.9, {'zoom': 1.25, 'x': .55})), parallax={'dolly': .3}),
    shot('p2_19_wetcloth', 93.2, 100.75, depth='flat', transition='cut',
         camera=cam((0, {'zoom': 1.35, 'y': .35}), (3, {'zoom': 1.2, 'y': .4}), (7.5, {'zoom': 1.05, 'y': .5})),
         lights=[{'x': .64, 'y': .91, 'radius': 90, 'strength': .5}], breathe={'from': .5, 'amp': 3, 'period': 3.0}),
    # ---- S6 AAKRITI ----
    shot('p2_20_stilllane', 100.75, 102.9, depth='ground', transition='dip',
         camera=cam((0, {'zoom': 1.0, 'y': .55}), (2.2, {'zoom': 1.15, 'y': .5})), parallax={'dolly': .4},
         fog={'from': .4, 'amount': .25, 'speed': 12, 'color': [.85, .4, .75]}),
    shot('p2_21_diya', 102.9, 109.0, depth='ground',
         camera=cam((0, {'zoom': 1.0, 'y': .6}), (6.1, {'zoom': 1.3, 'y': .5})), parallax={'dolly': .45},
         fog={'from': .55, 'amount': .22, 'speed': 10, 'color': [.85, .4, .75]},
         lights=[{'x': .62, 'y': .46, 'radius': 110, 'strength': .5}]),
    shot('p2_22_girl', 109.0, 116.3, depth='ground',
         camera=cam((0, {'zoom': 1.45, 'y': .78}), (3.5, {'zoom': 1.3, 'y': .6}), (7.3, {'zoom': 1.15, 'y': .42})),   # tilt up from bare feet to blank eyes
         fog={'from': .6, 'amount': .25, 'speed': 10, 'color': [.85, .4, .75]}, breathe={'from': .3, 'amp': 2, 'period': 3.0}),
    shot('p2_23_follow', 116.3, 122.1, depth='ground', handheld=4,
         camera=cam((0, {'zoom': 1.1, 'x': .45}), (5.8, {'zoom': 1.35, 'x': .52, 'y': .45})), parallax={'dolly': .3}),
    shot('p2_24_stone', 122.1, 127.4, depth='flat', transition='cut',
         camera=cam((0, {'zoom': 1.05, 'x': .55}), (5.3, {'zoom': 1.4, 'x': .55, 'y': .58})),
         lights=[{'x': .11, 'y': .48, 'radius': 90, 'strength': .5}],
         motes={'count': 30, 'speed': 60, 'drift': 4, 'size': 2, 'amount': .35}),
    shot('p2_25_steps', 127.4, 132.2, depth='radial', transition='cut',
         camera=cam((0, {'zoom': 1.0}), (4.8, {'zoom': 1.35, 'roll': 8})), parallax={'dolly': .2},
         lights=[{'x': .62, 'y': .74, 'radius': 140, 'strength': .45}],
         motes={'count': 90, 'speed': 120, 'drift': 6, 'size': 2, 'amount': .45}),
    # ---- S7 CHEHRA ----
    shot('p2_26_descent', 132.2, 138.6, depth='radial',
         camera=cam((0, {'zoom': 1.0, 'y': .4}), (6.4, {'zoom': 1.3, 'y': .62, 'roll': -6})), parallax={'dolly': .25},
         lights=[{'x': .72, 'y': .86, 'radius': 160, 'strength': .5}], motes={'count': 40, 'speed': 30, 'drift': 8, 'size': 2, 'amount': .3}),
    shot('p2_27_lullaby', 138.6, 143.2, depth='flat', handheld=1.5,
         camera=cam((0, {'zoom': 1.1}), (4.6, {'zoom': 1.35, 'y': .42})), firelight=.07, breathe={'from': .6, 'amp': 3, 'period': 2.4}),
    shot('p2_28_chamber', 143.2, 147.7, depth='ground',
         camera=cam((0, {'zoom': 1.0, 'y': .55}), (4.5, {'zoom': 1.35, 'y': .45})), parallax={'dolly': .35}, firelight=.08,
         motes={'count': 50, 'speed': -18, 'drift': 10, 'size': 2, 'amount': .35, 'color': [.4, .6, 1.0]}),   # embers rising
    shot('p2_29_turn', 147.7, HIT, depth='flat', firelight=.08,
         camera=cam((0, {'zoom': 1.1}), (HIT-147.7, {'zoom': 1.55, 'y': .4}))),
    shot('p2_30_gauri_face', HIT, 151.05, depth='flat', transition='cut', firelight=.06,
         camera=cam((0, {'zoom': 1.5, 'y': .42}), (.3, {'zoom': 1.35, 'y': .45}))),
    shot('p2_31_marble', 151.05, SCREAM, depth='flat', transition='cut', firelight=.06,
         camera=cam((0, {'zoom': 1.2, 'x': .5, 'y': .5}), (SCREAM-151.05, {'zoom': 1.45, 'x': .5, 'y': .7}))),   # follow the marble down
    shot('p2_30_gauri_face', SCREAM, 155.6, depth='flat', transition='cut', firelight=.1,
         camera=cam((0, {'zoom': 1.15}), (.5, {'zoom': 1.45, 'y': .48}), (4, {'zoom': 1.6, 'y': .5})), handheld=4),
    # the scream carries over the sleeping village: rise up and out
    shot('p2_32_aerial', 155.6, ENDC, depth='radial', transition='dip',
         camera=cam((0, {'zoom': 2.2, 'x': .5, 'y': .52}), (ENDC-155.6, {'zoom': 1.0, 'x': .5, 'y': .5, 'roll': 4})),
         parallax={'dolly': .3}, fade=[0, 1.8]),
    shot('output/andha-kuan-part2-endcard.jpg', ENDC, END, depth='flat', clean=True, transition='cut',
         camera=cam((0, {'zoom': 1.0}), (END-ENDC, {'zoom': 1.03})), fade=[.4, 0]),
]
for s in shots:                       # rain only where the voiceover has rain/wind: S4 and earlier memory scenes stay dry
    s.setdefault('tint', COLD)
for s in shots:
    if s['image'].startswith(F) and any(k in s['image'] for k in ('26_', '27_', '28_', '29_', '30_', '31_')):
        s['tint'] = RED

subs = []
for ln in open(P/'part2_subs.txt', encoding='utf-8'):
    a, b, txt, *fl = ln.rstrip('\n').split('\t'); d = {'start': float(a), 'end': float(b), 'text': txt}
    if fl:
        d['color'] = [255, 222, 150]
        if fl[0][1:]: d['size'] = int(fl[0][1:])
    subs.append(d)

spec = {
    'audio': 'output/andha-kuan-part2.wav', 'end': END, 'crossfade': .5,
    'headlines': [{'start': .2, 'end': 3.0, 'text': 'Part 2'}, {'start': 41.2, 'end': 43.8, 'text': 'Kaun?', 'size': 120},
                  {'start': 83.6, 'end': 86.2, 'text': 'Ek mahina baad'}, {'start': 89.1, 'end': 91.5, 'text': 'Amavasya'}],
    'lightning': [{'t': 83.62, 'strength': .4}],
    'shakes': [{'t': 4.35, 'amp': 6, 'dur': .8}, {'t': 37.6, 'amp': 8, 'dur': 1.0},
               {'t': 91.38, 'amp': 7}, {'t': 92.18, 'amp': 6}, {'t': 93.08, 'amp': 5},
               {'t': 128.28, 'amp': 12, 'dur': 1.4}, {'t': HIT, 'amp': 22, 'dur': .9}, {'t': SCREAM, 'amp': 18, 'dur': 1.2}],
    'pulses': [{'t': t, 'amt': .018} for t in (118.6, 119.3, 120.0, 120.7)] +
              [{'t': 143.1 + x, 'amt': .012 + .004*i} for i, x in enumerate((0, .9, 1.7, 2.4, 3.0, 3.5, 4.0, 4.4, 4.8, 5.15, 5.5, 5.8, 6.1, 6.4, 6.7, 7.0))] +
              [{'t': HIT, 'amt': .08, 'dur': .7}],
    'shots': shots, 'subs': subs,
}
json.dump(spec, open(P/'part2.json', 'w'), indent=1)
print('shots', len(shots), 'subs', len(subs), 'end', END)
