#!/usr/bin/env python3
"""Manananggal: the sound mix (22 Dec 2026), the Sayona way, on timing.json.
python3 storyboards/series/legend/manananggal/mnn-mix.py [stems dir] [out.wav]      needs numpy + scipy; run from the repo root after make-timing.py and song/compose.mjs
One love song tells the story (minor, breaks at the smoke, MAJOR at the kiss, cut by the third crow). Her sound = a chick's peep from a throat: first second, the kiss (it changes its owner), the last sound over the black.
No hum, no sound for a movement, nothing of the old PotatoBrawl library."""
import sys, json, subprocess, os
import numpy as np
from scipy.signal import butter, sosfilt
D="storyboards/series/legend/manananggal"; ST=sys.argv[1] if len(sys.argv)>1 else "out/mn/stems"; OUT=sys.argv[2] if len(sys.argv)>2 else "out/mn/mix.wav"; VO="out/mn/vo"; SR=48000
TM=json.load(open(f"{D}/timing.json")); C=TM["cues"]; L=TM["lines"]; END=C["black"]; DUR=TM["end"]; N=int(round(DUR*SR)); a=lambda k:L[k]["at"]; e=lambda k:L[k]["voEnd"]; S={str(s["shot"]):s["t0"] for s in TM["shots"]}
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
sm=lambda x,s: np.convolve(x,np.ones(int(s*SR))/int(s*SR),"same")
tt=np.arange(N)/SR; seg=lambda p,q,r=.02: np.clip((tt-p)/r,0,1)*np.clip((q-tt)/r,0,1)
def pan(x,p=0): g=(p+1)*np.pi/4; return np.stack([x*np.cos(g),x*np.sin(g)])*1.414
bed=np.zeros((2,N)); sfx=np.zeros((2,N)); vox=np.zeros((2,N)); orch=np.zeros((2,N))
def put(B,x,at,g=1.,p=0):
    i=int(max(0,at)*SR); n=min(len(x),N-i)
    if n>0: B[:,i:i+n]+=pan(x[:n]*g,p)
# ---- the song: written on the film's clock (song/compose.mjs), one stem per instrument, all start at 0
G={"guitar":.62,"bandurria":.34,"strings":.50,"violin":.52,"cello":.55,"bass":.50,"harp":.30}; PAN={"guitar":-.25,"bandurria":.45,"strings":.0,"violin":-.1,"cello":.25,"bass":0,"harp":.35}
for s,g in G.items(): x=load(f"{ST}/{s}.wav")[:N]; x=np.pad(x,(0,N-len(x))); bed+=pan(x*g*.17/rms(x),PAN[s])
# hard ends: the toes hold his finger (the guitar stops dead), the smoke breaks the love song, the third crow cuts the major chord
for q,r in ((C["toes"]+.06,.05),(C["smoke"],.12),(C["crow3"],.012)):
    nxt=min([z for z in (C["climb"],S["22"],C["move"]) if z>q]); bed*=1-seg(q,nxt-.02,r)
# ---- library
MAN={k:{x["id"]:x for x in json.loads(open(f"assets/{k}/ai/manifest.json").read().replace("NaN","null"))["sounds"]} for k in ("sfx","music")}; missing=[]; LOG=[]
def fx(i,at,g=.6,kind="sfx",skip=0,dur=None,o=.1,af=None,i_=.005,p=0,take=0,B=None):
    m=MAN[kind].get(i); f=m and f"assets/{kind}/ai/{m['files'][take%len(m['files'])]}"
    if not m or not os.path.exists(f): missing.append(i); return
    x=load(f,skip,af)
    if i_<.1: n=int(.01*SR); env=np.sqrt(np.convolve(x**2,np.ones(n)/n,"same")); x=x[max(0,int(np.argmax(env>.3*env.max()))-int(.012*SR)):]
    x=fade(x[:int(dur*SR)] if dur else x,i_,o); put(orch if kind=="music" else sfx if B is None else B,x*(.16/rms(x)),at,g,p); LOG.append((round(at,2),i,g))
