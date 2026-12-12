#!/usr/bin/env python3
"""Make an upload-ready .srt caption file from a word-timed transcript.

Input is the JSON written by transcribe.py --json (it has a "words" list with start/end/word).
Captions break at sentence ends, at pauses, or when a line reaches --max-chars or --max-dur.
Uploading your own SRT to YouTube gives accurate captions (names spelled right), which helps
accessibility and search. Don't burn full subtitles into the picture in these styles.

    python3 make_srt.py words.json -o film.en.srt
    python3 make_srt.py words.json --fix "Vasvani=Vaswani,Transformers=Transformer" -o film.en.srt
"""
import argparse
import json
import math
import re
import sys

GLUE = re.compile(r"^[,.;:!?%)\]'’]")


def join(ws) -> str:
    """Join word tokens, gluing punctuation and number pieces ('1' + ',500' -> '1,500')."""
    out = ""
    for w in ws:
        t = w["word"]
        out += t if (not out or GLUE.match(t)) else " " + t
    return out


def ts(t: float) -> str:
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("words_json")
    ap.add_argument("-o", "--out", default=None, help="output .srt (default: stdout)")
    ap.add_argument("--max-chars", type=int, default=42)
    ap.add_argument("--max-dur", type=float, default=3.2)
    ap.add_argument("--pause", type=float, default=0.35, help="a gap this long ends a caption")
    ap.add_argument("--fix", default="", help="comma list of wrong=right word fixes")
    a = ap.parse_args()

    data = json.load(open(a.words_json))
    words = data.get("words") or []
    if not words:
        print("no words in input", file=sys.stderr)
        return 1
    fixes = dict(p.split("=", 1) for p in a.fix.split(",") if "=" in p)

    # 1) phrases: break at sentence ends and pauses.
    phrases, cur = [], []
    for i, w in enumerate(words):
        text = w["word"].strip()
        core = text.strip(".,!?;:\"'")
        if core in fixes:
            text = text.replace(core, fixes[core])
        cur.append({"start": w["start"], "end": w["end"], "word": text})
        nxt = words[i + 1] if i + 1 < len(words) else None
        gap = (nxt["start"] - w["end"]) if nxt else 99
        if text.endswith((".", "?", "!")) or gap >= a.pause:
            phrases.append(cur)
            cur = []
    if cur:
        phrases.append(cur)

    # 2) split long phrases into balanced chunks (no orphaned last word).
    cues = []
    for ph in phrases:
        length = len(join(ph))
        dur = ph[-1]["end"] - ph[0]["start"]
        n = max(1, math.ceil(length / a.max_chars), math.ceil(dur / a.max_dur))
        n = min(n, len(ph))
        target = length / n
        chunk = []
        for j, w in enumerate(ph):
            # Close the chunk once adding this word would overshoot the balanced target.
            if chunk and n > 1 and len(join(chunk + [w])) > target * 1.15:
                cues.append(chunk)
                chunk, n = [], n - 1
                target = len(join(ph[j:])) / n
            chunk.append(w)
        cues.append(chunk)

    out = []
    for n, c in enumerate(cues, 1):
        start = c[0]["start"]
        end = max(c[-1]["end"], start + 0.8)  # keep very short cues readable
        if n < len(cues):
            end = min(end, cues[n][0]["start"] - 0.02)
        out.append(f"{n}\n{ts(start)} --> {ts(end)}\n{join(c)}\n")
    srt = "\n".join(out)
    if a.out:
        open(a.out, "w").write(srt)
        print(f"wrote {a.out}: {len(cues)} captions", file=sys.stderr)
    else:
        sys.stdout.write(srt)
    return 0


if __name__ == "__main__":
    sys.exit(main())
