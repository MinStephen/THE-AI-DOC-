# The Arong File: Take Lead Africa promo film

A vertical film (1080×1920, 30 fps, about 100 s). It opens as an investigation board about the founder, **Wisdom Eseh Arong**. Then the threads pull into the outline of Africa, and the film turns to Take Lead Africa's mission and work. It ends with a logo reveal.

There are two versions:

| File | Length | Ending |
|---|---|---|
| `TLA_The_Arong_File_credit.mp4` | 100.6 s | Logo, then the house credit card: STEPHEN WISDOM, Full Stack Digital Creative |
| `TLA_The_Arong_File_client.mp4` | 97.6 s | Logo, then a fade to black, with no credit |

## Story and timing

All picture and sound timings come from one table, `src/timeline.json`, which `scripts/timeline.py` writes. Words on screen land on the narration's spoken words (Whisper word timings in `src/vo_words.json`). From the drop at 46.2 s, the cuts sit on the Act III track's beat grid, and the logo's three figures land on the bar beats.

| Time | Scene |
|---|---|
| 0–5.4 | Cold open: lamp flickers on; the case file is typed; CLASSIFIED stamp; camera-flash cut |
| 5.4–34.6 | The board: each fact is pinned as the voice names it, and red string runs pin to pin |
| 34.6–39.4 | Pull back. Every thread leads to one envelope, "CASE FILE: 2019". Take Lead Africa slides out |
| 39.4–46.2 | Twist: lamp off; threads turn gold and form Africa. "This was never about one man. It's about a continent." |
| 46.2–89.7 | Mission, "break decades of…", the pillars, impact since 2019, community and team, the invitation |
| 89.7–97.0 | Logo reveal: Discover · Grow · Lead |
| 97.0–100.6 | Credit card (credit version only) |

## Facts used and where they come from

All facts come from https://takeleadafrica.web.app/ (fetched December 2026):

- Founder's degree, NESA presidency, tech lead at a military base, author and public speaker.
- The founding year, 2019.
- The mission wording.
- The three pillars (training, collaboration, innovation).
- "Milestone achievements in school students and youths across Nigeria".
- The "economic gap and leadership tussle" quote.

The client's corrections (rounds 1-3, `corrections/list.md`) override the site:

- Evidence 03 reads "KPO SUPERVISOR, CROSS RIVER STATE REGION"; Evidence 05 reads "AUTHOR · THOUGHT LEADER · PUBLIC SPEAKER".
- The areas TLA unlocks are leadership, economy and technology.
- The conference is the LET Conference (Leadership, Economy, Technology), 2026.
- The team, in this order: Patrick Abua, Mary-Magdalene Isika, Peace Archibong, Faith Odida Abanung and Ele Bassey, with the titles the client gave.
- "Driving change in": leadership, business, technology.
- The end card shows takeleadafrica.web.app and @takeleadafrica (the handle on Facebook, Instagram, X and TikTok).

No impact numbers appear anywhere, because none were given. Instagram (@takeleadafrica) could not be read from this environment.

## Assets and licences

- **Photos:** supplied by the client (`corrections/round1/`, `corrections/round2/`), prepared by `scripts/prep_photos.py` (crop, Lanczos resize, light sharpening; no AI detail added). The founder's studio portrait (`public/img/1.jpg`) and Faith's photo (`research/faith_original.jpg`) are from the TLA website, kept at the client's request.
- **Social icons:** Facebook, Instagram, X and TikTok glyphs from Simple Icons 16.40 (CC0), `src/social.tsx`; the globe is drawn there.
- **Logo:** Take Lead Africa's own, from their website. The logo mark is rebuilt as vector art in `src/mark.tsx`:
  - Africa and Madagascar from Natural Earth (public domain), via `world-atlas`.
  - The three rising figures in the logo's colours: sky = Discover, orange = Grow, yellow = Lead.
- **Voice:** an AI voice: Kokoro-82M (Apache-2.0), voice `af_heart`, generated locally with `scripts/vo.py`. **This is AI narration.** If the film is posted as an ad, follow the platform's AI-disclosure rules.
- **Music:** CC0, from Freesound.
  - Act I: "minimal investigative tension no melody" by shqiptarbas (https://freesound.org/s/868504/).
  - Act III: "Kemet | Afro Instrumental" by kontraamusic (https://freesound.org/s/788623/).
- **Sound effects:** CC0 Freesound recordings, listed with authors and links in `research/sound_sources.json`, plus effects synthesised in `scripts/audio.py`.
- **Fonts:** Montserrat, Special Elite and Permanent Marker (SIL Open Font License).
- **Textures:** cork, manila, paper and grain, generated procedurally by `scripts/textures.py`.

## Rebuild

```
npm install
python3 scripts/timeline.py                 # timing table
python3 -I scripts/audio.py                 # public/audio/mix.wav
CLIENT=1 python3 -I scripts/audio.py        # public/audio/mix_client.wav
npx remotion render src/index.ts TLAFilm out/render.mp4 --scale=2 --codec h264 --crf 12 --jpeg-quality 100 --audio-codec aac --audio-bitrate 320k --concurrency 3   # 4K master
SCALE=2 sh scripts/client_cut.sh            # out/render_client.mov: the master's frames + the client's own fade to black
sh scripts/deliver.sh                       # out/delivery/: 4K and 1080p files for both versions, with QA
```

QA checks:

- the exact length and frame count;
- big brightness jumps (at most 3 in any second);
- loudness (-14 LUFS, true peak under -1 dBTP).

The film renders at 4K (2160x3840): text, graphics and the logo are drawn at full 4K; the photos are as sharp as the client's originals allow (about 1280 px on the long side, enlarged with Lanczos, no AI detail added to faces). Delivery: 4K H.264 High@5.1 (CRF 14, max 45 Mbit/s) and 1080p H.264 High@4.1 (CRF 15, max 18 Mbit/s, downscaled from 4K so edges are supersampled), AAC 320k, both with faststart for phones.

`node scripts/stills.mjs 12.5,46.6 tag` renders single frames for review, and `python3 scripts/tile.py tag` tiles them into a sheet.

To swap the voice (for example to ElevenLabs "John" once credits are available):

1. Replace `audio/vo/L01–L20.wav`.
2. Rerun `scripts/asr.py` to get new word timings, then `scripts/timeline.py`, then the audio and the render.
