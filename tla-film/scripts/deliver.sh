#!/bin/sh
# Client delivery files, from the 4K master renders (out/render.mp4, out/render_client.mov) and the final mixes:
#   4K   2160x3840  H.264 High@5.1  CRF 14 (max 28 Mbit/s, keeps each file under the 400 MB send limit)  AAC 320k   - the master-quality file
#   1080p 1080x1920 H.264 High@4.1  CRF 15 (max 18 Mbit/s)  AAC 320k   - downscaled from 4K; plays on any phone
# then QA (length, flashes, loudness, contact sheet) on every file.
set -e
cd "$(dirname "$0")/.."
D=out/delivery; mkdir -p $D
N=TakeLeadAfrica_TheArongFile
TAGS="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -tag:v avc1 -movflags +faststart -map_metadata -1"
enc() { # src audio len name
  ffmpeg -v error -y -i $1 -i $2 -map 0:v:0 -map 1:a:0 -t $3 -c:v libx264 -preset slow -profile:v high -level 5.1 -pix_fmt yuv420p -crf 14 -maxrate 28M -bufsize 56M $TAGS -c:a aac -b:a 320k -ar 48000 $D/${N}_4K_$4.mp4
  ffmpeg -v error -y -i $1 -i $2 -map 0:v:0 -map 1:a:0 -t $3 -vf scale=1080:1920:flags=lanczos -c:v libx264 -preset slow -profile:v high -level 4.1 -pix_fmt yuv420p -crf 15 -maxrate 18M -bufsize 36M -g 60 $TAGS -c:a aac -b:a 320k -ar 48000 $D/${N}_1080p_$4.mp4
}
enc out/render.mp4 public/audio/mix.wav 100.6 WithCredit
enc out/render_client.mov public/audio/mix_client.wav 97.6 Client
for f in $D/*.mp4; do echo "== $f"; ffprobe -v error -show_entries stream=codec_name,profile,level,width,height:format=size -of csv=p=0 $f | tr '\n' ' '; echo
  L=100.6; case $f in *Client*) L=97.6;; esac; CHECK_ONLY=1 python3 -I scripts/qa.py - $f out/sheet_$(basename $f .mp4).jpg $L | grep -v '^sheet'; done
