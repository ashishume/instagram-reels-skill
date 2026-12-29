# Production (Lemo-Opuscar + this repo)

## Picking a style

The user can pick **any** style from the Lemo-Opuscar library (gallery: https://lemomo-ai.github.io/lemo-opuscar/). If they don't name one, suggest two or three that fit the reel:

| Reel type | Good fits |
|---|---|
| Myth-buster / "case" | Halftone Dossier (used for the protein powder reel), Visual Investigation, Pop Art |
| Process / how it's made | Line-Art Cutaway, Instruction Manual Art, Isometric Infographic, Under the Microscope |
| Numbers / comparisons | Data Storytelling, Swiss Motion Graphics, Risograph Print |
| Friendly everyday explainer | Tablet Sketch Explainer (used for the gold printing reel), Whiteboard Explainer, Sketchnote, Stick-figure Explainer |

The style the user names always wins. Build it with **smooth motion graphics** and **hand-crafted characters, never AI-slop or robot mascots**. Pick the theme for this reel (bright or muted, **never black or dark**) to match the voice and topic, and write that choice in the treatment; each reel decides on its own. A style with a dark ground gets a light ground instead.

Styles marked ✦ need an image generator. Say so before suggesting one.

## Building

Use the `lemo-opuscar` skill: read its `STYLE.md`, write `script/TREATMENT.md` before opening the demo, and copy only techniques from the demo. Then:

- **Canvas: design in 1080×1920 units, deliver HD 60 fps (1080×1920). Not 4K.** All coordinates in this skill (safe frame, subtitle y, and so on) are in 1080×1920 units.
  - Make the page scale to the viewport. Put the SVG stage at `viewBox="0 0 1080 1920"` with `width: 100vw; height: 100vh`. Give canvases a backing size of `innerWidth × innerHeight`, and call `ctx.setTransform(innerWidth/1080, 0, 0, innerWidth/1080, 0, 0)` before drawing. Use `const FPS = 60`.
  - Check stills and the contact sheet at `--size 1080x1920` (fast). Render the final video with `video.mjs … --fps 60 --size 1080x1920`, and pass `60` as the fps to `mux.sh`.
  - 1080p60 takes roughly 2× longer to render than 1080p30. Use as many `--workers` as the machine allows, and say up front how long it will take.

### Safe frame: gap from the phone edges

A reel is 9:16, but Instagram doesn't always show all of it, so nothing that matters may touch the edges.

| Where it's seen | What's visible (on 1080×1920) |
|---|---|
| Reels tab, full screen | the whole frame, but the top bar covers y < 220. Caption, audio and username cover y > 1540. Like, comment and share buttons cover x > 960 from y 1100–1700 |
| Home feed | about a **4:5** centre crop: y 285–1635 |
| Profile grid | a **3:4** centre crop: y 240–1680 |

**Rule: everything important goes inside the safe frame, x 60–1020 and y 300–1540.** Headlines, HUD and case labels, stamps, numbers, key illustrations and subtitles all count.
- Headlines start at **y ≥ 320**, never at the top edge.
- HUD and corner labels (case no., REC, exhibit tags) sit at y ≥ 300 or are purely decorative. Treat them as decorative if losing them loses nothing.
- Leave **60 px left and right** for text. Keep the middle-right (x > 960, y 1100–1700) free of text because the buttons sit there.
- Subtitles sit around y 1400–1500 (see [subtitles.md](subtitles.md)).
- Only full-bleed background art, textures, halftone fields and colour may run to the edges.
- **Check before delivering:** render the contact sheet with the safe frame drawn on it (boxes at y 300 and 1540, x 60 and 1020), and fix anything that crosses a line.

### Export / upload format

Upload the **HD (1080×1920), 60 fps**, H.264, **SDR** MP4 from `output/`. If the Edits app re-exports it, set its export first: `setExportSettings` with resolutionType 1080p, aspectRatio nineBySixteen, quality High, **dynamicRange SDR**, frameRate 60. Don't use HDR: it is HLG and looks washed out or too bright on some phones.
- **Page:** `reels/<slug>/html/index.html` exposes `window.render(t)`, `window.DUR`, `window.EV` (sound events) and `window.READY`. Its scene times come from `audio/segments.json`.
- **Fonts:** OFL Google Fonts, fetched into `html/fonts/` by `html/fetch_fonts.mjs` (ignored; re-fetched by `build.sh`).
- **No background music in the render by default.** The song is added on Instagram at 30% volume. Leave out any score, beat, pad or melody unless the user asks for music for this reel. This overrides the style's sound palette and the library's "sound is half the film" guidance. The default mix is the voice, dry foley and a very low room tone. When music is requested, add it under the rules below.
- **Score and foley:** `mix.py` (only when music is requested) synthesises music in the style's sound palette. It always places foley from `output/events.json`, compresses the voice, keeps the voice about 10 dB over the music, and ducks the music under speech. It writes `output/mix.wav`.
- **Sound rule: no whooshes, chimes or bells, ever.** This overrides any style's sound palette, including the `lemo-opuscar` styles that list whooshes, bells or music-box tags.
  - **Banned foley:** whoosh or swoosh (transitions, dot wipes, zooms, risers, drawer slides), dings, chimes, bells, sparkles, plinks, clinks, glass.
  - **Banned music:** bell, music-box, glockenspiel, celesta and bright mallet arpeggios or tags. Use plucked strings or pizzicato for melody instead of marimba.
  - **What to use instead:** stamp thumps, paper slides and flaps, soft low pops, plops, ticks and clicks, kick, snare, snaps, bass and a soft pad.
  - **Silent cuts are fine.** A transition doesn't need a sound.
  - **Check:** before mixing, search `mix.py` for `whoosh|bell|ding|chime|clink|plink|sparkle`. Nothing should be called.
- **Master:** `core/render/mux.sh` brings it to −14 LUFS, with no grain for print and vector styles.
- **One command:** `sh reels/<slug>/build.sh` rebuilds everything into `output/`.

## Review before delivering

- Render stills every 3–5 s and tile them into a contact sheet. Check:
  - the theme matches the one chosen in the treatment, and it fits the voice's mood; no dull black-and-white look
  - every scene has motion (watch a few seconds at speed), with no static slides
  - text in the safe zones
  - stamps not covering the questions
  - nothing cut off at the frame edges
  - the caption never over the key visual
- The last seconds contain no "next reel" mention and no library branding.
- `blackdetect` finds no blank frames, and the loudness is about −14 LUFS.
- Report the final length and anything unverified (for example, "voice timings matched by pauses, not by speech-to-text").

## Starting a new reel

```sh
mkdir -p reels/<slug>/{script,html,audio,output}
```

The slug is the topic in a few words (`car-buying`, `gold-printing`), never ending in `-file`.

Copy `build.sh`, `mix.py` and `html/fetch_fonts.mjs` from the latest reel as a starting point, then write a new page for the chosen style.
