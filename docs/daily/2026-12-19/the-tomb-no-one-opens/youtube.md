# YouTube package: the-tomb-no-one-opens (116.0 s Short)
<!-- Paste the fields into YouTube Studio at upload. -->

## Title (≤ 70 characters visible)
1. No One Has Ever Opened This Tomb. The Air Above It Is Full of Mercury.
2. Why Has No One Opened the First Emperor's Tomb?
3. The Legend of the Mercury Rivers Might Be True
**Chosen**: 1. It makes the promise the first 6 s make (never opened, mercury) and holds back the
laser test and the reason it stays shut. Title 2 is the plain search question; keep it for the tags.
Title 3 oversells: the script says the rivers are not proven.

## Thumbnail
- Short: the frame at about 0:05. The green hill at dusk sliced open like a cake, the silver mercury
  glow in the dark chamber underneath, the yellow "Hg" hazard badge and the "NEVER OPENED" tape.

## Description
```
There's a tomb in China that no one has ever opened. And the ground above it is full of mercury.

It belongs to Qin Shi Huang, the first emperor of China, who died in 210 BC. About a century later the historian Sima Qian wrote that the tomb held the stars on its ceiling, crossbows set to fire at intruders and rivers of mercury flowing across a map of the empire. Legend, or a description?

Clue 1: in 1974 farmers digging a well found the Terracotta Army, more than 8,000 life-size soldiers. Sima Qian's account never mentions them. Clue 2: soil tests on the mound found unusually high mercury right above the tomb. Clue 3: in 2016 a team measured the air with a laser: above the mound, mercury reached up to 27 ng/m³, against about 5–10 in the air nearby. The scientists say that can only be explained by the mound itself.

But no one has seen the rivers. A newer study found soil levels that were not clearly raised, and some blame local pollution. And opening the tomb could destroy it: when the clay soldiers were dug up, their painted lacquer could curl in 15 seconds in the dry air and flake off in 4 minutes.

Sources
- Zhao, G., Zhang, W., Duan, Z., Lian, M., Hou, N., Li, Y., Zhu, S. & Svanberg, S. (2020). "Mercury as a Geophysical Tracer Gas – Emissions from the Emperor Qin Tomb in Xi'an Studied by Laser Radar." Scientific Reports 10, 10414. doi:10.1038/s41598-020-67305-x https://pmc.ncbi.nlm.nih.gov/articles/PMC7319949
- "Mausoleum of Qin Shi Huang" (Wikipedia). https://en.wikipedia.org/wiki/Mausoleum_of_Qin_Shi_Huang
- "Terracotta Army" (Wikipedia). https://en.wikipedia.org/wiki/Terracotta_Army
- "Qin Shi Huang" (Wikipedia). https://en.wikipedia.org/wiki/Qin_Shi_Huang
- Sima Qian, Shiji (Records of the Grand Historian), chapter 6, as translated and quoted on the mausoleum page above.
- Background: Ball, P. (2015). "Flowing rivers of mercury." Chemistry World. https://www.chemistryworld.com/features/flowing-rivers-of-mercury/8122.article

Credits
- Music (CC0, Freesound): "Solemn Asian String Melody Loop (Wind, Water, Wood)" by CVLTIV8R; "Mystery And Thriller Music" by akisloukas; "Suspense Orchestral Soundtrack - Hurricane" and "Uplifting Dramatic Soundtrack - War Around Us" by MusicByMisterbates; "Orchestral Suspense Loop 1" by awrmacd
- Illustrations: original paper cut-outs drawn in code for this channel. The hill, the chamber (shown as Sima Qian's account), the soldiers, the truck and the chart are illustrations, not copies of photos. The emperor is a generic silhouette; other people are generic cartoons labelled by role.
- Narration: synthetic voice

#history #terracottaarmy #ancientchina
```

## Tags
first emperor's tomb, Qin Shi Huang tomb, mercury rivers, Terracotta Army, why hasn't the tomb been opened, Sima Qian, ancient China, history mysteries, ancient secrets

## Upload settings
- Category: Education · Audience: not made for kids · Language: English
- Altered or synthetic content: **No.** The voice is synthetic narration of sourced facts. Every
  picture is a flat paper cut-out illustration (a silhouette emperor, generic role-labelled cartoons,
  a drawn hill, chamber, soldiers and chart). Nothing shows realistic synthetic people, places or events.
- Captions: upload `film.en.srt` (59 captions, built from the narration's word times and the script's spelling)
- Music: real recorded CC0 tracks from Freesound, fitted to the acts with `fit_music.py`
  (plan: `build/music_plan.json`): dark wonder, mystery, tension, the revelation swell, suspense, a dark resolve.
  The music is mixed in, so don't add an app sound.
- Length: 116.0 s (narration 111.4 s, then the end card)
- Pinned comment: "Should they open it, or leave the first emperor's tomb closed for good?"

## Check before publishing
- [x] The title and first frame promise what the first 30 s deliver (never opened, mercury, the historian's account)
- [x] Every dossier source (S1–S5) is in the description; every track is credited
- [x] Payoff has two sources (mercury over the tomb: the 2016 air survey S1 + the 1980s soil tests S2/S1; unopened: S1 + S3; paint: S3 + S2)
- [x] Scholars' disagreement is on screen (RIVERS: NEVER SEEN · NEWER STUDY: soil not clearly raised · LOCAL POLLUTION? · NOBODY CAN PROVE IT · STILL DEBATED, 80.6–92.3 s); the script never says the rivers are proven
- [x] Music plays from the first frame to the last (`check_bed.py` OK, quietest −43.8 dBFS), ducked under the voice, dipped 8 dB on "flake off in four minutes"
- [x] Music tracks checked: no vocals (`transcribe.py` finds only Whisper's usual false readings on instrumental music); no AI-generated tag on any track page
- [x] Effects: 8 in all (3 clue-card whooshes, 1 spade clink, 1 EVIDENCE stamp, 1 globe whoosh, 2 end-card taps), audible in 2% of the film, −6.9 dB under the voice (`remix_audio.py --report` OK)
- [x] Subscribe + bell end card after the last word (112.2–116.0 s)
- [x] `check_render.sh`: 1080×1920, 30 fps, 3,480 frames, 116.0 s; −14.1 LUFS, LRA 3.6 LU, peak −1.4 dBFS; 28 frame jumps, all planned (camera whips between scenes, the 1.4 s cut, the globe cut at 112.0 s, the end card)
- [x] Upload copy: `deliver/2026-12-19_The-Tomb-No-One-Opens_upload.mp4` (H.264 High@4.1, yuv420p, no B-frames, AAC, 141 MB)
- [ ] Open the upload copy in the YouTube app's Shorts editor before publishing (owner)
- [x] Nothing repeats an earlier video's script or visuals
