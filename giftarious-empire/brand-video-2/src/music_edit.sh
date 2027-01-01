#!/bin/bash
# Last minute of "Amberlight" by Scott Buckley (CC BY 4.0), one unbroken piece, to its real ending.
# Song 213.3 s = video 0 s; the closing D major chord (song 267.8 s) lands on the logo at video 54.5 s.
cd "$(dirname "$0")/.."
ffmpeg -y -loglevel error -ss 213.3 -t 64.5 -i media/track/Amberlight-ScottBuckley.mp3 \
 -af "afade=t=in:st=0:d=1,afade=t=out:st=61.6:d=2.9,volume=${1:-0}dB,alimiter=limit=0.84:level=false" -ar 48000 -ac 2 media/music.wav
