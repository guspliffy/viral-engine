#!/usr/bin/env python3
"""Lock it twice: the sound mix (25 Dec 2026), after lobizon-mix.py. From the repo root, after make-timing.py: python3 storyboards/series/legend/lock-it-twice/lock-mix.py [out.wav] [--stems]
numpy + ffmpeg only, about a minute. EVERYTHING reads timing.json, the music too (sound/score.py builds it on every run): a new clock needs nothing but a new run. Writes out/l2/mix.wav, mix-cues.json and fix/MIX-NOTES.md.
KLACK (bus "iron") = one lock, two bolts, always the same two recordings at the same level: upper = klack-1, lower = klack-2. Shut: 3b (in the quiet after the slam, no voice on them: here the viewer learns them), 19b. Open (a short scrape of iron, the bolt sliding, runs into the same blow; a true backwards take was tried and read as a tape effect): 18b (upper) and 18c (lower), and in 22b ONLY the upper one, then a hole. The key grinds before every one of them (grind()); in the last shot it only grinds, and no bolt comes, ever.
3w = THE FIRST FRIGHT: 0.2 s of nothing under the voice, a blow, an animal that rises to the slam; the slam cuts it off dead.
THE OTHER SIDE OF THE DOOR: L09 L10 L12 L14 through wood, close, low. L19 behind the door. L23 L25 outside, at the gap, sweet and clear. L20 L22 in the barn with us. L12 "He gave it to me!" (10m, a memory) is dry and warm, then the wood is back. L15 L16 in the house.
THE HISS = the lantern beside Bruno (7-12). In 19b it falls, keeps burning, and something drags it away. Under the false morning (21-23a) the same hiss and the same wire are there again, very low: who has good ears could know. 23c: the same two, very near.
Old recordings (bus names "lb/...") come from ../lobizon/sound (all CC0, its SOURCES.md) and are only read. No synth, no hum."""
import sys, json, subprocess, os, importlib.util
import numpy as np
D="storyboards/series/legend/lock-it-twice"; OLD="storyboards/series/legend/lobizon/sound"; OUT=next((q for q in sys.argv[1:] if not q.startswith("--")),"out/l2/mix.wav"); VO="out/l2/vo"; SR=48000
TM=json.load(open(f"{D}/timing.json")); C=TM["cues"]; L=TM["lines"]; END=C["black"]; DUR=TM["end"]; N=int(round(DUR*SR)); S={s["shot"]:s["t0"] for s in TM["shots"]}; Z={s["shot"]:s["t1"] for s in TM["shots"]}
a=lambda k:L[k]["at"]; e=lambda k:L[k]["voEnd"]; wd=lambda k,i:L[k]["words"][i][1]; we=lambda k,i:L[k]["words"][i][2]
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
B={k:np.zeros((2,N)) for k in ("sfx","wolf","iron","air","folk","held","orch","vox")}; LOG=[]
def put(b,x,at,g=1.,p=0):
    i=int(round(at*SR)); x=x[max(0,-i):]; i=max(0,i); n=min(len(x),N-i)
    if n>0: B[b][:,i:i+n]+=pan(x[:n]*g,p)
SH={s["id"]:s for s in json.load(open("assets/sfx/horror-shelf.json"))["sounds"]}; BAN=json.load(open("assets/sfx/horror-shelf.json"))["banned"]; SELK="assets/sfx/selkie/"
def src(i,take):
    if i.startswith("selkie/"): return SELK+i[7:]+".flac",0.
    if i.startswith("lb/"): return f"{OLD}/{i[3:]}.ogg",0.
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
def lb(i,r=1.): return load(f"{OLD}/{i}.ogg",r=r)
# ---- THE JOINTS: six knuckles, six sizes. size 0 = a finger, 1 = the spine
BONE=[(0,.12),(1,.15),(2,.05),(2,.28),(0,.19),(2,1.74)]                                              # six places in three recordings of cracking joints
def crack(at,size,n,g=None,p=0,note="JOINT"):
    k,s0=BONE[n%6]; r=1.02-.36*size; y=load(src("bone-crack",k)[0],r=round(r,3))[int((s0-.012)/r*SR):][:int(.20*SR)]; y=y[max(0,int(np.argmax(np.abs(y[:int(.09*SR)])))-int(.004*SR)):][:int((.07+.09*size)*SR)]; y=fade(band(y,110+90*(1-size),0),.001,.05); y=y/np.abs(y).max()
    x=lb(f"joint-{1+n%6}",r=round(r,3)); x=x/np.abs(x).max(); i,j=(int(np.argmax(np.abs(q)>.4)) for q in (x,y)); x=x[max(0,i-j):]; m_=max(len(x),len(y)); y=np.pad(y,(0,m_-len(y)))+.6*np.pad(x,(0,m_-len(x)))
    if size>.6: b=lb("joint-3",r=.42)[:int(.12*SR)]; b=b/np.abs(b).max()*size*.65; m_=max(m_,len(b)); y=np.pad(y,(0,m_-len(y)))+np.pad(b,(0,m_-len(b)))
    y=echo(y/np.abs(y).max(),.28,.22); g=g or .46+.50*size; put("wolf",y*g,at-j/SR,1.,p); LOG.append((round(at,2),f"bone-crack-0{k+1} + joint-{1+n%6}, size {size:.2f}",round(20*np.log10(g)),"wolf",note))
# ---- KLACK: one lock, two bolts. Fixed: nothing but the time may change. open_ = the bolt slides back
def bolt(t,k,shot,open_=False):
    T=load(src("lock-turn",1)[0],r=.85)[int(2.62/.85*SR):][:int(.45*SR)]; T=T/np.abs(T).max(); x=lb(f"klack-{k}"); x=x/np.abs(x).max()*.4; q=max(len(x),len(T)); y=(np.pad(x,(0,q-len(x)))+np.pad(T,(0,q-len(T))))[:int(.42*SR)]; y=fade(y,.001,.22); y=y/np.abs(y).max()*.9
    i=int(np.argmax(np.abs(y)>.45))
    if open_: r=band(load(src("metal-scrape",1)[0],r=.62)[int(.08*SR):][:int(.20*SR)],150,4500); r=fade(r[:int(.13*SR)],.004,.01); r=r/np.abs(r).max()*.22; y=np.concatenate([r,y[max(0,i-40):]]); i=len(r)      # the iron slides, then the SAME blow
    put("iron",y,t-i/SR,1.); LOG.append((round(t,2),f"lb/klack-{k} + lock-turn-02"+(" (opening)" if open_ else ""),-1,"iron",f"KLACK, shot {shot}: the {'upper' if k==1 else 'lower'} bolt, "+("back" if open_ else "shut")))
def hiss(p,q,g,note,i_=.3,o=.2,hi=0): air("fire-crackle",p,q,g,1,i_=i_,o=o,lo=2600,hi=hi or 9500,pn=.25,skip=2,note=note)
def wire(t,g,d=.34,p=.1,note="the lantern's wire, tiny"):                                     # always the same squeak and a hair of tin: 19b, 21, 23c
    fx("hinge-squeal",t,g,take=0,sl=(3.2,d*1.6),r=1.6,lo=900,hi=7000,on=False,i_=.05,o=.10,p=p,note=note); fx("lb/lantern-2",t-.02,g*.5,r=.95,on=False,o=.2,p=p,note="its tin")
