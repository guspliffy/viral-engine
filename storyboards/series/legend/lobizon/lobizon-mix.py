#!/usr/bin/env python3
"""Count the brothers (Lobizon): the sound mix (24 Dec 2026), after betobeto-mix.py. python3 CLIP/lobizon-mix.py [out.wav] [--stems]; numpy + ffmpeg only; repo root, after make-timing.py.
THE COUNT: seven notes, one a bed (sound/score.py, bus "tune"). 4: six and a damped string. 19: six, cut off where the seventh belongs. 22c: low strings while she counts. 28: all seven, the last half a step wrong, over one joint.
JOINTS (bus "wolf") = real joints and knuckles, crack(size): the wolf's sound and nobody else's. KLACK (bus "iron") = one antique lock, two turns: always the same two waves at the same level: 3, 13, 25b.
THE CRY = one real boy's cry whose pitch breaks down into a throat growl. THE HOWL = one real howl, lowered: full once (23), far (6: another animal, real wolves), behind the door and cut off (29).
Music: sound/tune.ogg folk.ogg orch.ogg, as long as the film; rebuild them with sound/score.py when timing.json changes."""
import sys, json, subprocess, os
import numpy as np
D="storyboards/series/legend/lobizon"; OUT=next((q for q in sys.argv[1:] if not q.startswith("--")),"out/lb/mix.wav"); VO="out/lb/vo"; SR=48000
TM=json.load(open(f"{D}/timing.json")); C=TM["cues"]; L=TM["lines"]; END=C["black"]; DUR=TM["end"]; N=int(round(DUR*SR)); S={s["shot"]:s["t0"] for s in TM["shots"]}; Z={s["shot"]:s["t1"] for s in TM["shots"]}
a=lambda k:L[k]["at"]; e=lambda k:L[k]["voEnd"]; wd=lambda k,i:L[k]["words"][i][1]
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
B={k:np.zeros((2,N)) for k in ("sfx","wolf","iron","air","tune","folk","orch","vox")}; LOG=[]
def put(b,x,at,g=1.,p=0):
    i=int(round(at*SR)); x=x[max(0,-i):]; i=max(0,i); n=min(len(x),N-i)
    if n>0: B[b][:,i:i+n]+=pan(x[:n]*g,p)
SH={s["id"]:s for s in json.load(open("assets/sfx/horror-shelf.json"))["sounds"]}; BAN=json.load(open("assets/sfx/horror-shelf.json"))["banned"]; SELK="assets/sfx/selkie/"
def src(i,take):
    if i.startswith("selkie/"): return SELK+i[7:]+".flac",0.
    if i.startswith("lb/"): return f"{D}/sound/{i[3:]}.ogg",0.                                      # its own recordings: sound/SOURCES.md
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
    put(b,x*(.16/q),at-d,g,p); LOG.append((round(at,2),i+(f"-{take+1:02d}" if "/" not in i else ""),round(20*np.log10(max(g,1e-3))),b,note)); return len(x)/SR-d
def air(i,p,q,g,take=0,i_=.4,o=.4,hi=0,lo=0,pn=0,skip=0,note=""):                             # a bed, looped with cross-fades
    x=load(src(i,take)[0]); x=x[int((skip+.15)*SR):-int(.3*SR)]
    if lo or hi: x=band(x,lo,hi)
    n=int((q-p)*SR); f=int(.5*SR); y=x.copy()
    while len(y)<n: y=np.concatenate([y[:-f],y[-f:]*np.sqrt(np.linspace(1,0,f))+x[:f]*np.sqrt(np.linspace(0,1,f)),x[f:]])
    y=y[:n]; y=y/np.sqrt(np.mean(y**2))*.16; put("air",fade(y,i_,o),p,g,pn); LOG.append((round(p,2),f"{i}-{take+1:02d} (to {q:.1f})",round(20*np.log10(g)),"air",note))
# ---- a room or a yard round a sound (short echoes, no phase tricks); through = behind wood
def echo(x,sec=.5,g=.25,hi=3500,seed=3):
    n=int(sec*SR); ir=np.random.RandomState(seed).randn(n)*np.exp(-np.arange(n)/SR*5/sec); ir=band(ir,250,hi); ir[:int(.012*SR)]=0; ir/=np.sqrt((ir**2).sum()); M=len(x)+n; k=1<<int(np.ceil(np.log2(M))); return np.pad(x,(0,n))+g*np.fft.irfft(np.fft.rfft(x,k)*np.fft.rfft(ir,k),k)[:M]
