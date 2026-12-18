# 03 · Sound mix rules

The one set of sound rules. Plan every storyboard's sound column with them.


<!-- ===== .claude/skills/doc-channel-daily/references/sound-mix.md ===== -->

# Sound mix: the one set of rules for every video

This file is the single source for how a film sounds. The style skills (`sound-vox.md`,
`history-documentary/references/sound-design.md`) describe what each sound *is*. This file says
how many, how loud, and how to master. If they disagree, this file wins.

**Why it exists.** A viewer commented "Terrible sound" on the first Pyramids upload, and the owner
heard "squashing". The measured causes:
- 131 synthetic paper, tape and whoosh effects: 70 a minute, audible in 43% of the film, and
  their loud moments about as loud as the voice;
- music that pumped back up between words: 8 dB in the voice band, 14 times a minute.
The v2 re-mix fixed both (`docs/daily/2026-12-14/river-built-pyramids/sound_v2.md`).

## 1. The layers
| Layer | Level | Notes |
|---|---|---|
| Narration | reference | Polished with `polish_vo.sh` before anything is fitted to it |
| Music | 6–7 LU under the voice while it speaks; swells in real pauses | From the first frame to the last, under the end card too. Dip for drama, never stop |
| Effects | loud moments at least 4 dB under the voice; never louder | Punctuation only (section 2) |

## 2. The effects budget
- **About 8 a minute at most.** `remix_audio.py --report` fails a film above 15% coverage or
  with effects louder than the voice, and warns above −4 dB.
- **Use them for:**
  - verdict stamps (BUSTED / POSSIBLE / EVIDENCE);
  - one hit on the big reveal (the music bed's `hits` cover this);
  - one soft whoosh on each **act** join (into the case board, into the reveal), not on every
    camera move;
  - the end-card taps.
- **Don't use them for:**
  - paper slides, paper drops, tape rips, desk thuds, typing or ticking under the narration;
  - every pin, label or card;
  - weather, water or crowds: the music carries the mood.
- Synthetic noise sounds (whoosh, paper, tape) play at volume 0.15–0.3 and stamps at about 0.25.
- A typewriter caption is **seen, not heard**.

## 3. Music ducking
- Defaults in `fit_music.py`:
  - `duck` 4 dB;
  - `carve` 2 dB or less;
  - `duck_bridge` 0.5 s: pauses inside a sentence count as speech;
  - `duck_attack` 0.12 s and `duck_release` 1.0 s.
- Don't shorten the bridge or the release: that is what made the music pump.
- `check_bed.py bed.wav` must say the music plays all the way through.
- `make_music.py --vo` (an original bed) keeps its own quicker ducking; it was built for synthesized
  beds and has not drawn complaints.

## 4. The steps
```bash
SK=.claude/skills/doc-channel-daily/scripts
bash $SK/polish_vo.sh public/vo/vo.wav public/vo/vo_polished.wav       # 1. voice first
python3 $SK/fit_music.py music_plan.json -o public/music/bed.wav       # 2. plan "vo": the polished file
python3 $SK/check_bed.py public/music/bed.wav                          # 3. no holes
python3 $SK/remix_audio.py --public public --sfx sfx.json --report     # 4. effects budget (export sfx.json: see the script)
#    ... render (props: vo 'vo/vo_polished.wav', music 'music/bed.wav', the lean sfx list) ...
bash $SK/master.sh out/film.mp4 out/master.mp4                         # 5. -14 LUFS, gentle limiter
bash .claude/skills/vox-explainer/scripts/check_render.sh out/master.mp4   # 6. loudness, peak, jumps
```
Run step 4 **before** the render. A failed report costs seconds there and 20 minutes after.

## 5. Master targets
- −14 LUFS integrated (±1), peak −1 dBFS or lower, LRA about 3 LU for a Short.
- `master.sh` chain:
  - 4× oversampling;
  - gain;
  - `alimiter=limit=0.84:attack=5:release=150`;
  - AAC 256k at 48 kHz, `+faststart`, video copied.
  It measures, applies the gain, then corrects once.
- Don't use `loudnorm` (it rides the level and can pump on a short film), and don't use a fast
  limiter (3 ms / 60 ms squashes speech).

## 6. Fixing a finished film
1. Export the film's sfx list and run `remix_audio.py` with a leaner `--keep` set or a lower
   `--sfx-gain`.
2. Run `bash master.sh out/film.mp4 out/master_v2.mp4 -14 mix.wav`. This puts the new audio on
   the old picture with no re-render.
3. Make a before/after clip so the owner can hear the difference.
4. YouTube can't swap the audio of a published video: the owner re-uploads, or applies the fix
   from the next video on.

## 7. Listening check (before delivery)
- Listen to the first 20 s and the reveal on a phone speaker.
- The voice must sit clearly on top, with no hiss bursts between words, and the music must not
  breathe in and out between words.
