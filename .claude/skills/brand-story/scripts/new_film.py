#!/usr/bin/env python3
"""Start a film folder.   python3 new_film.py <film> --fonts "Fraunces:700,Inter:500+700"
Copies the engine and the worked example, and downloads the named Google Fonts (all free for client work) into fonts/.
For a brand's own font file, put it in fonts/ and add an @font-face to fonts/fonts.css."""
import re, shutil, sys, urllib.parse, urllib.request
from pathlib import Path
a = sys.argv[1:]; film = Path(a[0]); T = Path(__file__).resolve().parent.parent / "assets/template"
if (film / "film.js").exists(): sys.exit(f"{film} already has a film. Use a new name.")
for d in ("fonts", "audio/src", "photos"): (film / d).mkdir(parents=True, exist_ok=True)
for f in T.iterdir(): shutil.copy(f, film / f.name)
css = ""
for spec in (a[a.index("--fonts") + 1].split(",") if "--fonts" in a else []):
    name, _, w = spec.strip().partition(":"); u = f"https://fonts.googleapis.com/css2?family={urllib.parse.quote_plus(name)}" + (":wght@" + ";".join(sorted(w.split("+"))) if w else "")
    s = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36"}), timeout=30).read().decode()
    for i, (sub, block) in enumerate(re.findall(r"/\* ([\w-]+) \*/\s*(@font-face \{.*?\})", s, re.S)):
        if sub not in ("latin", "latin-ext", "vietnamese"): continue  # latin-ext + vietnamese carry Yoruba, Igbo and Hausa letters
        url = re.search(r"url\((https:[^)]+)\)", block)[1]; fn = re.sub(r"\W", "", name) + f"_{sub}_{i}.woff2"; (film / "fonts" / fn).write_bytes(urllib.request.urlopen(url, timeout=30).read()); css += block.replace(url, fn) + "\n"
    print("font:", name, w)
(film / "fonts/fonts.css").write_text(css); print("film folder ready:", film)
