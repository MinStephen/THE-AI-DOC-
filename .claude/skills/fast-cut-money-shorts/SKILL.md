---
name: fast-cut-money-shorts
description: Write and plan "Who Earns More Money" YouTube Shorts in the fast-cut money-documentary style (one word on screen, a new picture every 0.3–0.5 s, a story with a twist). Use when the owner asks for a Who Earns More Money video, script, storyboard or idea. Not for Stephdfilms.
---

# Fast-cut money Shorts — "Who Earns More Money"

Channel: **Who Earns More Money** (@whoearnsmoremoney-1). Bio: "Showing comparisons, Building growth a better world".
This is NOT Stephdfilms. Don't use Stephdfilms brand, topics.csv or STATUS.md here.
Channel files live in `channels/who-earns-more/`.

The style comes from a viral 85-second TikTok about Larry Fink (1.1M views, 190K likes).
Full timed breakdown: `channels/who-earns-more/research/x-video-breakdown.md`.

## 1. The format in one line
A true money story told as a **mini documentary**: shocking claim → who → rise → fall → comeback → payoff → one-line verdict.
About 250 spoken words in 80 s (≈3 words a second), with a **new picture under almost every word**.

## 2. Story formula (time it like this)
| Time | Beat | What it does | Fink example |
|---|---|---|---|
| 0–3 s | **Wrong-answer hook** | Say the obvious answer is wrong. | "Donald Trump is not the president of America." |
| 3–5 s | **Reveal** | Point at the surprise person. | "This man is." |
| 5–9 s | **Name + proof** | Name them, add a quote or fact that backs the claim. | Podcast clip: "Larry Fink… is really the president." |
| 9–15 s | **The loop** | "The thing that made him X is the same thing that nearly ruined him." Viewer must stay to learn what "the thing" is. | "…same thing that nearly ended his career." |
| 15–25 s | **Rise** | Humble start, one smart move, big money. | Mortgage bond → "money printing machine". |
| 25–38 s | **Fall** | One mistake, one big number, everyone turns away. | "$100,000,000 in a single quarter." |
| 38–57 s | **Comeback** | Turns the failure into a tool; a date jump ("By 2007…", "Then 2008 hits"). | Builds Aladdin; the crash. |
| 57–77 s | **Payoff** | "Today…" + head-to-head comparison with famous names. | Owns more Nvidia than Jensen, more Apple than Jobs. |
| 77–83 s | **Verdict** | Two short lines, same rhythm, second one flips the first. | "You can vote out a president. You can't vote out the guy managing your retirement." |
| 83–85 s | **Logo sting** | Black screen + channel mark. No "like and subscribe" talk. | Logo on black. |

For this channel the payoff is always a **"who earns more" comparison** (two people, two jobs, earned vs kept, then vs now).

## 3. Writing rules
- Short sentences. Spoken, not written. Start lines with "So", "Then", "Back in", "By 2007", "Today".
- One big number per beat, said in full ("a hundred million dollars"), shown huge on screen.
- Name famous people in the payoff so viewers compare.
- Last line repeats the shape of the line before it, with a flip.
- **Every fact must be true and checkable.** List the source for each number in `script.md`.
  Watch out for the trap in the Fink video: "he owns more of Nvidia" really means *BlackRock's funds* own it for clients, not Fink himself. Say it the honest way ("his company controls more…").
- No hate, no claims that someone committed a crime unless a court said so.

## 4. Picture rules (edit)
- **Cut rate:** 185 cuts in 85 s. Average shot 0.46 s, median 0.33 s. Slowest at the hook (1–3 s shots, cut on each phrase), fastest in the rise/fall (≈4 cuts a second).
- **Cuts land on the voice:** the picture changes exactly where a phrase or word starts.
- **Look:** desaturated "archive" colour, film grain, dark vignette, slight flicker. Mix of: old photos, money close-ups, city/Wall Street, documents, charts, faces.
- **Effects, used once or twice each:** colour invert/negative, thermal/heat-map colours, glitch, camera tracking boxes around a face, domino/hourglass symbol shots, pixel-art icons.
- **Data moment:** an animated donut or bar chart over a face for the comparison (who owns / earns more).
- **Shape:** the source is 16:9. For Shorts, make it **9:16 (1080×1920)**. Keep text in the middle third so the YouTube buttons don't cover it.

## 5. Text on screen
- White, bold, clean sans-serif (Inter / Helvetica style), small, in the middle of the screen. **One to three words at a time**, synced to the voice.
- Key words go **huge**, full-width: "is the", "same thing", "$100,000,000", "By 2007", "2008", "Today". Sometimes the huge word rotates/flies in 3D.
- Quote marks (" ") around a real quote.
- No emoji in the video. (The channel's old yellow-glow captions are replaced by this cleaner look.)

## 6. Sound
- One calm, confident narrator. Fast but clear. No shouting.
- Low, tense music bed under the whole video (it keeps going after the voice stops). Voice about 6 dB louder than music.
- Small whoosh/hit on big-number and date cards.

## 7. Characters (this channel)
- The channel's brand is **skeleton characters** (skeleton TikToker, skeleton in a leather jacket) plus realistic workers.
- For **real people**, don't make realistic fake footage of them. Use: a skeleton version of them dressed for the role, silhouettes, hands/objects, or real public-domain photos with a source. If realistic AI people appear, tick YouTube's "altered or synthetic content" box.
- Same character must look the same in every shot: write one fixed description per character and reuse it word for word.

## 8. How to make one (pipeline)
1. **Pick a pair** with a twist: earned more vs kept more, old job vs new job, then vs now.
2. **Write `script.md`:** the beats above, word count 200–250, sources for every number.
3. **Write `storyboard.md`:** one row per shot (time, words on screen, picture, effect). Expect 60–120 rows.
4. **Make pictures** (only when the owner says go): mostly **stills** (cheaper) plus 4–8 short motion clips for key moments. Tools: Higgsfield or ElevenLabs once the owner subscribes; vidIQ now. Check the balance and quote the cost first.
5. **Voice:** ElevenLabs (once subscribed) or vidIQ voiceover. Quote first.
6. **Edit here, free:** cut stills to the voice timing, add grain/vignette, word captions, music, logo sting, using ffmpeg or Remotion. Only pictures and voice cost money; the editing costs nothing.
7. **Upload text:** title (comparison + emoji, under 60 characters), description (2 lines + sources), 3–5 hashtags, pinned comment that asks "Who would you rather be?".

## 9. Never
- Don't generate anything (video, image, voice) until the owner says to make that video.
- Never deliver a substitute (slideshow, fake preview) when a real video can't be made. Say so instead.
