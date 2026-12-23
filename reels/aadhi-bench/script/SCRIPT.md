# Aadhi Bench — Reel script (video built 2026-12-23)

**The idea:** an old couple shares an evening chai. Slowly she fades away, and her glass is still full. She was never there.

Part of [Pahadi Rider](../../pahadi-rider/SERIES.md) · he is 60, today, imagining her beside him
Follows: [Do Cup Chai](../../do-cup-chai/script/SCRIPT.md). Same tea house, same lake, same bench, now at sunset
Style: the Pahadi Rider painted style. Warm gold while she is there, cooler and quieter once she is gone
Format: 9:16 vertical · 1080x1920 · 24 fps · 25 s
Sound: natural only. No voice, no music
Text: none on screen
His outfit: `tweed`. Her outfit: as in `refs/wife_old`: maroon saree, cream cardigan, red scarf

**The bench:** he always sits on the left as seen from behind, her place is on the right. **From the front this is mirrored:** he is on the right of the picture, she is on the left. The tea house is behind him on the right and the big birch behind her on the left. Her glass stands on her outer side, near the end of the bench, exactly where it stood in Do Cup Chai.

**The sun:** in Do Cup Chai it *rises* over the peaks beyond the lake, so it cannot set there. Here it sets on the opposite side, behind the tea house. From the front it glows low behind the two of them. From behind it is never in the picture: it lights up the peaks and the lake.

## 1 — Together · 0–2 s
Side view, near. The two of them ride along the lake in golden light. She sits behind him with her arms around his waist, her red scarf flying, smiling with her cheek near his shoulder. She sits sideways, as one does in a saree. He wears the cream helmet and no scarf.
Camera: travels beside them at the same speed. Sound: engine, soft wind.
Viewer thinks: what a sweet old couple.

## 2 — Evening chai · 2–4.3 s · The Front Frame
From the front. They sit side by side on the bench, close together, the tea house and golden birches behind them. Both hold a glass of chai. She laughs, and he looks at her and smiles. His phone lies dark on the bench, on his outer side.
Camera: still. Sound: birds, her soft laugh.

## 3 — Her · 4.3–6.6 s
Close on her. She holds the glass in both hands, takes a small sip, lowers it and looks at him with warm eyes and dimples. Low sunlight from behind glows in her silver hair.
Camera: very slow push in. Sound: birds, breeze.

## 4 — Him, looking at her · 6.6–8.1 s
Close on him. He looks at her as if she were the only thing in the world. Then he closes his eyes, still smiling.
Camera: still. Sound: her laugh once more, very soft.

## 5 — She fades · 8.1–12.6 s · The Front Frame
The same picture as shot 2. For one second she is simply there, her glass standing beside her on the bench. **Then, very slowly, she fades.** Her red scarf appears around his neck. She grows thin like a memory, from the hem of her saree upwards, and her smiling face is the last thing to go. It takes more than three seconds. He never stops looking at her, still smiling, and leans a little towards her as she goes. Her glass stands exactly where it was, full to the top. The light turns cooler.
Camera: completely still. Sound: the birds grow quiet as slowly as she does. Her laugh once, far away. Then only wind.
**This is the shot the reel is made for.**

## 6 — He is alone · 12.6–15.9 s
The picture melts into a close-up of his face, very near, in the red scarf. His eyes are wet and look down at the empty place. A tear hangs under his eye. He remembers her, and for a moment he smiles through it. Then his eyes close and the smile goes.
Camera: still. Sound: only soft wind.
Viewer feels: he knew it all along.

## 7 — Her tea · 15.9–17.6 s
Close on her glass, alone on the old wood. It is full. Nobody has touched it. The last thin steam rises and fades, and the empty bench is soft behind it.
Camera: still. Sound: almost silent.
Viewer understands: we saw her drink it. She never did.

## 8 — One sip, remembering · 17.6–20.8 s
From behind, near. He sits alone on the left. On the right there is only her glass and the empty place. The glowing peaks are mirrored in the lake. He lifts his glass, takes a slow sip, lowers it and turns his head to where she was.
Camera: still. Sound: breeze, one bird.

## 9 — Half the bench · 20.8–25 s
The same view from behind. In the first second we are still close: his phone lights up on the bench beside him, one small cool light in the warm evening, and he is looking down at it. Then the camera moves slowly away. The bench grows small, and the old bike with its empty back seat, the glowing tea house lanterns, the lake and the whole mountain range fill the picture. The last second holds still on the wide view while the last golden light leaves the peaks and a few leaves fall.
Camera: one slow, straight pull back, then still. Sound: a soft buzz at the start, evening birds, breeze. Her laugh once, far away, like an echo. Fade out.
Viewer thinks: somebody is calling him. Who?

