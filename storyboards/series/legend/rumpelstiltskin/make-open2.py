#!/usr/bin/env python3
# The new opening "Don't cry" (1 Jan 2027): timing-o1.json from timing.json. New shots first, then the old film from its join on, shifted. Run make-timing.py first (it writes the tight takes to out/legend-rs/vo).
import json, os, copy
H = os.path.dirname(os.path.abspath(__file__)); O = json.load(open(H + "/timing.json")); F = lambda t: round(round(t * 30) / 30, 4)
# cut out of an old take: id -> (old line, first word, last word, text)
CUT = {"Q01": ("L14", 0, 1, "Don't cry."), "Q03": ("L02", 3, 6, "I can't spin gold!"), "Q04": ("L03", 0, 1, "I can."), "Q05": ("L03", 2, 7, "What will you give me tonight?")}
# option: join (old seconds), first old shot, new shots [(n, seconds, [(line, at)], framings)], drop = old lines that stay out, keep
OPT = {
 1: dict(join=7.7333, shots=[(101, 1.2, [("Q01", .1)], [("A", 0)]), (102, 2.5, [("L01", .1)], [("A", 0), ("B", 1.42)]), (103, 1.25, [("Q03", .1)], [("A", 0)]), (104, .95, [("Q04", .12)], [("A", 0)])], cue={})}
for n, o in OPT.items():
    T = {k: copy.deepcopy(v) for k, v in O["lines"].items()}; extra, L, sh, t0 = [], {}, [], 0.0
    for nn, d, ls, fr in o["shots"]:
        d = F(d)
        for i, off in ls:
            q = CUT.get(i); src = T[q[0]] if q else T[i]; ws = src["words"][q[1]:q[2] + 1] if q else src["words"]; a = (ws[0][1] - .02) if q else src["at"]; e = ws[-1][2]; at = round(t0 + off, 3); k = at - a
            if q: extra.append([i, src["who"], q[3], ""])
            L[i] = dict(who=src["who"], text=q[3] if q else src["text"], at=at, dur=round(e - a + .05, 3), voEnd=round(e + k, 3) if q else round(src["voEnd"] + k, 3), voiced=[], words=[[w, round(max(p, a + .01) + k, 3), round(r + k, 3)] for w, p, r in ws], src=[round(a, 3), round(e + (.3 if i in ("Q01", "Q04") else .1 if q else .3), 3)])
        sh.append(dict(shot=nn, t0=F(t0), t1=F(t0 + d), mood="hall", view="OPEN", framings=[[k_, F(t0 + f), F(t0 + (fr[z + 1][1] if z + 1 < len(fr) else d))] for z, (k_, f) in enumerate(fr)])); t0 = F(t0 + d)
    J = o["join"]; s = round(t0 - J, 4)
    for q in O["shots"]:
        if q["t1"] <= J + .01: continue
        q = copy.deepcopy(q); q["t0"] = F(max(q["t0"], J) + s); q["t1"] = F(q["t1"] + s); q["framings"] = [[a, F(b + s), F(c + s)] for a, b, c in q["framings"] if c > J + .01]; sh.append(q)
    for i, l in T.items():
        if l["voEnd"] <= J: continue
        if i == "L03" and n == 1: l["words"] = l["words"][2:]; l["at"] = l["words"][0][1] - .02; l["text"] = "What will you give me tonight?"; extra.append(["Q05", "R", l["text"], ""]); i = "Q05"
        L[i] = {**l, "at": round(l["at"] + s, 3), "voEnd": round(l["voEnd"] + s, 3), "words": [[w, round(p + s, 3), round(r + s, 3)] for w, p, r in l["words"]]}
    c = {k: [round(v_ + s, 3) for v_ in v] if isinstance(v, list) else round(v + s, 3) for k, v in O["cues"].items()}; c.update(o["cue"])
    json.dump(dict(_about=f"opening {n}: new to {t0} s, then the old film from {J} s", join=J, head=t0, shift=s, extra=extra, draft=[], end=F(O["end"] + s), cues=c, shots=sh, lines=L), open(f"{H}/timing-o{n}.json", "w"), indent=1, ensure_ascii=False); print(n, "head", t0, "posted", round((O["end"] + s) / 1.08, 1))
