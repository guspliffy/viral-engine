#!/usr/bin/env python3
# python3 qa/pickvoices-selftest.py : a take with three beeps; the middle one is cut out clean, a cut through a beep and a missing pick FAIL.
import array, json, math, os, sys, tempfile, wave
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pickvoices as P
R = 16000; BEEPS = [(0.2, 0.7), (1.0, 1.4), (1.9, 2.4)]
with tempfile.TemporaryDirectory() as d:
    a = array.array("h", [int(9000 * math.sin(i * .25)) if any(s <= i / R < e for s, e in BEEPS) else 0 for i in range(int(2.8 * R))])
    with wave.open(f"{d}/T1.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes(a.tobytes())
    json.dump([["a", .2, .7], ["b", 1.0, 1.4], ["c", 1.9, 2.4]], open(f"{d}/T1.words.json", "w"))
    ok = [(s, e) for s, e, _ in P.stretches(P.levels(*P.read(f"{d}/T1.wav")))] == BEEPS
    ok &= P.pick({"L1": "a b c", "L2": "Papa?"}, {"_n": "x", "L1": "T1", "L2": ["T1", [0.85, 1.6]]}, d, d + "/o") == []
    w = json.load(open(f"{d}/o/L2.words.json")); ok &= len(w) == 1 and abs(w[0][1] - .15) < .03 and abs(w[0][2] - .55) < .03
    b, r, _ = P.read(f"{d}/o/L2.wav"); ok &= abs(len(b) / r - .75) < .01
    bad = P.pick({"L1": "x", "L2": "y", "L3": "z"}, {"L1": ["T1", [1.2, 1.6]], "L2": "T9"}, d, d + "/o"); ok &= len(bad) == 3 and "inside sound" in " ".join(bad)
print("pickvoices selftest:", "PASS" if ok else "FAIL"); sys.exit(0 if ok else 1)
