# The Narrative Engine

How to write 60–70 s of narration that holds a scrolling viewer from frame 1 to the loop.

## Contents
1. The hinge test
2. Hook formulas
3. The 11-beat spine (with timing math)
4. Line craft rules
5. Attribution language (truth as drama)
6. The echo close
7. Script format + checker
8. Worked example: a new topic from scratch
9. Anti-patterns

---

## 1. The hinge test
Before writing, complete: **"One ___ and ___ made ___."**

- The first blank is small, physical and specific: a clutch, a coin, a letter, a typo, a lunch, a rejection.
- The second blank is a person or institution, ideally famous.
- The third blank is a disproportionate outcome: a rival, an empire, a war, a field of science.

If you can't fill it, you have a *topic*, not a *story*. Keep digging the dossier for
the moment when something small went wrong or was decided. Biographies, company histories and
"top 10" lists are not hinges.

## 2. Hook formulas (first 6 seconds, ≤ 2 sentences)
The hook has to create an open loop that only the ending closes. These patterns work, and the
first is the reference's own:

| Pattern | Shape | Example |
|---|---|---|
| **Reversed identity** | "This [unexpected role] [did normal thing]. [Small object] would cost [famous name] far more than [expected cost]." | "This tractor maker bought a Ferrari. Its clutch would cost Enzo Ferrari far more than a repair." |
| **Price paradox** | "[Thing] cost [tiny amount]. It cost [famous party] [huge consequence]." | "Two graphics cards cost about a thousand dollars. They cost computer vision its old rules." |
| **Wrong prediction** | "In [year], [authority] said [confident wrong claim]. [Short reversal]." | "In 1955, four scientists asked for one summer to make machines think. The summer never ended." |
| **Withheld subject** | "[Pronoun/role] [did an ordinary thing]. [Twist that makes it extraordinary]." | "She asked her boss to leave the room. She wanted to talk to the computer alone." |
| **Single detail zoom** | "[Tiny detail]. That's all it took to [outcome]." | "One move. Move forty-four. That's all it took to rattle a world champion." |

Hook rules:
- **Withhold the famous name** or present them from an unexpected angle ("this tractor maker").
  The reveal of who it is pays off later.
- **Name the cost or consequence, not the event.** "Far more than a repair" creates an open
  question. "Lamborghini was founded in 1963" closes the question before it opens.
- **Use no date in the first sentence.** Dates are for the payoff, where they land as giant
  props.
- **Never open with "Did you know", "In this video", or "Let me tell you".** The first word
  should already be inside the story.

## 3. The 11-beat spine

Timing is percentage of runtime. Multiply by your target (65 s default).

| # | Beat | % | Job | Connective |
|---|---|---|---|---|
| 1 | HOOK | 0–9 | Open loop: paradox + withheld name | (none) |
| 2 | PROBLEM | 9–18 | Concrete failure or desire | (none) |
| 3 | ESCALATION | 18–22 | The obvious fix fails | **But** |
| 4 | INVESTIGATION | 22–28 | Protagonist takes matters into own hands | **So** |
| 5 | WITNESS | 28–31 | Hand the telling to a source | (none) |
| 6 | REVEAL | 31–42 | The hidden truth, expressed as **numbers/objects** | (none) |
| 7 | CONFRONTATION | 42–66 | Face-off; attributed quote is the emotional peak | **So** |
| 8 | TURN | 66–70 | The decision that changes history | **That's when** |
| 9 | PAYOFF | 70–89 | Consequences with dates, places, specs | **In [year]… [N] years later…** |
| 10 | SCOREBOARD | 89–94 | Measurable proof of who won | (none) |
| 11 | ECHO | 94–100 | Restate hook as consequence → loop | **One [hinge] and…** |

Not every story has a villain. Adapt the beats like this:
- **No confrontation**: make beat 7 the moment of *rejection or ridicule* (a reviewer, a board, a
  newspaper).
- **No witness**: beat 5 becomes "*[Document] tells the rest.*" (a letter, a patent, a lab notebook).
  The iris frame then shows the document, not a face.
- **No scoreboard**: use a *present-day* echo ("Today, [the thing] runs in every [place].").

### Timing math
Measured on the reference: 181 words in 66.4 s.
- **Overall rate**: ~**2.7 words/s**, including pauses. Use this to budget:
  `words ≈ runtime × 2.7`, which is about 175 words for 65 s and 160 for 60 s.
- **Articulation rate** (while actually speaking): ~**3.3 words/s**. The reference has about
  13 s of pauses of ≥0.45 s each. Use 3.0 for a more gravitas read and 3.6 for urgent stories.
- **Pauses**: about **0.25 s** after each sentence and **0.6–1.0 s** at each beat boundary.
  That's where the dips to black and the whips go.
- Numbers take longer to say than they look ("1963" is three spoken words). The checker
  accounts for this.
- `script_timing.py` uses articulation rate + explicit pauses. On the reference transcript it
  predicts 65.0 s against the real 66.4 s.

## 4. Line craft rules
1. **Average about 9 words per sentence, with a maximum of about 16.** Fragments are welcome
   ("Ten lire for a tractor. A thousand from Ferrari.").
2. **Make each sentence one picture.** If a sentence needs two shots, split it.
3. **Use concrete nouns and active verbs**: slipped, pulled apart, went up on a factory.
   Avoid evaluative adjectives (legendary, iconic, incredible). Show the scale with numbers.