KS={0:3.35,2:2.15}                                                                            # where a real old key works in its lock, in lock-turn-01: the upper bolt's turn, the lower one's
def grind(t,g,k=0,d=.35,note="the key turns",r=.85):                                          # the beginning of every KLACK: that key, a little iron scraping under it
    fx("lock-turn",t,g,take=0,sl=(KS[k],d*r/.62),r=r,on=False,i_=.04,o=.05,note=note); fx("metal-scrape",t,g*.15,take=k,sl=(.05,d),r=(.62,.62,.6)[k],on=False,i_=.05,o=.05,note="iron on iron under it")
def dragged(t,d,g):                                                                            # tin and glass over dry earth in two slow pulls, each one further off: duller, more air round it, quieter
    n=int(d*SR); u=np.arange(n)/n; x=np.zeros(n)
    def add(f,r,s,at,g_,lo,hi):
        y=load(f,r=r)[int(s*SR):]; y=band(y,lo,hi); y=y/peakrms(y)*g_; i=int(at*SR); y=fade(y[:n-i],.05,.12); x[i:i+len(y)]+=y
    ms=lambda k: src("metal-scrape",k)[0]
    add(src("rock-scrape",0)[0],.80,.02,0,.8,180,5000); add(ms(1),.52,.10,.02,1.,500,6500); add(ms(2),.50,.40,.50*d,1.,500,6500); add(f"{OLD}/lantern-2.ogg",.80,.05,.03,.55,700,7000); add(f"{OLD}/lantern.ogg",.78,.20,.52*d,.45,700,7000)
    x*=np.interp(u,(0,.05,.36,.44,.52,.85,1),(0,1,.9,.12,.8,.6,0)); y=x*(1-u)**1.2+band(x,0,1300)*u*.8; y*=1-.72*u; y=echo(y,.45,.30,2600); y=np.pad(y,(0,1))[:n+int(.3*SR)]
    m=len(y); w=np.linspace(0,1,m); q=.16/peakrms(y)*g; i=int(t*SR); a_=(.1+.75*w+1)*np.pi/4; B["sfx"][:,i:i+m]+=np.stack([y*np.cos(a_),y*np.sin(a_)])*1.414*q; LOG.append((round(t,2),"rock-scrape-01 + metal-scrape-02/03 + lb/lantern",round(20*np.log10(g)),"sfx","SOMETHING DRAGS THE LANTERN AWAY: tin over the ground, two slow pulls, the second one further off"))
