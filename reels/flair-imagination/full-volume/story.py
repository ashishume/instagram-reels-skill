"""Full Volume: a 10-second 3D-cartoon story in an American suburb, no voice. Everything runs free on this PC.
  python story.py pictures [shot ...]      start pictures with FLUX.2 Klein, so the same boy is in each -> output/pic/<shot>.png   (shot=5 for seed 5)
  python story.py clips    [shot ...]      MiniMax H3 animates them -> output/clip/<shot>_<seed>.mp4        (shot=5 for seed 5)
  python story.py music    [seed]          one 10-second tune with H3's sound part -> output/clip/music_<seed>.mp4
"""
import json, sys, time
import shutil
from pathlib import Path
P = Path(__file__).resolve().parent; OUT = P / 'output'
for d in ('pic', 'clip'): (OUT / d).mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(P.parent / 'boy-walking-music')); import make as mk
gs, h3 = mk.gs, mk.h3; W, H = 768, 1344
BOY = P.parent / 'boy-walking-music/output/picture_11.png'

LOOK = 'Stylized 3D animated feature film look, exaggerated appealing proportions, large expressive eyes, smooth stylized skin, warm sunny light, soft background blur, high-end 3D render, vertical frame. No text, no letters, no logos. '
PLACE = 'a sunny American suburban street with green lawns, white picket fences, wooden houses with front porches, a curbside mailbox on a post and big maple trees'
BOYT = 'the same boy as in the reference picture, same face, curly black hair, orange headphones, yellow hoodie, blue jeans, white sneakers and backpack'
CROWD = ('a small grandma with white hair in a bun, round glasses, a lilac cardigan and a wooden cane; a tall thin mail carrier man in a plain light blue shirt and dark blue shorts with a satchel; '
         'a chubby ice cream man in a white uniform, white paper hat and red bow tie; a golden retriever')
TRUCK = 'a pink and white ice cream truck with one huge silver horn loudspeaker on its roof'

