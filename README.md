# instagram-reels-skill

A Claude Code skill for making Instagram Reels in one house format: explainers and myth-busters on any topic for a general Indian audience, with a Hindi voiceover, Hinglish subtitles, natural non-AI-sounding scripts and coded animation in any [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) style.

## Install the skill

```sh
mkdir -p ~/.claude/skills
cp -R skills/instagram-reels ~/.claude/skills/
```

Then ask Claude for something like "make a reel on why India can't just print money" or "write a reel script on ghee vs butter".

The skill covers:

| File | What it covers |
|---|---|
| `skills/instagram-reels/SKILL.md` | The workflow and the non-negotiables |
| `references/writing-style.md` | How to write lines that sound like a person (full sentences, real questions, no hype) |
| `references/script-format.md` | The structure of `SCRIPT.md` |
| `references/voiceover.md` | ElevenLabs settings, Devanagari TTS text, timing |
| `references/subtitles.md` | Hinglish captions and Instagram safe zones |
| `references/production.md` | Picking a style, building, review, folder layout |

## Repo layout

```
skills/instagram-reels/        the skill
reels/<slug>/
  script/    SCRIPT.md, TREATMENT.md, cues.json
  html/      index.html (the animation), fonts.css, fetch_fonts.mjs
  audio/     segments.json (voice timings); audio files are not committed
  mix.py     score, sound effects and voice mix
  build.sh   one command: renders everything into output/
  CREDITS
  output/    video, poster, stills, .srt (git-ignored)
```

Videos and audio are never committed: `output/` and all media extensions are in `.gitignore`.

## Rebuild a reel

You need:
- the Lemo-Opuscar library at `~/lemo-opuscar` (or set `LIB`) with its core tier installed
- Node and ffmpeg
- the chosen voiceover saved as `reels/<slug>/audio/vo_final.wav`

```sh
sh reels/protein-powder-file/build.sh
```

## Reels

| Reel | Style | Length |
|---|---|---|
| `protein-powder-file`: what protein powder is, concentrate vs isolate, steroid and kidney myths | Halftone Dossier | 58 s |
| `gold-printing-file`: why India can't just print money and buy gold (inflation, Zimbabwe, the rupee) | Tablet Sketch Explainer | 99 s |
