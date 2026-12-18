# 02 · The hybrid format

Beat spine, joins, retention toolkit, music by act. Source: doc-channel-daily/references/hybrid-format.md


<!-- ===== .claude/skills/doc-channel-daily/references/hybrid-format.md ===== -->

# The hybrid format: one story, two looks

A hybrid film tells one true story. The cinematic look carries the people and the stakes. The
paper look opens when the story raises a question, answers it with the record, and hands back.
Each look covers the other's weakness. Cinematic acts give emotion but little explanation. The
paper world explains well but has no heartbeat. Cut together, they give the viewer a new picture
world about every 20 seconds, which holds attention for two minutes.

## The look that competes (user rule)
The default picture is the **illustrated paper world**:
- The people, places and objects the narration names are drawn as coloured cut-outs (`fig` pieces).
- Each region of the world has a coloured paper backdrop.
- An investigation story has a cork board for home base.
- Real court pages, screenshots and archive scans are **evidence taped into the scene**, not the scene itself.
- Every film burns in karaoke captions (the `captions` prop).

Motion is the rule. Every scene uses at least two of the devices in the motion plan in
`channel/pitches-ancient-secrets.md`: orbit dive, scan reveal, time-lapse world, cutaway,
theory board, living diorama, route race, scale check, document unroll, guide character, clue
cards and loop ending. A frame where nothing moves except a slow push is a retention leak.

The channel's niche (2026-12-13) is history's secrets, investigated: ancient wonders, lost
worlds, "how did they do that". Tell each story as a case:
- the hook is the mystery;
- clues arrive every 15–20 s;
- theories are tested on screen;
- the evidence decides;
- if scholars still disagree, the film says so.

A film built only from dark document plates was rejected as one "only two people will watch".
Cinematic segments are still available, but give each one a drawn subject.

The worked example is `docs/daily/2026-12-12/six-fake-cases/build/props.ts`:
- 16 scenes on a 3 × 7 grid of regions;
- one camera that whips between them;
- a person, plane, cart, gavel or machine on every line.

## Contents
1. The beat map and time budget
2. Writing the crossings
3. Joins: picture and sound
4. Retention toolkit
5. Stories that travel (for an AI-history channel)
6. The music plan
7. From script to build: a worked example
8. Common mistakes

---

## 1. The beat map and time budget

Target 110 s (range 90–150; stay under 3:00). Times are for a 110 s film.

| Act | Beats (tag) | Look | Share | ~Time | What it does |
|---|---|---|---|---|---|
| Cold open | `HOOK` | cine | 5 % | 0–6 s | The strangest true moment, mid-action. It opens a loop and doesn't explain it |
| Story I | `PROBLEM`, `STAKES`, `ESCALATION` | cine | 15–20 % | 6–25 s | Who, where, when. What could go wrong. One escalation |
| Crossing | `QUESTION:vox` | vox | 5–8 % | at 15–45 % | The question the story raises, asked plainly. The paper sheet wipes in on it |
| Explainer | `EVIDENCE`, `MECHANISM`, `CONTEXT`, `ANSWER` (vox) | vox | 25–40 % | 25–65 s | The record on screen, the mechanism step by step, and the answer in one line |
| Return | `REVEAL` | cine | 6–8 % | 65–75 s | "So, back to …". The hook's loop closes with what the explainer taught |
| Story II | `CONFRONTATION`, `TURN`, `PAYOFF` | cine | 15–20 % | 75–92 s | The consequence. The turn is the emotional peak and gets the music hit |
| Coda | `SCOREBOARD` (cine or `:vox`) | either | 6–8 % | 92–100 s | What it changed: a name, a number, a law. A short paper visit works well here |
| Loop | `ECHO` | cine | 5 % | last 6 s | The hook's key words return, so the Short replays seamlessly |

`script_timing.py --style hybrid` enforces the required beats (HOOK, QUESTION, ECHO). It also
times each beat at its look's pace (cinematic 3.3 words/s, paper 2.9), and warns when:
- the question falls outside 12–50 % of the runtime;
- the film never crosses into paper and back;
- it opens or closes on paper;
- the paper acts take more than half the film;
- a beat runs over about 20 s.