def wood(x,hi=1300,air_=.14): return band(x,120,hi,2)+air_*band(x,1500,4200)+.5*band(band(x,220,0),0,520)
def lay(b,x,at,g,p,name,note): put(b,x*.16/peakrms(x),at,g,p); LOG.append((round(at,2),name,round(20*np.log10(g)),b,note))
def lb(i,r=1.): return load(f"{D}/sound/{i}.ogg",r=r)
# ---- THE JOINTS: six knuckles, six sizes. size 0 = a finger, 1 = the spine
BONE=[(0,.12),(1,.15),(2,.05),(2,.28),(0,.19),(2,1.74)]                                              # six places in three recordings of cracking joints
def crack(at,size,n,g=None,p=0,note="JOINT"):
    k,s0=BONE[n%6]; r=1.02-.36*size; y=load(src("bone-crack",k)[0],r=round(r,3))[int((s0-.012)/r*SR):][:int(.20*SR)]; y=y[max(0,int(np.argmax(np.abs(y[:int(.09*SR)])))-int(.004*SR)):][:int((.07+.09*size)*SR)]; y=fade(band(y,110+90*(1-size),0),.001,.05); y=y/np.abs(y).max()
    x=lb(f"joint-{1+n%6}",r=round(r,3)); x=x/np.abs(x).max(); i,j=(int(np.argmax(np.abs(q)>.4)) for q in (x,y)); x=x[max(0,i-j):]; m_=max(len(x),len(y)); y=np.pad(y,(0,m_-len(y)))+.6*np.pad(x,(0,m_-len(x)))
    if size>.6: b=lb("joint-3",r=.42)[:int(.12*SR)]; b=b/np.abs(b).max()*size*.65; m_=max(m_,len(b)); y=np.pad(y,(0,m_-len(y)))+np.pad(b,(0,m_-len(b)))
    y=echo(y/np.abs(y).max(),.28,.22); g=g or .46+.50*size; put("wolf",y*g,at-j/SR,1.,p); LOG.append((round(at,2),f"bone-crack-0{k+1} + joint-{1+n%6}, size {size:.2f}",round(20*np.log10(g)),"wolf",note))
# ---- KLACK: one lock, two turns. Fixed: nothing but the time may change
def klack(t1,t2,shot):
    T=load(src("lock-turn",1)[0],r=.85)[int(2.62/.85*SR):][:int(.45*SR)]; T=T/np.abs(T).max()
    for k,t in ((1,t1),(2,t2)):
        x=lb(f"klack-{k}"); x=x/np.abs(x).max()*.4; q=max(len(x),len(T)); y=(np.pad(x,(0,q-len(x)))+np.pad(T,(0,q-len(T))))[:int(.42*SR)]; y=fade(y,.001,.22)
        i=int(np.argmax(np.abs(y)>.5*np.abs(y).max())); put("iron",y/np.abs(y).max()*.9,t-i/SR,1.); LOG.append((round(t,2),f"lb/klack-{k} + lock-turn-02",-1,"iron",f"KLACK, shot {shot}: the same waves every time"))
# ---- THE HOWL
def howl(sec,r=.78,skip=.0):
    x=lb("howl-one",r=r)[int(skip*SR):int((skip+sec)*SR)]; y=load(src("howl",1)[0],r=round(r*1.09,3))[int((5.62/(r*1.09)+skip)*SR):][:len(x)]; g_=load(src("lion-growl",0)[0],r=.75)[int(.45/.75*SR):][:len(x)]; u=lambda q,g: np.pad(q/peakrms(q)*g,(0,len(x)-len(q)))
    return u(x,1.)+u(band(y,200,0),.75)+u(band(g_,60,600),.14)
