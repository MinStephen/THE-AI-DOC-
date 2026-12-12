# YouTube packaging for the two styles

Packaging means the title, thumbnail, first frame and description. It decides whether the
video gets watched at all. Make it after the script is locked, and make sure the video pays off
the promise in its first 30 s.

## Contents
1. Shorts vs long-form: which slot ships as what
2. Titles
3. Thumbnails
4. Description, sources, chapters, hashtags, tags
5. Captions
6. Upload settings
7. Limits cheat-sheet (verify in Studio; they change)

---

## 1. Shorts vs long-form

| Slot | Ships as | Why |
|---|---|---|
| A: cinematic (history-documentary) | **Short**, 9:16, 45–70 s | It is built for it: a hook, a loop, sound on |
| B: Vox explainer, daily | **Short**, 9:16 (`VoxDocVertical` + `cameraVertical`), 30–60 s: the cold open plus a one-line answer | A 16:9 video of 30 s isn't a Short and is a weak long-form video. Don't upload the reference's 16:9 cold-open format on its own |
| B: Vox explainer, weekly | **Long-form**, 16:9, 4–10 min: the best-performing daily question, answered fully | Long-form builds watch time and subscribers. Link it from that day's Short |

YouTube treats an upload as a Short when it is vertical or square and at most 3 minutes long.
Link each Short to the long-form video it teases (the "related video" field).

## 2. Titles
- Aim for 40–70 characters, front-loading the subject. The hard limit is 100, but mobile shows
  about 40–60.
- **Slot A (story):** pose the paradox with the famous name or object, and withhold the twist.
  - "The Clutch That Created Lamborghini"
  - "He Asked a Computer to Leave the Room"
- **Slot B (question):** use the question itself, or the stakes.
  - "Why Did the Titanic Keep Its Speed?"
  - "The 2017 Paper Behind Every Chatbot"
- Avoid all-caps and "SHOCKING". Don't ask a question the video doesn't answer, and don't
  promise a reveal the video doesn't deliver.
- Write 3 options, then pick the one with the clearest curiosity gap that the video pays off.
  If vidIQ is connected, use `vidiq_score_title` and `vidiq_keyword_research` to break ties,
  but don't chase a keyword that changes the truth of the video.

## 3. Thumbnails (long-form)
- 1280×720, under 2 MB, JPG/PNG. It must read at 160×90 (phone search size).
- Show **one** subject (an object, a face or a document) at large scale, plus **≤ 4 words**
  that *add* to the title rather than repeat it.
- Add one accent mark:
  - red marker circle and yellow highlighter for Vox
  - the accent rim or the giant year for cinematic
- Keep the episode's look. Paper-world thumbnails can be rendered straight from the Remotion
  world with `remotion still` at a framed moment, then cropped and lettered.
- Real people should appear only in licensed photos. Don't make an AI face of a real person.
- Shorts have limited custom-thumbnail support. Pick a strong frame instead, so the first
  frame and title card do the job.

## 4. Description, sources, chapters, hashtags, tags
Template: `assets/youtube.template.md`.
- **Line 1** is the hook, rewritten for search. It shows in search results and above "more".
- **Sources**: every load-bearing fact from the dossier, as *author, title, publisher, year:
  URL*. Explainer audiences check, and listing sources builds trust.
- **Credits**: every image, clip, map and music track, with its license. Note any
  reconstructions.
- **Chapters** (long-form): at least 3 timestamps, the first at `00:00`, each chapter at least
  10 s. Use the beat names in viewer language ("Why the warnings were ignored").
- **Hashtags**: 2–3 relevant ones. The first three appear above the title.
- **Tags**: only a minor signal. Use them for misspellings and alternate names. Total limit 500
  characters.

## 5. Captions
Upload accurate captions: `make_srt.py words.json --fix "wrong=right" -o film.en.srt`, made
from `transcribe.py --json` run on the final narration. Auto-captions mangle names. Don't burn
full subtitles into the picture: both styles use on-screen key phrases only.

## 6. Upload settings
- **Category**: Education. **Audience**: not made for kids, unless it truly is.
- **Altered or synthetic content**: decide per video (see `channel-rules.md` §2) and record the
  decision in `youtube.md`.
- **Language and caption language**: set both.
- **End screen** (long-form): next video plus subscribe. **Pinned comment**: one question that
  invites answers ("What should we investigate next?").
- **Schedule**: keep a consistent time per slot. Publish at times you can sustain, rather than
  guessing at "best times".

## 7. Limits cheat-sheet (verify in Studio; they change)

| Item | Limit |
|---|---|
| Title | 100 characters |
| Description | 5,000 characters |
| Tags | 500 characters total |
| Hashtags | More than 60 and all of them are ignored. The first 3 show above the title |
| Chapters | ≥ 3, first at 00:00, each ≥ 10 s |
| Thumbnail | 1280×720 recommended, 640 px minimum width, 2 MB (check the uploader) |
| Shorts | Vertical or square, ≤ 3 min |
