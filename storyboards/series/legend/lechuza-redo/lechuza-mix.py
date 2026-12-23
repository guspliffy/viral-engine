#!/usr/bin/env python3
"""La Lechuza, new version: the sound mix (22 Dec 2026), after sayona-mix.py. python3 CLIP/lechuza-mix.py [sound dir] [out.wav]; numpy + scipy; repo root, after make-timing.py.
THE TELL IS THE SOUND: her cry (cry-hers.wav) never stops for air; Nico's does; from cues.learned hers stops at cues.breaths (cry silent, one breath in: the same list drives her chest in board.mjs).
Real silences: shot 6 after the cut, the empty blanket (10d), the right wing (14b), the last breath (23). No crying before cues.cryOut. Every knot = a drum + a rope creak. The same latch closes 3b and opens 23. No hum, no old PotatoBrawl sounds."""
import sys, json, subprocess, os
import numpy as np
from scipy.signal import butter, sosfilt
D="storyboards/series/legend/lechuza-redo"; SD=sys.argv[1] if len(sys.argv)>1 else "/mnt/project-files/videos/folklore-legend/lechuza-redo/sound"; OUT=sys.argv[2] if len(sys.argv)>2 else "out/lz/mix.wav"; VO="out/lz/vo"; SR=48000
TM=json.load(open(f"{D}/timing.json")); C=TM["cues"]; L=TM["lines"]; END=C["black"]; DUR=TM["end"]; N=int(round(DUR*SR)); a=lambda k:L[k]["at"]; e=lambda k:L[k]["voEnd"]; S={str(s["shot"]):s["t0"] for s in TM["shots"]}
wd=lambda k,i:L[k]["words"][i][1]
def load(p,skip=0,af=None):
    c=["ffmpeg","-v","error"]+(["-ss",str(skip)] if skip else [])+["-i",p]+(["-af",af] if af else [])+["-ac","1","-ar",str(SR),"-f","f32le","-"]
    return np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,np.float32).astype(float)
def fade(x,i=.005,o=.03):
    x=x.copy(); n=int(i*SR); m=int(o*SR)
    if n and len(x)>n: x[:n]*=np.linspace(0,1,n)
    if m and len(x)>m: x[-m:]*=np.linspace(1,0,m)
    return x
bp=lambda x,lo,hi: sosfilt(butter(2,[lo,hi],"band",fs=SR,output="sos"),x)
rms=lambda x: float(np.sqrt(np.mean(x[np.abs(x)>.01]**2))) if np.any(np.abs(x)>.01) else 1.
tt=np.arange(N)/SR; seg=lambda p,q,r=.02: np.clip((tt-p)/r,0,1)*np.clip((q-tt)/r,0,1)
def pan(x,p=0): g=(p+1)*np.pi/4; return np.stack([x*np.cos(g),x*np.sin(g)])*1.414
sfx=np.zeros((2,N)); vox=np.zeros((2,N)); orch=np.zeros((2,N)); cry=np.zeros((2,N))
def put(B,x,at,g=1.,p=0):
    i=int(max(0,at)*SR); n=min(len(x),N-i)
    if n>0: B[:,i:i+n]+=pan(x[:n]*g,p)
# ---- the two cries
def loop(x,n,cf=.09):
    f=int(cf*SR); y=x.copy()
    while len(y)<n: y=np.concatenate([y[:-f],y[-f:]*np.linspace(1,0,f)+x[:f]*np.linspace(0,1,f),x[f:]])
    return y[:n]
