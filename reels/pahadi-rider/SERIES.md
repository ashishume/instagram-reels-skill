# Pahadi Rider • Instagram Reels series

One old man, one old green bike, one quiet moment in the hills per reel. No voice, no text on screen, natural sound only. Each reel is 15 to 20 seconds, 9:16, and works on its own.

**Progress • 1 video built.** Statuses in order: Idea, Script draft, Video built, Uploaded. Update the table whenever one changes.

| Reel | Title | Status | The moment | Outfit |
|---|---|---|---|---|
| 01 | [Pahadi Chai](../pahadi-chai/script/SCRIPT.md) | Video built | One cup of chai at a stall above the clouds | chai |
| 02 | Pehli Barf | Idea | First snow, and a hot bowl of noodles in cold hands | snow |
| 03 | Do Cup Chai | Idea | He still orders two cups. One is for her, on the empty side of the bench | tweed |
| 04 | Christmas Eve | Idea | He brings a small pine tree to a village church | christmas |
| 05 | Baarish aur Bhutta | Idea | Waiting out the rain with roasted corn | rain |
| 06 | The Last Ferry | Idea | He and the bike cross a golden river on a wooden boat | river |
| 07 | Nayi Bike | Idea | The day he brought the bike home new, and her first ride on it | young couple |
| 08 | Laal Muffler | Idea | She ties her red scarf around his neck. Cut to today: he is still wearing it | past and chai |
| 09 | Pichhli Seat | Idea | He rides alone. In the mirror, for a moment, she is sitting behind him | chai |
| 10 | Chaar Log, Ek Bike | Idea | The whole family squeezed on the bike, then the same road with only him | past and chai |
| 11 | Video Call | Idea | His children call from abroad. He turns the phone to show them the mountains | tweed |
| 12 | Woh Jagah | Idea | He rides to her favourite view with rhododendrons, and sits beside them | chai |

Christmas Eve only works if it is posted by 24 December.

## His story

He met his wife when he was young, and the green bike was new. They loved each other very much and raised a son and a daughter in the hills. She has died. The children are married and live abroad, and they love him, but the house is quiet. He still rides to the places they went together.

- **The red scarf was hers.** In memories she wears it and he does not. Today he always wears it.
- **The bike is the same bike.** Glossy and without bags in memories; chipped, with canvas bags, today.
- **Memories look warmer:** golden, a little faded, like an old photograph. Today keeps the blue and amber look of Pahadi Chai.
- **Keep it gentle.** He misses her, but he also enjoys the view. End on warmth, not despair. Never show her illness or death.

| Person | Then | Now | Picture |
|---|---|---|---|
| Him | About 26, black hair and moustache | About 60 | `him_young`, `him_now` |
| His wife | About 24, black braid, yellow dress | Seen in memories up to about 57 | `wife_young`, `wife_old` |
| Son | 8, navy sweater | About 34, abroad | `kids`, `kids_grown` |
| Daughter | 6, red ribbons | About 31, abroad | `kids`, `kids_grown` |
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

1. Create `reels/<slug>/` with the same layout as `reels/pahadi-chai/`, and copy its `gen_frame.py`, `gen_ltx.py` and `mix.py`.
2. Write the shot list and get it approved before painting or rendering.
3. Paint one opening frame per shot with Codex. Attach `refs/him_now.png` when he is seen (and `refs/face_side.png` for close-ups), the matching family sheet for anyone else, and `refs/bike_side.png` when the bike is seen, plus the closest matching angle. In an episode's `frames/prompts.json`, list them under `_refs` as `../../pahadi-rider/refs/him_now`.
4. Compare every frame with `refs/` side by side. Repaint if the face or bike has drifted.
5. Animate with the local LTX model, check every clip, then cut and mix.

To paint another character sheet, add it to `refs/prompts.json` and run `python gen_ref.py <name>`.

## What worked in Pahadi Chai

- Riding beside him, following from behind, close side views and slow pull-backs all moved well.
- Avoid wind in close-ups: the scarf flew over his face.
- Say that he and the bike stay in the picture, or the camera drifts away from them.
- Keep him in side view when he wears the helmet. When he turned to the camera, his face changed and the beard faded.
- Two people touching or handing things over is the riskiest shot. Show hands only, or cut before contact.

## Sound

Real recordings only, and soothing: one unbroken engine take that follows the cuts, a soft breeze, birds or weather. No music unless asked.
