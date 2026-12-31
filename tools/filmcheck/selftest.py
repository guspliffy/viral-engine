#!/usr/bin/env python3
"""python3 tools/filmcheck/selftest.py : the sums of filmcheck.py on made-up answers."""
import json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import filmcheck as f

assert f.starts(30) == [0] and f.starts(95) == [0, 38, 76] and all(d - f.starts(d)[-1] >= 10 for d in range(30, 200))
assert all((f.rate(d) + 128) * 1000 / 8 * d < f.FIT for d in (20, 40, 49, 120, 150)) and f.rate(150) > 60
assert f.parse('Here: {"x": 1} and {"faults": [{"t": 1}], "lines": []} done')["faults"] == [{"t": 1}] and f.parse("no json") is None
m = f.misheard(["She only eats.", "Mei. Open up, child."], ["she only eats", "me open up child"])
assert m == {1: [("mei", "me")]}, m

def log(name, ans): open(f"out/{name}.jsonl", "w").write("\n".join(json.dumps({"step_update": {"step_type": "agent_response", "text_delta": s}}) for s in (ans[:9], ans[9:])))
os.chdir(tempfile.mkdtemp()); os.mkdir("out")
for n in ("a", "a-0", "a-38"): open(f"{n}.mp4", "w").close()
log("a-ear", json.dumps({"lines": [{"t": 1, "words": "hello"}], "faults": []}))
log("a-0", json.dumps({"lines": [], "faults": [{"t": 5, "to": 6, "kind": "picture", "what": "real"}, {"t": 39.5, "to": 40, "kind": "sound", "what": "cut by the part's end"}]}))
f.collect("a"); c = json.load(open("a.check.json"))
assert [x["what"] for x in c["faults"]] == ["real"] and c["missing"] == ["the part from second 38"], c
log("a-38", json.dumps({"lines": [], "faults": [{"t": 0, "to": 0.5, "kind": "sound", "what": "cut by the part's start"}, {"t": 40, "to": 41, "kind": "picture", "what": "late"}]}))
f.collect("a"); c = json.load(open("a.check.json"))
assert [(x["t"], x["what"]) for x in c["faults"]] == [(5.0, "real"), (78.0, "late")] and not c["missing"], c
print("filmcheck selftest ok")
