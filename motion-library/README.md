# Motion Graphics Library

A set of motion graphics copied from real, high-performing videos. When editing
A-roll for THE AIDOC or for clients, pick a graphic from here instead of making
one up.

## Rule: nothing goes in unless it came from a real reference

Each entry has to be rebuilt from frames of a real video, not from memory or a
description. If a reference hasn't been studied frame by frame, its status stays
`not studied`. No entries are added for it.

## How a reference gets studied

1. Get the reference video file (uploaded MP4, or a download where access allows).
2. Run `tools/study_reference.sh <video.mp4> references/<id>/frames`.
   That saves a frame at every cut, 10 fps frames, and a contact sheet.
3. Go through the contact sheet, find each motion graphic, then read its
   10 fps frames to get timing, easing, colours, type and layout.
4. Rebuild it as code (HTML/CSS/JS or Remotion) and add an entry below.

## Entry format

| Field | What it holds |
|---|---|
| id | `MG-###` |
| name | short plain name, e.g. "Pop-in keyword caption" |
| type | caption · lower third · callout/arrow · zoom/punch-in · stat counter · logo/brand pop · screen-recording frame · transition · title card |
| source | channel, video title, URL, and timestamp where it appears |
| when to use | what moment in an A-roll edit it fits |
| specs | duration, in/out timing, easing, font, weight, colours, position, safe area |
| build | path to the rebuilt code + preview |

## Entries

The live library is the artifact "Motion graphics library" in the MOTION GRAPHICS
LIBRARY folder on claude.ai. Its source is `site/`: `index.html` (cards),
`motion.js` (every graphic as a canvas function drawn at time t, 1920x1080),
`clips/` (the matching source clips, played in sync for comparison).

| id | name | type |
|---|---|---|
| MG-01 | Word-by-word headline | kinetic type |
| MG-02 | Numbered section title | chapter card over B-roll |
| MG-03 | Racing counter + live chart | stat counter |
| MG-04 | Answer-sheet scan | checklist reveal |
| MG-05 | Feedback loop ring | process diagram |
| MG-06 | Balance-beam comparison | number vs number |
| MG-07 | Racing bar charts | comparison chart |
| MG-08 | Price collapse + split | stat counter |
| MG-09 | Pass-mark pictogram chart | data chart |
| MG-10 | Scrambling scoreboard | stat counter |
| MG-11 | Quiz card with hunting cursor | UI card |
| MG-12 | Racing progress bars | progress bars |
| MG-13 | Title with typed subline | kinetic type |
| MG-14 | Two-stage filter funnel | data chart |
| MG-15 | Dotted world map takeover | map |
| MG-16 | Running clock | stat counter |
| MG-17 | Timeline ruler with highlighted span | timeline |
| MG-18 | Full stop that hops away | kinetic type |
| MG-19 | Tap to play, flood to white | transition |
| MG-20 | Progress rings that become a letter | kinetic type |
| MG-21 | Fly into a letter, zoom-level pill | transition |
| MG-22 | Scribble annotations on a photo | annotation |
| MG-23 | Card vortex | transition |
| MG-24 | Pause, question, rewind | kinetic type |
| MG-25 | Colour arcs into a full stop | kinetic type |
| MG-26 | Name card with waving text ribbons | name card |
| MG-27 | Rolodex year flip | timeline |
| MG-28 | Calendar drum roll | stat counter |
| MG-29 | Staircase words with a red line | kinetic type |
| MG-30 | Key word to highlighted quote | callout |
| MG-31 | Stacked word labels | callout |
| MG-32 | Tracking word with RGB glitch out | kinetic type |
| MG-33 | Typed captions that collect in corners | kinetic type |
| MG-34 | Word slot with notification | UI card |
| MG-35 | Balance count-up that tilts into a chart | stat counter |
| MG-36 | Sidebar menu tap | UI card |
| MG-37 | Tab underline slide and row tap | UI card |
| MG-38 | Blur-in line with money pills | kinetic type |
| MG-39 | Word split with coins in the gap | kinetic type |

