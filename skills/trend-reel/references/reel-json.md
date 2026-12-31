# reel.json

One file describes the whole reel. `reels/trends/instagram-live-million/reel.json` is a full example.

```jsonc
{
 "slug": "folder-name",
 "trend": "what was trending, where and when",
 "lang": "hi",                 // hi = Hinglish, en = English
"crf": 20,                    // optional: a smaller file. Leave it out for 18; use 20 when the video is over 100 MB
                              // in a line's "sub", a lone | starts a new subtitle card
 "look": "real",               // real, pahadi, or epic (grand painted anime film, for stories of the gods)
 "voice": "Vasant",            // optional. Default: Vasant (hi), Akshat (en)
 "recording": "audio/narration.mp3",   // optional: a finished recording of the whole script, e.g. from ElevenLabs, used instead of the local voice
 "speed": 1.0,                 // optional
 "cast": {"teacher": "a full description of an invented person, from the waist up"},
 "bed": [{"sound": "market", "line": 1, "to": 2, "db": -34}],   // quiet background, from line .. to line
 "lines": [ ... ],
 "music": [{"file": "audio/drums.wav", "at": 35.5, "from": 0, "for": 12, "db": -13, "out": 2}],   // optional, only when the user wants music in the video itself: our own 48 kHz wav, "at" in seconds of the video. "duck": 8 = how many dB it goes down while the voice speaks
 "first": 0,                   // optional: the number of the first line. 0 puts an opening line before line 1 without renaming the other shots
 "tail": 1.8,                  // optional: seconds after the last word, e.g. 6 for an end card
 "end_card": {"shot": "s20c", "title": "...", "sub": "...", "note": "where to watch the rest", "covers": ["covers/output/cover-x.jpg"]},   // optional, only when the user asks for text on the video
 "cover": {"shot": "s03", "kicker": "Topic", "title": ["two short", "lines"], "part": 2}   // "part" only for a series: a big "PART 2" on the cover. A folder called part-2-<slug> sets it by itself
}
```

## A line

| Field | Meaning |
|---|---|
| `say` | What the voice says. Hindi in Devanagari, with English words spelled in Devanagari too (लाइव, सर्वर). Numbers as words |
| `sub` | The subtitle, in Hinglish. `**` marks the words to highlight. Needed for Hindi; in English it defaults to `say` |
| `pause` | Silence after the line in seconds (0.35) |
| `tag` | Short English headline at the top, 26 letters at most, with a soft thump |
| `counter` | `{"start": 0, "to": 1280000, "label": "watching"}`: a number that runs up while the line is spoken |
| `sub_y` | How far down the subtitles of this line sit, in pixels of 1920. Leave it out for the usual place (1330); use about 1080 when they would cover a small person or a face |
| `cards_at` | How far down the headline and counter sit, in pixels of 1920. Leave it out for the top (330); use about 1000 when a face would be covered |
| `sfx` | `[{"sound": "glass", "at": 1.2, "for": 2, "db": -20}]`, seconds from the start of the line |
| `shot` | The picture for this line. Without it, the shot before stays on screen |
| `cuts` | More shots during the same line, or in the silence after it: a list of shots, each with `at`, the second it starts, counted from the start of the line. They are named `s03b`, `s03c` and so on. Together with a long `pause` this makes a scene without voice |

## A shot

Shots are named after their line: line 3 is `s03`.

| Field | Meaning |
|---|---|
| `picture` | What the first frame shows: subject, place, light, camera distance. The look is added by itself |
| `motion` | What moves: strong, simple actions, and who or what stays in place. End with "The camera is completely still, no zoom, the framing never changes." If a shot is about evening or is the last one, add "The light stays the same until the last frame", or it may fade to black. The model exaggerates camera moves: a "slow push in" ended inside a black phone screen. Use a move only in a shot without people. Never write "tripod" or "slow motion" |
| `refs` | Pictures to paint from: a name from `cast`, or an earlier shot. Start `picture` with "Exactly the same man as in the attached portrait" |
| `talk` | `true`: the person speaks this line to the camera, and the lips follow our own voice. Paint the face large, with the mouth slightly open |
| `file`, `from` | The user's own clip, e.g. `own/scout.mp4`, starting at second `from`. Its own sound is not used. While the file is missing, `picture` is used instead |
| `credit` | Small line under the subtitles while an own clip is on screen: what it shows and who filmed it, e.g. "X at the finale. Video: Y, CC BY 3.0" |
| `note` | Small line at the top while this shot is on screen, e.g. the book a story comes from. Not together with `tag` |
| `note_at` | Height of the `note` in pixels, 330 if left out. 1480 puts it under a one-line subtitle, away from faces |
| `loop` | `true`: the clip also ends on its own first picture. Use it when things vanish, strangers walk in, or faces lose their smile towards the end |
| `end` | The picture the clip ends on, for a slow change such as a figure turning into a silhouette. A name from `cast`; that entry may be `{"picture": "...", "refs": ["s09"]}` so it is painted from the shot itself. Not together with `loop` |
| `cam` | A slow camera move added in the video step, smooth and without the model's mistakes: `{"zoom": [1.25, 1.0], "y": [0.9, 0.5]}` starts close and low and ends on the whole picture. `zoom` 1 is the whole picture, at most about 1.25; `x` and `y` say where the close view sits (0 left or top, 1 right or bottom) |
| `cut` | `true`: this shot starts with a hard cut, not the short dissolve. For action on a drum beat |
| `seed` | A fixed take |
| `speed` | Only with `file`: plays the clip faster, e.g. 1.2 |
| `hits` | `[0.58]`: the picture jolts for a moment at these seconds of the shot, for a foot that lands on a drum beat |

## A second version

`make.py <slug> video --v 2` reads `reel-v2.json`, `audio/timeline-v2.json` and `audio/voice-v2.wav`, and writes `output/<slug>-v2.mp4`. It uses the same pictures and clips, makes no new cover, and never touches the first version.

## A series shares its portraits

A portrait or place that several parts use lies once in `reels/<series>/cast/<name>.png`. A picture with the same name in the part's own `frames` folder comes first. `cast/same.json` gives a name to a picture that is already a shot of another part, e.g. `{"ruin": "part-1-veerbhadra/frames/s15.png"}`. Never copy a portrait into every part.

Put own clips in `reels/trends/<slug>/own/`. They are never committed.
