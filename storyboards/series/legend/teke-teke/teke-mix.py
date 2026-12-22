#!/usr/bin/env python3
"""Teke Teke, "Take hers.": the sound mix (22 Dec 2026), on timing.json and on the picture's own elbow plants (TP.PLANTS / TP.KNOCKS in tools/svg2d/lib/legend-tt-plan.mjs).
python3 storyboards/series/legend/teke-teke/teke-mix.py [stems dir] [out.wav]      needs numpy + scipy; from the repo root after make-timing.py
THE DRUM IS HER ELBOWS (dry wood / stone with ice on it). THE TUNE IS A DUET: koto = Mika, bamboo flute = Hana; it loses its second voice when Mika asks the wrong question. The high string belongs to one thing only: whom do I give away (shots 4, 26).
Three real silences: the empty platform, "No.", "My turn." No hum, no old PotatoBrawl sounds."""
import sys, json, subprocess, os
import numpy as np
from scipy.signal import butter, sosfilt
D="storyboards/series/legend/teke-teke"; ST=sys.argv[1] if len(sys.argv)>1 else "/mnt/project-files/videos/folklore-legend/teke-teke/song"; OUT=sys.argv[2] if len(sys.argv)>2 else "out/legend-teke-teke/mix.wav"; VO="out/legend-teke-teke/vo"; SR=48000
TM=json.load(open(f"{D}/timing.json")); C=TM["cues"]; L=TM["lines"]; END=C["black"]; DUR=TM["end"]; N=int(round(DUR*SR)); a=lambda k:L[k]["at"]; e=lambda k:L[k]["voEnd"]; S={str(s["shot"]):s["t0"] for s in TM["shots"]}; E1={str(s["shot"]):s["t1"] for s in TM["shots"]}
PL=json.loads(subprocess.run(["node","--input-type=module","-e","const P=await import('./tools/svg2d/lib/legend-tt-plan.mjs');console.log(JSON.stringify([P.PLANTS,P.KNOCKS]))"],capture_output=True,text=True,check=True).stdout)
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
# ---- library
MAN={k:{x["id"]:x for x in json.loads(open(f"assets/{k}/ai/manifest.json").read().replace("NaN","null"))["sounds"]} for k in ("sfx","music")}; missing=[]; LOG=[]
def fx(i,at,g=.6,kind="sfx",skip=0,dur=None,o=.1,af=None,i_=.005,p=0,take=0,B=None):
    m=MAN[kind].get(i); f=m and f"assets/{kind}/ai/{m['files'][take%len(m['files'])]}"
    if not m or not os.path.exists(f): missing.append(i); return
    x=load(f,skip,af)
    if i_<.1: n=int(.01*SR); env=np.sqrt(np.convolve(x**2,np.ones(n)/n,"same")); x=x[max(0,int(np.argmax(env>.3*env.max()))-int(.012*SR)):]
    x=fade(x[:int(dur*SR)] if dur else x,i_,o); put(orch if kind=="music" else sfx if B is None else B,x*(.16/rms(x)),at,g,p); LOG.append((round(at,2),i,g))
DEEP="asetrate=48000*0.72,aresample=48000"; HI="asetrate=48000*1.3,aresample=48000"; m=lambda i,at,g,**k: fx(i,at,g,"music",**k)
rng=np.random.default_rng(5)
def plastic(at,dur,g=.5,p=0):                                   # stiff tarpaulin: grains of crackle over a soft slide (made here, the library has none)
    n=int(dur*SR); x=np.zeros(n+4800)
    for t0 in np.sort(rng.uniform(0,dur,int(70*dur))): k=int(rng.uniform(.002,.011)*SR); i=int(t0*SR); x[i:i+k]+=rng.normal(0,1,k)*np.exp(-np.arange(k)/k*5)*rng.uniform(.2,1)**2.2
    x=bp(x,900,7500)+.35*bp(rng.normal(0,.05,len(x)),1500,5000)*np.interp(np.arange(len(x)),[0,n*.3,n,len(x)],[0,1,.5,0]); put(sfx,fade(x*(.12/rms(x)),.02,.08),at,g,p); LOG.append((round(at,2),"plastic",g))
