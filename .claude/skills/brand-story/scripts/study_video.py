#!/usr/bin/env python3
"""Study a reference video: download (X links work), contact sheets, cut list, tempo, loud/quiet map.
  python3 study_video.py <x-link | mp4 link | file> <outdir> [--fps 3] [--from S --to S]
Look at every sheet before describing the video. --from/--to gives a dense sheet of one transition."""
import json, re, subprocess as sp, sys, urllib.request
from pathlib import Path
import numpy as np
a = sys.argv[1:]; opt = lambda k, d: type(d)(a[a.index(k) + 1]) if k in a else d
src, out = a[0], Path(a[1]); out.mkdir(parents=True, exist_ok=True); f = out / "ref.mp4"
ua = {"User-Agent": "Mozilla/5.0"}; get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=ua), timeout=90).read()
m = re.search(r"(?:x|twitter)\.com/(\w+)/status/(\d+)", src)
if m:
    t = json.loads(get(f"https://api.fxtwitter.com/{m[1]}/status/{m[2]}"))["tweet"]
    v = (t.get("media") or {}).get("videos") or []
    (out / "post.json").write_text(json.dumps({"text": t["text"], "author": t["author"]["name"], "likes": t.get("likes"), "url": t["url"]}, indent=1, ensure_ascii=False))
    print("POST by", t["author"]["name"], ":", t["text"])
    if not v: sys.exit("No video in that post. Ask for the file.")
    if not f.exists(): f.write_bytes(get(v[0]["url"]))
elif src.startswith("http"):
    if not f.exists(): f.write_bytes(get(src))
else: f = Path(src)
dur = float(sp.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))
s, e = opt("--from", 0.0), opt("--to", dur); dense = "--from" in a; fps = opt("--fps", 12.0 if dense else 3.0)
tag = f"dense_{s:.1f}" if dense else "sheet"
sp.run(["ffmpeg", "-v", "error", "-y", "-ss", str(s), "-t", str(e - s), "-i", str(f), "-vf", f"fps={fps},scale=260:-1,tile=7x4:padding=4", str(out / (tag + "_%d.png"))], check=True)
print("sheets:", *sorted(p.name for p in out.glob(tag + "_*.png")), f"| {fps} frames per second, 7 across")
if dense: sys.exit()
err = sp.run(["ffmpeg", "-i", str(f), "-vf", "select='gt(scene,0.12)',showinfo", "-f", "null", "-"], capture_output=True, text=True).stderr
print("length %.2fs | big picture changes at:" % dur, *[x[:5] for x in re.findall(r"pts_time:([\d.]+)", err)])
SR = 22050; x = np.frombuffer(sp.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, "<f4")
if len(x) < SR: sys.exit("no sound")
sys.path.insert(0, str(Path(__file__).parent)); from beat_grid import grid
g = grid(x, SR); print(f"tempo about {g['bpm']:.1f} bpm, beat = {g['period']:.3f}s, confidence {g['score']:.2f}")
r = [20 * np.log10(np.sqrt((x[i:i + SR // 2] ** 2).mean()) + 1e-6) for i in range(0, len(x), SR // 2)]
print("loudness every 0.5s (dB):", *[round(float(v)) for v in r])
