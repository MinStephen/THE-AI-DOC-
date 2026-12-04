#!/usr/bin/env python3
"""Time a history-documentary narration script and check it against the Narrative Engine.

Script format (see references/narrative-engine.md):
    # Title: One Bad Clutch
    # Target: 65            (seconds, optional; default 65)
    # WPS: 3.3              (articulation rate: words/s while speaking, optional)
    [HOOK]
    This tractor maker bought a Ferrari. Its clutch would cost Enzo Ferrari far more than a repair.
    > BOUGHT A FERRARI | ENZO FERRARI
    [PROBLEM]
    ...

Usage:
    script_timing.py script.md            # cue table + warnings
    script_timing.py script.md --json     # machine-readable timeline (beats, sentences, captions)
Exit code 1 if there are errors (missing hook/echo, way off target), else 0.
"""
import argparse
import json
import re
import sys

BEATS = ["HOOK", "PROBLEM", "ESCALATION", "INVESTIGATION", "WITNESS", "REVEAL",
         "CONFRONTATION", "TURN", "PAYOFF", "SCOREBOARD", "ECHO"]
REQUIRED = {"HOOK", "REVEAL", "ECHO"}
FILLER = ["did you know", "in this video", "let me tell you", "little did", "fast forward",
          "here's the thing", "and then", "additionally", "legendary", "iconic", "incredible",
          "amazing", "the most"]
CONNECTIVES = ("so ", "but ", "that's when", "that is when", "then ", "years later", "in 1", "in 2")
STOP = set("the a an and of to in on at for with his her its their was were is are be been it "
           "that this from by as but so out into made make one".split())


def spoken_words(sentence: str) -> float:
    n = 0.0
    for tok in re.findall(r"[A-Za-z']+|\d[\d,\.]*", sentence):
        if tok[0].isdigit():
            digits = re.sub(r"\D", "", tok)
            if len(digits) == 4 and 1000 <= int(digits) <= 2099:
                n += 3  # "nineteen sixty-three"
            else:
                n += max(1, len(digits) - 1)
        else:
            n += 1
    return n


def split_sentences(text: str):
    parts = re.split(r'(?<=[.!?…])["”’]?\s+', text.strip())
    return [p.strip() for p in parts if p.strip()]


def parse(path):
    meta = {"title": None, "target": 65.0, "wps": 3.3}
    beats = []
    cur = None
    with open(path, encoding="utf-8") as fh:
        for raw in fh:
            line = raw.rstrip("\n").strip()
            if not line:
                continue
            m = re.match(r"#\s*(Title|Target|WPS)\s*:\s*(.+)", line, re.I)
            if m:
                k, v = m.group(1).lower(), m.group(2).strip()
                meta["title" if k == "title" else k] = v if k == "title" else float(v)
                continue
            if line.startswith("#"):
                continue
            m = re.match(r"\[([A-Za-z _-]+)\]$", line)
            if m:
                cur = {"beat": m.group(1).strip().upper(), "text": "", "captions": []}
                beats.append(cur)
                continue
            if cur is None:
                cur = {"beat": "UNLABELLED", "text": "", "captions": []}
                beats.append(cur)
            if line.startswith(">"):
                cur["captions"] += [c.strip() for c in line[1:].split("|") if c.strip()]
            else:
                cur["text"] += (" " if cur["text"] else "") + line
    return meta, beats