Rules of thumb:
- The paper act answers **one** question. If you need two questions, the story is two videos.
- The story leads. The vox share stays under half; 30–40 % is typical.
- One story per video, and one video per story. A story with a lot of material gets the
  long-form treatment in the weekly review, not a part 2.

## 2. Writing the crossings

**Into paper.** The `QUESTION` line is the bridge. It must follow from the last story line,
and it must be a question the viewer is already half asking:
- Story: "And people began to confide in it."
- Bridge: "But ELIZA understood nothing. Not one word. So how did a program with no idea what
  you meant make you feel heard?"

Start the paper act on a **document**, not an illustration: "Look at a conversation Weizenbaum
published that year." It tells the viewer the change of look means *evidence*.

**Back to the story.** One short line that points to the scene: "So, back to that room." Then
the `REVEAL` closes the hook's loop using what the explainer just taught. The viewer now
understands why the secretary wanted to be alone with it, and that understanding is the payoff
of the switch.

**Second visit (optional).** A short paper beat in the coda (a name stamped, a number circled)
reads as a footnote and keeps the rhythm. Keep it under 10 s.

## 3. Joins: picture and sound

| Join | Use it for | Picture (Hybrid composition) | Sound |
|---|---|---|---|
| `paper` | into the paper world | a torn sheet wipes across (0.9 s); the paper world is set when it clears | soft whoosh (0.2), music hit |
| `whip` | back to the story, energetic | 0.34 s smear: blur, push, scale | soft whoosh (0.2) on act joins only |
| `dip` | back to the story, solemn; into the echo | 0.6 s through black | music tail, low boom |
| `flash` | a shock (a verdict, a number) | 0.3 s white flash | impact |
| `cut` | inside one look | none | none |

- Put the join on the first word of the new beat. The narration carries the viewer across.
- An **act** join gets one sound (a soft whoosh or the music's hit), so a change of look doesn't feel
  like a glitch. Camera moves inside an act are silent: the music carries them. Budget and levels:
  `sound-mix.md`.
- Inside each act, follow that look's own grammar (`history-documentary/references/visual-grammar.md`,
  `vox-explainer/references/visual-grammar-vox.md`).

## 4. Retention toolkit

Check every script and edit against this list:
1. **The first frame is the story already moving.** No logo, channel name, title card or "in
   this video".
2. **A hook of ≤ 6.5 s** with a person, an act that doesn't make sense yet, and a stake.
3. **One open loop held to the end.** The hook is fully explained only at `REVEAL`.
4. **A re-hook every 15–20 s**: a change of look, a new document, a "but", a number, a date, or
   a music change. The checker flags any beat over about 20 s.
5. **Pattern interrupts**: the music dips hard for half a second before a reveal (never to silence), then hits. A join.
   A typewriter line typing in (seen, not heard). Use one per act, not one per line.
6. **Concrete over abstract**: a printout, a name, a sum of money, a date. On-screen text is a
   key phrase of ≤ 6 words, never a full subtitle.
7. **The answer in one line** a viewer could repeat to a friend.
8. **The echo line reuses the hook's nouns**, so the loop restarts cleanly. No outro and no
   "subscribe" line.

## 5. Stories that travel (for an AI-history channel)

These shapes score high on the rubric (hook, emotion, twist, relevance, proof, demand):

