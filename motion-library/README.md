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

MG-01 to MG-08 are in `site/motion.js`, MG-09 to MG-17 in `site/motion2.js`, MG-18 to MG-25 in `site/motion3.js` (each uses the helpers in the files before it). MG-18 to MG-25 come from an AI-made ad by EHuanglu on X; only the motion was copied, with its brand, icons and product shots replaced by neutral shapes and a placeholder photo.

All eight come from Nick Saraev, "The World's Shortest Course on Surviving the
AI Economy" (X post 2130854878608339240, 432K views), studied at 10 to 30 fps
and checked frame against frame. Font: Unbounded 800 stands in for the
source's display font; Inter for small labels.

Layouts and a colour look taken from single frames (not motion graphics) are in
`site/layouts.html`.

## Getting full videos

YouTube blocks downloads from the cloud session. What works:
- X posts: api.fxtwitter.com gives the MP4 link on video.twimg.com.
- Google Drive share links.