def content_words(s):
    return {w for w in re.findall(r"[a-z']+", s.lower()) if w not in STOP and len(w) > 2}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--sentence-pause", type=float, default=0.25)
    ap.add_argument("--beat-pause", type=float, default=0.7)
    a = ap.parse_args()

    meta, beats = parse(a.script)
    wps, target = float(meta["wps"]), float(meta["target"])
    warnings, errors = [], []
    t = 0.0
    timeline = []
    all_sentences = []
    for bi, b in enumerate(beats):
        if bi > 0:
            t += a.beat_pause
        b_start = t
        sents = []
        for si, s in enumerate(split_sentences(b["text"])):
            if si > 0:
                t += a.sentence_pause
            w = spoken_words(s)
            d = w / wps
            sents.append({"text": s, "start": round(t, 2), "end": round(t + d, 2), "words": w})
            all_sentences.append((b["beat"], s, w))
            t += d
        timeline.append({"beat": b["beat"], "start": round(b_start, 2), "end": round(t, 2),
                         "sentences": sents, "captions": b["captions"]})
    total = t
    words_total = sum(w for _, _, w in all_sentences)

    # ---- checks
    names = [b["beat"] for b in beats]
    unknown = [n for n in names if n not in BEATS]
    if unknown:
        warnings.append(f"unknown beat labels {unknown} (expected some of {BEATS})")
    for r in REQUIRED - set(names):
        errors.append(f"missing required beat [{r}]")
    if names and names[0] != "HOOK":
        warnings.append("first beat should be [HOOK]")
    if names and names[-1] != "ECHO":
        warnings.append("last beat should be [ECHO] (the loop-closing line)")
    n_sent = len(all_sentences)
    pause_time = a.beat_pause * max(0, len(beats) - 1) + a.sentence_pause * max(0, n_sent - len(beats))
    aim = int(max(0.0, target - pause_time) * wps)
    if abs(total - target) > 0.15 * target:
        errors.append(f"runtime {total:.1f}s is >15% off target {target:.0f}s "
                      f"(aim for ~{aim} spoken words; now {int(words_total)})")
    elif abs(total - target) > 0.07 * target:
        warnings.append(f"runtime {total:.1f}s is {total - target:+.1f}s from target {target:.0f}s "
                        f"(aim for ~{aim} spoken words; now {int(words_total)})")
    hook = next((x for x in timeline if x["beat"] == "HOOK"), None)
    if hook and hook["end"] - hook["start"] > 6.5:
        warnings.append(f"hook runs {hook['end'] - hook['start']:.1f}s; keep it <= 6s")
    if hook and hook["sentences"] and re.search(r"\b1\d{3}\b|\b20\d{2}\b", hook["sentences"][0]["text"]):
        warnings.append("first sentence contains a date; save dates for the payoff")
    lens = [w for _, _, w in all_sentences]
    if lens:
        avg = sum(lens) / len(lens)
        if avg > 11:
            warnings.append(f"average sentence is {avg:.1f} spoken words; aim for ~9")
    for beat, s, w in all_sentences:
        if w > 16 and not s.lstrip().startswith(('"', '“', "'")):  # verbatim quotes are exempt
            warnings.append(f"[{beat}] long sentence ({int(w)} words): \"{s[:70]}...\"")
        low = s.lower()
        for f in FILLER:
            if re.search(r"\b" + re.escape(f) + r"\b", low):
                warnings.append(f"[{beat}] filler/superlative \"{f}\": \"{s[:60]}\"")
    for x in timeline[1:]:
        caps = x["captions"]
        # caption voice only: bracketed callouts and bare numbers/years are props, not captions
        voice = [c for c in caps if not c.startswith("[") and not re.fullmatch(r"[\d.,' ]+", c)]
        if len(voice) > 2:
            warnings.append(f"[{x['beat']}] {len(voice)} captions; 1-2 per beat reads better")
        for c in caps:
            if not c.startswith("[") and len(c.split()) > 5:
                warnings.append(f"[{x['beat']}] caption \"{c}\" > 5 words; captions are key phrases, not subtitles")
    if hook and timeline[-1]["beat"] == "ECHO" and hook["sentences"] and timeline[-1]["sentences"]:
        h = content_words(" ".join(s["text"] for s in hook["sentences"]))
        e = content_words(" ".join(s["text"] for s in timeline[-1]["sentences"]))
        shared = h & e
        if len(shared) < 2:
            warnings.append(f"echo shares only {sorted(shared)} with the hook; reuse 2+ key nouns so it loops")
    connected = sum(1 for x in timeline[1:] if x["sentences"] and x["sentences"][0]["text"].lower().startswith(CONNECTIVES))
    if len(timeline) > 4 and connected < 2:
        warnings.append("few beats start with So / But / That's when / N years later; make the causal chain audible")

    if a.json:
        print(json.dumps({"title": meta["title"], "target_s": target, "wps": wps,
                          "runtime_s": round(total, 2), "spoken_words": int(words_total),
                          "beats": timeline, "warnings": warnings, "errors": errors}, indent=1))
    else:
        print(f"{meta['title'] or a.script}: {int(words_total)} spoken words @ {wps} w/s while speaking "
              f"-> {total:.1f}s (target {target:.0f}s)\n")
        print(f"{'beat':14s} {'start':>6s} {'end':>6s}  text")
        for x in timeline:
            first = True
            for s in x["sentences"]:
                label = x["beat"] if first else ""
                print(f"{label:14s} {s['start']:6.2f} {s['end']:6.2f}  {s['text']}")
                first = False
            for c in x["captions"]:
                print(f"{'':14s} {'':6s} {'':6s}  > {c}")
        for e in errors:
            print("ERROR:", e)
        for w in warnings:
            print("warn: ", w)
        if not errors and not warnings:
            print("\nOK: script passes the Narrative Engine checks.")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