### DP series: built from a design pack, not a video

These break the rule above on purpose, because the d3motion-pro design pack was
uploaded and the request was to add from it. They have their own `DP-` ids so
they never get mixed up with the MG rebuilds. There is no original clip and no
view count behind them, so pick an MG graphic first when one fits. Code:
`site/motion4.js` (uses the helpers in motion.js to motion3.js, plus the pack's
deterministic `spring` and `soft` easings).

| id | name | type |
|---|---|---|
| DP-01 | Plan switch with rolling price | stat counter |
| DP-02 | Morph island notification | callout |
| DP-03 | Cursor polishes a design | before / after |
| DP-04 | Bento dashboard build | data chart |
| DP-05 | AI thinking, then the answer streams | UI card |
| DP-06 | Like burst with counter | callout |
| DP-07 | Hold to confirm | UI card |
| DP-08 | Command palette search | UI card |
| DP-09 | Checklist that ticks itself off | checklist reveal |
| DP-10 | Chapter bar with stretchy pill | chapter card |
| DP-11 | Stacked bar breakdown | data chart |

MG-01 to MG-08 are in `site/motion.js`, MG-09 to MG-17 in `site/motion2.js`, MG-18 to MG-25 in `site/motion3.js` (each uses the helpers in the files before it). MG-18 to MG-25 come from an AI-made ad by EHuanglu on X; only the motion was copied, with its brand, icons and product shots replaced by neutral shapes and a placeholder photo.

MG-26 to MG-39 are in `site/motion5.js`. MG-26 to MG-33 come from a 73-second documentary reel by Whysaksham on X (X post 2132569578622574629; the post says the reel got 965K views), with the people and film stills swapped for a grey cut-out, paper and placeholder photos. MG-34 to MG-39 come from a fintech app ad shared by gvofeyii as "peak motion design" (X post 2132748829417939356, 22K views), studied at 4K, with its brand, logos and tickers swapped for neutral names and lettered badges. Both were checked frame against frame with the original clips.

All eight come from Nick Saraev, "The World's Shortest Course on Surviving the
AI Economy" (X post 2130854878608339240, 432K views), studied at 10 to 30 fps
and checked frame against frame. Font: Unbounded 800 stands in for the
source's display font; Inter for small labels.

Layouts and a colour look taken from single frames (not motion graphics) are in
`site/layouts.html`.

## Audio: music and sound effects

`site/audio.html` (and the files in `site/audio/`) is the sound side of the library.
Every file was made by a real producer or sound designer (no AI, no code-made
sound), comes from Freesound, and is free to use in monetised videos:

- **Music** (`site/audio/music/`): beds by mood (upbeat, funky, lo-fi, trap,
  corporate, cinematic, suspense, comedy and more), CC0 or CC BY 4.0, most
  downloaded first. Levelled to -16 LUFS; BPM and beat times are in the data so
  cuts can land on the beat.
- **Sound effects** (`site/audio/sfx/`): whooshes, risers, reverse cymbals,
  impacts, sub drops, pops, clicks, UI sounds, reactions. All CC0. Each is
  trimmed to start on its first sound and peaks at -1.5 dB. `sync` is the
  loudest moment in seconds: put it on the frame where the move lands.
- `audio/audio.json` lists every file with licence, author, source page,
  duration, BPM/beats or sync point. `audio/CREDITS.md` has the credit line
  each CC BY track needs in the video description.
- The page also says which sound goes on each motion graphic (MG-01 to MG-25).

Rule for sound effects: full-level whooshes, pops and impacts are for brand commercials only. On talking-head edits use music and voice, or keep effects at least 12 dB down and ducked under the voice.

Rule for audio: CC0 or CC BY only. Never non-commercial (NC) licences, and no
label-owned trending songs, which get Content ID claims on YouTube.

## Getting full videos

YouTube blocks downloads from the cloud session. What works:
- X posts: api.fxtwitter.com gives the MP4 link on video.twimg.com.
- Google Drive share links.
