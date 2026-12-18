---
name: skeleton-bible
description: Make Skeleton Bible Stories YouTube Shorts (45–60 s) — Bible stories acted out by skeleton characters in cinematic 3D. Use when the owner says "next", "next 3", "storyboard #0007", "make the video", "go", or asks to write, plan, storyboard or produce a Skeleton Bible Stories Short. Covers hooks, storyboard, camera moves, cuts, transitions, sound design, Bible-accuracy and policy rules, the fast parallel production steps, and the upload text.
---

# Skeleton Bible Stories — Production Skill

Channel: **Skeleton Bible Stories** (@SkeletonBibleStories) — "Bringing biblical stories to your minds,
creating a resonance with the scriptures." Working folder: `skeleton-bible/`.
What the old videos did and what we are improving: `skeleton-bible/research/01-channel-review.md`
(only open it if asked — the key points are already in this skill).

**The one-line idea:** the Bible's biggest moments, acted out by skeletons, filmed like an epic movie,
told in under a minute, every detail true to the text.

---

## 0. The "next" command (speed mode — this is the normal way to work)

**Owner says "next"** → do this, nothing else:
1. Read `skeleton-bible/STATUS.md`. Find the first `todo` row: `grep -m1 ',todo$' skeleton-bible/topics/topics.csv`.
   Never open `TOPICS.md` whole.
2. Write the storyboard in ONE pass using §7 (no web research unless a mystery/archaeology topic needs a fact checked).
   Save `skeleton-bible/videos/<id>/storyboard.md` and `upload.txt`. Set the topic to `scripted` in `topics.csv`.
