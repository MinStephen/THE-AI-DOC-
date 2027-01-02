#!/bin/bash
# enc.sh: make the per-app files from the 4K masters
cd /tmp/claude-0/s/907119193651/scratchpad/bs/film/sharp/out; mkdir -p send
T="-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -pix_fmt yuv420p -movflags +faststart"
A="-c:a aac -b:a 192k -ar 48000"
e(){ ffmpeg -v error -y -i $1 -vf "scale=$2:flags=lanczos+accurate_rnd" -c:v libx264 -preset slow -profile:v high -level $5 -g 30 -threads 2 $4 $T $A send/$3; }
e sharp_9x16.mp4 720:1280 SchoolCrush-WhatsApp.mp4 "-crf 12 -maxrate 8M -bufsize 8M" 4.0 &
e sharp_4x5.mp4 1080:1350 SchoolCrush-X.mp4 "-crf 9 -maxrate 20M -bufsize 20M" 4.2 &
e sharp_9x16.mp4 1080:1920 SchoolCrush-Instagram-TikTok.mp4 "-crf 9 -maxrate 20M -bufsize 20M" 4.2 &
wait
ffmpeg -v error -y -i sharp_9x16.mp4 -c copy -movflags +faststart send/SchoolCrush-4K-master.mp4
for f in send/*.mp4; do echo "$f $(stat -c %s $f)"; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,bit_rate,duration -of compact $f; done
