# Narration for The Tomb No One Opens: Kokoro am_michael, one take per sentence, joined
# with sentence and beat pauses. Run from the build dir. Writes public/vo/vo.wav and vo_lines.json.
import json, re, subprocess, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
TTS = "/tmp/claude-0/s/503689571439/scratchpad/tts/"
SUBS = [(r"Qin Shi Huang", "Chin Shuh Hwahng"), (r"Sima Qian", "Sih-mah Chyen"), (r"210 BC", "two-ten B.C."),
        (r"1974", "nineteen seventy-four"), (r"2016", "twenty sixteen")]
BEATS = [
 ("HOOK", ["There's a tomb in China that no one has ever opened.", "And the ground above it is full of mercury."]),
 ("PROBLEM", ["It belongs to Qin Shi Huang, the first emperor of China.", "He died in 210 BC.", "Work on his tomb took nearly forty years.",
              "Today it hides under a man-made hill."]),
 ("QUESTION", ["But about a century later, the historian Sima Qian wrote down what was inside.", "Stars on the ceiling.",
               "Crossbows set to fire at intruders.", "And rivers of mercury, flowing across a map of the empire.", "Legend, or a real description?"]),
 ("INVESTIGATION", ["Clue one.", "In 1974, farmers digging a well hit clay.", "They'd found an army.",
                    "More than eight thousand life-size soldiers, guarding the tomb.", "Sima Qian never mentioned them.", "So what else is down there?"]),
 ("WITNESS", ["Clue two.", "In the nineteen-eighties, scientists tested the soil on the mound.", "They found unusually high levels of mercury, right above the tomb."]),
 ("TURN", ["That's when, in 2016, a team pointed a laser at the hill to measure the air.", "Above the mound, mercury reached several times the level around it.",
           "They think it may be leaking through cracks."]),
 ("REVEAL", ["So their conclusion: that much mercury in the air can only be explained by the mound itself.",
             "The two-thousand-year-old story suddenly looks a lot more believable."]),
 ("COMPLICATION", ["But no one has seen the rivers.", "A newer study found soil levels that weren't clearly raised, and some blame local pollution.",
                   "Without opening it, nobody can prove what's inside."]),
 ("ANSWER", ["And opening it could destroy it.", "When the clay soldiers were dug up, their painted colours met the dry air.",
             "They could curl in fifteen seconds, and flake off in four minutes."]),
 ("ECHO", ["So the tomb stays closed.", "No one has opened it.", "And somewhere under all that mercury, the first emperor is still waiting."]),
]
SHORT = {"Clue one.", "Clue two.", "Stars on the ceiling.", "Crossbows set to fire at intruders."}
LONG_AFTER = {"And the ground above it is full of mercury.", "Legend, or a real description?", "They'd found an army.", "So what else is down there?",
              "They think it may be leaking through cracks.", "The two-thousand-year-old story suddenly looks a lot more believable.",
              "Without opening it, nobody can prove what's inside.", "And opening it could destroy it.", "No one has opened it."}
BEAT_GAP = {"QUESTION": .5, "INVESTIGATION": .6, "WITNESS": .4, "TURN": .5, "REVEAL": .45, "COMPLICATION": .55, "ANSWER": .5, "ECHO": .7}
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
