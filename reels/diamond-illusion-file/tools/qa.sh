#!/bin/sh
set -eu
cd "$(dirname "$0")/../output"
f=diamond-illusion-file.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,color_space,color_transfer,color_primaries,pix_fmt,duration,sample_rate -of json "$f" >probe.json
ffmpeg -hide_banner -nostats -i "$f" -vf 'blackdetect=d=0.1,freezedetect=n=-60dB:d=0.5' -af ebur128=peak=true -f null - 2>qa.log
cat probe.json
tail -12 qa.log
grep -E 'black_start|freeze_start' qa.log && exit 1
exit 0
