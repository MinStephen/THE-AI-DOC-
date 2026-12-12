#!/usr/bin/env bash
# make_upload.sh <master.mp4> [out.mp4]
# Phone-safe upload copy of a finished master, for the YouTube app's Shorts editor and other
# mobile editors, which can fail on unusual files ("Your video needs to be at least 1 second long").
# Video: H.264 High@4.1, yuv420p, limited range, BT.709 tags, constant 30 fps, 1 s GOP, no B-frames
# (so the video track needs no edit-list offset), at most 10 Mb/s, no ICC/side data or stray tags.
# Audio is copied (the master is already at -14 LUFS). +faststart puts the index at the front.
set -euo pipefail
in="${1:?usage: make_upload.sh <master.mp4> [out.mp4]}"
out="${2:-${in%.*}_upload.mp4}"
ffmpeg -v error -y -i "$in" -map 0:v:0 -map 0:a:0 -map_metadata -1 -map_chapters -1 \
  -vf "scale=in_range=auto:out_range=tv,format=yuv420p,fps=30" \
  -c:v libx264 -preset slow -crf 18 -maxrate 10M -bufsize 20M -profile:v high -level:v 4.1 \
  -bf 0 -g 30 -keyint_min 30 -sc_threshold 0 \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a copy -movflags +faststart -brand mp42 "$out"
ffprobe -v error -select_streams v:0 -show_entries stream=profile,level,pix_fmt,color_range,r_frame_rate,nb_frames,bit_rate:format=duration -of compact "$out"
echo "upload copy: $out"
