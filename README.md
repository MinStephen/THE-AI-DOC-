# THE-AI-DOC-

Website for THE AIDOC (`index.html`) plus the YouTube Shorts content system.

## YouTube Shorts system

| File | What it is |
|---|---|
| `content/research/01-zackdfilms-style-study.md` | Study of what makes curiosity Shorts go viral (Zack D. Films as the case study), how viewers interact, YouTube's originality rules, and how THE AIDOC stands apart |
| `.claude/skills/aidoc-shorts/SKILL.md` | The production skill: brand bible (The AI Doc host + DOC SCAN), script formula, hooks, fact-check + policy checklists, output template |
| `.claude/skills/aidoc-shorts/references/example-scripts.md` | Three finished example scripts |
| `content/topics/TOPICS.md` | 1,184 topics in posting order, 2 per day (592 days) |
| `content/topics/topics.csv` | Same list as a tracker (id, day, slot, pillar, title, status) |
| `content/topics/src/*.txt` | Source topic lists per pillar. Edit these, then run `python3 content/topics/build.py` |
| `content/log/published.csv` | Log each published Short's stats here to see which pillars and hooks win |

To write a Short in Claude Code: *"Use the aidoc-shorts skill to write #0001."*