NEEDLE="asetrate=48000*1.35,aresample=48000"; DOWN="asetrate=48000*0.84,aresample=48000"; DEEP="asetrate=48000*0.62,aresample=48000"
rng=np.random.default_rng(7)
def peep(at,g=.5,n=2,where="throat",p=0,f=1.0):              # HER sound: a day-old chick, a falling whistle with overtones; from inside a throat it is dull and wet, outside it is clear
    for i in range(n):
        d=.135+.03*(i%2); t=np.arange(int(d*SR))/SR; u=t/d; fr=f*(4300-1500*u**.8+260*np.sin(u*9)); ph=2*np.pi*np.cumsum(fr)/SR; e_=np.sin(np.pi*u**.55)**1.5
        x=e_*(np.sin(ph)+.34*np.sin(2*ph+.6)+.12*np.sin(3*ph))+e_*bp(rng.normal(0,.10,len(t)),2500,7000); x=np.pad(x,(0,int(.16*SR)))
        dl=int(.019*SR); 
        for k,q in ((1,.42),(2,.25),(4,.12)): x[dl*k:]+=q*x[:-dl*k]
        if where=="throat": x=bp(x,700,3600)*1.5
        put(sfx,fade(x*(.16/rms(x)),.003,.05),at+i*(.27+.05*i),g*(1-.12*i),p)
def wings(at,g=.5,n=1,step=.75,p=0):
    for i in range(n): fx("tk-wings",at+i*step,g,dur=.6,o=.2,af=DOWN,take=i,p=p); fx("gh-tape",at+i*step+.05,g*.25,dur=.35,o=.15,af=DEEP,p=p)
def salt(at,g=.5,dur=1.0,p=0): fx("tk-salt",at,g,dur=dur,o=.25,p=p); fx("hs-salt-grains",at+.06,g*.7,dur=dur,o=.3,p=p)
def leaves(at,g=.4,dur=.9,p=0): fx("step-grass",at,g,dur=.3,o=.1,p=p,af=DOWN); fx("dry-rustle",at+.04,g*.8,dur=dur,o=.3,p=p,af=NEEDLE)
def ting(at,g=.4,p=0): fx("cg-iron-ting",at,g,dur=1.1,o=.6,af="asetrate=48000*1.5,aresample=48000",p=p); fx("cg-iron-ting",at+.07,g*.5,dur=.8,o=.5,af="asetrate=48000*1.9,aresample=48000",take=1,p=p)
foot=lambda at,g=.35,p=0: fx("step-grass",at,g,dur=.25,o=.1,p=p,af=DOWN)
m=lambda i,at,g,**k: fx(i,at,g,"music",**k)
# the night: insects until she asks for the legs (23), then nothing; birds only when the sun is there
fx("night-insects",0,.13,dur=S["23"]+.6,o=.25,i_=.02)
for i in range(8):
    if i*9<C["wait"]: fx("bb-crickets",i*7.,.07,dur=min(7.1,max(.5,S["23"]+.5-i*7.)),o=.6,i_=.6,take=i,p=-.4)
