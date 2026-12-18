#!/usr/bin/env python3
"""Build the Skeleton Bible Stories topic list.

Reads src/NN-pillar.txt (one topic per line) and writes:
  - topics.csv : id, day, slot, pillar, title, status   (the tracker)
  - TOPICS.md  : the same list, easy to read

Run after editing any src file:  python3 skeleton-bible/topics/build.py
  - Existing rows keep their ID, day and status; new topics go at the end.
  - A topic removed from src is dropped only while it is still "todo".
  --check : only report duplicates / near-duplicates
  --reset : reshuffle everything (never once anything is published)
"""
import csv, difflib, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE / "src"
PER_DAY = 2

NAMES = {
    "old-testament": "Old Testament Stories",
    "jesus": "Life of Jesus",
    "parables": "Parables",
    "what-if-you-were-there": "What If You Were There",
    "hidden-heroes": "Hidden Heroes",
    "women": "Women of the Bible",
    "battles-and-kings": "Battles & Kings",
    "mysteries": "Bible Mysteries",
    "prophets-and-visions": "Prophets & Visions",
    "acts-and-early-church": "Acts & Early Church",
    "psalms-and-wisdom": "Psalms & Wisdom",
    "bible-questions": "Bible Questions",
    "bones-of-the-bible": "Bones of the Bible",
}
# AM slot = a big classic story (these did best on the old channel). PM slot = everything else.
AM_PILLARS = {"old-testament", "jesus", "battles-and-kings", "women", "acts-and-early-church", "parables"}
# Opening run: remakes of the old channel's best videos + Christmas stories (first posts land before 25 Dec 2026).
FIRST = [
    "Noah builds the ark",
    "What if you were a shepherd the night Jesus was born",
    "The wise men follow the star",
    "Ezekiel's valley of dry bones",
    "Moses parts the Red Sea",
    "Was Jesus really born on December 25",
    "No room at the inn",
    "What if you were in Egypt when the 10 plagues started",
    "Daniel in the lions' den",
    "What was the star of Bethlehem",
    "Shepherds see angels at night",
    "What if you were inside the fish with Jonah",
]


def norm(s):
    return re.sub(r"[^a-z0-9 ]", "", s.lower()).strip()


def load():
    out = []
    for f in sorted(SRC.glob("*.txt")):
        key = re.sub(r"^\d+-", "", f.stem)
        items = [l.strip() for l in f.read_text(encoding="utf-8").splitlines() if l.strip()]
        out.append((key, NAMES.get(key, key), items))
    return out


def check(pillars):
    flat = [(n, t) for _, n, items in pillars for t in items]
    seen, dups, near = {}, [], []
    for n, t in flat:
        if norm(t) in seen:
            dups.append((t, seen[norm(t)], n))
        seen[norm(t)] = n
    ns = [norm(t) for _, t in flat]
    for i in range(len(ns)):
        for j in range(i + 1, len(ns)):
            r = difflib.SequenceMatcher(None, ns[i], ns[j]).ratio()
            if r >= 0.85 and ns[i] != ns[j]:
                near.append((round(r, 2), flat[i][1], flat[j][1]))
    return flat, dups, near


def interleave(pillars):
    keyed = []
    for p, (_, name, items) in enumerate(pillars):
        for i, t in enumerate(items):
            keyed.append(((i + 0.5) / len(items), p, name, t))
    keyed.sort()
    order = [(n, t) for _, _, n, t in keyed]
    for i in range(1, len(order)):  # no same pillar twice in a row
        if order[i][0] == order[i - 1][0]:
            for j in range(i + 1, len(order)):
                if order[j][0] != order[i - 1][0] and (i + 1 >= len(order) or order[j][0] != order[i + 1][0]):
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
        print(f"  near-duplicate {r}: '{a}' ~ '{b}'")
    if "--check" in sys.argv or dups:
        return 1 if dups else 0

    title_pillar = {t: n for n, t in flat}
    first = [(title_pillar[t], t) for t in FIRST]
    strip = lambda ps: [(k, n, [t for t in items if t not in FIRST]) for k, n, items in ps]
    am = interleave(strip([p for p in pillars if p[0] in AM_PILLARS]))
    pm = interleave(strip([p for p in pillars if p[0] not in AM_PILLARS]))
    order = list(first)
    for i in range(max(len(am), len(pm))):
        if i < len(am): order.append(am[i])
        if i < len(pm): order.append(pm[i])

    csv_path = HERE / "topics.csv"
    status = {}
    if csv_path.exists() and "--reset" not in sys.argv:
        src = {t for _, t in order}
        old = list(csv.DictReader(open(csv_path, encoding="utf-8")))
        kept = [r for r in old if r["title"] in src or r["status"] != "todo"]
        status = {r["title"]: r["status"] for r in kept}
        kt = set(status)
        order = [(r["pillar"], r["title"]) for r in kept] + [(n, t) for n, t in order if t not in kt]

    with open(csv_path, "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["id", "day", "slot", "pillar", "title", "status"])
        for i, (n, t) in enumerate(order):
            w.writerow([f"{i + 1:04d}", i // PER_DAY + 1, "AM" if i % PER_DAY == 0 else "PM", n, t, status.get(t, "todo")])

    days = (len(order) + PER_DAY - 1) // PER_DAY
    md = ["# Skeleton Bible Stories — Topic Bank", "",
          f"**{len(order)} topics** · {len(pillars)} pillars · {PER_DAY} a day = **{days} days**.", "",
          "AM = a big classic story · PM = POV, mystery, question, prophecy or wisdom. Never the same pillar twice in a row.",
          "Working titles only — the `skeleton-bible` skill writes the final title.", "",
          "| Pillar | Topics |", "|---|---|"]
    md += [f"| {n} | {len(items)} |" for _, n, items in pillars]
    md += ["", "## Posting order"]
    for i, (n, t) in enumerate(order):
        if i % PER_DAY == 0:
            md.append(f"\n### Day {i // PER_DAY + 1}\n")
        md.append(f"- **#{i + 1:04d}** {t} — _{n}_")
    (HERE / "TOPICS.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print(f"Wrote topics.csv and TOPICS.md ({days} days)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
