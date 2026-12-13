# Narration for Six Fake Cases: Kokoro am_michael, one take per sentence, joined with
# sentence and beat pauses. Writes public/vo/vo.wav (48 kHz mono) and vo_lines.json.
import json, re, subprocess, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
TTS = "/tmp/claude-0/s/332512333354/scratchpad/tts/"
SUBS = [(r"\bVarghese\b", "Var-geez"), (r"\bShaboon\b", "Shuh-boon"), (r"\bAvianca\b", "Avianka"),
        (r"\b2023\b", "twenty twenty-three"), (r"\bChatGPT\b", "Chat G-P-T")]
BEATS = [
 ("HOOK", ["A lawyer handed a federal judge six court cases.", "None of them existed."]),
 ("PROBLEM", ["New York, 2023.", "A man named Roberto Mata was suing the airline Avianca.",
              "He said a metal serving cart hit his knee on a flight."]),
 ("STAKES", ["The airline wanted the case thrown out.", "His lawyers fired back with a brief full of precedents.",
             "Varghese.", "Shaboon.", "Martinez.", "Durden."]),
 ("ESCALATION", ["Then the airline's lawyers told the judge something strange.", "They couldn't find those cases.", "Anywhere."]),
 ("QUESTION", ["So where do six court cases come from, if no court ever decided them?"]),
 ("EVIDENCE", ["The answer is in the lawyer's own affidavit.", "He had used ChatGPT.",
               "And to check its work, he asked ChatGPT again.", "Is Varghese a real case?", "Yes, it said.",
               "Are the others fake?", "No.", "They can be found in reputable legal databases."]),
 ("MECHANISM", ["Here's the catch.", "A chatbot like this doesn't look anything up.",
                "It predicts the words most likely to come next.",
                "Ask it for a case, and it writes something shaped like a case.", "A name, a court, a citation."]),
 ("ANSWER", ["The cases sounded real, because sounding real is exactly what it's built to do."]),
 ("REVEAL", ["And then, the lawyers doubled down.", "Asked for copies, they handed the court the fake opinions themselves."]),
 ("CONFRONTATION", ["The judge called it an unprecedented circumstance.",
                    "One fake opinion's legal analysis, he wrote, was gibberish."]),
 ("TURN", ["In June 2023, he sanctioned them."]),
 ("PAYOFF", ["A five thousand dollar fine.", "And a letter to every real judge whose name was attached to a fake opinion."]),
 ("SCOREBOARD", ["Mister Mata's case was thrown out anyway.", "It was filed too late.",
                 "But his name is now on the case that taught lawyers to check the machine."]),
 ("ECHO", ["Six court cases.", "None of them existed.", "And the machine swore they did."]),
]
# pause after a sentence; list beats get short ones, dramatic lines longer ones
SHORT = {"Varghese.", "Shaboon.", "Martinez.", "Yes, it said.", "No."}
LONG_AFTER = {"None of them existed.", "Anywhere.", "In June 2023, he sanctioned them.", "Here's the catch."}
BEAT_GAP = {"QUESTION": .65, "EVIDENCE": .55, "REVEAL": .5, "TURN": .55, "ECHO": .6}
SR = 24000
k = Kokoro(TTS + "kokoro-v1.0.onnx", TTS + "voices-v1.0.bin")
speed = float(sys.argv[1]) if len(sys.argv) > 1 else 1.05
chunks, lines, t = [], [], 0.25
chunks.append(np.zeros(int(.25 * SR), np.float32))
for bi, (beat, sents) in enumerate(BEATS):
    if bi:
        g = BEAT_GAP.get(beat, .38)
        chunks.append(np.zeros(int(g * SR), np.float32)); t += g
    for si, s in enumerate(sents):
        txt = s
        for p, r in SUBS: txt = re.sub(p, r, txt)
        x, sr = k.create(txt, voice="am_michael", speed=speed, lang="en-us")
        assert sr == SR
        idx = np.where(np.abs(x) > 0.012)[0]
        x = x[max(0, idx[0] - int(.02 * sr)): idx[-1] + int(.07 * sr)].astype(np.float32)
        lines.append({"beat": beat, "text": s, "start": round(t, 3), "end": round(t + len(x) / SR, 3)})
        chunks.append(x); t += len(x) / SR
        if si < len(sents) - 1:
            g = .14 if s in SHORT else (.5 if s in LONG_AFTER else .24)
            chunks.append(np.zeros(int(g * SR), np.float32)); t += g
    if sents[-1] in LONG_AFTER:
        chunks.append(np.zeros(int(.2 * SR), np.float32)); t += .2
chunks.append(np.zeros(int(1.2 * SR), np.float32))
y = np.concatenate(chunks)
sf.write("public/vo/vo24.wav", y, SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "public/vo/vo24.wav", "-af", "aresample=48000:resampler=soxr",
                "public/vo/vo.wav"], check=True)
json.dump(lines, open("vo_lines.json", "w"), indent=1)
print("total", round(len(y) / SR, 2))
for b in BEATS:
    first = next(l for l in lines if l["beat"] == b[0])
    print(f"{b[0]:14s} {first['start']:6.2f}")