# 1-4 the hook: peep, guitar, her breath, the mouth, the toes
peep(.05,.62,2); fx("bb-cloth",.5,.22,dur=1.2); wings(1.7,.3,1); fx("low-breath",S["2"]+.15,.42,dur=1.6,o=.4); peep(S["2"]+.12,.38,1); fx("gh-tape",S["2"]+.88,.5,dur=.5,o=.15,af=DEEP); m("wl-note",S["2"]+.9,.62,dur=2.0,o=1.0); fx("bb-cloth",S["3"]+.3,.2,dur=1.2)
m("cl-swell",C["toes"]-1.6,.3,skip=6,dur=1.65,o=.02,i_=.9); fx("yo-ice-creak",C["toesGrip"],.35,dur=.3,o=.1,af=DEEP); m("wl-hit",C["toesGrip"],.85,dur=1.9,o=.9); fx("re-gasp",C["toes"]+.62,.6,dur=.5)
# 5-7
fx("jg-taiko",C["mother"],.75,dur=2.4,o=1.0); 
for d in (.05,.35,.65): fx("heavy-stair",C["mother"]+d,.3,dur=.3,o=.1,p=.35)
fx("bag-drag",C["mother"]+.95,.5,dur=.9,o=.2); fx("vl-cloth-throw",C["mother"]+.85,.45); foot(C["mother"]+1.5,.35,-.3); foot(C["mother"]+2.1,.35,-.3)
leaves(C["fold"]+.4,.34,1.4,-.1); fx("gh-tape",C["fold"]+.7,.22,dur=.9,o=.3,af=DEEP); m("hs-low-strings",C["fold"],.42,dur=S["8"]-C["fold"]+.6,o=.6,i_=.5); peep(L["L06"]["words"][4][2]+.12,.55,2)
leaves(C["hem"],.6,.8,.2); wings(C["hem"]+.05,.35,1); m("wl-stabs",C["hem"]+.02,.5,dur=.5,o=.2)
# 8-10 the scar, the sister: music out on her sentence
m("cl-high",S["8"]+.3,.30,dur=S["9"]-S["8"],o=.15,i_=.8); foot(S["8"]+.75,.2); peep(S["10"]+.25,.42,1,p=-.3); foot(S["10"]+.75,.4,.3); m("dr-strings",S["10"]+.3,.34,dur=S["11"]-S["10"]-.3,o=.4,i_=.7)
# 11-12
salt(S["11"]+.05,.6,1.1,.2); fx("tk-rooster",C["thirdCrow"]+.02,.16,dur=1.9,o=.4,p=-.55,af="lowpass=1700"); m("ax-violin",C["thirdCrow"]-.1,.34,dur=S["12"]-C["thirdCrow"]+.4,o=.4,i_=.3); peep(S["12"]-.45,.3,1)
fx("bus-heart",S["12"]+.1,.75,dur=2.4,o=.3); m("wl-note",S["12"]+.95,.5,dur=1.4,o=.6)
# 13 only the foot; 14 the salt
fx("dr-cloth-rasp",C["climb"]+.35,.3,dur=.7); fx("dr-cloth-rasp",C["landed13"]-.35,.3,dur=.5,take=1); ting(C["landed13"]-.02,.13)
m("bb-cluster",C["pour"],.40,skip=1.5,dur=2.15,o=.05,i_=.6); fx("hs-salt-grains",C["pour"]+.68,.4,dur=.35); fx("gh-tape",C["pour"]+.8,.3,dur=.3,o=.1,af=DEEP); salt(C["pour"]+2.3,1.0,1.4,.4); leaves(C["pour"]+2.45,.35,.6,.5); fx("dr-breath",C["pour"]+2.75,.4,dur=.8,o=.3)
# 16 she knows
m("hs-low-strings",S["16"]+.1,.5,skip=6,dur=S["17"]-S["16"]+.3,o=.5,i_=.3); foot(S["16"]+.3,.18,-.2); foot(S["16"]+.75,.18,-.2); salt(S["16"]+1.35,.75,1.2,.25)
# 17-19 the love song carries; wings like a blanket; the salt under it
wings(S["17"]+.35,.42,1); fx("bb-cloth",L["L15"]["voEnd"]-.5,.4,dur=1.4,o=.4); fx("gh-tape",L["L15"]["voEnd"]-.3,.25,dur=.9,o=.3,af=DEEP)
fx("bb-cloth",S["18"]+.3,.18,dur=1.2); fx("dry-rustle",C["saltrun"]-.4,.4,dur=.6,o=.2,p=.5); fx("sand-hiss",C["saltrun"],.85,dur=1.5,o=.35,p=.5); fx("cg-iron-hiss",C["saltrun"]+.35,.42,skip=.4,dur=1.1,o=.4,p=.5)
fx("tk-rooster",C["crow2"]-.05,.34,dur=1.9,o=.4,p=-.45,take=1); wings(C["drift"]-.5,.38,2,.8)
# 20 smoke, scream, torn loose; 21 ash, anklet
m("cl-swell",C["rim"],.5,skip=8,dur=C["smoke"]-C["rim"],o=.02,i_=.7); fx("cg-iron-hiss",C["smoke"],1.0,dur=2.4,o=.8); fx("bs-shriek",C["smoke"]+.12,.85,dur=1.35,o=.35,take=1); fx("tk-shriek",C["smoke"]+.2,.35,dur=1.2,o=.4,af=DOWN); m("wl-hit",C["smoke"],1.0,dur=2.2,o=.9)
for d in (0,.38,.76,1.14): fx("re-temple-drum",C["smoke"]+d,.6,dur=1.0,o=.6)
fx("ks-cloth-rip",C["loose"],.7,af=DOWN); wings(C["loose"]+.05,.8,2,.45); fx("sand-hiss",C["ash"]+.55,.6,dur=2.0,o=.8); fx("bb-torch",C["ash"]+.7,.2,dur=.6); ting(C["ting"]-.35,.55); ting(C["ting"]-.08,.32); ting(C["ting"]+.10,.18); fx("bs-sob",S["21"]+.15,.35,dur=.8,p=-.4)
# 23 the hand; insects stop; 24 the drums stop dead
fx("dr-cloth-rasp",C["hand"]+.3,.4,dur=.7,af=DOWN); fx("bus-heart",C["hand"]+.2,.6,dur=C["fish"]-C["hand"]-.3,o=.05)
for i,d in enumerate(np.linspace(C["hand"]+1.3,C["fish"]-.35,5)): fx("re-temple-drum",d,.32+.08*i,dur=.7,o=.4)
foot(C["wait"]+.05,.3,.5); ting(C["fish"]+.12,.4); fx("bs-latch",C["anklet"]+.45,.4,skip=.23,take=3); ting(C["anklet"]+.47,.42)
m("wl-stabs",S["25"]+.05,.55,dur=.5,o=.25)
# 26 the throat; 27 the kiss: the peep changes its owner
m("re-h-unfold",C["eye"]-.5,.95,skip=5,dur=C["kiss"]-C["eye"]+.5,o=.10,i_=.5); fx("wood-door-creak",C["eye"]+.0,.6,dur=.9,o=.3,af=DEEP); fx("gh-tape",C["eye"]+.05,.7,dur=.7,o=.2,af=DEEP); fx("yo-ice-creak",C["eye"]+.35,.4,dur=.5,o=.2,af=DEEP); fx("gh-tape",C["eye"]+.8,.45,dur=.35,o=.1); peep(C["eye"]+1.02,.72,2,"out")
peep(C["kiss"]+1.25,.45,1,p=.35); peep(C["kiss"]+1.95,.5,2,p=-.35,f=.9)
# 28-30
fx("ks-cloth-rip",C["wall"]+.4,.3,dur=.5,af=DEEP); fx("gh-tape",C["wall"]+.45,.5,dur=.8,o=.3,af=DEEP); wings(C["wall"]+1.0,.6,2,.62); wings(S["29"]+.4,.3,4,1.05,-.3); wings(S["29"]+.85,.3,4,1.12,.35); fx("bb-cloth",C["pushed"]+.3,.25,dur=.8); fx("bb-cloth",C["pushed"]+1.3,.25,dur=.8,take=1)
# 31-33 the third crow: everything stops; the sun
for i in range(5): foot(C["run"]+.05+.2*i,.5,.1)
fx("tk-rooster",C["crow3"],1.05,dur=2.5,o=.5,p=-.1,take=2); m("wl-sting",C["sun"]+.02,.25,dur=1.0,o=.6); fx("bag-drag",C["crow3"]+1.0,.35,dur=.6,o=.3); fx("storm-wind",C["crow3"]+.9,.22,dur=5,o=1.2,i_=.8)
fx("re-paper-burn",C["wing"]+.3,.5,dur=2.0,o=.6,p=.35); fx("bb-cloth",C["wing"]+1.72,.45,dur=.5,p=.4,af=DOWN); fx("snuff",C["wing"]+1.95,.25,p=.4)
fx("vl-m-morning",S["33"]-.1,.10,dur=END-S["33"]+.1,o=.005,i_=.8); foot(S["33"]+.28,.62,.35); foot(S["33"]+.88,.62,.25); ting(S["33"]+.30,.14,.35); ting(S["33"]+.9,.14,.25)
# 34 the foot: his phrase without its last note; the anklet; the peep
fx("dr-cloth-rasp",C["move"]+.35,.32,dur=.7); fx("dr-cloth-rasp",C["landed34"]-.35,.32,dur=.5,take=1); ting(C["landed34"]-.02,.36); m("cl-high",C["landed34"]+.35,.30,dur=END-C["landed34"]-.35,o=.005,i_=.9)
# ---- voices: level, small glue, always clear over the rest
sp=np.zeros(N)
for k,q in L.items():
    x=load(f"{VO}/{k}.wav",af="highpass=70"); put(vox,x*(.172/rms(x)),q["at"]); sp+=seg(q["at"]-.1,q["voEnd"]+.12,.07)