def lamp(t,g,r=1.,p=.1,k=1,note="the lantern swings"): fx("lb/lantern" if k%2 else "lb/lantern-2",t,g,r=r,on=False,o=.25,p=p,note=note)
def tiny(t,g,r=1.5,k=1,p=0,note=""): fx(f"selkie/tap-{k}",t,g,r=r,p=p,o=.05,note=note)
# ==== AIR. Where it stops, it stops on purpose
MID=a("L08")+.02; GO=e("L14"); H=C["wolfFace"]; H0=H-.22; HOLE=e("L11")+.03; MEM=[(S["9s"],Z["9s"]),(S["10m"],Z["10m"])]      # 3w: nothing from H0 to H; 9a4: nothing from HOLE to the arm; two memories in the straw
air("wind-grass",0,S["5"]+.05,.085,0,i_=.01,o=.12,note="night wind in dry grass"); air("crickets-one",0,H0,.020,0,i_=.01,o=.3,pn=.4,note="one cricket; it stops before the face comes"); B["air"]*=1-.6*seg(C["slam"],S["4a"]+.1,.05)
air("wind-howl",S["5"]-.05,S["6a"]+.1,.075,0,i_=.10,o=.25,hi=1500,note="the wind in the empty room"); air("wind-grass",S["6a"],S["6b"],.045,0,i_=.1,o=.05,skip=3); air("wind-chimney",S["6b"]-.02,S["7"]+.02,.030,1,i_=.05,o=.05,skip=5,hi=1200,note="the warm room; wind far outside")
air("wind-grass",S["7"],MID,.075,0,i_=.02,o=.006,skip=4,note="night; stops dead at 'Midnight'"); air("crickets",S["7"],MID,.030,0,i_=.02,o=.006,note="crickets, stop dead at 'Midnight'"); hiss(S["7"],MID,.045,"the lantern beside Bruno hisses",.05,.006)
air("wind-grass",C["fingers"]-.05,GO,.032,0,i_=1.5,o=.012,skip=2,hi=2500,note="the night comes back, thinner"); hiss(C["fingers"],GO,.024,"the lantern hisses",.8,.012)
for p_,q_ in MEM: B["air"]*=1-seg(p_,q_,.015)                                                   # a memory: the night is cut off, a small warm room
for p_,q_ in MEM: air("wind-chimney",p_,q_,.040,1,i_=.02,o=.02,skip=7,lo=90,hi=700,note="a memory: the warm, dry straw; no night"); fx("selkie/straw-1",p_+.10,.075,sl=(.35,.45),r=.9,on=False,i_=.06,o=.2,note="straw, close and dry")
air("wind-chimney",S["13a"]-.02,S["15"],.034,1,i_=.05,o=.05,skip=5,hi=1200,note="the house; wind far outside"); air("wind-grass",S["15"],C["doorShutIn"],.090,0,i_=.02,o=.02,skip=1,note="the yard"); air("wind-howl",S["17a"],C["doorShutIn"],.070,1,i_=.3,o=.02,hi=900,note="a gust behind them")
hiss(S["18"],C["doorShutIn"],.03,"the lantern at the barn door",.1,.02); hiss(C["lanternFalls"]-.05,C["lanternDrag"]+1.15,.040,"outside, behind the wood: it KEEPS burning, and goes away",.05,1.0,5000)
# ==== 1-3 the key; the door; two bolts
fx("bb-cloth",C["pushKey"]+.05,.12,take=1,note="his poncho; he pushes the key up to him"); lamp(C["pushKey"]+.12,.085,.62,0,1,"the big key, iron"); fx("selkie/straw-2",C["pushKey"]+.25,.10,sl=(0,.5),o=.2,note="up on his toes")
lamp(C["takeKey"]+.66,.08,.62,-.1,2,"Bruno takes the key"); fx("hand-pat",C["takeKey"],.09,take=2,r=.9,note="his hand closes on it")
X=C["slam"]; fx("door-heavy",C["swing"]-.05,.32,take=0,sl=(1.1,H0-C["swing"]+.03),r=.82,on=False,i_=.05,o=.03,lo=110,note="the heavy wing swings"); fx("wind-whistle",C["swing"]+.12,.14,take=0,sl=(.3,1.0),r=.7,on=False,i_=.25,o=.05,swell=1,note="air pushed by the wing")
# ==== 3w THE FIRST FRIGHT: a breath backwards sucks the night away, nothing, then it is there
fx("breath-in" if "breath-in" in SH else "selkie/breath-in",H0-.30,.13,sl=(.0,.36),r=.9,on=False,i_=.25,o=.01,swell=1.5,note="the air is sucked in; then nothing for 0.2 s")
fx("piano-string-hit",H,.95,take=0,sl=(0,1.1),r=.55,o=.5,b="wolf",note="THE FACE: the bass strings of a grand piano, hit"); fx("golem-attic-thud",H,.95,r=.60,o=.25,b="wolf",note="the blow under it"); fx("violin-scrape",H,.34,take=0,sl=(.05,.6),r=.80,on=False,i_=.004,o=.3,b="wolf",note="strings scraped until they scream")
fx("lion-growl",H+.005,.90,take=1,sl=(2.02,.55),r=.75,on=False,i_=.004,o=.30,b="wolf",note="THE ROAR"); fx("growl-dog",H+.005,.80,take=1,sl=(4.38,.35),r=.60,on=False,i_=.004,o=.20,b="wolf",note="a big dog snaps, slowed down"); fx("cat-fight",H+.01,.50,take=1,sl=(.45,.40),r=.55,on=False,i_=.01,o=.25,b="wolf",note="teeth in it")
fx("dog-tug",X-1.05,.95,take=0,sl=(4.70,.76),r=.72,on=False,i_=.12,o=.004,b="wolf",swell=.8,note="ITS THROAT, rising to the slam: a real big dog, slowed down"); fx("growl-dog",X-.95,.75,take=2,sl=(2.60,.76),r=.80,on=False,i_=.12,o=.004,b="wolf",swell=1.,p=.1,note="a second throat"); fx("lion-growl",X-1.02,.45,take=1,sl=(1.80,.81),r=.80,on=False,i_=.15,o=.004,b="wolf",swell=1.,note="the depth under it"); fx("selkie/beast-breath-1",H+.16,.34,r=.60,on=False,i_=.06,o=.3,b="wolf",note="its breath, straight at us")
for j_ in range(3): fx("nails-table",H+.52+.05*j_,.26,take=0,sl=(.02+.23*j_,.09),r=.58,p=.35,b="wolf",note="three claws round the edge of the wing")
fx("door-slam-hall",X,1.20,sl=(0,.42),r=.86,o=.20,note="SLAM: it cuts everything off dead"); fx("door-slam-real",X,1.15,take=0,sl=(0,.36),r=.72,o=.20,note="SLAM, wood"); fx("golem-attic-thud",X,.55,r=.75,o=.15,sl=(0,.35),note="the weight of the wing"); fx("selkie/salt-1",X+.10,.05,sl=(.05,.5),on=False,i_=.05,o=.4,note="dust")
fx("door-slam-hall",X,.78,sl=(0,.7),r=.86,o=.25,note="SLAM"); fx("door-slam-real",X,.70,take=0,sl=(0,.5),r=.72,o=.25,note="SLAM, wood"); fx("selkie/salt-1",X+.10,.07,sl=(.05,.7),on=False,i_=.05,o=.4,note="dust")
grind(C["klack1"]-.24,.16,0,.15); bolt(C["klack1"],1,"3b"); grind(C["klack2"]-.30,.15,2,.19,"the key turns again"); bolt(C["klack2"],2,"3b"); fx("selkie/salt-2",C["klack2"]+.14,.08,on=False,o=.3,note="rust falls")
# ==== 4 Mama; the bump
fx("s2-string",C["cordOver"],.13,take=1,note="the cord goes over his head"); lamp(C["cordOver"]+.38,.10,.70,.1,1,"the key falls on his chest"); fx("bb-cloth",wd("L04",7)-.05,.10,take=2,sl=(0,.6),note="her hand on the black band")
X=C["bump"]; fx("body-fall",X,.66,take=2,sl=(0,.6),r=.95,hi=900,o=.2,note="BUMP: somebody sits down against the door, inside"); fx("selkie/planks-2",X+.01,.14,sl=(0,.3),r=.62,hi=2500,o=.2,note="the door gives a little"); fx("lb/lock-tug",X+.04,.24,r=.9,note="the lock hops"); fx("selkie/salt-1",X+.16,.08,sl=(.05,.6),on=False,i_=.05,o=.4,note="dust"); fx("breath-scared",X+.10,.15,take=1,sl=(1.5,.36),r=1.05,on=False,i_=.04,o=.12,note="Mama")
fx("hand-pat",C["cheek"],.09,take=1,r=.8,note="her hand on his cheek"); lamp(e("L05")-.10,.07,.66,.1,2,"his hand closes round the key")
# ==== 5-6 five empty beds; a ribbon; a blanket
for k,q in enumerate(C["beds"]): fx("selkie/bed-creak" if k%2 else "lb/bed-groan",q-.06,.10,sl=(.1+.12*k,.42),r=.86-.03*k,on=False,i_=.06,o=.2,hi=2600,p=.5-.25*k,note="an empty bed ticks in the draught")
fx("cloth-flap",S["5"]+.35,.07,take=0,sl=(2.3,1.5),r=.8,on=False,i_=.3,o=.5,hi=3000,note="black bands move"); fx("s2-string",C["wristUp"]+.62,.10,take=2,note="the ribbon"); fx("selkie/straw-1",S["6a"]+.02,.07,sl=(.3,.6),on=False,i_=.05,o=.2,note="straw under him")
fx("mp-rustle",C["blanket"],.17,take=0,sl=(.3,.8),on=False,i_=.05,o=.25,note="Mama pulls the blanket up"); fx("iz-kiss",C["kiss"]+.12,.05,take=0,note="a kiss")
# ==== 7 Midnight; nothing. The dogs stop too
fx("dog-pant",S["7"],.085,sl=(.2,MID-S["7"]),on=False,i_=.05,o=.006,p=-.45,note="a dog pants; it stops at 'Midnight'"); fx("lb/rope-1",S["7"]+.18,.07,r=.85,o=.05,p=-.4,note="a dog's rope")
# ==== 8-9 fingers on earth; a boy's voice
for k,d in enumerate((.0,.13,.30,.41,.62)): fx("selkie/salt-1",C["fingers"]+d,.17-.015*k,sl=(.10+.21*k,.10),on=False,i_=.01,o=.05,p=.1*(-1)**k,note="finger tips on dry earth"); k%2==0 and tiny(C["fingers"]+d+.05,.10,1.2,1+k%2,.1,"a finger under the door")
fx("gasp",C["eyesOpen"]+.02,.10,take=2,sl=(0,.28),r=.88,on=False,i_=.02,o=.08,note="Bruno breathes in and holds it"); fx("hand-pat",C["palmUp"],.07,take=1,r=1.1,note="a small hand turns over"); fx("selkie/salt-2",C["palmUp"]+.05,.05,on=False,o=.3)
fx("bb-cloth",C["bend"],.12,take=3,sl=(0,.7),note="he bends down"); fx("selkie/straw-2",C["bend"]+.22,.07,sl=(0,.4),r=.85,on=False,o=.2); lamp(C["bend"]+.35,.04,.66,-.1,2,"the key at his neck")
fx("breath-scared",e("L10")+.05,.10,take=0,sl=(.30,.30),r=.9,on=False,i_=.03,o=.08,note="his breath"); fx("selkie/salt-1",S["9a4"]+.02,.12,sl=(1.95,.25),on=False,i_=.02,o=.08,note="the fingers pull back")
X=C["armOut"]; fx("bb-cloth",X,.34,take=1,sl=(0,.45),r=1.25,note="THE ARM shoots out"); fx("selkie/salt-1",X+.02,.32,sl=(.05,.6),r=.9,on=False,i_=.005,o=.3,note="grit flies"); fx("thump-wood",X+.03,.34,take=0,r=.95,hi=1500,note="it hits the sill")
fx("run-gravel",C["jumpBack"],.24,take=0,sl=(.55,.5),r=.9,on=False,o=.15,p=-.2,note="he jumps back"); fx("breath-scared",X+.18,.17,take=1,sl=(1.5,.36),r=.86,on=False,i_=.03,o=.1,p=-.2,note="Bruno")
# ==== 10-11 the ribbon; steps on gravel; the dogs begin
fx("s2-string",C["give"]+.05,.10,take=1,note="10m: the ribbon goes from one hand to the other"); fx("s2-string",C["pull"],.18,take=2,note="small fingers tear at the bow"); fx("s2-string",C["pull"]+.32,.16,take=0,r=1.1,note="again"); fx("cloth-tear",C["knot"],.15,take=2,sl=(.50,.22),r=.80,hi=3000,note="the knot gives"); fx("bb-cloth",C["drop"],.11,take=2,sl=(0,.35),r=1.2,note="the ribbon falls"); fx("selkie/salt-2",C["drop"]+.03,.09,r=1.1,o=.3,note="into the dust"); fx("hand-pat",C["drop"]+.42,.07,take=0,note="the bare wrist turns over")
fx("hand-pat",C["keyChest"],.20,take=2,r=.75,note="the key against his chest"); lamp(C["keyChest"],.09,.66,0,1,"the key"); fx("steps-gravel",C["stepBack"],.17,take=0,sl=(2.45,.45),r=.95,on=False,i_=.03,o=.15,note="a step back"); fx("steps-gravel",C["turn"]+.05,.12,take=1,sl=(.5,.8),on=False,i_=.05,o=.3,note="he turns")
q=S["11"]+.12; fx("dog-whine",q,.105,take=0,sl=(0,min(3.95,(GO-q-.02)*.90)),r=.90,on=False,i_=.1,o=.05,p=.35,curve=lambda t: .45+.55*np.clip(t/3,0,1),note="a dog whines, very low, nearer and nearer")
# ==== 12 REAL SILENCE; the ropes snap; they run
X=C["snap"]
for d,t_,r,g,p in ((0,0,.95,.95,-.25),(.115,0,.82,.85,.30)): fx("stick-snap",X+d,g*.55,take=t_,r=r,o=.10,p=p,note="A ROPE SNAPS"); fx("cloth-tear",X+d,g*.40,take=2,sl=(.50,.18),r=.75,p=p,o=.06,note="its fibres"); fx("lb/rope-2",X+d-.10,.22,r=1.3,sl=(0,.12),on=False,p=p,o=.02,note="taut")
for r,g,p,s in ((1.75,.42,-.2,1.0),(1.55,.36,.3,.30),(1.9,.30,.1,1.7)): fx("run-dirt",X+.16,g,sl=(s,1.75),r=r,on=False,i_=.02,o=.55,p=p,note="paws, past us and away"); 
fx("dog-whine",X+.20,.20,take=3,sl=(2.98,.55),r=1.05,on=False,i_=.02,o=.2,p=.5,note="one yelps, running")
# ==== 13-14 a hand
fx("s2-sheet",S["13a"]+.12,.08,take=0,note="she strokes his hand"); fx("s2-sheet",S["13a"]+.86,.07,take=4,note="again"); fx("s2-sheet",S["13a"]+1.55,.07,take=0,note="again"); fx("bb-cloth",C["sleeve"]-.10,.10,take=1,sl=(0,.4),r=1.15,note="the cuff goes back"); fx("bb-breath",C["sleeve"]+.42,.10,take=1,sl=(0,.6),on=False,o=.2,note="her breath stops")
Q=S["14a"]; fx("lb/bed-groan",Q+.10,.17,sl=(.7,.95),r=.8,on=False,i_=.08,o=.2,p=-.2,note="behind her the blanket rises"); crack(Q+.12,.34,1,g=.24,p=-.25,note="JOINT: one knob"); crack(min(Q+.86,e("L16")+.10),.42,4,g=.34,p=-.25,note="JOINT: two")
GR,CL=C["grow"],C["close"]; w=(CL-GR)/5.2
for k,(d,s) in enumerate(((0,.05),(1.0,.14),(1.75,.08),(2.75,.22),(3.4,.30),(4.3,.38))): crack(GR+d*w,s,k,p=.1*(-1)**k,note="JOINT: a finger gets longer")
fx("lb/bed-groan",GR+.10,.15,sl=(.2,1.4),on=False,i_=.1,o=.2,note="the bed iron creaks as he grows"); fx("cloth-tear",GR+3.0*w,.34,take=0,sl=(.0,.60),on=False,o=.15,note="the cuff tears"); fx("whimper-woman",GR+.62,.09,take=0,r=1.,on=False,i_=.05,o=.1,note="Mama; she doesn't scream")
for k,d in enumerate((0,.24,.47)): crack(CL+d,.16+.05*k,3+k,g=.34,p=.12*(k-1),note="JOINT: a claw closes round her hand"); fx("nails-table",CL+d+.03,.13,take=2,sl=(.05+.36*k,.10),r=.75,b="wolf",note="very carefully")
fx("leather-rub",CL+.60,.14,sl=(2.13,.3),r=.85,note="it holds")
# ==== 15 it unfolds
U=C["unfold"]
for k,(t,s) in enumerate(zip(U,(.52,.40,.66,.55,.86,1.0))): crack(t,s,(4,1,3,0,5,2)[k],p=(.35,-.35,.2,-.2,0,0)[k],note="JOINT: "+("right arm","left arm","hip","the other hip","the back, up to the beams","the head, last")[k])
for t,p in ((U[0]+.12,.35),(U[1]+.10,-.35)):
    for j,d in enumerate((0,.035,.075)): fx("nails-table",t+d,.24-.03*j,take=0,sl=(.02+.23*j,.09),r=.6,p=p,b="wolf",note="three claws on the tiles")
