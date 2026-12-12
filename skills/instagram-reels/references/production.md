# Production (Lemo-Opuscar + this repo)

## Picking a style

The user can pick **any** style from the Lemo-Opuscar library (gallery: https://lemomo-ai.github.io/lemo-opuscar/). If they don't name one, suggest two or three that fit the reel:

| Reel type | Good fits |
|---|---|
| Myth-buster / "case" | Halftone Dossier (used for the protein powder reel), Visual Investigation, Pop Art |
| Process / how it's made | Line-Art Cutaway, Instruction Manual Art, Isometric Infographic, Under the Microscope |
| Numbers / comparisons | Data Storytelling, Swiss Motion Graphics, Risograph Print |
| Friendly everyday explainer | Whiteboard Explainer, Sketchnote, Stick-figure Explainer |

Styles marked ✦ need an image generator. Say so before suggesting one.

## Building

Use the `lemo-opuscar` skill: read its `STYLE.md`, write `script/TREATMENT.md` before opening the demo, and copy only techniques from the demo. Then:

- **Canvas:** 1080×1920 at 30 fps. Pass `--size 1080x1920` to every render tool and lay the page out for that size.
- **Page:** `reels/<slug>/html/index.html` exposes `window.render(t)`, `window.DUR`, `window.EV` (sound events) and `window.READY`. Its scene times come from `audio/segments.json`.
- **Fonts:** OFL Google Fonts, fetched into `html/fonts/` by `html/fetch_fonts.mjs` (ignored; re-fetched by `build.sh`).
- **Score and foley:** `mix.py` synthesises music in the style's sound palette, places foley from `output/events.json`, compresses the voice, keeps the voice about 10 dB over the music, and ducks the music under speech. It writes `output/mix.wav`.
- **Master:** `core/render/mux.sh` brings it to −14 LUFS, with no grain for print and vector styles.
- **One command:** `sh reels/<slug>/build.sh` rebuilds everything into `output/`.

## Review before delivering

- Render stills every 3–5 s and tile them into a contact sheet. Check:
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

Copy `build.sh`, `mix.py` and `html/fetch_fonts.mjs` from the latest reel as a starting point, then write a new page for the chosen style.
