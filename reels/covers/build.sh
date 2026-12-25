#!/bin/sh
# Render the Instagram covers (1080×1920 JPG) for the posted reels into output/.
# html/bg/<reel>.jpg is a frame rendered from that reel's own html (still.mjs); html/f/<reel>/ holds that reel's fonts.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$HERE/output"
cd "$LIB"
for r in ${1:-parashurama-avatar varaha-avatar kurma-avatar gandhari-curse matsya-avatar car-buying gold-price-journey gold-printing protein-powder-file diamond-illusion creatine multivitamin andha-kuan andha-kuan-2 andha-kuan-3}; do
  node core/render/still.mjs "$HERE/html" 0 --q "r=$r" --size 1080x1920 --out "$HERE/output/tmp" >/dev/null
  mv "$HERE/output/tmp/t_0.jpg" "$HERE/output/cover-$r.jpg"
done
rmdir "$HERE/output/tmp"
echo "covers in $HERE/output"
