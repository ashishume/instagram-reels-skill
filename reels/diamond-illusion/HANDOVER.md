# Handover: "The Diamond Illusion File" reel → Codex

You're picking up an Instagram reel that's half done. The script and voiceover are finished and timed. What's left is the picture: generate the puppet part sheets (that's why this comes to you, since you can generate images), build the animation in the **Comic History Cartoon** style, mix and render.

Read this file end to end before starting. The **house rules** in section 2 override anything in the style guide.

---

## 1. Where everything is

| What | Path |
|---|---|
| Repo (git, pushed to github.com/ashishume/instagram-reels-skill, branch `main`) | `~/Downloads/instagram-reels/instagram-reels-skill` |
| This reel | `reels/diamond-illusion-file/` |
| House skill (rules for every reel) | `skills/instagram-reels/SKILL.md` and `skills/instagram-reels/references/*.md` (read `production.md`, `subtitles.md`) |
| Animation library (Lemo-Opuscar) | `~/lemo-opuscar` (Python venv: `~/lemo-opuscar/.venv/bin/python`) |
| The style guide | `~/lemo-opuscar/styles/comic-history/STYLE.md` (read fully) and `DEMO.md` (read after writing the treatment) |
| Style demo source (copy techniques only, never its story, characters or timings) | `~/lemo-opuscar/styles/comic-history/demo/` (`index.html`, `tools/extract.py`, `tools/sheets.json`, `mix.py`, `build.sh`) |
| Image generation helper | `~/lemo-opuscar/core/image/gen_image.py` (`--check` first) |
| Render tools | `~/lemo-opuscar/core/render/` (`events.mjs`, `video.mjs`, `still.mjs`, `mux.sh`, `srt.py`) |
| Previous reel to copy pipeline from | `reels/gold-printing-file/` (`build.sh`, `mix.py`, `html/fetch_fonts.mjs`) |

### State of this reel folder

```
reels/diamond-illusion-file/
  script/SCRIPT.md       ✅ final script (draft 3): scenes, visuals, VO, caption, fact notes
  script/cues.json       ✅ subtitle cues (final timings) → used for the .srt
  audio/take1.mp3        ✅ chosen ElevenLabs take (Hindi, voice "Guru – Wise & Intense Folklore Narrator"), 62.0 s raw — git-ignored
  audio/vo_final.wav     ✅ processed voice: pauses capped at 0.42 s (longer breaths kept at 3 spots), 0.5 s lead-in, atempo 1.08, 48 kHz mono — git-ignored
  audio/words.json       ✅ Whisper word timings of take1 (Devanagari)
  audio/timemap.json     ✅ take-1 time → final time map
  audio/segments.json    ✅ phrase start times (final timeline)
  prep_vo.py             ✅ take1.mp3 → vo_final.wav + timemap.json   (done; rerun only if you change TEMPO/CAP)
  make_timeline.py       ✅ writes html/timeline.js (window.DUR, window.CUES, window.SEC) + script/cues.json + audio/segments.json
  html/timeline.js       ✅ generated — DUR = 59.63 s
  html/index.html        ❌ TODO — the film
  html/fonts.css, fetch_fonts.mjs  ❌ TODO
  gen/, parts/           ❌ TODO — part sheets and cut parts (git-ignored media)
  mix.py, build.sh, CREDITS        ❌ TODO
  output/                ❌ TODO — final MP4, .srt, poster, stills (git-ignored)
```

### Scene timing (final seconds, from `html/timeline.js`)

| Section key | Starts at | Scene |
|---|---|---|
| `hook`  | 0.46  | Scene 1 — weddings / proposal / anniversary → "why a diamond?" → "kahaani 1870" |
| `mine`  | 12.21 | Scene 2 — South Africa mines, supply jumps |
| `scale` | 18.00 | Scene 3 — supply up = price down; "yahin se shuru hua ek khel" |
| `vault` | 23.55 | Scene 4 — big players lock diamonds in a vault |
| `ad`    | 28.44 | Scene 5 — 1947 ad; "diamond hamesha ke liye"; sagaai = diamond ring |
| `lab`   | 38.99 | Scene 6 — "aur aaj?" lab-grown same diamond; natural prices ≈ ⅓ down |
| `end`   | 46.70 | Scene 7a — rare only if big & flawless; marketing made it the symbol of love |
| `ask`   | 53.14 | Scene 7b — "natural ya lab-grown? Comment mein batao" + hold to 59.63 |

