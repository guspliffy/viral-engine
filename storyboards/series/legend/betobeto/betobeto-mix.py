#!/usr/bin/env python3
"""After you (Betobeto-san): the sound mix (23 Dec 2026), after lechuza-mix.py. python3 CLIP/betobeto-mix.py [out.wav]; numpy + ffmpeg only; repo root, after make-timing.py.
THE STEPS LEAD. boot() = Mio's small straw boot; HUGE() = one fixed recipe of three real recordings (deep snow, pressed ice, a low body), 4 frames behind the boot.
Shot 29 has HUGE without a boot. Mio as the thing (28-36) = the same three recordings, size .3 -> 1 with every stamp.
THE BELL = one real recording (temple calling bell, Kyoto) 2.5 x faster, so it is small. Silent 25-33 and 35-38; real silence .6 s before cues.lastBell; nothing else on that ring.
THE WARM CHORD (cl-relief-01, F - C/E - G - C): 10 and 23 stop on the G, only 38 comes home to C, on "he's safe"."""
import sys, json, subprocess, os
import numpy as np
D="storyboards/series/legend/betobeto"; OUT=sys.argv[1] if len(sys.argv)>1 else "out/bt/mix.wav"; VO="out/bt/vo"; SR=48000
TM=json.load(open(f"{D}/timing.json")); C=TM["cues"]; L=TM["lines"]; END=C["black"]; DUR=TM["end"]; N=int(round(DUR*SR)); S={s["shot"]:s["t0"] for s in TM["shots"]}; Z={s["shot"]:s["t1"] for s in TM["shots"]}
a=lambda k:L[k]["at"]; e=lambda k:L[k]["voEnd"]; wd=lambda k,i:L[k]["words"][i][1]; F4=4/30
# ---- helpers
CACHE={}
def load(p,af=None,r=1.):
    k=(p,af,r)
    if k not in CACHE:
        f=[f"aresample={SR}"]+([f"asetrate={int(SR*r)}",f"aresample={SR}"] if r!=1 else [])+([af] if af else [])
        CACHE[k]=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-af",",".join(f),"-ac","1","-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).astype(float)
    return CACHE[k].copy()
def fade(x,i=.004,o=.03):
    x=x.copy(); n=min(int(i*SR),len(x)); m=min(int(o*SR),len(x))
    if n: x[:n]*=np.linspace(0,1,n)
    if m: x[-m:]*=np.linspace(1,0,m)**1.5
    return x
def band(x,lo=0,hi=0,n=2):          # Butterworth-shaped, no phase shift (numpy only)
    f=np.fft.rfftfreq(x.shape[-1],1/SR); g=np.ones(len(f))
    if lo: g/=np.sqrt(1+(lo/np.maximum(f,1e-3))**(2*n))
    if hi: g/=np.sqrt(1+(f/hi)**(2*n))
    return np.fft.irfft(np.fft.rfft(x)*g,x.shape[-1])
def peakrms(x,w=.12):               # rms of the loudest 120 ms: every sound comes out equally loud at g = 1
    n=int(w*SR); c=np.cumsum(np.concatenate([[0],x**2])); return float(np.sqrt(max((c[n:]-c[:-n]).max() if len(c)>n else c[-1],1e-12)/n))
vrms=lambda x: float(np.sqrt(np.mean(x[np.abs(x)>.01]**2)))
tt=np.arange(N)/SR; seg=lambda p,q,r=.02: np.clip((tt-p)/r,0,1)*np.clip((q-tt)/r,0,1)
def pan(x,p=0): g=(p+1)*np.pi/4; return np.stack([x*np.cos(g),x*np.sin(g)])*1.414
B={k:np.zeros((2,N)) for k in ("step","sfx","bell","air","orch","vox")}; LOG=[]
def put(b,x,at,g=1.,p=0):
    i=int(round(at*SR)); x=x[max(0,-i):]; i=max(0,i); n=min(len(x),N-i)
    if n>0: B[b][:,i:i+n]+=pan(x[:n]*g,p)
SH={s["id"]:s for s in json.load(open("assets/sfx/horror-shelf.json"))["sounds"]}; BAN=json.load(open("assets/sfx/horror-shelf.json"))["banned"]; SELK="assets/sfx/selkie/"
def src(i,take):
    if i.startswith("selkie/"): return SELK+i[7:]+".flac",0.
    assert i not in BAN, i
    t=SH[i]["takes"][take%len(SH[i]["takes"])]; return t["file"],t["skip"]
def fx(i,at,g=.5,take=0,sl=None,r=1.,lo=0,hi=0,p=0,i_=.004,o=.08,b="sfx",on=True,rev=False,swell=0,ref=None,note="",curve=None):
    """sl = (start, seconds) in the recording; on: its loudest attack falls on `at`; ref: level measured on that 120 ms+ window only"""
    f,sk=src(i,take); x=load(f,r=r)
    if sl: x=x[int(sl[0]/r*SR):int((sl[0]+sl[1])/r*SR)]
    elif sk and b!="orch": x=x[int(sk/r*SR):]
    if lo or hi: x=band(x,lo,hi)
    if rev: x=x[::-1].copy()
    d=0
    if on and b not in ("orch","air"):
        n=int(.005*SR); v=np.sqrt(np.convolve(x**2,np.ones(n)/n,"same")); d=int(np.argmax(v>.35*v.max()))/SR
    x=fade(x,i_,o)
    if swell: x*=np.linspace(0,1,len(x))**swell
    if curve is not None: x*=curve(np.arange(len(x))/SR)
    q=peakrms(x) if b!="air" else vrms(x)
    put(b,x*(.16/q),at-d,g,p); LOG.append((round(at,2),i+(f"-{take+1:02d}" if not i.startswith("selkie/") else ""),round(20*np.log10(max(g,1e-3))),b,note)); return len(x)/SR-d
def m(i,at,g,skip=0,dur=None,o=.4,i_=.01,take=0,r=1.,lo=0,hi=0,p=0,note="",curve=None):       # music
    f,_=src(i,take); T=SH[i]["takes"][take%len(SH[i]["takes"])]["sec"]; fx(i,at,g,take,(skip,(dur*r if dur else T-skip)),r,lo,hi,p,i_,o,"orch",False,note=note,curve=curve)
