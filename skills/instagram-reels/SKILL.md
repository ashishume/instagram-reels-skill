---
name: instagram-reels
description: Write and produce Instagram Reels in this creator's own format: explainers and myth-busters on any topic (money, science, health, history, everyday life) for a general Indian audience. Hindi voiceover written in Hinglish, Hinglish subtitles, natural non-AI-sounding scripts, no brand names, and a coded animation in a Lemo-Opuscar style the user picks. Use when the user asks for a reel idea, a reel script, a voiceover, or to build, render or edit a reel, or says "new reel", "next reel", "make a reel on X".
---

# Instagram Reels (house format)

Every reel goes through the same steps (the sixth only when the user asks to post). **Stop for the user's approval after step 2 and after step 3.** They decide the voice and approve the take.

1. **Brief**: topic, angle (explainer, myth-buster, comparison), and which Lemo-Opuscar style to use. **Use the style the user names for this reel**, from any part of the library. If they don't name one, suggest two or three that fit and let them choose (see [references/production.md](references/production.md)). All 99 styles, with samples, are in [references/lemo-styles.md](references/lemo-styles.md).
2. **Script**: in the house format ([references/script-format.md](references/script-format.md)), following the writing rules ([references/writing-style.md](references/writing-style.md)). Save it to `reels/<slug>/script/SCRIPT.md`. Show the full script in chat and wait.
3. **Voiceover**: ElevenLabs, **one take** to save credits ([references/voiceover.md](references/voiceover.md)). The user listens and approves it, or asks for another.
4. **Build**: the animation in the chosen style, with subtitles burned in ([references/subtitles.md](references/subtitles.md)) and a mix of voice and dry foley (the song is added later, in Edits). Follow the `lemo-opuscar` skill for the style itself, and [references/production.md](references/production.md) for this repo's folders.
5. **Deliver**: the MP4 in `reels/<slug>/output/` **and its Instagram cover** (see *Cover* below), plus an English Instagram caption with English category hashtags and a YouTube title and description ([references/instagram-upload.md](references/instagram-upload.md)). Report its length honestly; if it would cross 3 minutes, say by how much and offer specific cuts. Then put it in the shared Google Drive folder with `scripts/share_reel.py add <slug>` (see the repo's [CLAUDE.md](../../CLAUDE.md)).
6. **Upload, only when asked**: first check the shared folder with `scripts/share_reel.py status <name> instagram` (or `youtube`), then post as an Instagram **trial reel**, with a caption that teases but never gives the answer, and a "Follow @daily_fictions" line (never another page). **Always confirm the song** before posting, and get the user's yes on the caption. See [references/instagram-upload.md](references/instagram-upload.md).

## The non-negotiables

- **Audience: generic, not a niche.** Write for any everyday Indian viewer: students, office-goers, parents, anyone scrolling. Use Indian context (ghar, mummy-papa, chai, dal-roti, kirana, EMI, salary). Don't aim the reel at one group such as gym-goers, traders or techies unless the user asks for that group in this reel's request.
  - **Strip niche framing from given material.** If a pasted script, brief or older reel speaks to one niche ("gym bros", "lifters", "for traders"), rewrite those lines for a general viewer, and tell the user what you changed.
- **Language**: the voiceover is **Hindi**. The script the user reads is written in **Hinglish** (Roman script). Subtitles are **Hinglish**. Stamps and headlines are **short English** (MYTH, SAFE, CASE CLOSED).
- **Complete Hindi sentences**: every voiceover sentence is a full, natural Hindi sentence with its verb and helper verb (*hai, hain, tha, thi, the, hoon*). No clipped, half-made lines: "Usi ne bachche ko khaaya hai", not "Usi ne bachche ko khaaya"; "Bittu leta tha", not just "Bittu". A one-word beat is fine only when it answers a question already asked or is a name said for effect. Read each line aloud before handing the script over.
- **Writing**: it must not sound like AI. Use full, natural spoken sentences, **not short choppy fragments**. Ask a real question ("Kya yeh kidney kharab karta hai?"), not a headline fragment ("Kidney kharab?"). Rules in [references/writing-style.md](references/writing-style.md).
- **No brand names.** No product, company or logo, on screen or in the voiceover.
- **No "File" in names or titles.** Name the reel folder after its topic (`reels/car-buying/`, not `reels/car-buying-file/`), and don't end the reel's title, on-screen title or script heading with "File" ("The Car Buying Map", not "The Car Buying File"). Only the first reel, `protein-powder-file`, keeps the word.
- **No "next reel" teasers.** Never mention what the next video is ("Next file → Creatine" and the like). The user may already have posted it.
- **Facts are checkable and careful.** Health claims are hedged correctly ("healthy logon mein koi saboot nahi", not "100% safe for everyone"). Add a doctor line when the topic involves medical conditions. Every claim goes in the script's Fact notes with its basis.
- **Always fact-check against sources, every time a script is written or rewritten.** That includes option drafts, full scripts, a pasted script from the user, and any edit that adds or changes a claim, date, number or name. Search the web for each claim (don't rely on memory), and save a claim-by-claim table in `script/FACTCHECK.md`: claim, verdict (✅ true / ⚠️ disputed or simplified / ❌ wrong), note, source link. Fix every ❌ line, and soften or flag every ⚠️ line, **before** the user approves the script and before any voiceover is generated. Show the user a short summary of the verdicts with the script. If a later rewrite changes claims, re-check those claims and update the file.
- **No background music in the rendered video unless the user asks for it.** The song is added on Instagram, at 30% volume, in the Edits app (see the repo's [CLAUDE.md](../../CLAUDE.md)). By default the mix is the voiceover plus a few dry sound effects (stamps, paper, pops) and a very low room tone, with no score, beat, pad or melody. Mix music into the video itself only when the user asks for it in that reel's request, and follow their direction.
- **No whooshes, chimes or bells.** The user finds them irritating. That means no whoosh or swoosh on transitions, wipes, zooms or risers, and no chime, ding, bell, music-box, glockenspiel, sparkle, plink or clink, in the foley or in the music. Use dry, low, physical sounds instead: stamp thumps, paper, soft pops, clicks, plops, and a drum and bass groove with plucked strings. Details in [references/production.md](references/production.md).
- **Length: whatever the story needs, under 3 minutes.** There is no 40–60 s target. Let the story set the length, and keep every reel under Instagram's 3-minute reel limit (aim for 2:55 at most, to leave room for the end hold). Still cut what doesn't earn its place: repeats, a weaker second example, filler. Hindi TTS runs slow (about 2.2–2.3 spoken words per second including pauses, so about 380–400 words at most), so estimate from that and warn early if a script will cross 3 minutes.
- **Smooth motion graphics, always.** Every scene moves: eased camera moves, drawn-on lines, things building up and sliding into place, characters that blink, gesture and react. No static slides, no hard pops without easing, no jitter. Motion should feel hand-made and fluid, the way a good explainer channel animates.
- **Never show a visual recap of earlier scenes.** Skip grids, collages, recap montages and zoom-outs that reveal the whole storyboard, even if the chosen style uses them. End on one clear takeaway and keep it on screen long enough to read on a phone.
- **No AI-slop animation.** No robot or generic mascot characters, no generated-looking stock figures, no glossy "AI" look. Characters, when used, are hand-crafted in code with personality and life (expressions, poses, timing).
- **Never a black or dark theme.** No reel is ever made with a black, near-black or dark background or overall dark look, whatever the topic or the style's own default. If a chosen style is dark by nature (Dark Tech Keynote, Radar Sweep Documentary, Neon Tubes, a dark table around a sheet, and the like), restyle its ground to a light one (paper, cream, pastel, light colour) or suggest a light style instead. Dark ink, lines and small dark accents on a light ground are fine.
- **Theme and mood are chosen per reel, always on a light ground.** Each reel picks the look that fits its topic and its voice (a bright, friendly palette for a cheerful explainer; muted, aged paper for a mysterious history). Decide it in the treatment, say why in one line, and keep it consistent for the whole reel. Don't carry one reel's palette over to the next by habit. Never a dull, flat black-and-white reel.
- **Format**: export at **HD (1080×1920), 60 fps**, 9:16, H.264, SDR, about −14 LUFS, subtitles burned in plus a `.srt`. Lay out in 1080×1920 units and render at 1× (not 4K) (see [references/production.md](references/production.md)).
- **Every reel gets a cover.** Make it with the reel, not later: add the reel to `reels/covers/` (a frame in `html/bg/<slug>.jpg`, its fonts in `html/f/<slug>/`, an entry in `COVERS` in `html/index.html`, its slug in `build.sh`) and run `covers/build.sh`, which writes `covers/output/cover-<slug>.jpg`.
  - **1080×1920 JPG.** The background is a real frame from this reel (rendered with `still.mjs`, or taken from the final MP4), on a light ground. Pick a lively frame that shows the topic, never a blank, a transition or the follow end card.
  - **One hook line on top**, 2–3 short lines in big type (about 90 px), set in the reel's own fonts and accent colour, with a small kicker above it. Like the caption, it teases the question and **never gives the answer**. No brand names.
  - **Keep it in the profile-grid crop (3:4, y 240–1680)** and inside x 60–1020. The hook card sits at the bottom of that area and covers the frame's own subtitle card; if the frame's top headline falls above y 240, shift the frame down.
  - Show the cover to the user with the finished reel.
- **Keep a gap from the phone edges.** Background art can fill the whole frame. Text, headlines, labels and key visuals stay inside the **safe frame: x 60–1020, y 300–1540**. That way nothing is cut by Instagram's feed crop (4:5), grid crop (3:4) or the app's top bar, caption and buttons. Details are in [references/production.md](references/production.md#safe-frame-gap-from-the-phone-edges).

## Repo layout (where things go)

```
reels/<slug>/
  script/    SCRIPT.md, TREATMENT.md, cues.json        ← committed
  html/      index.html, fonts.css, fetch_fonts.mjs    ← committed (fonts/ is fetched, ignored)
  audio/     segments.json                             ← committed; *.wav / *.mp3 ignored
  mix.py, build.sh, CREDITS                            ← committed
  output/    MP4, poster, stills, mix, events, .srt    ← ignored, never pushed
reels/covers/
  html/index.html, build.sh                            ← committed (html/bg, html/f and output/ are ignored)
  output/cover-<slug>.jpg                              ← the Instagram covers
```

Never commit video or audio files. `.gitignore` already excludes `output/` and media extensions; check `git status` before every commit.

**Delete pictures the final render doesn't use.** Once the final video is built and checked, and before any commit, remove every picture of that reel that isn't in it: replaced versions (`frames/old/`), character reference pictures, rejected options and check images. Keep the pictures the shots were made from and the cover. Reference pictures that a whole series shares (such as `reels/pahadi-rider/refs/`) stay, because the next reel needs them.
