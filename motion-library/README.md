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
LIBRARY folder on claude.ai. Its source is `site/` (open `site/index.html`).

| id | name | source | status |
|---|---|---|---|
| MG-001 | Floating screen + facecam | Nick Saraev, AI Video Editing 1 Hour Course (~50%) | layout measured, motion not seen yet |
| MG-002 | Screen punch-in | Mikey No Code, The ONLY Vibe Coding Tutorial (~25%, ~50%) | framing measured, zoom estimated ~2x, motion not seen yet |
| MG-003 | Hand-drawn agenda | Nick Saraev, AI Video Editing 1 Hour Course (~50%) | layout, colours and font (Excalifont) matched by overlay, motion not seen yet |
| MG-004 | Spotlight vignette (look) | Nick Saraev, Surviving the AI Economy (~25%, ~50%) | colours sampled from frames |

Each entry in the page has a "Source frame" view and, where the layout allows,
an "Overlay both" view to check the rebuild against the original.
