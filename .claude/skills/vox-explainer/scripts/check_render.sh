#!/usr/bin/env bash
# check_render.sh <film.mp4> [outdir] [threshold]
# QC a finished render before upload:
#   1. format: duration, size, fps, codecs
#   2. loudness: integrated LUFS, true peak, LRA (target -14 LUFS, TP <= -1 dBTP)
#   3. frame jumps: frames that change abruptly (scene score > threshold, default 0.12).
#      Cuts, sheet wipes and whip pans are expected jumps; anything else is a glitch
#      (e.g. a tiled/corrupt frame from a parallel render). A contact sheet of every jump and
#      the frame before it is written to <outdir>/jumps.png so you can eyeball them.
set -euo pipefail
in="${1:?usage: check_render.sh film.mp4 [outdir] [threshold]}"
out="${2:-$(dirname "$in")/qc}"
thr="${3:-0.12}"
mkdir -p "$out"

echo "== format"
ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate \
  -of compact=p=0:nk=0 "$in"

echo "== loudness"
ffmpeg -hide_banner -nostats -i "$in" -af ebur128=peak=true -f null - 2>&1 \
  | awk '/Integrated loudness/{f=1} f && /I:|LRA:|Peak:/{print "  " $0}' | head -3

echo "== frame jumps (scene > $thr)"
ffmpeg -v error -i "$in" -vf "select='gt(scene,$thr)',metadata=print:file=-" -f null - 2>/dev/null \
  | awk -F'pts_time:' '/pts_time/{print $2+0}' > "$out/jumps.txt" || true
n=$(wc -l < "$out/jumps.txt" | tr -d ' ')
echo "  $n jumps: $(tr '\n' ' ' < "$out/jumps.txt")"
if [ "$n" -gt 0 ]; then
  fps=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$in" | awk -F/ '{print $1/($2?$2:1)}')
  expr=""
  while read -r t; do
    f=$(awk -v t="$t" -v r="$fps" 'BEGIN{printf "%d", t*r + 0.5}')
    expr="${expr:+$expr+}eq(n\\,$((f > 0 ? f - 1 : 0)))+eq(n\\,$f)"
  done < "$out/jumps.txt"
  rows=$(( (n * 2 + 5) / 6 ))
  ffmpeg -v error -y -i "$in" -vf "select='$expr',scale=320:-1,drawtext=text='%{pts\:hms}':x=4:y=4:fontsize=14:fontcolor=white:box=1:boxcolor=black@0.6,tile=6x$rows" \
    -frames:v 1 -fps_mode vfr "$out/jumps.png" 2>/dev/null && echo "  sheet: $out/jumps.png (pairs: frame before | jump frame)"
fi
