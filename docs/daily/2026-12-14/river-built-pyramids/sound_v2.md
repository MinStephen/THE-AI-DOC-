# Sound fix, v2 (2026-12-17)

A viewer commented "Terrible sound" on the first upload, and the owner heard "squashing" sounds.
The picture is unchanged; only the audio was re-mixed (`remix_audio.py`) and muxed onto it.

## What was wrong (measured)
| Cause | v1 | v2 |
|---|---|---|
| Sound effects | 131 synthetic paper, tape and whoosh sounds (70 a minute), audible in 43% of the film; loud moments about as loud as the voice | 13: the 8 verdict stamps and 5 act-join whooshes, at half level; audible in 3% of the film |
| Music pumping between words | swelled back 14 times a minute, up to 8 dB in the voice band | 3 times a minute, at most 6 dB (smooth ducking: bridge 0.5 s, release 1 s, carve 2 dB) |
| Narration | raw Kokoro, peaks at 0 dBFS | low-cut, de-ess, gentle 2.5:1 compression |
| Master limiter | attack 3 ms, release 60 ms: more than 2 dB of limiting in 1.2% of the film | attack 5 ms, release 150 ms: 0.2% |

Both versions: −14.2 LUFS integrated, peak −1.4 dBFS, 112.2 s, H.264 High, 1080×1920.

## Files (in `deliver/`, not committed)
- `2026-12-17_River-Built-the-Pyramids_v2-sound_upload.mp4`: recommended, 13 key effects.
- `2026-12-17_River-Built-the-Pyramids_v2-sound-no-sfx_upload.mp4`: voice and music only.
- `2026-12-17_Pyramids_sound_before-after.mp4`: the first 20 s, old then new.

## How it was made
`build/sfx_v2.json` (the 13 effects) and `build/music_plan_v2.json` (smooth ducking, against the
polished narration). Narration chain: see doc-channel-daily SKILL.md step 6.

## Uploading
YouTube can't swap the audio of a published video. Either upload v2 as a new Short (and unlist or
delete v1 once v2 is up), or leave v1 and apply the fix from the next video on.
