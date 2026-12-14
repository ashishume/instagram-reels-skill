set -e
R=$(cd "$(dirname "$0")/.." && pwd)
cd "${LIB:-$HOME/lemo-opuscar}"
node core/render/still.mjs "$R/html" 0.9 2.35 3.8 5.8 8 11.5 14 17.5 19 21.9 24 26.9 30.7 34 37 40.5 42.55 45.6 48 52 54.7 59.5 --size 1080x1920 --out "$R/output/stills"
.venv/bin/python "$R/tools/contact.py"