4. **Chain the causes.** Start beats with *So / But / That's when / Three years later*. Never
   *And then / Also / Additionally*.
5. **Rhythm in threes** for specs: "Twelve cylinders, sideways, behind your head." That's
   three beats, each a picture.
6. **Use second person sparingly**, for physical immersion only ("behind *your* head").
7. **Hold the proper nouns back.** Introduce people by role first ("his mechanic", "his test
   driver"). Name them on screen in the lower third rather than in the narration.
8. **Have numbers spoken as words and shown as numerals.** The VO says "a thousand", and the
   price tag shows **1000**.
9. **Write for the ear.** Read it aloud. If you stumble, the TTS will too. Avoid tongue
   twisters and stacked sibilants, and avoid homophones that confuse transcription (the reference's
   "Miura" was misheard by machine transcription, so pair hard names with on-screen type).
10. **Write zero filler transitions.** No "Fast forward to…", "Little did he know…" or
    "But here's the thing…".

## 5. Attribution language (truth as drama)
Every fact tagged **reported** or **legend** in the dossier must be attributed *in the
narration*. Attribution is also a suspense device, because it promises a first-hand account.

- "His test driver tells the rest."
- "The answer, as he told it: …"
- "According to his own memoir, …"
- "The story, as the engineers tell it, …"
- "Nobody wrote it down. But [witness] remembers it like this: …"
- "Years later, he claimed …"

Quotes must be **verbatim from a source** (translation allowed, credited in the dossier).
Never paraphrase inside quotation marks, and never invent dialogue. If no quote exists, narrate
the action instead.

## 6. The echo close
The final line restates the hook *as its consequence*, reusing its key nouns. This closes the open
loop and makes the cut back to frame 1 feel inevitable.

- Hook: "This **tractor maker** bought a Ferrari. Its **clutch** would cost **Enzo Ferrari** …"
- Echo: "One bad **clutch** and **Enzo Ferrari** made a rival out of a **tractor maker**."

Formula: **"One [hinge object] and [famous party] [verb] [outcome] out of / into [original
identity]."** The last words of the film should be the identity from the first sentence. The
picture then returns to the opening shot.

## 7. Script format + checker

```
# Title: One Bad Clutch
# Target: 65
[HOOK]
This tractor maker bought a Ferrari. Its clutch would cost Enzo Ferrari far more than a repair.
> BOUGHT A FERRARI | ENZO FERRARI | FAR MORE THAN A REPAIR
[PROBLEM]
Driven hard, it slipped. So the factory kept it for hours and never let him watch.
> [ CLUTCH SLIPPING ] | NEVER LET HIM WATCH
...
[ECHO]
One bad clutch and Enzo Ferrari made a rival out of a tractor maker.
```

- `# Target: N` sets the target seconds. `# WPS: 3.3` overrides the articulation rate
  (words per second while speaking).
- `[BEAT]` lines are beat labels. Use the beat names from the spine so the checker can verify
  coverage.
- `>` lines are on-screen text, split with `|`. They are never spoken.
- `python3 scripts/script_timing.py script.md` prints a beat/sentence cue table and warnings.
  Add `--json` for a machine-readable timeline that seeds the shot list `from`/`dur` values.

## 8. Worked example: from topic to script (AI history)

**Topic**: "AlexNet". **Hinge**: two consumer gaming graphics cards in a bedroom. **Test**:
"*Two gaming cards and a grad student made the deep-learning era out of a contest
entry.*" ✔

Dossier highlights: ImageNet 2012 (ILSVRC). Top-5 error about 15.3% vs the runner-up's about
26.2%. Trained on 2 × NVIDIA GTX 580 (3 GB each). Krizhevsky, Sutskever, Hinton. The
training was done at Krizhevsky's home, per his and Hinton's accounts (tag **reported**,
so attribute it).

```
[HOOK]
Two graphics cards built for video games. They would cost computer vision its entire rulebook.
> BUILT FOR VIDEO GAMES | ITS ENTIRE RULEBOOK
[PROBLEM]
For decades, machines learned to see by hand-written rules. Engineers coded every edge, every corner.
[ESCALATION]
But the error rate barely moved.
[INVESTIGATION]
So a graduate student in Toronto tried the opposite. Let the network learn it all.
[WITNESS]
His professor tells the rest.
> GEOFFREY HINTON, HIS SUPERVISOR
...
[ECHO]
Two gaming cards, and a contest entry became the deep learning era.
```
(Abbreviated. A full script runs ~170 words. Check every figure against the papers before use.)

## 9. Anti-patterns (and the fix)

| Anti-pattern | Why it fails | Fix |
|---|---|---|
| Chronological biography ("Born in 1916…") | No open loop | Start at the hinge, and backfill only what the payoff needs |
| Narrator says what the picture shows ("Here we see…") | Wastes words | Let the picture carry it, and spend words on causality |
| Every sentence captioned | Turns into subtitles and visual noise | 1 caption per beat, the 2–4 most charged words |
| Superlatives ("the most iconic car ever") | Unverifiable, sounds like an ad | One measurable fact ("seven years to sell one like it") |
| Unattributed legend stated as fact | Erodes trust, can be defamatory | Attribution phrase plus a dossier tag |
| A moral at the end ("And that teaches us…") | Kills the loop | The echo close |
| Ending on a date or a question | Weak button | End on the original identity noun |
