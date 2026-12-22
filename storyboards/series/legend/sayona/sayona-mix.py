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
# Jonny 22 Dec (La Tunda note): more sound effects, scarier music. The song sickens: with every lie the radio runs slower and flatter, wobbles more and gets duller; every truth brings it back to pitch.
LIES=[C["ring"]+.4,e("L06"),e("L10"),e("L13")]; ST_=[(0,1.,0.,4600)]
for q,v in zip(LIES,[(.985,.002,4000),(.962,.0045,3200),(.93,.009,2300),(.90,.014,1700)]): ST_.append((q,)+v)
ST_+=[(e("L15"),.955,.006,2600),(e("L16"),.99,.002,4200),(L19[0],.95,.008,2600),(L19[1],.90,.016,1500),(L21[0],.94,.008,2200),(L21[1],.975,.003,3400),(L21[2],1.,0.,9500)]
def curve(ix,r=.25):
    y=np.full(N,float(ST_[0][ix]))
    for a_,*v in ST_[1:]: u=np.clip((tt-a_)/r,0,1); y=y*(1-u)+v[ix-1]*u
    return y
rate=curve(1)*(1+curve(2)*(np.sin(tt*2*np.pi*.9)+.6*np.sin(tt*2*np.pi*2.3+1)))
for q,d in ((e("L13"),.45),(L19[1],.35)): rate*=1-.55*seg(q-.05,q+d+.2,d)          # the last instrument does not stop, it sinks away like a dying battery
pos=np.cumsum(rate)
w=np.clip((tt-C["harp"])/2.5,0,1); home=seg(C["door"],C["kitchen"],.3); mono=np.zeros(N); wide=np.zeros((2,N)); per=int(16*3*60/104*4*SR)
for s,x in stems.items():
    x=x*G[s]*.2/rms(x); g=np.zeros(N)
    for p,q in ON[s]: tail=.42 if s=="bass" and q<END-1 else .006; g=np.maximum(g,seg(p-.012,q+tail,tail+.006 if tail>.1 else .012))
    for p in GAPS: g*=1-seg(p,p+.3,.012)
    y=np.interp(pos%per,np.arange(per+1),np.append(x[:per],x[0]))*g; mono+=y; wide+=pan(y,PAN[s])
lp=curve(3); body=bp(mono,260,1500); top=bp(mono,1500,4600); sat=np.tanh((body+top*np.clip((lp-1500)/3000,0,1))*2.6)*.42
radio=pan(sat,.06); room=np.stack([bp(c,90,9500) for c in wide])*.95; far=pan(bp(mono,300,2200)*.6,-.1)
bed=radio*(1-w)+room*w; bed=bed*(1-home)+far*home
# ---- library
MAN={k:{x["id"]:x for x in json.loads(open(f"assets/{k}/ai/manifest.json").read().replace("NaN","null"))["sounds"]} for k in ("sfx","music")}; missing=[]; LOG=[]
def fx(i,at,g=.6,kind="sfx",skip=0,dur=None,o=.1,af=None,i_=.005,p=0,take=0,B=None):
    m=MAN[kind].get(i); f=m and f"assets/{kind}/ai/{m['files'][take%len(m['files'])]}"
    if not m or not os.path.exists(f): missing.append(i); return
    x=load(f,skip,af)
    if i_<.1: n=int(.01*SR); env=np.sqrt(np.convolve(x**2,np.ones(n)/n,"same")); x=x[max(0,int(np.argmax(env>.3*env.max()))-int(.012*SR)):]
    x=fade(x[:int(dur*SR)] if dur else x,i_,o); put(orch if kind=="music" else sfx if B is None else B,x*(.16/rms(x)),at,g,p); LOG.append((round(at,2),i,g))
NEEDLE="asetrate=48000*1.35,aresample=48000"; DOWN="asetrate=48000*0.84,aresample=48000"
def tooth(at,g=.8,n=1):                                    # HER signature: a creak, a slow sticky peel, a bone click when it lands
    fx("yo-ice-creak",at,g,dur=.5,o=.2,af=NEEDLE); fx("gh-tape",at+.02,g*.42,dur=.32,o=.12,af=DOWN); fx("bone-clack-earth",at+.30,g*.62,dur=.16,o=.06,take=n%2)
