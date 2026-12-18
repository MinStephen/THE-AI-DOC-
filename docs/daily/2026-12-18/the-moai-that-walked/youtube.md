# YouTube package: the-moai-that-walked (122.0 s Short)
<!-- Paste the fields into YouTube Studio at upload. -->

## Title (≤ 70 characters visible)
1. The Islanders Said These Statues Walked. Then Scientists Tried It.
2. How Did Easter Island's Giant Statues Move?
3. 18 People, 3 Ropes and a Walking Stone Giant
**Chosen**: 1. It makes the claim the first 6 s make (the statues walked) and holds back the test,
which is the payoff. Title 2 is the plain search question; keep it for the tags. Title 3 gives the
experiment away before the theories are tested.

## Thumbnail
- Short: the frame at about 0:05. The big lit moai on the sunset hill tips onto one edge, mid-step,
  beside the row of statue silhouettes, under the "NEARLY 1,000 · STONE GIANTS · THEY WALKED?" tapes.

## Description
```
Nearly 1,000 stone giants stand on Rapa Nui. The islanders always said they walked there.

Almost all of the moai were carved at one quarry, Rano Raraku. Aliens? Busted: hundreds of half-carved statues still lie in the quarry. Sledges and log rollers? Possible. But 62 statues abandoned along the ancient roads have wide D-shaped bases and lean forward, and the roads are curved like a shallow bowl. In 2012 a team rocked a 4-tonne concrete copy 100 metres in under an hour with 18 people and three ropes: it "walked". A 2025 study of 962 moai by the same team says the evidence fits the oral tradition. Not everyone agrees: one leading moai expert called the test "a stunt and not an experiment".

Sources
- Lipo, C. P. & Hunt, T. L. (2025). "The Walking Moai Hypothesis: Archaeological Evidence, Experimental Validation, and Response to Critics." Journal of Archaeological Science 183, 106383. doi:10.1016/j.jas.2025.106383
- Binghamton University news (7 Oct 2025). "Easter Island's statues actually 'walked,' and physics backs it up." https://www.binghamton.edu/news/story/5830/easter-islands-statues-actually-walked-and-physics-backs-it-up
- University of Arizona, School of Anthropology (24 Oct 2025). "Dr. Terry Hunt publishes 'Walking Statues: Oral History Meets Archaeology'." https://anthropology.arizona.edu/news/dr-terry-hunt-publishes-walking-statues-oral-history-meets-archaeology
- Callaway, E. (2012). "Easter Island statues might have been 'walked' out of quarry." Nature news, reproduced by Scientific American. https://www.scientificamerican.com/article/easter-island-statues-might-have-been-walked-out-of-quarry
- "Moai" (Wikipedia). https://en.wikipedia.org/wiki/Moai
- "Rano Raraku" (Wikipedia). https://en.wikipedia.org/wiki/Rano_Raraku
- Lipo, C. P., Hunt, T. L. & Haoa, S. R. "The 'walking' megalithic statues (moai) of Easter Island." Journal of Archaeological Science (online 2012). doi:10.1016/j.jas.2012.09.029

Credits
- Music (CC0, Freesound): "Beautiful Emotional Atmosheric Soundtrack" and "Emotional appealing adventure soundtrack" by MusicByMisterbates; "Dark Moody Orchestral Music (The Darkwood Trail)" and "Inspirational Orchestral Music Building to a March (The Tiny General)" by SG80_MED1A; "Epic Orchestra" by edtijo
- Illustrations: original paper cut-outs drawn in code for this channel. The moai, the maps, the road cutaway and the 2012 test are illustrations, not copies of photos. People are generic cartoons labelled by role.
- Narration: synthetic voice

#easterisland #moai #history
```

## Tags
Easter Island statues, moai, Rapa Nui, how were the moai moved, walking moai, Rano Raraku, ancient engineering, history mysteries, ancient secrets

## Upload settings
- Category: Education · Audience: not made for kids · Language: English
- Altered or synthetic content: **No.** The voice is synthetic narration of sourced facts. Every
  picture is a flat paper cut-out illustration (generic role-labelled cartoons, drawn statues and
  maps). Nothing shows realistic synthetic people, places or events.
- Captions: upload `film.en.srt` (62 captions, built from the narration's word times)
- Music: real recorded CC0 tracks from Freesound, fitted to the acts with `fit_music.py`
  (plan: `build/music_plan.json`): wonder, mystery, tension, the revelation swell, a warm resolve.
  The music is mixed in, so don't add an app sound.
- Length: 122.0 s (narration 117.8 s, then the end card)
- Pinned comment: "Which clue convinced you most: the fallen road statues, the D-shaped bases or the curved roads?"

## Check before publishing
- [x] The title and first frame promise what the first 30 s deliver (stone giants, "they walked", the question)
- [x] Every dossier source (S1–S7) is in the description; every track is credited
- [x] Payoff has two sources (the statues walked: oral tradition S3 + S5; the test S2 + S4; the 2025 study S1/S3)
- [x] Scholars' disagreement is on screen (NOT EVERYONE AGREES · the critic's exact words · THE SHAPE? · STILL DEBATED, 99.95–111.9 s); the script says the 2025 study is by the same team
- [x] Music plays from the first frame to the last (`check_bed.py` OK, quietest −43.2 dBFS), ducked under the voice, dipped 8 dB on "like a shallow bowl"
- [x] Music tracks checked with `transcribe.py`: no vocals (only Whisper's usual false readings on instrumental music); one candidate marked AI-generated on Freesound was left out
- [x] Effects: 8 in all (3 act-join whooshes, 3 verdict stamps, 2 end-card taps), audible in 1% of the film, −8.0 dB under the voice (`remix_audio.py --report` OK)
- [x] Subscribe + bell end card after the last word (118.4–122.0 s)
- [x] `check_render.sh`: 1080×1920, 30 fps, 3,660 frames, 122.0 s; −14.1 LUFS, LRA 3.0 LU, peak −1.4 dBFS; 21 frame jumps, all planned (camera whips, the 1.4 s cut, the globe cut at 117.9 s, the end card)
- [x] Upload copy: `deliver/2026-12-18_The-Statues-That-Walked_upload.mp4` (H.264 High@4.1, yuv420p, no B-frames, AAC, 154 MB)
- [ ] Open the upload copy in the YouTube app's Shorts editor before publishing (owner)
- [x] Nothing repeats an earlier video's script or visuals
