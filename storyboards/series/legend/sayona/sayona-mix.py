#!/usr/bin/env python3
"""La Sayona: the sound mix (22 Dec 2026). From the listening version (T1 radio-play.py), now on timing.json, in stereo, with the picture's own sounds.
python3 storyboards/series/legend/sayona/sayona-mix.py [stems dir] [out.wav]      needs numpy + scipy; run from the repo root after make-timing.py
THE SONG IS THE COUNTER: four stems (harp maracas cuatro bass); every lie takes one, every truth gives one back (cues.L19 / L21, voEnd). Radio = narrow, one ear's width, small speaker;
when the last truth is told (cues.harp) it opens to a real, wide band in the room. No hum. Silence after "she's not mine" is only tyres. No sound of the old PotatoBrawl library."""
import sys, json, subprocess, os
import numpy as np
from scipy.signal import butter, sosfilt
D="storyboards/series/legend/sayona"; ST=sys.argv[1] if len(sys.argv)>1 else "/mnt/project-files/videos/folklore-legend/sayona/song/stems"; OUT=sys.argv[2] if len(sys.argv)>2 else "out/legend-sayona/mix.wav"; VO="out/legend-sayona/vo"; SR=48000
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
# ---- the song
stems={s:load(f"{ST}/{s}.wav") for s in ("harp","maracas","cuatro","bass")}; G={"harp":.62,"maracas":.5,"cuatro":.40,"bass":.58}; PAN={"harp":-.45,"maracas":.6,"cuatro":.35,"bass":0}
L19,L21=C["L19"],C["L21"]
ON={"harp":[(0,e("L02")-.05),(L21[2]+.25,END)],"maracas":[(0,e("L06")),(C["gone"]+.2,END)],"cuatro":[(0,e("L10")),(e("L16"),L19[0]),(L21[1]+.1,END)],"bass":[(0,e("L13")),(e("L15"),L19[1]),(L21[0]+.1,END)]}
GAPS=[e("L02"),e("L06"),e("L10")]
w=np.clip((tt-C["harp"])/2.5,0,1); home=seg(C["door"],C["kitchen"],.3); mono=np.zeros(N); wide=np.zeros((2,N)); per=int(16*3*60/104*4*SR)
for s,x in stems.items():
    x=x*G[s]*.2/rms(x); g=np.zeros(N)
    for p,q in ON[s]: g=np.maximum(g,seg(p-.012,q+.006,.012))
    for p in GAPS: g*=1-seg(p,p+.3,.012)
    y=np.tile(x[:per],int(N/per)+2)[:N]*g; mono+=y; wide+=pan(y,PAN[s])
radio=pan(np.tanh(bp(mono,260,4200)*2.6)*.42,.06); room=np.stack([bp(c,90,9500) for c in wide])*.95; far=pan(bp(mono,300,2200)*.6,-.1)
bed=radio*(1-w)+room*w; bed=bed*(1-home)+far*home
# ---- library
MAN={k:{x["id"]:x for x in json.loads(open(f"assets/{k}/ai/manifest.json").read().replace("NaN","null"))["sounds"]} for k in ("sfx","music")}; missing=[]; LOG=[]
def fx(i,at,g=.6,kind="sfx",skip=0,dur=None,o=.1,af=None,i_=.005,p=0,take=0,B=None):
    m=MAN[kind].get(i); f=m and f"assets/{kind}/ai/{m['files'][take%len(m['files'])]}"
    if not m or not os.path.exists(f): missing.append(i); return
    x=load(f,skip,af)
    if i_<.1: n=int(.01*SR); env=np.sqrt(np.convolve(x**2,np.ones(n)/n,"same")); x=x[max(0,int(np.argmax(env>.3*env.max()))-int(.012*SR)):]
    x=fade(x[:int(dur*SR)] if dur else x,i_,o); put(orch if kind=="music" else sfx if B is None else B,x*(.16/rms(x)),at,g,p); LOG.append((round(at,2),i,g))
tooth=lambda at,g=.8: fx("yo-ice-creak",at,g,dur=.55,o=.2,af="asetrate=48000*1.35,aresample=48000")
squeak=lambda at,g: fx("wa-mailbox",at,g,dur=.5,af="asetrate=48000*1.5,aresample=48000")
stop=S["23"]-.25
for i in range(0,40):                                       # tyres under everything until the car stands
    if i*4.8<stop: fx("hs-tyres",i*4.8,.13 if i*4.8<S["19"] else .09,dur=min(5.2,stop-i*4.8+.2),o=.4,i_=.4 if i else .02)
