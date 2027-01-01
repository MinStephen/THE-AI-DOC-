#!/bin/bash
# Real acoustic guitar by Josh Woodward (CC BY 4.0). Each is one unbroken piece of the song, through to its real ending.
# usage: music_love.sh <song file> <start s> <out wav>
cd "$(dirname "$0")/.."
cut="atrim=$2:$(echo "$2+64.5"|bc),asetpts=PTS-STARTPTS,apad=whole_dur=64.5,afade=t=in:st=0:d=0.9,afade=t=out:st=61.8:d=2.7"
L=$(ffmpeg -hide_banner -i "$1" -af "$cut,ebur128" -f null - 2>&1 | awk '/^ *I:/{v=$2}END{print v}')
g=$(echo "-16.5 - ($L)" | bc -l)
ffmpeg -y -loglevel error -i "$1" -af "$cut,volume=${g}dB,aresample=192000,alimiter=limit=0.82:attack=5:release=80:level=false,aresample=48000" -ac 2 "$3"
echo "$3 was $L LUFS, gain $g dB"