sp=np.clip(sp,0,1)
bed*=(1.0-.60*sp); orch*=(.95-.68*sp); sfx*=(1-.5*sp)
lv=lambda x,p,q: 20*np.log10(np.sqrt(np.mean(bp(x[int(p*SR):int(q*SR)],1000,4000)**2))+1e-9)
for k,q in L.items():                                        # every line stands at least 8 dB over the rest in the phone's band: only the lines that need it duck deeper
    d_=lv(vox.mean(0),q["at"],q["voEnd"])-lv((bed+sfx+orch).mean(0),q["at"],q["voEnd"])
    if d_<8: g_=1-(1-10**((d_-8.5)/20))*seg(q["at"]-.08,q["voEnd"]+.10,.09); bed*=g_; sfx*=g_; orch*=g_
mix=bed+sfx+orch+vox; mix[:,int(END*SR):]=0; f=int(.004*SR); mix[:,int(END*SR)-f:int(END*SR)]*=np.linspace(1,0,f)
keep=sfx; sfx=np.zeros((2,N)); peep(END-.12,.62,2,"throat"); mix+=sfx; sfx=keep          # the last sound, over the black
mix/=np.max(np.abs(mix))/.95; os.makedirs(os.path.dirname(OUT),exist_ok=True); raw=OUT+".f32"; mix.T.astype(np.float32).tofile(raw)
inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",raw]; I=float(subprocess.run(inp+["-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr.rsplit("I:",1)[1].split("LUFS")[0])
subprocess.run(inp+["-v","error","-af",f"volume={-14.3-I:.2f}dB,alimiter=limit=0.80:attack=3:release=60:level=false","-ar",str(SR),"-ac","2",OUT],check=True); os.remove(raw)
rest=bp((bed+sfx+orch).mean(0),1000,4000); v14=bp(vox.mean(0),1000,4000); lev=lambda x,p,q: 20*np.log10(np.sqrt(np.mean(x[int(p*SR):int(q*SR)]**2))+1e-9)
print("voice over the rest, 1-4 kHz, dB:"," ".join(f"{k}:{lev(v14,q['at'],q['voEnd'])-lev(rest,q['at'],q['voEnd']):.0f}" for k,q in L.items()))
print("missing",missing); json.dump(LOG,open(OUT.replace(".wav","-cues.json"),"w"))
