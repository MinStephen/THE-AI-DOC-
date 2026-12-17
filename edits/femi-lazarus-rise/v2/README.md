# Version 2 (2026-12-17)

`femi_lazarus_after_v2.mp4`: 31 s, 1080×1920, 30 fps, -13 LUFS. Before clip: `../femi_lazarus_before.mp4`.

Changes from version 1, as asked:
- No title band, kicker or progress bar. The picture fills the frame; only text and graphics sit on it.
  The repost's burned-in captions are still cropped off, so his shots use the clean upper part of the source, and the bottom of the frame fades into a blurred copy of the same shot.
- B-roll on 10 lines (see below), under his voice.
- The colour-burst end card is gone. The outro is a sunrise shot with the credit on two purple ribbons (the MG-26 ribbon move), in the purple of the room lights (#6a2e9a): "STEPHEN WISDOM" / "FULL STACK DIGITAL CREATIVE".
- Kept from v1: hook word build, RISE / PERISH, typed MANIFEST, label stack, SURVIVAL / CONTRIBUTION strip, 1 Samuel 30:6 card, captions, music ducked under the voice, no sound effects.

B-roll, all from Mixkit under the Mixkit Free License (free for commercial use, no credit needed); free files are 720p except where noted:

| Line | Clip |
|---|---|
| Nobody is coming to help you | Silhouette of a lonely man at dusk near a river (35426) |
| You either rise or perish | Mountain climber climbing a vertical rock face (43321, 1080×1920) |
| Nobody is honoured for survival | Close up of a hand holding a medal high in the air (45912) |
| Honour comes when you contribute | Hands in the middle of a work team (35959) |
| I need somebody to motivate me | Young office worker looking bored at his desk (48609) |
| David encouraged himself in the Lord | Man studying a bible at night (48607) |
| Wake yourself up | A young man wakes up and turns the alarm clock off (50752, 1080p) |
| And get up | Tying her shoes before jogging (16231) |
| to do what you have to do | Man running on trail in the park (719, 1080p) |
| Outro with the credit | Man walks on the rooftop with sunrise view (26923) |

Pages: https://mixkit.co/free-stock-video/<title-slug>-<id>/

Pipeline (scratch paths; adjust before reuse): `../pipeline/build.py` (cut list, captions) → `build2.py` (B-roll plan) → `cuts2.py` (A-roll and B-roll pieces) → `base2.py` (base picture) → `renderov.js` + `ov2.js` (overlay frames) → `assemble2.py` (picture + sound). `mixkit_search.py <slug>...` lists Mixkit results.
