# Narration for The Statues That Walked: Kokoro am_michael, one take per sentence, joined
# with sentence and beat pauses. Run from the build dir. Writes public/vo/vo.wav and vo_lines.json.
import json, re, subprocess, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
TTS = "/tmp/claude-0/s/231380314049/scratchpad/tts/"
SUBS = [(r"\bmoai\b", "mo-eye"), (r"\bRano Raraku\b", "Rahno Raraku"), (r"\bRapa Nui's\b", "Rahpa Nooey's"),
        (r"\bRapa Nui\b", "Rahpa Nooey"), (r"\b2012\b", "twenty twelve"), (r"\b2025\b", "twenty twenty-five")]
BEATS = [
 ("HOOK", ["Nearly a thousand stone giants stand on a tiny Pacific island.", "And the islanders say they walked there."]),
 ("PROBLEM", ["This is Rapa Nui, or Easter Island.", "Its statues, the moai, average four metres tall and about twelve tonnes.",
              "The tallest ever raised stood almost ten metres."]),
 ("QUESTION", ["But almost all of them were carved at one quarry, Rano Raraku.", "Nearly half never left it.",
               "So how did the rest cross the island?"]),
 ("CONTEXT", ["Theory one: aliens.", "But hundreds of half-carved statues still lie in the quarry.", "People made them.", "Busted.",
              "Theory two: wooden sledges and log rollers, hauled by crews of up to a hundred and fifty people.", "Possible.",
              "But it doesn't explain the clues the island left behind."]),
 ("INVESTIGATION", ["Clue one.", "Along the ancient roads lie sixty-two moai, abandoned where they fell.", "Statues that never arrived."]),
 ("WITNESS", ["Clue two.", "Those road statues have wide, D-shaped bases.", "And they lean forward, like someone in mid-step."]),
 ("TURN", ["Clue three.", "The roads themselves.", "Four and a half metres wide, and curved in the middle, like a shallow bowl."]),
 ("MECHANISM", ["That's when, in 2012, a team built a concrete copy, three metres tall and over four tonnes.", "Eighteen people.",
                "Three ropes: one behind, one on each side."]),
 ("REVEAL", ["They pulled left, then right.", "The statue rocked, and stepped forward.", "A hundred metres in under an hour.", "It walked."]),
 ("ANSWER", ["For centuries, Rapa Nui's oral traditions said exactly that: the statues walked from the quarry.",
             "In 2025, the same team's study of nine hundred and sixty-two moai said the evidence fits."]),
 ("COMPLICATION", ["But not everyone agrees.", "One leading moai expert called the 2012 test a stunt, not an experiment.",
                   "The copy's shape, the expert said, wasn't accurate.", "The debate goes on."]),
 ("ECHO", ["Maybe the answer was never lost.", "The islanders told us all along.", "The stone giants walked."]),
]
SHORT = {"Clue one.", "Clue two.", "Clue three.", "Theory one: aliens.", "Eighteen people."}
LONG_AFTER = {"And the islanders say they walked there.", "So how did the rest cross the island?", "Busted.", "Possible.",
              "Statues that never arrived.", "It walked.", "The debate goes on.", "Like a shallow bowl."}
BEAT_GAP = {"QUESTION": .5, "CONTEXT": .55, "INVESTIGATION": .6, "TURN": .45, "MECHANISM": .55, "REVEAL": .4, "ANSWER": .6, "ECHO": .7}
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