# ==== AIR: night grass; a barn; nothing. Where it stops, it stops on purpose
Q=S["2"]
air("wind-grass",0,Q+.05,.085,0,i_=.01,o=.12,note="wind in dry grass"); air("crickets-one",0,Q+.02,.018,0,i_=.01,o=.1,pn=.4,note="one cricket")
air("wind-grass",S["3"],S["4a"]+.1,.05,0,skip=3,o=.2); air("breath-slow",S["4a"]-.05,S["5"],.030,0,i_=.3,o=.04,note="boys asleep"); air("breath-slow",S["4a"]-.05,S["5"],.022,1,i_=.3,o=.04,pn=.5,note="boys asleep")
air("wind-grass",S["5"],C["heads"]-.01,.05,0,i_=.03,o=.02,skip=5); air("crickets",S["5"],C["heads"]-.01,.028,0,i_=.05,o=.02,note="crickets, stop with the sheep")
air("lb/sheep-calm",S["6"]-.25,C["heads"],.20,0,i_=.2,o=.012,note="bells and grazing: ALL stop at one moment")
air("hens",S["9a"],S["10b"],.018,0,i_=.4,o=.3,hi=3500,pn=-.5,note="morning farm"); air("wind-grass",S["11a"],S["12a"]+.1,.055,0,i_=.2,o=.3,skip=2,note="wind at the cross"); air("wind-leaves",S["11a"],S["12a"]+.1,.03,0,i_=.3,o=.3)
air("crickets",S["12a"],S["13a"]+.6,.030,1,i_=.4,o=.5,note="dusk"); air("crickets",S["13a"]+.6,C["ears"],.011,1,i_=.4,o=.6,hi=3500,note="crickets outside the barn"); air("crickets",S["17"],C["stop"],.010,0,i_=.4,o=.012,hi=3500)
air("wind-chimney",S["20b"],C["doorShut"],.022,0,i_=.4,o=.01,hi=900,note="night outside"); air("wind-chimney",S["27"],S["28b"],.014,0,i_=.5,o=.3,hi=700); air("breath-slow",S["28b"],C["beds"][5]+.15,.020,0,i_=.4,o=.06,note="boys asleep")
air("lb/sheep-walk",S["30a"]-.05,S["30b"]+.45,.17,0,i_=.25,o=.6,note="the whole flock, alive"); air("lb/birds-plata",S["30a"],C["fingersOut"]+.30,.075,0,i_=.3,o=.45,note="morning birds, Buenos Aires Province (hornero)")
# ==== 1-4 the barn is a game
fx("bb-cloth",C["pushKey"]+.05,.12,take=1,note="his blanket; he pushes the key closer"); fx("selkie/straw-2",C["pushKey"]+.25,.10,sl=(0,.5),o=.2,note="up on his toes"); fx("lb/lantern",C["pushKey"]+.55,.05,r=.7,on=False,note="the big key, iron")
X=C["doorFalls"]   # 2 has no sound of its own: silence after "twice"
fx("door-creak-real",X-.02,.20,take=3,sl=(.44,.30),r=.8,on=False,i_=.02,o=.05,note="the barn door comes round"); fx("door-slam-real",X+.10,.62,take=0,sl=(0,.5),r=.72,o=.25,note="wood"); fx("selkie/planks-1",X+.10,.30,sl=(0,.35),r=.75,o=.2,note="its planks"); klack(C["klack1"],C["klack2"],"3")
fx("taps-wood",C["klack2"]+.24,.14,take=0,sl=(0,.16),r=.62,p=-.35,note="the donkey's hoof")
for k,d in enumerate((.02,.09,.15,.34,.41)): fx(f"selkie/tap-{1+k%2}",C["fingers"]+d,.09,r=1.25,p=.1,note="small fingers under the door")
fx("selkie/tap-2",C["emptyPluck"],.26,r=.8,lo=90,note="THE MISSING PLUCK: a finger on the guitar's wood")
# ==== 5-6 the dogs; everything stops; far away
B0=C["bark"]
for d,tk,sl,r,g,p in ((0,1,(.0,.17),1.,.62,-.35),(.23,1,(.22,.17),1.,.60,-.35),(.36,0,(.0,.2),.80,.60,.2),(.47,1,(.45,.2),1.,.62,-.35),(.63,0,(.22,.2),.80,.62,.2),(.80,1,(2.9,.2),1.,.64,-.35),(.98,0,(1.83,.25),.80,.66,.2),(1.15,1,(3.28,.2),1.,.64,-.35),(1.33,1,(3.51,.2),1.,.62,-.35),(1.45,0,(.0,.2),.80,.60,.2)): fx("dog-bark-close",B0+d,g*.85,take=tk,sl=sl,r=r,on=False,o=.05,p=p,note="they bark at the HOUSE")
fx("dog-tug",B0+.05,.26,sl=(1.5,1.4),r=.9,on=False,i_=.02,o=.1,p=.1,note="growl, pull")
for k,d in enumerate((.10,.52,1.02)): fx(f"lb/rope-{1+k}",B0+d,.24,r=.85,o=.05,p=.3*(-1)**k,note="ropes creak, taut")
fx("sheep",S["6"]+.03,.26,take=2,sl=(.66,.52),r=1.,on=False,i_=.04,o=.03,p=.35,note="one bleats and stops in the middle")
x=load(src("howl",0)[0],r=.70)[int(1.0/.70*SR):][:int((S["7a"]-C["howlFar"]+.02)*SR)]; x=echo(band(fade(x,.12,.18),150,2200),.9,.55,2000); x=x[:int((S["7a"]-C["howlFar"])*SR)]; lay("wolf",fade(x,0,.05),C["howlFar"],.40,-.1,"howl-01","THE FAR HOWL: real wolves, a fifth lower")
# ==== 7-8 real silence, one fly
fx("lb/lock-tug",C["lockTug"],.30,note="he tugs: it holds"); fx("lb/lock-tug",C["lockTug"]+.42,.17,sl=(.0,.3),r=.94,note="again")
fx("flies",S["7a"]+1.55,.09,take=2,sl=(3.95,2.45),on=False,i_=.3,o=.02,p=.2,note="ONE fly; it stops at 'dead'") ; fx("flies",e("L05")+.15,.040,take=2,sl=(7.75,.75),on=False,i_=.1,o=.1,p=-.3,note="the fly")
fx("selkie/straw-1",S["8"]+.10,.05,sl=(.4,.6),on=False,i_=.1,o=.2,note="straw falls off him")
# ==== 9 seven bowls, all spoons stop
SP=C["spoonsStop"]
for k,d in enumerate((.04,.17,.29,.36,.52,.61,.74,.83,.97,1.05,1.18,1.27,1.33,1.45,1.52,1.60,1.66)): (fx(f"lb/spoon-{1+(k*3+k//4)%5}",S["9a"]+d+(.0,.03,-.02)[k%3],.07,r=1.2,p=(-.5,.3,-.2,.5,0)[k%5],o=.05,note="wooden spoons"),fx("lb/clay-1",S["9a"]+d,(.17,.10,.14,.08)[k%4],r=(.80,.92,.71,1.02,.86,.76)[k%6],p=(-.5,.3,-.2,.5,0)[k%5],o=.16,note="six clay bowls: all spoons stop at once"))
fx("selkie/tub-scrape",C["push"]+.02,.17,sl=(.15,.42),r=1.35,on=False,i_=.03,o=.05,note="he pushes his bowl away"); fx("lb/clay-1",C["push"]+.42,.10,r=.74,o=.2,note="it stands")
# ==== 10-11 the foot, the ribbon, the cross
fx("hand-pat",S["10a"]+.10,.08,take=1,r=.8,note="her hand on his forehead"); fx("breath-scared",wd("L08",3)-.44,.10,take=1,sl=(1.5,.36),r=1.1,on=False,i_=.05,o=.12,note="he shivers")
fx("vl-sheet-slide",C["slip"]-.03,.17,take=0,sl=(.6,.9),on=False,i_=.05,o=.25,note="the blanket slides off by itself"); fx("selkie/salt-2",C["slip"]+.42,.09,on=False,i_=.02,o=.3,note="dry earth falls on the sheet")
fx("s2-string",C["ribTie"],.24,take=2,note="the ribbon, pulled tight"); fx("s2-sheet",e("L09")+.12,.07,take=1,note="she strokes his hand")
fx("selkie/straw-2",C["flower"]-.02,.08,sl=(.2,.5),on=False,i_=.04,o=.2,note="the flower"); fx("bb-cloth",S["11b"]+.02,.06,take=1,note="she turns away")
# ==== 12-15 the men go; he locks himself in
fx("steps-gravel",S["12a"]+.02,.15,take=0,sl=(1.1,2.9),on=False,i_=.1,o=.6,p=-.15,note="five men"); fx("steps-gravel",S["12a"]+.10,.11,take=1,sl=(.5,2.8),r=.92,on=False,i_=.1,o=.6,p=.15,note="five men")
for k,d in enumerate((.25,1.23,2.20)): fx("lb/lantern" if k%2 else "lb/lantern-2",S["12a"]+d,.10-.02*k,r=.9,on=False,o=.3,p=.25*(-1)**k,note="lanterns swing")
fx("selkie/bed-creak",S["12b"]+.30,.12,o=.3,note="she sits down on the bed's edge")
fx("door-heavy",S["13a"]+.05,.20,take=0,sl=(1.2,1.0),on=False,i_=.1,o=.05,lo=180,note="the barn door, from inside"); fx("door-slam-real",wd("L13",4)-.03,.34,take=0,r=.72,hi=2600,o=.2,note="shut"); klack(C["klackA"],C["klackB"],"13")
fx("selkie/straw-1",S["13a"]+.75,.09,sl=(0,.7),on=False,o=.2,p=.3,note="Nico gets up from the straw"); fx("hand-pat",e("L13")+.10,.14,take=0,r=.75,note="he pats the key flat on his chest")
fx("lb/donkey-chew",S["14a"],.075,sl=(0,2.9),on=False,i_=.1,o=.3,p=.4,note="the donkey chews"); fx("lb/donkey-chew",S["14b"],.05,sl=(2.9,2.0),on=False,i_=.1,o=.3,p=.4,note="chews")
fx("hand-pat",C["handIn"],.13,take=2,r=.85,note="a small hand in a big one"); fx("s2-sheet",wd("L15",2)+.05,.07,take=0,note="it closes")
for k,(t,g) in enumerate(((S["15a"]-.05,.26),(S["15b"]-.05,.26),(S["15c"]-.05,.28))): x=load(src("church-toll",1)[0],r=.8)[:int(1.9*SR)]; x=echo(band(fade(x,.004,1.3),120,1100),1.,.5,1100); lay("sfx",x,t,g,-.35,"church-toll-02","a church, far: one stroke for each picture")
fx("match-candle",S["15a"]+.72,.06,take=0,sl=(0,.35),on=False,o=.2,note="the flame jumps"); fx("s2-sheet",S["15b"]+.30,.06,take=2,note="his hand trembles in hers")
# ==== 16-19 ears; a donkey; laughing
fx("selkie/straw-1",C["ears"],.09,sl=(.8,.8),on=False,i_=.3,o=.2,p=.2,note="something moves in the straw"); 
for k,d in enumerate((0,.20)): fx("selkie/hammer-1",C["earsMove"]+d,.12,r=.7,hi=1500,p=.2-.4*k,note="one ear, the other: dull wood, NOT a joint")
fx("bb-cloth",C["letGo"],.20,take=1,note="Bruno's hand is gone"); fx("selkie/straw-2",C["letGo"]+.04,.14,sl=(0,.35),on=False,o=.05,note="he pulls back")
fx("lb/donkey-snort",C["snort"]-.05,.62,on=False,i_=.02,o=.2,p=.1,note="PHEW"); fx("horse-snort",C["snort"]+.02,.26,take=0,sl=(.0,.7),r=1.05,on=False,o=.3,p=.1,note="its lips"); fx("selkie/straw-2",C["snort"]+.25,.12,sl=(0,.6),on=False,o=.3)
fx("snore-man",S["17"]+.02,.13,take=0,sl=(2.38,.55),r=1.75,on=False,i_=.03,o=.05,lo=250,note="Nico snores, small"); fx("snore-man",C["snort"]+.56,.15,take=0,sl=(5.25,.6),r=1.75,on=False,i_=.03,o=.05,lo=250,note="and again")
fx("selkie/straw-1",C["wake"],.16,sl=(0,.55),on=False,o=.2,note="he shakes him"); fx("bb-cloth",C["wake"]+.12,.12,take=3,sl=(0,.6),note="shakes")
fx("lb/boy-laugh",C["laugh"],.36,sl=(0,1.6),r=.97,on=False,i_=.01,o=.01,p=.1,note="a real child's laugh, cut at the stop"); fx("bb-cloth",C["laugh"]+.35,.08,take=2,note="Bruno rubs his hair")
# ==== 20 THE CRY
def cry():
    x=lb("boy-cry"); u=np.arange(int(1.62*SR))/SR; br=.56; rate=np.where(u<br,1.,1-.62*np.clip((u-br)/.42,0,1)**.8); rate*=1+.012*np.sin(2*np.pi*6.1*u); pos=np.cumsum(rate); pos=pos[pos<len(x)-2]
    y=np.interp(pos,np.arange(len(x)),x); u=u[:len(y)]; w=np.clip((u-br)/.35,0,1); y*=1-w*.55*(.5+.5*np.sign(np.sin(2*np.pi*np.cumsum(62-22*w)/SR)))                       # the voice breaks: its pitch falls, it begins to rattle
    y*=1-.75*np.clip((u-.95)/.4,0,1); y=y/peakrms(y); M=int(2.35*SR); z=np.zeros(M); z[:len(y)]+=fade(y,.03,.25)
    def grow(i,take,s,d,r,at,g,up=.35,lo=50,hi=0): 
        q=load(src(i,take)[0],r=r)[int(s/r*SR):int((s+d)/r*SR)]; q=band(q,lo,hi); q=fade(q,up,.45); k=int(at*SR); q=q[:M-k]; z[k:k+len(q)]+=q/peakrms(q)*g
    grow("beast-throat",0,.12,1.15,.92,.62,1.05); grow("growl-dog",1,.92,1.4,.72,.72,.70); grow("lion-growl",0,3.6,1.3,.95,.80,.55); return fade(z,0,.5)