def air(i,p,q,g,take=0,i_=.4,o=.4,hi=0,lo=0,pn=0,skip=0,note=""):                             # a bed, looped with cross-fades
    x=load(src(i,take)[0]); x=x[int((skip+.15)*SR):-int(.3*SR)]
    if lo or hi: x=band(x,lo,hi)
    n=int((q-p)*SR); f=int(.5*SR); y=x.copy()
    while len(y)<n: y=np.concatenate([y[:-f],y[-f:]*np.sqrt(np.linspace(1,0,f))+x[:f]*np.sqrt(np.linspace(0,1,f)),x[f:]])
    y=y[:n]; y=y/np.sqrt(np.mean(y**2))*.16; put("air",fade(y,i_,o),p,g,pn); LOG.append((round(p,2),f"{i}-{take+1:02d} (to {q:.1f})",round(20*np.log10(g)),"air",note))
# ---- THE STEPS
SNOW=[(1.78,.24),(2.44,.22),(3.92,.26),(.42,.24)]                                             # single steps in steps-snow-real-02
def boot(at,g=.42,n=0,r=1.12,hi=0,p=0,note="boot"):                                           # small straw boot; r 1.35 = Taro, lighter
    q=SNOW[n%4]; f,_=src("steps-snow-real",1); x=load(f,r=r)[int(q[0]/r*SR):int((q[0]+q[1])/r*SR)]; x=fade(band(x,350,hi),.006,.07)
    y=fade(load(src("steps-snow-real",2)[0],r=r)[int(2.95/r*SR):int(3.17/r*SR)],.004,.08); x=x/peakrms(x); y=band(y,160,0); y=y/peakrms(y)*.45; k=max(len(x),len(y)); x=np.pad(x,(0,k-len(x)))+np.pad(y,(0,k-len(y)))
    v=np.convolve(np.abs(x),np.ones(240)/240,"same"); d=int(np.argmax(v>.4*v.max())); put("step",x*.16/peakrms(x),at-d/SR,g*(1-.12*(n%2)),p); LOG.append((round(at,2),note,round(20*np.log10(g)),"step",""))
def huge_wave(size=1.,n=0):
    r=lambda q: q*(1+.55*(1-size))*(1+(.03 if n%2 else 0)); f=lambda i,t,s,d,rr: load(src(i,t)[0],r=round(rr,3))[int(s/rr*SR):int((s+d)/rr*SR)]
    A=fade(f("steps-snow-real",1,3.17,.31,r(.60)),.004,.12)                                   # deep snow, pressed together slowly
    A2=fade(f("steps-snow-real",2,2.95,.24,r(.72)),.004,.12)                                  # its dull lower half (another walker, close)
    I=fade(f("steps-ice",0,.515,.36,r(.70)),.003,.12)                                         # pressed ice, breaking
    K=fade(band(f("body-fall",1,0,.40,r(.62)),42,420),.002,.14)                               # the weight
    n_=max(map(len,(A,A2,I,K))); up=lambda x,g,d=0: np.pad(x/peakrms(x)*g,(int(d*SR),n_))[:n_+int(.05*SR)]
    y=up(A,.62)+up(A2,.62)+up(I,.62,.012)+up(K,.35+.75*size,0); return y*.16/peakrms(y)
def HUGE(at,g=1.25,size=1.,n=0,hi=0,p=0,cut=None,note="HUGE",tail=1.):                             # tail < 1: closes sooner, so that in a walk every step stands alone
    x=huge_wave(size,n); t=np.arange(len(x))/SR; x*=np.exp(-np.maximum(t-.16*tail,0)/(.10*tail**2)) if tail<1 else 1
    if hi: x=band(x,0,hi); x*=.16/peakrms(x)
    if cut: x=fade(x[:int(cut*SR)],0,.05)
    put("step",x,at-.012,g,p); LOG.append((round(at,2),f"{note} size {size:.2f}",round(20*np.log10(g)),"step",""))
# ---- THE BELL
BELL=load(src("bell-kyoto",0)[0],r=2.5); BELL=BELL[max(0,int(np.argmax(np.abs(BELL)>.25*np.abs(BELL).max()))-int(.003*SR)):]; BELL=band(BELL,900,0)
def bell(at,g=.3,dur=2.2,hold=0.,o=.3,stop=None,p=0,note="bell"):                             # hold dB/s lifts the ring's tail; stop: a hand closes on it
    x=BELL[:int(dur*SR)]*10**(np.minimum(np.arange(int(dur*SR))/SR*hold,20)/20)[:len(BELL[:int(dur*SR)])]
    if stop: x=x[:int((stop-at)*SR)]; o=.012
    put("bell",fade(x*.16/peakrms(x),.001,o),at-.003,g,p); LOG.append((round(at,2),"bell-kyoto-01 "+note,round(20*np.log10(g)),"bell",""))
# ---- ice, breath
def creak(at,g=.3,n=0,p=.1): fx("yo-ice-creak",at,g,take=(0,2,3,6,1)[n%5],sl=None,r=.62,o=.2,p=p,note="its neck / ice bends")
def frost(p,q,g,n=0,r=1.,pn=0,up=0,note="ice growing"): fx("yo-frost",p,g,take=n%3,sl=(.1,(q-p)*r),r=r,on=False,i_=.05,o=.06,p=pn,swell=up,note=note)
def tick(at,g=.3,n=0,r=1.,p=0): fx(f"selkie/clay-crack-{1+n%3}",at,g,r=r,p=p,note="ice tick")
def breath_in(end,d=.75,g=.5,r=.8,p=.15):                                                     # drawn IN: rises, then stops dead
    fx("breath-dark",end-d,g,sl=(.02,d*r),r=r,on=False,rev=True,i_=.02,o=.015,swell=1.4,p=p,note="breath IN (reversed)"); fx("selkie/breath-in",end-d,g*.7,sl=(0,d*.75),r=.75,on=False,i_=.05,o=.02,swell=.8,p=p,note="breath IN")
def drum(at,g=.6,n=0): m("jg-taiko",at,g,dur=1.4,o=1.0,take=n,note="low taiko")
P_=[]                                                                                         # step times that timing.json doesn't have: for the scenes
def walk(who,ts): P_.append((who,[round(x,3) for x in ts])); return ts
G=C["gust"]; ROWT=C["row"]; SLAM=C["slam"]; RING=C["ring"]; LB=C["lastBell"]; HOLE=LB-.62

