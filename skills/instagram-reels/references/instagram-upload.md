# Uploading to Instagram (only when the user asks)

Never upload on your own. Uploading publishes content, so it happens only when the user asks for this reel.

## Defaults

- **Post as a trial reel**, Instagram's option that first shows the reel to non-followers only. Turn the trial option on in the share flow, every time, unless the user says otherwise.
- **The file** is `reels/<slug>/output/<slug>.mp4` (HD 1080×1920, 60 fps, SDR). Burned-in subtitles stay as they are. Upload `output/subtitles_hinglish.srt` too if the flow allows captions files.
- **Cover:** `reels/covers/output/cover-<slug>.jpg` (made with the reel; see *Every reel gets a cover* in SKILL.md), or the frame the user picks.

## Caption rules

- **Don't give away the answer.** The caption teases the question or myth and makes people watch. It never states the verdict or explanation.
  - ✅ "Everyone at home says protein powder is a steroid. Is it? Watch till the end."
  - ❌ "Protein powder isn't a steroid, it's just milk protein."
- **Structure:**
  1. A hook line in English: the myth, question or story in plain everyday words, with 1 emoji.
  2. A "watch till the end" line.
  3. Optionally, one teaser of what the reel covers, without the answer (e.g. "Plus: concentrate vs isolate").
  4. "Save this and send it to the friend who …": a save and share line.
  5. **"Follow @daily_new_stories9 for more …"** in every Instagram caption unless the user specifies another handle.
  6. "Not medical advice." for health topics.
  7. 5 English hashtags: popular, high-reach tags for the story's category (horror, mythology, crime, health, money …), plus one for the exact topic. No brand names anywhere.
- **Language:** always English, for the caption and the hashtags, even when the voiceover is Hindi or Hinglish. Natural, with no hype words (see [writing-style.md](writing-style.md)).

## YouTube title and description (always)

Whenever you give a caption, also give a YouTube Shorts title and description, without being asked. Both are in English and follow the same rules: tease, never give the answer, no brand names.

- **Title:** under 100 characters, with the words people search for (the place, person or topic) near the front, ending in `#Shorts`.
- **Description:** 2–4 short lines (the hook, what the story covers, whether it is folklore, scripture or fact), a follow line for @daily_new_stories9, then 3–5 of the same category hashtags.

## Flow

1. Draft the caption and show it to the user together with the account handle. Get a clear yes before posting, every time.
2. Post through the Edits Mac app. The Edits connector (`mcp__edits__*`) has **no publish tool**, so it takes both the connector and computer use on Edits (`com.burbn.basel.mac`):
   - copy the MP4 to `~/Movies/` (the only folder the connector can import from)
   - `newProject`, `importMedia` with that path, `setTitle`, `saveProject`
   - `setExportSettings`: 1080p, nineBySixteen, High, **SDR**, 60 fps (HD 60 fps, never 4K, never HDR)
   - in the app: **Export** (top right). It renders for about 1 minute, then shows **Share to Instagram**
   - the Share to Instagram window: check **"Sharing as aaashishdev"**. Click the Caption box, then type with `target: "focused"`
   - scroll down and turn on **Trial reel**. Trial settings stays on Manual; Audience greys out when trial is on
   - **Add AI Label**: ask the user (the voiceover is AI-generated)
   - **Share**, then wait for the upload to finish and screenshot the result
3. If posting through the app isn't possible, say so plainly. Give the user the file path, the caption ready to paste, and the steps: Instagram → + → Reel → pick the video → paste the caption → turn on **Trial** → Share.
4. After posting, report where it went and whether it was posted as a trial reel.