fx("lb/bed-groan",U[2]-.05,.26,sl=(0,1.3),r=.75,on=False,i_=.1,o=.3,note="the bed under it"); fx("floorboards",U[4]+.08,.40,take=0,sl=(.1,.8),r=.6,on=False,o=.2,note="the beams take its back"); fx("run-gravel",S["15"]+.55,.34,sl=(.52,C["grabArm"]-S["15"]-.50),on=False,i_=.05,o=.1,p=-.4,note="Bruno runs in"); fx("bb-cloth",C["grabArm"],.26,take=1,r=.9,p=-.2,note="he takes her arm")
fx("selkie/beast-breath-1",U[5]+.25,.40,r=.66,on=False,i_=.1,o=.35,b="wolf",note="its breath, for the first time")
# ==== 16 at her ear; three claws; the sleeve
fx("selkie/beast-breath-2",S["16a"]+.05,.30,r=.70,on=False,i_=.08,o=.10,p=.15,b="wolf",note="breath at her ear"); fx("hiss-mouth",e("L17")+.02,.14,take=1,sl=(1.1,.5),r=.7,on=False,i_=.12,o=.12,lo=900,p=.15,b="wolf",note="through its teeth"); fx("bb-breath",S["16a"]+.12,.10,take=3,sl=(0,.35),on=False,o=.1,note="hers")
for k,t in enumerate(C["clawOpen"]): crack(t,.26+.06*k,1+2*k,g=.62,p=.1,note=f"JOINT: claw {k+1} opens"); fx("nails-table",t+.03,.22,take=1,sl=(.05+.30*k,.10),r=.7,b="wolf",note="it lets go")
fx("leather-rub",C["clawOpen"][1]+.22,.24,sl=(2.13,.45),r=.8,on=False,i_=.08,o=.1,b="wolf",note="the third one holds"); X=C["tear"]; fx("cloth-tear",X,.86,take=1,sl=(.95,.40),r=.88,on=False,i_=.004,o=.15,note="THE SLEEVE RIPS"); fx("cloth-tear",X+.02,.55,take=0,sl=(1.42,.30),on=False,o=.15,note="rips"); fx("whimper-woman",X+.16,.24,take=0,on=False,o=.1,note="Mama is free"); fx("bb-cloth",X+.45,.12,take=2,note="the black band swings on the claw")
# ==== 17 the frame; one long step
fx("run-gravel",S["17a"]-.10,.50,sl=(.5,S["18"]-S["17a"]+.25),on=False,i_=.05,o=.25,p=-.15,note="they run"); fx("barefoot-run",S["17a"]-.05,.26,take=0,sl=(.3,S["18"]-S["17a"]+.1),r=1.15,on=False,i_=.05,o=.25,p=.2,note="she, barefoot"); fx("breath-panic",S["17a"]+.02,.16,take=0,sl=(2.45,1.7),on=False,i_=.05,o=.2,note="their breath")
for t,k,g in ((C["crackFrame"][0],0,.72),(C["crackFrame"][1],1,.95)): fx("branch-crack",t,g,take=k,sl=((0,.4),(.86,.35))[k],r=.62,o=.2,p=.1,note="THE DOOR FRAME SPLITS"); fx("wood-crack",t+.02,g*.7,take=0,sl=(1.48,.35),r=.72,o=.2,p=.2,note="splinters"); fx("selkie/planks-3",t+.05,g*.55,sl=(0,.6),r=.75,o=.25,p=-.1,note="planks and plaster")
SS,SD=C["stride"],C["strideDown"]; fx("ship-groan",SS-.04,.72,take=0,sl=(6.55,SD-SS+.02),r=.78,on=False,i_=.10,o=.05,b="wolf",note="THE ONE LONG STEP: it creaks like a ship"); crack(SS+.10,.8,5,g=.62,p=.2,note="JOINT: the shoulder"); crack(SS+.42,.9,2,g=.70,p=-.1,note="JOINT: the knee")
fx("wind-whistle",SS+.10,.26,take=0,sl=(.2,.9),r=.62,on=False,i_=.4,o=.08,note="air under it"); fx("body-fall",SD,1.10,take=3,sl=(0,.55),r=.55,o=.3,b="wolf",note="THE GROUND"); fx("golem-attic-thud",SD,.80,r=.62,o=.2,b="wolf",note="the ground, deep"); fx("stone-crush",SD+.02,.36,sl=(.6,.6),r=.8,on=False,o=.35,note="gravel jumps")
# ==== 18 the key misses; in; both bolts back
fx("keys-jingle",S["18"]+.05,.12,take=1,sl=(.1,.3),r=.75,on=False,o=.1,note="the key, straight to the lock")
K1,K2=C["klackO1"],C["klackO2"]                                                              # two bolts that cost time: the lower one holds, his hand turns on
fx("lb/lock-tug",C["keyIn"],.60,r=.88,note="the key goes in"); grind(K1-.44,.26,0,.24); bolt(K1,1,"18b",True)
for t,g in ((K1+.60,.26),(K1+1.52,.30)): grind(t,g,2,.42,"the lower one still holds: the iron grinds, his hand shakes"); fx("lb/lock-tug",t+.20,g+.08,sl=(0,.14),r=1.05,o=.05,note="it doesn't give"); fx("keys-jingle",t+.05,.10,take=1,sl=(.15,.25),r=.8,on=False,o=.08,note="his hand shakes")
grind(K2-.44,.34,2,.38,"once more, with all his weight"); bolt(K2,2,"18c",True)
for q,r,g in ((S["18"]+.25,.70,.34),(K1+.55,.66,.46),(S["18c"]+.78,.60,.66)): fx("selkie/beast-breath-1",q,g,r=r,on=False,i_=.1,o=.3,b="wolf",p=.1,note="it comes closer")
crack(S["18b"]+.80,.75,5,g=.50,p=.2,note="JOINT: a step"); crack(S["18c"]+.72,.85,2,g=.64,p=.15,note="JOINT: a step, close"); fx("lion-growl",S["18c"]+.45,.55,take=0,sl=(3.45,1.35),r=.74,on=False,i_=.4,o=.12,b="wolf",swell=.6,note="and its throat, right over him")
# ==== 19 in; shut; KLACK KLACK; the lantern
X=C["doorShutIn"]; fx("door-heavy",S["19a"]-.10,.40,take=0,sl=(1.1,.5),r=.9,on=False,i_=.05,o=.1,lo=110,note="the wing flies open"); fx("body-fall",S["19a"]+.10,.42,take=0,r=.85,note="they fall in"); fx("selkie/straw-2",S["19a"]+.14,.26,sl=(0,.7),on=False,o=.2,note="straw"); fx("door-heavy",X-.62,.46,take=0,sl=(2.2,.55),r=.85,on=False,i_=.1,o=.02,lo=110,note="Bruno hangs on the door")
fx("door-slam-hall",X,1.15,sl=(0,.8),r=.88,o=.15,note="SHUT"); fx("door-slam-real",X,1.10,take=0,sl=(0,.5),r=.72,o=.25,note="SHUT"); bolt(C["klack3"],1,"19b"); bolt(C["klack4"],2,"19b")
X=C["lanternFalls"]; x=load(src("glass-tap-nail",0)[0],r=.80); x=wood(x[max(0,int(np.argmax(np.abs(x[:SR])))-200):][:int(.30*SR)],3800,.7); lay("sfx",fade(x,.002,.12),X,.34,.25,"glass-tap-nail-01, through the door","outside: the lantern tips, its glass clinks, whole"); lay("sfx",fade(x,.002,.12),X+.17,.22,.32,"glass-tap-nail-01, through the door","and again")
fx("lb/lantern",X-.04,.30,r=.82,hi=4500,on=False,o=.2,p=.2,note="tin on the ground"); fx("lb/lantern-2",X+.18,.17,r=.75,hi=3200,sl=(0,.30),on=False,o=.12,p=.3,note="it rolls and lies still; it KEEPS burning"); dragged(C["lanternDrag"],1.10,.52); wire(C["lanternDrag"]+.04,.075,.26,.3,note="its wire: the same squeak as in 21 and 23c")
# ==== 20 claws, straw, breath. Then nothing at all
A,O=C["clawsIn"],C["clawsOut"]; HU=e("L21")
for k in range(3): fx("nails-table",A+.02+.07*k,.36,take=k,sl=(.05+.05*k,.10),r=.58,p=-.55+.05*k,b="wolf",note="three claws come in under the door")
fx("rock-scrape",A+.10,.16,sl=(.1,.9),r=.62,on=False,i_=.1,o=.2,p=-.5,b="wolf",note="nails on the sill"); q0=A+.42; q1=O-.05
for k in range(9): u=k/8; q=q0+(q1-q0-.25)*(u+.035*(-1)**k*(0<k<8)); fx("selkie/straw-1" if k%3 else "selkie/straw-2",q,.24+.05*(k%2),sl=((.2+.22*k)%1.9 if k%3 else .1*k,.26),on=False,i_=.03,o=.10,p=-.55+1.1*u,b="wolf",note="THE CLAWS feel through the straw, left to right"); k%2 and fx("nails-table",q+.10,.16,take=k%3,sl=(.05,.09),r=.62+.03*k,p=-.5+1.1*u,b="wolf",note="a nail on a stone")
fx("mp-scratch",wd("L21",1)+.02,.10,take=0,sl=(.4,1.3),r=.7,hi=2600,on=False,i_=.05,o=.5,note="scratching at the wood, for hours")
fx("breath-scared",A+.55,.10,take=1,sl=(1.5,.45),r=1.0,on=False,i_=.05,o=.12,p=.4,note="three people breathe"); fx("breath-scared",A+1.28,.09,take=1,sl=(3.25,.42),r=.88,on=False,i_=.05,o=.12,p=.2,note="they breathe"); fx("s2-scared",A+1.75,.09,take=0,on=False,o=.1,p=.5,note="Mateo"); fx("selkie/straw-1",O-.32,.13,sl=(1.6,.3),r=1.2,on=False,o=.12,p=.55,note="three pairs of feet pull back")
for k in range(3): fx("rock-scrape",O+.03*k,.22-.04*k,sl=(.15+.2*k,.55),r=.66+.06*k,rev=True,on=False,i_=.05,o=.10,p=.5-.3*k,b="wolf",note="they slide out, over the wood")
fx("selkie/straw-1",O+.05,.17,sl=(.9,.5),on=False,i_=.02,o=.15,p=.2,b="wolf",note="straw goes with them"); fx("breath-scared",C["lightGrow"]-.34,.075,take=0,sl=(.33,.45),r=.88,on=False,i_=.06,o=.18,note="Bruno breathes again")
# ==== 21-22 a morning; one bird; a voice; ONE klack
G=C["lightGrow"]; hiss(G,C["moon"],.017,"the SAME lantern hiss, very low, under the 'morning'",1.2,.01); wire(G+.16,.036,.32,.35,note="barely there: the light hangs on a wire"); wire(e("L22")+.22,.034,.32,.35,note="barely there, again")
def bird(t,g,s,d,p=.55): fx("lb/birds-plata",t,g,sl=(s,d),lo=1700,on=False,i_=.05,o=.12,p=p,note="ONE bird (hornero, Buenos Aires Province)")
bird(G+.62,.10,5.02,.75); bird(S["22a"]-.50,.085,5.02,.75,.6); bird(we("L23",0)+.02,.06,5.02,.45,.6)
fx("selkie/straw-1",S["21a"]+.75,.06,sl=(.2,.5),on=False,i_=.05,o=.2,note="a toe in the light"); fx("sigh-man",C["headSinks"]-.05,.085,take=1,sl=(1.5,.8),on=False,i_=.05,o=.35,p=-.15,note="Bruno lets go of his breath"); fx("bb-cloth",C["headSinks"]+.02,.09,take=2,sl=(0,.5),note="his head on her shoulder")
fx("sob-woman",we("L23",0)+.08,.10,take=0,sl=(2.55,.32),on=False,i_=.04,o=.12,p=-.1,note="Mama laughs and cries"); fx("sob-woman",e("L23")+.03,.085,take=0,sl=(5.15,.42),on=False,i_=.04,o=.15,p=-.1,note="laughs and cries"); fx("s2-skirt",C["laughCry"]+.35,.10,take=3,note="she gets up")
lamp(C["hand"],.085,.64,0,1,"her hand on the key"); grind(C["klack5"]-.48,.20,0,.42); bolt(C["klack5"],1,"22b",True)          # and NOTHING where the second one belongs
# ==== 23-24 night. A wire; a breath; a voice; a puff
fx("bb-cloth",C["toCrack"],.09,take=1,sl=(0,.35),note="Mateo at the crack"); M=C["moon"]; air("wind-grass",M,C["clawsSeen"]+.15,.036,0,i_=.004,o=.15,hi=1800,skip=6,note="the night outside, nothing else")
fx("dog-bark-far",M+.55,.040,take=0,sl=(2.9,.55),hi=1800,on=False,i_=.02,o=.25,p=-.5,note="one dog, very far")
Q=C["clawsSeen"]; wire(Q+.03,.085,note="no hit: only the lantern's wire"); hiss(Q-.01,C["lightOut"],.026,"the lantern, very near",.03,.02); fx("selkie/breath-in",Q+.22,.13,sl=(0,.32),r=.75,on=False,i_=.10,o=.12,b="wolf",note="a breath in, very near, before it speaks"); wire(we("L25",0)+.12,.040,.24,.25)
# the last turn: exactly the sound that comes before every KLACK, slower and very quiet. And no bolt.
J0=C["lastTurn"]; LO=C["lightOut"]; fx("lock-turn",J0+.03,.125,take=0,sl=(KS[2],(LO-J0-.05)*.72),r=.72,on=False,i_=.05,o=.02,note="HER HAND BEGINS TO TURN: the lower bolt's key, slower"); fx("metal-scrape",J0+.10,.025,take=2,sl=(.05,.30),r=.60,on=False,i_=.08,o=.10,note="iron on iron under it"); fx("metal-scrape",J0+.52,.030,take=0,sl=(.05,.28),r=.62,on=False,i_=.08,o=.03,note="it goes on"); #; tiny(J0+.70,.05,.8,2,0,"a tooth of the lock")
# no bolt here
fx("blow-out",C["lightOut"],.17,take=2,sl=(0,.36),on=False,i_=.01,o=.08,hi=3500,p=.2,note="a small puff: the light is out")
# ==== MUSIC: built from the clock by sound/score.py
sp_=importlib.util.spec_from_file_location("score",f"{D}/sound/score.py"); sc=importlib.util.module_from_spec(sp_); sp_.loader.exec_module(sc)
for k,x in sc.build(TM).items(): B[k]+=x[:,:N]*dict(folk=.66,held=.75,orch=.92)[k]
B["orch"]*=1-.35*seg(S["10m"],S["10m"]+.01,.01); B["folk"]*=1+.25*seg(C["lightGrow"]-.1,C["moon"]+.1); BIG=seg(S["15"]-.02,C["klack4"]+.02,.05); B["orch"]*=(1+.8*(1-BIG)*(1-seg(C["snap"]-.02,S["13a"],.02)))*(1+.55*BIG); B["wolf"]*=1+.25*BIG; B["sfx"]*=1+.2*BIG                  # the quiet low strings come forward; the big ones stay where they are
for k,g in dict(sfx=1.4,wolf=1.4,air=1.5).items(): B[k]*=g
# ==== VOICES
def room(x,sec,g,hi,seed=3): return echo(x,sec,g,hi,seed)
H1_=we("L03",10); WOOD=dict(L09=(3000,.60),L10=(3000,.60),L12=(3000,.60),L14=(3000,.62),L19=(3000,.62)); GAIN=dict(L02=1.,L08=1.,L16=-1.,L17=.5,L18=2.,L19=3.5,L20=1.,L25=1.); act=np.zeros(N)
for k,q in L.items():
    x=band(load(f"{VO}/{k}.wav"),70); n0=len(x)
    if k in WOOD: hi,ai=WOOD[k]; x=echo(wood(x,hi,ai),.14,.16,1800)[:n0+int(.06*SR)]; k=="L12" and x.__iadd__((np.pad(echo(band(load(f"{VO}/{k}.wav"),90,8500),.09,.07,3000),(0,SR))[:len(x)]*.92-x)*np.clip((Z["10m"]-q["at"]-np.arange(len(x))/SR)/.02,0,1))                # through the door from close below: a little dull, a small room, all its consonants
    elif k in ("L23","L25"): x=echo(band(x,130,9000),.08,.06,2500)[:n0+int(.05*SR)]                 # outside, mouth at the gap: dry, near, sweet
    elif k in ("L20","L22"): x=echo(x,.32,.13,3200)[:n0+int(.20*SR)]                          # in the barn with us
    elif k in ("L15","L16"): x=echo(x,.22,.09,3000)[:n0+int(.12*SR)]                                # in the house
    if k in ("L02","L08","L16"): x=x+.45*band(x,2200,7500)                                                # weak takes: more air round the consonants
    g=.172/vrms(x)*10**(GAIN.get(k,0)/20)
    if k=="L03": x*=1+.22*np.clip((np.arange(len(x))/SR+q["at"]-H-.04)/.05,0,1)                   # the storyteller stands up against the growl
    put("vox",x*g,q["at"]); n=int(.02*SR); v=np.sqrt(np.convolve((x*g)**2,np.ones(n)/n,"same")); on=(v>.012).astype(float); i=int(q["at"]*SR); act[i:i+len(on)]=np.maximum(act[i:i+len(on)],on[:N-i])
