# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""InterLink — The Human Network: bespoke score.

    MOTION_REEL_SKILL=<skill> uv run interlink-itlg/audio/score.py

128 BPM, 4/4, 128 beats = 60.0 s, A minor, i-VI-III-VII (Am F C G). Sleek tech-house.
  intro   b0-16    filtered pad + soft kick + 16th arp (the hook counters, the logo)
  main A  b16-64   full groove: kick, clap, hats, offbeat bass, stabs (the six utilities)
  lift    b64-92   + open hats, brighter arp (the sectors)
  break   b92-96   drums out, pad + rising arp (recap: "one human network")
  main C  b96-120  full groove + lead motif (the $ITLG act)
  end     b120-128 final chord rings out under the end card
Writes audio/music.wav and beats.json (grid measured on the drum stem).
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf


def _skill_dir():
    if os.environ.get("MOTION_REEL_SKILL"):
        return Path(os.environ["MOTION_REEL_SKILL"])
    found = sorted((Path.home() / ".claude/plugins").glob("**/skills/motion-reel/scripts/dsp.py"))
    if found:
        return found[-1].parent.parent
    sys.exit("set MOTION_REEL_SKILL to the folder holding the motion-reel SKILL.md")


sys.path.insert(0, str(_skill_dir() / "scripts"))
from dsp import *  # noqa: E402,F403

HERE = Path(__file__).resolve().parent
FILM = HERE.parent
BPM = 128
BEAT = 60 / BPM
NB = 128
DUR = NB * BEAT
N = int(SR * DUR)
seed(20261214)

# i VI III VII in A minor: (pad voicing, bass root)
LOOP = [
    (["A3", "C4", "E4", "B4"], "A1"),
    (["F3", "A3", "C4", "E4"], "F1"),
    (["C4", "E4", "G4", "D5"], "C2"),
    (["G3", "B3", "D4", "A4"], "G1"),
]