## How it connects to the other stories
Checked against [RULES.md](../../pahadi-rider/RULES.md).
- **When:** today. He is 60, and she is gone.
- **Answers:** whose scarf and whose glass were in Do Cup Chai. They were his wife's.
- **New question:** who is calling him? Reel 03, Video Call, answers it: his children.
- **Connecting things:** the red scarf (1, 2, 5, 6), the full second glass (5, 7, 8), the bench (2, 5, 8, 9), the empty back seat (9), her laugh (2, 4, 5, 9).
- **Her empty place:** the left of the bench from the front in shot 5, the right from behind in shots 8 and 9.
- **Works alone:** yes. A viewer who has seen nothing else still understands that he has lost her.

## Why it should work
- **A real surprise.** Until second 9 it is a happy film about two old people in love.
- **The full glass is the proof.** She sipped it in shot 3, and in shot 7 it is untouched.
- **People watch it again** to see the ride and the laugh with new eyes.
- **It is told without a word,** so it works in every language.

## How she fades
- Paint the front picture once with both of them. Then edit that same picture: remove her, put the scarf on him, and change nothing else.
- The two paintings are `s5_with` and `s5_gone`. Animate both. `farewell` in clips.py turns one into the other over more than three seconds: first the scarf, then she fades from the outside in, her face last. No smoke, no sparkle.
- The bench, his body, her glass and everything behind them must line up exactly all the time, or he gets a double face. The clip with both of them slides sideways a little, so `together` measures that and takes it back. His own clip starts to move only once hers no longer shows him (`LEAN`).
- The light turns cooler only in the second half of the fade.

## Things to keep right
- While she is there, she wears the red scarf and he does not. Once she is gone, he does. From shot 6 to the end he wears it.
- Her glass is in her hands in shots 2 and 3, and near her end of the bench in shots 5 and 7 to 9, always in the same spot and always full.
- In shot 5 her hand is not on the glass, so nothing is left floating.
- The bike is the old one, chipped. The canvas roll and saddlebags stay on, as in every reel. The roll sits on the rack behind her, so she has room on the seat. Parked, the headlamp is off.
- Parked, the helmet hangs from the handlebar, so the whole empty seat can be seen.
- One sunset, one evening: the light only gets lower from shot to shot, and no sun is seen over the lake.
- The phone is on his outer side of the bench in shots 2, 5, 8 and 9: the right edge from the front, the left edge from behind. It stays dark until shot 9. No picture or text can be read on it.
- Her small gold nose stud is on her right nostril and her braid lies over her left shoulder, as in `wife_old`.
- No wind in the close-ups (3 and 4), or the scarf covers her face.

## Which reference each shot is painted from
All of these are in `pahadi-rider/refs/`, except `place_clean`, `s5_empty`, `s8_fix` and `s9_fix`, which are in `do-cup-chai/frames/`.

| Shot | References |
|---|---|
| 1 Together | `him_now`, `wife_old`, `bike_side`, `face_helmet`, `couple_young` (pose only) |
| 2 Evening chai | `him_now`, `wife_old`, `place_clean`, `s5_empty` (bench and tea house) |
| 3 Her | `wife_old`, finished shot 2 |
| 4 Him | `him_now`, `face_side`, `face_smile`, finished shot 2 |
| 5 She fades | finished shot 2, edited |
| 6 He is alone | finished shots 4 and 5, `him_now`, `face_side` |
| 7 Her tea | finished shot 5, `s5_empty` (glass and wood) |
| 8 One sip | `s8_fix`, `him_now`, `back_seated` |
| 9 Half the bench | `s9_fix`, finished shot 8, `bike_side` |

Shot 5 is two pictures, `s5_with` and `s5_gone`. The second is a repaint of the first.

## Hardest shots
- **1, two people riding:** expect several takes. They are already holding on in the painted picture.
- **3, her sip and her face:** compare every take with `refs/wife_old`. Simpler: she only holds the glass and smiles.
- **5, the fade:** the two takes have to line up exactly.
- **6, his face:** compare with `refs/him_now`. In some takes he turns to the camera; those are wrong.

## How to build it again
`clips.py` animates and joins the shots, `voice_fx.py` makes her laugh, `sound.py` adds the sound. The takes used are listed in `SEED` (clips.py) and `LAUGH` (sound.py). Before choosing a take, check that neighbouring frames differ: some takes move only on every second frame and look jerky. Shot 3 is therefore made at half speed; run `every_second('s3_her')` from clips.py after animating it, before joining.

## Instagram caption
Chai aaj bhi do hi banti hai… ❤️
Send this to the person you want to grow old with.

#OldLove #LoveStory #Pahadi #Chai #MissingYou
