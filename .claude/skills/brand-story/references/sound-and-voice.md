# Sound and voice

## Music: real recordings only

Choose by where the brand is from, what it feels like, and how fast the cuts should be (95 to 130 beats a minute suits this style).
Played instruments beat anything that sounds like a phone advert. You can't hear the track, so choose from its tags, instruments and description, check
the measured beat, and tell the user you chose it that way.

| Source | Licence | How |
|---|---|---|
| Audionautix (Jason Shaw) | CC BY 4.0 | `find_sound.py` finds and downloads |
| Incompetech (Kevin MacLeod) | CC BY 4.0 | `find_sound.py` finds and downloads. Many use sampled instruments |
| ccMixter | Varies by track | `find_sound.py` finds it. **The user** must download it from its page: the site blocks automatic downloads |
| Openverse | Varies by track | `find_sound.py` tries it. It is often rate-limited, so try later or search openverse.org |
| Pixabay | Pixabay licence, free for commercial use | Blocks automatic access. Ask the user to download it and send the file |
| The brand's or user's own track | Theirs | Put it in `audio/src/` |

Pixabay is a good choice for Afrobeats, highlife and other styles the others lack. Give the user the exact words to search.

**Licences.** CC0 and CC BY are fine for a brand. Never use NC (no commercial use), ND (no changes, and cutting it to length
is a change) or SA (would bind the client's film). Open the track's own page and check. "Public domain" labels on archive.org are often wrong
for commercial albums. If a site blocks you, don't work around it: use another source or ask the user.

CC BY needs the credit in the post text, for example: *Music: "Acoustic Shuffle" by Jason Shaw (audionautix.com), CC BY 4.0.*

## Effects

`assets/sfx/`: bell, bubbles, card, chop, crunch, impact, paper, pencil, pop, pour, set_down, shop_bell, slice, snap, splash, thump,
twang, whip, whoosh, whoosh_big, wood_tick. All are CC0 studio recordings (see `CREDITS.md` there). Need another?
`find_sound.py sfx "scissors"`.

- Choose by material: paper for a stationer, glass for a drink, cloth for fashion.
- Loud for the idea's big moment, quiet for the rest. The cut that reveals the idea is the loudest thing in the film.
- Drop the music just before the big moment and just before the loop. Silence makes the next hit feel bigger.

## Voice

`voice.py` uses Kokoro, a free narrator that runs here and is licensed for client work. The first run downloads the voice model.

| Voice | Sounds like |
|---|---|
| `bf_emma` | British woman, warm and steady |
| `bm_george` | British man, documentary |
| `af_heart` | American woman, friendly |
| `am_michael` | American man, relaxed |

`--audition` makes the first line in several voices, to send to the user. There is **no Nigerian or other African accent**. For a brand where that
matters, say so and offer: the user or the client records the lines on a phone (save them in `audio/src/` and give each line `"file":"audio/src/line1.m4a"`; `voice.py` cleans and levels them), or a
paid voice, if they ask and agree the cost. Never copy a real person's voice without their consent.

**Names.** The narrator guesses at names. Respell it in `say` ("say-loon", "oh-LEH-koo") and put the real spelling in `show`. You
can't hear the result, so always ask the user to check it, and offer to change it.

**ElevenLabs:** free-plan audio isn't licensed for commercial use, so don't put it in a client's film.

## The mix

`mix.py` lowers the music under the voice, masters to −14 LUFS and prints how clearly each line stands out. Under 8 dB is buried: lower
`music_gain`, move the line, or drop the effect sitting on it. With no voice, −12 to −14 LUFS is right (the reference is −12.5).
