# How #0003 was made (free tools, 0 credits)

Same pipeline as #0001/#0002 — see `content/videos/0001/build/README.md`. Shared helpers: `content/videos/0001/build/lib.py`.
- Voice: Kokoro `am_fenrir` (`tts.py`). "Uruk" is fed as "Oorook" so it's said OO-rook, not "Yurruk"; captions show "Uruk".
- Picture: `scenes3.py` (13 shots) + `render3.py` (captions show "5,300", "Step 1", "Uruk").
- Sound (v2, "emotional score", now the channel default): `audio3.py`
  - Scroll-stopper: a cinematic sub-boom hit on frame 1, under the first words.
  - Score: string ensemble (6 detuned voices per note, slow attack) in D minor (i–VI–III–VII), cellos added when it gets big,
    a sad piano motif on the hook, the stakes, the tension and the Verdict, plus stereo hall reverb.
  - Drums: ancient frame-drum groove through the Deep Scan; taiko hits on the big reveals (ghost city, URUK, "stack millions", Verdict).
  - Twist: music drops to a heartbeat pulse, a riser builds, then 0.35 s of silence and a low hit on "It's receipts".
  - Voice: warmth + light presence boost, 3:1 compressor, very small room. Music sits ~15 dB under the voice while it speaks
    and swells between lines. Final −14 LUFS, peak −1 dBFS.
  - Keep hits low (lowpassed) and away from hard words: a full-range hit masked "receipts" and "bitumen" in testing.
