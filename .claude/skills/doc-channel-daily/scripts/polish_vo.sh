#!/usr/bin/env bash
# Polish the narration before the music is fitted to it (fit_music.py / make_music.py --vo level the
# music against this file, so polish first).
#   low-cut 70 Hz, gentle de-ess, smooth 2.5:1 compression (10 ms attack, 150 ms release), +4 dB makeup
# Output is 16-bit 48 kHz wav (make_music.py cannot read 24-bit).
# Usage: polish_vo.sh public/vo/vo.wav public/vo/vo_polished.wav
set -euo pipefail
in="$1"; out="${2:-${1%.wav}_polished.wav}"
ffmpeg -v error -y -i "$in" \
  -af "highpass=f=70,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=0.125:ratio=2.5:attack=10:release=150:knee=4:makeup=1.6" \
  -ar 48000 -c:a pcm_s16le "$out"
ffmpeg -hide_banner -nostats -i "$out" -af ebur128=peak=true -f null - 2>&1 \
  | awk '/^ +I:/{i=$2} /^ +Peak:/{p=$2} END{printf "polished: %s  I %s LUFS  peak %s dBFS\n", "'"$out"'", i, p}'
