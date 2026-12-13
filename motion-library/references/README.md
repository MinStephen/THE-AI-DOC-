# Reference videos

| # | Channel | Video | URL | Status |
|---|---|---|---|---|
| 1 | Nick Saraev | The World's Shortest Course on Surviving the AI Economy | https://youtu.be/-CpzxgwgSQg | full video studied (from X) → MG-01 to MG-17, about 20 more graphics left in it |
| 2 | Nick Saraev | AI Video Editing 1 Hour Course (+ how to make money with it) | https://youtu.be/5C_l4yBFeq8 · on X: https://x.com/nicksaraev/status/2129345178993647820 (57 min, 348K views) | full video downloaded from X; graphics not rebuilt yet. 3 frames → MG-001, MG-003 |
| 3 | Mikey No Code | The BEST Affordable AI Website Builder for Beginners (Full Tutorial) | https://youtu.be/ulIcosz4Kpk | 3 frames seen, all talking head, no graphic |
| 4 | Mikey No Code | How to Build an App Using Base44 in 13 Minutes | https://youtu.be/PwfNQQBnJe0 | 3 frames seen, all talking head, no graphic |
| 5 | Mikey No Code | The ONLY Vibe Coding Tutorial Beginners Need in 2026 | https://youtu.be/KokwuPBmP44 | 3 frames seen → MG-002 |

The 3 frames per video are YouTube's own preview frames (i.ytimg.com
maxres1/2/3.jpg, at about 25%, 50% and 75% through). Full videos are still
needed for motion timing.

Why no full video: on 2026-12-12, YouTube blocked downloads from the cloud
session ("confirm you're not a bot"), and the vidIQ account used for
watching videos had 1 credit left (watching costs 25 per video).
Also tried: invideo's YouTube import (needs a paid plan; the account is on the
free plan with 0 credits) and YouTube's player API (answered LOGIN_REQUIRED).

Routes that work from the session: Google Drive share links (drive.google.com
is allowed) and X/Twitter videos (api.fxtwitter.com, video.twimg.com allowed).

## Other sources

| Video | Who | Views | Status |
|---|---|---|---|
| [30-second ad made by AI as code](https://x.com/EHuanglu/status/2132165087683371222) | EHuanglu (X) | 36K | Studied at 60 fps; MG-18 to MG-25 rebuilt. It is AI-made and styled after a big tech brand, so only the motion is copied: no brand name, logo, icons or product shots. |

## Finding more sources on X

X profiles can't be browsed from the session without a login, and the fxtwitter
profile endpoints return 404. What works: a web search limited to x.com for the
creator or topic (for example `nicksaraev status video`), then
`https://api.fxtwitter.com/<user>/status/<id>` for each post to see whether it
has a video, its length and its views, and to get the MP4 links on
video.twimg.com.
