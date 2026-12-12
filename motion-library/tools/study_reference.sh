#!/usr/bin/env bash
# Break a reference video into frames so each motion graphic can be studied
# and rebuilt exactly. Usage: study_reference.sh <video.mp4> <out_dir> [scene_threshold]
#   - scenes/   one frame at every cut or big visual change (where graphics start)
#   - burst/    10 fps frames, for reading how one graphic animates in and out
#   - sheet.jpg contact sheet of all scene frames with timestamps
set -euo pipefail
src="$1"; out="$2"; thr="${3:-0.3}"
mkdir -p "$out/scenes" "$out/burst"
ffmpeg -hide_banner -loglevel error -i "$src" \
  -vf "select='gt(scene,$thr)',showinfo,scale=640:-2" -vsync vfr "$out/scenes/%04d.jpg" 2> "$out/scenes.log" || true
grep -o 'pts_time:[0-9.]*' "$out/scenes.log" | cut -d: -f2 > "$out/scene_times.txt" || true
ffmpeg -hide_banner -loglevel error -i "$src" -vf "fps=10,scale=480:-2" "$out/burst/%05d.jpg"
n=$(ls "$out/scenes" | wc -l)
if [ "$n" -gt 0 ]; then
  ffmpeg -hide_banner -loglevel error -pattern_type glob -i "$out/scenes/*.jpg" \
    -vf "scale=320:-2,tile=6x$(( (n+5)/6 ))" -frames:v 1 "$out/sheet.jpg"
fi
echo "scenes: $n  (times in $out/scene_times.txt)"
echo "burst frames: $(ls "$out/burst" | wc -l)"
