# Uploading to Instagram (only when the user asks)

Never upload on your own. Uploading publishes content, so it happens only when the user asks for this reel.

## Defaults

- **Post as a trial reel**, Instagram's option that first shows the reel to non-followers only. Turn the trial option on in the share flow, every time, unless the user says otherwise.
- **The file** is `reels/<slug>/output/<slug>.mp4` (1080×1920). Burned-in subtitles stay as they are. Upload `output/subtitles_hinglish.srt` too if the flow allows captions files.
- **Cover:** `output/poster.jpg`, or the frame the user picks.

## Caption rules

- **Don't give away the answer.** The caption teases the question or myth and makes people watch. It never states the verdict or explanation.
  - ✅ "Ghar mein sab kehte hain protein powder steroid hai… sach kya hai? Poori file dekho."
  - ❌ "Protein powder steroid nahi hai, yeh sirf doodh ka protein hai."
- **Structure:**
  1. A hook line in Hinglish: the myth or question in the words people say at home, with 1 emoji.
  2. A "watch till the end" or "poori file dekho" line.
  3. Optionally, one teaser of what the reel covers, without the answer (e.g. "Concentrate vs isolate ka fark bhi").
  4. "Save karo aur us dost ko bhejo jo …": a save and share line.
  5. **"Follow @<user's handle> for more …"**, always, to grow reach.
  6. "Not medical advice." for health topics.
  7. 5 hashtags (topic, fitness, Indian audience). No brand names anywhere.
- **Language:** Hinglish, natural, with no hype words (see [writing-style.md](writing-style.md)).

## Flow

1. Draft the caption and show it to the user together with the account handle. Get a clear yes before posting, every time.
2. The Edits connector (`mcp__edits__*`) can open a project and import media from `~/Movies` or a file the user selected. It has **no publish tool**. To post through the Edits app:
   - copy the MP4 to `~/Movies/`
   - `newProject`, then `importMedia` with that path
   - then use the app's own share or post button (computer use on the Edits app), with the trial reel option on and the caption pasted
3. If posting through the app isn't possible, say so plainly. Give the user the file path, the caption ready to paste, and the steps: Instagram → + → Reel → pick the video → paste the caption → turn on **Trial** → Share.
4. After posting, report where it went and whether it was posted as a trial reel.
