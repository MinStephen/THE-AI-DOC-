#!/usr/bin/env bash
# Frame-by-frame ffmpeg breakdown of a reference video.
# Usage: analyze.sh <video.mp4> [out_dir] [scene_threshold=0.3]
set -euo pipefail
IN="$1"; OUT="${2:-./analysis}"; TH="${3:-0.3}"
mkdir -p "$OUT"/{cuts,frames,audio}

echo "== 1. Format / streams"
ffprobe -v error -show_format -show_streams -of json "$IN" > "$OUT/probe.json"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,codec_name,pix_fmt,bit_rate:format=duration \
  -of default=nw=1 "$IN" | tee "$OUT/summary.txt"

echo "== 2. Cuts (scene threshold $TH)"
ffmpeg -hide_banner -i "$IN" -vf "select='gt(scene,$TH)',showinfo" -vsync vfr "$OUT/cuts/cut_%03d.jpg" 2>&1 \
  | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 > "$OUT/cuts.txt" || true
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
awk -v d="$DUR" 'BEGIN{p=0;n=1} {printf "shot %02d  %6.2fs -> %6.2fs  (%.2fs)\n",n++,p,$1,$1-p; p=$1} END{printf "shot %02d  %6.2fs -> %6.2fs  (%.2fs)\n",n,p,d,d-p}' \
  "$OUT/cuts.txt" | tee "$OUT/shots.txt"

echo "== 3. Frames every 0.5s + contact sheet"
ffmpeg -hide_banner -loglevel error -i "$IN" -vf "fps=2,scale=360:-2" "$OUT/frames/f_%04d.jpg"
ffmpeg -hide_banner -loglevel error -i "$IN" -vf "fps=2,scale=240:-2,drawtext=text='%{pts\\:hms}':x=5:y=5:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=6x6" \
  -frames:v 1 "$OUT/contact_sheet.jpg" || \
ffmpeg -hide_banner -loglevel error -i "$IN" -vf "fps=2,scale=240:-2,tile=6x6" -frames:v 1 "$OUT/contact_sheet.jpg"

echo "== 4. Color / brightness per second (YAVG luma, SATAVG, HUEAVG)"
ffmpeg -hide_banner -i "$IN" -vf "fps=1,signalstats,metadata=print:file=$OUT/color_raw.txt" -f null - 2>/dev/null
grep -E 'pts_time|YAVG|SATAVG|HUEMED|YLOW|YHIGH' "$OUT/color_raw.txt" | paste - - - - - - > "$OUT/color.txt" || true

echo "== 5. Motion intensity (frame difference) per second"
ffmpeg -hide_banner -i "$IN" -vf "fps=4,scale=320:-2,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=$OUT/motion_raw.txt" -f null - 2>/dev/null || true

if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$IN" | grep -q .; then
  echo "== 6. Audio: loudness, silences, waveform, spectrogram, onsets"
  ffmpeg -hide_banner -i "$IN" -af ebur128=framelog=quiet -f null - 2>&1 | tail -12 > "$OUT/audio/loudness.txt"
  ffmpeg -hide_banner -i "$IN" -af silencedetect=n=-35dB:d=0.25 -f null - 2>&1 | grep silence_ > "$OUT/audio/silences.txt" || true
  ffmpeg -hide_banner -loglevel error -i "$IN" -filter_complex "showwavespic=s=1600x300:split_channels=0" -frames:v 1 "$OUT/audio/waveform.png"
  ffmpeg -hide_banner -loglevel error -i "$IN" -lavfi "showspectrumpic=s=1600x512:legend=1" "$OUT/audio/spectrogram.png"
  ffmpeg -hide_banner -loglevel error -i "$IN" -vn -ac 1 -ar 16000 "$OUT/audio/audio.wav"
  # RMS per 50ms window -> onset/beat candidates (compare against cuts.txt for beat sync)
  ffmpeg -hide_banner -i "$IN" -af "asetnsamples=n=2205,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=$OUT/audio/rms.txt" -f null - 2>/dev/null || true
else
  echo "(no audio stream)"
fi
echo "Done -> $OUT  (look at contact_sheet.jpg, shots.txt, cuts/*.jpg, color.txt, audio/*)"
