# Sound Design

"Sound on" is half the film. The reference layers a tense drone bed, close dry narration and
**physically modelled** sound effects that make every prop feel heavy and real. This channel
adds an **audible original music bed** (`scripts/make_music.py`). The audience should hear it,
but it is ducked so it never fights the narration.

## Contents
1. The layer stack
2. Voice-over
3. Music bed and drone
4. SFX from physics: what each generator models
5. Cue sheet format (`sound.md` / `sound_cues.json`)
6. Mix and master targets
7. Commands

---

## 1. The layer stack (top to bottom in importance)

| Layer | Level (relative) | Content |
|---|---|---|
| VO | 0 dB (reference) | Narration, dry, close-miked |
| Hero SFX | −6 to −10 dB | Impacts, friction, engine, coin rings on key props |
| Transitions | −10 to −14 dB | A whoosh into each act, a riser into the big break, sub-boom on stamps |
| Foley ticks | (rarely) | Typewriter ticks, paper and pins only in a pause, never as a layer under the VO |
| Music bed | about 7 LU under the VO while it speaks; up to about 2 LU under in pauses | Original bed from `make_music.py --vo`, which ducks and levels it for you |
| Drone (optional) | −26 to −30 dB | Low drone + optional high tension tone, under the music |

`make_music.py --vo` ducks the music under the narration (50 ms attack, 450 ms release) and
levels it against the voice. Import it at volume 1. For real recordings use `fit_music.py`, whose
ducking is smoother (0.5 s bridge, 1 s release) so the music doesn't pump between words.

**Budget:** about 8 effects a minute at most, loud moments at least 4 dB under the voice. The
full mix rules are in `doc-channel-daily/references/sound-mix.md`, which wins over this file.

## 2. Voice-over
- **Character**: mature, low-mid register, measured, unhurried. Authority without drama. No
  "movie trailer" voice. The reference reads at about 2.7 words/s with clear breaths.
- **Delivery notes for TTS**:
  - Put real punctuation in the text. Write "…as he told it." on its own line, then the quote,
    so the pause happens.
  - Spell out numbers the way they should be said ("nineteen sixty-three", "ten lire").
  - For hard proper nouns, use phonetic respelling in the TTS input only ("Mee-OO-rah"), and keep
    the correct spelling in captions.
- **ElevenLabs** (if connected): choose a voice from `creative_list_voices` that fits the
  description above, and tell the user which one you picked. Generate per beat (one file per
  beat), so timing edits don't need a full regeneration. Keep the same voice and settings
  across a series.
- **Quoted speech**: use the same narrator voice, slightly closer and slower. Don't imitate or
  clone the real person's voice. Use a different voice only if it is clearly a credited actor
  reading.
- **Clean-up**: high-pass at 80 Hz, de-ess lightly, compress 3:1 to keep loudness range
  narrow, and use no reverb (dry = intimate).

## 3. Music bed and drone
**Music** (required). Plan it by beat: `mystery` under the hook, `tension` through the stakes
with intensity rising toward the turn, `wonder` or `reflect` for the payoff and echo. Put a hit
(stop, riser, boom) on the reveal or the turn:
```bash
python3 scripts/make_music.py --duration 65 \
  --sections "0:mystery:1,6:tension:1,20:tension:2,40:tension:3,52:wonder:1,58:reflect:1" \
  --hits 40 --vo vo/narration.wav -o music/bed.wav
```
Every bed is original (a new plan and seed per film), so it carries no licence or Content ID
risk. For a catchier, more viral feel, use the genre moods `phonk`, `trap`, `lofi` or `epic`.
They repeat one two-bar hook (set by `--seed`) through the film. A trending song may only be
added in the YouTube app from the Shorts audio library, never baked into the file (see
`doc-channel-daily/references/hybrid-format.md` §6). Run `make_music.py list` for the moods. For more presence use `--under 6`, for less
`--under 9`.

**Drone** (optional, under the music):
- A low sustained chord: root plus fifth, with slow beating from a ±0.3 Hz detune and
  very slow amplitude breathing (0.05–0.1 Hz).
- Optional **tension tone**: a quiet steady sine near 1–1.2 kHz. The reference keeps a narrow
  tonal line around 1.1 kHz under the entire film. It reads as unease and suspended time.
- Change the bed only at act breaks: drop to silence for 0.5 s at the dip to black, then
  return.

## 4. SFX from physics: what each generator models

`scripts/synth_sfx.py` (numpy only, 48 kHz WAV) implements these physical models.

