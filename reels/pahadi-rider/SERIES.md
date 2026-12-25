# Pahadi Rider • Instagram Reels series

One old man, one old green bike, one quiet moment in the hills per reel. No voice, no text on screen, natural sound only. Each reel is 15 to 20 seconds, or up to 30 when the story needs it, 9:16, and works on its own.

**Every story is connected.** Read [RULES.md](RULES.md) before writing a new one. The full stories are in [STORIES.md](STORIES.md).

## The list of reels

**5 of 16 built, 4 uploaded. Next to upload: 04 Laal Muffler. Next to make: Extra, Pichhli Seat.** (Updated 2026-12-24.) This is also the order to post and watch them in. Statuses: Idea, Script draft, Video built, Uploaded. Update this list whenever one changes.

He is 60 in the first reels and younger in each one after, until the day he first saw his wife. The last reel comes back to today.

| | Reel | Title | His age | What happens | Status |
|---|---|---|---|---|---|
| 1 | 01 | [Pahadi Chai](pahadi-chai/script/SCRIPT.md) | 60 | He rides alone for a cup of chai | ✅ Uploaded |
| 2 | 02 | [Do Cup Chai](do-cup-chai/script/SCRIPT.md) | 60 | He orders two cups and lays his red scarf in the empty place | ✅ Uploaded |
| 3 | Extra | [Aadhi Bench](aadhi-bench/script/SCRIPT.md) | 60 | He shares an evening chai with his wife. Slowly she fades away, and her glass is still full | ✅ Uploaded |
| 4 | 03 | [Video Call](video-call/script/SCRIPT.md) | 60 | His two small children play in front of him and slowly fade away. Then his phone rings: the same two, grown up and far away | ✅ Uploaded |
| 5 | 04 | [Laal Muffler](laal-muffler/script/SCRIPT.md) | 59 | Their last winter ride, and how he got the scarf | Video built |
| 6 | Extra | **Pichhli Seat** | 60 | He rides alone. In the mirror, for a moment, she is behind him | Idea 👉 next |
| 7 | 05 | Alvida | 50 | The day the children left home | Idea |
| 8 | 06 | Chaar Log, Ek Bike | 34 | A family picnic with four people and one bike | Idea |
| 9 | 07 | Naya Mehmaan | 26 | Bringing their first baby home | Idea |
| 10 | 08 | Nayi Bike | 25 | The new bike, and her first ride | Idea |
| 11 | 09 | Pehli Nazar | 24 | The first time he saw her | Idea |
| 12 | 10 | Woh Jagah | 60 | Back to today, under the same tree | Idea |

**Season extras.** These are set today and can go between any two reels above:

| Title | What happens | Best time to post | Outfit | Status |
|---|---|---|---|---|
| Christmas Eve | He brings a small pine tree to a village church | By 24 December only. If missed, next year | christmas | Idea |
| Pehli Barf | First snow, and a hot bowl of noodles in cold hands | December to February | snow | Idea |
| The Last Ferry | He and the bike cross a golden river on a wooden boat | Any time | river | Idea |
| Baarish aur Bhutta | Waiting out the rain with roasted corn | June to September | rain | Idea |

Outfits of the other extras: Aadhi Bench `tweed`, Pichhli Seat `chai`. Before reels 05, 06, 09 and 10 can be painted, some character pictures are still missing: see the end of [STORIES.md](STORIES.md).

## His story

He met his wife when he was young, and the green bike was new. They loved each other very much and raised a son and a daughter in the hills. She has died. The children are married and live abroad, and they love him, but the house is quiet. He still rides to the places they went together.

- **The red scarf was hers.** She gives it to him at the end of reel 04. In every earlier year she wears it and he does not. Today he always wears it, except in reel 02, where he lays it in her place on the bench, and in Aadhi Bench, where she wears it while he imagines her.
- **The bike is the same bike.** Glossy and without bags in memories; chipped, with canvas bags, today.
- **Memories look warmer:** golden, a little faded, like an old photograph. Today keeps the blue and amber look of Pahadi Chai.
- **Keep it gentle.** He misses her, but he also enjoys the view. End on warmth, not despair. Never show her illness or death.

| Person | Then | Now | Picture |
|---|---|---|---|
| Him | About 26, black hair and moustache | About 60 | `him_young`, `him_now` |
| His wife | About 24, black braid, yellow dress | Seen in memories up to about 57 | `wife_young`, `wife_old` |
| Son | 8, navy sweater | About 34, abroad | `kids`, `kids_grown` |
| Daughter | 6, red ribbons | About 32, abroad | `kids`, `kids_grown` |
| The bike | New and glossy | Chipped, with bags | `bike_new`, `bike_side` |

## What never changes

- **His face:** hair, beard, eyebrows, nose, skin and brown eyes. The exact words are in `character.json` under `face`.
- **His build:** normal and lightly fit for his age, with a flat stomach and a straight, relaxed back. Not muscular, thin or heavy. The exact words are under `build`. `refs/him_now.png` shows it. In Pahadi Chai he sits a little hunched, so do not copy that.
- **The bike:** shape, chipped green paint, round lamp, spoked wheels and canvas bags. The exact words are under `bike`.
- **His two signature things:** the red scarf and the cream helmet. They make him easy to recognise when the clothes change.
- **The painted style.**

## What changes

Jacket, sweater, trousers and shoes, one outfit per reel, listed under `outfits`. Weather, light and place change too. Keep one outfit for a whole reel.

## Making an episode

1. Answer the seven questions at the end of [RULES.md](RULES.md). Then create `reels/pahadi-rider/<slug>/` with `script/`, `frames/prompts.json`, a `clips.py` (the shots) and a `sound.py` (when each sound plays), as in `reels/pahadi-rider/do-cup-chai/`. Do not copy the tools: all reels share `gen_frame.py`, `gen_ltx.py` and `soundkit.py` in `reels/pahadi-rider/pahadi-chai/`.
2. Pick shots from [SHOTS.md](SHOTS.md), write the shot list and get it approved before painting or rendering.
3. Paint one opening frame per shot with Codex. Attach `refs/him_now.png` when he is seen (and `refs/face_side.png` for close-ups), the matching family sheet for anyone else, and `refs/bike_side.png` when the bike is seen, plus the closest matching angle. In an episode's `frames/prompts.json`, list them under `_refs` as `../../refs/him_now`.
4. Compare every frame with `refs/` side by side. Repaint if the face or bike has drifted.
5. Animate with the local LTX model, check every clip, then cut and mix.

To paint another character sheet, add it to `refs/prompts.json` and run `python gen_ref.py <name>`.

## What worked in Pahadi Chai

- Riding beside him, following from behind, close side views and slow pull-backs all moved well.
- Avoid wind in close-ups: the scarf flew over his face.
- Near a shop or a person, the bike rolls at walking speed. In Pahadi Chai it came in too fast. Start the shot close to the stall, so there is little distance left to ride, and keep the camera still. This worked in Do Cup Chai.
- Say that he and the bike stay in the picture, or the camera drifts away from them.
- Keep him in side view when he wears the helmet. When he turned to the camera, his face changed and the beard faded.
- Two people touching or handing things over is the riskiest shot. Show hands only, or cut before contact.

## Sound

Real recordings only, and soothing: one unbroken engine take that follows the cuts, a soft breeze, birds or weather. No music unless asked.
