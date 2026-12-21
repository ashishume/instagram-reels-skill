# Script format (SCRIPT.md)

Every script has the same sections, in this order. Finished examples: `reels/protein-powder-file/script/SCRIPT.md` and `reels/gold-printing/script/SCRIPT.md`. The examples in these files are only examples; the topic can be anything.

## 1. Header

```
# <TITLE> — Reel script (draft N)
Style: <Lemo-Opuscar style> (<category>): one line on the look
Format: 9:16 vertical · ~<N> s · no brand names
Voiceover: Hindi (written in Hinglish so it's easy to read)
Subtitles: Hinglish, keyword highlighted
Stamps / headlines: short English words
Pause marks: / = short breath (~0.3 s) · // = clear pause (~0.6 s) · [STAMP] = stop for the stamp sound
```

## 2. Scenes

One block per scene, usually 5–7 scenes:

```
## SCENE n — <NAME> · <t0>–<t1> s
Visual: what is on screen, what moves, what the camera does.
Headline: `SHORT ENGLISH HEADLINE`

VO (read):
> Hinglish line with / and // pause marks,
> written as full natural sentences.

Subtitles (k cards):
1. `Hinglish card with the **keyword** in bold`
```

The usual arc for a myth-buster:

1. **Hook (0–4 s):** the myth or question in the words people say at home, plus a visual "accusation" (a stamp, an evidence bag, a question mark).
2. **What it is:** the simple truth, tied to an everyday Indian example.
3. **How it's made or how it works:** one concrete process. This is the scene that teaches something.
4. **Comparison or types:** side by side, with numbers.
5. **The myths:** asked as full questions, each answered and stamped.
6. **Why it matters to you:** what it means for an everyday viewer (no niche audience).
7. **Verdict:** a practical tip, a caution, and the closing line.

## 3. VO only (clean reading copy)

All VO lines grouped by scene in a code block, pause marks kept, nothing else. This is what the user reads or sends to TTS.

## 4. Delivery + length

The tone in one line (e.g. "calm, a CBI officer reading a file, explaining to a friend"), the estimated length (always under 3 min), and an ordered list of cuts in case the take runs long.

## 5. Instagram caption, YouTube title and description

All three in **English**, whatever the voiceover language, following the rules in [instagram-upload.md](instagram-upload.md). The caption is 3–4 short lines, then emojis, a "Save this" line, a "Not medical advice" line where relevant, and 5 popular English hashtags for the story's category. No brand names.

## 6. Fact notes

Each claim in the script with its basis (mechanism, guideline, typical value). Note which claims are deliberately hedged and why.

The full check lives in `script/FACTCHECK.md`, written every time the script is written or rewritten: one row per claim with verdict (✅ / ⚠️ / ❌), a note, and a web source link. Fix ❌ and soften or flag ⚠️ before the script goes to the user for approval.