def teke(at,g=.8,p=0,floor="wood",n=0):                          # one elbow: bone point on wood / frozen stone + a crumb of ice
    if floor=="snow": fx("bone-clack-earth",at,g*.8,dur=.14,o=.05,take=n%3,p=p,af=DEEP); fx("re-paper-steps",at,g*.35,dur=.12,o=.05,take=n%8,p=p)
    else: fx("dr-knock",at,g*.75,dur=.13,o=.05,take=0,p=p,af=DEEP); fx("bone-clack-earth",at,g*.55,dur=.12,o=.05,take=n%3,p=p)
    fx("yo-frost",at+.02,g*.12,skip=.2+.13*(n%5),dur=.12,o=.05,p=p)
def tok(at,g=.7,p=0): fx("bus-wood",at,g,dur=.11,o=.05,p=p); fx("bone-clack-earth",at,g*.3,dur=.08,o=.04,p=p,af=HI)
FL={"1":"snow","3":"snow","6":"snow","7":"snow","9":"snow","15":"wood"}
VOL={"1":1.,"3":1.05,"6":.8,"7":.5,"15":.55,"16":.45,"17":.4,"18":.75,"19":.5,"25":.9,"28":.6,"31":1.1}
for s,q in PL[0].items():
    for n,d in enumerate(sorted(q)): g=VOL.get(s,.7); g=g*max(.12,1-.9*(d/(E1[s]-S[s]))) if s=="28" else g; teke(S[s]+d,g,(-.15,.15)[n%2],FL.get(s,"wood"),n)
for s,q in PL[1].items():
    for d in q: tok(S[s]+d,.85 if s in("30","22") else .7,.15)
# ---- the duet and its state in the story
K,Q,KD,QD=(load(f"{ST}/{n}.wav") for n in ("koto","shaku","koto-dark","shaku-dark"))
B=60/88
def tune(x,at,b0,b1,g,p=0,beat=B,o=.4,i=.01,af=None):          # beats b0..b1 of a stem, placed at a time
    y=x[int(b0*beat*SR):int(b1*beat*SR)+int(o*SR)]; y=fade(y,i,o); y=y if af is None else af(y); put(bed,y*(.13/rms(y)),at,g,p)
