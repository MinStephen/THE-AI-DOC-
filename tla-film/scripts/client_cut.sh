#!/bin/sh
# Client cut without a second full render: frames 0-2909 are identical in both versions (the credit starts at frame 2910),
# so take them from the credited master and add the client's own last 0.6 s (the fade to black), with the client mix.
# SCALE=2 for the 4K master (must match the master's render scale).
set -e
cd "$(dirname "$0")/.."
S=${SCALE:-1}
npx remotion render src/index.ts TLAClient out/client_tail.mp4 --frames=2910-2927 --scale=$S --codec h264 --crf 8 --jpeg-quality 100 --muted --log=error
ffmpeg -v error -y -i out/render.mp4 -i out/client_tail.mp4 -i public/audio/mix_client.wav \
  -filter_complex "[0:v]trim=end_frame=2910,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0[v]" \
  -map "[v]" -map 2:a -c:v libx264 -preset slow -crf 10 -pix_fmt yuv420p -c:a pcm_s16le out/render_client.mov