x=cry(); y=band(x,120,3600)+.35*band(x,60,300); lay("wolf",echo(y,.7,.22,2500),C["cry"]-.02,1.25,.0,"lb/boy-cry -> beast-throat-01, growl-dog-02, lion-growl-01","THE CRY: a boy; at .5 s the voice breaks into a growl")
fx("lb/bed-groan",C["back"]-.15,.22,sl=(0,1.6),r=.85,on=False,i_=.1,o=.3,hi=1500,note="the bed iron, through the wall"); fx("growl-throat",C["back"]+.35,.13,take=1,sl=(.3,1.1),r=.8,on=False,i_=.3,o=.3,hi=900,note="something breathes in there")
# ==== 21-22 the hand
GR,TI,CL=C["grow"],C["tight"],C["close"]
for k,(d,s) in enumerate(((.0,.05),(.27,.12),(.62,.08),(.83,.22))): crack(GR+d,s,k,p=.1*(-1)**k,note="JOINT, small: a finger gets longer")
fx("lb/bed-groan",GR+.10,.17,sl=(.2,1.5),on=False,i_=.1,o=.2,note="the bed iron creaks as he grows"); fx("s2-string",TI,.32,take=1,r=.8,note="the ribbon cuts in"); fx("leather-rub",TI+.05,.20,sl=(2.13,.2),r=.9,note="tight"); fx("cloth-tear",TI+.24,.42,take=0,sl=(.0,.62),on=False,o=.15,note="the cuff tears")
fx("breath-scared",TI+.62,.16,take=1,sl=(1.5,.45),r=1.12,on=False,i_=.04,o=.1,note="Mama; she doesn't scream")
for k,d in enumerate((0,.24,.47)): crack(CL+d,.16+.05*k,3+k,g=.30,p=.12*(k-1),note="JOINT: a claw closes round her hand"); fx("nails-table",CL+d+.03,.10,take=2,sl=(.05+.36*k,.10),r=.75,b="wolf",note="very carefully")
fx("lb/bed-groan",S["22a"]+.05,.18,sl=(.7,1.05),r=.8,on=False,i_=.08,o=.2,p=-.2,note="behind her the blanket rises"); crack(S["22a"]+.28,.34,1,g=.30,p=-.25,note="JOINT: one knob"); crack(S["22a"]+.70,.42,4,g=.33,p=-.25,note="JOINT: two")
fx("bb-breath",S["22a"]+.45,.17,take=1,sl=(0,.6),on=False,o=.2,note="her breath"); fx("bb-breath",S["22c"]+.02,.15,take=3,sl=(0,1.1),on=False,o=.3,note="her breath; her lips count")
# ==== 23 it unfolds
fx("run-dirt",S["23"]-.05,.42,sl=(.95,1.65),on=False,i_=.01,o=.12,p=-.1,note="they run"); fx("run-dirt",S["23"]+.06,.28,sl=(1.7,1.4),r=1.25,on=False,i_=.01,o=.12,p=.2,note="Nico, lighter"); fx("steps-gravel",S["23"]+1.62,.26,take=0,sl=(2.55,.4),on=False,o=.15,note="Bruno stops him")
U=C["unfold"]
for k,(t,s) in enumerate(zip(U,(.52,.40,.66,.55,.86,1.0))): crack(t,s,(4,1,3,0,5,2)[k],p=(.35,-.35,.2,-.2,0,0)[k],note="JOINT: "+("right arm","left arm","hip","the other hip","the back, up to the beams","the head, last")[k])
for t,p in ((U[0]+.17,.35),(U[1]+.15,-.35)):
    for j,d in enumerate((0,.035,.075)): fx("nails-table",t+d,.20-.03*j,take=0,sl=(.02+.23*j,.09),r=.6,p=p,b="wolf",note="three claws come down on the tiles")