def chord_at(b):
    return LOOP[int(b // 4) % 4]


def up(note, k=1):
    return note[:-1] + str(int(note[-1]) + k)


def main():
    drums, bass, music, arp, lead = (Bus(DUR, BPM) for _ in range(5))

    def sec(b):
        if b < 16:
            return "intro"
        if b < 64:
            return "A"
        if b < 92:
            return "lift"
        if b < 96:
            return "break"
        if b < 120:
            return "C"
        return "end"

    # ---- drums
    for b in range(NB):
        s = sec(b)
        if s == "intro":
            drums.add(kick(soft=True), b, 0.55)
            if b >= 8:
                drums.add(hat(), b + 0.5, 0.12, pan=0.25)
        elif s in ("A", "lift", "C"):
            drums.add(kick(), b, 1.0)
            if b % 2 == 1:
                drums.add(clap(), b, 0.42, pan=0.05)
            drums.add(hat(), b + 0.5, 0.22, pan=0.25)
            for q in (0.25, 0.75):
                drums.add(hat(), b + q, 0.07 if s == "A" else 0.1, pan=-0.3)
            if s in ("lift", "C"):
                drums.add(hat(open_=True), b + 0.5, 0.08, pan=0.35)
            # a small fill into every 8-beat panel change
            if s == "A" and b % 8 == 7:
                drums.add(clap(tight=True), b + 0.75, 0.25, pan=-0.1)
        elif s == "end" and b == 120:
            drums.add(kick(), b, 1.0)

    # ---- pads: every bar; filtered in the intro and the break, open in the grooves
    for bar in range(NB // 4):
        b = bar * 4
        notes, _ = LOOP[bar % 4]
        s = sec(b)
        if s == "end":
            continue
        L = 4 * BEAT + 0.12
        if s == "intro":
            cut = (500 + 120 * bar, 700 + 140 * bar)
            music.add(pad_chord(notes, L, cut, attack=0.08), b, 0.34)
        elif s == "break":
            music.add(pad_chord(notes, L, (900, 3200), attack=0.05), b, 0.36)
        else:
            music.add(pad_chord(notes, L, 2400 if s == "A" else 3200, attack=0.02), b, 0.2)
    # end chord: Am(add9) rings out
    music.add(pad_chord(["A2", "E3", "A3", "B3", "C4", "E4"], 8 * BEAT, (4200, 1200), attack=0.005, release=1.2), 120, 0.5)

    # ---- bass: offbeat house bass on the root, octave pop on the 'and' of 4
    for b2 in range(NB * 2):
        bt = b2 / 2
        s = sec(bt)
        if s not in ("A", "lift", "C"):
            continue
        root = chord_at(bt)[1]
        if b2 % 2 == 1:
            nt = up(root, 1) if (b2 % 8 == 7) else root
            bass.add(bass_note(nt, BEAT * 0.42, 1000 if s == "A" else 1300), bt, 0.62)
    bass.add(bass_note("A1", BEAT * 3.5, 600), 120, 0.55)

    # ---- offbeat chord stabs in the grooves
    for b in range(NB):
        s = sec(b)
        if s in ("A", "lift", "C") and b % 2 == 0:
            notes, _ = chord_at(b)
            arp.add(pluck([up(n) for n in notes[1:]], 0.18, 2600 if s == "A" else 3600), b + 0.5, 0.16, pan=0.15)

    # ---- 16th arpeggio: intro (dark), lift + break + C (bright)
    pattern = [0, 2, 1, 3, 2, 1, 3, 2]
    for k in range(NB * 4):
        bt = k / 4
        s = sec(bt)
        notes, _ = chord_at(bt)
        tones = [up(n) for n in notes]
        nt = tones[pattern[k % 8]]
        if s == "intro":
            g = 0.06 + 0.06 * (bt / 16)
            arp.add(pluck([nt], 0.14, 900 + 1400 * bt / 16), bt, g, pan=-0.25 if k % 2 else 0.25)
        elif s == "lift":
            arp.add(pluck([nt], 0.16, 3400), bt, 0.085, pan=-0.3 if k % 2 else 0.3)
        elif s == "break":
            p = (bt - 92) / 4
            arp.add(pluck([up(nt) if p > 0.5 else nt], 0.15, 1500 + 4000 * p), bt, 0.08 + 0.08 * p, pan=-0.3 if k % 2 else 0.3)
        elif s == "C":
            arp.add(pluck([nt], 0.15, 3800), bt, 0.07, pan=-0.3 if k % 2 else 0.3)

    # ---- lead motif over the $ITLG act (answers every 2 bars)
    motif = [(0, "E5", 0.9), (1, "A5", 0.45), (1.5, "B5", 0.45), (2, "C6", 0.9), (3.5, "B5", 0.45),
             (4, "A5", 0.9), (5, "G5", 0.45), (5.5, "E5", 0.45), (6, "G5", 1.4)]
    for base in range(96, 120, 8):
        for off, nt, ln in motif:
            lead.add(pluck([nt], ln * BEAT * 1.6, 2600), base + off, 0.2, pan=0.1)

    # ---- the mix
    kick_t = [b * BEAT for b in range(NB) if sec(b) in ("A", "lift", "C")] + [120 * BEAT]
    pump = sidechain(kick_t, bass.x.shape[1], 0.5, 0.11)
    ir = reverb_ir(1.6, 0.4)
    from scipy import signal
    wet_src = music.x * 0.5 + arp.x * 0.35 + lead.x * 0.5
    wet = np.stack([signal.fftconvolve(wet_src[c], ir[c])[: wet_src.shape[1]] for c in range(2)])
    bed = drums.x * 0.9 + bass.x * pump * 0.85 + music.x * pump * 0.8 + arp.x * pump + lead.x * 0.8 + wet * 0.4
    bed = np.stack([filt(ch, "highpass", 28) for ch in bed])[:, :N]
    fade = int(0.6 * SR)
    bed[:, -fade:] *= np.linspace(1, 0, fade) ** 2
    bed *= 10 ** (-3 / 20) / (np.abs(bed).max() + 1e-9)
    sf.write(HERE / "music.wav", bed.T, SR, subtype="PCM_24")

    grid_src = drums.x[:, :N].mean(axis=0).astype(np.float32)
    grid = measure_beats(grid_src, SR, BPM, n_beats=NB + 1)
    grid["beats"] = [b for b in grid["beats"] if b < DUR + 0.5]
    grid["downbeats"] = [b for b in grid["beats"] if round((b - grid["offset"]) / grid["period"]) % 4 == 0]
    grid["sections"] = [{"name": n, "beat": b} for n, b in
                        (("intro", 0), ("main", 16), ("lift", 64), ("break", 92), ("drop2", 96), ("end", 120))]
    mono = bed.mean(axis=0)
    bar_s = grid["period"] * 4
    o = max(0.0, grid["offset"])
    grid["bar_energy"] = [round(float(np.sqrt(np.mean(mono[int((o + i * bar_s) * SR):int((o + (i + 1) * bar_s) * SR)] ** 2) + 1e-12)), 4)
                          for i in range(int((DUR - o) / bar_s))]
    grid["duration"] = DUR
    grid["designed_bpm"] = BPM
    grid["source"] = "interlink-itlg/audio/score.py, grid measured on the drum stem"
    (FILM / "beats.json").write_text(json.dumps(grid, indent=1))
    print(f"grid: {grid['bpm']} bpm, offset {grid['offset'] * 1000:.1f} ms, {len(grid['beats'])} beats, "
          f"fit {grid['fit_inliers']} inliers, rms {grid['fit_residual_ms']} ms")


if __name__ == "__main__":
    main()
