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
exec(compile(code, src, "exec"), {"__name__": "__main__"})