fx("lb/bed-groan",U[2]-.05,.24,sl=(0,1.3),r=.75,on=False,i_=.1,o=.3,note="the bed under it"); fx("floorboards",U[4]+.08,.30,take=0,sl=(.1,.7),r=.6,on=False,o=.2,note="the roof beams take its back")
HO=C["howl"]; h=howl(2.0); h=fade(h,.015,.7); h*=1-.72*np.clip((np.arange(len(h))/SR-(S["24a"]-HO-.05))/.25,0,1); lay("wolf",echo(h,1.1,.40,2600),HO-.03,1.70,0,"lb/howl-one (real, lowered) + howl-02 + lion-growl-01","THE HOWL, full, only here")
# ==== 24-25 it breathes; two bolts; shut
fx("selkie/beast-breath-1",C["breath"],.34,r=.72,on=False,i_=.12,o=.3,b="wolf",note="its breath at her ear"); fx("hiss-mouth",C["breath"]+.08,.13,take=1,sl=(1.1,.75),r=.7,on=False,i_=.15,o=.2,lo=900,b="wolf",note="through its teeth")
fx("metal-scrape",C["boltsSeen"],.15,take=1,sl=(0,.35),r=.6,on=False,i_=.02,o=.1,note="her fingers find the first bolt"); fx("metal-scrape",C["boltsSeen"]+.60,.17,take=2,sl=(0,.35),r=.55,on=False,i_=.02,o=.1,note="the second")
crack(e("L20")+.22,.10,1,g=.26,p=.35,note="JOINT: one claw opens a finger"); fx("selkie/beast-breath-2",S["25a"]-.42,.24,r=.7,on=False,i_=.1,o=.2,b="wolf",note="it breathes")
X=C["doorShut"]; fx("door-creak-real",X-.42,.24,take=3,sl=(.44,.35),r=.75,on=False,i_=.05,o=.02,note="the wing swings")
fx("door-slam-hall",X,1.15,sl=(0,.9),r=.9,o=.12,note="SHUT"); fx("door-slam-real",X,1.15,take=0,sl=(0,.5),r=.72,o=.25,note="SHUT"); klack(C["klack3"],C["klack4"],"25b")
# ==== 26-29 outside
FB=[("knock-again",1,(0,.30)),("knock-again",1,(.34,.30)),("knock-again",2,(0,.18)),("knock-again",1,(2.33,.30)),("knock-again",1,(2.77,.30))]
for k,t in enumerate(C["fists"]): i,tk,sl=FB[(k*2+k//5)%5]; fx(i,t,(.62,.50)[k%2]*(1+.03*k),take=tk,sl=sl,r=(.74,.80,.70)[k%3],o=.10,p=.12*(-1)**k,note="fists on wood")
X=C["shoulder"]; fx("body-fall",X,.85,take=1,sl=(0,.5),r=.85,o=.25,note="Bruno's shoulder"); fx("selkie/planks-2",X,.55,sl=(0,.4),r=.62,o=.2,note="the door takes it"); fx("selkie/latch",X+.04,.26,r=.8,note="the bolts jump in their irons")
for k,d in enumerate((1.42,1.95)): fx("golem-attic-thud",S["26"]+d,.22,r=.8,hi=420,note="inside: two big feet, slowly")
fx("bb-cloth",S["27"]+.05,.06,take=1,note="his ear on the wood"); fx("bb-breath",S["27"]+.10,.13,take=0,sl=(0,.28),on=False,o=.03,note="he stops breathing")
fx("bb-cloth",C["turnHead"],.05,take=2,sl=(0,.4),note="he turns his head")
crack(C["beds"][5]-.01,.72,5,g=.34,note="JOINT, dry, under the seventh note"); fx("breath-dark",C["eyes"]-.02,.10,sl=(.05,.9),r=.8,on=False,i_=.2,o=.3,b="wolf",note="his eyes open")
CUT=C["lightOut"]-.055; h=howl(CUT-C["howlLast"]+.02,r=.68,skip=.05); h=wood(echo(fade(h,.06,.004),.6,.35,2600),1500,.22)[:int((CUT-C["howlLast"]+.02)*SR)]; lay("wolf",fade(h,.0,.006),C["howlLast"]-.02,.95,0,"lb/howl-one, lower, behind the door","THE LAST HOWL, cut off dead")
fx("blow-out",C["lightOut"],.09,take=1,sl=(0,.2),r=1.3,on=False,i_=.01,o=.12,lo=300,note="the light goes out: a tiny breath"); fx("selkie/tap-1",C["lightOut"]+.02,.05,r=1.6,note="the wick")
# ==== 30-31 morning; nobody answers
fx("sheep",S["30a"]+.12,.17,take=1,r=1.05,on=False,i_=.05,o=.2,p=-.4,note="alive"); fx("sheep",a("L25")+1.02,.15,take=2,sl=(.62,1.0),r=1.35,on=False,i_=.03,o=.2,p=.35,note="a lamb jumps") ; fx("sheep",S["30b"]-.55,.10,take=0,sl=(1.25,.8),on=False,i_=.1,o=.3,p=-.2,note="far")
fx("steps-gravel",S["30a"]+.1,.10,take=0,sl=(3.0,3.1),on=False,i_=.2,o=.6,note="the men come home")
for k,d in enumerate((.0,.10,.24,.33)): fx("selkie/salt-1",C["fingersOut"]+d,.11-.015*k,sl=(.5+.4*k,.09),on=False,i_=.01,o=.05,note="finger tips on dry earth")
fx("selkie/tap-1",C["fingersOut"]+.17,.06,r=1.1,note="a finger on the sill"); fx("hand-pat",e("L26")+.22,.07,take=1,r=.9,note="Nico's palm on the wood; after it nothing")
fx("bb-breath",S["31b"]+.95,.045,take=2,sl=(0,.8),on=False,i_=.1,o=.3,note="he breathes once, waits")
# ==== MUSIC
for k,g in (("tune",.82),("folk",.46),("orch",1.05)):
    z=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"{D}/sound/{k}.ogg","-ar",str(SR),"-ac","2","-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).T.astype(float)[:,:N]; z=z*g
    if k=="orch": z*=1+.9*seg(C["stop"],S["22c"]+.7,.3)+.7*seg(S["4b"],S["7a"],.1)+.9*seg(C["moonOn"],S["17"],.1)+.6*seg(S["28b"],S["29"],.1)   # the quiet horror comes forward; the blows stay where they are
    if k=="tune":
        z*=1-.38*seg(S["28a"],S["29"],.1)                                                           # 28: under his counting; steady, so that nothing pumps
        for q,n_ in list(zip(C["pluck4"],("A3","C4","E4","D4","C4","B3")))+[(C["stop"]-.2*(6-j),n) for j,n in enumerate(("A3","C4","E4","D4","C4","B3"))]+list(zip([C["one"]]+C["beds"],("A3","C4","E4","D4","C4","B3","B flat 2 + 3: WRONG, half a step off"))): LOG.append((round(q,2),"tune: nylon guitar",round(20*np.log10(g*(.62 if q>S["28a"] else 1))),"tune",n_))
    B[k][:,:z.shape[1]]+=z
for k,g in dict(sfx=1.4,wolf=1.35,air=1.5).items(): B[k]*=g
# ==== VOICES
GAIN=dict(L06=1.0,L09=1.0,L18=.5,L21=.5,L23=1.0,L26=.5); act=np.zeros(N)
for k,q in L.items():
    x=band(load(f"{VO}/{k}.wav"),70)
    if k=="L06": x=x+.55*band(x,2200,7500)                                                         # the weak take: a little more air round its consonants
    if k=="L23": x=echo(wood(x,1500,.42),.16,.22,1200)[:len(x)+int(.05*SR)]                         # through the door: dull, but the consonants come through
    if k=="L26": x=echo(wood(x,2300,.55),.10,.14,1800)[:len(x)+int(.05*SR)]                         # behind the door, close
    g=.172/vrms(x)*10**(GAIN.get(k,0)/20); put("vox",x*g,q["at"]); n=int(.02*SR); v=np.sqrt(np.convolve((x*g)**2,np.ones(n)/n,"same")); on=(v>.012).astype(float); i=int(q["at"]*SR); act[i:i+len(on)]=np.maximum(act[i:i+len(on)],on[:N-i])
def smooth(on,pre,post,r):                                                                    # opens `pre` before a word, closes `post` after it
    n=N//48; o=on[:n*48].reshape(n,48).max(1); w=int((pre+post)*1000); c=np.convolve(o,np.ones(w),"full")[int(pre*1000):][:n]>0; k=np.hanning(int(r*1000)+2); c=np.convolve(c.astype(float),k/k.sum(),"same"); return np.interp(np.arange(N)/48,np.arange(n),c)
sp=smooth(act,.10,.16,.14); D_=dict(orch=.30,folk=.30,tune=.70,air=.45,sfx=.55,wolf=.55,iron=.8)
R={k:B[k]*(1-(1-g)*sp) for k,g in D_.items()}
ROOM=load(src("wind-chimney",1)[0]); ROOM=band(ROOM[SR:],60,420); ROOM=np.concatenate([ROOM,ROOM[::-1]]); ROOM=np.tile(ROOM,int(N/len(ROOM))+1)[:N]; ROOM*=10**(-61/20)/np.sqrt(np.mean(ROOM**2)); LOG.append((0.,"wind-chimney-02, dull",-61,"room","a breath of room under everything, also under the silences"))
for k in ("sfx","wolf","iron"): R[k]=np.where(np.abs(R[k])>.5,np.sign(R[k])*(.5+.35*np.tanh((np.abs(R[k])-.5)/.35)),R[k])
J=seg(U[0]-.04,C["howl"]-.06,.05); R["sfx"]*=1-.55*J; R["air"]*=1-.75*J; R["orch"]*=1-.35*seg(U[0]-.04,U[4],.05)   # the joints crack in near silence
# REAL SILENCES: only the breath of room (its own bed) stays: 2 after "twice", at the stop in 20, after klack4, after the light, after L26
hush=np.ones(N)
for p,q in ((C["stop"],C["cry"]-.03),(C["lightOut"]+.22,S["30a"]-.02)): hush=np.minimum(hush,1-seg(p,q,.01))
for k in R: R[k]*=hush
R["room"]=np.stack([ROOM,ROOM])

kw=lambda x: band(x,90)+.55*band(x,1700)                                                       # a K-weighting near enough for a margin
rest=sum(R.values()); lev=lambda x,p,q: 10*np.log10(np.mean(x[...,int(p*SR):int(q*SR)]**2)+1e-10)
PC=[]                                                                                          # (line, from, to): a line with a hole in it is measured piece by piece
for k,q in L.items():
    w=q["words"]; p0=q["at"]
    for u,v in zip(w,w[1:]):
        if v[1]-u[2]>.45: PC.append((k,p0,u[2]+.06)); p0=v[1]-.03
    PC.append((k,p0,q["voEnd"]))
trim=np.ones(N); vk=kw(B["vox"].mean(0)); rk=kw(rest.mean(0)); WANT=8.; LESS=dict(L03=6.8,L22=6.8,L24=6.6); r4=lambda x: band(band(x,1000),0,4000); v4=r4(B["vox"].mean(0)); q4=r4(rest.mean(0))
for k,p,q in PC:                                                                               # every line >= 6 dB over the rest: a line that hasn't got it pulls the rest down
    d=min(lev(vk,p,q)-lev(rk,p,q)-LESS.get(k,WANT),lev(v4,p,q)-lev(q4,p,q)-6.6)
    if d<0: trim=np.minimum(trim,1-(1-10**(d/20))*seg(p-.06,q+.10,.06))
rest=rest*trim; mix=rest+B["vox"]; f=int(.004*SR); z=int(END*SR); mix[:,z:]=0; mix[:,z-f:z]*=np.linspace(1,0,f)
# ---- master: -14 LUFS, true peak <= -1.5 dB
os.makedirs(os.path.dirname(OUT) or ".",exist_ok=True); raw=OUT+".f32"; mix/=np.abs(mix).max()/.9; mix.T.astype(np.float32).tofile(raw)
inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",raw]
def meas(args): s=subprocess.run(args+["-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr.rsplit("Summary",1)[1]; return float(s.split("I:")[1].split("LUFS")[0]),float(s.split("Peak:")[1].split("dBFS")[0]),float(s.split("LRA:")[1].split("LU")[0])
gain=-14-meas(inp)[0]
for _ in range(4):
    subprocess.run(inp+["-v","error","-af",f"volume={gain:.3f}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=70:level=false,aresample={SR}","-ar",str(SR),"-ac","2","-c:a","pcm_s16le",OUT],check=True)
    I,TP,LRA=meas(["ffmpeg","-hide_banner","-i",OUT])
    if abs(I+14)<.08: break
    gain+=-14-I
os.remove(raw); full=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",OUT,"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).T.astype(float)
# ---- what a deaf mixer can check
rk=kw(rest.mean(0)); r14=r4(rest.mean(0)); v14=v4; out=[]
for k,p,q in PC: out.append((k,L[k]["who"],round(float(lev(vk,p,q)-lev(rk,p,q)),1),round(float(lev(v14,p,q)-lev(r14,p,q)),1),round(float(20*np.log10(trim[int((p+q)/2*SR)])),1)))
P=lambda p,q: round(float(lev(full,p,q)),1)
print(f"LUFS {I} true peak {TP} LRA {LRA} length {full.shape[1]/SR:.4f} (timing {DUR}) master gain {gain:.1f}"); print("line margins (K dB, 1-4 kHz dB, trim):"," ".join(f"{o[0]}:{o[2]}/{o[3]}/{o[4]}" for o in out)); print("worst",min(out,key=lambda o:o[2]),"worst 1-4k",min(out,key=lambda o:o[3]))
print("per shot:"," ".join(f"{s['shot']}:{P(s['t0'],min(s['t1'],END))}" for s in TM["shots"]))
print("the count, loudest 80 ms on its own bus:",[round(float(20*np.log10(np.abs(B["tune"][:,int(t*SR):int((t+.08)*SR)]).max()+1e-9)),1) for t in C["pluck4"][:6]+[C["one"]]+C["beds"]])
print("joints",[P(t,t+.08) for t in C["unfold"]],"before each",[P(t-.06,t-.01) for t in C["unfold"]],"| howl",P(C["howl"],C["howl"]+.9),"cry",P(C["cry"],C["cry"]+.5),P(C["cry"]+.7,C["cry"]+1.2),"| klack",[P(C[k],C[k]+.12) for k in ("klack1","klack2","klackA","klackB","klack3","klack4")])
print("silences:",dict(two=P(e("L02")+.12,S["3"]-.05),stop=P(C["stop"]+.03,a("L19")-.05),seven=P(S["7a"]+.02,a("L04")-.03),klack4=P(C["klack4"]+.22,C["fists"][0]-.02),light=P(C["lightOut"]+.3,S["30a"]-.05),end=P(e("L26")+.6,END-.05)))
h=int(.1*SR); lv=np.array([lev(full,i*.1,i*.1+.1) for i in range(int(END*10))]); quiet=[]; i=0
while i<len(lv):
    j=i
    while j<len(lv) and lv[j]<-50: j+=1
    if j-i>=2: quiet.append((round(i*.1,1),round(j*.1,1)))
    i=max(j,i+1)
print("quieter than -50 dB:",quiet)
json.dump(dict(sounds=sorted(LOG,key=lambda q:q[0]),lines=out,lufs=I,tp=TP),open(OUT.replace(".wav","-cues.json"),"w"),indent=0)
if "--stems" in sys.argv:
    for k,x in list(R.items())+[("vox",B["vox"])]: (x*(trim if k!="vox" else 1)).T.astype(np.float32).tofile(OUT.replace("mix.wav",f"stem-{k}.f32"))
