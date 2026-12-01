#!/usr/bin/env bash
# Frame-by-frame study of a reference video.
# Usage: analyse.sh <x.com status URL | video.mp4> <outdir>
# Writes: video.mp4, meta.txt, cuts.txt, sheets/s*.png (every 4th frame, 30 per sheet), audio.txt
set -e
IN="$1"; OUT="$2"; mkdir -p "$OUT/sheets"
if [[ "$IN" == http*x.com* || "$IN" == http*twitter.com* ]]; then
  P=$(echo "$IN" | sed -E 's#https?://(x|twitter)\.com/##; s#/video/.*##; s#/photo/.*##')
  curl -s "https://api.fxtwitter.com/$P" -o "$OUT/post.json"
  URL=$(python3 -I -c "import json,sys;d=json.load(open(sys.argv[1]))['tweet'];print([m for m in d['media']['all'] if m['type']=='video'][0]['url'])" "$OUT/post.json")
  curl -s -o "$OUT/video.mp4" "$URL"
else cp "$IN" "$OUT/video.mp4"; fi
V="$OUT/video.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration -of compact "$V" | tee "$OUT/meta.txt"
ffmpeg -i "$V" -vf "select='gt(scene,0.2)',showinfo" -f null - 2>&1 | grep -o "pts_time:[0-9.]*" | tee "$OUT/cuts.txt" >/dev/null
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); N=$(python3 -c "import math;print(math.ceil($DUR/4))")
for k in $(seq 0 $((N-1))); do
  ffmpeg -v error -y -ss $((k*4)) -t 4 -i "$V" -vf "select='not(mod(n\,4))',scale=384:-1,drawtext=text='$((k*4))+%{pts\:hms}':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=5x6:padding=4" -frames:v 1 "$OUT/sheets/s$k.png"
done
python3 -I - "$V" > "$OUT/audio.txt" <<'PY'
import sys,subprocess,numpy as np
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout,np.float32)
sr,h=22050,512; fr=len(a)//h; e=np.sqrt((a[:fr*h].reshape(fr,h)**2).mean(1))
on=np.r_[0,np.maximum(0,np.diff(np.log(e+1e-6)))]
ac=np.correlate(on-on.mean(),on-on.mean(),'full')[fr-1:]; lags=np.arange(len(ac))*h/sr; m=(lags>0.3)&(lags<1.2)
print('BPM ~', round(60/lags[m][np.argmax(ac[m])],1))
print('onsets', [round(i*h/sr,2) for i in range(1,fr-1) if on[i]>on[i-1] and on[i]>=on[i+1] and on[i]>np.percentile(on,97)])
PY
ffmpeg -i "$V" -af ebur128 -f null - 2>&1 | grep " I:" | tail -1 >> "$OUT/audio.txt"
cat "$OUT/cuts.txt" | tr '\n' ' '; echo; cat "$OUT/audio.txt"; ls "$OUT/sheets"
