# Sound: the Vox explainer

The reference has narration only, at −24.9 LUFS, which is quiet and dry. Beat it with an audible
music bed and a *few* well-placed paper sounds. How many, how loud and how to master are set in
`doc-channel-daily/references/sound-mix.md`, which wins over this file. A dense layer of paper
foley under the voice made a viewer call a film "terrible sound".

## Layers

| Layer | Level | Content |
|---|---|---|
| VO | 0 dB (reference) | Calm, conversational, close. Light compression |
| Music bed | about 7 LU under the VO while it speaks, swelling in gaps | Soft rhythmic pulse: marimba, plucked bass, light percussion. Original from `make_music.py --vo` (it ducks and levels), or licensed |
| Punctuation | loud moments ≥ 4 dB under the VO | Rubber stamps on verdicts, a soft whoosh into each new act, the reveal hit, end-card taps. About 8 a minute at most (`remix_audio.py --report`) |
| (not used) | n/a | Sheet slides, prints settling, tape, pins, marker strokes and typewriter keys under the narration: seen, not heard |

## Voice-over
- **Character**: curious, warm and precise. A knowledgeable friend, not a trailer voice.
  Slightly slower than the cinematic style (about 2.9 words/s while speaking, 2.6 overall).
- **TTS** (ElevenLabs if connected): pick a calm, natural narrator from `creative_list_voices`
  and say which one you picked. Generate per beat. For a channel, **keep the same voice for
  every Vox episode**, because the voice is the brand.
- Read dates and numbers the way people say them ("April fourteenth, nineteen twelve").
- Rhetorical questions get a real pause (0.6–0.9 s) after them. That's where the board
  animates.

## Foley map (synth_sfx.py presets)
The presets below exist; the budget decides which few you use. Under narration, keep only the
stamps, the act whoosh and the reveal hit; the rest suit a pause or a silent title.


| Event on screen | Preset | Notes |
|---|---|---|
| Paper-sheet wipe | `sheet-reveal` | Start it with the sheet's movement |
| Print / newspaper settles | `photo-drop`, `paper-slide` | Small offsets between items |
| Map unfolds | `map-unfold` | |
| Tape applied | `tape-rip` | At each tape piece |
| Pin pushed | `pin-tap` | Then the yarn draws |
| Marker circle | `marker-circle` (two loops), `marker-underline` | Sync to the stroke animation |
| Typewriter name | `typewriter-label` | Keys roughly match the letters |
| Label tape / stamp | `rubber-stamp` | On the pop |
| Year typed digit by digit | `callout-tick` per digit, or `typewriter-label` with `--keys 4` | |
| Whip pan | `whip` | |
| Number / death toll rises | `year-stamp` (soft) at −16 dB, or a single low piano note | Restraint |
| Event (collision, launch) | `metal-clank`, or the `boom` generator | Small, because the collage is miniature |
| Bed (if no music) | `explainer-bed` | A soft drone at D2. A real music bed is better for long-form |

```bash
python3 scripts/synth_sfx.py preset sheet-reveal -o sfx/sheet_01.wav
python3 scripts/synth_sfx.py typewriter --keys 12 --rate 11 -o sfx/name_smith.wav
python3 scripts/synth_sfx.py marker --dur 0.9 --strokes 2 -o sfx/circle_smith.wav
python3 scripts/synth_sfx.py batch sound_cues.json -d sfx/
```

## Music
- **The music must be audible.** Make an original bed with `scripts/make_music.py`. The
  `curious` mood (dorian marimba and pizzicato bass) fits the paper world, and `wonder` fits a
  big answer:
  ```bash
  python3 scripts/make_music.py --duration 45 --sections "0:curious:1,8:curious:2,30:wonder:1" \
      --hits 30 --vo vo/narration.wav -o music/bed.wav
  ```
  With `--vo` the bed is ducked under the narration and levelled against it, so import it at
  volume 1. For a catchier feel, use `lofi` (swung drums, an electric-piano hook) for the paper
  world, or `trap`/`phonk` for a punchy cold open. These genre moods repeat one hook set by
  `--seed`.
- Licensed music is fine too: YouTube Audio Library (check each track's license and
  attribution terms) or a paid library license. Set its level by ear to the same place, about
  `musicVolume` 0.2–0.35. A trending song is never safe on a monetized channel. Content ID will
  claim it, and a Short over 1 minute with a claim is blocked.
- Change the music at act boundaries (QUESTION → CONTEXT, COMPLICATION → ANSWER), not
  mid-sentence. For the key reveal, dip it 8–10 dB just before the hit, never to silence.

## Master
- Target **−14 LUFS integrated, peak ≤ −1 dBFS**. YouTube turns down louder audio but doesn't
  turn up quiet audio, so the reference's −25 LUFS plays back noticeably quieter than others.
  ```bash
  bash doc-channel-daily/scripts/master.sh out/film.mp4 out/film_master.mp4
  ```
  It uses a gentle limiter (5 ms attack, 150 ms release), not `loudnorm`.
- Long-form can have a wider loudness range (LRA 5–8) than Shorts.
