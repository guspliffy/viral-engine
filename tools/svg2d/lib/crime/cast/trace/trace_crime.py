# Crime heads: runs the folklore tracer (../../../folklore/cast/trace/trace_vt.py, unchanged) with the crime sheet's paper colour.
#   python3 trace_crime.py <seeds.json> <view> <out.json[.gz]> [debug.png]
# The folklore file hard-codes the paper colour (BGR e0,ed,fa); the config's "paper": [r,g,b] replaces it here, nothing else changes.
import sys, os, json
src = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "folklore", "cast", "trace", "trace_vt.py")
code = open(src).read()
paper = json.load(open(sys.argv[1])).get("paper", [0xfa, 0xed, 0xe0])
old = "np.uint8([[[0xe0, 0xed, 0xfa]]])"
assert old in code
code = code.replace(old, "np.uint8([[[%d, %d, %d]]])" % (paper[2], paper[1], paper[0]))
# View keys that are off unless a view asks for them (the heads and the other crime bodies are unchanged):
#  forceInk  {part: L threshold}  every dark pixel of the part (L below it) is the ink line before the colour clusters are smoothed. Thin interior lines of a
#            flat colour (lapel edge, pocket flap) hold too few pixels for the colour clustering and would be lost or dotted.
#  keepPaper [parts]  a light cream fill (a white shirt, close to the sheet's paper) is a real fill, not paper: only pure white (the vectoriser's hole colour) is dropped.
cfgv = json.load(open(sys.argv[1]))["views"][sys.argv[2]]
#  src       a view may name its own x4 source image (a Codex panel's crop: the action keys and walk phases); then "box" is in that image's px / srcScale
#            (0,0,w/4,h/4 = the whole crop) and seeds are in its x4 px. Without it the file's top-level "src" (the sheet) is used, as before.
if cfgv.get("src"):
    olds = 'img = cv2.imread(cfg["src"])['
    assert olds in code
    code = code.replace(olds, 'img = cv2.imread(V.get("src", cfg["src"]))[')
if cfgv.get("forceInk"):
    oldm = '    lab_ = cv2.medianBlur(lab_, V.get("smoothP", {}).get(n, V.get("smooth", 5)))'
    assert code.count(oldm) == 1
    code = code.replace(oldm, '    if n in V["forceInk"]: lab_[(L < V["forceInk"][n]) & m & ~bg] = 0\n' + oldm)
if cfgv.get("keepPaper"):
    o1 = "        if min(r, g, b) > 232: continue "
    o2 = "        if abs(r - 250) < 12 and abs(g - 237) < 14 and abs(b - 224) < 16: continue "
    assert o1 in code and o2 in code
    code = code.replace(o1, "        if min(r, g, b) > (253 if n in V['keepPaper'] else 232): continue ")
    code = code.replace(o2, "        if n not in V['keepPaper'] and abs(r - 250) < 12 and abs(g - 237) < 14 and abs(b - 224) < 16: continue ")
exec(compile(code, src, "exec"), {"__name__": "__main__"})