tune(K,S["7"]+.1,0,3.0,.8,-.2,o=.25)                              # she runs: half a tune, alone
tune(K,S["10"]+.02,0,16,.85,-.25,o=1.0); tune(Q,S["10"]+.02,0,(e("L10")-S["10"])/B,.95,.3,o=.12)   # both, warm, straight through the cut-open wall; the flute stops at her question
tune(K,S["23"]+.15,0,(S["24"]+.42-S["23"]-.15)/B,.55,-.25,o=.02); tune(Q,S["23"]+.15,1,(S["24"]+.42-S["23"]-.15)/B,.75,.3,o=.02)   # soft, both; torn off when her foot touches it
tune(KD,S["31"]+.1,0,(S["32"]-S["31"])/B/1.6,.8,-.1,beat=B*1.6,o=.3)
tune(KD,S["32"]+.05,8,8+(END-S["32"]-.05)/B/1.6,.6,-.25,beat=B*1.6,o=.004); tune(QD,S["32"]+.05,8,8+(END-S["32"]-.05)/B/1.6,.9,.3,beat=B*1.6,o=.004)
# 1-7 the platform
for d,g in ((.80,1.0),(1.78,.75)): fx("re-bamboo-snap",d,g*.8,dur=.25,o=.1); fx("yo-ice-creak",d-.03,g*.7,dur=.35,o=.12,af=DEEP)      # her neck, twice
fx("winter-wind",0,.30,dur=S["8"]+.3,o=.5,i_=.03); fx("storm-wind",S["6"],.16,dur=3.8,o=.6,i_=.6)
m("re-h-open",0,.75,dur=2.75,o=.35); fx("re-gasp",.86,.5,dur=.7,o=.2,p=-.25); fx("yo-frost",.8,.5,dur=1.2,o=.4,p=-.2)
m("cl-high",S["2"]-.1,.28,dur=S["3"]-S["2"]+.1,o=.15,i_=.3); fx("re-gasp",S["2"]+.02,.16,dur=.45,o=.2,take=1)
fx("yo-ice-creak",S["3"]+.08,.55,dur=.6,o=.2); fx("re-bamboo-creak",S["3"]+.5,.6,dur=.5,o=.2,take=1); fx("yo-ice-creak",e("L03")-.65,.6,dur=.8,o=.3,take=1); m("re-h-warn",S["3"],.55,dur=S["4"]-S["3"],o=.05,i_=.15)
m("ax-violin",S["4"]-.05,.55,dur=e("L04")-S["4"]+.1,o=.012,i_=.5); m("cl-rise",S["4"],.45,dur=e("L04")-S["4"]+.05,o=.012,i_=.4)      # the string that climbs with her eyes and snaps off
fx("bb-cloth",a("L04")-.02,.3,dur=.4,o=.15); fx("bus-heart",S["5"]+.05,.5,dur=1.2,o=.3)
for d in (.12,.25,.38,.52): fx("yo-ice-creak",S["6"]+d,.3,dur=.09,o=.04,af=HI,take=1)
fx("yo-frost",S["6"]+.5,.6,skip=.5,dur=1.0,o=.4); m("re-h-stab",e("L06")+.02,.7,dur=1.5,o=.9); fx("dry-rustle",e("L06")+.05,.4,dur=.4,o=.2)
fx("bb-cloth",S["7"]+.05,.45,dur=.5)
for n in range(8): fx("wl-steps",S["7"]+.42+.19*n,.62-.03*n,dur=.15,o=.06,p=-.1-.07*n); fx("cage-rattle",S["7"]+.42+.19*n,.16,dur=.12,o=.06,af=DEEP,p=-.1-.07*n)
fx("cl-breath",S["7"]+.6,.35,dur=.5,o=.2,p=-.3)
# 8 the train, 9 nothing
fx("vl-train-night",S["8"]-.35,1.0,take=1,skip=3,dur=3.7,o=.10,i_=.35,af="asetrate=48000*1.25,aresample=48000"); fx("cage-rattle",S["8"]+.1,.35,dur=2.9,o=.2,i_=.1,af=DEEP); m("vl-m-train",S["8"]+.02,.75,dur=E1["8"]-S["8"]-.05,o=.06,i_=.05); fx("storm-wind",S["8"],.4,dur=3.3,o=.15,i_=.1)
for d in (.50,1.40,2.45): fx("re-temple-drum",S["8"]+d,.9,dur=1.1,o=.5)
fx("winter-wind",S["9"]+.25,.10,dur=1.4,o=.2,i_=.4); fx("sack-thump",S["9"]+.18,.32,dur=.3,o=.1,p=-.1)
# 10-14 the morning
fx("sd-wind",S["10"],.10,dur=S["15"]-S["10"],o=.4,i_=.2); fx("birds-peck",S["10"]+.5,.10,dur=.5,p=.5); fx("wl-snowrun",S["10"]+.02,.4,dur=.55,o=.2,p=-.4); fx("bb-cloth",S["10"]+1.95,.4,dur=.8); fx("bb-cloth",S["11"]+.9,.25,dur=.6)
plastic(S["11"]+.35,.7,.55,.35); plastic(S["11"]+1.45,.5,.45,.35); m("re-h-floor",S["11"]+.4,.34,dur=S["13"]-S["11"],o=.3,i_=1.0); plastic(S["12"]+.6,1.6,.6,.1)
m("cw-eyes",e("L10"),.55,dur=S["14"]-e("L10")+.6,o=.5,i_=.25); fx("bb-cloth",S["14"]+.3,.25,dur=.7)
fx("chapel-bell",e("L13")-.65,.30,dur=1.9,o=.8,p=-.4); m("hk-climb",S["14"]+.3,.40,dur=E1["14"]-S["14"],o=.2,i_=.6)
fx("wl-snowrun",S["15"]-.05,.8,dur=2.2,o=.12,i_=.03,p=-.1); fx("cl-breath",S["15"]+.2,.32,dur=.5); fx("cl-breath",S["15"]+1.1,.32,dur=.5); m("re-h-panic",S["15"]+.02,.60,dur=2.15,o=.03,i_=.3)
# 16-19 the hall
fx("clock-tick",S["16"],.22,dur=e("L15")-S["16"]+.1,o=.02,i_=.05); m("re-h-warn",S["16"]+.1,.42,skip=3,dur=e("L15")-S["16"]+.05,o=.015,i_=.5); fx("cl-breath",e("L15")-.95,.25,dur=.4)
m("re-h-stab",e("L16")+.35,.55,dur=.9,o=.5); m("wl-note",e("L17")-.3,1.0,dur=2.0,o=.9); fx("dry-rustle",S["18"]+.15,.28,dur=.8,o=.3,p=.4); m("re-h-unfold",e("L17")-.15,.62,dur=S["19"]-e("L17")+.5,o=.03,i_=.4)
fx("ax-bolt",S["19"]+.20,.9,dur=.4,o=.1,af=HI); fx("bs-latch",S["19"]+.46,.75,skip=.23,take=3); fx("cl-lock",S["19"]+.5,.45,dur=.6,o=.2); fx("cl-breath",S["19"]+.95,.45,dur=.6,o=.2)
plastic(S["19"]+1.55,.45,.85,-.1); plastic(S["19"]+2.2,.55,.95,-.1); m("cl-high",S["19"]+1.45,.5,dur=1.5,o=.1,i_=.2)
# 20-24 the warm room
fx("cl-kettle",S["20"],.12,dur=S["26"]-S["20"],o=1.0,i_=.3,p=.5); fx("sack-bulge",S["20"]+.25,.4,dur=.4,o=.2); fx("mp-rustle",S["20"]+1.1,.6,dur=1.3,o=.4); fx("cl-breath",S["20"]+2.0,.35,dur=.6,o=.3)
for n in range(3): fx("step-wood",S["20"]+.7+.24*n,.28,dur=.16,o=.06,take=0,af=DEEP,p=-.4)
m("re-h-floor",S["20"]+.1,.45,skip=2,dur=S["21"]-S["20"]+1.1,o=.05,i_=.6); fx("wa-chain",S["21"]+1.2,.4,dur=.35,o=.1); m("re-h-stab",S["21"]+1.3,1.0,dur=1.3,o=.5); plastic(S["21"]+1.3,.6,.5,.2); fx("bus-heart",S["21"]+.2,.7,dur=1.1,o=.2)
fx("sack-bulge",S["22"]+.08,.75,dur=.9,o=.2); fx("mp-rustle",S["22"]+.3,.6,dur=.7,o=.2); fx("re-gasp",S["22"]+.35,.5,dur=.6,o=.2,take=2,p=-.3)
fx("bb-cloth",S["23"]+2.95,.35,dur=1.2); plastic(S["24"]+.38,.55,.9); fx("re-gasp",S["24"]+.5,.28,dur=.5,o=.2,take=3,p=-.3); m("cw-eyes",S["24"]+1.0,.55,dur=S["25"]-S["24"]-.9,o=.2,i_=.6); fx("yo-frost",S["24"]+3.2,.3,dur=.8,o=.3)
# 25-28 the ghost
m("re-h-warn",S["25"],.7,skip=5,dur=e("L22")-S["25"]+.1,o=.1,i_=.1); fx("yo-frost",e("L22")+.02,.6,skip=.4,dur=.6,o=.2); fx("yo-ice-creak",e("L22")+.35,1.0,dur=.8,o=.25,af=DEEP); fx("re-bamboo-snap",e("L22")+.42,.9,dur=.3,o=.1); m("re-h-stab",e("L22")+.40,1.15,dur=1.2,o=.3)
fx("step-wood",S["26"]+.05,.4,dur=.9,o=.2,p=.4,af=DEEP); m("ax-violin",S["26"]+2.2,.6,dur=S["27"]-S["26"]-2.2+.02,o=.012,i_=.5); m("cl-rise",S["26"]+2.3,.5,dur=S["27"]-S["26"]-2.3,o=.012,i_=.4); m("cl-swell",S["27"]+.1,.55,skip=4,dur=S["28"]-S["27"]-.05,o=.05,i_=.6)
for d in (.25,.40,.55,.70): fx("yo-ice-creak",S["28"]+d,.35,dur=.10,o=.04,af=HI,take=1)
plastic(S["28"]+.75,.85,.9,.25); fx("pearls-rattle",S["28"]+.95,.18,dur=.5,o=.2,p=.3); fx("sack-thump",S["28"]+1.45,.30,dur=.2,o=.1,p=.35); m("wl-relief",S["28"]+1.3,.75,dur=S["30"]-S["28"]-1.45,o=.25,i_=.5)
for n in range(5): fx("sack-thump",S["29"]+.75+.09*n,.10,dur=.09,o=.05,p=.5-.12*n)
fx("cl-breath",S["29"]+.15,.4,dur=.6,o=.2,p=-.1)
# 31-32 she climbs; the last picture
plastic(S["31"]+1.25,1.1,1.0); plastic(S["31"]+2.9,.8,.7,.2); fx("bs-cups",S["31"]+.95,.28,dur=.4,o=.2,p=.3); fx("ax-creak",S["31"]+.55,.45,dur=.5,o=.2); m("re-h-unfold",S["31"]+.1,.62,dur=S["32"]-S["31"]+.1,o=.25,i_=.8); fx("bb-cloth",S["31"]+3.3,.5,dur=.9)
fx("yo-frost",S["32"]+.35,.4,dur=1.0,o=.4,p=-.2); m("re-h-end",S["32"]+.1,.32,skip=1,dur=END-S["32"]-.1,o=.005,i_=.4); fx("bus-heart",S["32"]+.1,.5,dur=2.6,o=.2)
for n in range(3): fx("step-wood",END-1.25+.45*n,.3+.08*n,dur=.3,o=.1,af=DEEP,p=.5)
fx("re-gasp",END-.42,.75,dur=.41,o=.004,take=4)
# ---- voices: level, small glue, always clear over the rest
sp=np.zeros(N)
for k,q in L.items():
    x=load(f"{VO}/{k}.wav",af="highpass=70"+(",equalizer=f=2400:t=q:w=0.7:g=6" if k in("L02","L27") else "")); put(vox,x*(.172/rms(x)),q["at"]); sp+=seg(q["at"]-.1,q["voEnd"]+.12,.07)
