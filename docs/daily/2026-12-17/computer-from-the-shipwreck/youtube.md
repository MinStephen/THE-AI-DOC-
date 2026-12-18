# YouTube package: computer-from-the-shipwreck (112.9 s Short)
<!-- Paste the fields into YouTube Studio at upload. -->

## Title (≤ 70 characters visible)
1. Divers Found Gears Inside a 2,000-Year-Old Lump of Bronze
2. The Computer From the Shipwreck
3. What Was the Antikythera Mechanism? X-Rays Found Out
**Chosen**: 1. It says what the first 5 s show (a lump of bronze, gears inside) and keeps the
answer back: the film reveals it was a computer for the sky. Title 2 is the story's name but
gives the twist away. Title 3 leads with a name most viewers don't know yet.

## Thumbnail
- Short: the frame at about 0:05. The X-ray line has passed over the green lump on the seabed and
  glowing gears turn inside it, under the "2,000 / YEAR-OLD SHIPWRECK" tape and the GEARS! label.

## Description
```
Divers pulled a lump of bronze from a 2,000-year-old shipwreck. Inside it: gears.

In 1900, sponge divers sheltering from a storm found a Roman-era wreck off the Greek island of Antikythera. Among the statues lay a crusted lump the size of a phone book. 3D X-rays in 2005 revealed more than 2,000 hidden letters and a dial of 223 months: the eclipse cycle. It was a machine that modelled the sky: the Sun, the Moon's phase, the planets and even the Olympic Games. Only a third survives, the planet gearing is a 2021 reconstruction, and scholars still debate when it was made.

Sources
- Freeth, T. et al. (2021). "A Model of the Cosmos in the ancient Greek Antikythera Mechanism." Scientific Reports 11, 5821. doi:10.1038/s41598-021-84310-w. https://pmc.ncbi.nlm.nih.gov/articles/PMC7955085
- Freeth, T. (2009). "Decoding an Ancient Computer." Scientific American. https://www.scientificamerican.com/article/decoding-an-ancient-computer/
- Computer History Museum, "A Classical Wonder: The Antikythera Mechanism." https://www.computerhistory.org/revolution/calculators/1/42
- "Antikythera wreck" (Wikipedia, citing Price 1974 and the excavation record). https://en.wikipedia.org/wiki/Antikythera_wreck
- Freeth, T. (2014). "Eclipse Prediction on the Ancient Greek Astronomical Calculating Machine Known as the Antikythera Mechanism." PLoS ONE 9(7): e103275. https://pmc.ncbi.nlm.nih.gov/articles/PMC4116162/
- Freeth, T. et al. (2006). "Decoding the ancient Greek astronomical calculator known as the Antikythera Mechanism." Nature 444, 587–591. doi:10.1038/nature05357

Credits
- Music (CC0, Freesound): "Suspense Orchestral Soundtrack - Hurricane", "Emotional Spiritual Soundtrack - Respect", "Uplifting Dramatic Soundtrack - War Around Us" and "Emotional Uplifting Soundtrack - For Her" by MusicByMisterbates; "Epic Dark Fantasy" by Daniel Prellball
- Illustrations: original paper cut-outs drawn in code for this channel. The mechanism, its dials and the Greek letters are illustrations, not copies of the real fragments or inscriptions. The planet display follows the 2021 reconstruction.
- Narration: synthetic voice

#antikythera #ancientgreece #history
```

## Tags
Antikythera mechanism, ancient computer, Antikythera shipwreck, ancient Greek technology, eclipse prediction, Saros cycle, oldest computer, history mysteries, ancient secrets

## Upload settings
- Category: Education · Audience: not made for kids · Language: English
- Altered or synthetic content: **No.** The voice is synthetic narration of sourced facts. Every
  picture is a flat paper cut-out illustration (generic role-labelled cartoons, drawn dials and
  gears). Nothing shows realistic synthetic people, places or events (channel-rules.md §2).
- Captions: upload `film.en.srt` (57 captions, built from the narration's word times)
- Music: real recorded CC0 tracks from Freesound, fitted to the acts with `fit_music.py`
  (plan: `build/music_plan.json`): storm and wonder, mystery, tension, the revelation swell, a warm
  resolve. The music is mixed in, so don't add an app sound.
- Length: 112.9 s (narration 108.3 s, then the end card)
- Pinned comment: "Which clue surprised you most: the X-rays, the eclipse dial or the Olympic Games?"

## Check before publishing
- [x] The title and first frame promise what the first 30 s deliver (lump, gears, the X-ray)
- [x] Every dossier source (S1–S6) is in the description; every track is credited
- [x] Payoff has two sources (a mechanical computer of bronze gears: S1 + S3)
- [x] Scholars' disagreement is on screen (ONLY 1/3 SURVIVES · THEORY (2021 MODEL) · three date cards · STILL DEBATED, 89.6–100.9 s)
- [x] Music plays from the first frame to the last (`check_bed.py` OK, quietest −43.0 dBFS), ducked under the voice, dipped 9 dB on "Why that number?"
- [x] Music tracks checked with `transcribe.py`: no vocals (only Whisper's usual false readings on instrumental music)
- [x] Effects: 8 in all (4 act-join whooshes, 2 stamps, 2 end-card taps), audible in 2% of the film, −4.7 dB under the voice (`remix_audio.py --report` OK)
- [x] Subscribe + bell end card after the last word (109.1–112.7 s)
- [x] `check_render.sh`: only planned jumps (35: camera whips, the globe cut, two lightning flashes, the end-card dim), −14.2 LUFS, LRA 2.4 LU, peak −1.5 dBFS
- [x] Upload copy: H.264 High@4.1, yuv420p, no B-frames, 3,387 frames, 112.9 s (`deliver/2026-12-18_Computer-From-the-Shipwreck_upload.mp4`)
- [ ] Open the upload copy in the YouTube app's Shorts editor before publishing (owner)
- [x] Nothing repeats an earlier video's script or visuals
