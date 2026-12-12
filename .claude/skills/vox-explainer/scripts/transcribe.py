#!/usr/bin/env python3
"""Word-timed transcript of a video/audio file, with pacing stats.

Uses faster-whisper (CPU, int8). Audio is decoded with ffmpeg and passed in as a
numpy array, which avoids PyAV version issues.

Setup (once, in a scratch venv):
    python3 -m venv /tmp/whisper-venv && /tmp/whisper-venv/bin/pip install faster-whisper
Run:
    /tmp/whisper-venv/bin/python transcribe.py film.mp4 --prompt "Enzo Ferrari, Miura, lire"
    ... --json transcript.json        # segments + words + pauses for the edit
    ... --model medium.en             # slower, better on names
"""
import argparse
import json
import subprocess
import sys

import numpy as np


def load_audio(path: str, sr: int = 16000) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(sr),
           "-f", "s16le", "-"]
    raw = subprocess.run(cmd, check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("media")
    ap.add_argument("--model", default="small.en")
    ap.add_argument("--prompt", default=None, help="names/terms to bias spelling")
    ap.add_argument("--pause", type=float, default=0.45, help="report gaps at least this long (s)")
    ap.add_argument("--json", dest="json_out", default=None)
    a = ap.parse_args()

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        print("faster-whisper is not installed. See the setup line at the top of this file.", file=sys.stderr)
        return 2

    audio = load_audio(a.media)
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(audio, beam_size=5, word_timestamps=True, initial_prompt=a.prompt)

    segs, words = [], []
    for s in segments:
        segs.append({"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip()})
        for w in s.words or []:
            words.append({"start": round(w.start, 2), "end": round(w.end, 2), "word": w.word.strip()})
        print(f"[{s.start:6.2f} -> {s.end:6.2f}] {s.text.strip()}")

    if not words:
        print("(no speech found)")
        return 0
    span = words[-1]["end"] - words[0]["start"]
    pauses = [{"at": words[i]["end"], "len": round(words[i + 1]["start"] - words[i]["end"], 2)}
              for i in range(len(words) - 1) if words[i + 1]["start"] - words[i]["end"] >= a.pause]
    stats = {"words": len(words), "speech_span_s": round(span, 2),
             "words_per_s": round(len(words) / span, 2) if span else None,
             "pauses": len(pauses), "avg_gap_between_pauses_s": round(span / (len(pauses) + 1), 2)}
    print("\nstats:", json.dumps(stats))
    print("pauses:", ", ".join(f"{p['at']:.1f}s(+{p['len']:.2f})" for p in pauses))

    if a.json_out:
        with open(a.json_out, "w") as fh:
            json.dump({"segments": segs, "words": words, "pauses": pauses, "stats": stats}, fh, indent=1)
        print("wrote", a.json_out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