hers=load(f"{SD}/cry-hers.wav"); hers*=.16/rms(hers); nico=load(f"{SD}/cry-nico.wav"); nico*=.16/rms(nico); inn=load(f"{SD}/raw-baby/lz-breath-in/p0-s7301.wav"); laugh=load(f"{SD}/raw-baby/lz-baby-laugh/p0-s7201.wav"); laugh*=.16/rms(laugh)
env=lambda x,s=.02: np.sqrt(np.convolve(x**2,np.ones(int(s*SR))/int(s*SR),"same"))
def onset(x,k=.25): q=env(x); return x[max(0,int(np.argmax(q>k*q.max()))-int(.02*SR)):]
inn=onset(inn); inn*=.16/rms(inn); laugh=onset(laugh)
def wall(x): return bp(x,180,1900)          # heard through shutters or a wall
def sing(x,p,q,g,pn=0,muf=False,i=.03,o=.05): y=fade(loop(x,int((q-p)*SR)),i,o); put(cry,wall(y)*1.5 if muf else y,p,g,pn)
H=C["herCry"]; Nc=C["nicoCry"]
sing(hers,C["cryOut"],S["5c"]+2.4,.62,.35,True); sing(hers,S["5c"]+2.4,C["cryStop"],.72,.25)              # the back door opens: it is suddenly clear
sing(hers,H[1][0],H[1][1],.72,-.1,o=.25); sing(nico,Nc[0][0],Nc[0][1],.50,-.3,o=.25)
sing(hers,H[2][0],S["13"],.50,.35); sing(nico,Nc[1][0],S["13"],.50,-.35)                               # 11-12: from two sides, alike
sing(hers,S["13"],S["14a"],.95,-.2); sing(nico,S["14a"]+.05,C["right"]+.9,.80,.2,o=.02)               # one ear on each wing
g0=C["gasp"]; put(cry,fade(inn[:int(.30*SR)],.01,.08),g0,.75,.2); sing(nico,g0+.5,Nc[2][1],.70,.1,o=.3)
def learned(p,q,g,muf,pn):                                                                            # the same endless cry, but now it breathes
    B=[b for b in C["breaths"] if p<=b[0]<q]; y=loop(hers,int((q-p)*SR)); m=np.ones(len(y)); T=np.arange(len(y))/SR+p
    for b0,b1 in B: m*=1-np.clip((T-b0)/.05,0,1)*np.clip((b1-T)/.05,0,1)
    y=fade(y*m,.25,.05); put(cry,wall(y)*1.5 if muf else y,p,g,pn)
    for b0,b1 in B: x=fade(inn[:int((b1-b0+.04)*SR)],.02,.12); put(cry,wall(x)*1.7 if muf else x,b0+.02,.40*g/.6,pn)
learned(C["learned"][0],S["21a"],.34,True,.5); learned(S["21a"],S["21b"],.62,True,.45); learned(S["21b"],S["22b"],.66,False,.3); learned(S["22b"],C["learned"][1],.85,False,0)
# ---- library
MAN={k:{x["id"]:x for x in json.loads(open(f"assets/{k}/ai/manifest.json").read().replace("NaN","null"))["sounds"]} for k in ("sfx","music")}; missing=[]; LOG=[]
def fx(i,at,g=.6,kind="sfx",skip=0,dur=None,o=.1,af=None,i_=.005,p=0,take=0,B=None):
    m=MAN[kind].get(i)
    f=f"assets/music/ai/lechuza/{i}-01.ogg" if i.startswith("lechuza2") else m and f"assets/{kind}/ai/{m['files'][take%len(m['files'])]}"
    if not f or not os.path.exists(f): missing.append(i); return
    x=load(f,skip,af)
    if i_<.1: n=int(.01*SR); v=np.sqrt(np.convolve(x**2,np.ones(n)/n,"same")); x=x[max(0,int(np.argmax(v>.3*v.max()))-int(.012*SR)):]
    x=fade(x[:int(dur*SR)] if dur else x,i_,o); put(orch if kind=="music" else sfx if B is None else B,x*(.16/rms(x)),at,g,p); LOG.append((round(at,2),i,g))