Per-phrase cues (21 cards, with `**keyword**` highlights) are in `window.CUES` in `html/timeline.js`. Use them for subtitles and for timing actions to the voice. **Don't change the audio timing**; time the picture to it.

---

## 2. House rules (non-negotiable, override the style guide)

1. **Light theme always.** Warm cream paper grounds. No dark or black frames anywhere. The style's "serious darker panel" register is **not used** in this reel. The style's table colour (#7B6A57) is fine only as a thin border when the page pulls back; prefer a light warm table.
2. **Format:** 1080×1920, **60 fps**, H.264, SDR, −14 LUFS. Lay out in 1080×1920 units. Render with `--size 1080x1920 --fps 60`; pass `60` to `mux.sh`. Not 4K.
3. **Safe frame:** every headline, label, year tag, number, bubble, stamp, key visual and subtitle stays inside **x 60–1020, y 300–1540**. Headlines start at y ≥ 320. Keep x > 960, y 1100–1700 free of text (Instagram buttons). Only background art may bleed. Subtitles sit about y 1400–1500. Draw the safe-frame lines on the contact sheet and fix anything that crosses.
4. **Sound: no background music.** The mix is voice + a few **dry** foley hits (paper slaps, stamp thumps, paper slides, soft pops, scissor clicks, pin clicks) + a very low room tone. This overrides the style's tuba/accordion score.
5. **Banned sounds:** no whoosh/swoosh, chime, ding, bell, glockenspiel, music box, sparkle, plink, clink, glass, **slide whistle**. Silent cuts are fine. Before mixing, `grep -niE "whoosh|bell|ding|chime|clink|plink|sparkle|glock|whistle" mix.py` must find nothing that gets called.
6. **Characters are alive, not slop.** Expressive poses, blinks, glances, head swaps, squash-and-stretch, reactions timed to the voice. No robot or mascot figures, no glossy "AI" look.
7. **Smooth motion everywhere.** Every scene moves. Puppets step on twos (the style's rule) with spring overshoot, but camera, shadows and props move every frame with easing. No static slides.
8. **No brand names.** No real company, logo, agency or exact trademarked slogan on screen. The 1947 ad is a generic newspaper ad with no logo; the slogan is only paraphrased in the Hindi VO.
9. **No visual recap** of earlier scenes (no grid or collage of panels at the end). End on the comment question, held long enough to read.
10. **No "next reel" mention**, and **no library sign-off** (the demo's "LemoLab × …" end card belongs to the demo only).
11. **Language:** subtitles in Hinglish (Roman script), from `CUES`. Stamps and headlines in short English. The style's Chinese lines are **not used**.
12. **Never commit media.** `output/`, `*.mp3`, `*.wav`, `*.png` sheets and parts are git-ignored; check `git status` before any commit. Commit only when the user asks.

---

## 3. Style adaptations for this story

Comic History Cartoon is built for countries fighting over a map. Here, the "sides" are **the diamond trade vs. the buyer**. Keep its grammar (one comic page of panels on a table, cut-paper puppets with brass split pins, paper actions, printed-map look, caption boxes, year tags), and map the native moves to the story:

| Scene | Native move / staging |
|---|---|
| 1 Hook | Three narrow panels, like an album page: mehendi-hand ring exchange with clapping relatives; café proposal (he kneels, she covers her mouth, nods); older anniversary couple (box slid across, she laughs). Camera pushes into the last ring; a big inked "?" draws on. On "kahaani", whip across a gutter to an **1870** year tag. |
| 2 Mine | **Printed map** of southern Africa (engraved coasts, graticule, small-caps SOUTH AFRICA). The miner hops in; a **pin on the map** at Kimberley; paper diamonds pour from the pit and pile up. |
| 3 Scale | A paper balance scale: stones keep dropping on the SUPPLY pan; a price tag slides down; the top-hat trader wipes his brow; **stamp: PRICE ↓** (stamp thump, small shake). On "khel" he narrows his eyes and rubs his hands (head swap). |
| 4 Vault | **Cut along the dotted line**: a dashed line prints around the stone pile, scissors snip, most of the pile is lifted (big shadow) into a riveted paper vault; the door slaps shut with a wink. Only a trickle reaches a tiny shop window; the price tag climbs back. Small slip pasted under the year tag: "TOP 5 MINERS ≈ 70% (2024)". |
| 5 Ad | **Layer on layer**: a 1940s newspaper ad (generic couple, no logo, no slogan text) is slapped onto the page; year tag **1947**. The couple steps out of the ad: he kneels, she gasps → smiles. The page "prints" to colour and becomes the café proposal from Scene 1 (callback), with a phone-flash pop. |
| 6 Lab | Split panel: the miner with a diamond (left), a scientist pulling the same diamond out of a machine (right, grinning). Both stones drop under a jeweller's loupe: **SAME CARBON**. A paper price line falls from a "2022" tag; **stamp: −⅓**. "Aur aaj?" lands on a whip to the present. |
| 7 End + ask | Back to the bride's ring, close up. A jeweller's tag tears into **STONE \| STORY** (tear it back), with the STORY half bigger. Then two paper ring boxes pop open, labelled **NATURAL** and **LAB**, with a paper comment bubble between them. On-screen text, held to the end: *Natural ya lab-grown? Comment karo 👇*. Optional final page pull-back, but **no** recap grid of all panels. |

- **Colours:** paper #F1E8D2, ink #2B2219, side A (the trade) deep print teal or green, side B (the buyer and couples) warm rose or coral, diamond pale ice blue #CFE6EE with white facets, accent red #C8463A for stamps and scissors, brass pins #D9B158, caption card #F5E9C4. All opaque, no translucency.
- **Type (OFL):** IM FELL English SC for place names and labels; Old Standard TT for **every number** (lining figures, so 1870 doesn't read "I870"); Lilita One for stamps and shouts. Subtitles go in the style's comic caption boxes at the bottom (pale yellow card, ink border), Hinglish only, one or two lines, `**keyword**` in accent red. Each caption holds ≥ max(1.8 s, speech + 0.6 s); the CUES already respect the speech.
- **Speech bubbles** are optional and only for one-word reactions in the upper half (e.g. trader "HMM…", bride "!"), one bubble on screen at a time, never over the subtitles.

---

## 4. Image generation (your part)

Per `STYLE.md` §10, the puppets must come from generated **part sheets on flat chroma green** (`#00FF00`), one sheet per character: four expression heads, hat or hair, torso, upper arms, forearms with hands, legs, props, a pin at each joint. No text, no letters, no logos, no flags. Then cut them with the demo's `tools/extract.py` into `parts/*.png` + `parts/index.json` + a numbered debug sheet for reading pivots.

1. `~/lemo-opuscar/.venv/bin/python ~/lemo-opuscar/core/image/gen_image.py --check`
2. Read `~/lemo-opuscar/styles/comic-history/demo/tools/sheets.json` for the prompt **format** only; write new prompts for these characters.
3. Tell the user how many images you'll generate (below: 7 sheets) before generating, then save them to `reels/diamond-illusion-file/gen/`.

| # | Sheet | Character / contents | Heads (4) |
|---|---|---|---|
| 1 | `sheet-bride-groom` | Indian bride (red lehenga, mehendi hands, nose ring) + groom (sherwani, safa) | bride: smiling, shy, surprised, laughing · groom: proud, nervous, smiling, wink |
| 2 | `sheet-proposal` | young café couple (casual modern clothes; he can kneel, she covers her mouth) | her: neutral, gasp (hands to mouth), teary-happy, nodding smile · him: hopeful, nervous, relieved, grin |
| 3 | `sheet-elders` | older anniversary couple (kurta, saree, grey hair, glasses) | each: warm smile, laugh, surprised, fond |
| 4 | `sheet-miner` | 1870s miner (rolled sleeves, hat, pick, sack) | neutral, effort, astonished (eyebrows up), cheeky |
| 5 | `sheet-trader` | Victorian top-hat diamond trader (waistcoat, pocket watch, moustache), **fictional**, not a real person | worried (sweat), scheming (narrow eyes), smug wink, shocked |
| 6 | `sheet-scientist` | modern lab scientist (lab coat, goggles, gloves) | focused, proud grin, surprised, explaining |
| 7 | `sheet-props` | props: diamond (large, faceted), engagement ring, ring boxes ×2 (open/closed), balance scale (beam + 2 pans), vault with door, pick, loupe, lab machine, jeweller's tag, rubber stamp, scissors (red handles) | — |

Props that are just shapes (price line, year tags, stamps' text, map, caption boxes) are drawn in code, as in the demo.

Style notes for every prompt: flat cut-paper look, opaque card colours from the palette in §3, thick warm-ink outlines, oversized round heads, friendly and expressive faces, each part separated with space between parts on pure `#00FF00`, no shadows on the green, no text.

---

## 5. Build steps

1. Write `script/TREATMENT.md` first (panels, camera path, native moves per scene, palette, type, sound list), then read `DEMO.md`.
2. Copy fonts: `html/fetch_fonts.mjs` + `fonts.css` (adapt from the gold reel; fonts IM FELL English SC, IM FELL English, Old Standard TT, Lilita One).
3. Build `html/index.html` from the demo's techniques: page camera, panels in their own canvases at 1:1, printed map (southern Africa; build a small map JSON as the demo's `tools/europe_map.py` does, from Natural Earth via world-atlas), puppet rigs (FK + two-bone IK), patches, cut, tear, stack, caption boxes driven by `window.CUES`, scene times from `window.SEC`, `window.DUR` = 59.63.
   - Page contract: `window.render(t)`, `window.DUR`, `window.EV` (sound events: `{t, type}` for slaps, stamps, snips, pops), `window.TEXTS` (for the read check), `window.READY`.
   - Canvas: `viewBox`/backing 1080×1920 units scaled to the viewport, `const FPS = 60`.
4. Stills: `cd ~/lemo-opuscar && node core/render/still.mjs <reel>/html <t>`, every 3–5 s → a contact sheet with the safe frame drawn. Check: light throughout, motion in every scene, safe frame, stamps not over subtitles, nothing cut at edges, characters read well.
5. `mix.py`: adapt from `reels/gold-printing-file/mix.py` with **no music**. Voice = `audio/vo_final.wav` (compressed); dry foley from `output/events.json`; very low room tone. Write `output/mix.wav`.
6. `build.sh` (adapt from the gold reel; skip `prep_vo.py` and `make_timeline.py` if the audio is untouched):
   ```sh
   node core/render/events.mjs "$HERE/html" --size 1080x1920 --out "$OUT/events.json"
   "$PY" "$HERE/mix.py"
   node core/render/video.mjs "$HERE/html" --fps 60 --workers 8 --size 1080x1920 --out "$OUT/video.mp4"
   sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/diamond-illusion-file.mp4" 60 0
   "$PY" core/render/srt.py "$HERE/script/cues.json" "$OUT/subtitles_hinglish.srt"
   ```
7. QA: `ffmpeg -i output/diamond-illusion-file.mp4 -vf blackdetect=d=0.1 -f null -` (no hits), loudness ≈ −14 LUFS, length ≈ 59.6 s, the last seconds show the comment question and no "next reel" or library branding.
8. `CREDITS`: voice (ElevenLabs eleven_v4, "Guru – Wise & Intense Folklore Narrator"), part sheets (your image generator), map (Natural Earth), fonts (OFL), style (Lemo-Opuscar Comic History Cartoon).

## 6. Deliver

- `output/diamond-illusion-file.mp4` (1080×1920, 60 fps, SDR), `output/subtitles_hinglish.srt`, `output/poster.jpg`, contact sheet.
- Report the honest final length and anything unverified.
- Don't upload anywhere. Posting is a separate step the user asks for (Edits app, as a trial reel; caption in `SCRIPT.md`, which ends "Follow @aaashishdev for more such stories").

## 7. Facts (already checked; don't add new claims on screen)

See **Fact notes** in `script/SCRIPT.md`. On-screen numbers allowed: 1870, 1947, 2022, −⅓, "TOP 5 MINERS ≈ 70% (2024)". Natural-diamond price "≈ ⅓ down since 2022" should be re-checked before posting.
