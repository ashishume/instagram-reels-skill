# Preparing a reel for Instagram and YouTube

**The user posts by hand (their rule, since 2026-12-30).** Never upload, and don't offer to. Use this file for the captions, the cover and the song, and put everything in the shared folder. The upload steps below are kept only in case the user asks for uploads again.

## First: the shared folder and the duplicate check

Both computers do this before any upload, to YouTube or Instagram. Run `share_reel.py status <name> youtube|instagram`, then compare with the account itself: https://www.youtube.com/@axpolabs/shorts, or the post list of `aaashishdev`. After posting, run `share_reel.py done <name> youtube|instagram --link <url>`. The full rule is in [CLAUDE.md](../../../CLAUDE.md).

- **A song from Instagram's library** can only be added in the Edits app: on the Mac (see *Through the Edits Mac app*) or on the phone. The Windows PC can't add one.
- **YouTube (@axpolabs)** goes through the Windsor.ai connector: `upload_video`, private first, then public after a look in Studio. It allows 100 MB a file, and 1 upload a day on the plan of December 2026.

## Defaults

- **Post as a trial reel**, Instagram's option that first shows the reel to non-followers only. Turn the trial option on in the share flow, every time, unless the user says otherwise.
- **The file** is `reels/<slug>/output/<slug>.mp4` (HD 1080×1920, 60 fps, SDR). Burned-in subtitles stay as they are. Upload `output/subtitles_hinglish.srt` too if the flow allows captions files.
- **Cover:** `reels/covers/output/cover-<slug>.jpg` (made with the reel; see *Every reel gets a cover* in SKILL.md), or the frame the user picks.
- **Music: always confirm the song, before every post.** The volume is always 30%, and [CLAUDE.md](../../../CLAUDE.md) says which song goes with which kind of story. Never post a reel without an answer about music, even if the user didn't mention it. A song can't be counted on to go in after posting.
  - Offer the song CLAUDE.md names for that kind of story, or else the one from the last related reel: "Same song as last time, *title* by *artist*, at 30%?" The user can pick another song, or say no song. In Edits, `elements` on that reel's project shows its song, start point and volume.
  - Songs used so far, with the volumes they had before the 30% rule: Rama Avatar and Chhaya Sita "Rama Theme (From "Ramayana")" by Hans Zimmer, A.R. Rahman (40%, −8 dB); Parashurama Avatar "O Paalanhaare Flute" by Rup Music (20%, −14 dB); Vamana Avatar "Shri Krishna - Flute" by Jackey Mishra (21%, −13.5 dB); Pahadi Rider "Halcyon" by Youzee Music.
  - If the user wants a song from Instagram's library, post through Edits, because the connector can't add one.
  - If the way of posting changes after the yes, for example from the connector to Edits, ask about music again.

## Caption rules

- **Don't give away the answer.** The caption teases the question or myth and makes people watch. It never states the verdict or explanation.
  - ✅ "Everyone at home says protein powder is a steroid. Is it? Watch till the end."
  - ❌ "Protein powder isn't a steroid, it's just milk protein."
