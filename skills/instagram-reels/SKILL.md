---
name: instagram-reels
description: Write and produce Instagram Reels in this creator's own format: explainers and myth-busters on any topic (money, science, health, history, everyday life) for a general Indian audience. Hindi voiceover written in Hinglish, Hinglish subtitles, natural non-AI-sounding scripts, no brand names, and a coded animation in a Lemo-Opuscar style the user picks. Use when the user asks for a reel idea, a reel script, a voiceover, or to build, render or edit a reel, or says "new reel", "next reel", "make a reel on X".
---

# Instagram Reels (house format)

Every reel goes through the same steps (the sixth only when the user asks to post). **Stop for the user's approval after step 2 and after step 3.** They decide the voice and the takes.

1. **Brief**: topic, angle (explainer, myth-buster, comparison), and which Lemo-Opuscar style to use. **Use the style the user names for this reel**, from any part of the library. If they don't name one, suggest two or three that fit and let them choose (see [references/production.md](references/production.md)). All 99 styles, with samples, are in [references/lemo-styles.md](references/lemo-styles.md).
2. **Script**: in the house format ([references/script-format.md](references/script-format.md)), following the writing rules ([references/writing-style.md](references/writing-style.md)). Save it to `reels/<slug>/script/SCRIPT.md`. Show the full script in chat and wait.
3. **Voiceover**: ElevenLabs, two takes ([references/voiceover.md](references/voiceover.md)). The user listens and picks one.
4. **Build**: the animation in the chosen style, with subtitles burned in ([references/subtitles.md](references/subtitles.md)) and a mix of voice and dry foley (music only if the user asks). Follow the `lemo-opuscar` skill for the style itself, and [references/production.md](references/production.md) for this repo's folders.
5. **Deliver**: the MP4 in `reels/<slug>/output/`. Report its length honestly; if it runs over target, say by how much and offer specific cuts.
6. **Upload, only when asked**: as an Instagram **trial reel**, with a caption that teases but never gives the answer, and a "Follow @<handle>" line. Get the user's yes on the caption first. See [references/instagram-upload.md](references/instagram-upload.md).

## The non-negotiables

- **Audience: generic, not a niche.** Write for any everyday Indian viewer: students, office-goers, parents, anyone scrolling. Use Indian context (ghar, mummy-papa, chai, dal-roti, kirana, EMI, salary). Don't aim the reel at one group such as gym-goers, traders or techies unless the user asks for that group in this reel's request.
  - **Strip niche framing from given material.** If a pasted script, brief or older reel speaks to one niche ("gym bros", "lifters", "for traders"), rewrite those lines for a general viewer, and tell the user what you changed.
- **Language**: the voiceover is **Hindi**. The script the user reads is written in **Hinglish** (Roman script). Subtitles are **Hinglish**. Stamps and headlines are **short English** (MYTH, SAFE, CASE CLOSED).
- **Writing**: it must not sound like AI. Use full, natural spoken sentences, **not short choppy fragments**. Ask a real question ("Kya yeh kidney kharab karta hai?"), not a headline fragment ("Kidney kharab?"). Rules in [references/writing-style.md](references/writing-style.md).
- **No brand names.** No product, company or logo, on screen or in the voiceover.
- **No "next reel" teasers.** Never mention what the next video is ("Next file → Creatine" and the like). The user may already have posted it.
- **Facts are checkable and careful.** Health claims are hedged correctly ("healthy logon mein koi saboot nahi", not "100% safe for everyone"). Add a doctor line when the topic involves medical conditions. Every claim goes in the script's Fact notes with its basis.
- **No background music unless the user asks for it.** By default the mix is the voiceover plus a few dry sound effects (stamps, paper, pops) and a very low room tone, with no score, beat, pad or melody. Add music only when the user asks for it in that reel's request, and follow their direction.
- **No whooshes, chimes or bells.** The user finds them irritating. That means no whoosh or swoosh on transitions, wipes, zooms or risers, and no chime, ding, bell, music-box, glockenspiel, sparkle, plink or clink, in the foley or in the music. Use dry, low, physical sounds instead: stamp thumps, paper, soft pops, clicks, plops, and a drum and bass groove with plucked strings. Details in [references/production.md](references/production.md).
- **Length: keep it short by default.** Aim for 40–60 s and cut to get there: trim repeats, merge scenes, drop the weakest example. Hindi TTS runs slow (about 2.3 spoken words per second including pauses), so estimate from that and warn early if the script will run over.
  - **Longer only when asked.** If the user asks for a longer reel, or says "whatever it takes", write it at the length they want, up to Instagram's reel limit (3 min).
- **Smooth motion graphics, always.** Every scene moves: eased camera moves, drawn-on lines, things building up and sliding into place, characters that blink, gesture and react. No static slides, no hard pops without easing, no jitter. Motion should feel hand-made and fluid, the way a good explainer channel animates.
- **Never show a visual recap of earlier scenes.** Skip grids, collages, recap montages and zoom-outs that reveal the whole storyboard, even if the chosen style uses them. End on one clear takeaway and keep it on screen long enough to read on a phone.
- **No AI-slop animation.** No robot or generic mascot characters, no generated-looking stock figures, no glossy "AI" look. Characters, when used, are hand-crafted in code with personality and life (expressions, poses, timing).
- **Light theme, always.** Backgrounds are light and subtle: paper, cream, off-white, soft pastels. Never a dark, black or near-black background, and never a dull black-and-white reel. If the chosen style is dark by default (night maps, noir, terminal, investigation boards), build its light variant with the same idea on a light ground, and say so in the treatment.
- **Format**: export at **HD (1080×1920), 60 fps**, 9:16, H.264, SDR, about −14 LUFS, subtitles burned in plus a `.srt`. Lay out in 1080×1920 units and render at 1× (not 4K) (see [references/production.md](references/production.md)).
- **Keep a gap from the phone edges.** Background art can fill the whole frame. Text, headlines, labels and key visuals stay inside the **safe frame: x 60–1020, y 300–1540**. That way nothing is cut by Instagram's feed crop (4:5), grid crop (3:4) or the app's top bar, caption and buttons. Details are in [references/production.md](references/production.md#safe-frame-gap-from-the-phone-edges).

## Repo layout (where things go)

```
reels/<slug>/
  script/    SCRIPT.md, TREATMENT.md, cues.json        ← committed
  html/      index.html, fonts.css, fetch_fonts.mjs    ← committed (fonts/ is fetched, ignored)
  audio/     segments.json                             ← committed; *.wav / *.mp3 ignored
  mix.py, build.sh, CREDITS                            ← committed
  output/    MP4, poster, stills, mix, events, .srt    ← ignored, never pushed
```

Never commit video or audio files. `.gitignore` already excludes `output/` and media extensions; check `git status` before every commit.