def smooth(on,pre,post,r):                                                                    # opens `pre` before a word, closes `post` after it
    n=N//48; o=on[:n*48].reshape(n,48).max(1); w=int((pre+post)*1000); c=np.convolve(o,np.ones(w),"full")[int(pre*1000):][:n]>0; k=np.hanning(int(r*1000)+2); c=np.convolve(c.astype(float),k/k.sum(),"same"); return np.interp(np.arange(N)/48,np.arange(n),c)
sp=smooth(act,.10,.16,.14); sp*=1-.85*seg(H-.02,H+.09,.02); sp*=1-seg(H1_+.03,C["slam"]+1,.05); D_=dict(orch=.45,folk=.42,held=.55,air=.55,sfx=.60,wolf=.60,iron=.85)
R={k:B[k]*(1-(1-g)*sp) for k,g in D_.items()}
ROOM=load(src("wind-chimney",1)[0]); ROOM=band(ROOM[SR:],60,420); ROOM=np.concatenate([ROOM,ROOM[::-1]]); ROOM=np.tile(ROOM,int(N/len(ROOM))+1)[:N]; ROOM*=10**(-62/20)/np.sqrt(np.mean(ROOM**2)); LOG.append((0.,"wind-chimney-02, dull",-62,"room","a breath of room under everything, also under the silences"))
for k in ("sfx","wolf","iron"): R[k]=np.where(np.abs(R[k])>.5,np.sign(R[k])*(.5+.35*np.tanh((np.abs(R[k])-.5)/.35)),R[k])*(1.5 if k=="iron" else 1)
dip=lambda p,q,g,r=.03: 1-(1-g)*seg(p,q,r)
for t in U: R["orch"]*=dip(t-.09,t+.10,.20); R["sfx"]*=dip(t-.09,t+.10,.45)                          # each joint gets a hole of its own in the orchestra
for t in (K1,K2): R["orch"]*=dip(t-.05,t+.24,.38)
for t in [C["keyIn"],C["klack3"],*C["crackFrame"],C["tear"],*C["clawOpen"]]: R["orch"]*=dip(t-.03,t+.14,.50)
R["orch"]*=dip(SS+.05,SD-.02,.62); R["wolf"]*=1-seg(C["slam"]-.001,S["4a"],.004)                                       # the slam cuts it off dead
# REAL SILENCES: only the breath of room stays
SIL=[(H0,H-.012,"3w before the face, under the voice"),(HOLE,C["armOut"]-.025,"9a4 before the arm"),(MID+.0,C["fingers"]-.03,"7 after 'Midnight.'"),(GO+.04,C["snap"]-.11,"12 before the ropes snap"),(HU+.05,G-.37,"20 after 'Then it stopped.'"),(C["klack5"]+.42,S["23a"]-.02,"22b where the second KLACK belongs"),(C["lightOut"]+.28,END,"24 after the light")]
for p,q,w in SIL:
    for k in R:
        if not (k=="air" and w[:3]=="22b"): R[k]*=1-seg(p,q,.012)                               # in the hole of 22b only the lantern's hiss goes on
