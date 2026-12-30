#!/usr/bin/env python3
"""Self-test for finished_times() in tools/svg2d/read-lines.py: the word times written beside a take are the ones heard
in the finished file. No voice model is loaded: the function is lifted out of the script. python3 qa/readlines-selftest.py"""
import ast, os, re, sys
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "svg2d", "read-lines.py"), encoding="utf-8").read()
fn = [n for n in ast.parse(src).body if isinstance(n, ast.FunctionDef) and n.name == "finished_times"]
env = {"re": re}
exec(compile(ast.Module(body=fn, type_ignores=[]), "read-lines.py", "exec"), env)
f, bad = env["finished_times"], 0
def check(name, ok):
    global bad
    print(("PASS " if ok else "FAIL ") + name)
    bad += not ok
raw = [["Give", .6, .9], ["me", .9, 1.0], ["a", 1.0, 1.1], ["minute!", 1.1, 1.6]]
# a breath stays in front of the first word after the trim: the finished file says 0.41 s, counting back said 0
late = [["Give", .41, .7], ["me", .7, .8], ["a", .8, .9], ["minute.", .9, 1.35]]
t, back = f(raw, late, 1.08)
check("same words: the finished file's times are used", not back and [x[1] for x in t] == [.41, .7, .8, .9])
check("the raw take's spelling stays", t[3][0] == "minute!")
t, back = f(raw, late[:3], 2.0)
check("another hearing: counted back and said so", back and t[0][1:] == [0, .15] and t[3][1:] == [.25, .5])
t, back = f([], [], 1.08)
check("no words: an empty list", t == [])
sys.exit(1 if bad else 0)