sp=np.clip(sp,0,1); q2=np.clip(sum(seg(L[k]['at']-.1,L[k]['voEnd']+.1,.07) for k in('L02','L27','L08')),0,1)      # dark, soft voices: the rest makes more room
for b_ in (bed,sfx,orch): b_*=1-.45*q2
bed*=(1.0-.62*sp); orch*=(1.05-.72*sp); sfx*=(1-.5*sp)
mix=bed+sfx+orch+vox; mix[:,int(END*SR):]=0; f=int(.004*SR); mix[:,int(END*SR)-f:int(END*SR)]*=np.linspace(1,0,f)
mix/=np.max(np.abs(mix))/.95; os.makedirs(os.path.dirname(OUT),exist_ok=True); raw=OUT+".f32"; mix.T.astype(np.float32).tofile(raw)
inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",raw]; I=float(subprocess.run(inp+["-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr.rsplit("I:",1)[1].split("LUFS")[0])
subprocess.run(inp+["-v","error","-af",f"volume={-14.3-I:.2f}dB,alimiter=limit=0.80:attack=3:release=60:level=false","-ar",str(SR),"-ac","2",OUT],check=True); os.remove(raw)
rest=bp((bed+sfx+orch).mean(0),1000,4000); v14=bp(vox.mean(0),1000,4000); lev=lambda x,p,q: 20*np.log10(np.sqrt(np.mean(x[int(p*SR):int(q*SR)]**2))+1e-9)
print("voice over the rest, 1-4 kHz, dB:"," ".join(f"{k}:{lev(v14,q['at'],q['voEnd'])-lev(rest,q['at'],q['voEnd']):.0f}" for k,q in L.items()))
full=mix.mean(0); print("shot levels dB:"," ".join(f"{s}:{lev(full,S[s],min(E1[s],END)):.0f}" for s in S))
print("missing",sorted(set(missing))); json.dump(LOG,open(OUT.replace(".wav","-cues.json"),"w"))
