#!/bin/sh
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
OUT="$HERE/output"; PY=${PY:-$LIB/.venv/bin/python}
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
[ -f "$HERE/audio/vo_final.wav" ] || { echo "missing audio/vo_final.wav (see skills/instagram-reels/references/voiceover.md)"; exit 1; }
mkdir -p "$OUT"
[ -f "$HERE/html/fonts/f0.woff2" ] || (cd "$HERE/html" && node fetch_fonts.mjs)
if [ ! -f "$HERE/parts/index.json" ]; then
 "$PY" "$HERE/tools/extract.py"
 "$PY" "$HERE/tools/order.py"
fi
cd "$LIB"
node core/render/events.mjs "$HERE/html" --size 1080x1920 --out "$OUT/events.json"
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE/html" --fps 60 --workers ${WORKERS:-8} --size 1080x1920 --out "$OUT/video.mp4"
# Aged-parchment grade: muted, warm, soft light vignette (keeps the centre light)
GRADE="eq=saturation=0.85:contrast=1.04:gamma=0.98,colorbalance=rs=0.03:gs=0.015:bs=-0.05:rm=0.04:gm=0.015:bm=-0.04,vignette=angle=PI/6,format=yuv420p"
ffmpeg -v error -y -i "$OUT/video.mp4" -vf "$GRADE" -c:v libx264 -preset slow -crf 14 -r 60 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 "$OUT/video_graded.mp4"
sh core/render/mux.sh "$OUT/video_graded.mp4" "$OUT/mix.wav" "$OUT/diamond-illusion-file.mp4" 60 0
"$PY" core/render/srt.py "$HERE/script/cues.json" "$OUT/subtitles_hinglish.srt"
ffmpeg -v error -y -ss 5.8 -i "$OUT/diamond-illusion-file.mp4" -frames:v 1 -q:v 2 "$OUT/poster.jpg"
echo "done: $OUT/diamond-illusion-file.mp4"
sh "$HERE/tools/check.sh"
sh "$HERE/tools/qa.sh"