S3 = f'The same street and the same boy walking towards the camera in front, full body, eyes closed, smiling, noticing nothing. Close behind him four others dance wildly in a line across the street, knees up, arms in the air, the grandma holds her cane high in her raised hand: {CROWD}, who stands dancing on its hind legs. {TRUCK} is parked behind them. Exactly one boy, one grandma, one mail carrier, one ice cream man and one dog.'
PIC = {   # name: (reference pictures, words)
 's1_walk': ([BOY], f'{BOYT} walks towards the camera in the middle of {PLACE}. Full body, mid-stride, eyes closed in joy, big smile, lost in his music. The street behind him is empty and quiet, only {TRUCK} is parked far behind on the left.'),
 's3_raw': (['s1_walk'], S3), 's3_dance': (['s3_raw'], 'The same picture, everything unchanged. Only remove the brown wooden cane that stands on the ground beside the grandma. She keeps only the cane in her raised hand.'),
 's2_raw': (['s3_dance'], 'The same golden retriever alone, close-up, lying on the wooden front porch of an American house, chin on its paws, one ear lifted, one eye just opening, sleepy and curious. Beside it on the porch steps the feet of the grandma in a rocking chair with her wooden cane. Sunny lawn, white picket fence and curbside mailbox behind.'),
 's2_dog': (['s2_raw'], 'The same picture, same dog, same porch. Only remove the old woman completely, also her hands, legs and shoes: the wooden rocking chair is empty, tilted back a little.'),
 's4_raw': (['s3_dance'], 'Remove the boy in the yellow hoodie completely, he is not in the picture. Only four remain on the same street, closer to the camera, side by side, all facing the camera and dancing wildly with knees up and arms in the air: the same grandma holding her cane, the same mail carrier, the same ice cream man and the same golden retriever on its hind legs. The same ice cream truck with the horn loudspeaker behind them.'),
 's4_turn': (['s4_raw'], 'The same picture. Only the right half changes: the second mail carrier, the one next to the dog, is gone, and so is the man half hidden behind him. In their place stands one chubby ice cream man, fully visible: white short-sleeved shirt, white trousers, white paper hat, red bow tie, round belly, dancing with arms in the air. From left to right exactly four: grandma, one mail carrier in blue, one ice cream man in white, one golden retriever.'),
 's4_frozen': (['s4_turn'], 'The same picture, same camera, same four in the same places. They have stopped dancing and stand still, feet on the ground, arms down, pretending that nothing happened: the grandma looks up at the sky, hands folded; the mail carrier reads a blank white envelope; the ice cream man has his hands behind his back and looks away to the side, lips pursed, whistling; the golden retriever sits on the ground and looks away.'),
 's0_hook': (['s6_truck'], 'Only the same small grandma, nobody else: no boy, no dog, no truck. She sleeps deeply in a wooden rocking chair on the front porch of an American house, seen from the front, full body: eyes closed behind her round glasses, mouth a little open, head tilted to one side, white hair in a bun, lilac cardigan, grey trousers, brown shoes, hands folded in her lap. White porch railing, flower pots, a sunny lawn and a white picket fence behind.'),
 's5_lift': (['s1_walk'], 'Close-up of the same boy from the chest up on the same American street, eyes wide open and confused, eyebrows raised, both orange headphone cups still on his ears, one hand touching the left cup. Blurred lawns and porches behind him.'),
 's6_raw': (['s3_dance'], 'Low angle: the same pink and white ice cream truck, its huge silver horn loudspeaker on the roof fills the top of the picture against the blue sky. In front of the truck the same grandma grins cheekily and points one thumb up, next to her the same boy with his orange headphones around his neck, cheeks red with embarrassment, shy smile. The golden retriever sits between them, tongue out.'),
 's6_truck': (['s6_raw'], 'The same picture, everything unchanged. Only change the boy: remove the headphones from his head and ear, his hair and ears are free. He keeps only the one pair of orange headphones hanging around his neck. His cheeks are red, he smiles shyly.'),
}
KEEP = 'Stylized 3D animated feature film, exactly the look of the first picture from the first to the last frame. One continuous shot, no cuts, no text. Everybody keeps exactly the same face and clothes, nobody new appears. '
Q = ' Audio: only {}. No music, no speech, no singing, no voice.'
CLIP = {   # name: (frames, last picture, words). 24 frames a second; H3 takes 17 x n + 5 frames
 's0_hook': (56, None, 'In the first moment the grandma snores peacefully. Then a beat hits: her eyes pop wide open, the rocking chair jolts, and she springs up out of it onto her feet with a big cheeky grin and dances with wild energy, hips swinging, fists pumping, knees up, exactly on the beat. The empty chair rocks behind her. Funny, snappy, exaggerated cartoon timing. The camera makes a quick little push towards her.' + Q.format('one short snore, a wooden chair creaking, shoes tapping on wood in rhythm')),
 's1_walk': (56, None, 'The boy walks towards the camera with a bouncy, dancing walk: clear full steps, heels landing, knees bending, shoulders and arms swinging, head nodding to the beat of his music, eyes closed, smiling. Curls, hoodie strings and backpack bounce. The camera glides backwards in front of him at his speed. Leaf shadows slide over him.' + Q.format('light sneaker footsteps, a few birds')),
 's2_dog': (56, None, 'The empty rocking chair rocks back and forth, nobody sits in it. The golden retriever lifts its head from its paws, looks surprised, then nods its head up and down to a beat, happier and happier, mouth open, tail wagging. It stays the same golden retriever: its long, soft, floppy ears always hang down beside its head and flap with every nod, they never stand up and never become pointed. The camera moves slowly closer.' + Q.format('a tail tapping on wood in rhythm, a creaking rocking chair, birds')),
 's3_dance': (73, None, 'The boy walks forward with bouncy steps, eyes closed, noticing nothing. Behind him everybody dances with full energy: the grandma swings her cane and hips, the mail carrier waves his long arms, the ice cream man spins his belly and shakes his hips, the dog hops on its hind legs. All on the same beat. At the very end the boy opens his eyes, stops and starts to look over his shoulder. The camera glides backwards in front of them.' + Q.format('rhythmic footsteps, claps in time, a happy bark')),
 's4_turn': (56, None, 'The four dance wildly for a moment, then all four notice that they are being watched and freeze at the same instant and quickly act innocent: the grandma leans on her cane and looks up at the sky, the mail carrier pulls out an envelope and reads it, the ice cream man puts his hands behind his back and looks away, the dog sits down and looks away. Then they hold still, only their eyes glance guiltily at the camera. The camera stays still.' + Q.format('shuffling feet that stop suddenly, then a single cricket')),
 's5_lift': (56, None, 'The boy looks confused, slowly pulls one orange headphone cup away from his ear, holds it, tilts his head and listens. His eyes go wide in shock as he understands, his cheeks turn red, and he slowly looks up over the camera. The camera moves slowly closer.' + Q.format('soft rustle of cloth, birds')),
 's6_truck': (73, None, 'The big horn loudspeaker on the roof thumps and shakes on every beat, the whole truck bounces on its wheels. The grandma grins, jerks her thumb upwards to ask for more volume and starts dancing with her hips and shoulders. The boy covers his red face with one hand, laughs, then dances with her. The dog bounces and wags its tail. The camera slowly rises towards the loudspeaker.' + Q.format('the creaking of a bouncing truck, claps in time, a happy bark')),
}

