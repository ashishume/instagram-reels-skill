"""Builds scenes/part3.json for animate.py: shots, camera moves, overlay effects and subtitles for Andha Kuan Part 3.
Times are on the final audio timeline (output/andha-kuan-part3.wav; marks from audio/p3/segments.json).
No warping effects (sway, breathe, ripple) in this part: the paintings stay undistorted, and the motion comes from
the camera, parallax and things drawn over them (fire, smoke, embers, dust, fog, lamp flicker, old-film grain).
Run: python scenes/build_part3.py, then python animate.py scenes/part3.json --out output/andha-kuan-part3-video.mp4
"""
import json
from pathlib import Path
P = Path(__file__).resolve().parent
F = 'frames/p3/'
seg = json.load(open(P.parent/'audio/p3/segments.json'))
M, END = seg['marks'], seg['end']
HIT1, HIT2, HIT3, SHAWL, SHOUT = M['hit1'], M['hit2'], M['hit3'], M['shawl'], M['shout']

RED = [.55, .62, 1.15]                  # BGR: the chamber's diya red
EMBER = [.3, .6, 1.0]                   # BGR orange
VIOLET = [.95, .55, .85]                # BGR violet dhatura smoke
RUST = [.6, .7, 1.12]                   # rust-red eclipse night
DAWN = [1.02, 1.0, .97]
WARM = [.92, .98, 1.05]
CHAMBER = dict(firelight=.06, motes={'count': 40, 'speed': -22, 'drift': 10, 'size': 2, 'amount': .35, 'color': EMBER})
PAST = dict(oldfilm=True, motes={'count': 30, 'speed': 8, 'drift': 25, 'size': 2, 'amount': .25, 'color': [.7, .85, 1.0]})

def shot(img, a, b, **k): return dict(image=img if '/' in img else F+img+'.png', start=a, end=b, **k)
def cam(*keys): return {'keys': [[t, v] for t, v in keys]}
def z(a, b, d, **e):                     # simple push/pull: zoom a -> b over d seconds, optional x/y targets
    k0 = {'zoom': a, **{x: v[0] for x, v in e.items()}}; k1 = {'zoom': b, **{x: v[1] for x, v in e.items()}}
    return cam((0, k0), (d, k1))