m=lambda i,at,g,**k: fx(i,at,g,"music",**k)
pit=lambda r: f"asetrate=48000*{r},aresample=48000"
def hit(at,g=1.,n=0): m("jg-taiko" if "jg-taiko" in MAN["music"] else "wl-hit",at,g*.9,dur=1.5,o=.9); fx("jg-taiko",at,g*.8,dur=1.3,o=.8,take=n)
def rope(at,g=.7,n=0): fx("ax-creak",at-.03,g,dur=.45,o=.15,af=pit(.72+.05*n),take=n,p=.25)
def wings(at,g=.7,n=0,low=.7,p=0): fx("tk-wings",at,g,dur=1.0,o=.4,af=pit(low),take=n,p=p); fx("vl-cloth-throw",at+.02,g*.7,af=pit(low),take=n+1,p=-p)
def feath(at,g=.4,d=.7,p=0,n=0): fx("dr-hair-hiss",at,g,dur=d,o=.3,i_=.06,p=p,take=n); fx("re-paper-flutter",at+.03,g*.5,dur=d,o=.3,i_=.06,p=p)
def claw(at,g=.5,d=.5,p=0,n=0): fx("mp-scratch",at,g,dur=d,o=.12,af=pit(.7),p=p,take=n)
def wind(p,q,g,i="storm-wind",n=0):
    t=p
    while t<q-.3: fx(i,t,g,dur=min(6.,q-t+.4),o=.5,i_=.4 if t>.1 else .02,take=n); t+=5.5; n+=1
