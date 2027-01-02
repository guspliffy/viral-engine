#!/usr/bin/env python3
"""Tailypo: the clock. Places the takes in film order, writes the tightened takes and timing.json (1x board seconds; posted = 1x / 1.08). From La Lechuza's make-timing.py.
python3 storyboards/series/legend/tailypo/make-timing.py <raw vo dir> <out dir (out/tp/vo)>
L13 and L15 are cut in two at a pause (L13b, L15b), so each half stands on its own picture. 2 Jan 2027: 24b (the two hug, it felt like the end) is out: its eyes stay in the gap instead; no black end. A missing take gets a silent stand-in (STAND)."""
import sys, json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
SR = 44100
STAND = {"L04": 2.7, "L13": 2.0}
SPLIT = {"L13": 3, "L15": 5}   # words in the first half
# (key, gap): a marker "m:x" stands at the clock and the clock goes on by gap; a line starts gap s after the clock
SEQ = [("L01",.12),("L02",.95),("m:slide",1.95),("L03",.3),("m:axe",1.25),("L04",.1),("m:sway",.35),("L05",.3),("m:curl",.95),("m:bowl",2.1),("L06",.45),("L07",.75),("m:hair",.75),("L08",.3),("m:point",1.5),
("L09",.35),("m:pour",1.25),("L10",.35),("m:slack",.9),("m:trunk",1.6),("L11",.1),("L12",.2),("m:wool",.4),("L13",.45),("m:elbows",1.25),("m:fingers",2.1),("L13b",.1),("m:lick",2.0),("L14",.1),("m:who",.9),
("m:collar",.35),("L15",.1),("m:teeth",2.35),("L15b",.15),("m:crack",1.45),("L16",.05),("m:down",1.15),("L17",.2),("L18",.75),("m:shut",2.25),("L19",.35),("m:rise",1.7),("m:take",1.25),("L20",.15),("m:claws",1.6),
("m:drag",1.15),("L21",.1),("m:head",1.35),("m:jump",.6),("L22",.05),("m:stump",1.75),("L23",.15),("m:smile",.55),("m:gone",2.1),("L24",.2),("m:sill",1.65),("L25",.65),("m:thump",.55),
("L26",.55),("m:pull",1.75),("L27",0),("m:ow",1.15),("m:under",1.25),("L28",0),("m:close",1.05),("m:end",0)]
rows = {r[0]: r for r in json.load(open(HERE + "/lines.json"))["lines"]}
h = int(.02 * SR); en = lambda y: np.sqrt((y[:len(y) // h * h].reshape(-1, h) ** 2).mean(1))
def take(k):
    p = f"{SRC}/{k}.wav"
    if not os.path.exists(p):
        T = [w for r in rows.values() if r[0].rstrip("b") == k for w in r[2].split()]; d = STAND[k]; return np.zeros(int(d * SR)), [[w, d * i / len(T), d * (i + .85) / len(T)] for i, w in enumerate(T)]
    w = wave.open(p); assert w.getframerate() == SR; return np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(1) / 32768, json.load(open(f"{SRC}/{k}.words.json"))
RAW = {}
for k in [q for q in rows if not q.endswith("b")]:
    x, ws = take(k)
    if k in SPLIT:
        i = SPLIT[k]; a, b = int(max(0, ws[i-1][2] - .12) * SR), int((ws[i][1] + .12) * SR); m = int(.02 * SR); q = np.convolve(x[a:b] ** 2, np.ones(m) / m, "same"); c = a + int(np.argmin(q)); s = c / SR
        rest = x[c:]; e = np.nonzero(en(rest) > .012)[0]; lead = max(0, int(e[0]) * h - int(.04 * SR)) if len(e) else 0
        RAW[k] = (x[:c], ws[:i]); RAW[k + "b"] = (rest[lead:], [[w, max(0, p - s - lead / SR), r - s - lead / SR] for w, p, r in ws[i:]])
    else: RAW[k] = (x, ws)
L, M, t = {}, {}, 0
for k, g in SEQ:
    if k.startswith("m:"): M[k[2:]] = t; t += g; continue
    t += g; x, ws = RAW[k]; e = np.nonzero(en(x) > .004)[0]; stand = not len(e)
    if not stand:
        x = x[:min(len(x), (int(e[-1]) + 1) * h + int(.08 * SR))].copy(); f = int(.006 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    o = wave.open(f"{OUT}/{k}.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
    z = np.nonzero(en(x) > .012)[0]; ve = t + ((int(z[-1]) + 1) * h / SR if len(z) else len(x) / SR)
    L[k] = dict(who=rows[k][1], text=rows[k][2], at=round(t, 3), dur=round(len(x) / SR, 3), voEnd=round(ve, 3), words=[[w, round(t + a, 3), round(min(t + b, ve + .05), 3)] for w, a, b in ws]); t = ve
a = lambda k: L[k]["at"]; z = lambda k: L[k]["voEnd"]; wd = lambda k, i: L[k]["words"][i][1]; F = lambda v: round(round(v * 30) / 30, 4)
CY = json.load(open(HERE + "/capy.json"))
#  shot, t0, mood, view
S = [("1",0,"fire","BED"),("2",a("L02")-.12,"fire","ADA"),("3a",M["slide"],"fire","ARM"),("3b",M["slide"]+1.0,"fire","STUMP"),("4a",M["slide"]+1.6,"fire","TWO"),("4b",wd("L03",2)-.1,"fire","MOUTH"),("5a",M["axe"],"fire","CATCH"),("5b",a("L04")-.1,"fire","RISE"),
("6a",a("L05")-.12,"eve","TABLE"),("6b",wd("L05",5)-.3,"eve","GAPT"),("6c",M["curl"],"eve","TAIL"),("6d",M["bowl"],"eve","EAT"),("7",a("L06")-.4,"fire","OVER"),("8",a("L07")-.6,"fire","SPOON"),("9a",a("L08")-.25,"fire","DEAL"),("9b",wd("L08",6)-.12,"fire","POINT"),
("10a",a("L09")-.3,"fire","PAMOUTH"),("10b",wd("L09",9)-.1,"fire","LAP"),("10c",wd("L09",13)-.15,"fire","PAMOUTH"),("11a",M["pour"],"fire","POUR"),("11b",a("L10")-.2,"fire","ROPE"),("12a",M["trunk"],"grey","TRUNK"),("12b",a("L11")-.15,"grey","WOOL"),
("13a",a("L13")-.4,"embers","ELBOWS"),("13b",M["fingers"],"embers","FINGERS"),("13c",a("L13b")-.1,"embers","BOWL2"),("14a",M["lick"],"embers","LICK"),("14b",M["lick"]+1.55,"embers","RIM"),("15a",M["collar"],"embers","COLLAR"),("15b",M["teeth"],"grey","TEETH"),("15c",a("L15b")-.1,"grey","WONT"),
("16a",M["crack"],"blue","CRACK"),("16b",M["down"],"blue","DOWN"),("17",a("L17")-.2,"blue","HUGDOG"),("18a",a("L18")-.7,"blue","PULL"),("18b",M["shut"],"blue","LOOKBACK"),("19a",a("L19")-.3,"last","NAILS"),("19b",wd("L19",3)-.1,"last","FOOTEND"),
("20a",M["take"],"last","TAKE"),("20b",M["claws"],"last","SMELL"),("21a",M["drag"],"last","DRAG"),("21b",wd("L21",5)-.1,"last","SHOUT"),("21c",M["head"],"last","HEAD"),("22a",M["jump"],"last","JUMP"),("22b",a("L22")-.02,"last","ABOVE"),("23a",M["stump"],"last","BACK"),("23b",a("L23")-.2,"last","SMILE"),
("24a",M["gone"],"last","GONE"),("25a",a("L24")-.3,"gold","MORNING"),("25b",M["sill"],"gold","SILL"),("26",a("L25")-.75,"gold","BED"),("27",a("L26")-.5,"gold","PADOOR"),("28a",M["pull"],"gold","PINCH"),("28b",a("L27")-.04,"gold","OW"),("29",M["under"],"gold","UNDER")]
END = M["end"]
shots = [dict(shot=s[0], t0=F(s[1]), t1=F(S[i+1][1] if i + 1 < len(S) else END), mood=s[2], view=s[3], capY=CY[s[3]]) for i, s in enumerate(S)]
cues = {k: round(v, 3) for k, v in M.items()}
cues.update(blow=round(wd("L05", 9), 3), stops=round(M["slide"] + .72, 3), stumpStop=round(M["slide"] + 1.4, 3), hush=round(a("L03") - .2, 3), caught=round(M["axe"] + .42, 3), points=[round(wd("L08", 6) + d, 3) for d in (.35, 1.15, 1.95)], ropeTight=round(wd("L10", 3), 3), me=round(wd("L21", 7), 3), thump0=round(a("L25") - .45, 3))
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. No black: the film stops on its last picture.", end=F(END), shots=shots, cues=cues, lines=L), open(HERE + "/timing.json", "w"), indent=1, ensure_ascii=False)
for s in shots: print(s["shot"], s["t0"], round(s["t1"] - s["t0"], 2), s["view"], [k for k in L if s["t0"] - .01 <= L[k]["at"] < s["t1"]])
print("end", F(END), "posted", round(END / 1.08, 2)); print(json.dumps(cues))
