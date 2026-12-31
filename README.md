# instagram-reels-skill

A Claude Code skill for making Instagram Reels in one house format: explainers, myth-busters, mythology and horror stories for a general Indian audience, with a Hindi voiceover, Hinglish subtitles, natural non-AI-sounding scripts and coded animation in any [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) style.

## Install the skill

```sh
mkdir -p ~/.claude/skills
cp -R skills/instagram-reels ~/.claude/skills/
```

For reels about what is trending right now there is a second skill, `skills/trend-reel`. Type `/trend-reel` in this repo: it lists the top 10 Google trends in the USA, Canada and India, you pick one, and it makes a narrated, informative reel on this PC (local voice, pictures, animation, sound effects and subtitles).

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
| `references/lemo-styles.md` | All 99 Lemo-Opuscar styles, with demo films and posters, for picking a look |
| `references/instagram-upload.md` | How captions, covers and music are prepared for Instagram. The user posts by hand |
| `scripts/post_reel.py` | Checks a finished video and its caption before posting, and records what was posted in `reels/posted.json` |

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
reels/andha-kuan/              horror series, built a different way (see below)
reels/covers/                  Instagram covers for every posted reel (build.sh → output/)
reels/DASHAVATARA-PLAN.md      plan and progress for the ten-avatar series
reels/pahadi-rider/            the old-rider series: SERIES.md (plan, locked character and bike), refs/
                               and one folder per reel
skills/trend-reel/             trending topics to finished reel, typed as /trend-reel
reels/trends/<slug>/           one folder per trend reel: reel.json, script/ (facts and captions), CREDITS
reels/shiva-sati/              the Mahadev and Sati series: SERIES.md, FACTCHECK.md and one folder per part,
                               part-1-veerbhadra to part-5-sati-tandav
voiceovers/                    voice files supplied for some reels (local only, not committed)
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

Covers for all posted reels, or just one:

```sh
sh reels/covers/build.sh
sh reels/covers/build.sh andha-kuan-3
```

### Andha Kuan (painted frames)

Andha Kuan doesn't use an HTML animation. Each shot is a painted still, and the motion comes from the camera and overlays only (push-ins, parallax, shakes, fog, rain, firelight, flames, smoke, an old-film look for flashbacks). The stills are never warped.

1. `frames/<part>/prompts.json` → `gen_frames.sh` paints the stills with Codex CLI image generation (`MODEL` and `EFFORT` can be set; keep `MODEL` at gpt-6.2 or above).
2. `mix.py`, `mix_p2.py`, `mix_p3.py` mix voice, music and sound effects into `output/andha-kuan-part<N>.wav`.
3. `scenes/build_part<N>.py` writes the shot list (`scenes/part<N>.json`) from the voice timings and the subtitle file `scenes/part<N>_subs.txt`.
4. `animate.py` renders the shot list to 1080×1920 at 60 fps with the subtitles burned in.
5. `endcard.py` and `startcard.py` make the closing follow card and the "watch the earlier parts first" opening card.

Needs Python with numpy, scipy, soundfile, opencv and Pillow, plus ffmpeg.

## Reels

| Reel | What it is | Style | State |
|---|---|---|---|
| `andha-kuan` | Andha Kuan, a 3-part Hinglish horror story about a village well that takes children | Painted 2D cartoon horror, animated with camera and overlays | All 3 parts built, with covers, captions and cards |
| `matsya-avatar` | Dashavatara 01: The Fish That Asked for Help | Leather puppet (Tholu Bommalata), 2.5D | Posted |
| `kurma-avatar` | Dashavatara 02: The Mountain That Sank | Leather puppet | Built, cover made |
| `varaha-avatar` | Dashavatara 03: The Day Earth Disappeared | Leather puppet | Built, cover made |
| `parashurama-avatar` | Dashavatara 06: The Son Who Brought His Mother Back | Leather puppet | Posted |
| `shiva-sati` | Mahadev and Sati, 5 parts: opens with the rise of Veerbhadra, goes back to show why Shiva was so furious, and ends with his Tandav and the Shakti Peethas | Hand-painted anime film | Parts 1 to 4 posted, part 5 made and not posted yet. Links in `SERIES.md` |
| `gandhari-curse` | Gandhari's curse on Krishna | Leather puppet | Script and puppets, cover made |
| `krishna-and-jara` | Krishna forgives the hunter Jara | Leather puppet (proposed) | Script only on main; build code on branch `claude/project-thread-s5w58i`, never rendered |
| `protein-powder-file` | What protein powder is, concentrate vs isolate, steroid and kidney myths | Halftone Dossier | Built, cover made |
| `gold-printing` | Why India can't just print money and buy gold | Tablet Sketch Explainer | Built, cover made |
| `gold-price-journey` | How the price of gold got where it is | Isometric Infographic | Built, cover made |
| `car-buying` | The Car Buying Map: every cost between showroom and the final bill | Transit Map | Built, cover made |
| `diamond-illusion` | Why engagement rings have diamonds | Comic History Cartoon | Built, cover made |
| `trends/instagram-live-million` | How Instagram Live reaches 15 lakh people at once, after Scout's and Qazi's Lives | Photographic, with a speaking teacher | Built, cover made |
| `diamond-india` | India Se Shuru, India Pe Khatam: the diamond's story from India and back | Art Deco | Built |
| `recap-2026` | 2026 Recap: a year told through the sea, with painted scenes and a few real clips | Hand-painted anime film | Script, prompts and build scripts ready. Paint and render on the PC, start with `HANDOVER.md` |

Music and voices are credited in each reel's `CREDITS` file.