3. Reply with: the hook line, a 5-line summary of the beats, and the **cost quote** for making it
   (check the tool's balance first — free call — and quote total credits). Then stop and wait.

**Owner says "go" / "make it"** → produce it, **everything in parallel**:
1. Re-check the balance. If it is short, say so plainly and stop. Never deliver a substitute (stills, slideshow) unless the owner picks that on purpose.
2. In **one message**, start every job at the same time (parallel tool calls):
   - every scene clip (one generation call per scene, or one call with the full `scenes` list so the server renders them side by side),
   - the voiceover (whole script, one voice — §5),
   - the music bed (§5),
   - the sound-effect lookups (§5 cue sheet).
3. While those render: if the owner said "keep going", write the next topic's storyboard (pipeline).
4. When all jobs are done: compose (clips in order + voiceover + music ducked under voice + SFX on the cue times + captions §4),
   watch the timing, fix any cut that lands off the beat.
5. Deliver the video **and** the upload text in the same message (§8). Set the topic to `produced`, add one line to
   `skeleton-bible/STATUS.md`, commit and push.

**No credits?** If the owner asks to make it anyway with what's available, use the free engine in `skeleton-bible/engine/`
(code animation + free local voice + synthesized music). Say plainly it's the code-made version, not the AI-clip one.

**"next 3"** → write three storyboards at once (one per topic, in parallel), quote all three, wait for "go".
**"storyboard #0042"** → same as "next" but for that ID.

Rules that never bend: never spend credits without the owner asking for that job; quote first; one job per session
unless the owner asks for a batch.

---

## 1. Look — keep the channel's skeleton identity, make it movie-grade

| Element | Rule |
|---|---|
| **Cast** | Every human in the story is a **skeleton** in accurate period clothing: wool and linen robes, head cloths, rope belts, leather sandals, Egyptian linen and gold collars, Babylonian fringed robes, Roman armor and red cloaks for soldiers. Clean ivory bones, expressive skulls (they tilt, nod, drop the jaw), small glowing pupils in the eye sockets. |
| **Who is NOT a skeleton** | **God is never shown with a face or body** — shown as light, fire, cloud, a voice, or a hand of light only where the text says so (Daniel 5). **Jesus is never a skeleton**: a respectful human figure, soft warm light, often from behind, side or at a distance. Angels: tall radiant figures of white-gold light, awe-inspiring (never cute babies). Satan/demons: shadow shapes and smoke, not horror. |
| **The Keeper (host)** | A recurring skeleton storyteller: tall, hooded dark-brown robe, rope belt, wooden shepherd's staff, holding an old scroll; gold pupils. On screen 2–4 s per video — the opening portal or the closing verse. Paste this description word-for-word in every Keeper shot. Once `skeleton-bible/brand/keeper.png` exists, pass it as the reference image every time so he never changes. (Name is a working name — owner can rename.) |
| **Render style** | Stylized cinematic 3D animation (feature-film quality, not photoreal), shallow depth of field, volumetric light rays, floating dust, film grain light. Vertical 9:16. |
| **Color** | Warm gold and amber light, deep bronze shadows (like the old thumbnails). Water/heaven scenes: steel blue + gold. Miracle moments: white-gold bloom. Night: deep blue with torch orange. |
| **Signature 1 — GLORY GLOW** | At the miracle beat the skeleton's eye sockets ignite gold and a beam of light hits the scene. Once per video. |
| **Signature 2 — SKULL PORTAL** | Opening or closing only: camera pushes into the Keeper's eye socket → comes out inside the story world (or pulls back out at the end = loop). |
| **Signature 3 — VERSE TAG** | A small parchment tag slides in with the Bible reference (e.g. `Daniel 6:22`) whenever a beat comes straight from a verse. 1–3 per video. |
| **Audio logo** | First 0.8 s of every video: bone rattle + deep choir hit (same sound every time). |

**Character lock (paste into every generation prompt):**
`stylized cinematic 3D animation, skeleton characters with clean ivory bones and small glowing gold pupils, wearing historically accurate ancient Near Eastern clothing, warm golden volumetric light, floating dust, shallow depth of field, epic film look, vertical 9:16`

---

## 2. Length and pacing

- **45–60 seconds** (old videos were ~44 s — keep it tight). Script: **110–150 spoken words** at ~2.5 words/s.
- **First frame is already mid-action** with a caption on it. No title card, no "Hello", no "In the Bible there was a man…".
  (The old Noah video put a "NOAH'S ARK" title card at the end — drop title cards; the title lives in the YouTube title.)
- New shot every **1.5–3 s**; the miracle shot may hold up to 5 s. Never two still shots in a row.
- **70 % hard cuts on music beats**, 30 % designed transitions (§3).

---

## 3. Camera moves, cuts and transitions

### Camera library (every shot gets exactly one move)
| Move | Use it for |
|---|---|
| Slow push-in | Tension, a face realizing something, a whisper from God |
| Dolly-out reveal | Scale — the ark, the army, the walls of water, the giant |
| Low-angle tilt-up | Giants, kings, fire falling from the sky, statues |
| Top-down crane | Crowds, the Red Sea splitting, the camp in the desert |
| 180° orbit | The hero moment (David with the sling, Elijah at the altar) |
| Handheld shake | Chaos — plagues, battles, storms, earthquakes |
| FPV fly-through | POV videos ("What if you were there") and big world reveals |
| Rack focus | Detail → face (the stone in the sling → David's eyes) |
| Snap zoom | The punch line or the twist |
| Tracking / follow | Running, marching, walking into danger |

### Transition kit (pick 3–5 per video, always motivated by the story)
- **Match cut** on shape or motion (the round stone → the round moon; a raised staff → a raised sword).
- **Whip-pan** with motion blur + whoosh (moving between places).
- **Gold light flash** (a miracle, God speaks).
- **Split-wipe** — the old channel's look (storm | rainbow), now with a glowing seam and a whoosh. Use for before/after.
- **Sand/dust burn** (desert time skips), **fire burn-through** (judgment), **water wash** (flood, sea, baptism).
- **Scroll unroll / page turn** (years pass).
- **Skull portal** (first or last shot only).
- **J-cut**: the next scene's sound starts 0.3 s before its picture (makes cuts feel smooth and fast).

---

## 4. Script formula — HOOK → PROBLEM → MIRACLE → TWIST → VERSE

| Beat | Time | Words | Job |
|---|---|---|---|
| **1. Hook** | 0–3 s | 6–12 | A moment already in danger, or a question nobody can ignore. Works with sound off. |
| **2. Problem** | 3–15 s | 25–35 | Who, where, what's at stake. One detail most people don't know (from the text). |
| **3. Miracle / Main event** | 15–40 s | 50–65 | The big moment, step by step, one beat per shot. GLORY GLOW lands here. |
| **4. Twist** | 40–50 s | 15–25 | The detail nobody expects (what happened after, the irony, the hidden link to another story). |
| **5. Verse** | 50–58 s | 10–20 | The key verse or takeaway (with VERSE TAG), worded so the last line leads back into the first frame (loop). |

### Hook bank (rotate — never the same pattern twice in a row)
1. **Countdown:** "This man has seven days before the whole world drowns."
2. **POV drop:** "You wake up in Egypt. The river is blood."
3. **Impossible image:** "This man is standing inside a fire. And he's not burning."
4. **Wrong belief:** "Jonah wasn't swallowed by a whale. The Bible never says whale."
5. **Number shock:** "Three hundred men. Against an army too big to count."
6. **Villain move:** "The king just signed a law. Now one man has to die."
7. **Hard question:** "Why would God tell a father to give up his son?"
8. **Mid-action:** "The lions haven't eaten in days. And they just threw a man in."
9. **Last seconds:** "Five seconds before the walls of Jericho fell…"
10. **Secret:** "Nobody in this palace knows the queen is Jewish."
11. **Superlative:** "This is the strangest miracle in the whole Bible."
12. **You-bond:** "If you've ever felt too small for what's in front of you, watch this."

### Structure variants (rotate so no two videos in a row feel the same — YouTube rejects repetitive mass-produced content)
- **A. Classic retelling** — follow the hero through the story (default for AM topics).
- **B. POV "What if you were there"** — second person, FPV camera, we see *your* skeleton hands; daily-life details of the time + the event.
  (The old POV videos got 1–2 views: they started slow. Fix = start in the most dramatic second, then rewind.)
- **C. Mystery file** — question → three clues → what the Bible says → what researchers think.
- **D. Hidden hero** — "The man nobody remembers…" one forgotten character, one great moment.
- **E. Countdown** — three quick moments, best saved for last ("3 times God used animals").
- **F. Verse in context** — start from a famous verse, rewind to the story behind it.

Log variant + hook number for every video (§9); don't repeat the same pair within 5 videos.

### Writing rules
- Simple words, short sentences, present tense. Storyteller tone: reverent, dramatic, never preachy.
- One beat per sentence, one beat per shot.
- Concrete numbers from the text ("six cubits and a span", "forty days") beat adjectives.
- No filler ("so", "basically", "actually"). No "smash that like button".
- Quotes on screen come from a **public-domain translation (World English Bible or KJV)**, word for word.

---

## 5. Sound design (the biggest upgrade)

Four layers, always: **voice · music · sound effects · ambience**.

| Layer | Rule |
|---|---|
| **Voice** | One narrator for every video: deep, warm, slightly gravelly storyteller; calm in the problem, rising in the miracle, near-whisper on the verse. Owner decides final voice (see STATUS open decisions). |
| **Music** | Cinematic biblical: low strings, frame drums, duduk/ney flute, choir "aah" swells, 90–110 BPM. Builds into the miracle. **Drops to silence 0.3–0.6 s before the twist line**, then comes back. Original, generated or YouTube Audio Library only. |
| **SFX** | Whoosh on every whip-pan/wipe · riser 2 s before the miracle · deep impact boom on the miracle · sub-drop under the verse tag · plus story sounds: thunder, wind, fire roar, rushing water, lion roar, stone grinding, sword clash, crowd murmur, sheep, camels, wood creak, footsteps on sand. |
| **Ambience** | A bed under every scene (desert wind, palace echo, rain, crowd) so no shot is ever dead silent unless the silence is on purpose. |
| **Mix** | Music ducks 10–12 dB under the voice. Loud moments (impact, thunder) may peak above the voice for under 1 s. Whole video about −14 LUFS. |

Every storyboard has a **cue sheet** (time → sound) so all sound jobs can start at the same moment as the clips.

---

## 6. Bible accuracy, respect and YouTube policy (mandatory)

**Accuracy**
1. Every story beat must trace to a passage. List the references in the storyboard; 2–3 go in the pinned comment.
2. Say when something is tradition, not text: "The Bible doesn't name the fruit", "Tradition says Peter was crucified upside down."
3. Never put words in God's mouth beyond what the passage says. Invented lines for people are fine only if they don't change the meaning.
4. Archaeology and mystery topics: give the main views fairly ("Some researchers think…"). Never claim "proof" that isn't there.
5. Stay with what Christians broadly share; avoid denominational fights.

**Respect & safety (13+ audience)**
- God: never a face. Jesus: never a skeleton, never comic. Crucifixion and martyrdom: wide shots, silhouettes, darkening sky — no wounds, no blood close-ups.
- Violence is stylized: cut on the impact, never show death or gore (Goliath: cut on the stone hitting; no beheading on screen).
- Sexual content: none. Bathsheba = "David took another man's wife." Skip stories that can't be told cleanly for 13+.
- **Not "Made for Kids"** by default (skeletons, battles; Made for Kids also turns off comments). Don't use #biblestoriesforkids. Owner can change this.
- **AI label:** stylized skeleton animation doesn't need YouTube's "altered or synthetic" box; tick it if any shot looks like real footage of a real place or event.
- **Originality:** fresh script and fresh scenes every video; rotate variants and hooks; don't reuse rendered shots except the Keeper portal and audio logo.

---

## 7. Storyboard template — output of "next" (save as `videos/<id>/storyboard.md`)

```
# [#ID] WORKING TITLE
**Pillar:** …   **Variant:** A–F   **Hook:** 1–12   **Runtime:** __ s   **Words:** __
**Passage:** Book 1:1–20 (main) · other refs
**Logline:** one sentence — who, danger, miracle, twist.

## Script (voiceover)
[0:00] HOOK — …
[0:03] PROBLEM — …
[0:15] MIRACLE — …
[0:40] TWIST — …
[0:50] VERSE — … (VERSE TAG: Book 0:0)

## Shot list (18–28 shots)
| # | Time | What we see | Camera | Transition in | Caption (2–4 words, key word big) | Sound |
|---|------|-------------|--------|---------------|-----------------------------------|-------|
| 1 | 0:00–0:02 | … | push-in | — (audio logo) | "…" | bone rattle + choir hit, wind |

## Generation prompts (one per shot, ready to paste)
- S1 (4 s): "[CHARACTER LOCK] … action … camera move … light …"
- Keeper shots: paste the Keeper description from §1 word-for-word + reference image.

## Sound cue sheet
| Time | Music | SFX | Ambience |

## Accuracy check
| Beat | Passage | Text or tradition? |

## Cost quote
Tool · balance · price per clip × clips + voice + music = total
```

---

## 8. Upload text (send WITH every finished video, and save as `videos/<id>/upload.txt`)

```
TITLE: curiosity title, ≤50 characters, 1 emoji max, main name first
       e.g. "Daniel Was Thrown to Starving Lions 🦁"  (not ALL CAPS with hashtags in the title)

DESCRIPTION:
Line 1 — the hook as a question or bold line
Line 2 — the payoff that makes people watch to the end
Line 3 — "New Bible story every day. Follow for the next one."
Read it: Book 0:0–00 (World English Bible)

#Shorts #BibleStories #[Character] #[Book or theme] #SkeletonBibleStories   (3–5 hashtags only)

PINNED COMMENT: an easy one-word question ("Would you have stayed on the ark? Yes or no?") + the passage reference
```

No misleading titles, no engagement bait, never more than 5 hashtags.

---

## 9. Log and learn

- After publishing, add a row to `skeleton-bible/log/published.csv`:
  `id,date,title,pillar,variant,hook,views_24h,viewed_pct,avg_view_pct,likes,comments,shares,subs_gained`
- Weekly: sort by **viewed %** (swipe-away rate) and **average view %**. Make more of the winning pillars and hooks; retire hooks under 60 % viewed.
- If "What If You Were There" stays far below the classic stories after 10 tries, cut its share in `topics/build.py`.

---

## 10. Files

| What | Where |
|---|---|
| Next job + open decisions + credits | `skeleton-bible/STATUS.md` |
| 1,001 topics (tracker) | `skeleton-bible/topics/topics.csv` — `grep '^0001,' …` |
| Topic sources / rebuild | `skeleton-bible/topics/src/*.txt`, `python3 skeleton-bible/topics/build.py` (never `--reset` once anything is published) |
| Per-video work | `skeleton-bible/videos/<id>/` → `storyboard.md`, `upload.txt`, video |
| Keeper reference image (to make once) | `skeleton-bible/brand/keeper.png` |
| Example storyboard | `references/example-storyboard.md` |
