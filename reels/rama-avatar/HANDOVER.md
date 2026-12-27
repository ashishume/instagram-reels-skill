# Handover: Rama Avatar, the painted cartoon version (build on the PC)

You are Claude on the PC. The story, source check, voice, timing, subtitles and all 23 shots are finished. Your job: paint the pictures, animate them, look at every one, and assemble the video. The user approved the story and the voice, and wants the same hand-painted cartoon look as [Pahadi Rider](../pahadi-rider/SERIES.md), instead of the leather puppets of the earlier Dashavatara reels.

**Goal:** `output/rama-avatar.mp4`, 1080x1920, 24 fps, 88.3 s, with narrator, burned-in Hinglish subtitles and a cover. The finished reel must stay under 1:30.

## Start

```bash
git fetch origin
git switch rama-avatar-script
git pull
```

If the PC has uncommitted work, stop and ask the user before switching.

## What is here

| File | What it is |
|---|---|
| `reel.json` | Characters (`cast`), 23 shots with picture and motion texts, headlines, sounds, cover. **Change shots here** |
| `audio/voice.wav` | The final voice, 88.27 s. ElevenLabs “Ranga”. Do not change it |
| `audio/timeline.json` | Exact start and end of every line and subtitle card. Do not change it |
| `script/SCRIPT.md` | Story, caption, YouTube title and description. Its “Shots” notes were written for the puppet version: where they differ, `reel.json` wins |
| `script/FACTCHECK.md` | Every line checked against the Sanskrit. Read it before changing any picture |
| `script/subtitles_hinglish.srt` | Subtitles as a file |
| `make_voice.py`, `audio/words.json` | How the voice was cut. For reference: the original take stays on the Mac |

## Build

The narrated builder of `/trend-reel` does the work, with the Pahadi Rider painting and animation tools. The odd-looking `../rama-avatar` is right: the builder looks in `reels/trends/`, and this reel is one folder up. Run from the repo folder:

```bash
E:/AI/ComfyUI/venv/Scripts/python.exe skills/trend-reel/scripts/make.py ../rama-avatar check
```
```bash
E:/AI/ComfyUI/venv/Scripts/python.exe skills/trend-reel/scripts/make.py ../rama-avatar frames --only jatayu ravana sita rama lakshmana dasharatha chariot
```
```bash
E:/AI/ComfyUI/venv/Scripts/python.exe skills/trend-reel/scripts/make.py ../rama-avatar frames
```
```bash
E:/AI/ComfyUI/venv/Scripts/python.exe skills/trend-reel/scripts/make.py ../rama-avatar clips
```
```bash
E:/AI/ComfyUI/venv/Scripts/python.exe skills/trend-reel/scripts/make.py ../rama-avatar video
```

**Never run the `voice` or `all` step.** Both would replace the exact timing with a guess made by listening. If it happens: `git restore reels/rama-avatar/audio`.

Run `frames` and `clips` in the background. `clips` needs the graphics card alone.

1. **Characters first.** Look at the seven portraits. Show them to the user and wait for a yes before painting the 23 shots: every shot is painted from them.
2. **Frames.** Open `output/check-frames.jpg`, then each picture at full size. Paint one again: improve its text in `reel.json`, then `frames --only s05 --redo`.
3. **Clips.** Open `output/check-clips.jpg`, then watch every clip. Another take: `clips --only s05 --redo`. If things vanish or change towards the end, add `"loop": true` to the shot.
4. **Video.** Watch it once from start to end with sound.

## What must be true in every picture

The user said: “we cannot make mistakes”. The looks follow the Valmiki Ramayana. The limits on violence and touching are our own choice.

- **Jatayu** is a very old, enormous **vulture**, dark blue-grey with a pale chest. Not an eagle, no crown, no human face or hands.
- **Ravana** wears red and gold and has dark skin. He is painted with **one head and two arms** because ten heads melt when animated. The text calls him ten-faced, so ask the user when you show the portraits. If they want ten heads, use them only in shots where he hardly moves.
- **Sita** wears **yellow silk** and gold ornaments. She is always modest and dignified. Ravana is never shown holding her, except as the tiny silhouette in s13.
- **Rama and Lakshmana** are in exile: bark cloth, antelope skin, matted hair in a topknot, bows. No crowns, no gold. Rama has dusky blue skin, Lakshmana golden skin.
- **Dasharatha** appears only as a memory (s04, s18). He has died before this story.
- Jatayu's head is never on Rama's lap. In s15 and s16 Rama listens, in s17 he embraces him.
- **No blood, no wound, no blow, no cut wings on screen.** The loss of the wings is told only by falling feathers (s13). No body on the pyre (s19).
- Rama keeps his bow lowered. In the text he does set an arrow against Jatayu, but we do not show it.

## Shots to watch closely

| Shot | Risk | Simpler version |
|---|---|---|
| s02, s06, s09 | Bird, chariot and Ravana together: shapes can merge | Keep the chariot small and far away, or show only the bird and the sky |
| s10 | Falling bow and wheel can melt | Only the broken bow |
| s13 | The tiny figures can break | Only feathers and the sun |
| s17 | Two bodies touching | Closer: Rama's face against the feathers, arms out of the picture |
| s19 | Hands, torch and flame | Seen from behind, smoke already rising |
| s21 | People walking away | Shorter steps, more distance |
| s08, s23 | Wings must keep their shape | Less movement, `"loop": true` |

## House rules

- **Bright pictures always.** No dark or black frames.
- **Every shot moves**, smoothly. No frozen pictures. Characters look alive and hand-painted, never glossy.
- **No music.** Allowed: the voice, `breeze`, `forest`, the soft thump under headlines and the one quiet `falling-rock` in s11. No whoosh, chime, bell or ding. No fire sound: the user disliked it in Pahadi Rider.
- Text stays inside x 60–1020, y 300–1540. The builder already does this.
- No teaser for another reel, no recap of earlier shots, no brand names.
- **No ElevenLabs credits** without asking first, with the exact cost. Nothing here needs any.
- Do not change a spoken line, a subtitle or a claim. If one looks wrong, tell the user.

## Before you say it is done

- [ ] 88.3 s long, 1080x1920, loudness about −14 LUFS (the `video` step prints it)
- [ ] The voice is complete, up to “hamare haath mein hota hai”, then about two seconds of quiet
- [ ] Subtitles match the voice at the start, in the middle and at the end
- [ ] The small line “Valmiki Ramayana, Aranya Kanda” is readable in s01 and s16
- [ ] The same faces, clothes and bird in every shot
- [ ] `output/cover-rama-avatar.jpg` looks good: the text must not cover the bird's head
- [ ] `CREDITS` is up to date

Then:

1. Send the user the video, the cover and the caption from `script/SCRIPT.md`.
2. Set row 07 in `reels/DASHAVATARA-PLAN.md` to `Video built` and update its progress line.
3. Delete the pictures the final render doesn't use (`frames/old/`, the character pictures, check images), then commit the shot pictures in `frames/` and the texts, **only if the user asks**. Videos stay out of the repo. `audio/voice.wav` is in it only because the user asked for it.
4. **Never post without a clear yes for this reel.** The steps are in `skills/instagram-reels/references/instagram-upload.md`.

## Tested on the Mac, and not tested

- Tested: `check` finds no mistake in `reel.json` apart from files that exist only on the PC. The assembly code ran over the full length with placeholder pictures: headlines, subtitles, source line and cover appear where they should.
- Not tested: painting, animation and the final sound mix. No picture exists yet, so expect to repaint some.
- New in the shared builder: `"note"` on a shot shows a small source line at the top.
