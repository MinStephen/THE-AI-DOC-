# Narrative: the Vox explainer

The cinematic style (history-documentary) tells a *story* with a twist. The Vox style
answers a *question* with evidence. The viewer should feel they are investigating alongside
a curious, calm, well-read friend.

## Contents
1. The question test
2. Formats and their beat spines
3. The cold open (first 30 s), from the reference
4. Line craft for explainer narration
5. Evidence and attribution
6. Script format + checker
7. Worked example
8. Anti-patterns

---

## 1. The question test
Before writing, finish this sentence: **"Everyone knows ___. But ___ ?"**

- *Everyone knows the Titanic hit an iceberg. But why did an experienced captain keep his
  speed after six ice warnings?*
- *Everyone knows ChatGPT launched in 2022. But the idea behind it was published, free to
  read, five years earlier. Why did it take a chatbot for the world to notice?*

A good Vox question is:
- **specific** (one decision, one place, one number)
- **answerable from evidence** (documents, data, maps)
- **slightly counter-intuitive**

"What is X?" isn't a question. It's a Wikipedia page.

## 2. Formats and their beat spines

| Format | Length | Aspect | Beats |
|---|---|---|---|
| **Cold open / teaser** | 25–40 s | 16:9 (or 9:16) | TITLE · STAKES · FACTS · RECORD · QUESTION |
| **Short explainer** | 60–120 s | 16:9 or 9:16 | TITLE · STAKES · FACTS · QUESTION · CONTEXT · ANSWER · BUTTON |
| **Full explainer** | 4–10 min | 16:9 | TITLE · STAKES · FACTS · RECORD · QUESTION · CONTEXT · MECHANISM · EVIDENCE (×2–4) · COMPLICATION · ANSWER · IMPLICATION · BUTTON |

Each beat's job:

| Beat | Job | Picture (see visual-grammar-vox.md) |
|---|---|---|
| TITLE | Name the subject. It is on screen, not spoken | Ink title on paper |
| STAKES | One sentence on why this matters | Collage strip of the subject |
| FACTS | Date, place, number: the anchor facts | Highlighter date + giant numerals + icon |
| RECORD | What has been said or assumed ("thousands of articles…") | Real documents on a desk |
| QUESTION | **But** the open question. This is the spine of the video | Evidence board + marker circle on the suspect |
| CONTEXT | "To understand why, we have to go back to…" | Map with an animated route, or a timeline |
| MECHANISM | How the system works (physics, incentives, rules) | Diagram, chart, cut-away |
| EVIDENCE | One clue per beat. Each clue moves the camera along the string | Board pan to the next pinned item |
| COMPLICATION | What the easy answer misses, or the counter-evidence | Crossed-out note, competing document |
| ANSWER | The best-supported explanation, attributed | All the strings lead to one item |
| IMPLICATION | Why it still matters now | Present-day photo pinned to the old board |
| BUTTON | A last line that reframes the question, ending on an image | Camera pulls back to reveal the whole board |

Timing for a full explainer: the cold open is about 30 s, CONTEXT + MECHANISM take about 25%,
EVIDENCE about 35%, and COMPLICATION + ANSWER + IMPLICATION about 30%. BUTTON is ≤ 15 s.

## 3. The cold open (first 30 s)
These are the reference's beats with timings (30 s):

| Beat | Time | Reference line | What to copy |
|---|---|---|---|
| TITLE | 0–1 s | (on screen) "The Sinking" | The title is shown, never read aloud |
| STAKES | 0–4.8 s | "The sinking of the Titanic became one of the greatest tragedies of the 20th century." | One sentence of significance |
| FACTS | 5.4–14.2 s | "On the night of April 15th, 1912, the world's largest ship struck an iceberg claiming the lives of 1,500 people." | Date + scale + number in one breath. **But get the date right** (it was the 14th) |
| RECORD | 15.0–20.0 s | "Thousands of articles have been written about this tragedy and countless investigations have been conducted." | "We think we know this" |
| QUESTION | 20.7–28.2 s | "But it remains a mystery to this day why the ship's captain ignored the potential danger despite numerous warnings about icebergs." | **But** + why + a specific person/decision |

