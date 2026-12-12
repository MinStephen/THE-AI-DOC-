# Sound: Leave the Room (slot A)

## Narration
- **Voice used today: Kokoro TTS, voice `am_michael`** (an open-weights model, Apache-2.0, run locally) at 0.94× speed.
  The channel's planned slot-A voice (ElevenLabs "Octavius", see `channel/profile.md`) could not be used
  today because the ElevenLabs account was out of credits. Nothing was charged.
- Built sentence by sentence (`make_vo.py`): 0.8 s between beats, 0.3 s between sentences, 0.15 s lead-in,
  0.6 s tail. Pronunciation fixes: ELIZA → "Eliza", Weizenbaum → "Wyzenbaum", MIT → "M-I-T".
- Direction: calm, low and unhurried; the hook and echo lines land on the door.
- Length 56.4 s; the transcript (faster-whisper small.en) matches the script word for word.

## Bed
- `doc-bed` drone preset, 58 s (root 55 Hz with a 1,100 Hz tension tone), made with `synth_sfx.py`.
  The music is original, with no licence needed.

## SFX cue sheet
All cues come from `synth_sfx.py batch sound_cues.json --seed` (procedural, original).

| Time (s) | Cue | Source |
|---|---|---|
| 0.05 | soft typing | `typewriter keys=18 rate=9` |
| 2.12, 7.28, 11.88, 20.28, 23.12, 40.78, 45.58, 50.28 | whip | preset `whip` |
| 4.95 / 5.00 | door shut + latch | `impact wood box size=0.9 hardness=0.35` + preset `pin-tap` |
| 5.15 | photo drop | preset `photo-drop` |
| 5.4, 13.9, 20.7, 48.6 | callout tick | preset `callout-tick` |
| 7.5–10.6 | typing per dialogue line | `typewriter` short (9 keys) / line (22 keys) |
| 16.25 | low clank under the portrait | preset `metal-clank` |
| 20.4 | machine-room hum | preset `factory-motor` |
| 23.45–30.0 | typing (greeting, quote card) | `typewriter` line |
| 26.75 | door (far) | wood impact |
| 31.4 | marker on the highlight | preset `marker-underline` |
| 32.1 | riser into the turn | preset `act-break-riser` |
| 37.1 | year stamp, 1976 | preset `year-stamp` |
| 41.05 | book on desk | preset `desk-thud` |
| 53.1 / 53.15 | final door + latch | wood impact + `pin-tap` |
| 53.3 | soft typing (loop back) | `typewriter` soft |

## Mix
- Master: −14.2 LUFS integrated, true peak −1.5 dBTP, LRA 1.9 LU (gain plus a 4× oversampled limiter).
- AAC 256 kb/s, 48 kHz.
