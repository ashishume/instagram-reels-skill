CUT = [('s1_dark_1', 8, 31, .9), ('s2_scared_1', 5, 27, .8), ('s3_paw_1', 10, 38, .9), ('s4_shadow_1', 14, 36, .8), ('s5_peek_1', 8, 26, .8),
       ('s6_kitten_2', -7, 51, [(0, 1), (24, 1), (31, 5)]), ('s5_peek_1', 46, 26, .7), ('s8_cuddle_1', 26, 28, .7), ('s9_dark_1', 22, 33, .45)]
R = sum(c[2] for c in CUT[:5]); E = sum(c[2] for c in CUT[:8]); T = sum(c[2] for c in CUT)
TUNES = [('music_a_1', 0, 0, R + 3, .7, .05, .12), ('music_b_1', 2.25, R + 47, E + 4, .7, .2, .5)]
