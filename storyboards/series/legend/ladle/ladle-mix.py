#!/usr/bin/env python3
"""The ladle: the sound mix (23 Dec 2026), on timing.json and on the picture's own knocks and dips (FP.KNOCKS / FP.SCOOPS in tools/svg2d/lib/legend-fy-plan.mjs).
python3 storyboards/series/legend/ladle/ladle-mix.py [out.wav]      needs numpy + scipy; from the repo root after make-timing.py
THREE KNOCKS ON WOOD are the legend's sound: hers (6), his (18), from under the sea and the third one is the crack (30), as three plucks (31).
THE FAR FESTIVAL DRUM on the shore = how near home is: small at the start, gone in the fight, beside us in 27, breaks off in 28, small again at dawn and stops on the last cut.
Full orchestra only in 24. Real silences: after the heads turn (7), the flat water (21), the listening (30), when she sees them (33)."""
import sys, json, subprocess, os
import numpy as np
from scipy.signal import butter, sosfilt
D="storyboards/series/legend/ladle"; OUT=sys.argv[1] if len(sys.argv)>1 else "out/legend-ladle/mix.wav"; VO="out/legend-ladle/vo"; SR=48000
TM=json.load(open(f"{D}/timing.json")); C=TM["cues"]; L=TM["lines"]; END=C["black"]; DUR=TM["end"]; N=int(round(DUR*SR)); a=lambda k:L[k]["at"]; e=lambda k:L[k]["voEnd"]; w=lambda k,i:L[k]["words"][i][1]; S={s["shot"]:s["t0"] for s in TM["shots"]}; E1={s["shot"]:s["t1"] for s in TM["shots"]}
KN,SC=json.loads(subprocess.run(["node","--input-type=module","-e","const P=await import('./tools/svg2d/lib/legend-fy-plan.mjs');console.log(JSON.stringify([P.KNOCKS,P.SCOOPS]))"],capture_output=True,text=True,check=True).stdout)
SHELF=json.load(open("assets/sfx/horror-shelf.json")); BAN=set(SHELF["banned"]); SH={x["id"]:x for x in SHELF["sounds"]}; missing=[]; LOG=[]; CACHE={}
def load(p,af=None):
    if (p,af) not in CACHE: CACHE[p,af]=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p]+(["-af",af] if af else [])+["-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).astype(float)
    return CACHE[p,af]
def fade(x,i=.005,o=.03):
    x=x.copy(); n=int(i*SR); m=int(o*SR)
    if n and len(x)>n: x[:n]*=np.linspace(0,1,n)
    if m and len(x)>m: x[-m:]*=np.linspace(1,0,m)
    return x
rms=lambda x: float(np.sqrt(np.mean(x[np.abs(x)>.01]**2))) if np.any(np.abs(x)>.01) else 1.
bp=lambda x,lo,hi: sosfilt(butter(2,[lo,hi],"band",fs=SR,output="sos"),x)
tt=np.arange(N)/SR; seg=lambda p,q,r=.02: np.clip((tt-p)/r,0,1)*np.clip((q-tt)/r,0,1)
def pan(x,p=0): g=(p+1)*np.pi/4; return np.stack([x*np.cos(g),x*np.sin(g)])*1.414
bed=np.zeros((2,N)); sfx=np.zeros((2,N)); vox=np.zeros((2,N)); orch=np.zeros((2,N))
def put(B,x,at,g=1.,p=0):
    i=int(max(0,at)*SR); n=min(len(x),N-i)
    if n>0: B[:,i:i+n]+=pan(x[:n]*g,p)
def fx(i,at,g=.6,skip=0,dur=None,o=.1,af=None,i_=.005,p=0,take=0,B=None):      # g 1 = as loud as a voice; short attack = its onset lands on `at`
    m=SH.get(i)
    if not m or i in BAN: missing.append(i); return
    q=m["takes"][take%len(m["takes"])]; x=load(q["file"],af); x=x[int((skip+(q.get("skip") or 0))*SR):]
    if i_<.1 and len(x): n=int(.01*SR); y=x[:3*SR]; env=np.sqrt(np.convolve(y**2,np.ones(n)/n,"same")); x=x[max(0,int(np.argmax(env>.3*env.max()))-int(.012*SR)):]
    x=fade(x[:int(dur*SR)] if dur else x,i_,o); put((orch if m["kind"]=="music" else sfx) if B is None else B,x*(.16/rms(x)),at,g,p); LOG.append((round(at,2),i,g))
def amb(i,t0,t1,g,o=.5,i_=.4,p=0,take=0,af=None):                                # a bed as long as wanted: the takes one after the other, crossfaded
    m=SH.get(i)
    if not m or i in BAN: missing.append(i); return
    t=t0; n=0
    while t<t1-.05:
        q=m["takes"][(take+n)%len(m["takes"])]; x=load(q["file"],af)[int((q.get("skip") or 0)*SR):]; d=min(len(x)/SR,t1-t); last=t+d>=t1-.05
        put(bed,fade(x[:int(d*SR)]*(.16/rms(x)),i_ if n==0 else .5,o if last else .5),t,g,p); t+=d-(0 if last else .5); n+=1
    LOG.append((round(t0,2),i,g))
LOW="asetrate=48000*0.72,aresample=48000"; DEEP="asetrate=48000*0.55,aresample=48000"; HI="asetrate=48000*1.3,aresample=48000"; UNDER="lowpass=f=420,volume=2"; FAR="lowpass=f=700,volume=1.5"
def tok(at,g=1.0,p=0,af=None): fx("dr-knock",at,g*.9,dur=.16,o=.07,p=p,af=af); fx("bus-wood",at,g*.6,dur=.12,o=.05,p=p,af=af); fx("bony-clap",at,g*.12,dur=.06,o=.03,p=p,af=af)
def taiko(at,g=.9,p=0,dur=2.2,take=0,af=None): fx("jg-taiko",at,g,dur=dur,o=min(1.4,dur*.6),p=p,take=take,af=af)
def fest(t0,t1,g,p=-.3,g1=None,af=FAR):                                          # the Bon drum: DON . don-don, over and over; one clock through the whole film
    k=int(np.ceil(t0/2.4))-1
    for j in range(k,int(t1/2.4)+1):
        for d,v in ((0,1),(.9,.6),(1.2,.75),(1.8,.5)):
            t=j*2.4+d
            if t0<=t<t1-.05: q=(t-t0)/(t1-t0); taiko(t,(g+(q*((g1 if g1 is not None else g)-g)))*v,p,dur=min(.9,t1-t),af=af,take=j%2)
# ---- the place
amb("waves-calm",0,S["2b"],.10,i_=.05,af="lowpass=f=1500"); amb("waves-calm",S["3a"],S["15c"],.10,take=1,o=.1,af="lowpass=f=1500"); amb("waves-calm",S["16"],S["20"],.09,take=2,af="lowpass=f=1500")
amb("iz-nightwind",0,S["2b"],.05,i_=.05); amb("waves-calm",S["26c"],S["28b"],.20); amb("waves-calm",S["28b"],S["29"],.14,take=1); amb("waves-calm",S["31a"],END,.20,take=1,i_=.3,o=.004)
fest(.1,S["2b"],.13); fest(S["4a"],S["5"],.13); fest(S["8"],S["9a"],.20); fest(S["14c"],S["15a"],.12,af="lowpass=f=450,volume=2")
fest(S["26a"],S["27"],.10,g1=.45); fest(S["27"],a("L24")-.05,.50,g1=.62,af="lowpass=f=2500"); fest(S["31b"],END-.02,.13,g1=.17)
for t0,t1,n0 in ((.3,S["2b"],0),(S["3a"],S["6"],1),(S["12"],S["13a"],2),(S["16"],S["18"],0)):                       # water runs off the dead all the time
    amb("drip-ceiling",t0,t1,.05,take=n0,p=.3)
# 1-3
fx("re-h-open",0,.75,dur=S["2a"]+.1,o=.3); fx("bb-cloth",.40,.35,dur=.5,o=.2); fx("gasp",.52,.38,dur=.6,o=.2,p=-.05); fx("cloth-wring",.45,.25,dur=1.2,o=.4)
fx("surface-gasp",S["2a"]+.05,.35,dur=.6,o=.3,take=1,p=.4,af=LOW); fx("splash-small",S["2a"]+.03,.8,p=.35); fx("water-gush",S["2a"]+.25,.35,dur=1.7,o=1.0,take=2,p=.35,i_=.1); fx("wl-hit",S["2a"]+.15,.55,dur=1.9,o=.8); fx("lt-root-creak",S["2a"]+1.55,.5,dur=.6,o=.2,p=.35)
fx("water-plop",S["2b"],.8,af=LOW); amb("underwater-amb",S["2b"],S["3a"],.5,i_=.03,o=.06); fx("bubbles",S["2b"]+.05,.30,dur=2.2,o=.4,af=LOW); fx("re-h-unfold",S["2b"],.85,skip=9.5,dur=S["3a"]-S["2b"],o=.03,i_=.12); taiko(S["2b"]+.02,.9,af=LOW); taiko(e("L02")+.05,1.0,af=DEEP)
fx("hs-shakuhachi",S["3a"]+.1,.32,dur=S["4a"]-S["3a"],o=.7,i_=.3); fx("bb-cloth",S["3a"]+.6,.25,dur=.5); fx("sd-ice",S["3b"]+.1,.22,dur=.35,af=LOW); fx("bb-cloth",S["3b"]+.08,.5,dur=.4,o=.2,take=1); fx("cl-high",S["3b"],.35,dur=S["4a"]-S["3b"],o=.05,i_=.3); fx("gasp",S["3b"]+.2,.28,dur=.5,o=.2,take=1)
# 4-7
fx("cl-cello",S["4a"]+.05,.42,dur=S["5"]-S["4a"]+.1,o=.5,i_=.3); fx("cl-koto",S["4b"]+.45,.35,dur=1.9,o=.8)
fx("ax-violin",S["5"]+.05,.55,dur=S["6"]-S["5"],o=.05,i_=.35); fx("splash-small",S["5"]+.1,.30,take=1,p=.4); fx("cloth-wring",S["5"]+.2,.22,dur=1.5,o=.5,p=.4)
for d in KN["6"]: tok(S["6"]+d,1.05,.05)
fx("breath-scared",S["6"]+2.55,.18,dur=.45,o=.2)
fx("cl-rise",S["7"]+.1,.45,skip=5,dur=e("L07")-.5-S["7"]-.1,o=.02,i_=.8); HD=e("L07")-.5
fx("golem-clay-squelch",HD-.35,.35,p=-.4); fx("lt-root-creak",HD,.75,dur=.45,o=.15); fx("bony-clap",HD+.3,.25,af=LOW); taiko(HD+.34,1.2,dur=1.6,af=LOW); fx("re-h-stab",HD+.32,.45,skip=.5,dur=.9,o=.6); fx("gasp",HD+.5,.4,dur=.5,o=.2,take=2)
# 8-10
fx("wl-chase",S["8"],.42,dur=S["9a"]-S["8"]+.05,o=.05,i_=.12)
for n in range(5): fx("swim-splash",S["8"]+.18+.52*n,.32+.07*n,take=n,p=.12*(-1)**n)
fx("breath-panic",S["8"]+.1,.22,dur=2.3,o=.3,i_=.1); fx("splash-big",S["9a"]+.05,.95,take=0); fx("bucket-splash",S["9a"]+.3,.6,dur=1.0,o=.5,p=.3); fx("wood-clatter",S["9a"]+.62,.45); fx("ship-groan",S["9a"]+.1,.45,dur=1.6,o=.5); fx("groan-man",S["9a"]+.3,.35,dur=.55,o=.2,p=.3)
fx("sack-thump" if "sack-thump" in SH else "bus-wood",S["9b"]+.10,.8,dur=.3); fx("wood-crack",S["9b"]+.12,1.35,dur=1.2,o=.5); fx("branch-crack",S["9b"]+.14,1.0); fx("st-build-pulse",S["10a"],.40,dur=S["10b"]-S["10a"]+.02,o=.03,i_=.2); fx("wood-clatter",S["10a"]+.25,.30,take=1)
BL=w("L09",5)-.03; fx("branch-crack",BL,1.2,take=1); fx("wood-crack",BL,.9,dur=.8,o=.4,take=1); fx("wood-clatter",BL+.12,.7,take=2); taiko(BL,.8,dur=1.2)
fx("cl-bend",S["10b"]+.02,.42,dur=1.2,o=.5); fx("bb-cloth",S["10c"]+.25,.55,dur=.4,o=.2); fx("iz-handsfeet",S["10c"]+.5,.4,dur=.7,o=.3,p=.4); fx("bony-clap",S["10c"]+.72,.45,p=.4); fx("splash-small",S["10c"]+.8,.4,p=.4)
# 11-13
fx("sd-pizz",S["11"]+.05,.42,dur=S["12"]-S["11"],o=.1,i_=.03)
for n,d in enumerate(SC["11"]): fx("splash-small",S["11"]+d,.7,take=n%2); taiko(S["11"]+d,.55,dur=.9,af=LOW); fx("lt-root-creak",S["11"]+d+.4,.28,dur=.5,o=.2,take=0); fx("bb-cloth",S["11"]+d+.72,.18,dur=.25)
fx("bubbles",S["11"]+1.6,.35,dur=.9,o=.4,p=.5)
fx("wl-relief",S["12"],.70,skip=.6,dur=S["13b"]-S["12"]-.05,o=.02,i_=.2); fx("bb-cloth",S["12"]+.12,.5,dur=.6,o=.3); fx("bs-sob",S["12"]+.75,.22,p=-.1); fx("drain-gurgle",S["12"]+.95,.22,dur=S["13b"]-S["12"]-1.0,o=.1,i_=.8,p=-.4)
fx("splash-small",S["13a"]+.8,.4,take=1); fx("water-gush",S["13b"]+.25,1.0,dur=S["14a"]-S["13b"]-.1,o=.25,take=1); fx("wl-stabs",S["13b"]+.25,.7,dur=1.4,o=.7); fx("ship-groan",S["13b"],.5,dur=1.8,o=.5,take=1)
# 14-15
for n,k in enumerate(("14a","14b","14c")): taiko(S[k]+.02,1.15,dur=1.5,take=n%2); fx("st-build-pulse",S[k],.34+.06*n,dur=E1[k]-S[k]+.02,o=.03,i_=.05,take=n)
fx("water-gush",S["14a"]+.02,.30,dur=E1["14b"]-S["14a"],o=.3,take=3,i_=.15); fx("groan-man",S["14a"]+.55,.35,dur=.8,o=.3,take=1); fx("ship-groan",S["14a"]+.3,.4,dur=1.2,o=.5)
fx("splash-small",S["14b"]+SC["14"][0],.6); fx("bucket-splash",S["14b"]+SC["14"][0]+.45,.6,dur=.7,o=.3,p=.5); fx("floorboards",S["14c"]+.3,.35,dur=1.3,o=.4); fx("splash-small",S["14c"]+.72,.55,take=1,p=-.4); fx("ax-violin",S["14c"]+.7,.42,dur=1.25,o=.04,i_=.3)
fx("splash-small",S["15a"]+.15,.6); fx("bucket-splash",S["15a"]+.75,.85,dur=1.4,o=.6); amb("stream",S["15a"]+.7,S["15c"],.22,i_=.1,o=.05); fx("cg-fiddle-note",S["15a"]+.55,.30,dur=1.2,o=.02,i_=.3)
fx("splash-big",S["15b"]+.35,.9,take=0,p=-.5); fx("re-h-warn",S["15b"]+.5,.75,skip=3,dur=S["15c"]-S["15b"]-.48,o=.05,i_=.1); fx("lt-root-creak",S["15b"]+.55,.8,dur=.5,o=.2); fx("gasp",S["15b"]+1.0,.45,dur=.5,o=.2)
amb("underwater-amb",S["15c"],S["16"],.55,i_=.02,o=.05); fx("lt-tree-rise",S["15c"]+.05,.55,dur=1.6,o=.25,i_=.1,af=DEEP); fx("re-h-unfold",S["15c"],.8,skip=2.5,take=1,dur=1.68,o=.02,i_=.15); taiko(S["15c"]+.03,1.0,af=DEEP)
# 16-19
fx("splash-small",S["16"]+.12,.8); fx("cloth-wring",S["16"]+.35,.35,dur=1.6,o=.5); fx("ax-violin",S["16"]+.15,.55,dur=S["17"]-S["16"]+.1,o=.1,i_=.5); fx("bs-sob",S["16"]+.35,.18,p=-.4)
fx("cl-bend",S["17"]+.75,.6,dur=1.9,o=.6,take=1); fx("golem-clay-squelch",S["17"]+.45,.35); fx("cl-rise",S["17"]+.9,.35,skip=8,dur=S["18"]-S["17"]-.95,o=.02,i_=.6)
for d in KN["18"]: tok(S["18"]+d,1.2,.05)
fx("gasp",S["18"]+1.95,.30,dur=.4,o=.2,take=1,p=-.4)
fx("cl-cello",S["19a"]+.1,.26,skip=8,dur=S["20"]-S["19a"],o=.6,i_=.6); fx("cloth-wring",S["19b"],.4,dur=1.0,o=.3); fx("iz-handsfeet",S["19b"]+.05,.35,dur=1.05,o=.2,af=LOW); taiko(S["19b"]+.05,.7,af=LOW); taiko(S["19b"]+.65,.8,dur=1.2,af=LOW)
# 20-23
fx("mourn",S["20"]+.05,.55,dur=S["21"]-S["20"]+.35,o=.6,i_=.3); fx("golem-clay-squelch",S["20"]+.55,.3); fx("water-plop",S["21"]+.05,.55); fx("drip-bowl",S["21"]+.6,.18,dur=1.3,o=.1); fx("breath-scared",S["21"]+1.0,.16,dur=.9,o=.3)
R=S["22a"]; fx("splash-big",R+.2,1.2); fx("wl-sting",R+.22,.95,skip=1.6,dur=1.7,o=.4); taiko(R+.22,1.2); fx("water-gush",R+.75,1.1,dur=1.6,o=.5,take=0,i_=.1); fx("waves-storm",R+.8,.8,dur=1.8,o=.6,i_=.2)
G=S["22b"]; fx("wood-clatter",G+.62,.9); fx("iz-handsfeet",G+.55,.8,dur=1.7,o=.2); taiko(G+.62,1.25,af=LOW); fx("re-h-fire",G+.1,.75,dur=S["23"]-G+.52,o=.012,i_=.3); fx("ship-groan",G+.6,.85,dur=1.7,o=.1); fx("water-gush",G+.8,.5,dur=S["23"]-G-.3,o=.02,take=2); fx("breath-panic",G+1.1,.3,dur=1.2,o=.2)
taiko(S["23"]+.5,1.5,dur=1.0); fx("golem-clay-squelch",S["23"]+.5,.6); fx("lt-root-creak",S["23"]+.9,.6,dur=.6,o=.1); fx("cl-swell",S["23"]+.88,.6,skip=13.3,dur=.65,o=.03,i_=.3)
# 24-26 full orchestra; the beat = his ladle
fx("cl-swell",S["24"],.95,skip=14.0,dur=E1["24"]-S["24"]+.05,o=.05,i_=.02); fx("sd-fire",S["24"],.50,dur=E1["24"]-S["24"]+.05,o=.05,i_=.05); amb("waves-storm",S["24"],S["26b"],.20,i_=.05,o=.1); fx("ship-groan",S["24"]+.4,.5,dur=2.2,o=.5,take=1)
for n,d in enumerate(SC["24"]): taiko(S["24"]+d,1.25,dur=1.2,take=n%2); taiko(S["24"]+d+.45,.6,dur=.8,take=1); fx("splash-small",S["24"]+d,.7,take=n%2,p=.4); fx("bucket-splash",S["24"]+d+.42,.75,dur=.8,o=.3,p=-.2)
for n,k in enumerate(("25a","25b","25c")): taiko(S[k]+.02,1.15,dur=1.3,take=n%2)
fx("cl-swell",S["25a"],.65,skip=17.95,dur=S["26b"]-S["25a"]+.1,o=.12,i_=.05); fx("splash-small",S["25b"]+SC["25"][0],.6); fx("bucket-splash",S["25b"]+.5,.5,dur=.6,o=.2); fx("floorboards",S["25c"]+.1,.35,dur=.7,o=.2); fx("groan-man",S["25a"]+.25,.3,dur=.6,o=.2)
for d in SC["26"]: taiko(S["26a"]+d,1.05,dur=1.0); fx("splash-small",S["26a"]+d,.6,p=.3); fx("bucket-splash",S["26a"]+d+.42,.6,dur=.7,o=.3,p=-.2)
fx("cloth-wring",S["26a"]+.2,.3,dur=1.8,o=.3); fx("wl-chase",S["26a"],.40,dur=S["27"]-S["26a"],o=.35,i_=.1,take=1)
for n,q in enumerate(C["lights3"]): taiko(q+.01,.85+.22*n,dur=1.0,take=n%2)
fx("splash-small",S["26c"]+.15,.5); fx("floorboards",S["26c"]+.2,.35,dur=.9,o=.3); fx("splash-small",S["26c"]+.8,.4,take=1)
# 27-30
fx("waves-stones",S["27"]-.15,.45,dur=1.6,o=.9,i_=.2); fx("lt-run-mud",S["27"]+.2,.5,dur=1.0,o=.3,p=-.3); fx("yo-lamp",S["27"]+.05,.50,dur=2.2,o=.6,i_=.15); fx("bus-release",S["27"]+.4,.60,dur=a("L24")-S["27"]-.42,o=.012,i_=.7)
A=S["28a"]; fx("iz-handsfeet",A+.35,.45,dur=1.2,o=.3,af=LOW); fx("cloth-wring",A+.4,.35,dur=1.1,o=.3); fx("re-h-warn",A+.3,.55,skip=4,dur=S["28b"]-A-.25,o=.15,i_=.5); fx("hs-shakuhachi",S["28b"],.30,skip=1,take=1,dur=S["28c"]-S["28b"]+.4,o=.5,i_=.2); fx("cl-cello",S["28c"]+.02,.5,skip=2.4,dur=S["29"]-S["28c"]+.9,o=.4,i_=.3)
F=S["29"]; fx("bb-cloth",F+.15,.4,dur=.5); fx("cl-swell",F+.1,.75,skip=15.9,take=1,dur=1.42,o=.02,i_=.5); fx("splash-big",F+1.22,1.2,take=1); fx("waves-storm",F+1.2,.8,dur=1.3,o=1.0,take=1,i_=.05); taiko(F+1.24,1.0,af=DEEP); fx("whimper-woman",F+.75,.22,dur=.6,o=.2,p=-.4,af=HI)
P=S["30"]; amb("waves-calm",P+.3,S["31a"],.05,af="lowpass=f=900"); fx("breath-scared",P+.35,.14,dur=.5,o=.2,p=-.1)
for d in KN["30"][:2]: tok(P+d,1.5,0,"lowpass=f=520,volume=2.4,aecho=0.8:0.6:70:0.35")
q=P+KN["30"][2]; fx("wood-crack",q,1.3,dur=1.4,o=.7,af="lowpass=f=850,volume=2,aecho=0.8:0.6:80:0.35"); fx("branch-crack",q,1.2,af="lowpass=f=900,volume=2"); taiko(q,.6,af=DEEP); fx("bubbles",q+.35,.18,dur=.7,o=.3,af=LOW); fx("blow-out",P+2.42,.18,dur=.4)
# 31-35
fx("waves-stones",S["31a"]+.05,.35,dur=1.3,o=.6,i_=.3)
for n,(d,r) in enumerate(((.15,.75),(.60,.75),(1.12,1.0))): fx("jg-twang",S["31b"]+d+(e("L25")-S["31b"]-.1 if False else 0),.42,dur=1.5,o=.9,af=f"asetrate=48000*{r},aresample=48000,lowpass=f=3200")
fx("yo-end",S["32"]+.1,.42,dur=e("L26")-S["32"]+.1,o=.6,i_=.4); fx("mourn",S["33"]+2.2,.24,skip=3,dur=C["stops"]-S["33"]-2.1,o=.05,i_=.8); fx("bs-sob",S["33"]+.12,.25,take=1,p=-.2)
Z=C["stops"]; fx("gasp",Z+.12,.35,dur=.4,o=.2,p=-.2)
for n in range(12): fx("water-plop",Z+.32+.075*n+.03*((n*7)%5),.16+.018*n,af=HI,p=((n*5)%9-4)/6)
amb("drip-ceiling",Z+.3,END,.16,i_=.2,o=.004,p=-.4); amb("drip-ceiling",Z+.45,END,.16,i_=.2,o=.004,take=1,p=.4)
fx("re-h-floor",S["34"]-.02,.55,dur=S["35"]-S["34"]+.6,o=.6,i_=.12); taiko(S["34"]+.02,.8,af=DEEP); fx("re-h-end",S["35"]+.05,.5,skip=1,dur=END-S["35"]-.05,o=.004,i_=.6); fx("waves-stones",END-1.75,.55,dur=1.75,o=.004,i_=.4,take=1)
# ---- voices always clear over the rest
sp=np.zeros(N)
for k,q in L.items(): x=load(f"{VO}/{k}.wav","highpass=70"); put(vox,x*(.172/rms(x)),q["at"]); sp+=seg(q["at"]-.1,q["voEnd"]+.12,.07)
sp=np.clip(sp,0,1); bed*=(1.0-.5*sp); orch*=(1.05-.72*sp); sfx*=(1-.5*sp)
rest=bp((bed+sfx+orch).mean(0),1000,4000); v14=bp(vox.mean(0),1000,4000); lev=lambda x,p,q: 20*np.log10(np.sqrt(np.mean(x[int(p*SR):int(q*SR)]**2))+1e-9)
for k,q in L.items():      # every line at least 8 dB over the rest where speech is understood
    d=lev(v14,q["at"],q["voEnd"])-lev(rest,q["at"],q["voEnd"])
    if d<8: r=1-(1-10**(-(8-d)/20))*seg(q["at"]-.1,q["voEnd"]+.1,.08); bed*=r; sfx*=r; orch*=r
mix=bed+sfx+orch+vox; mix[:,int(END*SR):]=0; f=int(.004*SR); mix[:,int(END*SR)-f:int(END*SR)]*=np.linspace(1,0,f)
mix/=np.max(np.abs(mix))/.95; os.makedirs(os.path.dirname(OUT),exist_ok=True); raw=OUT+".f32"; mix.T.astype(np.float32).tofile(raw)
inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",raw]; lufs=lambda i: float(subprocess.run(i+["-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr.rsplit("I:",1)[1].split("LUFS")[0])
g=-14.0-lufs(inp)
for _ in range(2):      # twice: the limiter takes a little away
    subprocess.run(inp+["-v","error","-af",f"volume={g:.2f}dB,alimiter=limit=0.80:attack=3:release=60:level=false","-ar",str(SR),"-ac","2",OUT],check=True); I=lufs(["ffmpeg","-hide_banner","-i",OUT]); g+=-14.0-I
os.remove(raw); print("LUFS",I)
rest=bp((bed+sfx+orch).mean(0),1000,4000); v14=bp(vox.mean(0),1000,4000); lev=lambda x,p,q: 20*np.log10(np.sqrt(np.mean(x[int(p*SR):int(q*SR)]**2))+1e-9)
print("voice over the rest, 1-4 kHz, dB:"," ".join(f"{k}:{lev(v14,q['at'],q['voEnd'])-lev(rest,q['at'],q['voEnd']):.0f}" for k,q in L.items()))
full=mix.mean(0); print("shot levels dB:"," ".join(f"{s}:{lev(full,S[s],min(E1[s],END)):.0f}" for s in S))
print("missing",sorted(set(missing))); json.dump(LOG,open(OUT.replace(".wav","-cues.json"),"w"))