R["room"]=np.stack([ROOM,ROOM])
kw=lambda x: band(x,90)+.55*band(x,1700)                                                       # a K-weighting near enough for a margin
r4=lambda x: band(band(x,1000),0,4000); ph=lambda x: band(band(x,300,0,4),0,3400,4)             # 1-4 kHz: consonants; the phone band 300-3400 Hz
lev=lambda x,p,q: 10*np.log10(np.mean(x[...,int(p*SR):int(q*SR)]**2)+1e-10)
PC=[]                                                                                          # (line, from, to): a line with a hole in it is measured piece by piece
for k,q in L.items():
    w=q["words"]; p0=q["at"]
    for u,v in zip(w,w[1:]):
        if v[1]-u[2]>.28: PC.append((k,p0,u[2]+.05)); p0=v[1]-.03
    PC+=[(k,p0,H-.03),(k,H+.08,H1_+.03)] if k=="L03" else [(k,p0,q["voEnd"])]                  # the word before the face, the words over the growl
IR=R.pop("iron"); spi=sp*(1-.75*seg(K1-.01,K1+.08,.01)); IR=.85*IR-.85*spi*(.36*band(IR,900,4500)+.26*IR)                              # KLACK under a word: it keeps its blow and its click, only the band of the consonants steps back
rest=sum(R.values()); BANDS=[(kw,7.2),(ph,7.2),(r4,6.8)]; V_=[f(B["vox"].mean(0)) for f,_ in BANDS]; MORE=dict(L02=3.5,L12=6.,L19=2.5); trim=np.ones(N); wide=np.ones(N); MIDB=band(rest,350,4500); W=lambda p: .03 if abs(p-H-.08)<.001 else .14                     # 3w: the blow itself stays whole
for n_ in range(5):                                                                            # every line >= 6.5 dB over the rest in every band: where it isn't, the MIDDLE of the rest steps back (the lows and the air stay, so nothing pumps); only if that isn't enough, all of it
    now=(rest-MIDB*(1-trim))*wide; Q_=[f(now.mean(0)) for f,_ in BANDS]; more=np.ones(N); mw=np.ones(N)
    for k,p,q in PC:
        d=[lev(v,p,q)-lev(r,p,q)-w-MORE.get(k,0) for v,r,(_f,w) in zip(V_,Q_,BANDS)]
        if min(d[1:])<0: more=np.minimum(more,1-(1-10**(max(min(d[1:]),-5)/20))*seg(p-W(p),q+W(p),W(p)))
        if d[0]<0 and n_>1: mw=np.minimum(mw,1-(1-10**(max(d[0],-4)/20))*seg(p-W(p),q+W(p),W(p)))
    trim*=more; wide*=mw
