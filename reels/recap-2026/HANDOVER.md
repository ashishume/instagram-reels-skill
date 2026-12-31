# Handover: 2026 Recap (for Claude on the PC)

A 62-second, hand-painted anime reel. A boy opens his phone at night, taps **2026 Recap**, and falls into his year. The sea carries the story from month to month. The words and the pictures are agreed with the user: see [script/SCRIPT.md](script/SCRIPT.md).

**What is done:** script, timings, 21 picture prompts, 18 video prompts, and the scripts that prepare the files, build the film and mix the sound.
**What is left, on the PC:** paint, animate, find the music, build, review.

Tested on the Mac with made-up test files: file import (including HDR and rotation), the whole film with placeholder pictures, the water transition, the phone screen, the sound mix, the silence and the drop. **Not tested:** real paintings, LTX clips, the user's real files, and anything on Windows.

## 1. Privacy comes first

This repo is **public**. The user's files and every painting stay on the PC.
- `private/`, `frames/` (except `prompts.json`), `audio/` and `output/` are ignored by this folder's `.gitignore`. Never use `git add -f` here.
- The film hints and never explains. If the user tells you more about what happened in a month, keep it out of the repo, the pull request, the captions and the prompts.
- Codex sends the reference pictures to OpenAI. Family and friends are in two of them (`June.DNG`, `July.heic`). **Ask the user once, before painting `jun` and `aug`, that this is fine.** If not, take the `private/...` entry out of `_refs` for that picture and paint it from the text only.

## 2. The user's files

The user brings these to the PC. Put them in `reels/recap-2026/private/` (make the folder) with exactly these names:

| File | Month | What it shows | Used for |
|---|---|---|---|
| `Feb.mov` | February | Leaning on a yellow bridge railing above the sea, a bird overhead | Seconds 1.0 to 4.0. Real for 1.3 s, then it turns into the painting |
| `march.MOV` | March | Sitting on the wet sand, seen from behind; the wave reaches him at about 4.0 s | Seconds 2.0 to 5.0. Real for 1.2 s, then the wave washes it into the painting |
| `June.DNG` | June | A garden at night, a mango tree with string lights | Reference for the painting `jun` |
| `July.heic` | **August** | The family on a boat in the mangroves | Reference for the painting `aug`. The name says July, but it belongs to the August line |
| `august.MOV` | August | Friends on a misty hill, one points at the view | Seconds 84.2 to 86.4, about one second on screen, real |

The film also builds without the videos: those shots are then painted from the start.

## 3. The PC

The graphics card and memory are not written down anywhere, so check them first; `clips.py --check` prints the card. From the other reels in this repo we know: ComfyUI in `E:/AI/ComfyUI` on `127.0.0.1:8188`, LTX-2.3 22B (fp8) with the distilled LoRA and the x2 upscaler, and the Codex CLI for pictures. If ComfyUI is somewhere else, set `COMFY_DIR`.

Use ComfyUI's Python for everything. In PowerShell:

```powershell
cd reels/recap-2026
$py = "E:/AI/ComfyUI/venv/Scripts/python.exe"
& $py prep.py --check      # are the user's five files there?
& $py build.py --draft     # works at once, with grey cards for what is missing
```

## 4. Build it, in this order

**Step 1: prepare the user's files.** `& $py prep.py` cuts the videos, fixes the HDR colours and saves the reference pictures to `frames/private/`. If it says that `rawpy` or `pillow_heif` is missing, ask the user to export that photo as `June.jpg` or `July.jpg`, or ask before you install anything. Look at the results: upright, normal colours.

**Step 2: paint the test pictures and stop.** They settle the look. Paint `him` (the character sheet) first, because nearly every other picture uses it.

```powershell
$env:REEL = (Resolve-Path .).Path     # tells the painter to use this reel's prompts
$paint = "../pahadi-rider/pahadi-chai/gen_frame.py"
& $py $paint him
& $py $paint o1_room feb mar
& $py $paint apr_rise dec_push      # these two are painted from mar and feb
```

**Show the user `him`, `o1_room`, `apr_rise` and `dec_push`, and wait for a yes.** Check that the man looks like him: hair, beard, face shape, skin tone.

**Step 3: paint the rest.** A picture must exist before another one uses it (`_refs` in `frames/prompts.json`):

