# 04 · Channel rules and YouTube packaging

Originality, AI disclosure, copyright, sensitive history; titles, descriptions, captions; the youtube.md template.


<!-- ===== .claude/skills/doc-channel-daily/references/channel-rules.md ===== -->

# Channel rules: staying monetizable, honest and sustainable at two stories a day

These rules summarize YouTube policies as of late 2026. Policies change, so check the YouTube
Help Center before relying on any detail here, and tell the user when a decision depends on
one.

## Contents
1. Originality ("inauthentic content")
2. AI and synthetic-content disclosure
3. Copyright: archives, music, Content ID
4. Sensitive history (tragedies, real people)
5. A sustainable cadence
6. Weekly review

---

## 1. Originality ("inauthentic content")
The YouTube Partner Program doesn't monetize **mass-produced or repetitive** content: videos
made from a template with only small changes, or that look made to farm views. In 2025 YouTube
renamed this policy "inauthentic content", and it is aimed squarely at high-volume automated
channels. Two videos a day is safe only if each one is clearly its own work.
- **New research every video.** Each video gets its own dossier with its own sources. One story
  makes one video: never split it into two, or re-voice the same script in another style.
- **New visuals and music every video.** Use its own documents, photos, world layout and music
  plan (moods, key, hits, seed). The Remotion templates and the music generator are *mechanics*.
  If two videos share a board layout, the same pieces or the same bed, that's repetition.
- **A human editorial voice.** The question or hinge, the selection of facts, and the
  attribution are judgment calls. Make them deliberately and visibly, for example with a line
  of context or analysis that only this channel would write.
- **Vary the stories within the brand.** Mix story shapes (fooled, off-script, money, court,
  duel, hero), eras, subjects and emotions. The topic log (`channel/topics.md`) is the guard. Check it before choosing.
- If quality drops, **publish fewer**. One strong video beats two thin ones, for the audience
  and for monetization review.

## 2. AI and synthetic-content disclosure
YouTube requires disclosure, via the "altered or synthetic content" setting at upload, when a
video contains **realistic** content that viewers could mistake for real and that was
meaningfully altered or synthetically generated. For example:
- a real person appearing to say or do something they didn't
- altered footage of real events or places
- realistic generated scenes

Clearly unrealistic, animated or stylized content, and AI used only for production help
(scripts, captions, ideas), generally don't need it. Apply this to the two styles:

| Element | Disclose? |
|---|---|
| Paper collage, cut-outs, typography, evidence boards | Usually no: stylized |
| AI-generated *realistic* image of a scene, place or object shown as if real | **Yes**, and label it on screen ("RECONSTRUCTION") |
| AI image or video of a **real person** | Avoid. If unavoidable, **yes**, with a label |
| Synthetic narration in a generic TTS voice | Check the current help page. **Yes** if it imitates or could pass for a real, identifiable person |
| Cloned voice of a real person | **Yes**, plus their consent |

When in doubt, disclose: it costs nothing and protects trust. Record the decision in each
`youtube.md`.

## 3. Copyright: archives, music, Content ID
- Use only material whose license allows commercial use, and credit it (see the style skills'
  `archives-and-ethics.md`). Public domain is safest: US works published before 1931, and many
  government works.
- "Fair use" is a legal defense, not a license. Don't build a monetized channel on someone
  else's footage.
