# YouTube packaging for hybrid stories

Packaging means the title, thumbnail, first frame and description. It decides whether the
video gets watched at all. Make it after the script is locked, and make sure the video pays off
the promise in its first 30 s.

## Contents
1. What ships: the hybrid Short (and the optional long-form)
2. Titles
3. Thumbnails
4. Description, sources, chapters, hashtags, tags
5. Captions
6. Upload settings
7. Limits cheat-sheet (verify in Studio; they change)

---

## 1. What ships

| Video | Ships as | Why |
|---|---|---|
| Daily story (×2, different stories) | **Short**, 9:16, **90–150 s**, hybrid: cinematic acts around a paper-world explainer | Long enough to tell a whole story with a twist and an answer. Short enough to keep the loop |
| Weekly (optional) | **Long-form**, 16:9, 6–12 min: the week's best story, told in full | Long-form builds watch time and subscribers. Link it from that story's Short |

YouTube treats an upload as a Short when it is vertical or square and at most 3 minutes long.
Shorts over 1 minute that carry a Content ID claim are blocked, so use original or fully cleared
music only (`make_music.py` makes original beds). Link a Short to the long-form it teases with
the "related video" field.

## 2. Titles
- Aim for 40–70 characters, front-loading the subject. The hard limit is 100, but mobile shows
  about 40–60.
- **Pose the story's paradox** with the famous name, object or sum, and withhold the twist.
  - "She Asked Its Creator to Leave the Room"
  - "The Chatbot That Sold a Car for $1"
- **Or use the film's question**, when the question is the hook.
  - "How Did a 1966 Program Fool Its Own Users?"
- The title and the first spoken line should promise the same thing in different words.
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
- Shorts have limited custom-thumbnail support. Pick a strong frame instead: a cinematic frame
  with its key-phrase caption, or the paper world's best document with the red marker on it.

## 4. Description, sources, chapters, hashtags, tags
Template: `assets/youtube.template.md`.
- **Line 1** is the hook, rewritten for search. It shows in search results and above "more".
- **Sources**: every load-bearing fact from the dossier, as *author, title, publisher, year:
  URL*. Explainer audiences check, and listing sources builds trust.
- **Credits**: every image, clip and map, with its license. Note any reconstructions. For the
  music bed, write "Original music made for this channel".
- **Chapters** (long-form only; Shorts have none): at least 3 timestamps, the first at `00:00`, each chapter at least
  10 s. Use the beat names in viewer language ("Why the warnings were ignored").
- **Hashtags**: 2–3 relevant ones. The first three appear above the title.
- **Tags**: only a minor signal. Use them for misspellings and alternate names. Total limit 500
  characters.

## 5. Captions
Upload accurate captions: `make_srt.py words.json --fix "wrong=right" -o film.en.srt`, made
from `transcribe.py --json` run on the final narration. Auto-captions mangle names. Don't burn
full subtitles into the picture: both looks use on-screen key phrases only.

## 6. Upload settings
- **Category**: Education. **Audience**: not made for kids, unless it truly is.
- **Altered or synthetic content**: decide per video (see `channel-rules.md` §2) and record the
  decision in `youtube.md`.
- **Language and caption language**: set both.
- **End screen** (long-form): next video plus subscribe. **Pinned comment**: one question that
  invites answers ("What should we investigate next?").
- **Schedule**: keep two consistent publishing times a day, one per story. Publish at times you can sustain, rather than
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