- **Structure:**
  1. A hook line in English: the myth, question or story in plain everyday words, with 1 emoji.
  2. A "watch till the end" line.
  3. Optionally, one teaser of what the reel covers, without the answer (e.g. "Plus: concentrate vs isolate").
  4. "Save this and send it to the friend who …": a save and share line.
  5. **"Follow @daily_fictions for more …"** in every Instagram caption. This is the only page an Instagram caption names (the YouTube description names the YouTube channel instead). If a saved caption says to follow any other page (`@aaashishdev`, `@daily_new_stories9`, `@axpolabs` …), change it to `@daily_fictions` before showing or posting it. Use another page only if the user asks for it for that reel. This is about the caption only: the account that posts is still `aaashishdev`.
  6. "Not medical advice." for health topics.
  7. 5 English hashtags: popular, high-reach tags for the story's category (horror, mythology, crime, health, money …), plus one for the exact topic. No brand names anywhere.
  - **A series:** the part number and the name come before everything else, e.g. `Part 1: The Rise of Veerbhadra (Mahadev and Sati)`, as the first line of the Instagram caption, at the start of the YouTube title and as the first line of its description (the user's rule, see CLAUDE.md).
- **Language:** always English, for the caption and the hashtags, even when the voiceover is Hindi or Hinglish. Natural, with no hype words (see [writing-style.md](writing-style.md)).

## YouTube title and description (always)

Whenever you give a caption, also give a YouTube Shorts title and description, without being asked. Both are in English and follow the same rules: tease, never give the answer, no brand names.

- **Title:** under 100 characters, with the words people search for (the place, person or topic) near the front, ending in `#Shorts`.
- **Description:** 2–4 short lines (the hook, what the story covers, whether it is folklore, scripture or fact), "Follow https://www.youtube.com/@axpolabs for more …" (the user's rule: on YouTube always this channel, no other page), then 3–5 of the same category hashtags.

## Flow

Post through the **Windsor.ai connector** (its tools include `get_connectors`, `list_actions`, `upload_files` and `execute_action`). It works from any computer, and the user copies nothing.

1. **Check the file.** This prints the video path and the saved caption, and stops if Instagram would refuse the file or if it was posted before. It needs PyAV, so on the Windows PC run it with ComfyUI's Python:

   ```powershell
   E:/AI/ComfyUI/venv/Scripts/python.exe skills/instagram-reels/scripts/post_reel.py check <slug>
   ```

   For other file names or stories in parts, add `--video` and `--caption`. `list` shows every video and whether it is in the post log. The log misses most posts made by hand, so also compare with the captions of the account's latest posts (`get_data`: `timestamp`, `media_id`, `media_permalink`, `media_caption`).
2. **Check the account.** `get_connectors` must list `aaashishdev` under `instagram` > `accounts`. If it is under `inactive_accounts` or missing, get the sign-in link from `get_connector_connect_info` and let the user sign in. Changing the Instagram password always breaks the link.
3. **Ask once.** First settle the music (see *Defaults*): every reel gets a song at 30% volume, so post through Edits unless the user says to post without it. The connector can't add a song from Instagram's library, a posted reel can't be fixed from here, and `delete_media` works only for accounts connected with Facebook. The posted Pahadi Rider reels use "Halcyon" by Youzee Music, added in the Instagram app. A song can be mixed into the video only from a file the user is licensed to use, never from a copy taken off Instagram or Spotify. Then show the account, video, caption, music, cover, trial reel or normal, and AI label on or off (suggest on when the pictures or voice are AI-made). Get a clear yes before posting, every time.
4. **Upload the file.** `upload_files` with action `upload_video`. Run the curl command it returns on the file from step 1. If there is a `covers/output/cover-<slug>.jpg`, send it the same way with `upload_image`. The links last 30 minutes and nothing is public yet.
5. **Post.** `execute_action` with action `create_video_post`:
   - `video_url` and `caption`, exactly as approved
   - `trial_params: {"graduation_strategy": "MANUAL"}` for a trial reel; leave it out for a normal one
   - `is_ai_generated: true` if the user said yes to the label. It can't be added through the connector later
   - `cover_url` for a cover file, or `thumb_offset` in milliseconds for a frame of the video, never both. With neither, the first frame is the cover
6. **Never post twice.** If step 5 times out or gives an unclear error, look at the account's latest posts with `get_data` before trying again.
7. **Write it down.** Run `post_reel.py log <name> <media_id> --link <url>`, adding `--public` if it was not a trial reel. `<name>` is the video file without `.mp4`. Then set the status to Uploaded in the series list, if the reel has one.
8. **Report** the link and whether it went out as a trial reel.

Limits: 300 MB, 3 seconds to 15 minutes. Posts go out at once, because Instagram's API has no scheduling. It also can't add music from Instagram's library, so the sound must already be in the video.

### Through the Edits Mac app

Use this on the Mac when the user asks for Edits, or wants a song from Instagram's library, which the connector can't add. The Edits connector (`mcp__edits__*`) has **no publish tool**, so sharing needs computer use on Edits (`com.burbn.basel.mac`).

1. **Get a clear yes, every time.** Show the user the account, video, cover, full caption, and the music with its volume, or "no song". If the user hasn't answered about music for this reel, ask now (see *Defaults*). Ask whether to turn on **Add AI Label**.
2. **Check the account** in Edits > Settings. Edits holds one account at a time; to switch, the user logs out and signs in themselves.
3. **Set up the project.** Copy the MP4 and the cover to `~/Movies/`, start a new project, import the MP4 and add it to the timeline. If dragging doesn't land, open the clip and use its **Add to timeline** button.
4. **Music, always, at 30% volume**, with the song the user confirmed (see *Defaults*). Search Edits' Audio panel, add the track with the playhead at 0, and set the clip volume to 30%, which is −10.5 dB. The copy saved to the Mac loses licensed music longer than 60 seconds; the version shared to Instagram keeps it.
5. **Export settings:** 1080p (FHD), 9:16, High, **SDR**, and the video's own frame rate. Never 4K or HDR. Then **Export**, and **Share to Instagram** when it finishes.
6. **Fill in the share window:**
   - check that **"Sharing as …"** shows the right account
   - type the caption
   - **Edit cover** > **Import** > the cover image > **Done**
   - scroll down and turn on **Trial reel**; Trial settings stays on Manual
   - set **Add AI Label** as the user answered
7. **Screenshot and check it all, then Share.** If the account is wrong, stop. If there is no Trial reel switch, stop and ask before posting a normal reel. (`aaashishdev` has the switch; `daily_new_stories9` didn't on 2026-12-22, with 3 followers.)
8. **Report** the account, the link, and whether it went out as a trial reel. For a Dashavatara reel, update `reels/DASHAVATARA-PLAN.md`.

**If neither the connector nor Edits can be used**, say so plainly. Give the user the file path, the caption ready to paste, and the steps: Instagram → + → Reel → pick the video → paste the caption → turn on **Trial** → Share.
