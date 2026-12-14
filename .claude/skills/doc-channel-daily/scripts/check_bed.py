#!/usr/bin/env python3
"""Check that a music bed plays all the way through: no silent holes.

The channel rule: music runs from the first frame to the last, dipping for drama but never
stopping. This tool decodes the bed, measures loudness in 0.25 s windows, and lists every
stretch quieter than the floor (default -45 dBFS), ignoring the final fade.

Usage:
  check_bed.py music/bed.wav [--floor -45] [--tail 0.5]
Exit code 1 when a hole is found.
"""
import argparse
import subprocess
import sys

import numpy as np


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("bed")
    ap.add_argument("--floor", type=float, default=-45.0, help="dBFS below which a window counts as a hole")
    ap.add_argument("--tail", type=float, default=0.5, help="seconds at the end to ignore (the final fade)")
    a = ap.parse_args()
    sr, w = 8000, 2000
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.bed, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    n = (len(x) - int(a.tail * sr)) // w
    r = np.array([20 * np.log10(np.sqrt(np.mean(x[i * w:(i + 1) * w] ** 2)) + 1e-9) for i in range(n)])
    holes, cur = [], None
    for i, v in enumerate(r):
        t = i * w / sr
        if v < a.floor:
            cur = [t, t + w / sr] if cur is None else [cur[0], t + w / sr]
        elif cur is not None:
            holes.append(cur)
            cur = None
    if cur is not None:
        holes.append(cur)
    print(f"duration {len(x) / sr:.2f} s, median {np.median(r):.1f} dBFS, quietest {r.min():.1f} dBFS")
    if holes:
        for h0, h1 in holes:
            print(f"HOLE {h0:7.2f}-{h1:7.2f} s")
        sys.exit(1)
    print("OK: music plays all the way through")


if __name__ == "__main__":
    main()
