# Hybrid documentary (Remotion)

This builds one 9:16 film that tells a single story in two styles:
- **cinematic** segments (from the `history-documentary` skill): dark archive plates, key-phrase captions, iris witnesses, year stamps;
- **paper-world** segments (from the `vox-explainer` skill): one camera over a collage of documents, torn strips, highlighter and marker.

Scaffold a project with `doc-channel-daily/scripts/new_hybrid_build.sh <dir>`. It copies both style components
into `src/cine/` and `src/vox/` and adds the `Hybrid` composition, placeholder images and fonts.

```
npm install
npm run still          # out/still.png at frame 60
npm run render         # out/film.mp4, one render tab (no tiled frames)
```

## Props (`src/sampleProps.ts` shows all of them)
| Field | Meaning |
|---|---|
| `segments[]` | `{style: 'cine' \| 'vox', from, to, in?, inDur?, props}`: the film's parts, in time order |
| `segments[].in` | how the segment enters: `cut`, `paper` (a sheet wipes across; use it into the paper world), `whip` (smear pan), `flash`, `dip` |
| `segments[].props` | cine: `HistoryDocProps` without audio (`palette`, `shots`, `sfx`). vox: `VoxDocProps` without audio or aspect (`palette`, `world`, `cameraVertical`, `pieces`, `wipes`, `sfx`) |
| `vo` | one narration file for the whole film |
| `music` | the music bed from `make_music.py --vo`. It is already ducked and levelled, so leave `musicVolume` at 1 |
| `sfx[]` | film-level sound effects: stamps, act-join whooshes, end-card taps (about 8 a minute at most; `references/sound-mix.md`). Segment sounds go in the segment's own `sfx` |
| `duration` | seconds; defaults to the last segment's `to` |

**All times are film time.** That covers shot `from`, camera `t`, piece `at` and every `sfx.at`, so take them
straight from the narration's word times. Two vox segments can share one `world`; the camera continues where
it stopped.

Render masters with `--concurrency=1`, then master with `scripts/master.sh` (−14 LUFS, ≤ −1 dBFS) and run
`check_render.sh` (from either style skill).