# ==== AIR: snow wind; stops on the bow (6), storm 28-36, a warm shut room from the slam
air("wind-chimney",0,C["bow"]+.15,.085,0,i_=.02,o=.35,note="snow wind"); air("wind-grass",0,C["bow"]+.1,.040,0,i_=.02,o=.3,note="dry snow in it"); air("wind-chimney",S["6"],S["10"],.022,0,hi=900,note="wind stops: only air")
air("wind-chimney",S["10"]-.2,S["12a"]+.05,.055,0,skip=3,o=.06); air("fire-crackle",S["12a"],S["12b"],.30,0,i_=.05,o=.05,skip=4,note="warm room"); air("wind-chimney",S["12a"],S["12b"],.02,0,hi=350)
air("wind-chimney",S["12b"],ROWT+.1,.075,0,i_=.05,skip=2); air("wind-whistle",ROWT,S["16"]+.1,.060,1,i_=.05,note="15: only the wind"); air("wind-chimney",ROWT,S["16"]+.2,.05,0); air("wind-chimney",S["16"],S["22"]+.1,.060,0,skip=1,o=.3)
air("wind-chimney",S["22"],S["28"],.045,0,skip=4); air("fire-crackle",C["doorOpen"]+.1,S["24"],.22,1,i_=.4,o=.06,skip=3,note="the room behind the door")
air("fire-crackle",S["25a"],S["25b"],.18,1,i_=.04,o=.05,skip=6); air("fire-crackle",S["26"],S["27"]+1.0,.16,1,i_=.04,o=.6,skip=8)
STORM=(S["28"]+.05,RING-.05); air("wind-gust",S["27"]+1.1,STORM[1],.17,0,i_=1.5,o=.05,note="whiteout"); air("wind-grass",S["28"]-.4,STORM[1],.12,0,i_=.8,o=.05,lo=200,note="driving snow"); air("wind-howl",S["28"]-.2,STORM[1],.13,1,i_=.4,o=.05)
air("wind-gust",C["fist"],SLAM+.02,.15,0,i_=.7,o=.02); air("wind-howl",C["decide"]-.2,SLAM+.02,.17,1,i_=.4,o=.02); air("wind-grass",C["decide"],SLAM+.02,.12,0,i_=.3,o=.02,lo=200)
air("wind-gust",SLAM,S["38"]+.1,.060,0,i_=.01,o=.2,hi=450,note="the storm, shut out"); air("fire-crackle",SLAM,S["38"]+.05,.22,0,i_=.05,o=.1,skip=9)
air("fire-crackle",S["38"],S["39"]+.05,.30,0,i_=.1,o=.12,skip=12,pn=-.6,note="38 left: the room"); air("wind-howl",S["38"],HOLE,.085,2,i_=.2,o=.06,pn=.6,note="38 right: the night")
air("fire-crackle",S["40b"]-.05,END,.13,0,i_=.5,o=.004,skip=5,note="40b: the room again"); air("wind-chimney",S["40b"],END,.035,0,i_=.6,o=.004,hi=700)

# ==== 1-3 the crunch behind her; it copies her; gone and back
HUGE(C["stepHit"]+.014,1.75,1.); m("cg-m01-low",0,.50,skip=3.9,dur=2.45,o=.7,i_=.03,note="one low cello note")
for k,d in enumerate((.45,.72,.98)): creak(d,.30-.04*k,k,.3)
fx("iz-clawclose",.5,.20,take=3,sl=(1.35,.55),r=.7,on=False,i_=.08,o=.2,p=.35,note="claws open"); fx("bb-breath",1.45,.16,take=1,sl=(0,.6),on=False,p=-.2,note="her breath")
for k,t in enumerate(C["steps"]):
    boot(t,.80,k,p=.12); bell(t+.05,.12,1.0,hold=4,p=.15,note="on her belt")
    if k<4: HUGE(t+F4,1.75,1.,k,p=-.12,tail=.62)