- **Music**: every video has an audible music bed. The default is original music from
  `make_music.py`, which is made fresh per video and needs no licence. Licensed libraries and the
  YouTube Audio Library (check each track's attribution terms) are fine too. Never use trending
  songs on a monetized channel. Content ID claims divert revenue, and **Shorts longer than 1
  minute with a Content ID claim are blocked**, which matters now that the films run about 2
  minutes.
- **Trending sounds** are fine only from YouTube's **Shorts audio library**, added in the
  YouTube app at upload. Those songs are licensed for Shorts. Most can cover up to 90 s of a
  3-minute Short, and some only 60 or 30 s. Never download a viral song or TikTok sound and
  bake it into the file: it is someone else's recording, and it will be claimed.
- Keep `assets.md` for every video. If a claim arrives, the receipt is already on file.

## 4. Sensitive history
Tragedies, wars and disasters involve real victims.
- **Respect.** Use no gore, and no jokes or meme sound effects over deaths. Accents like the
  red skull stamp should be used with restraint.
- **Accuracy.** Give death tolls as ranges or with "about", and source them.
- **Living people and recent events.** State facts that are documented. Make no accusations
  without sources, and never invent quotes.
- Graphic historical imagery may need an age restriction and can limit ads. Choose the
  material accordingly.

## 5. A sustainable cadence
Two finished stories a day is a lot. The default is two hybrid films a day, each a different
story. If quality slips, drop to one a day. Make the rhythm work for you:
- **Batch.** Research and script 3–5 days ahead, and build and render in sessions.
- **Reuse the pipeline, not the story.** Voice, music, the build scaffold and the checks are
  the same each day. The story, the research and the visuals never are.
- **Keep a buffer** of 3+ finished videos for sick days and re-renders.
- **Expect render time.**
  - Hybrid: about 6–10 min per 2-minute film at full quality, with one render tab, on 4 vCPUs.
    The paper segments are the slow part.
  - Music: about 10 s per 100 s of bed.
  - Long-form: plan renders overnight or by chapter.

## 6. Weekly review
Look at it once a week, not daily. Daily numbers are noise.
- **Per video**: impressions click-through rate (long-form), viewed-vs-swiped-away (Shorts),
  average view duration and retention curve, subscribers gained.
- **Questions to answer**:
  - Which hooks held viewers past 3 s, and which stories held past 60 s?
  - Does retention drop at a change of look? If so, tighten the crossing line or the join.
  - Which titles earned clicks?
  - Where does retention dip (a slow beat, an unclear fact)?
- **Act on it.** Raise or lower the rubric scores of story shapes by what held viewers. Turn
  the best story of the week into the optional long-form. Retire hooks that repeatedly lose
  viewers in the first 3 s.
- If vidIQ is connected:
  - `vidiq_channel_analytics` / `vidiq_channel_performance_trends` for trends
  - `vidiq_outliers` and `vidiq_youtube_video_idea` for new topics (as inspiration only:
    original research still applies)
  - `vidiq_comment_insights` for viewer questions, which make the best next videos


<!-- ===== .claude/skills/doc-channel-daily/references/youtube-packaging.md ===== -->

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


<!-- ===== .claude/skills/doc-channel-daily/assets/youtube.template.md ===== -->

# YouTube package: <slug>
<!-- One per video. Paste fields into YouTube Studio at upload. -->

## Title (pick one, ≤ 70 chars visible; hard limit 100)
1. TODO
2. TODO
3. TODO
**Chosen**: TODO (why: curiosity gap it opens + the payoff the video delivers)

## Thumbnail
- Short: the chosen frame (time: TODO), a cinematic frame with its caption or the best paper document
- Long-form: one object or face + ≤ 4 words + one accent mark (red circle / cyan glow)
- File: `thumb.jpg` 1280×720, < 2 MB, readable at 160×90
- Text on thumbnail does not repeat the title; it adds to it

## Description
```
<Line 1: the question or the hinge, rewritten as a hook; this shows in search.>

<2–3 sentences: what the video shows and what the viewer will learn.>

Chapters (long-form only, ≥ 3, first at 00:00, each ≥ 10 s)
00:00 <cold open>
00:30 <...>

Sources
- <Author, title, publisher, year: URL>
- <...>

Credits
- <Image/clip: creator, archive, license: URL>
- Music: Original music made for this channel
- <Labelled reconstructions: "Images marked RECONSTRUCTION are illustrations, not photographs.">

<#hashtag1 #hashtag2 #hashtag3>   (first three show above the title; ≤ 15 total)
```

## Tags (≤ 500 chars total; minor signal, spellings and names)
TODO

## Upload settings
- Category: Education · Audience: not made for kids · Language: English
- Altered or synthetic content: Yes / No: <reason, per channel-rules.md §2>
- Captions: upload `film.en.srt` (make_srt.py)
- Music: original bed (make_music.py, seed: <n>) / Shorts-library sound added in the app:
  <title>, from <mm:ss>, in-app volume <15–25 %>, covers 0–<N> s (upload `film_sound-ready.mp4`)
- Length: <s> (90–150 s; under 3:00)
- Shorts: related video → <long-form link, if any>
- End screen / pinned comment: <one question that invites answers>

## Check before publishing
- [ ] Title and thumbnail promise exactly what the video delivers in the first 30 s
- [ ] Every source in the dossier is in the description; every asset is credited
- [ ] `check_render.sh`: only planned jumps; −14 LUFS ±1; TP ≤ −1 dBTP
- [ ] Music audible from first frame to last (`check_bed.py`), smoothly ducked; `remix_audio.py --report` passes (≤ ~8 effects a minute, none louder than the voice)
- [ ] Nothing in this video repeats an earlier one's script or visuals (topic log checked)
