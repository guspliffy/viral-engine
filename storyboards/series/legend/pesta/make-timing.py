#!/usr/bin/env python3
"""The rake or the broom: the clock. Places the takes in film order, writes the tightened takes and timing.json (1x board seconds; posted = 1x / 1.08). From Tailypo's make-timing.py.
python3 storyboards/series/legend/pesta/make-timing.py <raw vo dir> <out dir (out/pe/vo)>
A missing take gets a silent stand-in (0.36 s a word)."""
import sys, json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
SR = 44100
# (key, gap): a marker "m:x" stands at the clock and the clock goes on by gap; a line starts gap s after the clock
SEQ = [("L01",.15),("L02",.5),("L03",.65),("L04",.5),("L05",.45),("L06",1.1),("L07",.95),("L08",.75),("m:hold",1.0),("m:page",.75),("L09",.3),("m:snap",.95),("m:air",2.0),("m:bag",1.95),("L10",.5),("L11",.95),("m:eye",2.4),
("L12",.35),("L13",.75),("L14",1.6),("L15",1.6),("m:burn",.4),("m:thread",1.0),("L16",.35),("L17",.75),("L18",.65),("L19",.65),("m:breath",.6),("m:sweep22",.8),("m:still",2.9),("L20",.55),
("L21",.55),("L22",1.3),("m:valley2",1.9),("L23",.75),("m:cluck28",1.15),("L24",.4),("m:knot",.55),("m:empty",1.9),("L25",.4),("m:stop31",.9),("m:scream",1.6),("L26",0),("m:take",1.0),("L27",.45),("m:last",2.0),("m:black",1.3),("m:end",0)]
rows = {r[0]: r for r in json.load(open(HERE + "/lines.json"))["lines"]}
h = int(.02 * SR); en = lambda y: np.sqrt((y[:len(y) // h * h].reshape(-1, h) ** 2).mean(1))
def take(k):
    p = f"{SRC}/{k}.wav"
    if not os.path.exists(p):
        T = rows[k][2].split(); d = .36 * len(T) + .2; return np.zeros(int(d * SR)), [[w, d * i / len(T), d * (i + .85) / len(T)] for i, w in enumerate(T)]
    w = wave.open(p); assert w.getframerate() == SR, k; return np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(1) / 32768, json.load(open(f"{SRC}/{k}.words.json"))
L, M, t = {}, {}, 0
for k, g in SEQ:
    if k.startswith("m:"): M[k[2:]] = t; t += g; continue
    t += g; x, ws = take(k); e = np.nonzero(en(x) > .004)[0]
    if len(e):
        x = x[:min(len(x), (int(e[-1]) + 1) * h + int(.08 * SR))].copy(); f = int(.006 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    o = wave.open(f"{OUT}/{k}.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
    z = np.nonzero(en(x) > .012)[0]; ve = t + ((int(z[-1]) + 1) * h / SR if len(z) else len(x) / SR)
    L[k] = dict(who=rows[k][1], text=rows[k][2], at=round(t, 3), dur=round(len(x) / SR, 3), voEnd=round(ve, 3), words=[[w, round(t + a, 3), round(min(t + b, ve + .05), 3)] for w, a, b in ws]); t = ve
a = lambda k: L[k]["at"]; z = lambda k: L[k]["voEnd"]; wd = lambda k, i: L[k]["words"][i][1]; F = lambda v: round(round(v * 30) / 30, 4)
CY = json.load(open(HERE + "/capy.json"))
#  shot, t0, mood, view
S = [("1",0,"hearth","DOOR_A"),("2",a("L02")-.3,"hearth","TEETH"),("3",a("L03")-.45,"hearth","FACE_IN"),("4",a("L04")-.25,"valley","VALLEY"),("5",a("L05")-.3,"valley","FALL"),("6",a("L06")-.3,"hearth","BOOK"),("7",a("L07")-.75,"hearth","PAGE"),("8",a("L08")-.55,"hearth","EYE_ROLL"),
("9",a("L09")-.3,"hearth","THEFT"),("10",M["air"],"hearth","AIR"),("11",M["bag"],"hearth","BAG"),("12",a("L10")-.5,"hearth","DRAG"),("13",a("L11")-.75,"hearth","ABOVE"),("14",M["eye"],"hearth","EYE"),("15",a("L12")-.35,"hearth","SHADOW"),("16",a("L13")-.4,"valley","AWAY"),
("17",a("L14")-.75,"cold","DAWN"),("18",a("L15")-.6,"hearth","FIRE"),("18b",M["thread"],"valley","VALLEY"),("19",a("L16")-.35,"day","BIRCH"),("20",a("L17")-.5,"day","ROCK"),("21",a("L18")-.4,"night","MOON"),("22",a("L19")-.4,"day","SWEEP"),("23",M["still"],"day","STILL"),("24",a("L20")-.55,"night","TWIGS"),
("25",a("L21")-.35,"day","BURY"),("26",a("L22")-.45,"day","GIVE"),("27",M["valley2"],"valley","VALLEY"),("28",a("L23")-.75,"eve","FULL"),("29",a("L24")-.4,"eve","KNOT"),("30",M["empty"],"home","EMPTY"),("31",a("L25")-.4,"home","HANDS"),("32",M["scream"],"home","SCREAM"),("33",a("L27")-.45,"dread","DOOR_B")]
END = M["end"]
shots = [dict(shot=s[0], t0=F(s[1]), t1=F(S[i+1][1] if i + 1 < len(S) else END), mood=s[2], view=s[3], capY=CY.get(s[0], CY[s[3]])) for i, s in enumerate(S)]
t0 = {s["shot"]: s["t0"] for s in shots}; cues = {k: round(v, 3) for k, v in M.items()}
cues.update(stop1=1.2, tock=round(t0["2"] + .8, 3), lean=round(t0["6"] + 1.0, 3), air1=round(M["air"] + .75, 3), air2=round(M["air"] + 1.5, 3), string=round(M["bag"] + .3, 3), hook=round(t0["12"] + .25, 3), creak=round(M["eye"] + 1.75, 3), out18=round(t0["18"] + 1.3, 3),
 tock19=round(z("L16") + .02, 3), stop22=round(wd("L19", 7) + .1, 3), cluck1=round(M["still"] + .8, 3), cluck2=round(M["still"] + 1.95, 3), dig=[round(t0["25"] + d, 3) for d in (.25, .7, 1.15)], lift=round(wd("L21", 5) - .05, 3), scream1=round(M["scream"] + .2, 3), scream2=round(M["scream"] + 1.0, 3), scream3=round(M["take"] + .1, 3),
 stop31=round(z("L25") + .45, 3), stop33=round(wd("L27", 5) - .05, 3), nod33=round(M["last"] + .1, 3), leave33=round(M["last"] + .55, 3), swish=round(M["black"] + .15, 3), black=round(M["black"], 3))
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end.", end=F(END), shots=shots, cues=cues, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
for s in shots: print(s["shot"], s["t0"], round(s["t1"] - s["t0"], 2), s["view"], [k for k in L if s["t0"] - .01 <= L[k]["at"] < s["t1"]])
print("end", F(END), "posted", round(END / 1.08, 2)); print(json.dumps(cues))
