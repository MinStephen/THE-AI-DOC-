# WorldStreet brand film: notes

**Two versions.** *With credit* (96.3 s) ends on the STEPHEN WISDOM / Full Stack Digital Creative card. *Client* (92.9 s, composition `WorldStreetClient`, mix `public/audio/mix_client.wav` via `CLIENT=1 python3 scripts/audio.py`) ends on the end card; picture and music fade to black over the last 0.6–1.0 s, with no credit or credit sounds.

**Film:** 96.3 s, 9:16 (1080×1920, 30 fps), H.264 + AAC 256k. Loudness is -14 LUFS integrated, with true peak at -1.5 dBTP.

**Built from code.** The 3D is three.js inside Remotion, and the 2D glass layer is React. Nothing in the film was made with AI video.

## Story (scenes, from `src/timeline.json`)

| Time | Scene | What happens |
|---|---|---|
| 0–7.0 | Cold open | "One life. Fifteen apps." A stressed phone is buried in 15 app icons and their notifications until its screen cracks. |
| 7.0–20.8 | Title and orbit | The band enters on the flash and the gold W is born. "What if the whole world lived on one street?" The globe rises and 15 platform tiles orbit it. Vivid pops out of the W. |
| 20.8–64.6 | The street | Vivid rolls down WorldStreet in a reverse tracking shot. There are 4 district gates (Connect Ave, Entertainment Blvd, Lifestyle St, Markets Row), each with its own colour, and 15 exit signs. Each platform card arrives while the voiceover names it. |
| 64.6–74.2 | Universal wallet | The music breaks on "every exit pays into one wallet". Incomes land, then five currencies appear, then Hold / Send / Convert, then the WorldStreet Kash coin. |
| 74.2–82.6 | Ask Vivid | "Lost? Just ask Vivid." The 15 apps come back as a calm ring. Two questions are each answered with the platform that solves them. |
| 82.6–88.3 | Finale | "No more switching apps. The world, on one street." Vivid rides a gold ring road around the globe. |
| 88.3–92.9 | End card | W mark, "WorldStreet", "From here to everywhere.", worldstreetgold.com, @WorldStreetGold, and the risk line. |
| 92.9–96.3 | Credit | STEPHEN WISDOM, Full Stack Digital Creative. |

## Facts used (all from worldstreetgold.com and its platform sites)

**Platforms**
- The 4-district / 15-platform structure.
- Each platform's own one-line description.
- WorldSports is marked "Coming soon", as on the site.

**WorldMeet**
- Up to 1,000 people.
- Free.
- No time limit.
- Translated captions.

**Wallet**
- USD, GBP, EUR, NGN and GHS.
- Hold, Send, Convert.
- WorldStreet Kash.

**Other**
- Vivid AI, including the Free and Pro tiers.
- WorldHealth's "not for emergencies" note.
- The brand colours (#FFC21F gold, near-black, cream), the Manrope typeface and the W mark (traced from the site's SVG).

**Demo content.** All names, prices and balances on the cards are illustrative. The tickers are rounded market levels, not live quotes.

## Left out on purpose

**Unverified claims.** "2M+ traders", "Regulated & Secure", "AI-powered signals" and "copy trading" appear in the X bio but nowhere on the site, so the film does not use them.

**Returns and risk.** The film makes no promises of returns or profit. Forex, crypto and prediction markets are high-risk, regulated products, so:
- the end card carries "18+. Trading and predictions involve risk.";
- the Prediction Market card carries "18+. Only play with what you can afford to lose.".

**Licensing.** Ask WorldStreet for their licence details before promoting the trading side.
- [Broker Tribunal](https://brokertribunal.com/en/brokers/worldstreet) notes limited licensing transparency.
- [ScamAdviser](https://www.scamadviser.com/check-website/worldstreetgold.com)'s automated score for the domain is low.

## Sound (all licensed for commercial use)

**Music.** "Uplifting Dramatic Soundtrack - War Around Us" by MusicByMisterbates, [Freesound 608811](https://freesound.org/s/608811/), CC0. It is edited on its own bar grid so that:
- the band enters on the W (7.0 s);
- the break lands on the wallet line (64.6 s);
- the final hit lands on "WorldStreet." (88.3 s).

**Voice.** [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache-2.0, voice af_heart at 0.95 speed, generated locally (`scripts/vo.py`). The voice is synthetic: say so if a platform or client requires AI-voice disclosure.

**Effects.** CC0 Freesound recordings, listed with IDs in `research/sfx/CREDITS.md`: glass crack, coins, crowd, sparkle, message sounds, pops, whooshes, stamp, typing and split-flap. The rest are synthesised in `scripts/audio.py`: sub impacts, glass pings, risers, Vivid's chirps and the end bell.

**Icons.** [Lucide](https://lucide.dev), ISC licence.

**Globe texture.** NASA Black Marble (public domain).

## How to rebuild

```
/home/user/kokoro/venv/bin/python scripts/vo.py af_heart 0.95   # voiceover -> audio/vo
python3 scripts/vo_segments.py                                   # word timings -> src/vo_segments.json
python3 scripts/audio.py                                         # mix -> public/audio/mix.wav
node scripts/stills.mjs 3.6,19.6,43.2 tag                         # QA stills
npx remotion render src/index.ts WorldStreet out/render.mp4 --codec h264 --crf 15 --jpeg-quality 100 --audio-codec aac --audio-bitrate 256k --concurrency 3
```

**One timing table.** All timing lives in `src/timeline.json` (scenes, voiceover starts, music edits). The picture (`src/shots.ts`, `src/scenes.tsx`) and the sound (`scripts/audio.py`) both read it, so a retime moves picture and sound together.

## QA (on the encoded file)

**Files:** `deliverables/worldstreet-film-with-credit-9x16.mp4` and `deliverables/worldstreet-film-client-9x16.mp4`, H.264 High at CRF 18 plus AAC 256k, about 71 MB each. The CRF 15 masters (about 105 MB each) are too big for GitHub and were sent directly; side by side at full resolution they are indistinguishable. QA: `python3 scripts/qa.py <render> <out> <sheet> [duration]` (pass 92.9 for the client cut).

**Checks**
- **Duration:** 96.300 s, 2,889 frames (with credit) and 92.900 s, 2,787 frames (client) at 30 fps; the audio trimmed to the same length.
- **Spelling:** "Vision" checked on the encoded frames of both versions.
- **Flashes (both versions):** no frame-to-frame luminance jumps of 20 % or more anywhere, so 0 flashes per second against the limit of 3.
- **Loudness:** -14.0 LUFS integrated, LRA 3.2 LU, true peak about -1.2 dBFS after AAC (client: -14.0 LUFS, -0.9 dBFS).
- **Voice over music:** 7.6 to 12 dB on every line, from measured stems. Splice transients match the original track, so there are no clicks.
- **Safe area:** nothing important sits below y 1580; the type stays between x 70 and 1010.
- **Contact sheet:** `deliverables/film-sheet.jpg`, taken from the encoded MP4.

**Not checked:** the audio was checked by measurement only. Nobody has listened to it yet.
