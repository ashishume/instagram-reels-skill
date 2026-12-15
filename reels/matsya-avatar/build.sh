#!/bin/sh
set -eu
H=$(cd "$(dirname "$0")" && pwd)
cd "$H"
L=${LIB:-$HOME/lemo-opuscar}
P=${PY:-$L/.venv/bin/python}
mkdir -p output
test -s html/fonts/f3.woff2 || (cd html && node fetch_fonts.mjs)
"$P" mix.py
cd "$L"
node core/render/video.mjs "$H/html" --size 1080x1920 --fps 60 --workers ${WORKERS:-6} --out "$H/output/video.mp4"
sh core/render/mux.sh "$H/output/video.mp4" "$H/output/mix.wav" "$H/output/matsya-avatar.mp4" 60 0
cd "$H"
ffmpeg -loglevel error -y -ss 7 -i output/matsya-avatar.mp4 -frames:v 1 -q:v 2 output/poster.jpg
mkdir -p ../covers/html/f/matsya-avatar
cp output/poster.jpg ../covers/html/bg/matsya-avatar.jpg
cp -R html/fonts html/fonts.css ../covers/html/f/matsya-avatar/
sh ../covers/build.sh matsya-avatar
cp ../covers/output/cover-matsya-avatar.jpg output/
