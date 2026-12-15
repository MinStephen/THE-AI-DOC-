# YouTube Shorts content system

| File | What it is |
|---|---|
| `research/01-zackdfilms-style-study.md` | What makes curiosity Shorts go viral (Zack D. Films as the case study), how viewers interact, YouTube's originality rules, and how our format stands apart |
| `../.claude/skills/edu-shorts/SKILL.md` | The production skill: style guide, script formula, hooks, fact-check + policy checklists, output template |
| `../.claude/skills/edu-shorts/references/example-scripts.md` | Three finished example scripts |
| `topics/TOPICS.md` | 1,329 topics in posting order, 2 per day (665 days) — history/documentary every morning for the first 236 days |
| `topics/topics.csv` | Same list as a tracker (id, day, slot, pillar, title, status) |
| `topics/src/*.txt` | Source topic lists per pillar. Edit these, then run `python3 content/topics/build.py` |
| `log/published.csv` | Log each published Short's stats here to see which pillars and hooks win |

To write a Short in Claude Code: *"Use the edu-shorts skill to write #0001."*

Channel art (banner + profile picture): see `../brand/README.md`.
