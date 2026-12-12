---
name: doc-channel-daily
description: Run a YouTube channel that publishes two documentary videos a day, one cinematic history micro-doc (history-documentary skill) and one Vox-style paper explainer (vox-explainer skill). The skill covers picking today's two topics without repeats (topic log + scored backlog), shared or separate research, both scripts and builds, YouTube packaging (titles, thumbnails, descriptions with sources and credits, chapters, hashtags, upload-ready SRT captions), an upload checklist with AI-disclosure and originality safeguards, and a weekly review. Use it whenever the user says "today's videos", "daily slate", "two videos a day", "my channel", "next episode(s)", "what should I post", "set up my YouTube workflow", or asks to plan, batch, package or review videos in these two styles, even if they name only one of the styles.
---

# Daily Documentary Channel

You run the daily production line for a channel with two slots:

| Slot | Style | Skill | Default delivery |
|---|---|---|---|
| **A** | Cinematic story: one small thing that changed history, told hook-to-echo | `history-documentary` | Short, 9:16, 45–70 s |
| **B** | Vox explainer: a question answered with evidence in a paper world | `vox-explainer` | Short, 9:16, 30–60 s daily, plus a 16:9 long-form (4–10 min) weekly from the best B question |

The style skills hold the craft. This skill holds **the channel**: choosing topics, avoiding
repeats, packaging, publishing rules and the feedback loop. Read the style skill's SKILL.md
before working on its slot.

## Files this skill keeps (in the user's repo)
```
channel/profile.md      channel name, niche, audience, voices per slot, palettes, publish times
channel/topics.md       published log (newest first) + scored backlog
docs/daily/<date>/A-<slug>/   slot A package + build (history-documentary deliverables + youtube.md)
docs/daily/<date>/B-<slug>/   slot B package + build (vox-explainer deliverables + youtube.md)
```
Run `scripts/new_day.sh <slug-A> <slug-B> [date]` to scaffold a day. On first run it creates
`channel/profile.md` and `channel/topics.md` from the templates in `assets/`. It also warns when
a slug word matches an earlier production or a logged topic.

## Daily workflow

### 0. Load the channel (first run: set it up)
Read `channel/profile.md` and `channel/topics.md`. On the first run, fill the profile from what
the user has said (channel name, niche, audience) and leave the rest as TODOs. Don't stall on
it: defaults are in the template.

Pick one narrator voice per slot, keep it, and record its id in the profile. With ElevenLabs,
choose it from `creative_list_voices` and say which one you chose.

### 1. Choose today's two topics
1. Draw from the backlog, or generate candidates. If vidIQ is connected, use
   `vidiq_keyword_research`, `vidiq_outliers` and `vidiq_youtube_video_idea` as *signals*, not
   scripts.
2. Score each candidate in the backlog table (H hinge/question, A archives, D demand,
   N novelty: each 1–5).
3. Choose a **paired day** or a **split day**:
   - **Paired day**: same subject or era, different job. A tells the hinge story ("One bad
     clutch…"). B asks the question behind it ("Why did Ferrari refuse to sell parts?"). One
     dossier, two original scripts, two original worlds. Cheaper research, and the two videos
     cross-promote.
   - **Split day**: two unrelated topics. More variety, more research.
4. Check the log. Don't repeat a hinge, question or main subject within 90 days unless it's a
   deliberate sequel.
5. Each topic must pass its style's test before you continue:
   - A: *"One ___ and ___ made ___."*
   - B: *"Everyone knows ___. But ___?"*

Announce the pick in one line per slot, then go.

### 2. Research
Run each style's research step (its `dossier.md`). On a paired day, write one dossier and
link it from both folders. Every on-screen fact needs a source, and the answer or payoff needs
two.

### 3. Script, design, sound, build
Follow each style skill end to end:
- **Slot A**: `history-documentary` steps 3–7. The script checker uses `# Style: cinematic`
  (the default).
- **Slot B**: `vox-explainer` steps 3–7, with `# Style: vox`.
  - Daily B ships as a **9:16 Short**. Add `cameraVertical` keys and stack each region's pieces
    for a tall frame.
  - The weekly B long-form uses the full-explainer beat spine.

Render final masters with `--concurrency=1` (the Vox template), then run
`scripts/check_render.sh` on both films (it ships with both style skills).

### 4. Package for YouTube
For each video, fill `youtube.md` (see `references/youtube-packaging.md`):
- **Titles**: 3 options, then the chosen one with a reason.
  - Slot A titles pose the paradox.
  - Slot B titles are the question.
- **Thumbnail concept** (long-form): one subject, ≤ 4 words, one accent mark. For Shorts,
  pick a frame instead.
- **Description**: a hook line, a summary, **every source**, **every credit**, chapters for
  long-form, and 2–3 hashtags.
- **Captions**: run `python3 scripts/make_srt.py words.json -o film.en.srt`, where `words.json`
  comes from `transcribe.py --json` run on the final narration. Fix names with
  `--fix "wrong=right"`.
- **Disclosure**: decide yes/no for altered or synthetic content per
  `references/channel-rules.md` §2, and write down the reason.

### 5. Pre-publish checklist (both videos)
- [ ] The topic passed its test, and it isn't a repeat (`new_day.sh` notes cleared).
- [ ] Each style skill's own QC checklist passed.
- [ ] `check_render.sh` shows only planned jumps, −14 LUFS ±1, and true peak ≤ −1 dBTP.
- [ ] The title and first frame promise what the first 30 s deliver.
- [ ] Sources and credits are in the description. The music license is on file.
- [ ] The disclosure decision is recorded. Real people are not shown in generated imagery.
- [ ] Today's two videos don't share a script, a board layout or a title pattern.

### 6. Log
Once published, prepend both videos to `channel/topics.md` (date, slot, title, hinge/question,
era·subject, sources, URL). Move the used backlog rows out of the backlog.

## Weekly review (once a week)
Follow `references/channel-rules.md` §6:
1. Look at retention, click-through rate, and viewed-vs-swiped for each video.
2. Find which hinges and questions held viewers past 30 s, and which titles earned clicks.
3. Pick the week's long-form question from the best slot-B Short.
4. Refill the backlog to at least 10 scored topics.
5. Write the findings into the top of `channel/topics.md` as a dated note.

## Rules that protect the channel
`references/channel-rules.md` covers these:
- **Originality**: YouTube's "inauthentic content" policy targets mass-produced or templated
  videos. The templates are mechanics. Every video needs its own research, script and visuals.
  If the quality slips, publish fewer.
- **Disclosure** of realistic synthetic content.
- **Copyright**: licensed archives, licensed music only, credits for everything.
- **Sensitive history**: respect, sourced tolls, no invented quotes.

## Bundled tools
| Path | Use |
|---|---|
| `scripts/new_day.sh <slug-A> <slug-B> [date] [root]` | Scaffold a day's two folders with `youtube.md`. Creates the channel files on first run. Warns about repeats. |
| `scripts/make_srt.py words.json [-o out.srt] [--fix a=b]` | Upload-ready captions from `transcribe.py --json`: balanced lines, numbers kept whole. |
| `assets/channel-profile.template.md` | Channel profile to fill once. |
| `assets/topics.template.md` | Published log + scored backlog. |
| `assets/youtube.template.md` | Per-video packaging sheet: titles, thumbnail, description, tags, settings, checks. |

## Reference files
- `references/youtube-packaging.md`: Shorts vs long-form per slot, titles, thumbnails, descriptions, chapters, captions, limits.
- `references/channel-rules.md`: originality, AI disclosure, copyright, sensitive history, cadence, weekly review.
