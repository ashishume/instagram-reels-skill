# Reels: one shared folder for every computer

Reels are made on a Windows PC and on a Mac. Finished reels live in one Google Drive folder, `Reels`, in the **axpolabs** Google account, which both computers and the phone can open. The old `reels-video` folder in the other account is no longer used (since 2026-12-29). Drive decides what exists and what is posted, not the files on this computer.

Run the commands with any Python 3.8 or newer: `python3` on the Mac. On the PC, use `E:/AI/ComfyUI/venv/Scripts/python.exe`.

**When a reel is finished**, add it without being asked:

```
python skills/instagram-reels/scripts/share_reel.py add <slug>
```

It copies the video, `cover.jpg`, `instagram.txt` and `youtube.txt`, and says what is missing. Add the song with `--music "song, artist"`. Run it again after any change to the video or captions.

**Every reel gets music at 30% volume on Instagram** (the user's rule). The rendered video stays without music: the song comes from Instagram's library and is added in the Edits app, on the Mac or the phone, with its volume at 30% (about −10.5 dB). The voice stays at 100%.

- **Stories of the gods, Ramayana and Puranas:** Rama Theme (From "Ramayana"), Hans Zimmer and A.R. Rahman.
- **Any other reel:** ask which song, unless the user already named one.
- The PC and the Windsor.ai connector can't add a library song. Don't post a reel to Instagram without its music unless the user says so.
- YouTube gets the video without the song. Never mix in a copy taken from a film, Instagram or Spotify.

**Every text names one page to follow** (the user's rule), and it differs per platform:

- **Instagram caption:** `Follow @daily_fictions for more …`
- **YouTube description:** `Follow https://www.youtube.com/@axpolabs for more …`

If a caption, a script or an `instagram.txt` or `youtube.txt` in the shared folder names any other page, change it before posting, and run `add` again if the reel is in the shared folder. The accounts that post stay the same: `aaashishdev` on Instagram and `@axpolabs` on YouTube.

**A reel that belongs to a series starts with its part number** (the user's rule), on Instagram and on YouTube: the part first, then the name, then the usual description.

- First line of the Instagram caption: `Part 1: The Rise of Veerbhadra (Mahadev and Sati)`, then an empty line and the caption.
- YouTube title: `Part 1: The Rise of Veerbhadra | He Is Not Kaal Bhairav #Shorts`, at most 100 characters. The same first line opens the description.
- **The cover shows the part number too**, big enough to read in the profile grid: `PART 1`, `PART 2` and so on, above the title. The name of the series goes in the small line. This holds for every future series, whatever tool makes the cover.
- The numbers come from the series list. A reel that is not part of a series gets no number.

**All parts of a series stay in one folder** (the user's rule): `reels/<series>/part-<n>-<slug>/`, next to the series list, as in `reels/shiva-sati/part-1-veerbhadra/`. The commands still take just the slug.

**Before any upload to YouTube or Instagram**, on either computer:

```
python skills/instagram-reels/scripts/share_reel.py status <name> youtube
python skills/instagram-reels/scripts/share_reel.py status <name> instagram
```

- **Not posted** (exit 0): use the video, cover and texts from that folder. If it prints a NOTE, follow it first: it says, for example, that a private copy is already uploaded.
- **Already posted** (exit 1): stop and tell the user where and when. Post again only if they say so.
- **Not there** (exit 2): look for the reel on this computer and `add` it. If it isn't here either, tell the user it is probably on the other computer. Reels made before 2026-12-29 were cleared from the folder on purpose, except Chhaya Sita and Rama, so for an older reel the check of the account below is the only one.

**Then check the account itself**, because the record only knows what was logged. Compare the story, not just the title: titles and captions change.

- **YouTube:** https://www.youtube.com/@axpolabs/shorts shows the public Shorts. Private ones show only in YouTube Studio, or in the Windsor.ai data (`youtube`: `video`, `video_title`, `privacy_status`).
- **Instagram:** https://www.instagram.com/aaashishdev/. Reels go out as **trial reels**, and those do not show on the profile page. Read the account's post list through Windsor.ai (`instagram`: `timestamp`, `media_permalink`, `media_caption`), which includes trial reels.

If the reel is there but not in the record, don't post it. Write it down with `done` and tell the user. If it has no folder yet, make one first with `add <slug> --no-video`.

**Right after an upload**, write it down, so the other computer knows:

```
python skills/instagram-reels/scripts/share_reel.py done <name> youtube --link <url>
```

Once a reel is on both, `done` deletes its video, cover and texts from the shared folder by itself (the user's rule). Only `posted.txt`, with the links, stays in `Posted`: it is the record against posting twice. So run `done` only for a post you have seen on the account. Deleted files stay in Drive's trash for 30 days.

**Keep every list current, without being asked.** In the same turn as an upload, or when the user says they posted one, run `done` and update the reel's series list, if it has one (`reels/DASHAVATARA-PLAN.md`, `reels/pahadi-rider/SERIES.md`, `reels/shiva-sati/SERIES.md`), with the link for each platform. Log only what you have seen on the account, and the right version when a story has two.

If Google Drive or its `Reels` folder isn't found, say so and ask the user to start Drive or sign in to the axpolabs account. Don't make a new `Reels` folder in another account. Don't upload without the check.

Uploading still needs the user's yes for that reel. The steps are in [instagram-upload.md](skills/instagram-reels/references/instagram-upload.md).
