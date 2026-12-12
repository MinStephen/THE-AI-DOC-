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
