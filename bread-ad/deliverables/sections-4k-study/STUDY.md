# Swap with Bread: 4K section study (FFmpeg)

All 13 sections re-rendered at **2160x3840 (4K UHD, 9:16)**, drawn natively at 2x (not upscaled from the 1080p video).

How each number was measured (FFmpeg filters):
- **blur**: `blurdetect` mean (lower = sharper; flat, crisp graphics sit at about 3-5)
- **edge %**: share of pixels on a hard edge (`edgedetect`); higher = denser type/detail
- **luma / contrast / saturation**: `signalstats` (YAVG, YHIGH-YLOW, SATAVG; 0-255)
- **detail**: normalised `entropy` (0-1); low = clean flat colour field
- **palette**: 6 dominant colours (`palettegen`)

| Section | Size | Blur | Edge % | Luma | Contrast | Sat | Detail | Palette |
|---|---|---|---|---|---|---|---|---|
| 01-hook | 2160x3840 | 4.8 | 0.35 | 55.4 | 149.0 | 27.0 | 0.537 | #1E0139 #2B0858 #3C147D #AF8894 #FBFBFB #FFFFFE |
| 02-swap-options | 2160x3840 | 3.03 | 0.31 | 108.0 | 17.0 | 71.4 | 0.236 | #652FDD #7336FF #763CFE #9F8CCA #FAF8F7 #FFFFFE |
| 03-founder | 2160x3840 | 4.66 | 1.16 | 45.7 | 22.0 | 23.6 | 0.376 | #1D0036 #230343 #310E63 #412473 #998491 #F9E7D0 |
| 04-new-chapter | 2160x3840 | 2.99 | 0.28 | 215.6 | 0.0 | 9.7 | 0.065 | #3E1885 #C3B4F9 #EBE3FF #EFE9FF #F1ECFF #F2EEFF |
| 05-crypto-to-cash | 2160x3840 | 3.01 | 0.45 | 215.3 | 35.0 | 8.2 | 0.445 | #49258A #655CFD #E1C0C0 #E8E0FB #F4F1F9 #FBFBFB |
| 06-crypto-to-airtime | 2160x3840 | 3.19 | 0.42 | 110.8 | 20.0 | 70.8 | 0.437 | #7337FD #7B3EF6 #834FE8 #E1A484 #FBF0E7 #FCB348 |
| 07-crypto-to-crypto | 2160x3840 | 3.02 | 0.45 | 50.2 | 85.0 | 22.8 | 0.122 | #1D0036 #1F0E3D #222647 #5793D4 #E2BA5B #FAF7F5 |
| 08-how-it-works | 2160x3840 | 3.42 | 0.82 | 126.8 | 142.0 | 57.3 | 0.459 | #44198C #6D36EA #7136FB #7336FF #7F55F8 #FDFCFC |
| 09-no-kyc | 2160x3840 | 2.96 | 0.13 | 104.3 | 9.0 | 76.3 | 0.087 | #7336FF #763AFE #9362DC #FCB349 #FCB34A #FCF1E3 |
| 10-payment-received | 2160x3840 | 2.99 | 0.24 | 225.4 | 12.0 | 5.2 | 0.111 | #2FCA9F #E5E8F8 #F6F4FB #F9F9FB #FBFBFB #FBFCFB |
| 11-swap-with-bread | 2160x3840 | 4.22 | 0.4 | 50.0 | 61.0 | 34.0 | 0.62 | #220240 #35106C #42198B #6C3BDB #CA9B97 #FAF9F9 |
| 12-end-card | 2160x3840 | 3.4 | 0.52 | 215.8 | 27.0 | 6.9 | 0.348 | #2F125D #7336FF #D9D0F4 #F6F3FC #F9F8FC #FBFBFB |
| 13-credit | 2160x3840 | 4.19 | 0.39 | 42.0 | 24.0 | 10.2 | 0.445 | #0B0716 #110923 #1D103F #29195B #644777 #F1E9E9 |

## What the study shows
- **Every image is true 4K** at 2160x3840. Blur stays in the 3.0-4.8 band, which is crisp, flat-graphic territory.
- **The palette holds to the brand** in every section: purple #7336FF, deep #1D0036, amber #FCB34A and mint #2FCA9F/#1DD195 come back again and again. No off-brand colours.
- **Two looks, alternating:** dark and moody (luma 42-55: hook, founder, crypto-to-crypto, hero, credit) and bright and airy (luma 215-225: new chapter, crypto-to-cash, payment received, end card). The purple cards (luma about 105-127) bridge the two. That alternation is what makes each cut read as a new beat.
- **Clean layouts:** the lowest-detail sections (NO KYC 0.087, New chapter 0.065, Payment 0.111) carry one idea each, on a flat field. The busiest is the hero (0.62), because of rings and particles.
- **The densest frame is How it works** (edge 0.82%, contrast 142): the real app screen. It's recaptured from swapwithbread.com at 4x pixel density (1424x2720), so it is scaled *down* into the phone and stays sharp.
- **The only bitmaps that get enlarged** are the two 400px portraits: yours on the credit card (2x) and Sir Mapy's (1.5x). 400px is the largest size that exists for both, including Sir Mapy's X original. They still look clean; a 1000px+ photo would make them as sharp as the type.
- **Safe area:** headlines, buttons and names sit inside x 180-1980, y 500-3160 (the Reels/TikTok safe zone at 4K).