def slide_up(at,g=.5): fx("gh-tape",at,g*.5,dur=.40,o=.15,af="areverse,"+DOWN,i_=.05); fx("bone-clack-earth",at+.45,g*.6,dur=.12,o=.05)
squeak=lambda at,g: fx("wa-mailbox",at,g,dur=.5,af="asetrate=48000*1.5,aresample=48000")
stop=S["23"]-.25; m=lambda i,at,g,**k: fx(i,at,g,"music",**k)
for i in range(0,40):                                       # tyres under everything until the car stands
    if i*4.8<stop: fx("hs-tyres",i*4.8,.14 if i*4.8<S["19"] else .10,dur=min(5.2,stop-i*4.8+.2),o=.4,i_=.4 if i else .02)
# 1-3 the hook
fx("tk-tik",L["L03"]["words"][4][1]+.1,.5); fx("coin-jar",C["ring"]+.42,.6,af="highpass=900",p=-.3); fx("tk-tik",C["ring"]+.72,.3,p=-.3)
m("wl-note",C["lie1"]+.42,.55,dur=2.2,o=1.0)
for n,(c,d) in enumerate(C["teeth"]): tooth(c,.85+.05*min(n,6),n) if d>0 else slide_up(c,.65)
# 4-7
fx("bb-cloth",S["4"]+.05,.45,dur=1.1,p=.1); m("cl-high",S["4"]+.4,.22,dur=S["6"]-S["4"]-.3,o=.6,i_=.8); fx("dr-mattress-creak",S["5"]+.35,.35,dur=.7,o=.3,p=.2)
squeak(C["turn"]+.3,.4); fx("bs-latch",C["turn"]+.62,.22,skip=.23,take=3); m("wl-note",C["teeth"][1][0],.6,dur=1.6,o=.9); fx("bus-heart",S["7"]+.1,.5,dur=1.0,o=.3)
# 8-9 the skull says shh, the road
m("hk-climb",S["8"]-.1,.62,skip=2,dur=S["9"]-S["8"]+.3,o=.4,i_=.5); m("ax-violin",S["8"]+.3,.28,dur=S["9"]-S["8"],o=.4,i_=.6)
for d in (0,.13): fx("tk-tik",L["L07"]["words"][5][1]+.15+d,.42,p=-.2)
fx("storm-wind",S["9"]-.1,.42,dur=3.7,o=.4,i_=.2); fx("night-insects",S["9"],.13,dur=3.4,o=.4,i_=.2)
for d in (.35,1.15,1.9,2.7): fx("vl-cloth-throw",S["9"]+d,.22,p=.45,af="asetrate=48000*0.8,aresample=48000")
# 10-13 phone, fog
m("cw-eyes",S["10"],.42,dur=S["12"]-S["10"]+.4,o=.8,i_=.4); fx("cl-buzz",C["phone"]+.12,.62,p=.15); fx("bb-cloth",C["phone"]+.8,.3,dur=.5)
m("wl-note",C["teeth"][2][0],.65,dur=2.4,o=1.2); m("cl-high",C["fog"]-.3,.36,dur=2.6,o=.2,i_=.8); fx("dr-breath",C["fog"]+.05,.34,dur=.9,o=.3,p=.35)
fx("dr-cloth-rasp",C["fog"]+.95,.8,p=-.2); fx("dr-cloth-rasp",C["fog"]+1.35,.7,p=.25)
# 14-17 found out; after "not mine" only tyres
m("cl-hard" if "cl-hard" in MAN["music"] else "wl-hit",S["14"]+.02,.6,dur=1.4,o=.9); fx("vl-cloth-throw",S["14"]+.02,.6); m("hk-climb",S["15"]-.1,.5,skip=8,dur=e("L13")-S["15"],o=.12,i_=.5)
squeak(C["tear"]+1.4,.5); m("cl-swell",C["sees"]-.7,.5,skip=6,dur=C["hit"]-C["sees"]+.7,o=.04,i_=.9)
# 18-20 for real, the brake, off the road
m("wl-hit",C["hit"],1.0,dur=3.6,o=.8); m("wl-sting",C["hit"],.5,dur=2.2,o=1.0); fx("car-waves",C["brake"]+.12,.3,dur=.9,o=.4); m("wl-chase",C["brake"]+.1,.2,dur=2.6,o=.06,i_=.3)
fx("golem-attic-thud",C["brake"]+.05,.45); fx("bus-dig",C["brake"]+.85,.18,dur=1.6,o=.3); fx("dry-rustle",C["brake"]+.9,.35,dur=1.7,o=.2,i_=.1); fx("cage-rattle",C["brake"]+1.0,.15,dur=1.3,o=.4)
m("cl-high",S["20"],.4,dur=L["L15"]["at"]-S["20"],o=.1,i_=.2); fx("bus-heart",S["20"]+.1,.7,dur=2.2,o=.2)
# 21-24 truth, the car stands
fx("dry-rustle",S["23"]-.55,.5,dur=.5,o=.2); fx("car-door-shove",S["23"]-.3,.45); fx("seatbelt-click",S["23"]-.05,.18)
fx("night-insects",C["calm"],.07,dur=6.5,o=1,i_=.5); fx("storm-wind",C["calm"],.12,dur=6,o=1,i_=.6)
for d in (.28,.68): fx("tk-tik",S["23"]+d,.6,p=-.45)
fx("bb-cloth",S["22"]+.7,.3,dur=.5); fx("bb-cloth",S["24"]+.6,.35,dur=.6,p=-.3)
m("sd-violin",S["23"]+.3,.25,dur=3.2,o=.8,i_=1.0); m("wl-pulse",S["24"]+.1,.55,dur=C["jaw"]-S["24"]-.1,o=.1,i_=.8)
# 25-27 three lies, the jaw
for n,c in enumerate(L19): m("wl-stabs",c+.05,.7+.25*n,dur=.55,o=.25)
fx("bb-torch",L19[2]+.16,.7,dur=.25); fx("wood-door-creak",C["jaw"]-.1,.85,dur=1.2,o=.3,af="asetrate=48000*0.62,aresample=48000"); fx("hr-cupboard-creak",C["jaw"]+.1,.5,dur=1.0,o=.3,af="asetrate=48000*0.7,aresample=48000")
m("sd-fire",C["jaw"],1.2,skip=1.0,dur=L21[0]-C["jaw"]+.2,o=.5,i_=.15); m("wl-sting",C["jaw"]+.02,1.0,dur=1.8,o=.8)
fx("vl-cloth-throw",C["jaw"]+.55,.7); fx("teeth-snap",C["jaw"]+.62,.8); fx("ks-cloth-rip",C["jaw"]+1.0,.6); fx("cage-rattle",C["jaw"]+1.1,.35,dur=1.4,o=.3); fx("ks-cloth-rip",C["saw"]-.3,.6); fx("tk-tik",C["saw"]+.1,.4); fx("ks-cloth-rip",L21[0]+.1,.35)
for n in range(7): fx("gh-tape",C["jaw"]+.8+.385*n,.20,dur=.2,o=.08,af=DOWN if n%2 else "areverse,"+DOWN,p=.3)      # the teeth saw at the doll
fx("tk-wings",C["jaw"]+.1,.45,dur=2.4,o=.8,p=.3)
for d in (.9,2.66,4.63): fx("ax-creak",S["27"]+d,.45,dur=.4,o=.15,af="asetrate=48000*0.7,aresample=48000",p=-.4)
fx("bb-cloth",S["27"]+4.68,.4,dur=.6); fx("tk-wings",S["28"]+.05,.4,dur=2.6,o=1.2,p=-.3); fx("bb-cloth",S["28"]+.5,.3,dur=.8)
# 28-34 dawn, the kitchen
for d in (.1,.35,.55): fx("wl-steps",S["30"]+d,.28,dur=.16,o=.06,p=-.2)
for d in (.1,.3): fx("wl-steps",S["31"]+d,.3,dur=.18,o=.06,p=-.4)
fx("sd-ring",S["33"]+.65,.12,dur=.5,o=.3); fx("bs-chair",S["34"]+1.0,.32,dur=.9,o=.3,p=.5); fx("cl-breath",S["34"]+1.35,.3,dur=.35,o=.1)
fx("storm-wind",C["gone"]-.5,.14,dur=6,o=1,i_=.8); fx("vl-m-morning",C["gone"]+.3,.10,dur=9.0,o=.6,i_=1.2)
for d in (.2,.5,.95): fx("birds-peck",C["gone"]+d,.10,dur=.4,p=-.4)
fx("wa-mailbox",C["lid"]+.5,.45,dur=.5); m("cl-high",C["lid"]+1.2,.28,dur=C["door"]-C["lid"]-1.1,o=.15,i_=.6)
fx("bs-latch",C["door"]+.02,.5,skip=.23,take=3); fx("wood-door-creak",C["door"]+.08,.45,dur=.8,o=.3); fx("bb-cloth",C["door"]+.55,.4,dur=.9); fx("tk-rooster",C["door"]+1.9,.12,dur=1.6,o=.3,p=.5)
fx("vl-m-morning",C["kitchen"],.06,dur=8.5,o=.4,i_=.3); m("wl-note",C["kitchen"]+.25,.75,dur=3.2,o=1.4); fx("bs-cups",C["kitchen"]+1.3,.18,dur=.5,o=.2,p=.3)
m("cl-high",C["pot"]-.4,.42,dur=END-C["pot"]+.4,o=.005,i_=.8); fx("bone-clack-earth",C["pot"]+1.05,.4,dur=.15); m("hk-climb",C["no"]-.4,.45,skip=14,dur=END-C["no"]+.4,o=.005,i_=.7)
# ---- voices: level, small glue, always clear over the rest
sp=np.zeros(N)
for k,q in L.items():
    x=load(f"{VO}/{k}.wav",af="highpass=70"); put(vox,x*(.172/rms(x)),q["at"]); sp+=seg(q["at"]-.1,q["voEnd"]+.12,.07)