fx("coin-jar",C["ring"]+.42,.6,af="highpass=900",p=-.3); 
for c,d in C["teeth"]: tooth(c,(.95 if c in [q[0] for q in C["teeth"][-6:-3]] else .8) if d>0 else .5)
fx("bb-cloth",S["4"]+.05,.4,dur=1.1,p=.1); squeak(C["turn"]+.3,.35)
fx("ax-violin",S["8"],.35,"music",dur=S["9"]-S["8"]+.2,o=.5,i_=.6)
fx("storm-wind",S["9"]-.1,.3,dur=3.0,o=.5,i_=.25); fx("hs-crickets",S["9"],.12,dur=2.6,o=.4,i_=.2)
fx("cl-buzz",C["phone"]+.12,.6,p=.15)
fx("dr-cloth-rasp",C["fog"]+.95,.8,p=-.2); fx("dr-cloth-rasp",C["fog"]+1.35,.7,p=.25); fx("vl-cloth-throw",S["14"]+.02,.5)
squeak(C["tear"]+1.4,.45)
fx("wl-hit",C["hit"],2.6,"music",dur=3.6,o=.8); fx("wl-chase",C["brake"]+.1,1.0,"music",dur=2.6,o=.06,i_=.3)
fx("dry-rustle",C["brake"]+.9,.55,dur=1.6,o=.2,i_=.1)
fx("dry-rustle",S["23"]-.55,.5,dur=.5,o=.2); fx("car-door-shove",S["23"]-.3,.4)      # the car stops in the grass
fx("hs-crickets",C["calm"],.12,dur=8.5,o=1,i_=.5); fx("storm-wind",C["calm"],.10,dur=6,o=1,i_=.6)
for d in (.4,.8): fx("tk-tik",S["23"]+d,.45,p=-.45)
fx("bb-torch",L19[2]+.16,.7,dur=.25)
fx("sd-fire",C["jaw"],1.1,"music",skip=1.0,dur=L21[0]-C["jaw"]+.2,o=.5,i_=.25)
fx("vl-cloth-throw",C["jaw"]+.55,.7); fx("ks-cloth-rip",C["jaw"]+1.0,.5); fx("ks-cloth-rip",C["saw"]-.3,.55); fx("ks-cloth-rip",L21[0]+.1,.35)
fx("storm-wind",C["gone"]-.5,.14,dur=6,o=1,i_=.8); fx("vl-m-morning",C["gone"]+.3,.14,dur=9.0,o=.6,i_=1.2)
fx("wa-mailbox",C["lid"]+.5,.45,dur=.5)
fx("bs-latch",C["door"]+.02,.5,skip=.23,take=3); fx("wood-door-creak",C["door"]+.08,.45,dur=.8,o=.3); fx("bb-cloth",C["door"]+.55,.4,dur=.9)
fx("vl-m-morning",C["kitchen"],.10,dur=8.5,o=.4,i_=.3)
# ---- voices: level, small glue, always clear over the rest
sp=np.zeros(N)
for k,q in L.items():
    x=load(f"{VO}/{k}.wav",af="highpass=70"); put(vox,x*(.158/rms(x)),q["at"]); sp+=seg(q["at"]-.1,q["voEnd"]+.12,.07)
sp=np.clip(sp,0,1)
bed*=(1.0-.60*sp); orch*=(.95-.55*sp); sfx*=(1-.35*sp)
mix=bed+sfx+orch+vox; mix[:,int(END*SR):]=0; f=int(.004*SR); mix[:,int(END*SR)-f:int(END*SR)]*=np.linspace(1,0,f)
sfx2=np.zeros((2,N)); fx("yo-ice-creak",C["lastTooth"],.9,dur=.55,o=.2,af="asetrate=48000*1.35,aresample=48000",B=sfx2); mix+=sfx2
mix/=np.max(np.abs(mix))/.95; os.makedirs(os.path.dirname(OUT),exist_ok=True); raw=OUT+".f32"; mix.T.astype(np.float32).tofile(raw)
inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",raw]; I=float(subprocess.run(inp+["-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr.rsplit("I:",1)[1].split("LUFS")[0])
subprocess.run(inp+["-v","error","-af",f"volume={-14.3-I:.2f}dB,alimiter=limit=0.80:attack=3:release=60:level=false","-ar",str(SR),"-ac","2",OUT],check=True); os.remove(raw)
rest=bp((bed+sfx+orch).mean(0),1000,4000); v14=bp(vox.mean(0),1000,4000); lev=lambda x,p,q: 20*np.log10(np.sqrt(np.mean(x[int(p*SR):int(q*SR)]**2))+1e-9)
print("voice over the rest, 1-4 kHz, dB:"," ".join(f"{k}:{lev(v14,q['at'],q['voEnd'])-lev(rest,q['at'],q['voEnd']):.0f}" for k,q in L.items()))
full=mix.mean(0); P=lambda p,q: round(lev(full,p,q),1)
print("levels dB: start",P(0,.35),"| after lie1",P(C["lie1"]+.4,C["lie1"]+1),"| lie2",P(C["lie2"]+.35,C["lie2"]+.9),"| lie3",P(C["lie3"]+.5,C["fog"]+.8),"| silence",P(C["tear"],C["tear"]+1.2),"| hit",P(C["hit"],C["hit"]+.8),"| gone",P(C["gone"],C["gone"]+1.5),"| kitchen",P(C["kitchen"],C["kitchen"]+1.2),"| last",P(END-.6,END-.05))
print("missing",missing); json.dump(LOG,open(OUT.replace(".wav","-cues.json"),"w"))
