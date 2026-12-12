# Subtitles

- **Language:** Hinglish (Roman script), matching what is said but shortened. A subtitle is a summary of the line, not a transcript.
- **Keyword highlight:** one keyword or number per card in the style's highlight colour, e.g. "Isolate: **90%+** protein".
- **Size and shape:** at most 2 lines, about 30 characters per line, 44–48 px bold sans at 1080 wide.
- **Placement:** lower third, centred, around y ≈ 1475 on a 1920-tall frame. Keep it inside the safe frame (x 60–1020, y 300–1540; see [production.md](production.md#safe-frame-gap-from-the-phone-edges)), clear of the right-side buttons (x > 960, y 1100–1700).
- **Timing:** each card starts with its spoken phrase and holds until the next card. Minimum 1.8 s, and never shorter than the spoken line + 0.6 s.
- **Never cover the subject:** stamps, tags and key labels stay above the caption bar.
- **Burned in, plus an `.srt`:** captions are drawn in the page (they are part of the style), and `script/cues.json` produces `output/subtitles_hinglish.srt` for upload.
- **Stamps and headlines** are short English words, separate from the subtitles.