rest=(rest-MIDB*(1-trim))*wide+IR; R["iron"]=IR; mix=rest+B["vox"]; f=int(.004*SR); z=int(END*SR); mix[:,z:]=0; mix[:,z-f:z]*=np.linspace(1,0,f)
# ---- master: -14 LUFS, true peak <= -1.5 dB
os.makedirs(os.path.dirname(OUT) or ".",exist_ok=True); raw=OUT+".f32"; mix/=np.abs(mix).max()/.9; mix.T.astype(np.float32).tofile(raw)
inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",raw]
def meas(args): s=subprocess.run(args+["-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr.rsplit("Summary",1)[1]; return float(s.split("I:")[1].split("LUFS")[0]),float(s.split("Peak:")[1].split("dBFS")[0]),float(s.split("LRA:")[1].split("LU")[0])
gain=-14-meas(inp)[0]
for _ in range(5):
    subprocess.run(inp+["-v","error","-af",f"volume={gain:.3f}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=70:level=false,aresample={SR}","-ar",str(SR),"-ac","2","-c:a","pcm_s16le","-fflags","+bitexact","-flags:a","+bitexact",OUT],check=True)
    I,TP,LRA=meas(["ffmpeg","-hide_banner","-i",OUT])
    if abs(I+14)<.08: break
    gain+=-14-I
os.remove(raw); full=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",OUT,"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).T.astype(float)
# ---- what a deaf mixer can check
Q_=[f(rest.mean(0)) for f,_ in BANDS]; out=[(k,L[k]["who"],*[round(float(lev(v,p,q)-lev(r,p,q)),1) for v,r in zip(V_,Q_)],round(float(20*np.log10(trim[int((p+q)/2*SR)]*wide[int((p+q)/2*SR)])),1),round(p,2),round(q,2)) for k,p,q in PC]
P=lambda p,q: round(float(lev(full,p,q)),1); G_=P(a("L08"),e("L08"))-float(lev(B["vox"],a("L08"),e("L08"))); worst=min(out,key=lambda o:min(o[2:5])); sil=[(w,round(p,2),round(q,2),P(p_,q_) if (p_:=max([p]+[e(k)+.06 for k in L if a(k)<=p+.05])+.03)<(q_:=min(q,END)-.02) else round(float(lev(rest,p+.02,q-.02)+G_),1)) for p,q,w in SIL]; vl={k:P(q["at"],q["voEnd"]) for k,q in L.items()}
print(f"LUFS {I} true peak {TP} LRA {LRA} length {full.shape[1]/SR:.4f} (timing {DUR}) master gain {gain:.1f}"); print("line margins (all / phone band / 1-4 kHz / trim):"," ".join(f"{o[0]}:{o[2]}/{o[3]}/{o[4]}/{o[5]}" for o in out)); print("worst",worst)
print("level of each line:",vl); print("per shot:"," ".join(f"{s['shot']}:{P(s['t0'],min(s['t1'],END))}" for s in TM["shots"]))
print("3w: before the face",round(float(lev(rest,H0+.02,H-.02)+G_),1),"the face",P(H,H+.12),"growl",P(X_:=C["slam"]-.15,X_+.14),"SLAM",P(C["slam"],C["slam"]+.12),"between slam and key",P(C["slam"]+.10,C["klack1"]-.23)); kl=[(k,P(C[k],C[k]+.12)) for k in ("klack1","klack2","klackO1","klackO2","klack3","klack4","klack5")]; print("klack",kl); print("joints of 15",[P(t,t+.08) for t in U],"before each",[P(t-.05,t-.01) for t in U]); print("silences",sil)
near=lambda t,w=.35: any(abs(q[0]-t)<=w for q in LOG); miss=[(k,round(t,2)) for k,v in C.items() for t in (v if isinstance(v,list) else [v]) if not near(t)]; print("cues with no effect within .35 s:",miss)
json.dump(dict(sounds=sorted(LOG,key=lambda q:q[0]),lines=out,lufs=I,tp=TP),open(OUT.replace(".wav","-cues.json"),"w"),indent=0)
if "--stems" in sys.argv:
    for k,x in list(R.items())+[("vox",B["vox"])]: (x if k in ("vox","iron") else (x-band(x,350,4500)*(1-trim))*wide).T.astype(np.float32).tofile(OUT.replace(".wav",f"-stem-{k}.f32"))
# ---- fix/MIX-NOTES.md: the head and the ear list by hand (sound/notes-head.md), the tables from this run
if OUT=="out/l2/mix.wav" and os.path.exists(f"{D}/sound/notes-head.md"):
    AI=lambda n: " [AI]" if (n.split(" ")[0].rsplit("-",1)[0] in SH and "/ai/" in SH[n.split(" ")[0].rsplit("-",1)[0]]["takes"][0]["file"]) else ""
    M_=[open(f"{D}/sound/notes-head.md").read().replace("{LUFS}",f"{I}").replace("{TP}",f"{TP}").replace("{LEN}",f"{DUR}").replace("{WORST}",f"{worst[0]}, {min(worst[2:5])} dB").rstrip(),"\n\n## Silences (only the breath of room stays; dB in the finished file)\n| where | from | to | level |\n|---|---|---|---|"]
    M_+=[f"| {w} | {p} | {q} | {x} |" for w,p,q,x in sil]; M_+=["\n## Voice over the rest, dB (goal 6 or more; a line with a pause is measured piece by piece)\nall = K-weighted; phone = 300-3400 Hz; 1-4 = 1-4 kHz, the consonants; trim = how far the rest was pulled down for this line on top of the normal ducking.\n| line | voice | from | all | phone | 1-4 | trim |\n|---|---|---|---|---|---|---|"]+[f"| {o[0]} | {o[1]} | {o[6]} | {o[2]} | {o[3]} | {o[4]} | {o[5]} |" for o in out]
    M_+=["\n## Sound list\nTime in s. Level before ducking: 0 dB = about as loud as a spoken line; beds: average level. [AI] = a generated sound of the shelf, all others are recordings. The music has no rows: its notes are in `sound/score.py`."]
    for s in TM["shots"]:
        M_.append(f"\n**{s['shot']}** ({s['t0']:.2f}-{s['t1']:.2f}, {s['view']})"); M_+=[f"- {t:.2f} | {n}{AI(n)} | {g_} dB | {nt}" for t,n,g_,b_,nt in sorted(LOG,key=lambda q:q[0]) if s["t0"]<=t<s["t1"] or (s is TM["shots"][0] and t<0)]
    open(f"{D}/fix/MIX-NOTES.md","w").write("\n".join(M_)+"\n")
