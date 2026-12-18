#!/usr/bin/env bash
# Master a rendered film to -14 LUFS with a gentle limiter, video copied untouched.
#   chain: 4x oversample, gain, alimiter (ceiling 0.84 = -1.5 dBFS, attack 5 ms, release 150 ms), AAC 256k
#   Measures the input, applies the gain, re-measures and corrects once if the limiter pulled it
#   more than 0.4 LU off target. A fast limiter (3 ms / 60 ms) squashes speech: don't use one.
# Usage: master.sh out/film.mp4 out/master.mp4 [target_lufs]
#        master.sh out/film.mp4 out/master.mp4 -14 mix.wav   # put a re-mixed audio (remix_audio.py) on the picture
set -euo pipefail
in="$1"; out="$2"; target="${3:--14}"; audio="${4:-}"
lufs() { ffmpeg -hide_banner -nostats -i "$1" -map 0:a:0 -af ebur128 -f null - 2>&1 | awk '/^ +I:/{v=$2} END{print v}'; }
src="${audio:-$in}"
I=$(lufs "$src")
run() {
  local g="$1"
  if [ -n "$audio" ]; then
    ffmpeg -v error -y -i "$in" -i "$audio" -map 0:v -map 1:a -c:v copy \
      -af "aresample=192000,volume=${g}dB,alimiter=limit=0.84:attack=5:release=150:level=disabled,aresample=48000" \
      -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest "$out"
  else
    ffmpeg -v error -y -i "$in" -map 0:v -map 0:a -c:v copy \
      -af "aresample=192000,volume=${g}dB,alimiter=limit=0.84:attack=5:release=150:level=disabled,aresample=48000" \
      -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$out"
  fi
}
G=$(python3 -c "print(round($target-($I),2))")
run "$G"
O=$(lufs "$out")
if python3 -c "import sys; sys.exit(0 if abs($O-($target))>0.4 else 1)"; then
  G=$(python3 -c "print(round($G+($target)-($O),2))"); run "$G"; O=$(lufs "$out")
fi
ffmpeg -hide_banner -nostats -i "$out" -af ebur128=peak=true -f null - 2>&1 \
  | awk -v i="$I" -v g="$G" '/^ +I:/{o=$2} /^ +LRA:/{l=$2} /^ +Peak:/{p=$2} END{printf "master: in %s LUFS, gain %+.2f dB -> I %s LUFS, LRA %s LU, peak %s dBFS\n", i, g, o, l, p; if (p+0 > -1.0) print "WARN: peak above -1 dBFS"}'
