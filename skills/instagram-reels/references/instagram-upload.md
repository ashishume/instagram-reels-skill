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

Post through the **Edits Mac app** only. Don't use third-party publishing connectors or Meta's API. The Edits connector (`mcp__edits__*`) has **no publish tool**, so sharing needs computer use on Edits (`com.burbn.basel.mac`).

1. **Get a clear yes, every time.** Show the user the account, video, cover, full caption, and any music with its volume. Ask whether to turn on **Add AI Label** (the voiceover is AI-generated).
2. **Check the account** in Edits > Settings. Edits holds one account at a time; to switch, the user logs out and signs in themselves.
3. **Set up the project.** Copy the MP4 and the cover to `~/Movies/`, start a new project, import the MP4 and add it to the timeline. If dragging doesn't land, open the clip and use its **Add to timeline** button.
4. **Music, only if the user asks.** Search Edits' Audio panel, add the track with the playhead at 0, and set the clip volume in dB (20% is −14 dB). The copy saved to the Mac loses licensed music longer than 60 seconds; the version shared to Instagram keeps it.
5. **Export settings:** 1080p (FHD), 9:16, High, **SDR**, and the video's own frame rate. Never 4K or HDR. Then **Export**, and **Share to Instagram** when it finishes.
6. **Fill in the share window:**
   - check that **"Sharing as …"** shows the right account
   - type the caption
   - **Edit cover** > **Import** > the cover image > **Done**
   - scroll down and turn on **Trial reel**; Trial settings stays on Manual
   - set **Add AI Label** as the user answered
7. **Screenshot and check it all, then Share.** If the account is wrong, stop. If there is no Trial reel switch, stop and ask before posting a normal reel. (`aaashishdev` has the switch; `daily_new_stories9` didn't on 2026-12-22, with 3 followers.)
8. **Report** the account, the link, and whether it went out as a trial reel. For a Dashavatara reel, update `reels/DASHAVATARA-PLAN.md`.

If Edits can't post, say so plainly. Give the user the file path, the caption ready to paste, and the steps: Instagram → + → Reel → pick the video → paste the caption → turn on **Trial** → Share.