HUGE(C["halfPress"],1.25,1.,0,p=-.12,cut=.13,note="HUGE half pressed, cut"); frost(C["halfPress"]+.16,C["halfPress"]+.75,.12,1,1.2,note="its edge trembles"); tick(C["halfPress"]+.55,.13,0,1.2)
fx("wind-gust",G,.62,sl=(0,1.1),on=False,i_=.12,o=.6,note="gust"); fx("selkie/salt-1",G+.05,.30,on=False,i_=.05,o=.3,note="snow swept off"); m("fall",G,.62,dur=1.25,o=.4,note="horror cue: gone")
frost(C["redraw"]-.05,S["4"]-.03,.34,2,1.1,0,.7,"its faces drawn again")
m("rise-short",S["4"]-1.62,.95,skip=2.38,dur=1.62,o=.008,i_=.25,note="horror cue: closer, cut dead"); creak(C["redraw"]+.55,.35,3,-.1); creak(S["4"]-.40,.45,1,-.1)
# 4-6 the breath in, Grandma's rule, after you
m("hs-low-strings",S["4"]+.15,.30,skip=9.0,dur=S["5a"]-S["4"]-.2,o=.8,i_=.6,note="low strings")
for k,d in enumerate((.35,1.55,2.75)): creak(S["4"]+d,.24,k,.35)
breath_in(wd("L04",5)-.05,.95,.72,.8,.35); breath_in(S["5a"]-.02,.30,.30,1.,.35)
m("cl-koto",S["5a"]+.02,.42,dur=2.35,o=.8,note="koto: Grandma")
boot(S["5b"]+.22,.34,1,p=-.15,note="boot, sideways"); bell(S["5b"]+.24,.07,.5); fx("steps-snow-real",S["5b"]+.55,.34,take=1,sl=(5.28,.30),r=.8,o=.15,note="into deep snow")
for k,d in enumerate((.36,.62,.80)): tick(S["5b"]+d,.20,k,.8,.2)
m("wl-note",S["5c"]-.05,.30,skip=2.2,dur=1.85,o=.25,i_=.3,note="low note"); fx("cymbal-scrape",C["eyesRoll"]-.05,.34,sl=(0,.6),r=.8,on=False,o=.25,b="sfx",note="the eyes roll"); creak(C["eyesRoll"]+.02,.26,4,0)
fx("bb-cloth",C["bow"]+.12,.20,take=1,r=1.1,o=.2,note="she bows")
# 7-9 it can talk; the lantern; the hand inside
for k,d in enumerate((.05,.30,.58)): creak(C["headDown"]+d,.42-.06*k,k,.1*k)
m("wl-note",C["headDown"]-.05,.42,skip=1.05,dur=2.9,o=1.2,i_=.02,take=0,note="low strings, timpani"); breath_in(a("L07")+.02,.55,.62,.75,0)
for k,t in enumerate((e("L07")-.88,e("L07")+.12)): tick(t,.22,2*k,1.3,.2)
for k,d in enumerate((0,.16,.31,.47)): fx("taps-wood",C["claws"]+d,.26+.03*k,take=1,sl=(.01,.16),r=.9,p=.3,note="claw on the stick"); tick(C["claws"]+d+.01,.24,k,1.1,.3)
frost(C["claws"]+.70,C["letgo"]-.02,.22,0,1.2,.1,note="frost along the stick"); drum(C["letgo"],.34); fx("re-paper-flutter",C["letgo"]+.05,.12,sl=(.2,.5),on=False,o=.3,note="paper"); fx("ax-hook",C["letgo"]+.12,.18,take=3,r=1.2,note="lantern swings")
m("rise-short",C["palm"]-1.05,.85,skip=2.95,dur=1.05,o=.008,i_=.15,note="the light goes up through it"); fx("re-paper-flutter",S["9a"]+.05,.18,sl=(.15,.9),r=1.1,on=False,o=.4,p=.1,note="lantern paper"); breath_in(a("L09")+.0,.30,.4,.8)
m("hit-strings",C["palm"]-.005,1.35,dur=.98,o=.22,i_=.001,note="horror cue: the hand inside"); fx("sd-ice",C["palm"],1.0,take=2,r=.85,o=.3,note="palm on ice"); fx("thump-wood",C["palm"],.5,r=.55,hi=500,note="palm, dull"); fx("glass-drag",C["palm"]+.30,.18,sl=(.1,.45),r=.7,on=False,o=.2,note="fingers slide")
# 10-11 it goes, with all her light; the chord stops before its end; left
for k,t in enumerate(walk("10 the thing's prints",[S["10"]+.06+.60*k for k in range(5)])): HUGE(t,1.15*.80**k,1.,k,hi=6000/(1+.7*k),p=.10*k)
m("cl-relief",S["10"]+.10,.80,skip=2.85,dur=C["lightStops"]-S["10"]-.10,o=.06,i_=.25,take=0,note="warm chord, UNFINISHED"); fx("bb-breath",S["10"]+.95,.18,take=0,sl=(0,1.0),on=False,o=.3,p=-.1,note="she breathes out")
for k,t in enumerate(walk("11 the thing's prints, after the corner",[C["lightTurns"]+.55,C["lightTurns"]+1.15])): HUGE(t,.34,1.,k,hi=1500,p=-.5)
m("hs-low-strings",C["lightTurns"]-.05,.52,skip=14.05,dur=S["12a"]-C["lightTurns"]+.05,o=.10,i_=.12,note="low strings: her street"); drum(C["lightTurns"]+.02,.42,1)
# 12-13 the brother, the bell, never behind it
m("yo-calm",S["12a"]+.05,.34,dur=S["12b"]-S["12a"]-.55,o=.9,take=0,note="koto, home")
for k,t in enumerate(walk("12a the horse hops",[S["12a"]+d for d in (.55,.80,1.05,2.35,2.60)])): fx("taps-wood",t,.24,take=k%2,sl=(0.0,.16),r=1.25,p=-.3,note="toy horse")
for k,t in enumerate(walk("12a the thing's prints outside",[S["12a"]+.35+.62*k for k in range(5)])): HUGE(t,.17+.06*k,1.,k,hi=420,p=.35,note="HUGE through the wall")
fx("bb-cloth",wd("L12",9)+.12,.16,take=2,lo=500,note="wipes the glass"); fx("s2-happy",S["12b"]-.42,.34,take=3,p=-.2,note="Taro: she's coming!")
for k,t in enumerate(walk("12a Taro hops",[S["12b"]-.50,S["12b"]-.22])): fx("selkie/foot-1" if k else "selkie/foot-2",t,.26,r=1.15,p=-.2,note="his feet")
for t in C["bells"]: bell(t,.46,1.4,hold=5)
fx("s2-scared",S["12b"]+.15,.16,take=0,note="Mio"); fx("s2-scared",S["12b"]+.60,.16,take=4)
for k,t in enumerate((S["13a"]+.05,S["13a"]+.75,S["13a"]+1.35,S["13a"]+1.75)): drum(t,.42+.06*k,k%2)
m("wl-note",S["13a"]+.0,.30,skip=2.2,dur=S["13b"]-S["13a"],o=.1,i_=.5,note="low note")
for k,t in enumerate(C["runBells"]): boot(t,.66,k,1.16,p=.05); bell(t+.04,.22,.80,hold=3,note="runs")
walk("13b-14 her boots = cues.runBells",C["runBells"])
for k,t in enumerate(walk("13b the thing ahead",[S["13b"]+.30,S["13b"]+.92])): HUGE(t,.22,1.,k,hi=900,p=.3)
m("chase",S["13b"],.62,dur=ROWT-S["13b"]-.02,o=.006,i_=.03,note="cellos, drums"); frost(S["14b"]+.05,ROWT-.02,.46,2,1.,0,.8,"ice up her back")
for k,d in enumerate((.35,.70,.95,1.15,1.30)): tick(S["14b"]+d,.24+.03*k,k,1.1,.1*(-1)**k)
# 15 one row; 16 the dog; 17 the house
m("hit-deep",ROWT+.36,1.10,dur=2.5,o=.8,i_=.001,note="horror cue: one row"); fx("s2-scared",ROWT+.12,.22,take=2,sl=(0,.5),note="Mio holds her breath"); m("creep-high",wd("L15",7),.40,dur=S["16"]-wd("L15",7),o=.04,i_=.2,note="high violins")
bell(S["16"]+.02,.34,.8,note="the dog hears it"); bell(S["16"]+.42,.22,.7)
fx("dog-pant",C["dogJump"]+.05,.42,sl=(.1,1.15),on=False,i_=.05,o=.3,p=.3,note="happy"); fx("dog-bark-close",C["dogJump"]+.18,.50,take=0,sl=(.02,.40),r=1.12,p=.3,note="happy bark"); fx("cage-rattle",C["dogJump"]+.02,.24,take=0,sl=(.05,.6),r=.9,o=.3,p=.25,note="jumps at the fence")
fx("dog-sniff",wd("L16",5)-.42,.50,take=1,sl=(.34,.75),r=1.,lo=200,o=.1,p=.25,note="sniffs"); fx("dog-whine",C["dogBark"]-1.02,.34,take=2,sl=(.05,.50),p=.3,note="whines"); fx("growl-dog",C["dogBark"]-.50,.46,take=2,sl=(0,.42),on=False,p=.3,note="growls")
for k,(d,s) in enumerate(((0,.02),(.24,.23),(.50,.46))): fx("dog-bark-close",C["dogBark"]+d,.62,take=1,sl=(s,.20),p=.3,note="barks at the snow")
fx("growl-dog",C["dogBark"]+.78,.40,take=2,sl=(2.55,.75),on=False,p=.35,note="growls")
for d,s in ((1.12,3.45),(1.36,3.67)): fx("dog-bark-close",C["dogBark"]+d,.85,take=1,sl=(s,.20),p=.35,note="barks")
m("hs-low-strings",C["dogBark"]-1.05,.36,skip=3.0,dur=S["17"]-C["dogBark"]+1.0,o=.1,i_=.7,note="low strings")
HUGE(C["lightHangs"]-.02,.95,1.,0,hi=5000,p=.1,note="HUGE: the last one, it stops"); fx("ax-hook",C["lightHangs"]+.30,.16,take=3,r=1.1,p=.1,note="lantern sways"); m("creep-low",S["17"]+.05,.62,dur=S["18"]-S["17"]-.05,o=.05,i_=.02,note="low cellos")
for k,t in enumerate(walk("17 Taro jumps, then runs to the door",[C["shadowJump"]+d for d in (.05,.42,.62,.82,1.00)])): fx(f"selkie/foot-{1+k%4}",t,.34,r=1.15,hi=900,p=.1,note="Taro behind the paper")
fx("s2-happy",C["shadowJump"]+.0,.30,take=4,hi=1600,p=.1,note="Taro, muffled")
# 18-19 she grabs it: the ice goes over; it breaks
for k,t in enumerate(walk("18 Mio's last boots",[S["18"]-.42,S["18"]-.18])): boot(t,.55,k,1.14)
fx("selkie/straw-2",C["grab"]-.05,.75,o=.4,note="straw"); fx("vl-cloth-throw",C["grab"],.62,take=3,r=.8,note="both hands in it"); creak(C["grab"]+.10,.6,1); bell(C["grab"],.16,.35,note="last time as brass")
m("rise-long",C["crack"]-3.9,1.05,skip=5.1,dur=3.9,o=.006,i_=.10,note="horror cue: climbs from the grab to the crack")
frost(C["iceOver"]-.05,S["19a"]+.05,.95,2,1.25,0,.35,"the ice runs over to her"); frost(C["iceOver"]+.2,S["19a"]+.02,.55,0,1.6,-.3,.6,"the ice runs over to her")
for k in range(9): tick(C["iceOver"]+.05+1.35*(k/9)**.8,.36+.03*k,k,1.25-.03*k,.4-.09*k)
fx("ice-crack-real",S["18"]+1.45,.55,take=2,sl=(.95,.75),r=1.2,note="cracking")
fx("rock-scrape",C["turn"]+.02,.55,r=.75,on=False,i_=.02,o=.2,note="it turns round"); creak(C["turn"]+.1,.65,2); creak(C["turn"]+.3,.5,0); HUGE(C["turn"]+.34,1.35,1.,0,note="HUGE stands over us")
for k,(d,g,n,r) in enumerate(((0,1.0,2,.7),(.06,.7,0,.8),(.15,.8,1,.75),(.23,.7,2,.9),(.30,.8,0,.65))): tick(C["crack"]+d,g,n,r,-.3+.15*k)
fx("ice-crack-real",C["crack"]+.02,1.0,take=2,sl=(1.05,.40),r=.8,o=.1,note="the crack")
m("hit-deep",C["fall"]+.02,1.15,dur=2.3,o=1.2,i_=.001,note="horror cue: the ice breaks"); fx("glass-break",C["fall"]+.02,.85,take=2,r=.70,o=.4,note="plates fall"); fx("glass-break",C["fall"]+.26,.60,take=0,sl=(0,.9),r=.62,o=.4,p=-.3,note="plates fall"); fx("ice-crack-real",C["fall"]+.30,.75,take=2,sl=(.72,1.2),r=.8,on=False,o=.3,p=.3,note="plates fall")
fx("body-fall",C["fall"]+.10,.8,take=0,r=.6,note="snow, heavy"); fx("body-fall",C["fall"]+.42,.6,take=2,r=.7,p=.2); fx("selkie/salt-2",C["fall"]+.45,.30,on=False,i_=.2,o=.6,note="snow settles")
for k,d in enumerate((1.05,1.42,1.75)): tick(C["fall"]+d,.24-.05*k,k,1.0,.3*(-1)**k)
fx("sigh-man",C["breathMan"]-.05,.80,take=1,sl=(2.02,1.0),on=False,i_=.03,o=.35,note="the man breathes")
# 20-22 the man
m("mourn",a("L20")-.05,.46,dur=e("L20")-a("L20")-.15,o=.9,i_=.3,note="a cello alone"); fx("bb-cloth",wd("L20",2)-.12,.16,take=3,sl=(.8,.6),r=.85,note="he bows")
fx("ax-hook",S["21"]+.10,.55,take=0,sl=(.80,.50),r=1.1,p=-.2,note="lantern on the hook")
for k,d in enumerate((.75,1.30,1.85)): fx("ax-hook",S["21"]+d,.16-.03*k,take=3,r=1.1,p=-.2,note="it swings")
for k,t in enumerate(walk("21 the man runs",[S["21"]+.42+.29*k for k in range(6)])): boot(t,.62*.80**k,k,.86,hi=7000/(1+.7*k),p=.1+.08*k,note="the man's straw boots")
fx("breath-panic",S["21"]+.30,.26,take=0,sl=(.05,1.2),on=False,o=.7,r=.95,p=.15,note="he runs, breathing")
m("creep-high",C["hands"]-.02,.85,dur=2.12,o=.12,i_=.15,note="one string, very high"); fx("selkie/salt-1",C["hands"]+1.25,.18,sl=(0,.5),on=False,i_=.02,o=.3,note="a finger crumbles"); frost(C["hands"]+1.5,C["hands"]+2.05,.18,1,1.2,note="and grows again")
# 23-27 the door; her voice; the frozen bell; right through her
fx("hs-shoji-slide",C["doorOpen"]+.42,.72,take=3,sl=(.15,1.0),r=1.25,o=.12,note="the door slides"); m("cl-relief",C["doorOpen"]+.25,.85,skip=2.85,dur=S["24"]-C["doorOpen"]-.28,o=.03,i_=.25,note="warm chord again, BROKEN OFF")
breath_in(a("L23")+.02,.40,.62,.8,0); m("cl-high",S["24"]+.05,.26,skip=2.0,dur=S["25a"]-S["24"]+.9,o=.7,i_=.3,note="thin violin"); frost(a("L23")+.55,a("L23")+1.1,.16,2,1.,note="the snow in her mouth")
for k,t in enumerate(walk("25a Taro stumbles back",[S["25a"]+.12,S["25a"]+.50])): fx(f"selkie/foot-{3-k}",t,.42,r=1.05,note="Taro back")
fx("iz-gasp",S["25a"]+.05,.30,take=0,r=1.12,note="Taro")
for k,d in enumerate((0,.21,.40)): (fx("sd-ice",C["lump"]+d,.55-.08*k,take=k,r=1.35,lo=300,hi=3500,o=.12,note="the lump: ice, no ring"), tick(C["lump"]+d,.40-.06*k,k,.75))
fx("s2-scared",e("L25")+.14,.24,take=3,note="Taro's breath")
fx("ax-hook",S["27"]+.38,.42,take=1,r=1.15,p=.1,note="off the hook")
TR=walk("27 Taro runs, 4 frames later hers",[S["27"]+.62+.28*k for k in range(7)])
for k,t in enumerate(TR):
    if t<C["through"]-.15: (fx(f"selkie/foot-{1+k%4}",t,.40,r=1.1,note="Taro on the sill") if k<1 else boot(t,.50,k,1.35,note="Taro's boots"))
    elif t>C["through"]+.1: boot(t,.42*.82**(k-3),k,1.35,p=.35,note="Taro's boots")
