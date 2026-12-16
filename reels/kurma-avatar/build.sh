#!/bin/sh
set -eu
H=$(cd "$(dirname "$0")" && pwd)
cd "$H"
L=${LIB:-$HOME/lemo-opuscar}
P=${PY:-$L/.venv/bin/python}
mkdir -p output
test -s html/fonts/f3.woff2 || (cd html && node fetch_fonts.mjs)
"$P" gen_cues.py
"$P" mix.py
cd "$L"
node core/render/video.mjs "$H/html" --size 1080x1920 --fps 60 --workers ${WORKERS:-8} --out "$H/output/video.mp4"
sh core/render/mux.sh "$H/output/video.mp4" "$H/output/mix.wav" "$H/output/kurma-avatar.mp4" 60 0
cd "$H"
ffmpeg -loglevel error -y -ss 64.4 -i output/kurma-avatar.mp4 -frames:v 1 -q:v 2 output/poster.jpg
mkdir -p ../covers/html/bg ../covers/html/f/kurma-avatar
cp output/poster.jpg ../covers/html/bg/kurma-avatar.jpg
cp -R html/fonts html/fonts.css ../covers/html/f/kurma-avatar/
sh ../covers/build.sh kurma-avatar
cp ../covers/output/cover-kurma-avatar.jpg output/