| Generator | Physical model | Story uses |
|---|---|---|
| `impact` | **Modal synthesis**: a struck plate or bar is a sum of exponentially damped sinusoids at the object's mode ratios. Materials set decay and high-frequency damping. Strike hardness sets how many high modes are excited. Degenerate mode pairs are split slightly for natural shimmer | Metal parts, clanks, desk thuds (wood), glass, doors |
| `coin` | Modal steel disc, small radius, long ring | Prices, payments, "ten lire" |
| `friction` | **Stick-slip (Karnopp friction)**: a mass-spring resonator dragged by a moving surface, with static > kinetic friction. Normal force and surface speed judder over time | Slipping clutch, grinding, strained machinery, squealing brakes |
| `engine` | **Four-stroke firing pulses**: firing rate = rpm / 60 × cylinders / 2. Uneven per-cylinder strengths create the crank/cam sub-harmonics, shaped by exhaust resonances. RPM can ramp | V12 reveal, pass-bys, factories, generators |
| `whoosh` | Band-passed noise with a swept center frequency and an air-displacement envelope, panned across stereo | Whip transitions, fast objects |
| `riser` | Noise and a rising partial stack whose band and level climb until a hard stop | Into dips to black or set pieces |
| `boom` | Pitch-dropping sine (an impact on a large resonant body) plus a click transient | Year stamps, title slams, hard cuts |
| `drone` | Detuned partial stack with slow breathing, optional tension tone | Bed |
| `tick` | Tiny, very hard modal bar hit with a key thump | Typewriter callouts, pins, ticking counters |
| `paper` | Poisson crackle (random micro-impulses) through a band-pass with a gesture envelope | Prints dropping on the desk, maps, price tags |

**Where to place SFX** (from the reference):
- every whip gets a whoosh
- every callout gets ticks
- every object in a reveal rings (modal)
- every number stamp gets a boom
- the hero object's failure gets the friction model
- the payoff machine gets the engine model

Restraint still applies. Leave about 30% of shots with only VO and the bed.

## 5. Cue sheet format

In `sound.md`, keep a human-readable table:

```
| Time | Cue | Generator / source | Notes |
|------|-----|--------------------|-------|
| 0:00 | Music in | make_music.py (plan in sound.md) | ducked under VO, volume 1 |
| 0:00 | Drone in | drone --root 55 --tone 1100 | under the music, −28 dB |
| 0:02.6 | Whip to Enzo | whoosh --dur 0.5 --pan-sweep | |
| 0:07.0 | Clutch slipping | preset clutch-slip | hero, −8 dB |
```

Encode the same cues as `sound_cues.json` for batch rendering:

```json
[
  {"name": "bed",          "kind": "drone",    "args": {"dur": 70, "root": 55, "tone": 1100}},
  {"name": "whip_01",      "kind": "whoosh",   "args": {"dur": 0.5, "pan_sweep": true}},
  {"name": "clutch_slip",  "kind": "preset",   "args": {"preset": "clutch-slip"}},
  {"name": "coin_10",      "kind": "preset",   "args": {"preset": "coin"}},
  {"name": "stamp_1963",   "kind": "boom",     "args": {"dur": 2.0}},
  {"name": "v12_reveal",   "kind": "engine",   "args": {"cylinders": 12, "rpm": 1500, "rpm_end": 7000, "dur": 3.0}}
]
```

`args` keys are the CLI flags with dashes turned into underscores. Placement times live in the
shot list or the Remotion `sfx` array, not here.

## 6. Mix and master targets
- **Integrated loudness**: −14 LUFS, ±1 (reference −14.1). Loudness range ≤ 4 LU (reference
  3.2). True peak ≤ −1 dBTP.
- **Check on a phone speaker** (or simulate with a 200 Hz high-pass plus a 6 kHz low-pass). The
  VO must stay intelligible, and the engine and boom still need to read through their upper
  harmonics.
- **Master** after rendering (gentle limiter, video copied):
  ```bash
  bash doc-channel-daily/scripts/master.sh film_raw.mp4 film.mp4
  ```
- **Verify**: `ffmpeg -i film.mp4 -af ebur128 -f null - 2>&1 | grep -A8 Summary`

## 7. Commands

```bash
python3 scripts/synth_sfx.py list
python3 scripts/synth_sfx.py impact --material steel --shape plate --size 0.3 --hardness 0.8 -o clank.wav
python3 scripts/synth_sfx.py coin -o coin.wav
python3 scripts/synth_sfx.py friction --dur 2.5 --squeal 900 --judder 14 -o slip.wav
python3 scripts/synth_sfx.py engine --cylinders 12 --rpm 1500 --rpm-end 7000 --dur 3 -o v12.wav
python3 scripts/synth_sfx.py whoosh --dur 0.6 --pan-sweep -o whip.wav
python3 scripts/synth_sfx.py drone --dur 70 --root 55 --tone 1100 -o bed.wav
python3 scripts/synth_sfx.py batch sound_cues.json -d sfx/
python3 scripts/make_music.py list
python3 scripts/make_music.py --duration 70 --sections "0:mystery:1,8:tension:2,45:tension:3,60:reflect:1" --hits 45 --vo vo.wav -o music.wav
```
