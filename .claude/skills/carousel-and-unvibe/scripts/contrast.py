#!/usr/bin/env python3
"""WCAG 2.x contrast checker. Calculate it; never eyeball it.

Usage:
  python3 contrast.py FG BG [FG BG ...]        # pairs of hex colours
  python3 contrast.py --pick BG [BG ...]       # best of white / near-black per ground

Thresholds: 4.5:1 body text, 3:1 large text (>=24px, or >=18.66px bold;
on carousel slides only text over 100px) and UI parts / focus rings.
"""
import sys


def _lin(c):
    c = c / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def luminance(hex_colour):
    h = hex_colour.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    if len(h) != 6:
        raise ValueError(f"not a hex colour: {hex_colour}")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return 0.2126 * _lin(r) + 0.7152 * _lin(g) + 0.0722 * _lin(b)


def ratio(fg, bg):
    a, b = sorted((luminance(fg), luminance(bg)), reverse=True)
    return (a + 0.05) / (b + 0.05)


def verdict(r):
    if r >= 7:
        return "AAA"
    if r >= 4.5:
        return "AA body"
    if r >= 3:
        return "large text / UI only"
    return "FAIL"


def main(args):
    if not args:
        print(__doc__)
        return 1
    if args[0] == "--pick":
        for bg in args[1:]:
            w, k = ratio("#FFFFFF", bg), ratio("#111111", bg)
            best, r = ("#FFFFFF", w) if w >= k else ("#111111", k)
            flag = "" if r >= 4.5 else "  <- neither passes 4.5:1, change the ground"
            print(f"ground {bg}: white {w:.2f}:1, near-black {k:.2f}:1 -> use {best} ({r:.2f}:1){flag}")
        return 0
    if len(args) % 2:
        print("give colours in FG BG pairs")
        return 1
    worst = 99.0
    for fg, bg in zip(args[::2], args[1::2]):
        r = ratio(fg, bg)
        worst = min(worst, r)
        print(f"{fg} on {bg}: {r:.2f}:1  {verdict(r)}")
    return 0 if worst >= 4.5 else 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