fx("cloth-flap",C["through"],.42,sl=(2.40,.40),r=1.1,o=.2,note="through her"); fx("steps-snow-real",C["through"],.72,take=1,sl=(5.28,.34),r=.75,o=.25,note="she bursts into snow"); frost(C["through"]+.10,C["through"]+.75,.38,0,1.3,note="and closes again"); fx("wind-gust",C["through"]-.1,.34,sl=(1.,1.4),on=False,i_=.15,o=.8,note="wind")
for k,t in enumerate(walk("27 Mio turns after him",[C["through"]+.86,C["through"]+1.24])): HUGE(t,.62,.10+.06*k,k,p=-.2,note="MIO as the thing")
# 28-31 lost; the step behind him; will she go first
fx("blow-out",C["dark"],.75,take=1,r=.9,o=.2,note="the light goes out"); fx("wind-gust",C["dark"]-.25,.70,sl=(2.,2.),on=False,i_=.2,o=1.0,note="gust")
for k,d in enumerate((.42,.62,.86,1.14,1.5)): fx("taps-wood",C["dark"]+d,.30-.04*k,take=1,sl=(.01,.18),r=.7,hi=2500,p=.1+.15*k,note="lantern rolls away")
for k,t in enumerate(walk("28 Taro turns round and round",[S["28"]+d for d in (.55,.95,1.32,1.70)])): boot(t,.40,k,1.35,p=.2*(-1)**k,note="Taro's boots")
fx("s2-scared",C["dark"]+1.95,.34,take=5,note="Taro's breath")
bs=C["behindStep"]; HUGE(bs,1.65,.45,0,note="MIO as the thing: NO boot before it"); m("cg-m01-low",bs,.62,skip=3.9,dur=2.3,o=1.0,i_=.03,note="shot 1's cello note"); creak(bs+.75,.34,0,.2); creak(bs+1.5,.28,2,.2); fx("s2-scared",bs+.10,.30,take=1,note="Taro stops breathing")
frost(bs+2.0,bs+3.1,.18,1,.9,.2,note="she bends over him"); m("cl-high",bs+2.2,.30,skip=2.0,dur=S["30"]-bs-2.2,o=.05,i_=.6,note="thin violin")
boot(C["aside"]+.28,.50,1,1.35,note="Taro steps aside"); fx("bb-cloth",C["aside"]+.55,.22,take=1,r=1.2,note="his sleeve")
walk("30 Taro steps aside",[C["aside"]+.28])
m("creep-high",S["31a"]+.05,.52,skip=.2,dur=1.95,o=.5,i_=.5,note="one held string"); m("creep-high",S["31a"]+1.6,.52,skip=.1,dur=2.0,o=.4,i_=.45,note="one held string"); m("creep-high",S["31a"]+3.15,.55,skip=.1,dur=C["next"]+.16-S["31a"]-3.15,o=.03,i_=.45,note="one held string, cut on next")
for k,d in enumerate((0,.68)): fx("bus-heart",C["free"]-.02+d,.62,take=2,sl=(.0,.62),hi=700,o=.1,note="her heart starts")
fx("bb-breath",C["free"]+.02,.36,take=1,sl=(0,.55),on=False,o=.25,note="her warm breath OUT (only here)"); fx("selkie/drop-b",C["free"]+.30,.18,note="a drop on her cheek"); fx("s2-scared",C["next"]-.35,.26,take=1,note="his breath"); frost(C["next"]+.02,C["next"]+.70,.42,2,1.1,0,0,"his breath goes out: frost")
# 32-34 she stamps; he runs; the ring
boot(C["bootBack"]+.62,.30,2,1.0,note="boot, back behind him"); m("roll-hit",C["stamp"]-2.4,1.25,dur=3.2,o=.9,i_=.3,note="horror cue: roll into the stamp"); HUGE(C["stamp"],2.0,.70,0,note="MIO STAMPS"); drum(C["stamp"],.9)
frost(C["stamp"]+.05,S["33"]+.1,.85,2,1.2,0,0,"ice shoots up her leg"); fx("ice-crack-real",C["stamp"]+.08,.8,take=2,sl=(.72,1.1),r=.9,on=False,o=.3,note="ice shoots up her leg"); creak(C["stamp"]+.35,.6,1)
CUT=RING-.13
for k,t in enumerate(C["stamps"]): HUGE(t,1.75+.12*k,.76+.08*k,k,p=.1*(-1)**k,note="MIO STAMPS"); drum(t,.62+.06*k,k%2); tick(t+.10,.4,k,.8)
m("chase",S["33"],1.10,skip=6.4,dur=CUT-S["33"],o=.006,i_=.02,note="horror cue: run")
for k,t in enumerate(walk("33 Taro runs",[S["33"]+.10+.28*k for k in range(8)])):
    if t<CUT-.1: boot(t,.55,k,1.35,p=.1,note="Taro's boots")