def klein(refs, words, seed, name):
    n = lambda c, **i: {'class_type': c, 'inputs': i}
    g = dict(u=n('UNETLoader', unet_name='flux-2-klein-4b.safetensors', weight_dtype='default'), te=n('CLIPLoader', clip_name='qwen_3_4b_fp4_flux2.safetensors', type='flux2', device='default'),
             v=n('VAELoader', vae_name='flux2-vae.safetensors'), p=n('CLIPTextEncode', clip=['te', 0], text=words), z=n('EmptyFlux2LatentImage', width=W, height=H, batch_size=1))
    c = ['p', 0]
    for k, f in enumerate(refs):
        q = OUT / 'pic' / f'{f}.png' if isinstance(f, str) else f; shutil.copyfile(q, h3.C / 'input' / f'full_volume_{q.stem}.png')
        g[f'i{k}'] = n('LoadImage', image=f'full_volume_{q.stem}.png'); g[f's{k}'] = n('ImageScaleToTotalPixels', image=[f'i{k}', 0], upscale_method='lanczos', megapixels=1.0, resolution_steps=16)
        g[f'e{k}'] = n('VAEEncode', pixels=[f's{k}', 0], vae=['v', 0]); g[f'r{k}'] = n('ReferenceLatent', conditioning=c, latent=[f'e{k}', 0]); c = [f'r{k}', 0]
    g.update(gd=n('BasicGuider', model=['u', 0], conditioning=c), no=n('RandomNoise', noise_seed=seed), sm=n('KSamplerSelect', sampler_name='euler'), sg=n('Flux2Scheduler', steps=4, width=W, height=H),
             s=n('SamplerCustomAdvanced', noise=['no', 0], guider=['gd', 0], sampler=['sm', 0], sigmas=['sg', 0], latent_image=['z', 0]), d=n('VAEDecode', samples=['s', 0], vae=['v', 0]),
             save=n('SaveImage', images=['d', 0], filename_prefix=f'full_volume/{name}'))
    return g

if __name__ == '__main__':
    what, names = sys.argv[1], [a.partition('=') for a in sys.argv[2:]]; mine = mk.comfy()
    try:
        if what == 'pictures':
            for n, _, s in names or [(k, '', '') for k in PIC]:
                refs, words = PIC[n]; print(n, end=' ', flush=True); shutil.copyfile(mk.go(klein(refs, LOOK + words, int(s or 1), n), 'save'), OUT / f'pic/{n}.png')
        elif what == 'clips':
            h3.F = OUT / 'pic'
            for n, _, s in names or [(k, '', '') for k in CLIP]:
                L, last, words = CLIP[n]; s = int(s or 1); g = h3.graph('x', dict(first=f'{n}.png', last=last and f'{last}.png', prompt=KEEP + words, length=L, seed=s, size=[576, 1024])); g['save']['inputs']['filename_prefix'] = f'full_volume/{n}_{s}'
                print(n, s, end=' ', flush=True); shutil.copyfile(mk.go(g, 'save'), OUT / f'clip/{n}_{s}.mp4'); time.sleep(8)
        else:
            s = int(names[0][0]) if names else 1; h3.F = OUT / 'pic'
            g = h3.graph('x', dict(first='s6_truck.png', size=[256, 448], length=260, seed=s, prompt='A loudspeaker on an ice cream truck thumps to the music. Audio: only music, studio quality: a happy, catchy instrumental funk groove, 112 beats a minute, slap bass, tight drums, hand claps, bright brass stabs, steady from the first to the last second. No voice, no singing, no speech, no noise.'))
            g['save']['inputs']['filename_prefix'] = f'full_volume/music_{s}'; print('music', s, end=' ', flush=True); shutil.copyfile(mk.go(g, 'save'), OUT / f'clip/music_{s}.mp4')
    finally:
        if mine: mine.terminate(); mine.wait()
