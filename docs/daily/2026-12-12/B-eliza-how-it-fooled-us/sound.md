# Sound: Please Go On (slot B)

## Narration
- **Voice used today: Kokoro TTS, voice `af_heart`** (an open-weights model, Apache-2.0, run locally) at 1.0× speed.
  The channel's planned slot-B voice (ElevenLabs "Zuko", see `channel/profile.md`) could not be used
  today because the ElevenLabs account was out of credits. Nothing was charged.
- Built sentence by sentence (`make_vo.py`): 0.6 s between beats, 0.25 s between sentences.
  Pronunciation fixes: ELIZA → "Eliza", Weizenbaum → "Wyzenbaum", MIT → "M-I-T".
- Direction: curious and clear, a little faster than slot A. "My became your. Me became you." is read as two short beats.
- Length 44.0 s. Word times are from faster-whisper (small.en).

## Music
- `explainer-bed` drone preset (root 73.4 Hz, no tension tone), 46 s, from `synth_sfx.py`, at volume 0.1 under the VO.
  The music is original, with no licence needed.

## Foley cue sheet
Paper-world foley from `synth_sfx.py batch sound_cues.json --seed 1212` (procedural, original):

| Time (s) | Cue | Synth |
|---|---|---|
| 0.3, 19.75, 19.85, 21.55, 28.3, 29.5 | tape / label | preset `tape-rip` |
| 0.5, 5.5, 13.85, 18.4, 22.9 | paper slide | preset `paper-slide` |
| 1.0, 2.2, 9.0 | short typing | `typewriter keys=10 rate=14` |
| 14.0, 15.2, 20.6, 23.1, 26.4 | typed line | `typewriter keys=18 rate=22` |
| 3.85, 6.3, 11.0, 25.6, 31.05, 34.65, 36.4, 40.95 | marker underline / highlight / cross | preset `marker-underline` |
| 15.3, 16.35, 24.55, 28.55, 29.75, 32.95, 42.05 | marker circle | `marker dur=0.55 strokes=2` |
| 7.25, 19.35 | photo / folder drop | preset `photo-drop` |
| 11.4, 17.5 | rubber stamp (1966, "?") | preset `rubber-stamp` |
| 13.5, 22.4, 38.9 | whip | preset `whip` |
| 30.4 | sheet reveal (printout) | preset `sheet-reveal` |

## Mix
- Master: −14.0 LUFS integrated, true peak −1.8 dBTP, LRA 2.1 LU (gain plus a 4× oversampled limiter). AAC 256 kb/s, 48 kHz.
- Render check: one scene jump (38.9 s, the planned whip home); the other whips stay under the threshold because of motion blur.
