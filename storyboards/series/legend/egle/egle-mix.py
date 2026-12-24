#!/usr/bin/env python3
"""White foam, red foam: the sound mix (24 Dec 2026), on timing.json and on the picture's own movements (the offsets come from legend-eg-scene-a/b/c.mjs).
python3 storyboards/series/legend/egle/egle-mix.py [out.wav]      needs numpy + ffmpeg; from the repo root after make-timing.py
TWO WAVES, COUNTED = the legend's sound: wave() plays the same two recordings in every call, the second one deeper and longer.
EGLE'S TUNE = tune(): one plucked gusli string (kankles) played as a sampler: happy 2-11, too big in 25b, cheerful in 27, stops dead on "him." (29b).
THE TREMBLE = trem(): one high violin note from 20b on; out only where the film is really silent (23, the black of 26, the red), louder in 34, cut with the picture.
REAL SILENCES = hush(): before the leap (11), after the latch (19b), the black after the crash (26), the red (33)."""
import sys, json, subprocess, os
import numpy as np
D="storyboards/series/legend/egle"; OUT=sys.argv[1] if len(sys.argv)>1 else "out/legend-egle/mix.wav"; VO="out/legend-egle/vo"; SR=48000
TM=json.load(open(f"{D}/timing.json")); C=TM["cues"]; L=TM["lines"]; END=C["black"]; DUR=TM["end"]; N=int(round(DUR*SR)); a=lambda k:L[k]["at"]; e=lambda k:L[k]["voEnd"]; w=lambda k,i:L[k]["words"][i][1]; S={s["shot"]:s["t0"] for s in TM["shots"]}; E1={s["shot"]:s["t1"] for s in TM["shots"]}
W0=C["w0"]; RED=C["red"]; LEAP=C["leap"]; PER=2.15
SHELF=json.load(open("assets/sfx/horror-shelf.json")); BAN=set(SHELF["banned"]); SH={x["id"]:x for x in SHELF["sounds"]}; missing=[]; LOG=[]; CACHE={}
def load(p,af=None):
    if (p,af) not in CACHE: CACHE[p,af]=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p]+(["-af",af] if af else [])+["-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).astype(float)
    return CACHE[p,af]
def fade(x,i=.005,o=.03):
    x=x.copy(); n=min(int(i*SR),len(x)); m=min(int(o*SR),len(x))
    if n: x[:n]*=np.linspace(0,1,n)
    if m: x[-m:]*=np.linspace(1,0,m)
    return x
rms=lambda x: float(np.sqrt(np.mean(x[np.abs(x)>.01]**2))) if np.any(np.abs(x)>.01) else 1.
def bp(x,lo,hi):                                                                 # a band by FFT, soft edges (a third of an octave)
    n=1<<int(np.ceil(np.log2(len(x)))); f=np.maximum(np.fft.rfftfreq(n,1/SR),1); g=np.clip(3*np.log2(f/lo)+1,0,1)*np.clip(3*np.log2(hi/f)+1,0,1); return np.fft.irfft(np.fft.rfft(x,n)*g,n)[:len(x)]
tt=np.arange(N)/SR; seg=lambda p,q,r=.02: np.clip((tt-p)/r,0,1)*np.clip((q-tt)/r,0,1)
def pan(x,p=0):                                                                  # p = place, or (from, to): the sound travels
    g=(np.linspace(p[0],p[1],len(x)) if isinstance(p,tuple) else p); g=(g+1)*np.pi/4; return np.stack([x*np.cos(g),x*np.sin(g)])*1.414
bed=np.zeros((2,N)); sfx=np.zeros((2,N)); vox=np.zeros((2,N)); orch=np.zeros((2,N)); high=np.zeros((2,N)); HUSH=[]
def put(B,x,at,g=1.,p=0):
    i=int(max(0,at)*SR); n=min(len(x),N-i)
    if n>0: B[:,i:i+n]+=pan(x[:n]*g,p)
def get(i,take=0,af=None):
    m=SH.get(i)
    if not m or i in BAN: missing.append(i); return None,None,None
    q=m["takes"][take%len(m["takes"])]; return m,q,load(q["file"],af)
def fx(i,at,g=.6,skip=0,dur=None,o=.1,af=None,i_=.005,p=0,take=0,B=None):      # g 1 = as loud as a voice; short attack = its onset lands on `at`
    m,q,x=get(i,take,af)
    if m is None: return
    x=x[int((skip+(q.get("skip") or 0))*SR):]
    if i_<.1 and len(x): n=int(.01*SR); y=x[:3*SR]; env=np.sqrt(np.convolve(y**2,np.ones(n)/n,"same")); x=x[max(0,int(np.argmax(env>.3*env.max()))-int(.012*SR)):]
    x=fade(x[:int(dur*SR)] if dur else x,i_,o); put((orch if m["kind"]=="music" else sfx) if B is None else B,x*(.16/rms(x)),at,g,p); LOG.append((round(at,2),i,g))
def amb(i,t0,t1,g,o=.5,i_=.4,p=0,take=0,af=None):                                # a bed as long as wanted: the takes one after the other, crossfaded
    t=t0; n=0
    while t<t1-.05:
        m,q,x=get(i,take+n,af)
        if m is None: return
        x=x[int((q.get("skip") or 0)*SR):]; d=min(len(x)/SR,t1-t); last=t+d>=t1-.05
        put(bed,fade(x[:int(d*SR)]*(.16/rms(x)),i_ if n==0 else .5,o if last else .5),t,g,p); t+=d-(0 if last else .5); n+=1
    LOG.append((round(t0,2),i,g))
def flat(x,win=.35): n=int(win*SR); v=np.sqrt(np.convolve(np.pad(x**2,n,"edge"),np.ones(n)/n,"same")[n:-n])+1e-5; return x/v*.16          # the same loudness all along
def held(i,take,s0,s1,dur):                                                       # one long note: a steady piece of a recording, looped with long crossfades
    m,q,x=get(i,take)
    if m is None: return np.zeros(int(dur*SR))
    x=flat(x[int(s0*SR):int(s1*SR)]); c=min(int(.7*SR),len(x)//3); r=np.sin(np.linspace(0,np.pi/2,c)); y=np.zeros(int(dur*SR)+2*len(x)); k=0; j=0
    while k<dur*SR:
        z=x[(j*4801)%(len(x)//5):].copy(); z[-c:]*=r[::-1]
        if j: z[:c]*=r
        y[k:k+len(z)]+=z; k+=len(z)-c; j+=1
    return y[:int(dur*SR)]
def bend(x,rate): return np.interp(np.cumsum(rate)-rate[0],np.arange(len(x)),x)    # rate per output sample: a string that is tuned while it sounds
R=lambda r,extra="": f"asetrate=48000*{r},aresample=48000"+(","+extra if extra else "")  # the shelf's files are read as 48 kHz
def pre(i,take=0): return SH[i]["takes"][take%len(SH[i]["takes"])]["file"]
SRC={}
def rate(i,r,take=0,extra=""):                                                    # pitch and speed by r, whatever the file's own sample rate
    p=pre(i,take)
    if p not in SRC: SRC[p]=int(subprocess.run(["ffprobe","-v","error","-select_streams","a:0","-show_entries","stream=sample_rate","-of","csv=p=0",p],capture_output=True,text=True,check=True).stdout.strip().strip(","))
    return f"asetrate={int(SRC[p]*r)},aresample=48000"+(","+extra if extra else "")
FAR="lowpass=f=700,volume=1.5"; MUF="lowpass=f=420,volume=2"; ROOM="aecho=0.8:0.6:90|170:0.3|0.18"; HALL="aecho=0.8:0.6:160|310|520:0.4|0.28|0.18"
def drum(at,g=.9,r=1.,dur=1.6,p=0,take=0,ex=""): fx("re-temple-drum",at,g,dur=dur,o=min(1.2,dur*.7),p=p,take=take,af=rate("re-temple-drum",r,take,ex))
def heart(at,g=.9):
    for d,v in ((0,1),(.26,.7)): drum(at+d,g*v,.62,.55,ex="lowpass=f=190,volume=2.2")
def drop(at,g=.4,p=0,r=1.,take=1,ex=ROOM): fx("drip-bowl",at,g,dur=.75,o=.4,p=p,take=take,af=rate("drip-bowl",r,take,ex))
def ring(at,hz,g=.3,p=0,dur=1.4): fx("s2-ring",at,g,dur=dur,o=dur*.8,p=p,take=1,af=rate("s2-ring",hz/1255,1))
# ---- the two waves: the break lies on `at`, it stands at + .7
def wave(at,n,g=.9,end=None,p=0):
    r=(1.,.8)[n]; s0,br,ln=((18.75,19.17,2.1),(.35,.86,3.0))[n]; x=get("waves-storm",1,rate("waves-storm",r,1))[2]
    x=x[int(s0/r*SR):int((s0/r+ln+.45)*SR)]; q=at-(br-s0)/r; d=len(x)/SR if end is None else min(len(x)/SR,end-q)
    put(sfx,fade(x[:int(d*SR)],.25,min(.9,d*.4))*(.16/rms(x)),q,g,p); LOG.append((round(at,2),f"wave {n+1}",g))
    if n==0: y=get("waves-stones",0)[2][int(16.35*SR):int(18.2*SR)]; put(sfx,fade(y,.1,.7)*(.16/rms(y)),at+.05,g*.4,p+.2)
    else: drum(at,g*.55,.55,1.3,ex="lowpass=f=160,volume=2")
# ---- Egle's tune: one gusli string; (beat, half steps over D4); 8 beats a phrase
PLUCK=fade(get("by-lull",1)[2][int(.085*SR):int(3.2*SR)],.001,.4); PLUCK=PLUCK*(.16/rms(PLUCK[:SR]))
TUNE=[(0,7),(1,4),(2,5),(3,2),(4,4),(5,0),(8,2),(9,4),(10,5),(11,7),(12,4),(13,2),(16,7),(17,4),(18,5),(19,2),(20,4),(21,0)]; BASS=[(0,-12),(3,-5),(5,-12),(8,-5),(11,-12),(13,-5),(16,-12),(19,-5),(21,-12)]
def pl(at,st,g=.4,p=0,ln=1.7,stop=None):
    x=np.interp(np.arange(0,len(PLUCK)-1,2**(st/12)),np.arange(len(PLUCK)),PLUCK); d=ln if stop is None else min(ln,stop-at)
    if d>.03: put(orch,fade(x[:int(d*SR)],.001,min(.5,d*.4) if stop is None or at+ln<stop else .012),at,g,p)
def tune(t0,t1,g=.4,beat=.34,st=0,dead=False,ln=1.7,p=-.12):
    n=0
    while t0+24*n*beat<t1:
        for q,sc in ((TUNE,1.),(BASS,.6)):
            for b,s in q:
                t=t0+(b+24*n)*beat
                if t<t1-.05: pl(t,s+st,g*sc*(1.12 if b%8==0 else 1-.05*(b%3)),p+(.25 if sc<1 else 0),ln,t1 if dead else None)
        n+=1
    LOG.append((round(t0,2),"tune",g))
def warm(t0,t1,g=.3,skip=11,i_=.4,o=.5,af=None): fx("st-dawn-release",t0,g,skip=skip,dur=t1-t0,i_=i_,o=o,af=af)
def hush(p,q,r=.05): HUSH.append((p,q,r))
# ================================================= under the sea (1-6)
amb("underwater-amb",0,S["7"],.20,i_=.02,o=.12,af="lowpass=f=900"); drum(.02,.85,.6)
fx("tk-wet-slide",0,.75,dur=S["2"],o=.15,take=2,p=(-.4,.4)); fx("leather-rub",.15,.38,skip=1.6,dur=1.8,o=.3,i_=.05,af=rate("leather-rub",.75)); fx("low-breath",1.38,.55,dur=.75,o=.3)
x=held("cg-m01-low",0,3.6,5.3,3.0); n=int((S["2"]+.02)*SR); u=np.linspace(0,1,n); put(orch,fade(bend(x,2**((2.6*u**1.6)/12))*(.35+.75*u),.04,.02),0,1.0); LOG.append((0,"cg-m01-low tightens",1.0))
warm(S["2"]+.02,S["3"]+.25,.60,i_=.15); fx("bb-cloth",C["hug"]+.25,.35,dur=.6,o=.3); fx("s2-happy",C["hug"]+.12,.14,take=1); M2=w("L02",4)
pl(M2,12,.42); pl(M2,0,.62); pl(M2+.03,-12,.45); fx("tk-wet-slide",e("L02"),.30,dur=.8,o=.4,take=1); fx("sack-thump",e("L02")+.45,.35,af=rate("sack-thump",.7))
t=S["3"]+.5
while t<S["4"]-.45: heart(t,1.15); t+=1.35
fx("s2-m-glass",S["3"]+.1,.42,dur=S["4"]-S["3"]+.2,i_=.5,o=.6); EG=w("L03",7); fx("giggle-child",EG+.15,.16,skip=1.25,dur=1.5,o=.5,take=2,p=(-.3,.1),af=HALL); pl(w("L03",8)+.72,0,.30); fx("hand-pat",w("L03",8)+.7,.28,take=1)
B4=S["4"]; fx("ship-groan",B4+.05,.85,skip=6.3,dur=S["5"]-B4-.05,o=.5,p=(.9,-.9),i_=.12); fx("kr-chain-wood",B4+.95,.30,take=1,p=.45); fx("kr-chain-wood",B4+1.75,.35,take=0,p=.1); fx("kr-chain-wood",B4+2.6,.30,take=2,p=-.4); fx("waves-hull",B4+.2,.30,af=FAR,p=(.6,-.3),dur=2.7,o=.6)
fx("ax-brass",B4+.6,.62,dur=S["5"]-B4-.5,i_=.9,o=.35); drum(B4+.75,.6,.6); fx("tk-wet-slide",B4+.7,.35,dur=1.3,o=.4,take=2); fx("s2-scared",B4+1.0,.14,take=2)
RG=(587.3,740,880,740,1174.7)
for n,q in enumerate(L["L05"]["words"]): ring(q[1]+.03,RG[n%5]*2,.17,(-.6,.5,-.2,.6,0)[n]); drop(q[1]+.05,.16,(.5,-.5,.3,-.3,0)[n],1.3)
V5=e("L05")
for d,hz,p in ((-.10,587.3,-.4),(-.06,740,-.1),(.0,880,.3),(.25,987.8,.5),(.38,1174.7,0)): ring(V5+d,hz,.42,p,1.6)
pl(V5+.40,12,.30); fx("s2-m-glass",S["5"]+.05,.26,skip=2,dur=S["6"]-S["5"]+.1,i_=.4,o=.4)
fx("men-laugh",S["6"]+.05,.30,dur=2.4,o=.9,take=1,af="lowpass=f=330,volume=2.5,"+HALL,p=(-.2,-.7),i_=.2); fx("ax-cello",S["6"]+.05,.75,dur=S["7"]-S["6"]-.05,i_=.25,o=.10,take=1); fx("bubbles",S["6"]+.7,.18,dur=1.6,o=.5,p=.5,af=rate("bubbles",.6))
# ================================================= the arrival (7-9)
A=S["7"]; BU=A+.75                                                                # his crown breaks through
fx("bus-release",A,1.75,dur=E1["7"]-A+.35,o=.5,i_=.01); fx("bb-resolve",BU,.75,skip=2.4,dur=1.9,o=.6,i_=.12,take=0,af="highpass=f=250"); drum(A+.01,.8,.8); drum(BU,1.15,.8,2.0); drum(BU+.65,.8,.8); drum(BU+1.2,.8,.8)
fx("waves-storm",A-.12,.6,dur=E1["7"]-A+.5,i_=.12,o=.8); fx("splash-big",BU,1.2); fx("splash-big",BU+.12,.7,take=1,p=.4); fx("water-gush",BU+.35,.55,dur=1.9,o=.8,take=2,i_=.15,p=-.2); fx("bucket-splash",BU+.9,.5,p=.5)
fx("giggle-child",BU+.75,.50,skip=1.2,dur=1.6,o=.4,take=2,p=.3); fx("s2-happy",BU+.55,.42,take=1,p=-.4); fx("s2-happy",BU+.95,.35,take=3,p=.1); fx("gulls",A+1.2,.22,dur=3,o=1.2,take=1,p=-.5)
amb("waves-calm",S["8"]-.2,S["11b"]+.05,.15,o=.08); amb("waves-calm",LEAP+1.2,S["13"],.13,take=1,o=.1); amb("wind-grass",S["9c"],S["13"],.08,i_=.3,o=.08)
tune(S["8"]+.12,S["9b"]-.1,.62); warm(S["8"]+.1,S["9b"]+.2,.55,i_=.5); fx("sack-thump",S["8"]+.5,.42,af=rate("sack-thump",.65)); fx("sand-hiss",S["8"]+.45,.22,dur=1.0,o=.6,take=2)
wave(w("L07",8),0,.42); wave(S["9a"]-.12,1,.55); fx("waves-stones",S["9a"]+.2,.30,skip=.5,dur=1.7,o=.7,take=1,i_=.2)                                                       # wave two is the one that runs round her feet
DEAD=e("L08"); amb("underwater-amb",S["9b"]-.05,DEAD,.30,i_=.1,o=.10,take=1,af="lowpass=f=700"); fx("s2-m-glass",S["9b"],.55,skip=1,dur=DEAD-S["9b"]+.02,i_=.3,o=.07,af=rate("s2-m-glass",.5,0))
for q in L["L08"]["words"][5:9]: ring(q[1]+.04,587.3,.10,.3)
drum(S["9c"]+.02,.7,.55); fx("wind-grass",DEAD+.02,.32,dur=S["10"]-DEAD+.2,o=.25,i_=.12); fx("sand-hiss",DEAD+.32,.16,dur=.7,o=.3,take=3,p=-.3); fx("breath-slow",DEAD+.1,.12,dur=.9,o=.4,i_=.1,take=1,p=-.2)
# ================================================= the call (10-12)
NM=S["10"]+min(1.0,(W0["a"]-S["10"])*.46)                                          # nameAt() of scene c: her lips; the gust runs -.12 .. + 1.35
amb("wind-gust",S["10"],S["11a"]+.4,.16,o=.6,i_=.3); fx("wind-gust",NM-.14,1.05,dur=1.55,o=.65,i_=.14,p=(-.7,.7)); fx("wind-whistle",NM-.08,.32,take=1,dur=1.3,o=.6,i_=.15,p=(-.4,.5)); fx("sand-throw",NM,.42,p=(-.5,.6),take=2); fx("cloth-flap",NM+.05,.35,skip=2.3,dur=1.0,o=.4,i_=.05)
fx("gulls",S["10"]+.1,.30,dur=2.8,o=.8,p=.5,i_=.05); fx("water-plop",S["10"]+.85,.30,p=.3,af=rate("water-plop",.5,0,FAR))
wave(W0["a"],0,.95); wave(W0["a"]+PER,1,1.0,end=S["11b"]+.12); tune(W0["a"]+.7,e("L10")-.02,.52,beat=.31); warm(W0["a"]+.6,e("L10")+.1,.32,o=.2); fx("giggle-child",e("L09")+.12,.22,skip=1.25,dur=.9,o=.3,take=2,p=-.5)
hush(S["11b"]+.12,LEAP-.02)
fx("cl-turn",LEAP,1.2,dur=.75,o=.4); fx("bus-release",LEAP+.22,1.85,skip=2.9,dur=E1["11c"]-LEAP+.15,o=.45,i_=.18,take=1); drum(LEAP,1.25,.75,2.0); drum(LEAP+.42,.7,.8); drum(LEAP+.84,.6,.8)
fx("splash-big",LEAP,1.35); fx("splash-big",LEAP+.05,.75,take=1,af=rate("splash-big",.7,1)); fx("water-gush",LEAP+.02,.65,dur=1.6,o=.7,take=2,i_=.03); fx("waves-storm",LEAP+.05,.55,dur=1.8,o=.9,i_=.1); fx("bucket-splash",LEAP+.7,.55,p=-.5)
fx("scream-class",LEAP+.40,.52,dur=1.7,o=.6,p=-.4); fx("s2-happy",LEAP+.35,.5,take=1,p=-.5); fx("giggle-child",LEAP+.95,.35,skip=1.2,dur=1.6,o=.7,take=2,p=-.3)
fx("scream-class",S["12a"]+.1,.13,dur=1.8,o=.8,af=FAR+","+ROOM,p=.4); fx("giggle-child",S["12a"]+.5,.20,skip=3,dur=1.9,o=.6,take=1,af=FAR+","+HALL,p=.5); fx("giggle-child",S["12b"]+.2,.15,skip=1.2,dur=1.6,o=.8,take=2,af=FAR+","+HALL,p=.4); fx("splash-small",S["12a"]+1.1,.12,af=FAR,p=.5)
fx("s2-m-sink",S["12a"]+.15,.70,dur=S["13"]-S["12a"]-.15,i_=.5,o=.12); fx("sand-hiss",S["12a"]+.4,.16,dur=.9,o=.4,take=2,p=-.3)
Z=S["12b"]; UP=Z+max(1.2,E1["12b"]-Z-1.42); fx("foot-drag",Z+.25,.20,dur=1.0,o=.4,i_=.1); fx("iz-cloth",Z+.3,.35,p=-.2); fx("knife-draw",Z+.55,.13,dur=.5,af=rate("knife-draw",.7,0,"lowpass=f=2500")); fx("run-dirt",UP+.25,.70,skip=.9,dur=E1["12b"]-UP-.2,o=.12,p=(-.2,.3)); fx("breath-panic",UP+.2,.38,dur=E1["12b"]-UP-.15,o=.15,take=1); drum(UP+.3,.55,.7,.9)
# ================================================= the farm, evening (13-15)
F=S["13"]; UPB=F+.70                                                               # twelve men in .35 s
fx("wood-door-creak",F,.30,dur=.65,o=.12,take=1); fx("fire-crackle",F,.12,dur=.7,o=.08,i_=.05); fx("floorboards",F+.1,.22,dur=.6,o=.15)
for n in range(7): r=(.62,.78,.9,1.0,1.12,.7,.84)[n]; fx("chair-drag",UPB-.02+.011*((n*5)%7),.52,skip=1.35/r,dur=.44+.02*n,o=.1,i_=.012,p=(n-3)/4,af=rate("chair-drag",r))
fx("thump-three",UPB+.05,.7,dur=.45,o=.2,af=rate("thump-three",.8)); drum(UPB+.3,1.1,.62,1.0); fx("floorboards",UPB+.05,.5,dur=.5,o=.2,take=1); fx("plates-clink",F+.92,.34,dur=.35,o=.15,take=1); fx("thump-wood",UPB+.50,.55,take=1,p=.4); fx("wood-clatter",UPB+.62,.30,dur=.4,o=.2,p=.45)
amb("cl-room",UPB+.6,S["14"],.05,i_=.3,o=.2)
fx("cg-fiddle-hope",S["14"]-.02,.72,dur=S["15a"]-S["14"]+.25,o=.25,i_=.05,af=ROOM); warm(S["14"],S["15a"]+.4,.36,i_=.3); fx("bb-cloth",S["14"]+.3,.35,dur=.7,o=.3,take=1); fx("fire-crackle",S["14"],.12,dur=S["15b"]-S["14"],o=.6,i_=.2); fx("sigh-man",S["14"]+.05,.16,dur=.8,o=.4,take=2)
T5=S["15a"]-.12; DN=w("L14",3); n=int((S["15b"]-T5)*SR); q=np.arange(n)/SR+T5; so=np.clip((q-DN+.05)/(S["15b"]-DN),0,1); x=held("cg-m02-fiddle",0,5.0,7.6,5); env=.8+.35*so
put(orch,fade(bend(x,2**(-(1.15*so**.8+.10*np.sin(2*np.pi*5.2*q)*(1-so))/12))*env,.15,.02),T5,.62); put(orch,fade(bend(x[4000:],2**((.35*so)/12)*np.ones(n))*so,.15,.02),T5,.45); LOG.append((round(T5,2),"cg-m02-fiddle goes sour",.62))
fx("hit-deep",S["15b"]+.02,.55,dur=1.6,o=1.1,af="lowpass=f=600"); drum(S["15b"]+.02,.6,.55)
# ================================================= the third night (16-19)
CL=e("L18")+.15; LT=CL+.92; ONE=w("L15",12)                                        # 19b: the door runs .92 s, the latch; then silence
amb("kr-wind-door",S["15b"]+.6,LT,.10,i_=.5,o=.05); amb("cl-room",S["16a"],LT,.05,o=.05)
fx("sm-until",S["16a"]+.3,.30,dur=ONE-S["16a"]-.3,i_=1.2,o=.15)
fx("floorboards",S["16a"]+.5,.30,dur=1.5,o=.5,p=(-.3,.3),i_=.05); fx("floorboards",ONE-.95,.36,dur=.75,o=.2,take=1,p=.1); fx("s2-scared",S["16a"]+1.6,.18,take=2,p=-.3); fx("s2-scared",S["16a"]+3.0,.16,take=4,p=.3)
def latch(at,g=.7,r=1.,p=0): fx("bs-latch",at,g*.7,take=2,dur=.25,af=rate("bs-latch",.75*r,2),p=p); fx("thump-wood",at+.015,g,dur=.25,o=.12,af=rate("thump-wood",.8*r),p=p); fx("dr-keyhole-click",at+.05,g*.35,take=2,dur=.2,p=p)
latch(ONE-.08,.85); fx("door-heavy",ONE+.02,.42,dur=1.15,o=.35,i_=.03); fx("floorboards",ONE+.62,.30,dur=.8,o=.3); fx("s2-scared",ONE+.25,.18,take=1,p=.1); drum(ONE+.6,.35,.55)
fx("sm-dread",S["17"]+.02,.62,dur=LT-S["17"],i_=.5,o=.30)
DR=e("L16")+.30; LITTLE=w("L18",2); k=int(np.ceil((S["17"]+.1-DR)))                # one drop a second, on the drop we see in 17; it stops at "little one"
while DR+k<LITTLE-.03: drop(DR+k,1.0 if k==0 else .72,.25,.8,take=2); k+=1
fx("s2-scared",DR+.12,.26,take=0); fx("bs-chair",S["17"]+.4,.16,p=.4)
for n,k in enumerate(("18a","18b","18c")):                                         # d1 / dd / op of scene b
    q=E1[k]-S[k]; d1=S[k]+q-min(.25,.18*q); dd=min(.35,.28*q); r=(1.,.88,.76)[n]; fx("s2-scared",d1-dd-.16,.24,take=(2,1,4)[n],dur=.3,o=.1); fx("bs-chair",S[k]+.1,.16,take=n,p=(-.4,.4,-.2)[n])
    fx("door-heavy",d1-dd,.45,skip=2.2,dur=dd,o=.05,af=rate("door-heavy",r,0),i_=.02); fx("wl-slam",d1,.95+.05*n,dur=.42,o=.25,take=1,af=rate("wl-slam",.72*r,1,"lowpass=f=1500,volume=1.3")); drum(d1,1.15+.1*n,.78*r,1.1); latch(d1+.10,.55,r)
fx("chair-moan",S["19a"]+.1,.14,dur=.6,o=.3,p=.2); fx("s2-scared",w("L18",11)-.1,.20,take=2,p=-.2)
fx("door-heavy",CL,.60,dur=.92,o=.06,i_=.04,af=rate("door-heavy",.85)); latch(LT,1.0,.9); drum(LT,.55,.5,.5,ex="lowpass=f=220,volume=1.6"); hush(LT+.30,S["20a"]-.01,.10)
# ================================================= 20-23
amb("iz-cricket",S["20a"],S["21"],.05,i_=.15,o=.2,p=.6); amb("iz-nightwind",S["20a"],S["21"],.05,i_=.2); fx("s2-sleep",S["20a"]+.05,.14,dur=1.8,o=.4,p=.1,i_=.05); fx("bs-sob",S["20a"]+.42,.26,take=2,p=.7,af=rate("bs-sob",1.22,2,"lowpass=f=1600,volume=1.3")); fx("bb-cloth",S["20a"]+.5,.18,dur=.5,take=2,p=.6)
fx("s2-sheet",S["20b"]+.10,.40,take=0); fx("bb-cloth",S["20b"]+.25,.28,dur=.5,o=.2,take=1); drum(S["20b"]+.12,.32,.7,.35,ex="lowpass=f=200,volume=2"); drum(S["20b"]+.44,.28,.7,.35,ex="lowpass=f=200,volume=2"); fx("s2-scared",S["20c"]+.9,.18,take=3)
fx("s2-m-creep",S["21"]+.02,.72,skip=.9,dur=S["22"]-S["21"]+.05,i_=.12,o=.12); drop(S["21"]+.35,.40,-.3,.8); drop(S["21"]+1.65,.32,-.5,.85,2); amb("kr-wind-door",S["21"],S["22"]+.1,.22,i_=1.2,o=.2,take=1,p=.4)
for n,d in enumerate((.5,1.25,2.0)): fx("ax-hook",S["21"]+d,.20,take=n+1,dur=.6,p=.5-.4*n)
G=S["22"]; k=0; amb("waves-calm",G,S["26"],.12,take=2,i_=.2,o=.02); amb("sd-wind",G,S["23"],.12,i_=.2,o=.1)
while G+.55*k<S["23"]-.12:                                                         # steps(s + 1.1), pace .55: a foot lands at every .55 s from the cut on
    q=G+.55*k
    for n in range(9): d=.004*((n*7+k*5)%9); fx("step-grass",q+d,.30-.015*n,take=n+k,p=(n-4)/6,af=rate("step-grass",.62+.03*((n*5+k)%6),n+k))
    fx("golem-clay-squelch",q-.01,.40,dur=.3,o=.15,af=rate("golem-clay-squelch",.8)); fx("swim-splash",q,.34,take=k%4,dur=.35,o=.2,p=(-.3,.3)[k%2],af=rate("swim-splash",.8,k%4)); fx("metal-clank",q+.03,.07,skip=.6+.4*k,dur=.18,o=.1,p=.3)
    if k%2==0: drum(q,1.25,.62,1.0)
    k+=1
fx("sd-brass",G+.02,.62,dur=S["23"]-G-.02,i_=.05,o=.10); fx("wood-clatter",G+.56,.06,dur=.3)
fx("splash-small",S["23"]+.75,.10,take=1,p=-.2)
# ================================================= the brothers' call (24-26)
wave(W0["b"],0,.85); wave(W0["b"]+PER,1,.95); HL=S["24c"]; Q=S["25b"]
fx("s2-m-rise",HL-.25,1.15,skip=11.85-(Q-HL+.25),dur=Q-HL+.25,i_=.45,o=.012); fx("iz-thunder-far",HL-.05,.50,skip=2.6,dur=Q-HL+.05,i_=.6,o=.02,af="lowpass=f=300,volume=2"); drum(HL+.02,.8,.5); fx("leather-rub",HL+.45,.24,skip=2,dur=.5,o=.2,i_=.05)
P=S["25a"]; fx("ltm-chase",P,1.05,skip=10.0,dur=Q-P,o=.012,i_=.02); fx("water-gush",P-.1,1.1,skip=3.4,dur=Q-P+.1,i_=.3,o=.015); fx("waves-storm",P-.05,1.0,skip=.3,dur=Q-P+.05,i_=.25,o=.015)
for d,v in ((0,.9),(.30,.95),(.55,1.0),(.75,1.1),(.92,1.2)): drum(P+d*(Q-P)/1.13,v,.7,.5)
tune(Q+.06,S["26"]-.02,.62,beat=.46,st=-12,ln=2.4,dead=True); warm(Q+.03,S["26"],.34,o=.015,i_=.3,af=rate("st-dawn-release",1.))
for b,s in TUNE[:5]: pl(Q+.06+.46*b+.23,s,.13,.5,2.0,S["26"]-.02)                  # her own tune, far behind the big one
fx("tk-wet-slide",Q+.1,.30,dur=1.4,o=.5,take=2); fx("sack-thump",Q+1.50,.75,af=rate("sack-thump",.55)); drum(Q+1.52,.55,.5,.9,ex="lowpass=f=200,volume=1.5"); fx("sand-hiss",Q+1.4,.24,dur=1.0,o=.5,take=2)
for n in range(7): drop(Q+.35+.31*n,.20-.015*n,(-.5,.3,.6,-.2,.5,-.6,.1)[n],1.+.08*(n%3),ex="volume=1")
fx("cloth-wring",Q+.2,.26,dur=1.6,o=.6)
X6=S["26"]; BL=X6+1.65; heart(X6+.20,1.2)
fx("knife-draw",X6+.62,.62,take=1,dur=1.0,o=.12,i_=.02,af=rate("knife-draw",.62,1,"aecho=0.8:0.6:23|41:0.4|0.3")); fx("cg-iron-ting",X6+1.10,.40,dur=BL-X6-1.10,o=.02,take=0,p=.1); fx("cymbal-scrape",X6+.55,.34,dur=1.05,i_=.12,o=.03)
fx("splash-big",BL,1.8,af=rate("splash-big",.72),dur=.95,o=.7); fx("splash-big",BL,1.4,take=1,dur=.9,o=.65); fx("water-gush",BL,1.35,take=2,dur=.85,o=.75,i_=.005); fx("waves-storm",BL,1.2,skip=.9,take=1,dur=.85,o=.75,i_=.005)
fx("wood-voice",BL+.04,1.15,take=1,dur=.8,o=.4,af=rate("wood-voice",.9,1)); fx("wood-crack",BL,1.3,dur=.8,o=.5); fx("lt-tree-rise",BL,.9,skip=1.2,dur=.8,o=.6); drum(BL,2.0,.55,.9); fx("hit-deep",BL,1.1,dur=.85,o=.7); hush(BL+.92,S["27"]-.004,.10)
# ================================================= the morning (27-29)
H=S["27"]; amb("s2-larks",H,S["28b"],.13,i_=.01,p=.4); amb("iz-birds",H,S["29b"]+.8,.12,i_=.01,p=-.4); amb("hens",H+.3,S["29b"],.05,af=FAR,p=.6)
tune(H+.01,S["28a"]+.05,.66,beat=.20,ln=.9); fx("cups-clank",H+.02,.45,p=.4); fx("spoon-cup",H+.30,.34,p=-.3)
for n,d in enumerate((.72,1.12,1.45,1.9,2.25)): fx("spoon-cup",H+d,.26,p=(.5,-.4,.3,.6,-.2)[n],af=rate("spoon-cup",(.9,1.1,.8,1.0,1.15)[n]))
fx("bowl-scrape",H+1.5,.20,dur=.8,o=.3,take=1,p=.5); fx("gulp",H+.45,.16,dur=1.2,o=.4,p=.6)
for n,(d,s) in enumerate(((.15,7),(.62,4),(1.2,5),(1.95,2))): pl(S["28a"]+d,s,.42-.07*n,-.1,1.8)                                     # thins out, note by note
EM=w("L26",4)+.02; k=0
while S["28a"]+.12+.17*k<S["28b"]: drop(S["28a"]+.12+.17*k+.05*((k*7)%4)/4,.24+.05*(k%3),((k*5)%9-4)/6,.85+.09*((k*4)%5),1+k%2,"volume=1"); k+=1
fx("ax-hook",EM,.42,take=0,dur=1.0,o=.4,p=.2); fx("cg-m01-low",EM+.05,.40,skip=2.2,dur=S["28b"]-EM+.3,i_=.3,o=.3)
MK=S["28b"]+.50; drop(MK,1.6,-.2,.9,2,HALL); ring(MK+.02,1174.7,.28)
for n in range(int((E1["28b"]-MK-.25)/.095)): fx("spoon-cup",MK+.25+.095*n+.012*(n%3),.34+.022*n,dur=.12,o=.06,p=-.3,af=rate("spoon-cup",1.12+.05*(n%2)))
HIM=w("L28",4); tune(S["29a"]+.02,HIM,.60,beat=.30,dead=True); warm(S["29a"]+.1,HIM,.28,o=.012); fx("iz-cloth",S["29a"]+.1,.30); fx("bowl-scrape",S["29b"]-.1,.24,take=0,p=.4); hush(HIM+.02,S["29c"]-.02,.02)
x=held("cg-m01-low",0,3.6,5.3,4.0); n=int((E1["29c"]-S["29c"]+.12)*SR); u=np.linspace(0,1,n); put(orch,fade((bend(x,2**(1.0*u/12))+.2*bend(x,2*2**(1.0*u/12)))*(.4+.8*u),.12,.10),S["29c"]+.02,1.05); LOG.append((round(S["29c"],2),"cg-m01-low from below",1.05))
# ================================================= the last call (30-34)
J=S["30"]; amb("wind-gust",J,S["31"]+.3,.22,i_=.02,o=.5); amb("wind-grass",J,RED,.10,i_=.05,o=.5); fx("breath-panic",J+.03,.62,dur=S["31"]-J,o=.12,take=1,p=-.1); fx("cloth-flap",J+.1,.28,skip=2,dur=1.7,o=.4,i_=.05); k=0
while J+.165+.33*k<S["31"]-.05:                                                    # the camera's own step: .33 s
    q=J+.165+.33*k; fx("step-grass",q,.62,take=k,af=rate("step-grass",.7,k)); fx("sand-throw",q,.20,take=1,dur=.3,o=.2)
    for n in range(3): fx("step-grass",q+.09+.07*n,.18,take=k+n+3,p=(.5,-.5,.7)[n])
    k+=1
amb("waves-calm",S["31"]-.1,RED-.3,.15,i_=.2,o=.8,take=0); fx("splash-small",S["31"]+.18,.95,take=1); fx("splash-small",S["31"]+.24,.7,take=0); fx("bucket-splash",S["31"]+.25,.35,dur=.8,o=.5); fx("gulls",S["31"]+.05,.32,dur=2.2,o=.8,take=1,p=.6); fx("splash-small",S["31"]+.42,.45,take=1,p=.2)
wave(W0["c"],0,.95); fx("cl-relief",W0["c"]+.55,.62,skip=.6,dur=S["33a"]-W0["c"]-.35,i_=.35,o=.4,af=rate("cl-relief",1.122)); pl(W0["c"]+.95,7,.26); pl(W0["c"]+1.35,4,.22); fx("s2-happy",S["32"]+.85,.14,take=0)
wave(W0["c"]+PER,1,.72,end=RED-.05); hush(RED-.06,RED+.40,.05)
q=RED+.40; x=held("cg-m01-low",0,3.6,5.3,8); n=int((S["34a"]+.9-q)*SR); u=np.linspace(0,1,n); put(orch,fade((bend(x,.75*np.ones(n))+.2*bend(x[9000:],1.5*np.ones(n)))*np.interp(u,[0,.62,1],[.1,1.25,.7]),.35,.6),q,1.15); LOG.append((round(q,2),"cg-m01-low swell under the red",1.15))
amb("underwater-amb",a("L31")-.35,e("L31")+.4,.34,i_=.3,o=.5,take=3,af="lowpass=f=500"); drum(a("L31")-.12,.5,.5,ex="lowpass=f=150,volume=2")
wave(S["34b"]+.45,0,.16); fx("s2-scared",S["34b"]+1.0,.12,take=2,p=.2)
# ---- the tremble: one high violin note (E flat over her tune's D), its loudness by the shot
KEY=[(S["20b"],0),(S["20b"]+.35,.16),(S["22"],.17),(S["23"]-.05,.17),(S["23"]+.03,0),(S["24a"],0),(S["24a"]+.4,.15),(S["24c"],.17),(Q,.26),(S["26"]+.5,.22),(BL-.03,.30),(BL,0),(S["27"],0),(S["27"]+.3,.10),(HIM,.12),(S["29c"]+.3,.20),(S["31"],.15),(RED-.06,.18),(RED-.02,0),(S["34a"]-.25,0),(S["34a"]+.4,.26),(e("L31"),.34),(S["34b"]+.4,.80),(END,1.0)]
t0=S["20b"]; x=held("s2-m-held",0,1.7,4.7,END-t0+.1); x=bp(x,850,9000); q=np.arange(len(x))/SR+t0
put(high,x*(.16/rms(x))*np.interp(q,[k[0] for k in KEY],[k[1] for k in KEY])*(1+.32*np.sin(2*np.pi*(6.4*q+.35*np.sin(2*np.pi*.31*q)))),t0,1.,.08); LOG.append((round(t0,2),"tremble (s2-m-held)",.16))
# ---- the voices
WET={"L29":"highpass=70,aecho=0.9:0.55:170|330:0.24|0.13","L31":"highpass=70,lowpass=f=3400:p=1,aecho=0.9:0.55:75|150:0.22|0.12"}
def voice(k,who):
    p=f"{VO}/{k}.wav"; x=load(p,WET.get(k,"highpass=70")+",apad=pad_dur=0.5"); x=x*(.172/rms(x))
    if who=="S": y=load(p,"asetrate=%d,aresample=48000,atempo=2.0,lowpass=f=380,apad=pad_dur=0.5"%(SV//2)); n=min(len(x),len(y)); d=y[:n]*(.172/rms(y))*10**(-15/20); x=x[:n]+d       # an octave under him, 15 dB down
    return x
SV=int(subprocess.run(["ffprobe","-v","error","-show_entries","stream=sample_rate","-of","csv=p=0",f"{VO}/L05.wav"],capture_output=True,text=True,check=True).stdout.strip().strip(","))
sp=np.zeros(N)
for k,q in L.items():
    put(vox,voice(k,q["who"]),q["at"]); sp+=seg(q["at"]-.1,q["voEnd"]+.12,.07)
    if q["who"]=="S" and k!="L31": amb("underwater-amb",q["at"]-.15,q["voEnd"]+.2,.20,i_=.2,o=.3,take=2,af="lowpass=f=260")
sp=np.clip(sp,0,1)
for p,q,r in HUSH: g=1-seg(p,q,r); bed*=g; sfx*=g; orch*=g; high*=g
bed*=(1.0-.5*sp); orch*=(1.05-.68*sp); sfx*=(1-.5*sp); high*=(1-.2*sp)
rest_=lambda: bp((bed+sfx+orch+high).mean(0),1000,4000)
rest=rest_(); v14=bp(vox.mean(0),1000,4000); lev=lambda x,p,q: 20*np.log10(np.sqrt(np.mean(x[int(p*SR):int(q*SR)]**2))+1e-9)
CUT={}
for k,q in L.items():      # every line at least 8 dB over the rest where speech is understood
    d=lev(v14,q["at"],q["voEnd"])-lev(rest,q["at"],q["voEnd"])
    CUT[k]=max(0,8.3-d)
    if d<8.3: r=1-(1-10**(-(8.3-d)/20))*seg(q["at"]-.1,q["voEnd"]+.1,.08); bed*=r; sfx*=r; orch*=r; high*=r
mix=bed+sfx+orch+high+vox; mix[:,int(END*SR):]=0; f=int(.004*SR); mix[:,int(END*SR)-f:int(END*SR)]*=np.linspace(1,0,f)
mix/=np.max(np.abs(mix))/.95; os.makedirs(os.path.dirname(OUT),exist_ok=True); raw=OUT+".f32"; mix.T.astype(np.float32).tofile(raw)
inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",raw]; ebu=lambda i: subprocess.run(i+["-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr.rsplit("Summary:",1)[1]; lufs=lambda i: float(ebu(i).split("I:",1)[1].split("LUFS")[0])
g=-14.0-lufs(inp)
for _ in range(3):      # the limiter takes a little away; it works at 192 kHz, so no peak hides between two samples
    subprocess.run(inp+["-v","error","-af",f"volume={g:.2f}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=60:level=false,aresample={SR}","-ar",str(SR),"-ac","2",OUT],check=True); I=lufs(["ffmpeg","-hide_banner","-i",OUT]); g+=-14.0-I
os.remove(raw)
# ---- the checks
rest=rest_(); print("LUFS",I,"| true peak",ebu(["ffmpeg","-hide_banner","-i",OUT]).split("Peak:",1)[1].split("dBFS")[0].strip(),"dBFS")
print("voice over the rest, 1-4 kHz, dB:"," ".join(f"{k}:{lev(v14,q['at'],q['voEnd'])-lev(rest,q['at'],q['voEnd']):.0f}" for k,q in L.items()))
fin=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",OUT,"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).T.astype(float); full=fin.mean(0)
print("the rest was lowered under a line by, dB:"," ".join(f"{k}:{v:.0f}" for k,v in CUT.items() if v>.5),"| gain",round(g,1))
print("length",round(fin.shape[1]/SR,4),"of",DUR,"| after black",float(np.abs(fin[:,int(END*SR)+240:]).max()))
print("shot levels dB:"," ".join(f"{s}:{lev(full,S[s],min(E1[s],END)):.0f}" for s in S))
print("silences dB:"," ".join(f"{n}:{lev(full,p,q):.0f}" for n,p,q in (("11b",S["11b"]+.2,LEAP-.05),("19b",LT+.45,S["20a"]-.05),("23",S["23"]+.15,a("L21")-.05),("26",BL+1.05,S["27"]-.03),("33",RED+.02,RED+.38))))
print("missing",sorted(set(missing))); json.dump(sorted(LOG,key=lambda k:k[0]),open(OUT.replace(".wav","-cues.json"),"w"))