1. `him` 2. `o1_room`, `o2_pov`, `jan`, `feb`, `mar`, `may_sink`, `jun`, `jul`, `aug`, `nov` 3. `apr_rise`, `apr_crash`, `may_floor`, `sep`, `oct`, `dec_push`, `end_pov`, `end_room` 4. `dec_sea`, `end_desk`

To paint one again, move the old file to `frames/old/` first, or use `--out` for a second take.

**Step 4: animate.** Start ComfyUI, then:

```powershell
& $py clips.py --check
& $py clips.py --only apr_rise     # one test first, look at it
& $py clips.py                     # the rest; finished clips are skipped
& $py clips.py --only jan --redo --seed 7     # another take; build.py uses the newest
```

Write the seeds of the chosen takes into `ltx.SEED` in `clips.py`. `oct` (145 frames), `jun`, `jul`, `sep` and `nov` (121) are longer than the clips made so far in the Pahadi Rider series. If the card runs out of memory, use 97 or 113 frames (always 8n+1): `build.py` slows a short clip down to fit.

**Step 5: music and sound.** See [audio/README.md](audio/README.md). Then `& $py sound.py` after step 6.

**Step 6: build.**

```powershell
& $py build.py --sheet             # one page, a frame every 2 s
& $py build.py                     # output/recap-2026-silent.mp4
& $py sound.py                     # output/recap-2026.mp4
```

All times, words, transitions and sounds are in `timeline.json`. Change them there, not in the code.

## 5. What to look at closely

| Shot | What can go wrong | What to do |
|---|---|---|
| `o1_room` to `o2_pov` | The move from third to first person is a hidden cut: the phone's glow fills the picture, then we see through his eyes | The glow has to be near the middle of `o1_room` at the end of the clip |
| `o2_pov`, `end_pov` | The green screen must be flat, upright and bright, or `build.py` stops and says so | Paint again. Never animate these two with LTX |
| `feb`, `mar` | The painting has to lie exactly over the real frame, or the picture jumps | Compare with `frames/private/feb_start.png` and `march_start.png`. A small difference is hidden by the wave in March, but not in February |
| `apr_rise` | Must be huge and quiet. It stops at 17.5 s, everything is silent for half a second, and the drop hits at 18.0 s | The best moment of the film: get this one right |
| `may_sink`, `may_floor` | Must feel like a sad dream, never like drowning or harm | Eyes open, calm, the thread of light clearly there |
| `aug` | Faces of the family may change when they move | Fewer movements, another seed, or leave the clip out: `build.py` then uses the painting with a slow zoom |
| `sep` | Must look like rest, not illness or death | Eyes open, blanket only to the chest, warm light |
| `oct` | Durga Maa's face must stay dignified and must not move or change | If LTX changes it, use the painting without a clip |
| `dec_push` | It should clearly be the bridge from February, seen from below | This is the point of the whole story |

The bird from February comes back in July, October and December, and as a dot in the last shot.

## 6. Where this reel differs from the house rules

- **Music is built in**, because the user asked for a dark drop in April, sad music in May and calm for October, and these have to hit exact moments. So no second song on Instagram. `music.txt` should say that.
- **English words, no voice.** The lines are the user's own. Do not translate, shorten or correct them.
- **24 fps**, like Pahadi Rider, because the clips are 24 fps.
- Still in force: words inside the safe area (already set), no whooshes, chimes or bells, and the user posts by hand.

## 7. Ask the user

1. Is it fine to send the June and boat photos to Codex? (before `jun` and `aug`)
2. Do the friends in `august.MOV` agree to be seen for a second? If not, delete the `aug_hills` line in `timeline.json`.
3. Which music? If it costs ElevenLabs credits, say how many first.
4. Is there a Durga Puja photo or clip of their own? It could replace or guide `oct`.
5. The caption: this one is personal. Should it name `@daily_fictions`, as the other reels do?

## 8. Finished when

- [ ] The user has said yes to the test pictures, and to the full film
- [ ] No shot shows a grey card, and `build.py` names nothing as missing
- [ ] The words match `script/SCRIPT.md` exactly, and can be read on a phone
- [ ] The first and last scenes are clearly the same room
- [ ] It has been watched once with sound and once muted
- [ ] `git status` shows no picture, video or sound file
- [ ] `share_reel.py add recap-2026` has been run (see `CLAUDE.md`), and the user knows that it is there
