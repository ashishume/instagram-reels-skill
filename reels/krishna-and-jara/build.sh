#!/bin/sh
# Build Krishna and Jara: cues → mix → 60 fps render → mux → poster.
# Needs audio/vo.mp3 (the existing take) and, optionally, audio/times.json (card start times measured on it).
set -eu
H=$(cd "$(dirname "$0")" && pwd)
cd "$H"
mkdir -p output
test -s html/fonts/f3.woff2 || (cd html && node fetch_fonts.mjs)
python3 gen_cues.py
python3 mix.py
ffmpeg -loglevel error -y -i output/mix.wav -af loudnorm=I=-14:TP=-1:LRA=11 -ar 48000 output/mix_norm.wav
L=${LIB:-$HOME/lemo-opuscar}
if [ -f "$L/core/render/video.mjs" ]; then
  (cd "$L" && node core/render/video.mjs "$H/html" --size 1080x1920 --fps 60 --workers ${WORKERS:-6} --out "$H/output/video.mp4")
else
  node tools/film.cjs html output/video.mp4 1080 60
fi
ffmpeg -loglevel error -y -i output/video.mp4 -i output/mix_norm.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart output/krishna-and-jara.mp4
ffmpeg -loglevel error -y -ss 20 -i output/krishna-and-jara.mp4 -frames:v 1 -q:v 2 output/poster.jpg
echo "done: $H/output/krishna-and-jara.mp4"