fx("breath-panic",S["33"]+.05,.42,take=1,sl=(1.0,2.2),r=1.35,on=False,o=.1,note="his breath")
for k,d in enumerate((.10,.05)): tick(RING-d,.50,2+k,.95)
bell(RING,1.15,1.72,hold=11,stop=C["fist"],note="RINGS: one, clear")
# 35-37 the fist; she decides; the roar; slam, clack
fx("iz-clawclose",C["fist"]-.30,.30,take=2,sl=(.60,.30),r=.9,on=False,o=.02,note="the fist closes"); tick(C["fist"],.55,1,.8); fx("sd-ice",C["fist"],.50,take=3,r=1.3,hi=2500,note="shut")
m("cg-m01-low",C["fist"]+.35,.46,skip=1.7,dur=C["decide"]-C["fist"]-.55,o=.5,i_=.5,note="low cello"); creak(S["35b"]+.55,.24,0); creak(S["35b"]+1.35,.24,2)
breath_in(C["roar"]-.01,.62,.95,.75,0)
m("hit-strings",C["roar"],1.40,dur=1.5,o=.6,i_=.001,note="horror cue: the roar"); m("lute-battle",C["roar"]+.02,.95,skip=1.35,dur=SLAM-C["roar"]-.03,o=.006,i_=.01,note="horror cue: giant drums"); HUGE(C["roar"]+.02,2.1,1.,0,note="MIO as the thing, full"); HUGE(C["roar"]+.42,1.6,1.,1,note="MIO as the thing, full")
fx("piano-ice",C["roar"]+.02,.70,take=2,sl=(1.1,1.5),r=1.0,on=False,o=.25,note="ice shrieks"); fx("beast-throat",C["roar"]+.15,.90,r=.62,o=.4,note="roar"); fx("wood-voice",C["roar"]+.10,.55,take=1,r=.6,on=False,o=.3,note="roar"); frost(C["roar"]+.05,S["37"],.7,0,1.4,0,0,"icicles shoot out")
for k,d in enumerate((0,.18,.33,.52)): tick(C["roar"]+d,.7,k,.7,.3*(-1)**k)
HUGE(S["37"]-.72,1.6,1.,0,note="HUGE behind him"); HUGE(S["37"]-.25,1.6,1.,1,note="HUGE behind him")
fx("hs-shoji-slide",S["37"]+.16,.70,take=0,sl=(.9,.5),r=1.5,o=.05,note="the door flies open"); fx("body-fall",S["37"]+.24,.70,take=3,note="he falls in");
fx("door-slam-hall",SLAM,1.35,sl=(0,1.0),o=.7,note="SLAM"); fx("door-slam-real",SLAM,1.25,take=0,o=.2,note="SLAM"); fx("cage-rattle",SLAM+.03,.35,take=3,r=.9,o=.2,note="paper frames rattle")
fx("ks-bar",C["clack"],1.35,take=1,sl=(.24,.55),r=1.0,o=.25,note="CLACK: the bolt"); fx("taps-wood",C["clack"]+.005,.8,take=0,sl=(0,.2),r=.8,note="CLACK")
fx("selkie/salt-2",SLAM+1.02,.16,on=False,i_=.1,o=.4,hi=3000,note="snow slides off the paper")
# 38-40 the chord comes home; she goes; the bell
HOME=wd("L36",7); m("cl-relief",HOME-3.10,1.0,skip=2.95,dur=S["39"]+.75-HOME+3.10,o=1.5,i_=.35,note="warm chord, WHOLE: home on 'safe'")
fx("s2-scared",S["38"]+.25,.26,take=5,p=-.5,note="Taro, calmer"); fx("s2-scared",S["38"]+2.35,.18,take=2,sl=(0,.9),p=-.5,note="Taro, calmer")
fx("steps-snow-real",C["cheek"],.18,take=1,sl=(3.92,.24),r=.7,hi=3000,p=.5,note="her cheek on the wood"); fx("taps-wood",C["cheek"]+.35,.16,take=0,sl=(0,.2),r=.6,hi=900,p=.4,note="her closed hand"); fx("selkie/drop-b",C["drop"],.42,p=.45,note="one drop")
for k,t in enumerate(walk("39 her steps (she stops before the silence)",[C["fistCrack"]-1.13,C["fistCrack"]-.58])): HUGE(t,.80,.15,k,p=.2,note="MIO as the thing, light")
for k,d in enumerate((.40,.27,.19)): tick(HOLE-d,.42,k,1.15,.15)                              # the hand gives way BEFORE the picture's crack: the silence stays whole
bell(LB,1.05,2.05,hold=11,o=.7,note="rings ONCE, alone")
fx("selkie/tub-scrape",C["bolt"]+.02,.30,sl=(.30,.7),r=.85,on=False,i_=.05,o=.004,note="the bolt begins to move"); fx("taps-wood",C["bolt"],.26,take=1,sl=(.01,.15),r=1.1,note="his hand on the bolt")

