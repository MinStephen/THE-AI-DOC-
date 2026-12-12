# Channel profile
<!-- Filled once, read at the start of every day. Keep it short and current. -->

- **Channel name**: THE AI DOC (working name, from this repo's brand; change it if your channel is named differently)
- **Handle / URL**: TODO (add once the channel is created)
- **Niche (one line)**: documenting the AI revolution: the true stories of the people and machines behind today's AI
- **Audience**: curious viewers who use chatbots every day but don't know the history; no technical background assumed
- **Promise (channel tagline)**: Documenting the AI revolution, one true story at a time.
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

## Music
- **Every video has an audible background music bed**, original, from `make_music.py --vo`:
  - about 7 LU under the voice while it speaks, swelling in the pauses;
  - a stop and a hit on the paper entry and on the turn;
  - moods by beat: `mystery` hook, `tension` story, `curious` paper act, `wonder` payoff,
    `reflect` echo.
- Default key D. Vary the plan and `--seed` per video, so no two films share a bed.
- Credit line: "Original music made for this channel". Nothing to license, and no Content ID
  risk, which matters because Shorts over 1 minute with a claim are blocked.
- SFX are synthesized with `synth_sfx.py`.

## Series
- One series: **THE AI DOC**. End card (optional): "THE AI DOC · DOCUMENTING THE AI REVOLUTION".
  No outro line: the echo loops the Short.

## Publishing
- **Times** (channel time zone): TODO. Suggested: story 1 at midday, story 2 in the evening, the same times every day.
- **Category**: Education. **Audience**: not made for kids.
- **Default disclosure**: synthetic narration voice, archival stills and drawn graphics, with no realistic synthetic people or events. Decide per video in youtube.md (channel-rules.md §2).

## Brand
- Frame font + colors: condensed bold caps; night slate #161D27, paper, cyan #4FE8E2 accent
- Watermark / end screen: TODO
- Things we never do: clickbait the video doesn't pay off, unlabelled AI images of real people,
  financial claims, unsourced numbers, invented quotes, splitting one story into two videos.
