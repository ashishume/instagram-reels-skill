#!/bin/sh
# Rebuild "The Gold Printing File" (Tablet Sketch Explainer, HD 60 fps) into output/.
# Needs: the Lemo-Opuscar library (LIB, default ~/lemo-opuscar) with its core tier, and audio/take1.mp3
# (ElevenLabs take 1, not committed). prep_vo.py needs numpy (any Python 3 venv).
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
OUT="$HERE/output"; PY=${PY:-$LIB/.venv/bin/python}
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
[ -f "$HERE/audio/take1.mp3" ] || { echo "missing audio/take1.mp3 (see skills/instagram-reels/references/voiceover.md)"; exit 1; }
mkdir -p "$OUT"
"$PY" "$HERE/prep_vo.py" "$HERE"
"$PY" "$HERE/make_timeline.py"
[ -f "$HERE/html/fonts/f0.woff2" ] || (cd "$HERE/html" && node fetch_fonts.mjs)
cd "$LIB"
node core/render/events.mjs "$HERE/html" --size 1080x1920 --out "$OUT/events.json"
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE/html" --fps 60 --workers ${WORKERS:-8} --size 1080x1920 --out "$OUT/video.mp4"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/gold-printing-file.mp4" 60 0
"$PY" core/render/srt.py "$HERE/script/cues.json" "$OUT/subtitles_hinglish.srt"
ffmpeg -v error -y -ss 98.6 -i "$OUT/gold-printing-file.mp4" -frames:v 1 -q:v 2 "$OUT/poster.jpg"
echo "done: $OUT/gold-printing-file.mp4"
