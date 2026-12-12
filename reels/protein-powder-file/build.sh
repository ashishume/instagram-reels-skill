#!/bin/sh
# Rebuild "The Protein Powder File" (1080x1920, 30 fps) into output/.
# Needs: the Lemo-Opuscar library (LIB, default ~/lemo-opuscar) with its core tier installed,
# and audio/vo_final.wav (the chosen ElevenLabs take, prepared as in skills/instagram-reels/references/voiceover.md).
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
OUT="$HERE/output"
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
[ -f "$HERE/audio/vo_final.wav" ] || { echo "missing audio/vo_final.wav (voiceover is not committed; see voiceover.md)"; exit 1; }
mkdir -p "$OUT"
[ -f "$HERE/html/fonts/f0.woff2" ] || (cd "$HERE/html" && node fetch_fonts.mjs)
cd "$LIB"
node core/render/events.mjs "$HERE/html" --size 1080x1920 --out "$OUT/events.json"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE/html" --fps 30 --workers 4 --size 1080x1920 --out "$OUT/video.mp4"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/protein-powder-file.mp4" 30 0
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/script/cues.json" "$OUT/subtitles_hinglish.srt"
ffmpeg -v error -y -ss 53.7 -i "$OUT/protein-powder-file.mp4" -frames:v 1 -q:v 2 "$OUT/poster.jpg"
echo "done: $OUT/protein-powder-file.mp4"
