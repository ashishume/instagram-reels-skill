---
name: trend-reel
description: Finds what is trending on Google in the USA, Canada and India, shows three top 10 lists, and turns the trend the user picks into a finished, narrated, informative vertical video, made on this PC with a local voice, generated shots, sound effects and subtitles. Use when the user types /trend-reel, asks what is trending, asks for trending topics or reel ideas from the news, picks a number like "IN3" from the lists, or says "make a reel on this trend".
---

# Trend reel

Two steps for the user: they type `/trend-reel` and get the lists, then they type a pick such as `IN3` (or any topic of their own) and get a finished video. Everything between the pick and the video runs without asking.

Commands run from the repo folder. `PY` is `E:/AI/ComfyUI/venv/Scripts/python.exe`.

## 1. Show the lists

1. `python skills/trend-reel/scripts/trends.py --top 25`
2. Read all 75 with their headlines. Searches about one story (a match, its players, the same words in Hindi) are one topic: join them with `trends.py --merge IN1+IN2+IN5 US4+US5`. This also cuts the lists to 10 and renumbers them.
3. Show the three lists, **every category, nothing filtered out**: number, trend, searches, category, and in a few plain words *why* it is trending. Say so when the headline does not explain it. Leave a category out only when the user asks (`--skip sports`).
4. Under the lists, name the three that would make the best informative reel, each with the question it would answer. Then stop and let the user pick.

With words after the command (`/trend-reel IN3`, `/trend-reel why is gold falling`), skip the lists and start at step 2.

## 2. Research

- `trends.py --pick IN3` gives the related searches and links.
- Search the web for every claim. The core news needs two independent sources, and technical or science claims need the original source. Write `script/FACTCHECK.md`: claim, verdict, note, link. Drop what cannot be confirmed; say "reportedly" where that is all there is.
- Find the **explainer inside the news**: not "what happened" but "how does that work" or "why does that happen". That is what makes the reel informative, and it stays useful after the trend is over.
- Deaths, disasters, crimes and accusations: careful, factual, no guessing, no jokes. If there is nothing informative to say, tell the user and suggest another pick.

## 3. Write `reels/trends/<slug>/reel.json`

A part of a series goes in the folder of its series instead: `reels/<series>/part-<n>-<slug>/reel.json`. The `slug` inside and in every command stays without the part number.

The format is in [references/reel-json.md](references/reel-json.md). Rules:

- **Voice:** the local voice is free and is the default. If the user wants an ElevenLabs voice: **Ask before every ElevenLabs generation.** Say roughly how many credits it will use (`estimate_only: true` gives the cost, `account_get_usage` what is left) and wait for a yes. This covers voice-overs, samples and retakes. Record the whole script in one take, save it as `audio/narration.mp3`, set `"recording"` in reel.json, then run the `voice` step.
- **Language:** Hinglish voice and Hinglish subtitles, unless the user asks for English. **Length:** 45 to 90 seconds.
- First line: the trend itself, in one sentence with its most surprising number. Second or third: the question. Last line: something the viewer can use or repeat. No "in this video", no hype words, no teaser for another reel. More in [writing-style.md](../instagram-reels/references/writing-style.md).
- One idea per line, one shot per line, 3 to 8 seconds each.
- **Look:** `real` (documentary photographs that move) or `pahadi` (painted, as in Pahadi Rider). Use what the user named; otherwise `pahadi`. The Pahadi Rider man, his wife and his bike never appear here: his story has its own rules.
- **Show the idea with things people know** (a queue, a photocopier, a miniature town), not with abstract glowing shapes.
- **Real people are never painted or animated.** Name them in the voice and subtitles, and show the place, the crowd or the thing instead. If the user has footage of them, it goes in as an own clip (`"file"`). If they have none, look for a Creative Commons clip: YouTube search with the filter `sp=EgIwAQ==`, then check that the uploader filmed it themselves (a re-upload of somebody's Live or of a TV show doesn't count, whatever its licence says). Show the user the source and ask before downloading, put it in `own/`, and add a `credit`. Never take clips from Instagram, TV or fan re-uploads.
- No logos and no copied app screens. Company names only when the topic needs them.
- **Sound:** only names from `sounds.json`. If the reel needs a sound that is not there, finish without it and offer to fetch it from Mixkit; downloading needs the user's yes.

## 4. Build

`PY skills/trend-reel/scripts/make.py <slug> <step>`. Run the slow steps in the background.

| Step | What to check before going on |
|---|---|
| `check` | fixes needed in reel.json |
| `voice` | Lines marked CHECK: compare "Heard" with the text. Numbers written as digits are fine. Record a bad line again with `voice --only 5`, or reword it |
| `frames` | **Look at `output/check-frames.jpg`.** Same person in every shot, natural hands, no writing, bright enough. Paint again: change the picture text, then `frames --only s05 --redo` |
| `clips` | **Look at `output/check-clips.jpg`** (start, middle, end of each shot). Nothing melts, appears or swaps. Another take: `clips --only s05 --redo` |
| `video` | Look at a few frames of the finished file, and read the printed loudness |

`voice` and `frames` can run at the same time. `clips` needs the graphics card alone; it takes a minute or two per shot and rests between shots so the card stays cool.

## 5. Hand over

Send the video, its cover (`output/cover-<slug>.jpg`) and `script/CAPTION.md` (written with the rules in [instagram-upload.md](../instagram-reels/references/instagram-upload.md)). Say the length, and list anything in the reel that is only "reportedly" true. **Never post it without a clear yes** for that reel; posting follows the same file. Put the reel in the shared Google Drive folder with `skills/instagram-reels/scripts/share_reel.py add <slug>` (see [CLAUDE.md](../../CLAUDE.md)).

Then delete the pictures the final render does not use (`frames/old/`, character pictures, check images), before any commit. Keep the shot pictures and the cover.
