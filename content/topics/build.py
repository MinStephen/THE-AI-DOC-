#!/usr/bin/env python3
"""Build the Shorts topic list.

Reads content/topics/src/NN-pillar.txt (one topic per line) and writes:
  - TOPICS.md   : the posting order, 2 per day, pillars spread out evenly
  - topics.csv  : id, day, slot, pillar, title, status  (for tracking)

Run again after editing any src file:  python3 content/topics/build.py
  - Existing topics.csv rows keep their ID, day and status; new topics are added at the end.
  - Topics removed from src are dropped only if still "todo".
Use --check to only report duplicates / near-duplicates.
Use --reset to throw away topics.csv and reshuffle everything from scratch.
"""
import csv
import difflib
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE / "src"
PER_DAY = 2

PILLAR_NAMES = {
    "your-body": "Your Body",
    "medical": "Medical & Health",
    "survival": "Survival & Emergencies",
    "how-things-work": "How Things Work",
    "ai-future-tech": "AI & Future Tech",
    "animals-nature": "Animals & Nature",
    "space-earth": "Space & Earth",
    "history": "History's Strange Stories",
    "engineering-travel": "Engineering & Travel",
    "food-science": "Food Science",
    "mind-brain": "Mind & Brain",
    "myths-busted": "Myths Busted",
    "how-its-made-jobs": "How It's Made & Wild Jobs",
    "what-if": "What If?",
    "ancient-civilizations": "Ancient Civilizations",
    "mysteries": "History's Mysteries",
    "african-history": "African History",
    "great-minds": "Great Minds & Inventors",
}

# The channel is "Documentaries. History. Knowledge." -> each day: one of these (AM) + one other pillar (PM)
LEAD_PILLARS = {"history", "ancient-civilizations", "mysteries", "african-history", "great-minds"}


def load():
    pillars = []
    for f in sorted(SRC.glob("*.txt")):
        key = re.sub(r"^\d+-", "", f.stem)
        items = [l.strip() for l in f.read_text(encoding="utf-8").splitlines() if l.strip()]
        pillars.append((key, PILLAR_NAMES.get(key, key), items))
    return pillars


def norm(s):
    return re.sub(r"[^a-z0-9 ]", "", s.lower()).strip()


def check(pillars):
    flat = [(name, t) for _, name, items in pillars for t in items]
    seen, dups = {}, []
    for name, t in flat:
        n = norm(t)
        if n in seen:
            dups.append((t, seen[n], name))
        seen[n] = name
    near = []
    norms = [(norm(t), t) for _, t in flat]
    for i in range(len(norms)):
        for j in range(i + 1, len(norms)):
            r = difflib.SequenceMatcher(None, norms[i][0], norms[j][0]).ratio()
            if r >= 0.88 and norms[i][0] != norms[j][0]:
                near.append((round(r, 2), norms[i][1], norms[j][1]))
    return flat, dups, near


def interleave(pillars):
    """Spread every pillar evenly across the whole schedule."""
    keyed = []
    for p_idx, (key, name, items) in enumerate(pillars):
        n = len(items)
        for i, t in enumerate(items):
            keyed.append(((i + 0.5) / n, p_idx, name, t))
    keyed.sort()
    order = [(name, t) for _, _, name, t in keyed]
    # repair pass: no two same-pillar topics back to back (= never twice on one day)
    for i in range(1, len(order)):
        if order[i][0] == order[i - 1][0]:
            for j in range(i + 1, len(order)):
                ok_here = order[j][0] != order[i - 1][0] and (i + 1 >= len(order) or order[j][0] != order[i + 1][0])
                ok_there = order[i][0] != order[j - 1][0] and (j + 1 >= len(order) or order[i][0] != order[j + 1][0])
                if ok_here and ok_there:
                    order[i], order[j] = order[j], order[i]
                    break
    return order


def main():
    pillars = load()
    flat, dups, near = check(pillars)
    print(f"{len(flat)} topics across {len(pillars)} pillars")
    for t, a, b in dups:
        print(f"  DUPLICATE: '{t}' ({a} / {b})")
    for r, a, b in near:
        print(f"  near-duplicate {r}: '{a}'  ~  '{b}'")
    if "--check" in sys.argv:
        return 1 if dups else 0
    if dups:
        print("Fix duplicates first.")
        return 1

    lead = interleave([p for p in pillars if p[0] in LEAD_PILLARS])
    rest = interleave([p for p in pillars if p[0] not in LEAD_PILLARS])
    order = []
    for i in range(max(len(lead), len(rest))):
        if i < len(lead): order.append(lead[i])
        if i < len(rest): order.append(rest[i])
    csv_path = HERE / "topics.csv"
    status = {}
    if csv_path.exists() and "--reset" not in sys.argv:
        src_titles = {t for _, t in order}
        old = list(csv.DictReader(open(csv_path, encoding="utf-8")))
        kept = [r for r in old if r["title"] in src_titles or r["status"] != "todo"]
        kept_titles = {r["title"] for r in kept}
        status = {r["title"]: r["status"] for r in kept}
        order = [(r["pillar"], r["title"]) for r in kept] + [(n, t) for n, t in order if t not in kept_titles]
    days = (len(order) + PER_DAY - 1) // PER_DAY

    with open(csv_path, "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["id", "day", "slot", "pillar", "title", "status"])
        for i, (name, t) in enumerate(order):
            w.writerow([f"{i + 1:04d}", i // PER_DAY + 1, "AM" if i % PER_DAY == 0 else "PM", name, t, status.get(t, "todo")])

    lines = [
        "# Educational Shorts — Topic Bank",
        "",
        f"**{len(order)} topics** · {len(pillars)} pillars · posting **{PER_DAY} per day** = **{days} days** of content.",
        "",
        f"**Daily rhythm:** AM = a history/documentary Short, PM = a science/curiosity Short, for the first {len(lead)} days. After that, two curiosity Shorts a day (add more history topics to extend it).",
        "Within each group, subjects are spread evenly, and the two videos on one day are never from the same subject.",
        "Post one-a-day? Just go down the list one ID at a time.",
        "",
        "Every topic is a *starting point*: research it, fact-check it, and write it with the",
        "`edu-shorts` skill (`.claude/skills/edu-shorts/SKILL.md`). Titles here are working titles, not final.",
        "Track progress in `topics.csv` (status: todo → scripted → published).",
        "",
        "Regenerate after editing the source lists: `python3 content/topics/build.py`",
        "",
        "## Pillars",
        "",
        "| Pillar | Topics |",
        "|---|---|",
    ]
    for _, name, items in pillars:
        lines.append(f"| {name} | {len(items)} |")
    lines += ["", "## Posting order", ""]
    for i, (name, t) in enumerate(order):
        if i % PER_DAY == 0:
            lines.append(f"\n### Day {i // PER_DAY + 1}\n")
        lines.append(f"- **#{i + 1:04d}** {t} — _{name}_")
    (HERE / "TOPICS.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Wrote TOPICS.md and topics.csv ({days} days at {PER_DAY}/day)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
