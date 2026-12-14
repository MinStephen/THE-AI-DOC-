# Channel profile
<!-- Filled once, read at the start of every day. Keep it short and current. -->

- **Channel name**: THE AI DOC (working name, from this repo's brand; change it if your channel is named differently)
- **Handle / URL**: TODO (add once the channel is created)
- **Niche (one line)** (updated 2026-12-13, owner's direction): a history and documentary channel. It investigates history's biggest secrets: ancient wonders, lost worlds, and "how did they do that?". Modern tech stories like Six Fake Cases stay as an occasional strand.
- **Style**: the Vox paper style plus investigation. The film opens a case file, pins clues on a board, tests theories on screen and reveals the answer. The pictures are drawn cut-outs that always move. See `channel/pitches-ancient-secrets.md`, section "Motion plan".
- **Audience**: curious viewers who love mysteries and "I never knew that" facts; no background assumed
- **Promise (channel tagline)**: History's secrets, investigated. One case at a time.
- **Channel name**: the old working name "THE AI DOC" no longer fits the niche. Choose a new name; TODO for the owner.
- **Language**: English

## Format (updated 2026-12-12, from the owner's feedback)
- **Every video is one story, told as a hybrid.** Cinematic acts (history-documentary) carry the
  story, and a paper-world act (vox-explainer) answers the question the story raises, in the same
  film. One story is never split into two videos. See
  `.claude/skills/doc-channel-daily/references/hybrid-format.md`.
- **Delivery**: 9:16 Short, 1080×1920, 30 fps, **90–150 s** (sweet spot about 2 min, always under 3:00).
- **Cadence**: 2 videos a day, each a **different** story. Drop to 1 a day if quality slips.
- **Stories**: viral and captivating. Each scores ≥ 22/30 on the rubric in `topics.md`, with a
  hook and a twist of 4 or more.
- **Palettes**: cinematic `aidoc` (sepia archives + cyan), paper `paper`.
- **Narrator** (one voice for the whole channel): ElevenLabs `OMCB2ADMp3u6hVkSlUNz` "Octavius - Deep, Warm & Calm Narrator", model eleven_v4.
  (Before the hybrid format, slot B used `7PbNGDB5sJCFnOZuMPNL` "Zuko - Global Modern Narrator". It is retired, because one film gets one voice.)
- **Voice fallback**: when ElevenLabs credits run out, use local Kokoro TTS (Apache-2.0) with
  `channel/tools/make_vo.py`, voice `am_michael` at 0.94×.
  - Pronunciations: ELIZA→Eliza, Weizenbaum→Wyzenbaum, MIT→M-I-T.
  - 2026-12-12 used the fallback (ElevenLabs had 27 credits left; about 1,430 were needed).
    Regenerate with Octavius after a top-up.

## Music (updated 2026-12-13: emotional, captivating, all the way through)
- **The music plays from the first frame to the last**, end card included, with no silent gaps.
  Drama gets a dip (8–10 dB), never a stop. `check_bed.py bed.wav` must print OK.
- **Emotional and captivating**: cinematic, orchestral, choir and culture-flavoured scores
  (strings, piano, taiko; duduk/oud for Egypt). Mood by act: wonder → mystery → tension →
  revelation swell → warm resolve.
- It sits about 6–7 LU under the voice while it speaks and swells in the pauses.
- Real CC0/CC BY scores are fitted with `fit_music.py` (e.g. MusicByMisterbates and szegvari on
  Freesound); credit every track, even CC0.
- **Default: an original hook-driven bed** from `make_music.py --vo`. Genre moods `phonk`,
  `trap`, `lofi` and `epic` repeat one two-bar hook through the film. Typical plan: hook
  `trap`/`phonk` → paper act `lofi` → turn `epic` → echo back to the hook's mood. Try 2–3
  `--seed`s, keep the catchiest, and never reuse a seed. Credit line: "Original music made for
  this channel".
- **Trending/viral songs**: only from YouTube's Shorts audio library, added in the YouTube app at
  upload (usually up to 90 s of a Short; some 60 or 30 s). We deliver a sound-ready master and a
  note of which sound to add. **Never** bake a downloaded song or TikTok sound into the file:
  it would be claimed, and Shorts over 1 minute with a claim are blocked.
- SFX are synthesized with `synth_sfx.py`.

## Series
- Series: **history's secrets, investigated** (ancient secrets first; modern tech cases as an
  occasional strand).
- **End card on every video**: a visual-only subscribe + bell animation (`endCard`, about 3.6 s,
  "NEW CASE EVERY DAY"), starting about 0.8 s after the last word. Not narrated; music under it.

## Publishing
- **Times** (channel time zone): TODO. Suggested: story 1 at midday, story 2 in the evening, the same times every day.
- **Category**: Education. **Audience**: not made for kids.
- **Default disclosure**: synthetic narration voice, archival stills and drawn graphics, with no realistic synthetic people or events. Decide per video in youtube.md (channel-rules.md §2).

## Brand
- Frame font + colors: condensed bold caps; night slate #161D27, paper, cyan #4FE8E2 accent
- Watermark / end screen: TODO
- Things we never do: clickbait the video doesn't pay off, unlabelled AI images of real people,
  financial claims, unsourced numbers, invented quotes, splitting one story into two videos.
