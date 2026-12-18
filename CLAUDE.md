# Stephdfilms — YouTube Shorts studio

This repo runs the **Stephdfilms** YouTube channel (@Stephdfilms, ID UCko3X4WGQ8BOmhiTcnQG0Jw):
60–80 second educational Shorts. Taglines: "Documentaries. History. Knowledge." · "Explore • Learn • Discover".

## Start of every session (keep it cheap)
1. Read `content/STATUS.md` first — it says what's done and what's next.
2. Do ONE job per session (e.g. "write #0001", "make today's two videos"), then update STATUS.md and stop.
3. Never open `content/topics/TOPICS.md` whole (3,000+ lines). Look up a topic with
   `grep '^0001,' content/topics/topics.csv`.
4. Don't re-read research files unless asked; the skill already contains what's needed.

## Owner's rules
- Plain, simple language in replies. The owner follows on the Claude app.
- **Never spend credits or start paid generation (video, image, voice) without the owner asking for that specific job.** Check the tool's balance first and quote the cost.
- If a real video can't be made (no credits, tool missing), say so. Never deliver a substitute.
- Every finished video is sent WITH its upload text (title, description, hashtags, pinned comment) — see skill §7b.
- This repo runs two channels: Stephdfilms and **Skeleton Bible Stories** (see the section at the end). `index.html` and `avatar.jpg` belong to a different project: don't open, use or mention them unless the owner asks.

## Brand
- Art: `brand/channel-art/` (profile picture, banner, YouTube-sized banner). Style notes: `brand/README.md`.
- Colors: navy `#000813`→`#001432`, electric blue `#37CFFE`, royal blue `#1060FF`, chrome white `#F1F2F3`.
- **Host:** the person in `brand/channel-art/profile-original-1254.png` (owner confirmed they're the host and that the likeness may be used).
  On screen 2–6 s per video (opening or verdict). Use that photo as the reference image so the face stays consistent.
  Tick YouTube's "altered or synthetic content" box when realistic AI footage of the host is used.
- Voice: one consistent narrator voice (owner may record it themselves — see STATUS.md open decisions).

## Where things are
| What | Where |
|---|---|
| Production skill (script formula, shot list, policy + fact-check rules, upload text) | `.claude/skills/edu-shorts/SKILL.md` |
| Example scripts | `.claude/skills/edu-shorts/references/example-scripts.md` |
| Topic tracker (id, day, AM/PM, pillar, title, status) | `content/topics/topics.csv` |
| Topic source lists / rebuild | `content/topics/src/*.txt`, `python3 content/topics/build.py` (never `--reset` once anything is published) |
| Finished work per video | `content/videos/<id>/` → `script.md`, `upload.txt`, video files |
| Performance log | `content/log/published.csv` |
| Research (only if asked) | `content/research/01-zackdfilms-style-study.md` |

## Daily rhythm
2 Shorts a day: AM = history/documentary, PM = science/curiosity (already ordered in topics.csv).

## After each job
Update the topic's `status` in topics.csv (todo → scripted → produced → published), add a line to
`content/STATUS.md`, then commit and push.

## Second channel: Skeleton Bible Stories (@SkeletonBibleStories)
Bible stories acted out by skeletons, 45–60 s Shorts. Everything lives in `skeleton-bible/`; the skill is
`.claude/skills/skeleton-bible/SKILL.md`.
- Start with `skeleton-bible/STATUS.md`. When the owner says **"next"**: write the next topic's storyboard and quote the cost, then wait.
  On **"go"**: start all clips, voice, music and SFX at the same time (parallel), compose, deliver with the upload text.
- Look up topics with `grep '^0001,' skeleton-bible/topics/topics.csv` (1,001 topics). Never open `TOPICS.md` whole.
- Same owner rules as above: no credits spent without asking, quote first, no substitutes, upload text with every video.
