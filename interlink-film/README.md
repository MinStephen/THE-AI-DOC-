# InterLink — "The Human Network" (9:16, 83 s)

A 3D motion-graphics ad for InterLink and $ITLG. A cold open (AI can fake a face, a voice, a crowd) leads to the InterLink mark,
then a 3D phone runs a rebuilt InterLink app: verify human, Human Node mining, group mining, sending ITLG by name (INS),
the virtual card / top-up / gift cards, and the DApp store. From there it taps over to @inter_link on X: the real posts scroll by
and pop out as glass cards, then an X search for $ITLG shows the BSCN coverage. It ends on why $ITLG is one to watch, and the end card.

Built with Remotion 4 + three.js (one WebGL renderer with bloom) and a React DOM layer. Every frame is a pure function of time.

## Build
```
npm install
python3 scripts/timeline.py        # src/timeline.json: music bar grid, scenes, voice-over times
python3 scripts/vo.py              # audio/vo/*.wav (Kokoro, needs the model in /home/user/kokoro) — already generated
python3 scripts/audio.py           # public/audio/mix.wav (music + voice + effects, -14 LUFS)
node scripts/stills.mjs 9,30,50 s  # check frames
npx remotion render src/index.ts InterLink out/render.mp4 --codec h264 --crf 15 --jpeg-quality 100 --audio-codec aac --audio-bitrate 256k
python3 scripts/qa.py out/render.mp4 deliverables/InterLink-HumanNetwork-9x16.mp4 out/qa_sheet.jpg
```

4K (2160x3840): render with `--scale=2` in short frame-range chunks (`scripts/render4k.sh 0-179 c0`, …), join them,
mux `public/audio/mix.wav`, encode H.264 CRF 17. The 4K master is about 260 MB, over GitHub's file limit, so it is not committed.

## Files
- `src/app.ts` the phone screen (InterLink app + X), drawn on a canvas each frame; `src/shots.ts` the 3D shots; `src/engine.ts` renderer and 3D builders
- `src/scenes.tsx` kinetic type, chips and X post cards; `src/ui.tsx` primitives; `src/World.tsx` shot compositing; `scripts/audio.py` the mix and cue sheet

## Sources and claims (every on-screen claim comes from one of these)
- interlinklabs.ai: 9M+ InterLink IDs, 7M+ verified, 9M people mined daily; one tap to mine, six times a day, free, no battery drain;
  group mining up to x10 rewards; Visa & Mastercard cards accepted in 150+ countries; mobile top-up; gift cards; virtual card; staking; lending; DApps.
- @inter_link on X (read through the public post API at api.fxtwitter.com): Dec 11 "$ITLG set to expand its utility through ITL Vault",
  Dec 10 "Transferable $ITLG ... with INS" (send to a name instead of a 42-character address), Dec 9 "Building a more secure future for $ITLG" (post-quantum cryptography),
  Dec 12 security alert; profile: 454.3K followers, verified organization, bio.
- @BSCNdecoded Dec 9: "Over 100 million tokens gone in the first few days" (the burn). @BSCNews Dec 9: ATV getting ready to accept $ITL and $ITLG through its QR payment system.
- Post texts on the cards are quoted word for word up to X's own "Show more" cut; counts are the counts at the time of capture.
- The app screens are a recreation from the app screens on interlinklabs.ai and the wallet shown in @inter_link's INS video; balances and names on them are illustrative.
- Not financial advice: the end card says so.

## Credits
- Music: "Free Uplifting Music" by Seth_Makes_Sounds (Freesound 670819), CC0, edited on its bar grid.
- Voice: Kokoro-82M (Apache-2.0), voice af_heart, synthetic.
- Sound effects: CC0, see research/sfx/CREDITS.md.
- Type: Inter Display (SIL OFL 1.1). Icons: Lucide (ISC). Night Earth: NASA Earth Observatory (public domain).
- InterLink logo, coin art and DApp icons: interlinklabs.ai. Post images, avatars and banner: the posts and profiles named above.
