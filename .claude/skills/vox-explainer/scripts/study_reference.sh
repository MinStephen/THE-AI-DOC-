#!/usr/bin/env bash
# Decode a reference film so its craft can be studied and imitated.
#
# Usage: study_reference.sh <video-file | direct-media-URL> <outdir> [name hints for transcription]
#
# Produces in <outdir>:
#   video.mp4            the source (downloaded with curl if a URL was given)
#   probe.txt            duration, resolution, fps, codecs
#   frames/f_###.jpg     one frame per second (720 px tall)
#   sheets/s_##.jpg      timestamped 4x2 contact sheets: read these to build the shot table
#   cuts.txt             scene-change timestamps (threshold 0.3); few cuts = whips/match cuts
#   audio.wav            16 kHz mono for transcription
#   spectrogram.png      log-frequency spectrogram (look for drones, modal rings, risers)
#   waveform.png         loudness shape over time
#   loudness.txt         EBU R128 summary (integrated LUFS, loudness range)
#   transcript.txt/.json word-timed transcript + pacing stats (needs faster-whisper; see transcribe.py)
#
# For a social-media post (X, YouTube, ...) first get a direct media URL or a local file,
# e.g. with yt-dlp, or with the agent-reach skill if it is installed. This script does not
# scrape pages. Only study material you are allowed to access, and don't republish it.
set -euo pipefail

src="${1:?usage: study_reference.sh <video|url> <outdir> [name hints]}"
out="${2:?usage: study_reference.sh <video|url> <outdir> [name hints]}"
hints="${3:-}"
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$out/frames" "$out/sheets"

if [[ "$src" =~ ^https?:// ]]; then
  curl -fsSL --retry 2 -o "$out/video.mp4" "$src"
else
  cp "$src" "$out/video.mp4"
fi
v="$out/video.mp4"

ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels \
  -of default=nw=1 "$v" | tee "$out/probe.txt"

ffmpeg -v error -y -i "$v" -vf "fps=1,scale=-2:720" "$out/frames/f_%03d.jpg"
ffmpeg -v error -y -i "$v" -vf "fps=1,scale=300:-2,drawtext=text='%{pts\:hms}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=4x2" \
  "$out/sheets/s_%02d.jpg"

ffmpeg -i "$v" -vf "select='gt(scene,0.3)',showinfo" -vsync vfr -f null - 2>&1 \
  | grep -o "pts_time:[0-9.]*" | cut -d: -f2 > "$out/cuts.txt" || true

if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$v" | grep -q .; then
  ffmpeg -v error -y -i "$v" -vn -ac 1 -ar 16000 "$out/audio.wav"
  ffmpeg -v error -y -i "$v" -lavfi "showspectrumpic=s=1600x500:legend=1:scale=log:fscale=log:stop=12000" "$out/spectrogram.png"
  ffmpeg -v error -y -i "$v" -filter_complex "showwavespic=s=1600x240:colors=cyan" -frames:v 1 "$out/waveform.png"
  ffmpeg -i "$v" -af ebur128 -f null - 2>&1 | sed -n '/Summary:/,$p' > "$out/loudness.txt" || true

  py="${WHISPER_PY:-python3}"
  if "$py" -c "import faster_whisper" 2>/dev/null; then
    args=("$here/transcribe.py" "$out/audio.wav" --json "$out/transcript.json")
    [[ -n "$hints" ]] && args+=(--prompt "$hints")
    "$py" "${args[@]}" 2>/dev/null | tee "$out/transcript.txt"
  else
    echo "note: faster-whisper not found for '$py'. Set WHISPER_PY to a venv python that has it (see transcribe.py)." \
      | tee "$out/transcript.txt"
  fi
else
  echo "note: no audio stream" | tee "$out/loudness.txt"
fi

n_frames=$(ls "$out/frames" | wc -l)
n_sheets=$(ls "$out/sheets" | wc -l)
echo
echo "done: $n_frames frames, $n_sheets contact sheets, $(wc -l < "$out/cuts.txt") scene cuts -> $out"
echo "next: read sheets/*.jpg in order and fill a shot table (time, beat, family, picture, text, camera, sound)."
