#!/bin/sh
# Contact sheet of the 27 shots, with the Instagram safe frame drawn on: sh sheet.sh "<times>" <name>
set -eu
H=$(cd "$(dirname "$0")" && pwd); rm -rf "$H/output/st"; cd "${LIB:-$HOME/lemo-opuscar}"
node core/render/still.mjs "$H/html" $1 --size 1080x1920 --out "$H/output/st" >/dev/null
cd "$H/output/st"; i=0; for t in $1; do mv "t_$t.jpg" "$(printf 'n%03d.jpg' $i)"; i=$((i+1)); done
ffmpeg -loglevel error -y -i n%03d.jpg -vf "drawbox=x=60:y=300:w=960:h=1240:color=blue@0.5:t=3,scale=${3:-360}:-1,tile=${4:-5}x${5:-2}" -frames:v 1 -q:v 3 "$H/output/$2.jpg"