The cold open ends on the question, with the camera still moving. On YouTube this is where
the title card or sponsor slot goes, or the main story begins.

## 4. Line craft for explainer narration
1. **Conversational authority.** Sound like a smart friend, not a newsreader. "So here's the
   strange part" is fine in this style, used once.
2. **Sentence length.** Mix 8–20 words, with an average ≤ 18. The reference averages about 19,
   and is better when tighter. Each sentence carries one idea.
3. **Use questions as signposts.** "So why didn't he slow down?" opens each EVIDENCE beat. The
   viewer is always chasing an answer.
4. **Use "we" and "you"** for shared investigation: "If we look at the route…", "You'd think…".
5. **Use precise numbers with units and sources**: "six ice warnings", "22 knots", "2 hours
   40 minutes". Show them as typography at the same time.
6. **Name the evidence.** "A telegram sent at 9:40 pm reads…", "The British inquiry found…".
   The documents are characters.
7. **Each beat ends on a hand-off**, a phrase that makes the next beat necessary ("…and that
   warning never reached the bridge.").
8. **Calm delivery.** About 2.6 words/s overall (about 2.9 while speaking). Slower than the
   cinematic style, because the viewer is reading the board.

## 5. Evidence and attribution
- Every EVIDENCE beat shows **a real document, photo, map or dataset**, credited in
  `assets.md` (see `archives-and-ethics.md`).
- Use attribution phrases in the narration: "according to the US Senate inquiry", "historian
  X argues", "the logbook records".
- **Contested framing.** Say "historians still argue" rather than "it remains a mystery" when
  the record contains answers. Overclaiming mystery is the fastest way to lose an informed
  audience in the comments.
- **On-screen numbers must match the narration**, or the film acknowledges the difference
  ("early reports said 1,250; the final count was over 1,500").

## 6. Script format + checker
The same checker as the cinematic style, with `# Style: vox`:

```
# Title: The Sinking
# Style: vox
# Target: 30
[TITLE]
> The Sinking
[STAKES]
The sinking of the Titanic became one of the deadliest peacetime disasters at sea.
[FACTS]
On the night of April 14th, 1912, the largest ship in the world struck an iceberg. More than fifteen hundred people died.
> April 14th | 1912 | 1,500
[RECORD]
...
[QUESTION]
But historians still argue about why its captain kept up speed after warning after warning about ice.
> [ EDWARD SMITH ] | [ CAPTAIN ]
```

Run `python3 scripts/script_timing.py script.md`. It checks that:
- the beats are known and QUESTION is present
- the opening beat is ≤ 8 s
- QUESTION poses a real question and pivots with But/Yet/Still
- the runtime is on target, at 2.9 words/s while speaking
- caption sizes are reasonable

Calibration: on the reference transcript it predicts 28.7 s against the real 28.2 s.

## 7. Worked example (THE AI DOC, cold open)
See `assets/examples/attention-paper.vox.md`. It is a 30 s cold open on why the 2017
Transformer paper was public for five years before ChatGPT made it famous. It passes the
checker. Verify every fact in it before production.

## 8. Anti-patterns

| Anti-pattern | Fix |
|---|---|
| "In this video we'll explore…" | Start with STAKES. The title card already says what this is |
| A question with no evidence on screen | Pin a document for every claim |
| "It remains a mystery" when inquiries exist | "Historians still argue…", then show both sides |
| Wall-to-wall narration over static images | The camera always travels, and every beat adds or annotates an item |
| Ending on a summary | End on the BUTTON image and a reframed question |
| A date or number not checked against a source | Dossier first. The reference itself got its date wrong |
