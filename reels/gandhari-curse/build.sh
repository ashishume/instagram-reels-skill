#!/bin/sh
# Build Gandhari Ka Shraap: assets → cues → mix → 60 fps render → mux → poster.
set -eu
H=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/lemo-opuscar}
PY=$LIB/.venv/bin/python
cd "$H"
mkdir -p output
"$PY" images/key.py >/dev/null
python3 gen_cues.py
"$PY" mix.py
ffmpeg -loglevel error -y -i output/mix_raw.wav -af loudnorm=I=-14:TP=-1:LRA=11 -ar 48000 output/mix.wav
cd "$LIB"
node core/render/video.mjs "$H/html" --size 1080x1920 --fps 60 --workers ${WORKERS:-6} --out "$H/output/video.mp4"
cd "$H"
ffmpeg -loglevel error -y -i output/video.mp4 -i output/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart output/gandhari-curse.mp4
ffmpeg -loglevel error -y -ss 40 -i output/gandhari-curse.mp4 -frames:v 1 -q:v 2 output/poster.jpg
echo "done: $H/output/gandhari-curse.mp4"
