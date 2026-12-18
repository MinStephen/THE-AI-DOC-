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
