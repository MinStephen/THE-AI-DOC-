# MoonPay: "How do you get to the moon?" (57 s, 9:16)

An entry for @moonpay's prompt competition (reply and tag @moonpay by Dec 15). Built in the same format as the Chowdeck ad: the first 38.9 s are a Vox-style paper documentary (cream paper, typewriter, highlighter, stamps, on-screen sources). At 38.35 s the paper tears down the middle into MoonPay's purple world ("WEN MOON? RIGHT NOW."). After that come Buy / Sell / Swap / Bitcoin / Ethereum / Solana, "Pay your way", the in-app flow, the end card, and the STEPHEN WISDOM credit.

## Script

**Narrator (documentary part)**
Crypto has its own language. But every dream ends the same way... To the moon. / For years, the hard part wasn't the moon. It was buying the ticket. / Exchanges. Bank wires. Waiting. / Then, in Miami, two founders made a simple bet. / Ivan Soto-Wright and Victor Faramond launched MoonPay. / Pay with a card. Get crypto. Done. / Five hundred and fifty-five million dollars raised. A New York BitLicense. / Today, over thirty million customers. A hundred and eighty countries. / So... let me ask you again. How do you get to the moon?

**Brand voice**
Wen moon? Right now! Buy. Sell. Swap. Bitcoin. Ethereum. Solana. Apple Pay. PayPal. Venmo. Crypto, in a few taps! ... Just MoonPay it!

## Facts and sources

These were checked through news and search results. moonpay.com itself was blocked from the build machine, so the MoonPay pages below were not opened directly.

| On screen | Source |
|---|---|
| Founders Ivan Soto-Wright and Victor Faramond; HQ Miami | [CNBC Disruptor 50](https://www.cnbc.com/id/107048074) |
| Launched 2019 | MoonPay newsroom ([funding round post](https://www.moonpay.com/newsroom/funding-round) refers to its 2019 inception). PitchBook lists the company as founded in 2018. |
| Nov 2021: $555M raised, $3.4B valuation, led by Tiger Global and Coatue | [CoinDesk](https://www.coindesk.com/business/2021/11/22/payments-infrastructure-firm-moonpay-raises-555m-at-a-34b-valuation/), [The Block](https://www.theblock.co/post/124980/moonpay-raise) |
| Jun 2025: New York BitLicense, direct service in all 50 US states | [The Block](https://www.theblock.co/post/356949/moonpay-bitlicense) |
| 30M+ customers, 180 countries, 500+ businesses | MoonPay newsroom, 2026; [The Block on the Meso deal](https://www.theblock.co/post/370805/moonpay-acquires-meso) ("over 30 million customers... nearly 500 companies") |
| 170 crypto assets, 180 countries | [moonpay.com/about-us](https://moonpay.com/about-us) |
| Apple Pay, PayPal, Venmo (region limits apply) | [MoonPay support: supported payment methods](https://support.moonpay.com/customers/docs/all-supported-payment-methods) |

The "old way" checklist (exchange, bank wire, waiting) and the boarding pass are illustrations, not sourced claims.

## Assets and licences
- MoonPay mark: redrawn as simple geometry from the @moonpay avatar (purple #7715F4). The wordmark is set in type, not traced.
- Coin marks (BTC, ETH, SOL) are simplified drawings.
- Fonts: Plus Jakarta Sans, Libre Baskerville and Special Elite (all OFL).
- Music (both CC0, Freesound):
  - "Unpretentious Reveal" by SondreDrakensson (529380), for the documentary part.
  - "Future Bounce Loop 125 BPM" by Cloud-10 (658811), for the brand part.
- SFX (CC0, Freesound):
  - Typewriter's Key (335898), traditional stamp (470710), Sliding Paper Folder (388392), Pen scribble (365516), Typewriter Bell (318687), STICKIT (582469).
  - Coin Dropped (368203), cartoon sparkle (511485), GLEAM chime (351408).
  - From the shared kit: whooshes, pops, clicks and chime.
  - Synthesised: the paper rip, thuds, bells and the riser.
- Voices: Kokoro-82M (Apache-2.0, open weights), run locally. "am_michael" is the narrator and "af_bella" the brand voice. ElevenLabs (Arinze and Ifeoma, as in the Chowdeck ad) could not be used because the account had 27 credits left and the script needs about 660. To swap them in later, top up ElevenLabs, regenerate the lines in `research/vo/` under the same names, and re-run `scripts/audio.py`.

## Rebuild
```
npm ci
python3 scripts/audio.py && ffmpeg -y -i out/mix_raw.wav -af loudnorm=I=-14:TP=-1.0:LRA=11 -ar 48000 public/audio/mix.wav
npx remotion render MoonPayAd out/moonpay-ad.mp4 --codec h264 --audio-codec aac --crf 16
```
`research/` (voice clips, music, SFX) is gitignored, like in chowdeck-ad.

## Posting it (deadline: Dec 15)
1. Reply to the competition post, tag **@moonpay**, and attach the video natively. Don't link it.
2. Caption options:
   - "Wen moon? Right now. 🌕 A 57-second documentary on the easiest ticket to the moon, made with AI (Claude + Remotion). @moonpay"
   - "Crypto has its own language. GM. HODL. WAGMI. But how do you actually get to the moon? 👇 @moonpay"
3. Quote-post it from your own timeline as well, so it gets reach beyond the reply thread.
4. The "GM / HODL / WAGMI / Wen moon?" open is the comment bait. Ask "What was your first crypto buy? 👇".
5. For a short cut for TikTok and Reels (tear → WEN MOON → end card, about 19 s), render frames 1149–1710 (`--frames=1149-1709`).
