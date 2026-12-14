#!/bin/sh
# Rebuild "The Gold Price Journey" (Isometric Infographic, HD 60 fps) into output/.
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
# subtitles: cues.json (with **keyword** marks) → html/cues.js; the srt gets the plain text
"$PY" - "$HERE" <<'PYEOF'
import json, sys, os
h = sys.argv[1]; c = json.load(open(os.path.join(h, 'script', 'cues.json')))
cues = c if isinstance(c, list) else c.get('cues', c)
open(os.path.join(h, 'html', 'cues.js'), 'w').write('export const SUBS = ' + json.dumps(cues, ensure_ascii=False) + ';\n')
plain = [dict(x, text=x['text'].replace('**', '')) for x in cues]
json.dump(plain if isinstance(c, list) else dict(c, cues=plain), open(os.path.join(h, 'output', 'cues_plain.json'), 'w'), ensure_ascii=False)
PYEOF
cd "$LIB"
node core/render/events.mjs "$HERE/html" --size 1080x1920 --out "$OUT/events.json"
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE/html" --fps 60 --workers ${WORKERS:-6} --size 1080x1920 --out "$OUT/video.mp4"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/gold-price-journey.mp4" 60 0
"$PY" core/render/srt.py "$OUT/cues_plain.json" "$OUT/subtitles_hinglish.srt"
ffmpeg -v error -y -ss 141.0 -i "$OUT/gold-price-journey.mp4" -frames:v 1 -q:v 2 "$OUT/poster.jpg"
echo "done: $OUT/gold-price-journey.mp4"