# ==== VOICES: level, X hollow, then always clear over the rest
GAIN=dict(L06=-1.5,L09=-.5,L25=1.5,L29=-1.5,L32=-1.0,L34=2.0,L35=1.2,L37=-1.0,L18=1.0); act=np.zeros(N)
def hollow(x,roar=False):                                                                     # an empty head of ice: short tube echoes under the clean voice
    y=np.concatenate([x,np.zeros(int(.35*SR))]); w=np.zeros(len(y)); b=band(y,220,2600)
    for d,g in ((.0113,.55),(.0197,.45),(.0311,.40),(.047,.32),(.071,.25),(.105,.18),(.150,.12),(.21,.08)): k=int(d*SR); w[k:]+=b[:-k]*g
    if roar:
        n=np.arange(int(len(x)*1.45))/1.45; low=np.interp(n,np.arange(len(x)),x); low=low[:len(y)]; w[:len(low)]+=band(low,60,900)*1.1
    return y+w*(.62 if roar else .42)
for k,q in L.items():
    x=band(load(f"{VO}/{k}.wav"),70); g=.172/vrms(x)*10**(GAIN.get(k,0)/20); put("vox",hollow(x*g,k=="L34") if q["who"]=="X" else x*g,q["at"])
    n=int(.02*SR); v=np.sqrt(np.convolve((x*g)**2,np.ones(n)/n,"same")); on=(v>.012).astype(float); i=int(q["at"]*SR); act[i:i+len(on)]=np.maximum(act[i:i+len(on)],on[:N-i])
def smooth(on,pre,post,r):                                                                    # opens `pre` before a word, closes `post` after it
    n=N//48; o=on[:n*48].reshape(n,48).max(1); w=int((pre+post)*1000); c=np.convolve(o,np.ones(w),"full")[int(pre*1000):][:n]>0; k=np.hanning(int(r*1000)+2); c=np.convolve(c.astype(float),k/k.sum(),"same"); return np.interp(np.arange(N)/48,np.arange(n),c)
