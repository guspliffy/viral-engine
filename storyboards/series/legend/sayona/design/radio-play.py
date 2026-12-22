#!/usr/bin/env python3
"""La Sayona listening version (T1 sketch, 22 Dec 2026; locked opening = hook 2): voices + the song in four stems + a few real sounds, no pictures.
python3 radio-play.py <vo dir> <stems dir> <repo> <out.wav>   -> also writes timing-draft.json (line, lie and cue times) for the build."""
import sys, json, subprocess, os
import numpy as np
from scipy.signal import butter, sosfilt
VO, ST, REPO, OUT = sys.argv[1:5]; SR = 48000
def load(p, skip=0, dur=None, af=None):
    a = ["ffmpeg","-v","error"] + (["-ss",str(skip)] if skip else []) + ["-i",p] + (["-t",str(dur)] if dur else []) + (["-af",af] if af else []) + ["-ac","1","-ar",str(SR),"-f","f32le","-"]
    return np.frombuffer(subprocess.run(a,capture_output=True,check=True).stdout,np.float32).copy()
def fade(x,i=.005,o=.03):
    n=int(i*SR); m=int(o*SR); x=x.copy()
    if n and len(x)>n: x[:n]*=np.linspace(0,1,n)
    if m and len(x)>m: x[-m:]*=np.linspace(1,0,m)
    return x
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],"band",fs=SR,output="sos"),x)
rms=lambda x: float(np.sqrt(np.mean(x[np.abs(x)>.01]**2)+1e-12)) if np.any(np.abs(x)>.01) else 1
# ---- order of the film: (line, pause before it) or (mark, seconds)
SEQ=[("m:start",.35),("L03",0),("m:ask",.3),("L01",0),("m:ring",.25),("L02",0),("m:lie1",1.75),("L04",0),("m:under",.4),("L05",.25),("m:turn",.55),("L06",0),("m:lie2",.95),("L07",.7),("m:shh",.5),("L08",.35),
("m:kiss",2.1),("m:phone",1.7),("L09",.25),("L10",.4),("m:lie3",1.0),("m:fog",2.0),("L11",.1),("m:smile",.8),("L12",.2),("L13",.7),("m:lie4",1.0),("m:tear",2.4),("m:sees",1.1),("m:hit",1.3),("m:brake",2.7),
("L14",0),("L15",.35),("m:true1",.9),("L16",.25),("m:true2",.7),("m:calm",.9),("L17",.2),("L18",.8),("m:wait",1.3),("L19",0),("m:jaw",1.3),("L20",.2),("m:saw",.7),("L21",.2),("m:harp",.7),("m:gone",2.0),("L22",0),
("m:lid",1.5),("L23",.1),("m:door",1.3),("L24",.4),("m:kitchen",2.4),("m:pot",1.5),("L25",0),("m:no",1.6),("L26",.5),("m:end",1.0)]
SPREAD={"L16":.5,"L19":.6,"L21":.55}; SENT={}
V={}; T={}; M={}; t=0
for k,g in SEQ:
    if k.startswith("m:"): M[k[2:]]=t; t+=g; continue
    t+=g; x=load(f"{VO}/{k}.wav")
    h=int(.02*SR); en=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1)); x=x[:min(len(x),(int(np.nonzero(en>.004)[0][-1])+1)*h+int(.08*SR))]   # drop the silent tail, never a sound
    if k in SPREAD:                             # longer pauses between the sentences, cut only in the quietest point
        w=json.load(open(f"{VO}/{k}.words.json")); st=[i for i in range(1,len(w)) if w[i-1][0][-1] in ".!?" ]; parts=[]; c0=0
        for i in st:
            a,b=int(max(0,w[i-1][2]-.1)*SR),int((w[i][1]+.12)*SR); n=int(.02*SR); q=np.convolve(x[a:b]**2,np.ones(n)/n,"same"); c=a+int(np.argmin(q)); parts.append(fade(x[c0:c],.002,.004)); c0=c
        parts.append(fade(x[c0:],.002,.004)); y=[]; pos=0; SENT[k]=[]
        for j,pp in enumerate(parts):
            h=int(.02*SR); ee=np.sqrt((pp[:len(pp)//h*h].reshape(-1,h)**2).mean(1)); last=(int(np.nonzero(ee>.012)[0][-1])+1)*h if (ee>.012).any() else len(pp)
            SENT[k].append(t+(pos+last)/SR); y+= [pp]+([np.zeros(int(SPREAD[k]*SR))] if j<len(parts)-1 else []); pos+=len(pp)+(int(SPREAD[k]*SR) if j<len(parts)-1 else 0)
        x=np.concatenate(y)
    V[k]=x; T[k]=(t,t+len(x)/SR); t+=len(x)/SR
END=T["L26"][1]+1.0; N=int((END+.2)*SR); mix=np.zeros(N)
def put(x,at,g=1.0):
    i=int(max(0,at)*SR); n=min(len(x),N-i)
    if n>0: mix[i:i+n]+=x[:n]*g
words={k:json.load(open(f"{VO}/{k}.words.json")) for k in ("L19","L21") if os.path.exists(f"{VO}/{k}.words.json")}
def ends(k,names):
    if len(SENT.get(k,[]))==len(names): return SENT[k]
    return _ends(k,names)
def _ends(k,names):   # end time of each sentence inside a line, from its word times
    w=words.get(k); w=w.get("words",w) if isinstance(w,dict) else w; out=[]
    if w:
        for nm in names:
            c=[x for x in w if nm in str(x[0]).lower()]
            if c: out.append(T[k][0]+float(c[-1][2]))
    if len(out)<len(names): d=T[k][1]-T[k][0]; out=[T[k][0]+d*(i+1)/len(names) for i in range(len(names))]
    return out
L19=ends("L19",["work","night","swear"]); L21=ends("L21",["woman","her","both"])
# ---- the song: who plays when (seconds of the film)
stems={s:load(f"{ST}/{s}.wav") for s in ("harp","maracas","cuatro","bass")}
G={"harp":.62,"maracas":.5,"cuatro":.40,"bass":.55}
for s in stems: stems[s]*=G[s]*.2/rms(stems[s])
e=lambda k:T[k][1]
ON={"harp":[(0,e("L02")-.05),(L21[2]+.25,END-1.0)],
    "maracas":[(0,e("L06")),(M["gone"]+.2,END-1.0)],
    "cuatro":[(0,e("L10")),(e("L16"),L19[0]),(L21[1]+.1,END-1.0)],
    "bass":[(0,e("L13")),(e("L15"),L19[1]),(L21[0]+.1,END-1.0)]}
GAPS=[e("L02"),e("L06"),e("L10")]               # after each lie 0.3 s without any song
tt=np.arange(N)/SR; sp=np.zeros(N)
for a,b in T.values(): sp[int(max(0,a-.08)*SR):int((b+.1)*SR)]=1
k=int(.12*SR); sp=np.convolve(sp,np.ones(k)/k,"same"); song=np.zeros(N)
START=.0; HOLD=[(M["wait"]-.2,M["wait"]+1.2)]
for s,x in stems.items():
    g=np.zeros(N)
    for a,b in ON[s]: g[int(a*SR):int(b*SR)]=1
    for a in GAPS: g[int(a*SR):int((a+.3)*SR)]=0
    n=int(.012*SR); g=np.convolve(g,np.ones(n)/n,"same")
    rep=np.tile(x[:int(16*3*60/104*4*SR)],3)[:N]; song+=rep*g
radio=np.tanh(bp(song,260,4200)*2.6)*.42; room=bp(song,90,9000)*.95
w=np.clip((tt-M["harp"])/2.5,0,1); home=np.clip((tt-M["door"])/.4,0,1)*np.clip((M["kitchen"]-tt)/.25,0,1)
far=bp(song,300,2200)*.55
bed=radio*(1-w)+room*w; bed=bed*(1-home)+far*home
bed*=(.95-.50*np.clip(sp,0,1)); mix+=bed
# ---- real sounds + orchestra from the library
A=lambda p:f"{REPO}/assets/{p}"
def lib(i,kind="sfx",take=0):
    man=json.loads(open(A(f"{kind}/ai/manifest.json")).read().replace("NaN","null"))["sounds"]
    m=next((x for x in man if x["id"]==i),None)
    return None if not m else A(f"{kind}/ai/{m['files'][take%len(m['files'])]}")
missing=[]
def fx(i,at,g=.6,kind="sfx",skip=0,dur=None,o=.1,af=None,i_=.005):
    p=lib(i,kind)
    if not p or not os.path.exists(p): missing.append(i); return
    x=load(p,skip,None,af)
    if i_<.1:                                   # start on the hit: library files often have a quiet lead-in
        n=int(.01*SR); env=np.sqrt(np.convolve(x**2,np.ones(n)/n,"same")); x=x[max(0,int(np.argmax(env>.3*env.max()))-int(.012*SR)):]
    x=fade(x[:int(dur*SR)] if dur else x,i_,o); put(x*(.16/rms(x)),at,g)
def tooth(at,g=.8): fx("yo-ice-creak",at,g,dur=.55,o=.2,af="asetrate=48000*1.35,aresample=48000")
fx("hs-tyres",0,.10,dur=5.2,o=.4)
for i in range(1,12):
    if i*4.8<M["brake"]+1: fx("hs-tyres",i*4.8,.10,dur=5.2,o=.4,i_=.4)
fx("coin-jar",T["L02"][0]-.12,.55,af="highpass=900")
for c in ("lie1","lie2","lie3","lie4"): tooth(M[c]+.3)
fx("wa-mailbox",M["turn"]+.05,.35,dur=.5,af="asetrate=48000*1.5,aresample=48000")
fx("cl-buzz",M["phone"]+.1,.55); 
fx("dr-cloth-rasp",M["fog"]+.9,.8); fx("dr-cloth-rasp",M["fog"]+1.25,.7)
fx("wa-mailbox",M["tear"]+1.4,.45,dur=.5,af="asetrate=48000*1.5,aresample=48000")
fx("wl-hit",M["hit"],1.0,"music",dur=3.6,o=.8); fx("wl-chase",M["brake"]+.1,.75,"music",dur=2.6,o=.06,i_=.3)
fx("hs-crickets",M["calm"],.18,dur=8,o=1,i_=.5)
tooth(e("L15")+.1,.55); tooth(e("L16")+.05,.55)
for c in L19: tooth(c+.03,1.0)
fx("bb-torch",L19[2]+.16,.7,dur=.25)
fx("sd-fire",M["jaw"],.8,"music",skip=1.0,dur=L21[0]-M["jaw"]+.2,o=.5,i_=.25)
fx("ks-cloth-rip",M["saw"]-.4,.55); fx("ks-cloth-rip",L21[0]+.1,.4)
fx("dr-wind",M["gone"]-.6,.16,dur=6,o=1,i_=.8)
fx("wa-mailbox",M["lid"]+.6,.45,dur=.5)
fx("dr-latch",M["door"]+.1,.5) if lib("dr-latch") else fx("bs-latch",M["door"]+.1,.5,skip=.23)
tooth(END-.62,1.0)
# ---- voices last
for kx,x in V.items(): put(x*(.15/rms(x)),T[kx][0],1.0)
mix[int(END*SR):]=0; mix=mix/max(1e-9,np.max(np.abs(mix)))*.95
raw=OUT.replace(".wav",".raw.f32"); mix.astype(np.float32).tofile(raw)
inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","1","-i",raw]
m=subprocess.run(inp+["-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr; I=float(m.rsplit("I:",1)[1].split("LUFS")[0])
subprocess.run(inp+["-v","error","-af",f"volume={-14.5-I:.2f}dB,alimiter=limit=0.72:attack=3:release=60:level=false","-ar",str(SR),OUT],check=True); os.remove(raw)
json.dump({"end":round(END,2),"lines":{a:[round(b[0],2),round(b[1],2)] for a,b in T.items()},"marks":{a:round(b,2) for a,b in M.items()},"L19_sentences":[round(x,2) for x in L19],"L21_sentences":[round(x,2) for x in L21],
 "song_on":{a:[[round(p,2),round(q,2)] for p,q in b] for a,b in ON.items()}},open(os.path.join(os.path.dirname(OUT),"timing-draft.json"),"w"),indent=1)
z=mix; P=lambda a,b: round(20*np.log10(np.sqrt(np.mean(z[int(a*SR):int(b*SR)]**2))+1e-9),1)
print("levels dB: song alone 0-.35",P(0,.35),"| after lie1",P(M["lie1"]+.35,M["lie1"]+.9),"| lie2",P(M["lie2"]+.35,M["lie2"]+.9),"| lie3",P(M["lie3"]+.5,M["fog"]+.8),"| silence",P(M["tear"],M["tear"]+1.3),"| hit",P(M["hit"],M["hit"]+.8),"| brake",P(M["brake"]+.5,M["brake"]+2.5),"| gone",P(M["gone"],M["gone"]+2),"| kitchen",P(M["kitchen"],M["kitchen"]+1.2),"| last",P(END-.95,END-.65))
print("end",round(END,2),"posted at 1.08x",round(END/1.08,2),"missing",missing,"L19",L19,"L21",L21)
