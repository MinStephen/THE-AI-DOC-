# Narration for The Computer From the Shipwreck: Kokoro am_michael, one take per sentence, joined
# with sentence and beat pauses. Run from the build dir. Writes public/vo/vo.wav and vo_lines.json.
import json, re, subprocess, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
TTS = "/tmp/claude-0/s/231380314049/scratchpad/tts/"
SUBS = [(r"\bAntikythera\b", "Anti-kithera"), (r"\b1900\b", "nineteen hundred"), (r"\b1902\b", "nineteen oh two"),
        (r"\b1974\b", "nineteen seventy-four"), (r"\b2005\b", "two thousand and five"), (r"\b2021\b", "twenty twenty-one")]
BEATS = [
 ("HOOK", ["Pulled from a two-thousand-year-old shipwreck: a lump of bronze.", "And inside it, gears."]),
 ("PROBLEM", ["Around Easter 1900, sponge divers sheltered from a storm at the Greek island of Antikythera.",
              "One dived forty-five metres down.", "He found a wreck full of bronze and marble statues."]),
 ("QUESTION", ["But among the treasure lay a crusted lump, the size of a phone book.", "So what was it?"]),
 ("EVIDENCE", ["In 1902, an archaeologist spotted a gear wheel inside.", "A gear, from ancient Greece.",
               "In 1974, a scholar mapped twenty-seven gears.", "But the crust still hid most of its secrets."]),
 ("INVESTIGATION", ["Clue one.", "In 2005, a team scanned every fragment with 3D X-rays.", "They looked straight through the rock."]),
 ("WITNESS", ["Hidden deep inside were more than two thousand letters, unread for two thousand years.",
              "Part of it was a user's manual, written in Greek."]),
 ("TURN", ["But one spiral dial was split into two hundred and twenty-three months.", "Why that number?"]),
 ("MECHANISM", ["Clue two.", "Every two hundred and twenty-three lunar months, the pattern of eclipses repeats.",
                "So the dial marked the months when an eclipse was coming."]),
 ("REVEAL", ["Clue three.", "The front showed the Sun, the Moon, and all five planets the Greeks knew.",
             "A little ball turned to show the Moon's phase.", "Another dial counted down to the Olympic Games."]),
 ("ANSWER", ["So it was a calculator for the heavens.", "A mechanical computer made of bronze gears, more than two thousand years ago."]),
 ("COMPLICATION", ["But only a third of it survives.", "The planet gears are lost, so the 2021 model fills the gaps with theory.",
                   "And scholars still argue about exactly when it was made."]),
 ("ECHO", ["Nothing that advanced appears again for at least a thousand years.", "And for almost two thousand years, it lay on the seabed."]),
]
SHORT = {"Clue one.", "Clue two.", "Clue three."}
LONG_AFTER = {"And inside it, gears.", "So what was it?", "A gear, from ancient Greece.", "Why that number?",
              "So it was a calculator for the heavens.", "They looked straight through the rock."}
BEAT_GAP = {"QUESTION": .55, "INVESTIGATION": .6, "TURN": .5, "MECHANISM": .45, "ANSWER": .6, "ECHO": .7}
SR = 24000
k = Kokoro(TTS + "kokoro-v1.0.onnx", TTS + "voices-v1.0.bin")
speed = float(sys.argv[1]) if len(sys.argv) > 1 else 1.05
chunks, lines, t = [np.zeros(int(.25 * SR), np.float32)], [], 0.25
for bi, (beat, sents) in enumerate(BEATS):
    if bi:
        g = BEAT_GAP.get(beat, .38)
        chunks.append(np.zeros(int(g * SR), np.float32)); t += g
    for si, s in enumerate(sents):
        txt = s
        for p, r in SUBS: txt = re.sub(p, r, txt)
        x, sr = k.create(txt, voice="am_michael", speed=speed, lang="en-us")
        idx = np.where(np.abs(x) > 0.012)[0]
        x = x[max(0, idx[0] - int(.02 * sr)): idx[-1] + int(.07 * sr)].astype(np.float32)
        lines.append({"beat": beat, "text": s, "start": round(t, 3), "end": round(t + len(x) / SR, 3)})
        chunks.append(x); t += len(x) / SR
        if si < len(sents) - 1:
            g = .14 if s in SHORT else (.5 if s in LONG_AFTER else .24)
            chunks.append(np.zeros(int(g * SR), np.float32)); t += g
    if sents[-1] in LONG_AFTER:
        chunks.append(np.zeros(int(.2 * SR), np.float32)); t += .2
chunks.append(np.zeros(int(1.0 * SR), np.float32))
y = np.concatenate(chunks)
sf.write("public/vo/vo24.wav", y, SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "public/vo/vo24.wav", "-af", "aresample=48000:resampler=soxr",
                "public/vo/vo.wav"], check=True)
json.dump(lines, open("vo_lines.json", "w"), indent=1)
print("total", round(len(y) / SR, 2))
for b in BEATS:
    first = next(l for l in lines if l["beat"] == b[0])
    print(f"{b[0]:14s} {first['start']:6.2f}")