| Shape | Why it works | Examples (verify every fact in the dossier) |
|---|---|---|
| **The machine fooled us** | Emotion plus a twist about ourselves | ELIZA (1966), the Mechanical Turk (1770s), Clever Hans (1900s) |
| **The bot went off script** | Absurd or creepy, very shareable | Microsoft's Tay pulled within a day (2016), Bing's "Sydney" conversations (2023) |
| **It cost real money** | Stakes everyone understands | the deepfake video-call fraud in Hong Kong (2024), Air Canada held to its chatbot's promise (2024), a dealership bot "selling" a car for $1 (2023) |
| **It ended up in court** | A verdict is a built-in payoff | lawyers sanctioned for chatbot-invented cases (Mata v. Avianca, 2023) |
| **Man vs machine** | A duel, a turn, a scoreboard | Kasparov vs Deep Blue (1997), AlphaGo's move 37 and Lee Sedol's move 78 (2016) |
| **One human said no** | A hero and a near-disaster | Stanislav Petrov's false alarm (1983) |
| **The boardroom thriller** | Days of drama with a twist ending | OpenAI's board fires and rehires its CEO (2023) |
| **The prophecy** | Then vs now, with a document to hold up | the 1958 Perceptron press coverage, Turing's 1950 "imitation game" paper |

The paper act needs a document: a paper, a filing, a transcript, a newspaper page, a patent.
If a story has nothing to hold up, its P score is low, so pick another story or another
question.

## 6. The music plan

**Owner rules (they override everything below):** the music is emotional and captivating; it
plays from the first frame to the last, end card included; drama gets a **dip** (8–10 dB for
about 1–2 s), never a stop; the mood follows the act (wonder → mystery → tension → revelation
swell → warm resolve). Verify with `scripts/check_bed.py bed.wav`. Sparse loops with true
silences between notes fail that check: replace them with a continuous score.

Catchy music keeps thumbs still. What makes a bed catchy is a **hook**: a short tune that
repeats, over a beat the viewer can nod to. There are three routes.

### Route A: an original hook-driven bed (default)
`scripts/make_music.py` makes it fresh per film, so it has no licence and no Content ID claim.

| Mood | Feel | Use it for |
|---|---|---|
| `phonk` | drift-phonk: cowbell hook, distorted 808 slides, 128 bpm | hype, shocks, chases, "the bot went rogue" |
| `trap` | half-time trap: glassy bell hook, 808, hat rolls, 140 bpm | tension with swagger: scams, lawsuits, boardrooms |
| `lofi` | swung drums, electric-piano hook, vinyl crackle, 82 bpm | the paper act: calm, curious explaining |
| `epic` | string ostinato, taiko, piano hook, 92 bpm | the turn, the payoff, man vs machine |
| `mystery`, `tension`, `curious`, `wonder`, `drive`, `reflect` | story moods without a hook | solemn stories, or a quiet bridge between hook sections |

All sections share one key, and the genre moods share one hook (from `--seed`). So the tune
returns in every section, even when the genre changes, and the echo brings back the hook's sound
from the opening. A plan that works for most stories:

| Beat or act | Mood | Intensity | Notes |
|---|---|---|---|
| HOOK | `trap` / `phonk` (`mystery` for a solemn story) | 1 | the hook tune arrives sparse, on the beat |
| Story I | the hook's mood | 2 | full beat with the escalation |
| QUESTION + explainer | `lofi` (or `curious`) | 2 | relaxed under the explaining. **Hit** on the paper entry |
| REVEAL → TURN | the hook's mood → `epic` | 2 → 3 | **Hit** on the turn |
| PAYOFF / SCOREBOARD | `lofi` / `wonder` | 1 | room for the consequence |
| ECHO | the hook's mood | 1 | the loop restarts on the same sound |

Render 2–3 seeds and keep the catchiest hook. Use a new seed for every film.

