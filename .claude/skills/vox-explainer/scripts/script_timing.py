#!/usr/bin/env python3
"""Time a narration script and check it against the style's narrative rules.

Three styles share this checker (the same file ships in both style skills):
  cinematic  history-documentary: 11 beats, HOOK ... ECHO (references/narrative-engine.md)
  vox        vox-explainer: TITLE/STAKES ... QUESTION (cold open) ... BUTTON (references/narrative-vox.md)
  hybrid     doc-channel-daily: one story, both styles. Cinematic acts around a paper-world
             explainer: HOOK ... QUESTION:vox ... ANSWER:vox ... TURN ... ECHO
             (doc-channel-daily/references/hybrid-format.md)

Script format:
    # Title: One Bad Clutch
    # Style: cinematic      (or vox / hybrid; default cinematic, or pass --style)
    # Target: 65            (seconds, optional; default 65 cinematic / 30 vox / 105 hybrid)
    # WPS: 3.3              (articulation rate: words/s while speaking; default 3.3 / 2.9; hybrid: per beat)
    [HOOK]
    This tractor maker bought a Ferrari. Its clutch would cost Enzo Ferrari far more than a repair.
    > BOUGHT A FERRARI | ENZO FERRARI
    [PROBLEM]
    ...

In a hybrid script each beat runs in one style. Tag it in the header: [QUESTION:vox],
[TURN:cine]. Untagged beats take their usual style: TITLE, FACTS, RECORD, QUESTION, CONTEXT,
MECHANISM, EVIDENCE, COMPLICATION, ANSWER, IMPLICATION and BUTTON are vox; the rest are cinematic.

Usage:
    script_timing.py script.md            # cue table + warnings
    script_timing.py script.md --json     # machine-readable timeline (beats, sentences, captions)
Exit code 1 if there are errors (missing required beats, way off target), else 0.
Beats with no spoken text (e.g. a [TITLE] card) take no time and add no pause.
"""
import argparse
import json
import re
import sys

FILLER_BASE = ["did you know", "in this video", "let me tell you", "little did", "fast forward",
               "legendary", "iconic", "incredible", "amazing"]
STYLES = {
    "cinematic": {
        "beats": ["HOOK", "PROBLEM", "ESCALATION", "INVESTIGATION", "WITNESS", "REVEAL",
                  "CONFRONTATION", "TURN", "PAYOFF", "SCOREBOARD", "ECHO"],
        "required": {"HOOK", "REVEAL", "ECHO"}, "first": ["HOOK"], "last": ["ECHO"],
        "wps": 3.3, "target": 65.0, "avg_max": 11, "long": 16, "hook_max": 6.5,
        "date_first_warn": True, "echo": True, "question": False, "connective_min": 2,
        "filler": FILLER_BASE + ["here's the thing", "and then", "additionally", "the most"],
        "caption_max": 2, "caption_words": 5,
    },
    "vox": {
        "beats": ["TITLE", "STAKES", "FACTS", "RECORD", "QUESTION", "CONTEXT", "MECHANISM",
                  "EVIDENCE", "COMPLICATION", "ANSWER", "IMPLICATION", "BUTTON"],
        "required": {"QUESTION"}, "first": ["TITLE", "STAKES"], "last": ["BUTTON", "QUESTION"],
        "wps": 2.9, "target": 30.0, "avg_max": 20, "long": 26, "hook_max": 8.0,
        "date_first_warn": False, "echo": False, "question": True, "connective_min": 1,
        "filler": FILLER_BASE + ["and then", "additionally"],
        "caption_max": 3, "caption_words": 6,
    },
    "hybrid": {
        "beats": ["HOOK", "PROBLEM", "STAKES", "ESCALATION", "INVESTIGATION", "WITNESS", "REVEAL",
                  "CONFRONTATION", "TURN", "PAYOFF", "SCOREBOARD", "ECHO",
                  "TITLE", "FACTS", "RECORD", "QUESTION", "CONTEXT", "MECHANISM", "EVIDENCE",
                  "COMPLICATION", "ANSWER", "IMPLICATION", "BUTTON"],
        "required": {"HOOK", "QUESTION", "ECHO"}, "first": ["HOOK"], "last": ["ECHO"],
        "wps": None, "target": 105.0, "avg_max": 13, "long": 20, "hook_max": 6.5,
        "date_first_warn": True, "echo": True, "question": True, "connective_min": 3,
        "filler": FILLER_BASE + ["here's the thing", "additionally", "the most"],
        "caption_max": 3, "caption_words": 6,
    },
}
VOX_BEATS = {"TITLE", "FACTS", "RECORD", "QUESTION", "CONTEXT", "MECHANISM", "EVIDENCE", "COMPLICATION",
             "ANSWER", "IMPLICATION", "BUTTON"}
