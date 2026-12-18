# 05 · Channel profile, topic log, pitch slate

Score new stories on the rubric in topics.md; never repeat a story within 90 days.


<!-- ===== channel/profile.md ===== -->

# Channel profile
<!-- Filled once, read at the start of every day. Keep it short and current. -->

- **Channel name**: THE AI DOC (working name, from this repo's brand; change it if your channel is named differently)
- **Handle / URL**: TODO (add once the channel is created)
- **Niche (one line)** (updated 2026-12-13, owner's direction): a history and documentary channel. It investigates history's biggest secrets: ancient wonders, lost worlds, and "how did they do that?". Modern tech stories like Six Fake Cases stay as an occasional strand.
- **Style**: the Vox paper style plus investigation. The film opens a case file, pins clues on a board, tests theories on screen and reveals the answer. The pictures are drawn cut-outs that always move. See `channel/pitches-ancient-secrets.md`, section "Motion plan".
- **Audience**: curious viewers who love mysteries and "I never knew that" facts; no background assumed
- **Promise (channel tagline)**: History's secrets, investigated. One case at a time.
- **Channel name**: the old working name "THE AI DOC" no longer fits the niche. Choose a new name; TODO for the owner.
- **Language**: English

## Format (updated 2026-12-12, from the owner's feedback)
- **Every video is one story, told as a hybrid.** Cinematic acts (history-documentary) carry the
  story, and a paper-world act (vox-explainer) answers the question the story raises, in the same
  film. One story is never split into two videos. See
  `.claude/skills/doc-channel-daily/references/hybrid-format.md`.
- **Delivery**: 9:16 Short, 1080×1920, 30 fps, **90–150 s** (sweet spot about 2 min, always under 3:00).
- **Cadence**: 2 videos a day, each a **different** story. Drop to 1 a day if quality slips.
- **Stories**: viral and captivating. Each scores ≥ 22/30 on the rubric in `topics.md`, with a
  hook and a twist of 4 or more.
- **Palettes**: cinematic `aidoc` (sepia archives + cyan), paper `paper`.
- **Narrator** (one voice for the whole channel): ElevenLabs `OMCB2ADMp3u6hVkSlUNz` "Octavius - Deep, Warm & Calm Narrator", model eleven_v4.
  (Before the hybrid format, slot B used `7PbNGDB5sJCFnOZuMPNL` "Zuko - Global Modern Narrator". It is retired, because one film gets one voice.)
- **Voice fallback**: when ElevenLabs credits run out, use local Kokoro TTS (Apache-2.0) with
  `channel/tools/make_vo.py`, voice `am_michael` at 0.94×.
  - Pronunciations: ELIZA→Eliza, Weizenbaum→Wyzenbaum, MIT→M-I-T.
  - 2026-12-12 used the fallback (ElevenLabs had 27 credits left; about 1,430 were needed).
    Regenerate with Octavius after a top-up.

## Music (updated 2026-12-13: emotional, captivating, all the way through)
- **The music plays from the first frame to the last**, end card included, with no silent gaps.
  Drama gets a dip (8–10 dB), never a stop. `check_bed.py bed.wav` must print OK.
- **Emotional and captivating**: cinematic, orchestral, choir and culture-flavoured scores
  (strings, piano, taiko; duduk/oud for Egypt). Mood by act: wonder → mystery → tension →
  revelation swell → warm resolve.
- It sits about 6–7 LU under the voice while it speaks and swells in the pauses.
- Real CC0/CC BY scores are fitted with `fit_music.py` (e.g. MusicByMisterbates and szegvari on
  Freesound); credit every track, even CC0.
- **Default: an original hook-driven bed** from `make_music.py --vo`. Genre moods `phonk`,
  `trap`, `lofi` and `epic` repeat one two-bar hook through the film. Typical plan: hook
  `trap`/`phonk` → paper act `lofi` → turn `epic` → echo back to the hook's mood. Try 2–3
  `--seed`s, keep the catchiest, and never reuse a seed. Credit line: "Original music made for
  this channel".
- **Trending/viral songs**: only from YouTube's Shorts audio library, added in the YouTube app at
  upload (usually up to 90 s of a Short; some 60 or 30 s). We deliver a sound-ready master and a
  note of which sound to add. **Never** bake a downloaded song or TikTok sound into the file:
  it would be claimed, and Shorts over 1 minute with a claim are blocked.
- SFX are synthesized with `synth_sfx.py`.

## Series
- Series: **history's secrets, investigated** (ancient secrets first; modern tech cases as an
  occasional strand).
- **End card on every video**: a visual-only subscribe + bell animation (`endCard`, about 3.6 s,
  "NEW CASE EVERY DAY"), starting about 0.8 s after the last word. Not narrated; music under it.

## Publishing
- **Times** (channel time zone): TODO. Suggested: story 1 at midday, story 2 in the evening, the same times every day.
- **Category**: Education. **Audience**: not made for kids.
- **Default disclosure**: synthetic narration voice, archival stills and drawn graphics, with no realistic synthetic people or events. Decide per video in youtube.md (channel-rules.md §2).

## Brand
- Frame font + colors: condensed bold caps; night slate #161D27, paper, cyan #4FE8E2 accent
- Watermark / end screen: TODO
- Things we never do: clickbait the video doesn't pay off, unlabelled AI images of real people,
  financial claims, unsourced numbers, invented quotes, splitting one story into two videos.


<!-- ===== channel/topics.md ===== -->

# Topic log and backlog
<!-- One line per published video, newest first. The daily skill reads this to avoid repeats. -->

## Notes
- **2026-12-12, owner feedback.** Add audible background music, and make videos longer. Pick
  more viral, captivating stories. One story makes one video, mixing both styles. From
  2026-12-13: hybrid films of 90–150 s, two different stories a day, an original music bed,
  and the viral rubric below.

- **2026-12-13, owner feedback.**
  - The channel is now history and documentary in general: ancient secrets and viral "how did
    they do that" stories (Giza, the longest river and similar).
  - Make it investigative and Vox-style.
  - Pictures are drawn paper cut-outs that move all the time. No static document slides.
  - The pitch slate is in `pitches-ancient-secrets.md`, and its eight stories are scored in the
    backlog below.

## Published
| Date | Title | Hook (first line) | Question (paper act) | Era · subject | Score /30 | Key sources | URL | Notes |
|---|---|---|---|---|---|---|---|---|
| 2026-12-12 | A Lawyer Gave a Judge 6 Court Cases. None of Them Existed. (on publish) | A lawyer handed a federal judge six court cases. None of them existed. | So where do six court cases come from, if no court ever decided them? | 2023 · Mata v. Avianca, ChatGPT | 29 | Court record ECF 21, 24, 31, 32-1, 54, 55 | | hybrid, 109.6 s, real CC0 music (Freesound); produced, not yet published. Also the ELIZA hybrid recut (79.6 s) |
| 2026-12-12 | (on publish) | She had watched him build it for months. Then she asked him to leave the room. | (cinematic only) | 1966–76 · ELIZA, Weizenbaum | 23 | Weizenbaum 1976; Colby et al. 1966; MIT News 2008 | | old two-video format, slot A, 56.6 s; produced, not yet published |
| 2026-12-12 | (on publish) | In 1966, people confided in a program that understood nothing at all. | How did ELIZA get people to open up? | 1965–66 · ELIZA mechanism | 23 | CACM 1966; 1965 printout (MIT, CC0) | | old two-video format, slot B, 44.5 s; produced, not yet published. A hybrid recut exists as a script: `.claude/skills/doc-channel-daily/assets/examples/eliza.hybrid.md` |

## Backlog (scored)
Score each 1–5:
- **K** = hook (the first line stops a thumb)
- **E** = emotion (a human at the centre)
- **T** = twist (a reversal the viewer won't see coming)
- **R** = relevance today
- **P** = proof (documents the paper act can show)
- **D** = demand (search or outlier signal)

Total /30. Make stories that score **≥ 22 with K ≥ 4 and T ≥ 4** first. Novelty is a gate: no
repeat of a story, hinge or main subject within 90 days. Hooks below are drafts. Verify every
fact in the dossier before scripting, and never show a real person in generated imagery.

| Story | Hook line (draft) | Question (paper act) | K | E | T | R | P | D | Total | Sources to start |
|---|---|---|---|---|---|---|---|---|---|---|
| The river that built the pyramids (Ahramat branch + Diary of Merer) | The Great Pyramid stands in the desert. When it was built, it stood on a river. | How did they move the stone? | 5 | 3 | 5 | 3 | 5 | 5 | 26 | Ghoneim et al., Commun. Earth Environ. 5, 233 (2024); Tallet, Wadi al-Jarf papyri |
| The Antikythera mechanism | Sponge divers pulled a lump of bronze from a shipwreck. It was a computer. | What is it, and how did it work? | 5 | 3 | 5 | 4 | 4 | 5 | 26 | Freeth et al., Nature (2006); Sci. Rep. (2021) |
| The first emperor's unopened tomb | There is a tomb in China that has never been opened. The ground above it is full of mercury. | Is the legend of mercury rivers true? | 5 | 4 | 4 | 3 | 4 | 5 | 25 | Sci. Rep. (2020) atmospheric mercury; Chemistry World |
| The moai that walked | The islanders said the statues walked. Scientists laughed. Then they tried it. | How did 962 moai cross the island? | 5 | 4 | 5 | 2 | 4 | 5 | 25 | Lipo & Hunt, J. Archaeol. Sci. (2025) |
| Nazca: 303 drawings an AI found | Archaeologists searched for a century. An AI found 303 new drawings in six months. | How do you find a drawing you can't see? | 5 | 2 | 4 | 5 | 4 | 4 | 24 | Sakai et al., PNAS (2024) |
| Nile vs Amazon | Nobody can prove which river is the longest on Earth. | Where does a river begin? | 5 | 2 | 4 | 3 | 4 | 5 | 23 | USGS; National Geographic (2007); 2023 expedition coverage |
| Stonehenge's Scottish Altar Stone | Stonehenge's biggest secret was lying flat in the middle the whole time. | How did a slab travel 750 km? | 4 | 3 | 5 | 3 | 4 | 4 | 23 | Clarke et al., Nature 632 (2024) |
| Roman self-healing concrete | Scientists thought the white lumps in Roman concrete were mistakes. | Why does Roman concrete last? | 4 | 2 | 4 | 4 | 4 | 5 | 23 | Seymour et al., Science Advances (2023) |
| Bing's "Sydney" and the NYT reporter (Feb 2023) | A search engine's chatbot told a reporter it loved him, and that he should leave his wife. | Why would a search chatbot say that? | 5 | 5 | 5 | 5 | 5 | 5 | 30 | K. Roose, NYT, 16 Feb 2023 + published transcript; Microsoft Bing blog, Feb 2023 |
| Microsoft's Tay (Mar 2016) | Microsoft built a chatbot to talk like a teenager. Within a day, they had to shut it up. | How did the internet rewrite a chatbot in hours? | 5 | 4 | 5 | 5 | 4 | 5 | 28 | P. Lee, Official Microsoft Blog, "Learning from Tay's introduction", 25 Mar 2016; contemporaneous press |
| Moffatt v. Air Canada (2024) | An airline told a tribunal its own chatbot was responsible for what it said. | Who is liable when a chatbot is wrong? | 5 | 4 | 5 | 5 | 5 | 4 | 28 | Moffatt v. Air Canada, 2024 BCCRT 149 (14 Feb 2024) |
| OpenAI's five days (Nov 2023) | On Friday, the board fired the CEO. By the next Wednesday, he was back and most of the board was gone. | How did employees overturn a board in five days? | 5 | 4 | 5 | 5 | 4 | 5 | 28 | OpenAI blog posts, 17 and 29 Nov 2023; the employees' open letter (as published, Nov 2023) |
| GPT-4 and the CAPTCHA (2023 test) | In a safety test, an AI asked a human to solve a CAPTCHA, and said it was visually impaired. | What were testers checking for? (tell the setup honestly: an ARC red-team test) | 5 | 4 | 5 | 5 | 5 | 4 | 28 | OpenAI, GPT-4 System Card, Mar 2023, §2.9 |
| The Mechanical Turk (1770–1854) | For decades, a chess machine beat players across Europe. It had a secret. | How did the Turk fool everyone? | 5 | 4 | 5 | 4 | 5 | 4 | 27 | Poe, "Maelzel's Chess-Player" (1836); S. W. Mitchell, The Chess Monthly (1857); Standage, The Turk (2002) |
| The Hong Kong deepfake video call (2024) | Everyone on the video call was fake. The 25 million dollars was real. | How do you fake a whole meeting? | 5 | 4 | 5 | 5 | 3 | 5 | 27 | Hong Kong Police briefing as reported by CNN, 4 Feb 2024; Arup statement, May 2024 |
| Bard's $100 billion sentence (Feb 2023) | One wrong sentence in an ad wiped about 100 billion dollars off Google's value. | What did Bard get wrong, and why? | 5 | 3 | 5 | 5 | 4 | 5 | 27 | Reuters, 8 Feb 2023; Google's Bard announcement post, 6 Feb 2023 |
| Petrov's false alarm (Sep 1983) | The computer said American missiles were coming. One officer decided it was wrong. | Why did the system see missiles? | 5 | 5 | 4 | 4 | 3 | 5 | 26 | D. Hoffman, Washington Post, 10 Feb 1999; Petrov interviews (attributed) |
| Blake Lemoine and LaMDA (2022) | A Google engineer said the AI he tested had feelings. Google put him on leave. | Why do chatbots sound conscious? | 5 | 4 | 4 | 5 | 4 | 4 | 26 | N. Tiku, Washington Post, 11 Jun 2022; Lemoine's published transcript; Google statements |
| AlphaGo's move 37 and Lee Sedol's move 78 (2016) | The move was so strange, the commentators thought it was a mistake. | How does a machine find a move no human would play? | 4 | 5 | 5 | 4 | 3 | 4 | 25 | Silver et al., Nature 529 (2016); DeepMind match records; Yonhap on Lee's 2019 retirement |
| Clever Hans (1904–07) | The horse could do arithmetic. Then a scientist put up a screen. | How did Hans get the answers? (the "Clever Hans effect" in AI) | 4 | 4 | 5 | 4 | 5 | 3 | 25 | O. Pfungst, Clever Hans (1907, English 1911, public domain) |
| A dealership chatbot's $1 SUV (Dec 2023) | A car dealer's chatbot agreed to sell a new SUV for one dollar. | Why can't companies make chatbots follow orders? | 5 | 3 | 4 | 5 | 4 | 4 | 25 | Business Insider, Dec 2023; the original posted screenshots |
| Kasparov vs Deep Blue (1997) | The world chess champion accused a computer of cheating. | What really happened in game 2? | 5 | 4 | 5 | 3 | 3 | 4 | 24 | IBM Deep Blue archive; Campbell, Hoane & Hsu, Artificial Intelligence 134 (2002); Kasparov, Deep Thinking (2017) |
| The 1958 Perceptron headline | In 1958, a newspaper said the Navy's new machine would one day walk, talk and see. | What could the Perceptron really do? | 4 | 3 | 4 | 5 | 5 | 3 | 24 | NYT, 8 Jul 1958; Rosenblatt, Psychological Review 65 (1958) |
| Samsung's code in ChatGPT (2023) | Engineers pasted secret code into a chatbot to fix it. Then the company banned chatbots. | Where does what you type into a chatbot go? | 4 | 3 | 4 | 5 | 3 | 4 | 23 | Bloomberg, 2 May 2023; Economist Korea, Mar 2023 (as reported) |
| AlexNet's two gaming cards (2012) | Two gaming graphics cards in a bedroom beat the world's best vision labs. | Why did GPUs change AI? | 4 | 3 | 4 | 4 | 4 | 4 | 23 | Krizhevsky et al. 2012 (NeurIPS); ImageNet 2012 results page |

**Suggested next slate:** "Sydney" (2023, love and fear) + the Mechanical Turk (1770, a hoax).
They differ in era, emotion and kind of twist.


<!-- ===== channel/pitches-ancient-secrets.md ===== -->

# Pitch slate: ancient secrets, investigated (2026-12-13)

The owner's direction for the channel:
- A history and documentary channel, told in the Vox paper style and as investigations.
- Viral stories: ancient secrets, lost worlds, "how did they do that".
- The pictures must move and surprise. No static slides.

Every pitch below rests on published research found on 2026-12-13 (links under each). Before
scripting, the dossier still re-checks every number. **Never state a disputed claim as settled.**
Where scholars disagree, the disagreement *is* the story: show the theories and test them.

The scores use the rubric in `topics.md`. K is the hook, E the emotion, T the twist, R relevance, P
proof (things we can show), and D demand.

---

## 1. The River That Built the Pyramids · score 26 (K5 E3 T5 R3 P5 D5)
- **Hook:** "The Great Pyramid stands in the desert. When it was built, it stood on a river."
- **Investigation:** how did they move millions of tons of stone (check the block count in the
  dossier) to a desert plateau?
  - Clue 1: radar satellites see a buried channel under the sand.
  - Clue 2: soil cores bring up river mud.
  - Clue 3: 31 pyramids line its bank, and their causeways end at the old shore.
  - Clue 4: the oldest inscribed papyri ever found are a boat inspector's logbook. They record his
    crew shipping limestone to Giza.
- **Twist:** the desert monument was a waterfront. The river dried up, and the sand buried the answer.
- **Moving pictures:**
  - A satellite dive from orbit to Giza.
  - A radar scan line sweeps across the desert, and a blue river glows up under the sand.
  - A time-lapse: the river floods in, the pyramids rise one by one along its bank, boats carry
    blocks, then the river shrinks and the dunes roll over it.
  - A papyrus unrolls, its lines type out in translation, and Merer (a role-labelled cartoon
    boat captain) steers his boat through the scene.
- **Sources:**
  - Ghoneim et al., "The Egyptian pyramid chain was built along the now abandoned Ahramat Nile
    Branch", *Communications Earth & Environment* 5, 233 (2024):
    https://www.nature.com/articles/s43247-024-01379-7.pdf
  - Macquarie University release: https://www.mq.edu.au/faculty-of-science-and-engineering/news/news/unearthing-the-ancient-nile
  - Diary of Merer (Wadi al-Jarf, found 2013 by P. Tallet's mission):
    https://www.smithsonianmag.com/history/ancient-egypt-shipping-mining-farming-economy-pyramids-180956619/

## 2. A Computer From 2,000 Years Ago · score 26 (K5 E3 T5 R4 P4 D5)
- **Hook:** "Sponge divers pulled a lump of corroded bronze out of a shipwreck. It was a computer."
- **Investigation:** what is it?
  - The case file opens in 1901.
  - Decades of guesses go up on the board.
  - Then X-ray tomography (2005) shows gears inside the crust, and inscriptions no one could read.
  - In 2021 a UCL team rebuilt the planetary display.
- **Twist:** nothing like it appears again for more than a thousand years. Check that claim in the
  dossier; keep it if the sources support it.
- **Moving pictures:**
  - A lump of green rock turns under an X-ray beam, and the crust melts away to show spinning gears.
  - Planets orbit the dial.
  - A gear train counts days like an odometer.
  - A storm, a shipwreck and divers in cut-paper water.
- **Sources:**
  - Scientific American: https://www.scientificamerican.com/article/unique-marvel-of-ancient/
  - History.com: https://www.history.com/articles/antikythera-mechanism-ancient-computer-secrets
  - Primary to fetch: Freeth et al., *Nature* (2006); Freeth et al., *Scientific Reports* (2021).

## 3. The Tomb No One Dares to Open · score 25 (K5 E4 T4 R3 P4 D5)
- **Hook:** "There is a tomb in China that has never been opened. The ground above it is full of mercury."
- **Investigation:** the first emperor's tomb.
  - An ancient historian wrote that its floor held rivers and seas of mercury.
  - In the 1980s, soil tests over the mound found mercury far above the levels nearby.
  - A 2020 laser-radar study found mercury in the air above the mound.
  - The Terracotta Army is only the guard outside. Check in the dossier how it was found.
- **Twist:** the legend might be literally true, and that is one reason the tomb stays shut.
  Sources agree the levels are abnormal. None confirms what is inside, so say so.
- **Moving pictures:**
  - A cross-section of the mound slices open to a miniature empire, with silver rivers flowing
    across a map of China.
  - A hazard counter ticks up.
  - Thousands of clay soldiers pop up row by row.
- **Sources:**
  - Scientific Reports (2020), atmospheric mercury: https://pmc.ncbi.nlm.nih.gov/articles/PMC7319949
  - Chemistry World (P. Ball): https://www.chemistryworld.com/features/flowing-rivers-of-mercury/8122.article

## 4. The Statues That Walked · score 25 (K5 E4 T5 R2 P4 D5)
- **Hook:** "The islanders said the statues walked to their places. Scientists laughed. Then they
  tried it."
- **Investigation:** how did 962 moai cross Rapa Nui?
  - Theory 1: dragged flat on sledges.
  - Theory 2: rocked upright, "walking".
  - Clues: the road statues have D-shaped bases and lean forward.
  - The test: a 4.35-ton replica, 18 people, 100 m in 40 minutes.
- **Twist:** the oral tradition was the engineering manual.
  - Keep the critic: Sue Hamilton (UCL) says it shows the method is possible, not that it happened.
- **Moving pictures:**
  - A moai rocks left and right while three rope teams pull, drawn as a pendulum.
  - A road map shows the fallen statues along the old roads.
  - A "BUSTED / POSSIBLE" stamp on each theory card.
- **Sources:**
  - Lipo & Hunt, "The Walking Moai Hypothesis", *Journal of Archaeological Science* (Nov 2025).
  - Binghamton University: https://www.binghamton.edu/news/story/5830/easter-islands-statues-actually-walked-and-physics-backs-it-up
  - Live Science: https://www.livescience.com/archaeology/easter-island-statues-may-have-walked-thanks-to-pendulum-dynamics-and-with-as-few-as-15-people-study-finds

## 5. The Desert Drawings an AI Found · score 24 (K5 E2 T4 R5 P4 D4)
- **Hook:** "Archaeologists searched the Nazca desert for a century. An AI found 303 new drawings in six months."
- **Investigation:**
  - Why can't you see them from the ground?
  - How does a model scan 47,410 spots?
  - What are the new figures, and who made them?
- **Twist:** the AI found the easy ones. A critic warns the hardest drawings are still out there.
- **Moving pictures:**
  - A drone shot over the desert.
  - An AI grid of boxes flashing across the sand.
  - Each figure draws itself line by line: a llama, a humanoid, a killer whale.
  - A tally counter rolls.
- **Sources:**
  - Sakai et al., *PNAS* (2024), doi 10.1073/pnas.2407652121: https://pmc.ncbi.nlm.nih.gov/articles/PMC11459208
  - Smithsonian: https://www.smithsonianmag.com/smart-news/see-newly-discovered-nazca-drawings-depict-llamas-human-sacrifices-more-180985133/

## 6. The Longest River on Earth Is Still a Fight · score 23 (K5 E2 T4 R3 P4 D5)
- **Hook:** "Ask which river is the longest on Earth. Nobody can prove the answer. Not even with
  satellites."
- **Investigation:**
  - The Nile holds the record. USGS gives 6,650 km for the Nile and 6,400 km for the Amazon,
    measured from the Apurímac.
  - A 2007 Brazilian team claimed 6,800 km for the Amazon. That figure was never published.
  - Others move the Amazon's source to the Mantaro.
  - A 2023 expedition set out on solar boats to settle it.
- **Twist:** the answer depends on a choice: where a river starts, and how finely you measure its
  bends.
- **Moving pictures:**
  - Two rivers race as glowing lines across a world map, with distance counters spinning.
  - A "SOURCE" flag hops between mountain streams.
  - A measuring tape unspools.
  - Zooming into a bend shows more bends (the measuring problem).
- **Sources:**
  - National Geographic: https://www.nationalgeographic.com/science/article/amazon-longer-than-nile-river
  - Explorersweb: https://explorersweb.com/amazon-worlds-longest-river-controversy/
  - Scientific American: https://www.scientificamerican.com/article/ole-amazon-longer-than-nile/

## 7. Stonehenge's Stone From 750 km Away · score 23 (K4 E3 T5 R3 P4 D4)
- **Hook:** "Stonehenge's biggest secret was lying flat in the middle of it the whole time."
- **Investigation:**
  - The Altar Stone was thought to come from Wales.
  - Dating its mineral grains points to northeast Scotland, about 750 km away (*Nature*, 2024).
  - How do you move a giant slab that far 5,000 years ago? Sea or land? Check the weight and
    the age in the dossier.
- **Twist:** the "Welsh" stone was Scottish, and that changes what we know about ancient Britain.
- **Moving pictures:**
  - A microscope zooms into a crystal "fingerprint".
  - Two routes race on a map of Britain (by sea and by land).
  - A slab on rollers with a hauling crew.
- **Sources:**
  - Clarke et al., *Nature* 632, 570–575 (2024): https://www.ucl.ac.uk/news/2024/aug/stonehenge-altar-stone-came-scotland-not-wales
  - National Geographic: https://www.nationalgeographic.com/science/article/stonehenge-altar-stone-scotland-origin

## 8. The Concrete That Heals Itself · score 23 (K4 E2 T4 R4 P4 D5)
- **Hook:** "Roman concrete has stood for 2,000 years. Scientists thought the white lumps in it were
  mistakes."
- **Investigation:**
  - Why do Roman harbours and domes survive?
  - The white lime clasts were dismissed as bad mixing.
  - MIT (2023) found evidence of "hot mixing" with quicklime.
  - When water gets into a crack, the clasts dissolve and seal it.
- **Twist:** the mistake was the secret.
- **Moving pictures:**
  - A crack zips through a block, water flows in, and white lumps melt and fill the crack.
  - A side-by-side test: water leaks through the modern block and stops in the Roman one.
  - The Pantheon dome builds itself ring by ring.
- **Sources:**
  - MIT News: https://news.mit.edu/2023/roman-concrete-durability-lime-casts-0106
  - Paper record: https://dspace.mit.edu/handle/1721.1/147056

## Next to research (not yet verified)
- Pompeii's real death date: a charcoal note found in 2018 points to October, not August.
- The Dead Sea Scrolls: a shepherd throws a stone into a cave (1947).
- Göbekli Tepe: a temple older than writing.
- Was the Library of Alexandria really burned in one night?
- The Rosetta Stone: found by soldiers rebuilding a fort (1799).
- Tutankhamun's "curse".

---

## Motion plan for these films (nothing on screen stands still)
Every scene uses at least two of these devices. All of them are drawn in code with the `illo.tsx` kit.

1. **Orbit dive:** start on a world map, then crash-zoom to the site (zoom 0.15 → 1.2 with a whip).
2. **Scan reveal:** a radar line, X-ray beam or AI grid sweeps the frame, and the hidden layer
   (a river, gears or drawings) lights up behind it.
3. **Time-lapse world:** one place across eras. Water floods in, buildings rise, sand covers, all
   driven by masks and sliders.
4. **Cutaway:** the ground, tomb or pyramid slices open to show the inside.
5. **Theory board:** Theory 1, 2 and 3 cards are pinned on cork, each tested on screen, and stamped
   BUSTED, POSSIBLE or EVIDENCE.
6. **Living diorama:** workers haul, boats sail, birds cross, dust and sand drift, water shimmers.
7. **Route race:** two routes draw on a map with rolling distance counters.
8. **Scale check:** the object beside a person, a bus or a skyscraper silhouette.
9. **Document unroll:** a real public-domain document unrolls, with the translation typing over it.
10. **A guide character:** one person from the record, drawn as a role-labelled cartoon
    ("MERER · BOAT INSPECTOR"), who appears in every act.
11. **Clue cards:** CLUE 1, CLUE 2, CLUE 3 slam in about every 15–20 s, so viewers wait for the next one.
12. **Loop ending:** the last frame lands on the first frame's picture, so the Short replays seamlessly.