sp=np.clip(sp,0,1)
bed*=(1.0-(.60+.12*(tt>C["gone"]))*sp); orch*=(.95-.62*sp); sfx*=(1-.5*sp)
mix=bed+sfx+orch+vox; mix[:,int(END*SR):]=0; f=int(.004*SR); mix[:,int(END*SR)-f:int(END*SR)]*=np.linspace(1,0,f)
sfx2=np.zeros((2,N)); fx("yo-ice-creak",C["lastTooth"],.9,dur=.5,o=.2,af=NEEDLE,B=sfx2); fx("gh-tape",C["lastTooth"]+.02,.4,dur=.32,o=.12,af=DOWN,B=sfx2); fx("bone-clack-earth",C["lastTooth"]+.32,.6,dur=.16,B=sfx2); mix+=sfx2
mix/=np.max(np.abs(mix))/.95; os.makedirs(os.path.dirname(OUT),exist_ok=True); raw=OUT+".f32"; mix.T.astype(np.float32).tofile(raw)
inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",raw]; I=float(subprocess.run(inp+["-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr.rsplit("I:",1)[1].split("LUFS")[0])
subprocess.run(inp+["-v","error","-af",f"volume={-14.3-I:.2f}dB,alimiter=limit=0.80:attack=3:release=60:level=false","-ar",str(SR),"-ac","2",OUT],check=True); os.remove(raw)
rest=bp((bed+sfx+orch).mean(0),1000,4000); v14=bp(vox.mean(0),1000,4000); lev=lambda x,p,q: 20*np.log10(np.sqrt(np.mean(x[int(p*SR):int(q*SR)]**2))+1e-9)
print("voice over the rest, 1-4 kHz, dB:"," ".join(f"{k}:{lev(v14,q['at'],q['voEnd'])-lev(rest,q['at'],q['voEnd']):.0f}" for k,q in L.items()))
full=mix.mean(0); P=lambda p,q: round(lev(full,p,q),1)
print("levels dB: start",P(0,.35),"| after lie1",P(C["lie1"]+.4,C["lie1"]+1),"| lie2",P(C["lie2"]+.35,C["lie2"]+.9),"| lie3",P(C["lie3"]+.5,C["fog"]+.8),"| silence",P(C["tear"],C["tear"]+1.2),"| hit",P(C["hit"],C["hit"]+.8),"| gone",P(C["gone"],C["gone"]+1.5),"| kitchen",P(C["kitchen"],C["kitchen"]+1.2),"| last",P(END-.6,END-.05))
print("missing",missing); json.dump(LOG,open(OUT.replace(".wav","-cues.json"),"w"))