shots = [
    # ---- S1 CHEHRA: Part 2's last frame, then the face ----
    shot('frames/p2/p2_29_turn.png', 0.0, 1.65, depth='flat', tint=RED, **CHAMBER, camera=z(1.3, 1.5, 1.65, y=(.4, .35))),
    shot('p3_01_face', 1.65, 5.5, depth='flat', transition='cut', tint=RED, **CHAMBER,
         camera=cam((0, {'zoom': 1.0, 'y': .45}), (2.8, {'zoom': 1.32, 'y': .38}), (3.85, {'zoom': 1.4, 'y': .36})),
         lights=[{'x': .06, 'y': .3, 'radius': 60, 'strength': .4}, {'x': .94, 'y': .23, 'radius': 60, 'strength': .4}]),
    shot('p3_02_lower', 5.5, 10.0, depth='flat', tint=RED, **CHAMBER, camera=z(1.25, 1.05, 4.5, y=(.4, .45))),
    shot('frames/p2/p2_32_aerial.png', 10.0, 13.5, depth='radial', parallax={'dolly': .3},
         camera=z(1.0, 1.25, 3.5), fog={'from': .3, 'amount': .2, 'speed': 15}),
    shot('p3_03_gauri_wall', 13.5, 15.7, depth='flat', transition='cut', tint=RED, **CHAMBER, handheld=2.5,
         camera=z(1.1, 1.3, 2.2, y=(.45, .38))),
    # ---- S2 TEEN TASVEEREIN ----
    shot('p3_05_photos', 15.7, 18.8, depth='flat', tint=RED, **CHAMBER, camera=z(1.35, 1.05, 3.1)),
    shot('p3_06_chappals', 18.8, 24.0, depth='ground', tint=RED, **CHAMBER, parallax={'dolly': .4, 'pan': [-60, 0]},
         camera=cam((0, {'zoom': 1.1, 'x': .3, 'y': .6}), (5.2, {'zoom': 1.3, 'x': .7, 'y': .5}))),   # track along the row
    shot('p3_07_bittu', 24.0, 31.6, depth='ground', tint=RED, **CHAMBER, parallax={'dolly': .3},
         camera=z(1.0, 1.4, 7.6, y=(.5, .58))),
    shot('p3_08_pandit_photos', 31.6, 34.6, depth='flat', tint=RED, **CHAMBER, camera=z(1.05, 1.25, 3.0, x=(.5, .58))),
    shot('p3_05_photos', 34.6, 40.0, depth='flat', tint=RED, **CHAMBER,                       # Kamla, Shiv ... meri Uma
         camera=cam((0, {'zoom': 1.5, 'x': .25, 'y': .45}), (1.2, {'zoom': 1.5, 'x': .5, 'y': .45}), (3.2, {'zoom': 1.7, 'x': .78, 'y': .45}), (5.4, {'zoom': 1.2, 'x': .5, 'y': .5}))),
    # ---- S3 KAMLA (flashback, 40 years ago) ----
    shot('p3_09_couple', 40.0, 45.3, depth='ground', transition='dip', **PAST, parallax={'dolly': .3}, camera=z(1.0, 1.25, 5.3, y=(.5, .45))),
    shot('p3_10_herbs', 45.3, 50.4, depth='flat', **PAST, camera=z(1.3, 1.05, 5.1, y=(.55, .5)),
         smoke={'x': .5, 'width': .2, 'base': .75, 'amount': .12, 'speed': 40, 'color': [.85, .9, .9]}),
    shot('p3_13_kids', 50.4, 52.4, depth='ground', **PAST, parallax={'dolly': .4, 'pan': [50, 0]}, camera=z(1.05, 1.2, 2.0)),
    shot('p3_11_mothers', 52.4, 56.4, depth='ground', **PAST, parallax={'dolly': .3}, camera=z(1.0, 1.3, 4.0, x=(.45, .55))),
    shot('p3_12_lullaby', 56.4, 62.9, depth='flat', **PAST, camera=z(1.05, 1.4, 6.5, y=(.5, .42)),
         lights=[{'x': .8, 'y': .6, 'radius': 80, 'strength': .35}]),
    # ---- S4 BUKHAAR ----
    shot('p3_14_cart', 62.9, 66.0, depth='ground', **PAST, parallax={'dolly': .3, 'pan': [-40, 0]}, camera=z(1.2, 1.0, 3.1)),
    shot('p3_15_fever', 66.0, 68.0, depth='ground', **PAST, parallax={'dolly': .3}, camera=z(1.0, 1.15, 2.0),
         smoke={'x': .7, 'width': .3, 'base': .45, 'amount': .25, 'speed': 35, 'color': [.75, .75, .75]}),
    shot('p3_16_sardar', 68.0, 71.1, depth='ground', **PAST, camera=z(1.05, 1.3, 3.1, y=(.5, .45))),
    shot('p3_17_whisper', 71.1, 74.5, depth='ground', **PAST, camera=z(1.0, 1.25, 3.4, x=(.5, .45))),
    shot('p3_18_point', 74.5, 78.2, depth='flat', **PAST, handheld=3, camera=z(1.05, 1.45, 3.7, y=(.5, .42))),
    # ---- S5 WOH RAAT ----
    shot('p3_19_eclipse', 78.2, 80.7, depth='ground', transition='dip', tint=RUST, parallax={'dolly': .3}, camera=z(1.0, 1.2, 2.5),
         fog={'from': .5, 'amount': .2, 'speed': 20, 'color': [.4, .45, .8]}),
    shot('p3_20_torches', 80.7, 86.4, depth='ground', tint=RUST, handheld=2, parallax={'dolly': .35}, firelight=.08,
         camera=z(1.0, 1.35, 5.7), motes={'count': 70, 'speed': -60, 'drift': 25, 'size': 2, 'amount': .5, 'color': EMBER}),
    shot('p3_21_door', 86.4, 92.8, depth='flat', tint=RUST, firelight=.1, camera=z(1.05, 1.35, 6.4, y=(.5, .42)),
         motes={'count': 40, 'speed': -50, 'drift': 25, 'size': 2, 'amount': .4, 'color': EMBER}),
    shot('p3_22_rim', 92.8, 98.5, depth='ground', tint=RUST, firelight=.08, parallax={'dolly': .35}, camera=z(1.0, 1.4, 5.7),
         smoke={'x': .5, 'width': .45, 'base': .9, 'amount': .2, 'speed': 45, 'color': [.5, .5, .55]},
         motes={'count': 50, 'speed': -45, 'drift': 20, 'size': 2, 'amount': .4, 'color': EMBER}),
    shot('p3_24_boarded', 98.5, 103.9, depth='ground', transition='cut', tint=RUST, parallax={'dolly': .3}, camera=z(1.3, 1.05, 5.4),
         smoke={'x': .5, 'width': .4, 'base': 1.0, 'amount': .15, 'speed': 30, 'color': [.5, .5, .55]}),
    shot('p3_25_ears', 103.9, 109.6, depth='flat', camera=z(1.05, 1.3, 5.7), lights=[{'x': .2, 'y': .7, 'radius': 70, 'strength': .3}]),
    # ---- S6 ANDHA KUAN ----
    shot('p3_26_uproot', 109.6, 115.2, depth='ground', transition='dip', **PAST, parallax={'dolly': .3}, camera=z(1.0, 1.3, 5.6),
         smoke={'x': .55, 'width': .3, 'base': .5, 'amount': .3, 'speed': 60, 'color': [.7, .7, .7]},
         flames=[{'x': .53, 'y': .5, 'w': .16, 'h': .12, 'amount': .6}]),
    shot('frames/p1/s01_well.png', 115.2, 116.9, depth='ground', transition='cut', parallax={'dolly': .4}, camera=z(1.3, 1.5, 1.7),
         fog={'from': .5, 'amount': .2, 'speed': 25}),
    shot('p3_27_return', 116.9, 120.1, depth='ground', **PAST, parallax={'dolly': .3}, camera=z(1.0, 1.25, 3.2)),
    shot('p3_28_told', 120.1, 123.0, depth='flat', **PAST, camera=z(1.1, 1.3, 2.9, x=(.45, .6))),
    shot('p3_29_doll', 123.0, 126.4, depth='flat', **PAST, camera=z(1.35, 1.05, 3.4)),
    shot('frames/p1/s05a_puja.png', 126.4, 130.6, depth='ground', transition='dip', parallax={'dolly': .3}, camera=z(1.0, 1.25, 4.2), firelight=.05),
    # ---- S7 SACH ----
    shot('p3_31_deathbed', 130.6, 137.4, depth='flat', transition='dip', camera=z(1.0, 1.15, 6.8), firelight=.05),
    shot('p3_31_deathbed', 137.4, 143.3, depth='flat', transition='cut', firelight=.06,
         camera=cam((0, {'zoom': 1.45, 'x': .45, 'y': .5}), (5.9, {'zoom': 1.65, 'x': .45, 'y': .48}))),   # close on her whisper
    shot('p3_32_lamp', 143.3, 150.9, depth='flat', camera=z(1.05, 1.45, 7.6, y=(.5, .4)), firelight=.08),
    shot('p3_33_smile', 150.9, 154.9, depth='flat', transition='cut', camera=z(1.2, 1.5, 4.0, y=(.45, .42))),
    # ---- S8 BADLA ----
    shot('p3_34_dig', 154.9, 158.0, depth='radial', transition='dip', parallax={'dolly': .3}, camera=z(1.0, 1.25, 3.1),
         motes={'count': 60, 'speed': 35, 'drift': 10, 'size': 2, 'amount': .35}, firelight=.05),
    shot('p3_35_bundles', 158.0, 160.4, depth='flat', tint=RED, firelight=.05, camera=z(1.05, 1.25, 2.4)),
    shot('p3_36_grind', 160.4, 164.9, depth='flat', camera=z(1.3, 1.05, 4.5), firelight=.05),
    shot('p3_37_oil', 164.9, 167.7, depth='flat', camera=z(1.05, 1.35, 2.8, y=(.55, .45)),
         smoke={'x': .5, 'width': .22, 'base': .7, 'amount': .45, 'speed': 70, 'color': VIOLET}),
    shot('p3_38_realise', 167.7, 172.7, depth='flat', tint=RED, firelight=.05, camera=z(1.05, 1.45, 5.0, y=(.5, .42)),
         smoke={'x': .35, 'width': .3, 'base': 1.0, 'amount': .3, 'speed': 50, 'color': VIOLET}),
    shot('p3_39_camphor', 172.7, 180.5, depth='flat', camera=z(1.05, 1.35, 7.8), firelight=.04,
         smoke={'x': .5, 'width': .3, 'base': .8, 'amount': .15, 'speed': 30, 'color': [.9, .9, .9]}),
    # ---- S9 IKKEESVAAN ----
    shot('p3_40_kneel', 180.5, 184.2, depth='flat', transition='dip', tint=RED, **CHAMBER, camera=z(1.05, 1.25, 3.7)),
    shot('p3_06_chappals', 184.2, 188.2, depth='ground', tint=RED, **CHAMBER, parallax={'dolly': .4, 'pan': [60, 0]},
         camera=cam((0, {'zoom': 1.3, 'x': .7, 'y': .5}), (4.0, {'zoom': 1.05, 'x': .4, 'y': .55}))),
    shot('p3_41_gauri', 188.2, 196.0, depth='flat', transition='cut', tint=RED, **CHAMBER, handheld=3, camera=z(1.05, 1.4, 7.8, y=(.45, .4))),
    shot('p3_02_lower', 196.0, 200.4, depth='flat', transition='cut', tint=RED, **CHAMBER, camera=z(1.5, 1.7, 4.4, y=(.33, .32))),
    shot('p3_40_kneel', 200.4, 202.5, depth='flat', tint=RED, **CHAMBER, camera=z(1.2, 1.35, 2.1, x=(.5, .55))),
    shot('p3_42_chhutki', 202.5, 205.8, depth='flat', tint=RED, **CHAMBER, camera=z(1.05, 1.3, 3.3)),
    shot('p3_43_lastdiyas', 205.8, 210.2, depth='ground', tint=RED, **CHAMBER, parallax={'dolly': .4}, camera=z(1.0, 1.35, 4.4)),
    # ---- S10 GRAHAN ----
    shot('p3_44_copper', 210.2, 212.8, depth='ground', transition='dip', tint=RUST, parallax={'dolly': .3}, camera=z(1.0, 1.2, 2.6),
         fog={'from': .5, 'amount': .2, 'speed': 25, 'color': [.4, .45, .8]}),
    shot('p3_45_havan', 212.8, 217.6, depth='flat', tint=RED, **CHAMBER, camera=z(1.0, 1.3, 4.8),
         smoke={'x': .58, 'width': .3, 'base': .75, 'amount': .45, 'speed': 80, 'color': VIOLET},
         flames=[{'x': .5, 'y': .8, 'w': .4, 'h': .2, 'amount': .7}]),
    shot('p3_46_tie', 217.6, 220.0, depth='flat', transition='cut', tint=RED, **CHAMBER, camera=z(1.1, 1.35, 2.4, y=(.45, .4)),
         smoke={'x': .5, 'width': .5, 'base': 1.0, 'amount': .3, 'speed': 60, 'color': VIOLET}),
    shot('p3_47_rip', 220.0, 225.3, depth='flat', transition='cut', tint=RED, **CHAMBER, handheld=3,
         camera=cam((0, {'zoom': 1.15}), (SHAWL-220.0, {'zoom': 1.2}), (SHAWL-220.0+.35, {'zoom': 1.4, 'y': .42}), (5.3, {'zoom': 1.5, 'y': .4})),
         smoke={'x': .4, 'width': .5, 'base': 1.0, 'amount': .3, 'speed': 60, 'color': VIOLET}),
    shot('p3_48_push', 225.3, HIT3, depth='flat', transition='cut', tint=RED, **CHAMBER, handheld=4,
         camera=cam((0, {'zoom': 1.1}), (SHOUT-225.3, {'zoom': 1.2}), (HIT3-225.3, {'zoom': 1.45, 'y': .45})),
         smoke={'x': .5, 'width': .5, 'base': 1.0, 'amount': .3, 'speed': 70, 'color': VIOLET}),
    shot('p3_49_fire', HIT3, 241.4, depth='flat', transition='cut', firelight=.14, camera=z(1.2, 1.05, 241.4-HIT3),
         motes={'count': 110, 'speed': -120, 'drift': 30, 'size': 3, 'amount': .7, 'color': EMBER},
         smoke={'x': .5, 'width': .45, 'base': .6, 'amount': .3, 'speed': 90, 'color': [.45, .45, .5]},
         flames=[{'x': .5, 'y': .82, 'w': .6, 'h': .5, 'amount': .8, 'speed': 520}]),
    shot('p3_50_shapes', 241.4, 252.3, depth='flat', transition='dip', firelight=.1, camera=z(1.0, 1.3, 10.9),
         motes={'count': 80, 'speed': -70, 'drift': 30, 'size': 3, 'amount': .5, 'color': EMBER},
         flames=[{'x': .5, 'y': 1.02, 'w': 1.1, 'h': .3, 'amount': .5}]),
    shot('p3_49_fire', 252.3, 255.2, depth='flat', firelight=.15, camera=z(1.5, 2.2, 2.9), fade=[0, 1.2],
         motes={'count': 140, 'speed': -160, 'drift': 30, 'size': 3, 'amount': .8, 'color': EMBER},
         flames=[{'x': .5, 'y': .82, 'w': .6, 'h': .5, 'amount': .9, 'speed': 600}]),
    # ---- S11 SUBAH ----
    shot('p3_51_run', 255.2, 258.3, depth='radial', transition='cut', handheld=4, parallax={'dolly': .3}, firelight=.1,
         camera=z(1.0, 1.25, 3.1), motes={'count': 60, 'speed': -90, 'drift': 20, 'size': 2, 'amount': .5, 'color': EMBER}),
    shot('p3_52_collapse', 258.3, 260.0, depth='flat', transition='cut', handheld=6, camera=z(1.1, 1.3, 1.7),
         motes={'count': 140, 'speed': 260, 'drift': 10, 'size': 3, 'amount': .55, 'color': [.55, .6, .65]}),
    shot('p3_53_ash', 260.0, 265.0, depth='radial', transition='dip', tint=DAWN, parallax={'dolly': .25}, camera=z(1.0, 1.35, 5.0),
         motes={'count': 40, 'speed': 10, 'drift': 15, 'size': 2, 'amount': .3}),
    shot('p3_54_home', 265.0, 268.2, depth='flat', tint=WARM, camera=z(1.05, 1.25, 3.2)),
    shot('p3_55_lane', 268.2, 272.8, depth='ground', tint=WARM, parallax={'dolly': .3, 'pan': [40, 0]}, camera=z(1.0, 1.2, 4.6),
         motes={'count': 30, 'speed': 10, 'drift': 30, 'size': 2, 'amount': .25, 'color': [.75, .9, 1.0]}),
    # ---- S12 ANDHE KAUN ----
    shot('p3_56_fill', 272.8, 276.8, depth='ground', transition='dip', parallax={'dolly': .3}, camera=z(1.0, 1.25, 4.0),
         motes={'count': 50, 'speed': 25, 'drift': 20, 'size': 2, 'amount': .3, 'color': [.6, .7, .8]}),
    shot('p3_57_faces', 276.8, 281.9, depth='flat', camera=cam((0, {'zoom': 1.3, 'x': .25}), (5.1, {'zoom': 1.3, 'x': .75}))),   # slow pass along the faces
    shot('p3_58_marble', 281.9, 287.0, depth='flat', tint=WARM, camera=z(1.0, 1.35, 5.1, y=(.5, .6))),
    shot('p3_59_final', 287.0, END, depth='ground', transition='dip', parallax={'dolly': .2},      # drift toward the faint mother and children under the tree
         camera=cam((0, {'zoom': 1.0, 'x': .5, 'y': .5}), (END-287.0, {'zoom': 1.35, 'x': .3, 'y': .45})),
         fog={'from': .5, 'amount': .22, 'speed': 12}, fade=[0, 2.5]),
]

