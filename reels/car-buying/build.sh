#!/bin/sh
# Rebuild "The Car Buying Map" (Transit Map, HD 60 fps) into output/.
# Needs: the Lemo-Opuscar library (LIB, default ~/lemo-opuscar) with its core tier, and audio/take1.mp3
# (the voiceover, not committed). mix.py uses numpy, scipy (the library's .venv has them).
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
OUT="$HERE/output"; PY=${PY:-$LIB/.venv/bin/python}
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
[ -f "$HERE/audio/take1.mp3" ] || { echo "missing audio/take1.mp3"; exit 1; }
mkdir -p "$OUT"
[ -f "$HERE/html/fonts/f0.woff2" ] || (cd "$HERE/html" && node fetch_fonts.mjs)
cd "$LIB"
node core/render/events.mjs "$HERE/html" --size 1080x1920 --out "$OUT/events.json"
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE/html" --fps 60 --workers ${WORKERS:-6} --size 1080x1920 --out "$OUT/video.mp4"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/car-buying.mp4" 60 0
"$PY" core/render/srt.py "$HERE/script/cues.json" "$OUT/subtitles_hinglish.srt"
ffmpeg -v error -y -ss 145.0 -i "$OUT/car-buying.mp4" -frames:v 1 -q:v 2 "$OUT/poster.jpg"
echo "done: $OUT/car-buying.mp4"
