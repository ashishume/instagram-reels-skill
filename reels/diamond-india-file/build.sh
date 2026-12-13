#!/bin/sh
# Rebuild the reel: voice prep → timeline → events → mix → render (1080×1920, 60 fps) → master → srt → poster.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
OUT="$HERE/output"; PY=${PY:-$LIB/.venv/bin/python}
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
[ -f "$HERE/audio/take1.mp3" ] || { echo "missing audio/take1.mp3 (see skills/instagram-reels/references/voiceover.md)"; exit 1; }
mkdir -p "$OUT"
sh "$HERE/tools/fonts.sh"
"$PY" "$HERE/prep_vo.py"
python3 "$HERE/make_timeline.py"
cd "$LIB"
node core/render/events.mjs "$HERE/html" --size 1080x1920 --out "$OUT/events.json"
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE/html" --fps 60 --workers ${WORKERS:-8} --size 1080x1920 --out "$OUT/video.mp4"
LEMO_COLOR=bt709 sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/diamond-india-file.mp4" 60 1
"$PY" core/render/srt.py "$HERE/script/cues.json" "$OUT/subtitles_hinglish.srt"
ffmpeg -v error -y -ss 20.6 -i "$OUT/diamond-india-file.mp4" -frames:v 1 -q:v 2 "$OUT/poster.jpg"
echo "done: $OUT/diamond-india-file.mp4"