WPS_BY_STYLE = {"cine": 3.3, "vox": 2.9}
CONNECTIVES = ("so ", "but ", "yet ", "that's when", "that is when", "then ", "years later", "in 1", "in 2",
               "to understand", "here's why", "the answer")
QUESTION_WORDS = ("why", "how", "what", "who", "mystery", "no one knows", "nobody knows", "remains", "?")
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
    meta = {"title": None, "target": None, "wps": None, "style": None}
    beats = []
    cur = None
    with open(path, encoding="utf-8") as fh:
        for raw in fh:
            line = raw.rstrip("\n").strip()
            if not line:
                continue
            m = re.match(r"#\s*(Title|Target|WPS|Style)\s*:\s*(.+)", line, re.I)
            if m:
                k, v = m.group(1).lower(), m.group(2).strip()
                meta[k] = v.lower() if k == "style" else (v if k == "title" else float(v))
                continue
            if line.startswith("#"):
                continue
            m = re.match(r"\[([A-Za-z _-]+?)\s*(?:[:|]\s*(cine|cinematic|vox))?\]$", line, re.I)
            if m:
                beat = m.group(1).strip().upper()
                tag = (m.group(2) or "").lower()
                look = "vox" if tag == "vox" else ("cine" if tag else ("vox" if beat in VOX_BEATS else "cine"))
                cur = {"beat": beat, "look": look, "text": "", "captions": []}
                beats.append(cur)
                continue
            if cur is None:
                cur = {"beat": "UNLABELLED", "look": "cine", "text": "", "captions": []}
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
    ap.add_argument("--style", choices=list(STYLES), default=None, help="overrides '# Style:'")
    ap.add_argument("--sentence-pause", type=float, default=0.25)
    ap.add_argument("--beat-pause", type=float, default=0.7)
    a = ap.parse_args()

    meta, beats = parse(a.script)
    style = a.style or meta["style"] or "cinematic"
    if style not in STYLES:
        print(f"unknown style {style!r}; use one of {list(STYLES)}", file=sys.stderr)
        return 2
    S = STYLES[style]
    hybrid = style == "hybrid"
    wps = float(meta["wps"] or S["wps"] or 3.1)
    target = float(meta["target"] or S["target"])
    warnings, errors = [], []
    t = 0.0
    timeline = []
    all_sentences = []
    spoken_before = False
    for b in beats:
        has_speech = bool(split_sentences(b["text"]))
        if has_speech and spoken_before:
            t += a.beat_pause
        spoken_before = spoken_before or has_speech
        b_start = t
        sents = []
        for si, s in enumerate(split_sentences(b["text"])):
            if si > 0:
                t += a.sentence_pause
            w = spoken_words(s)
            rate = float(meta["wps"]) if meta["wps"] else (WPS_BY_STYLE[b["look"]] if hybrid else wps)
            d = w / rate
            sents.append({"text": s, "start": round(t, 2), "end": round(t + d, 2), "words": w})
            all_sentences.append((b["beat"], s, w))
            t += d
        entry = {"beat": b["beat"], "start": round(b_start, 2), "end": round(t, 2),
                 "sentences": sents, "captions": b["captions"]}
        if hybrid:
            entry["style"] = b["look"]
        timeline.append(entry)
    total = t
    words_total = sum(w for _, _, w in all_sentences)

    # ---- checks
    names = [b["beat"] for b in beats]
    unknown = [n for n in names if n not in S["beats"]]
    if unknown:
        warnings.append(f"unknown beat labels {unknown} (expected some of {S['beats']})")
    for r in S["required"] - set(names):
        errors.append(f"missing required beat [{r}]")
    if names and names[0] not in S["first"]:
        warnings.append(f"first beat should be {' or '.join('[' + x + ']' for x in S['first'])}")
    if names and names[-1] not in S["last"]:
        warnings.append(f"last beat should be {' or '.join('[' + x + ']' for x in S['last'])}")
    n_sent = len(all_sentences)
    n_spoken_beats = sum(1 for x in timeline if x["sentences"])
    pause_time = a.beat_pause * max(0, n_spoken_beats - 1) + a.sentence_pause * max(0, n_sent - n_spoken_beats)
    aim = int(max(0.0, target - pause_time) * (words_total / max(1e-6, total - pause_time) if hybrid and total > pause_time else wps))
    if abs(total - target) > 0.15 * target:
        errors.append(f"runtime {total:.1f}s is >15% off target {target:.0f}s "
                      f"(aim for ~{aim} spoken words; now {int(words_total)})")
    elif abs(total - target) > 0.07 * target:
        warnings.append(f"runtime {total:.1f}s is {total - target:+.1f}s from target {target:.0f}s "
                        f"(aim for ~{aim} spoken words; now {int(words_total)})")
    hook = next((x for x in timeline if x["sentences"]), None)  # first spoken beat
    if hook and hook["end"] - hook["start"] > S["hook_max"]:
        warnings.append(f"opening beat [{hook['beat']}] runs {hook['end'] - hook['start']:.1f}s; "
                        f"keep it <= {S['hook_max']:.0f}s")
    if S["date_first_warn"] and hook and re.search(r"\b1\d{3}\b|\b20\d{2}\b", hook["sentences"][0]["text"]):
        warnings.append("first sentence contains a date; save dates for the payoff")
    lens = [w for _, _, w in all_sentences]
    if lens:
        avg = sum(lens) / len(lens)
        if avg > S["avg_max"]:
            warnings.append(f"average sentence is {avg:.1f} spoken words; aim for <= {S['avg_max']}")
    for beat, s_, w in all_sentences:
        if w > S["long"] and not s_.lstrip().startswith(('"', '“', "'")):  # verbatim quotes are exempt
            warnings.append(f"[{beat}] long sentence ({int(w)} words): \"{s_[:70]}...\"")
        low = s_.lower()
        for f in S["filler"]:
            if re.search(r"\b" + re.escape(f) + r"\b", low):
                warnings.append(f"[{beat}] filler/superlative \"{f}\": \"{s_[:60]}\"")
    for x in timeline:
        caps = x["captions"]
        # caption voice only: bracketed callouts and bare numbers/years are props, not captions
        voice = [c for c in caps if not c.startswith("[") and not re.fullmatch(r"[\d.,' ]+", c)]
        if x is not timeline[0] and len(voice) > S["caption_max"]:
            warnings.append(f"[{x['beat']}] {len(voice)} captions; 1-{S['caption_max']} per beat reads better")
        for c in caps:
            if not c.startswith("[") and len(c.split()) > S["caption_words"]:
                warnings.append(f"[{x['beat']}] caption \"{c}\" > {S['caption_words']} words; "
                                "captions are key phrases, not subtitles")
    if S["echo"] and hook and timeline[-1]["beat"] == "ECHO" and timeline[-1]["sentences"]:
        h = content_words(" ".join(x["text"] for x in hook["sentences"]))
        e = content_words(" ".join(x["text"] for x in timeline[-1]["sentences"]))
        shared = h & e
        if len(shared) < 2:
            warnings.append(f"echo shares only {sorted(shared)} with the hook; reuse 2+ key nouns so it loops")
    if S["question"]:
        q = next((x for x in timeline if x["beat"] == "QUESTION"), None)
        if q:
            qt = " ".join(x["text"] for x in q["sentences"]).lower()
            if not any(w in qt for w in QUESTION_WORDS):
                warnings.append("[QUESTION] doesn't pose an open question (why / how / what / mystery / ?)")
            if q["sentences"] and not q["sentences"][0]["text"].lower().startswith(("but", "yet", "so", "and yet", "still")):
                warnings.append("[QUESTION] should pivot from what we know: start it with But / Yet / Still")
    if hybrid:
        spoken = [x for x in timeline if x["sentences"]]
        looks = [x["style"] for x in spoken]
        switches = sum(1 for i in range(1, len(looks)) if looks[i] != looks[i - 1])
        if "vox" not in looks:
            errors.append("hybrid script has no vox (paper-world) beat; tag the explainer beats [BEAT:vox]")
        elif switches < 2:
            warnings.append("the film should leave the story for the paper world and come back (cine -> vox -> cine)")
        if looks and looks[0] != "cine":
            warnings.append("open on a cinematic beat: the hook is the story, not the explainer")
        if looks and looks[-1] != "cine":
            warnings.append("end on a cinematic beat so the echo can loop back to the hook")
        q = next((x for x in timeline if x["beat"] == "QUESTION"), None)
        if q and total > 0 and not (0.12 * total <= q["start"] <= 0.5 * total):
            warnings.append(f"[QUESTION] starts at {q['start']:.1f}s ({100 * q['start'] / total:.0f}%); "
                            "pose it between 12% and 50% of the film so the explainer pays off a question already open")
        vox_time = sum(x["end"] - x["start"] for x in spoken if x["style"] == "vox")
        if total > 0 and vox_time > 0.5 * total:
            warnings.append(f"vox beats take {100 * vox_time / total:.0f}% of the film; keep the explainer under half so the story leads")
        for x in spoken:
            if x["end"] - x["start"] > 22:
                warnings.append(f"[{x['beat']}] runs {x['end'] - x['start']:.0f}s; split it or re-hook: no stretch over ~20s without a turn")
    connected = sum(1 for x in timeline[1:] if x["sentences"] and x["sentences"][0]["text"].lower().startswith(CONNECTIVES))
    if len(timeline) > 4 and connected < S["connective_min"]:
        warnings.append("few beats start with So / But / That's when / N years later; make the causal chain audible")

    if a.json:
        print(json.dumps({"title": meta["title"], "style": style, "target_s": target, "wps": wps,
                          "runtime_s": round(total, 2), "spoken_words": int(words_total),
                          "beats": timeline, "warnings": warnings, "errors": errors}, indent=1))
    else:
        print(f"{meta['title'] or a.script} [{style}]: {int(words_total)} spoken words @ {wps} w/s while speaking "
              f"-> {total:.1f}s (target {target:.0f}s)\n")
        print(f"{'beat':14s} {'start':>6s} {'end':>6s}  text")
        for x in timeline:
            first = True
            for s in x["sentences"]:
                label = (x["beat"] + (":" + x["style"] if hybrid else "")) if first else ""
                print(f"{label:14s} {s['start']:6.2f} {s['end']:6.2f}  {s['text']}")
                first = False
            for c in x["captions"]:
                print(f"{'':14s} {'':6s} {'':6s}  > {c}")
        for e in errors:
            print("ERROR:", e)
        for w in warnings:
            print("warn: ", w)
        if not errors and not warnings:
            print(f"\nOK: script passes the {style} narrative checks.")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