subs = []
for ln in open(P/'part3_subs.txt', encoding='utf-8'):
    a, b, txt, *fl = ln.rstrip('\n').split('\t'); d = {'start': float(a), 'end': float(b), 'text': txt}
    if fl:
        d['color'] = [255, 222, 150]
        if fl[0][1:]: d['size'] = int(fl[0][1:])
    subs.append(d)

spec = {
    'audio': 'output/andha-kuan-part3.wav', 'end': END, 'crossfade': .5,
    'headlines': [{'start': .2, 'end': 3.0, 'text': 'Part 3 · Sach'}, {'start': 40.3, 'end': 43.5, 'text': '40 saal pehle'},
                  {'start': 130.8, 'end': 133.6, 'text': '8 saal pehle'}],
    'shakes': [{'t': HIT1, 'amp': 14, 'dur': .9}, {'t': HIT2, 'amp': 18, 'dur': 1.0}, {'t': HIT2+1.0, 'amp': 5}, {'t': HIT2+1.6, 'amp': 5},
               {'t': SHAWL, 'amp': 10, 'dur': .6}, {'t': SHOUT, 'amp': 8, 'dur': .5}, {'t': HIT3, 'amp': 24, 'dur': 1.2},
               {'t': 258.4, 'amp': 16, 'dur': 1.6}],
    'pulses': [{'t': HIT1, 'amt': .06, 'dur': .7}, {'t': HIT2, 'amt': .07, 'dur': .7}, {'t': HIT3, 'amt': .09, 'dur': .8}] +
              [{'t': M['gauri'] - .4 + .8*i, 'amt': .012} for i in range(8)],
    'lightning': [{'t': HIT3 + .25, 'strength': .5}],
    'shots': shots, 'subs': subs,
}
json.dump(spec, open(P/'part3.json', 'w'), indent=1)
print('shots', len(shots), 'subs', len(subs), 'end', END)