NOT=wd("L20",1)
# air: inside almost none, outside it blows; nothing at all in the four silences
wind(0,S["2"]+.3,.16); wind(S["3c"],S["4a"],.08); wind(S["5c"]+2.4,S["6"],.30); fx("bb-crickets",S["6"]+.05,.05,dur=3.2,o=.2,i_=.2); wind(S["7a"],S["10d"],.34); wind(S["11"],S["14b"]-.2,.17); wind(S["15a"],S["16"],.16); fx("bb-crickets",S["16"],.07,dur=S["17"]-S["16"]+4.2,o=.6,i_=.6); wind(S["18a"],S["19a"],.15); wind(S["19a"],S["20"],.26); wind(S["21b"],C["lastBreath"]-.4,.14)
# 1-2 one friendly bar of bajo sexto, sagging into a wrong note; it stops dead on "not"
m("lechuza2-cue5",0,.62,dur=NOT,o=.012,i_=.004); m("wl-note",1.25,.30,dur=NOT-1.25,o=.012,af=pit(.94)); feath(.05,.42,.8,-.2); feath(.75,.34,.9,.2,1); claw(1.05,.3,.35,.3)
fx("dr-breath",NOT+.55,.28,dur=.6,o=.2); m("st-dread-low",NOT+.45,.55,dur=S["3b"]-NOT,o=.5,i_=.3)
# 3a-c slam, the eye, the bolt, the palms
for n,(d,g) in enumerate(((.42,.55),(.6,1.0))): fx("iron-slam",S["3a"]+d,g*.5,dur=.7,o=.4,take=n); fx("wl-slam",S["3a"]+d,g*.8,dur=.8,o=.4,take=n)
fx("vl-cloth-throw",S["3a"]+.05,.45); m("wl-hit",S["3a"]+.6,.55,dur=1.6,o=1.0); claw(S["3a"]+.8,.55,.45,.1,1); claw(S["3b"]+.15,.6,.7,.2,2); fx("wood-door-creak",S["3b"]+.1,.3,dur=.9,o=.2,af=pit(.8)); m("st-night-tremolo",S["3b"]-.1,.42,dur=S["3c"]-S["3b"]+.2,o=.15,i_=.3)
fx("iron-slam",S["3a"]+.74,.45,dur=.5,o=.3,take=2); fx("wood-door-creak",S["3a"]+.76,.6,dur=.5,o=.12,af=pit(.62)); m("wl-stabs",S["3a"]+.76,.5,dur=.55,o=.35); feath(S["3a"]+.74,.4,.5)      # she pushes back: the eye in the gap
BOLT=S["3b"]+1.3; LATCH=dict(skip=.23,take=3); fx("bs-latch",BOLT,.85,**LATCH); fx("ax-bolt",BOLT-.04,.55,dur=.5,o=.2)
for n,d in enumerate((.2,.62,1.02,1.4,1.78)): fx("wl-panel",S["3c"]+d,.26,dur=.12,o=.05,af=pit(1.5),take=n,p=-.2+.1*n)
put(cry,fade(laugh[:int(1.0*SR)],.02,.3),S["3c"]+.75,.42,.1)
for d in (.1,.8,1.5): feath(S["3c"]+d,.22,.35,-.2)
m("cl-high",S["3c"]+.1,.22,dur=S["4b"]-S["3c"]-.2,o=.08,i_=.6)
# 4-5 empty cradle, the cry, the bolt, the rule, he crawls out
for d in (.05,.55): fx("kr-basket-creak",S["4a"]+d,.36,dur=.4,o=.15)
m("wl-sting",S["4a"]+.6,.55,dur=.42,o=.05); m("wl-stabs",C["cryOut"]+.05,.45,dur=.6,o=.4)
fx("ax-bolt",S["5a"]+.05,.5,dur=.4,o=.1); fx("wl-panel",S["5a"]+.2,.45,dur=.2); m("hs-low-strings",S["5a"],.50,dur=S["5b"]-S["5a"]+.3,o=.5,i_=.3); m("st-dread-low",S["5b"],.34,dur=S["5c"]-S["5b"],o=.4,i_=.5)
fx("bus-heart",S["5b"]+1.9,.45,dur=1.7,o=.3); m("hk-climb",S["5c"],.62,skip=3,dur=S["6"]-S["5c"],o=.012,i_=.5)
feath(S["5c"]+.1,.25,.6,.1); fx("kr-basket-creak",S["5c"]+1.6,.45,dur=.6,p=.1); fx("vl-sheet-slide",S["5c"]+2.1,.5,dur=.8,p=.1); fx("wood-door-creak",S["5c"]+2.4,.55,dur=1.1,o=.3)
for n,d in enumerate((3.1,3.5,3.9)): fx("wl-panel",S["5c"]+d,.16,dur=.1,o=.05,af=pit(1.5),take=n)
# 6 the silence: only the laugh, feathers, the smile opening
put(cry,fade(laugh[:int(1.1*SR)],.02,.3),S["6"]+.45,.60,-.1); feath(S["6"]+1.0,.20,.6); fx("ax-creak",S["6"]+1.55,.22,dur=.5,o=.2,af=pit(.55)); m("wl-note",S["6"]+1.62,.40,dur=1.5,o=.4,af=pit(.7)); put(cry,fade(laugh[int(.9*SR):int(2.2*SR)],.02,.3),S["6"]+2.15,.66,-.1)
# 7 the gate of wings
m("wl-stabs",S["7a"]+.02,.8,dur=.8,o=.4); fx("kr-basket-creak",S["7a"]+.1,.4,dur=.3); m("wl-chase",S["7a"]+.05,.45,dur=1.35,o=.05); wings(C["gate"]-.25,1.0,0,.55,-.4); wings(C["gate"]+.03,1.0,2,.6,.4); hit(C["gate"]+.12,.6); wings(S["7a"]+1.3,1.0,4,.5); fx("storm-wind",S["7a"]+1.2,.6,dur=2.4,o=1.2,i_=.1,take=1)
wings(S["7b"]+.1,.4,5,.55,.3); fx("bb-cloth",S["7b"]+.6,.35,dur=.3); m("wl-note",S["7b"]+.62,.6,dur=1.6,o=1.0)
# 8-9 the roof, the first knot, the claw
m("re-h-open",S["8"]-.05,.62,dur=S["9a"]-S["8"]+.3,o=.5); hit(S["8"],.75); m("lechuza2-cue4",S["9a"],.62,dur=S["9b"]-S["9a"]+.2,o=.1,i_=.1); fx("dr-cloth-rasp",S["9a"]+.05,.6,dur=.6); fx("dr-cloth-rasp",S["9a"]+.9,.4,dur=.5,take=1)
hit(C["firstKnot"],1.05); rope(C["firstKnot"],.9); m("wl-hit",C["claw"]+.15,.7,dur=1.3,o=.8); claw(C["claw"]+.12,1.0,.8,0,0); fx("jg-gravel",C["claw"]+.25,.6,dur=.9,o=.4); fx("wl-panel",C["claw"]+.3,.55,dur=.3)
# 10 she is pulled down knot by knot
m("wl-chase",S["10a"],.55,dur=S["10d"]-S["10a"],o=.012,i_=.1); m("jg-taiko" if "jg-taiko" in MAN["music"] else "st-build-pulse",S["10a"],.4,dur=S["10d"]-S["10a"],o=.02,i_=.1)
for n,(c,v) in enumerate(C["knots"][:3]): hit(c+.12,.95+.12*n,n); rope(c+.10,.85,n+1); m("wl-stabs",c+.12,.45+.12*n,dur=.6,o=.4); wings(c+.2,.75,n,.55,(-1)**n*.3)
wings(S["10a"]+.02,.8,6,.45); fx("ax-creak",S["10b"]+.8,.5,dur=.2,af=pit(1.6)); fx("vl-sheet-slide",S["10b"]+.75,.6,dur=.6); fx("vl-cloth-throw",C["bundle"]-.1,.6); fx("vl-cloth-throw",S["10d"]-.02,.7); fx("jg-gravel",S["10d"]+.02,.6,dur=.5,o=.25)
fx("dr-breath",S["10d"]+.45,.42,dur=.45,o=.15); fx("bb-cloth",S["10d"]+.95,.40,dur=.5,o=.2); m("wl-note",S["10d"]+1.45,.34,dur=.8,o=.5,af=pit(.75))          # then nothing: the empty blanket
# 11-12 twelve; which wing
hit(C["knots"][3][0],1.15,1); rope(C["knots"][3][0],1.0,3); m("st-dread-low",S["11"]+.1,.6,dur=S["12a"]-S["11"],o=.4,i_=.1); fx("vl-cloth-throw",S["11"]+.22,.5,af=pit(.5)); feath(S["11"]+.45,.3,.9)
m("lechuza2-cue3",S["12a"],.48,dur=S["12c"]-S["12a"],o=.3,i_=.3); feath(C["his"],.40,.4,-.6); feath(C["yours"],.40,.4,.6,1); rope(S["12b"]+.15,.6,0); rope(S["12b"]+1.4,.7,2); rope(S["12b"]+2.5,.8,4); m("cl-high",S["12b"]+.3,.25,dur=2.6,o=.2,i_=.8); fx("bus-heart",S["12c"]+.02,.7,dur=1.3,o=.2)
# 13-15 the wrong wing, the silent wing, he breathes, pull
m("st-night-tremolo",S["13"]+.8,.62,dur=S["14a"]-S["13"]-.8,o=.05,i_=1.4); m("cl-swell",S["13"]+.6,.42,skip=6,dur=S["14a"]-S["13"]-.6,o=.05,i_=1.2)
for n in range(5): feath(S["13"]+1.1+.36*n,.22+.05*n,.35,-.7+.1*n,n)
fx("vl-cloth-throw",S["14a"]+.02,.5); feath(S["14a"]+.15,.4,.4,.2); fx("bus-heart",S["14b"]+.05,.26,dur=1.2,o=.3)
m("re-h-panic",S["15a"],.62,dur=C["free"]-S["15a"]+.25,o=.25,i_=.05); feath(S["15a"]+.05,.7,1.1,0,2); feath(S["15a"]+.8,.6,.8,0,3); feath(S["15b"]+.05,.7,.7,0,1); m("wl-hit",S["15b"]+.45,.5,dur=1.2,o=.8); fx("vl-cloth-throw",S["15c"]+.05,.75); fx("jg-gravel",S["15c"]+.32,.5,dur=.5,o=.2); wings(S["15c"]+.7,.45,3,.45,-.5); claw(S["15c"]+.95,.35,.3,-.5)
# 16-18 calm, "Grandma's" voice, it wasn't
m("lechuza2-cue5",S["16"]+.15,.60,dur=e("L14")-S["16"]+.35,o=.35,i_=.6); fx("bb-cloth",S["16"]+.4,.25,dur=.6); fx("bb-cloth",S["16"]+1.2,.25,dur=.5); feath(S["16"]+2.0,.13,1.3,.6)
m("hs-low-strings",e("L14")+.05,.40,dur=S["18b"]-e("L14"),o=.1,i_=.6); fx("bus-heart",S["18a"]+1.6,.4,dur=1.0,o=.2); m("wl-stabs",S["18b"]+.6,.85,dur=.8,o=.5); m("wl-note",S["18b"]+.02,.5,dur=1.8,o=.6,af=pit(.7)); feath(S["18b"]+.58,.5,.3,.4)
# 19 SHE BREATHES IN: everything goes with it
b=C["breathIn"]; y=np.interp(np.arange(int(len(inn[:int(1.2*SR)])*1.25))/1.25,np.arange(int(1.2*SR)),np.pad(inn[:int(1.2*SR)],(0,max(0,int(1.2*SR)-len(inn))))); put(cry,fade(y,.02,.2),b,1.25,0); fx("dr-breath",b,.75,dur=1.6,o=.3,af=pit(.55),i_=.1); m("cl-swell",b-.1,.75,skip=5,dur=S["19b"]-b+.1,o=.012,i_=1.0); feath(b+.3,.5,.9,-.3,1); feath(b+.6,.6,.9,.3,2); fx("tk-tik",b+.9,.3)
for n in range(12): fx("tk-tik",S["19b"]+.05+.042*n,.5,take=n,p=.3-.05*n)
rope(S["19b"]+.05,.5,4); m("wl-hit",S["19b"]+.55,.8,dur=1.9,o=1.3); fx("dr-cloth-rasp",S["19b"]+.3,.35,dur=.7,o=.3); m("st-dread-low",S["19c"],.45,dur=1.9,o=.3,i_=.2); wings(S["19c"]+1.2,1.0,0,.45); wings(S["19c"]+1.45,.6,2,.45,.5)
# 20-22 safe, then not
fx("ks-bar",S["20"]+.33,.75,dur=.6,o=.3); fx("wl-slam",S["20"]+.33,.35,dur=.5,o=.3); m("lechuza2-cue5",S["20"]+.3,.45,skip=4,dur=C["laugh"]+.45-S["20"]-.3,o=.35,i_=.2)
m("hs-low-strings",C["laugh"]+.5,.4,dur=S["21a"]-C["laugh"]+1.6,o=.5,i_=.6); fx("wood-door-creak",S["21a"]+.15,.25,dur=.6,o=.2,af=pit(.9)); m("wl-note",C["breaths"][0][0]+.05,.5,dur=1.4,o=.8,af=pit(.8)); m("wl-note",C["breaths"][1][0]+.1,.55,dur=1.6,o=.9,af=pit(.7))
fx("wl-slam",S["22a"]+.02,.7,dur=.7,o=.3,take=1); m("re-h-panic",S["22a"],.42,skip=2,dur=S["22b"]-S["22a"]+.1,o=.2,i_=.1); m("st-night-tremolo",S["22b"],.40,dur=S["23"]-S["22b"]+.3,o=.2,i_=.4)
# 23 the last picture: neck, one breath in the silence, the latch of shot 3b
for n,d in enumerate((.02,.3,.55,.8)): fx("ax-creak",C["turnHead"]+d,.34+.06*n,dur=.35,o=.15,af=pit(.5),take=n)
m("hk-climb",C["turnHead"]-.2,.72,skip=13,dur=C["lastBreath"]-.35-C["turnHead"]+.2,o=.012,i_=.4); m("wl-stabs",C["turnHead"]+1.0,.5,dur=.55,o=.2)
put(cry,fade(inn[:int(.75*SR)],.02,.2),C["lastBreath"],1.1,0); fx("dr-breath",C["lastBreath"],.45,dur=.8,o=.2,af=pit(.6),i_=.05); fx("bs-latch",C["latch"],1.0,**LATCH); fx("wood-door-creak",C["latch"]+.16,.5,dur=END-C["latch"]-.16,o=.006,af=pit(.9))
# ---- voices: level, always clear over the rest
sp=np.zeros(N)
for k,q in L.items(): x=load(f"{VO}/{k}.wav",af="highpass=70"); put(vox,x*(.172/rms(x)),q["at"]); sp+=seg(q["at"]-.1,q["voEnd"]+.12,.07)
sp=np.clip(sp,0,1); orch*=(.95-.72*sp); sfx*=(1-.6*sp); cryV=np.stack([c-.75*bp(c,900,3800) for c in cry])*.30; cry=cry*(1-sp)+cryV*sp
for k in ("L01","L05","L08","L09","L11","L12","L18","L23"): q=1-.38*seg(L[k]["at"]-.1,e(k)+.1,.08); orch*=q; sfx*=q; cry*=q
still=np.ones(N)                                                     # the real silences: score out
for p,q in ((S["6"],S["6"]+1.5),(S["10d"]+1.95,S["11"]),(S["14b"]-.55,C["gasp"]),(C["lastBreath"]-.32,END)): still*=1-seg(p,q,.03)
orch*=still
mix=cry+sfx+orch+vox; mix[:,int(END*SR):]=0; f=int(.004*SR); mix[:,int(END*SR)-f:int(END*SR)]*=np.linspace(1,0,f)
mix/=np.max(np.abs(mix))/.95; os.makedirs(os.path.dirname(OUT),exist_ok=True); raw=OUT+".f32"; mix.T.astype(np.float32).tofile(raw)
inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",raw]; I=float(subprocess.run(inp+["-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr.rsplit("I:",1)[1].split("LUFS")[0])
subprocess.run(inp+["-v","error","-af",f"volume={-14.3-I:.2f}dB,alimiter=limit=0.80:attack=3:release=60:level=false","-ar",str(SR),"-ac","2",OUT],check=True); os.remove(raw)
lev=lambda x,p,q: 20*np.log10(np.sqrt(np.mean(x[int(p*SR):int(q*SR)]**2))+1e-9)
rest=bp((cry+sfx+orch).mean(0),1000,4000); v14=bp(vox.mean(0),1000,4000)
print("voice over the rest, 1-4 kHz, dB:"," ".join(f"{k}:{lev(v14,q['at'],q['voEnd'])-lev(rest,q['at'],q['voEnd']):.0f}" for k,q in L.items()))
full=mix.mean(0); print("levels dB per shot:"," ".join(f"{s['shot']}:{lev(full,s['t0'],min(s['t1'],END)):.0f}" for s in TM["shots"]))
P=lambda p,q: round(lev(full,p,q),1); print("start",P(0,.4),"| silences: 6",P(S["6"]+.05,S["6"]+.4),"empty",P(S["11"]-.25,S["11"]-.02),"right wing",P(S["14b"]+.3,C["gasp"]-.05),"before last breath",P(C["lastBreath"]-.3,C["lastBreath"]-.02),"| breaths",[P(b0,b1) for b0,b1 in C["breaths"]],"| knots",[P(c[0]+.1,c[0]+.5) for c in C["knots"]])
print("missing",sorted(set(missing))); json.dump(LOG,open(OUT.replace(".wav","-cues.json"),"w"))
