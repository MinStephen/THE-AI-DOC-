# Narration for The River That Built the Pyramids: Kokoro am_michael, one take per sentence, joined
# with sentence and beat pauses. Run from the build dir. Writes public/vo/vo.wav and vo_lines.json.
import json, re, subprocess, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
TTS = "/tmp/claude-0/s/332512333354/scratchpad/tts/"
SUBS = [(r"\bMerer\b", "Mair-er"), (r"\bTura\b", "Too-rah"), (r"\bGiza\b", "Geeza"), (r"\b2013\b", "twenty thirteen"),
        (r"\b2022\b", "twenty twenty-two"), (r"\b2024\b", "twenty twenty-four")]
BEATS = [
 ("HOOK", ["Two point three million stone blocks.", "Standing in the desert, far from the Nile."]),
 ("PROBLEM", ["The Great Pyramid weighs about six million tonnes.", "Its blocks average more than two tonnes each.",
              "For nearly four thousand years, it was the tallest thing humans had ever built."]),
 ("QUESTION", ["So how did the stone get there?"]),
 ("EVIDENCE", ["For centuries, people guessed.", "Ramps.", "Sledges.", "Even aliens.", "Ramps and sledges?",
               "Possible, for the last stretch.", "But dragging every block across the desert?", "It doesn't add up."]),
 ("INVESTIGATION", ["Clue one turned up in 2013, in a cave by the Red Sea.", "Papyrus.",
                    "The oldest written papyri ever found.", "A logbook, kept by an inspector named Merer."]),
 ("WITNESS", ["For months, Merer and about forty boatmen hauled white limestone from the quarries at Tura to the Great Pyramid.",
              "Not by road.", "By boat.", "Around two hundred blocks a month."]),
 ("TURN", ["But a boat needs water.", "And Giza is desert.", "Unless the desert wasn't always dry."]),
 ("MECHANISM", ["Clue two.", "In 2022, scientists drilled into the plain below Giza.",
                "The mud was full of pollen from papyrus and river plants.", "A lost arm of the Nile once reached the pyramids."]),
 ("REVEAL", ["Clue three.", "In 2024, a team read radar images from space.",
             "Under the sand, a buried river channel, sixty-four kilometres long.", "Along its banks, thirty-one pyramids.",
             "Their causeways run right to its edge."]),
 ("ANSWER", ["The pyramids weren't built far from the river.", "The river left them.", "It drifted east, and the desert swallowed it."]),
 ("COMPLICATION", ["Scholars still argue about how deep it ran.", "Most core blocks were cut right on the plateau.",
                   "But the fine stone and the granite came by water."]),
 ("ECHO", ["Two point three million blocks.", "And the road that carried them is buried under the sand."]),
]
SHORT = {"Ramps.", "Sledges.", "Papyrus.", "Not by road.", "Clue two.", "Clue three."}
LONG_AFTER = {"Even aliens.", "It doesn't add up.", "Unless the desert wasn't always dry.", "The river left them.",
              "So how did the stone get there?"}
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