sp=smooth(act,.10,.16,.14); D_=dict(orch=.24,air=.50,sfx=.58,step=.66,bell=.72); R={k:B[k]*(1-(1-g)*sp) for k,g in D_.items()}
gap=np.ones(N)                                                                                 # the storm holds its breath for the step behind him, for her decision
for p,q,g in ((bs-.55,bs+.70,.30),(C["free"]-.25,C["next"]+.7,.40),(S["31a"],S["32"],.60),(C["stamp"]-.05,C["stamp"]+.3,.6)): gap=np.minimum(gap,1-(1-g)*seg(p,q,.25))
R["air"]*=gap
for k in ("sfx","step"): R[k]=np.where(np.abs(R[k])>.5,np.sign(R[k])*(.5+.35*np.tanh((np.abs(R[k])-.5)/.35)),R[k])   # clicks of ice are all peak: round them, so the limiter leaves the voice alone
hole=1-seg(HOLE-.02,S["40b"]-.05,.02); ringgap=1-seg(RING-.05,C["fist"]-.02,.03)                # REAL SILENCES: before and on the last bell; on the ring in 34 only the bell
for k in ("orch","air","sfx","step"): R[k]*=hole
R["orch"]*=ringgap; R["air"]*=ringgap; R["step"]*=ringgap; R["sfx"]*=np.maximum(ringgap,seg(C["fist"]-.32,C["fist"]+.5,.02))
kw=lambda x: band(x,90)+.55*band(x,1700)                                                       # a K-weighting near enough for a margin
rest=sum(R.values()); lev=lambda x,p,q: 10*np.log10(np.mean(x[...,int(p*SR):int(q*SR)]**2)+1e-10)
MARG={}; trim=np.ones(N); vk=kw(B["vox"].mean(0)); rk=kw(rest.mean(0)); WANT=8.; LESS=dict(L02=7.0,L19=7.0,L34=7.0); r4=lambda x: band(band(x,1000),0,4000); v4=r4(B["vox"].mean(0)); q4=r4(rest.mean(0))
for k,q in L.items():                                                                          # every line >= 6 dB over the rest: a line that hasn't got it pulls the rest down
    d=lev(vk,q["at"],q["voEnd"])-lev(rk,q["at"],q["voEnd"])
    d=min(d-LESS.get(k,WANT),lev(v4,q["at"],q["voEnd"])-lev(q4,q["at"],q["voEnd"])-6.6)
    if d<0: g=10**(d/20); trim=np.minimum(trim,1-(1-g)*seg(q["at"]-.10,q["voEnd"]+.14,.10))
rest=rest*trim; mix=rest+B["vox"]; f=int(.004*SR); z=int(END*SR); mix[:,z:]=0; mix[:,z-f:z]*=np.linspace(1,0,f)
# ---- master: -14 LUFS, true peak <= -1 dB
os.makedirs(os.path.dirname(OUT) or ".",exist_ok=True); raw=OUT+".f32"; mix/=np.abs(mix).max()/.9; mix.T.astype(np.float32).tofile(raw)
inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",raw]
def meas(args): s=subprocess.run(args+["-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr.rsplit("Summary",1)[1]; return float(s.split("I:")[1].split("LUFS")[0]),float(s.split("Peak:")[1].split("dBFS")[0]),float(s.split("LRA:")[1].split("LU")[0])
gain=-14-meas(inp)[0]
for _ in range(4):
    subprocess.run(inp+["-v","error","-af",f"volume={gain:.3f}dB,aresample=192000,alimiter=limit=0.84:attack=3:release=70:level=false,aresample={SR}","-ar",str(SR),"-ac","2","-c:a","pcm_s16le",OUT],check=True)
    I,TP,LRA=meas(["ffmpeg","-hide_banner","-i",OUT])
    if abs(I+14)<.08: break
    gain+=-14-I
os.remove(raw); full=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",OUT,"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).T.astype(float)
# ---- what a deaf mixer can check
rk=kw(rest.mean(0)); r14=r4(rest.mean(0)); v14=v4; out=[]
for k,q in L.items(): out.append((k,q["who"],round(lev(vk,q["at"],q["voEnd"])-lev(rk,q["at"],q["voEnd"]),1),round(lev(v14,q["at"],q["voEnd"])-lev(r14,q["at"],q["voEnd"]),1),round(20*np.log10(trim[int((q["at"]+q["voEnd"])/2*SR)]),1)))
P=lambda p,q: round(lev(full,p,q),1)
print(f"LUFS {I} true peak {TP} LRA {LRA} length {full.shape[1]/SR:.4f} (timing {DUR}) master gain {gain:.1f}"); print("line margins (K dB, 1-4 kHz dB, trim):"," ".join(f"{o[0]}:{o[2]}/{o[3]}/{o[4]}" for o in out)); print("worst",min(out,key=lambda o:o[2]),"worst 1-4k",min(out,key=lambda o:o[3]))
print("per shot:"," ".join(f"{s['shot']}:{P(s['t0'],min(s['t1'],END))}" for s in TM["shots"]))
print("silence before the last bell",P(HOLE+.02,LB-.01),"| last bell",P(LB,LB+.3),P(S["40a"],S["40a"]+.3),P(a("L37")-.3,a("L37")-.02),"| ring",P(RING,RING+.3),P(C["fist"]-.2,C["fist"]-.02),"| step 1",P(0,.3),"29",P(bs,bs+.3),"stamp",P(C["stamp"],C["stamp"]+.3),"| stamps",[P(t,t+.25) for t in C["stamps"]])
h=int(.1*SR); lv=np.array([lev(full,i*.1,i*.1+.1) for i in range(int(END*10))]); quiet=[]; i=0
while i<len(lv):
    j=i
    while j<len(lv) and lv[j]<-55: j+=1
    if j-i>=2: quiet.append((round(i*.1,1),round(j*.1,1)))
    i=max(j,i+1)
print("quieter than -55 dB:",quiet)
json.dump(dict(sounds=sorted(LOG,key=lambda q:q[0]),lines=out,steps=P_,lufs=I,tp=TP),open(OUT.replace(".wav","-cues.json"),"w"),indent=0)
if "--stems" in sys.argv:
    for k,x in list(R.items())+[("vox",B["vox"])]: (x*(trim if k!="vox" else 1)).T.astype(np.float32).tofile(OUT.replace("mix.wav",f"stem-{k}.f32"))