### Route B: a trending sound from YouTube's Shorts audio library
Viral songs are licensed for Shorts only inside the YouTube app ("Add sound"). Most can cover
up to 90 s of a 3-minute Short, and some only 60 or 30 s. Anything else is a Content ID claim,
and a Short over 1 minute with a claim is blocked. So:
1. Render a **sound-ready master**: VO + SFX, with the original bed silent until *N* s (the
   song's allowed length). Start `--sections` at *N*, e.g. `"90:lofi:1,100:trap:1"`.
2. In `youtube.md`, note the sound to add, where it starts, and the in-app volume (about 15–25 %;
   the voice must stay on top).
3. The owner adds it in the YouTube app when uploading.
Never download a song, a "sped-up" edit or a TikTok sound and bake it into the file.

### Route C: real recordings under a free licence (`fit_music.py`)
Use this when the owner wants real music baked in. Pick 3–4 CC0 or CC BY tracks, one per act:
- a dense beat for the cinematic acts;
- a continuous, softer score for the paper act (the voice carve keeps the words clear; sparse
  loops leave silent holes);
- something bigger for the turn.
Write a plan with these parts:
- `pieces`: file, film start/end, `src` second, `loop`/`loop_len`, `gain_db`, `lp`, and
  `sweep_lp` for a muffled hook that drops open;
- `dips` ([start, end, dB]) for a line that must land alone (`stops` exist but break the
  music-throughout rule);
- `hits`;
- `carve` (dB taken out of 250 Hz–4 kHz while the narrator speaks).

Pieces are loudness-matched before `gain_db`. The last piece must run to the film's `duration`,
past the end card.
Then measure each section against the voice: it should sit about 4–7 LU under. Put the
music credits in the description. The six-fake-cases build is the worked example.

Each `--hits` time gets a riser, a short dip, then a boom on the beat. A hit at a section
boundary also clears that section's tail. For real recordings (`fit_music.py`) the ducking is
smoother (0.5 s bridge, 1 s release): see `sound-mix.md`.

With `--vo`, `make_music.py` ducks the bed under the voice (50 ms attack, 450 ms release). It
then levels the bed so the median momentary loudness sits `--under` LU (default 7) below the
voice during speech, and the bed swells in the pauses. Import the bed at volume 1 and master
the full mix to −14 LUFS. To make the bed more present, use `--under 6`; for less, use
`--under 9`. Don't go past 10.

Run `make_music.py list` to see every mood.

## 7. From script to build: a worked example

`assets/examples/eliza.hybrid.md` passes the checker at about 107 s. Its beat times (from
`script_timing.py --json`, before recording) become the plan below. After recording, take every
time from the real word times instead.

| Segment | Film time | Look | Enters with | Beats |
|---|---|---|---|---|
| 1 | 0.0–24.0 | cine | none | HOOK, PROBLEM, ESCALATION |
| 2 | 24.0–66.2 | vox | `paper` | QUESTION, EVIDENCE, MECHANISM, ANSWER |
| 3 | 66.2–92.2 | cine | `whip` | REVEAL, CONFRONTATION, TURN, PAYOFF |
| 4 | 92.2–100.6 | vox | `paper` | SCOREBOARD (same world, the camera continues) |
| 5 | 100.6–107.5 | cine | `dip` | ECHO (the hook's plate returns) |

Music for it:
```
make_music.py --duration 108 --key D \
  --sections "0:mystery:1,5.8:tension:1,16.4:tension:2,24:curious:2,66.2:tension:2,74.9:tension:3,83.8:wonder:2,92.2:curious:1,100.6:reflect:1" \
  --hits 24,80.1 --vo public/vo/narration.wav -o public/music/bed.wav
```

In the build (`scripts/new_hybrid_build.sh <dir>`), each row becomes one `segments[]` entry. Its
`props` hold that look's shots (cine) or world, `cameraVertical` keys and pieces (vox). Every time
is film time. Two vox segments can share one `world`. Pass the narration as `vo` and the bed as
`music`, with `musicVolume` left at 1, and put the join whooshes in the film-level `sfx`. Check
stills at each join (the `paper` sheet fully covers the frame at the join time) and at each
caption, then render with `--concurrency=1`.

## 8. Common mistakes

- **Two videos from one story.** Make one hybrid. If it doesn't fit in 150 s, cut the weakest
  beat, not the story in half.
- **An explainer that starts too early.** The question must come from the story. Opening on
  paper loses the hook.
- **An explainer that never ends.** One question, one answer, then back to the people.
- **Music too quiet to notice.** Leave the bed at the level `make_music.py --vo` set. A bed
  mixed at "background" level reads as silence on a phone.
- **Changing look without a reason.** Every crossing is motivated by a question (into paper) or
  by a person (back to the story).
- **Different narrators per look.** One voice, one film.
