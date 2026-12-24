#!/usr/bin/env python3
"""Was it like this? (the Noppera-bo): the whole sound of the film (24 Dec 2026), after betobeto-mix.py.
  python3 CLIP/noppera-mix.py [out/nb/mix.wav]      numpy + ffmpeg, repo root, after make-timing.py. ~1 min.
Writes OUT (1x board clock, length = timing.json end), stems mix-vo/-fx/-music.wav next to it, mix-report.txt, mix-cues.json.
ONLY REAL RECORDINGS: SRC (freesound, cut into assets/sfx/noppera/), assets/sfx/real + selkie (CC0), the orchestra = single
notes of VSCO 2 CE (CC0, assets/sfx/noppera/notes/), the koto and shamisen = real players (SRC). No generated sound, no synth.
WHO IS WHAT. Glass chime (furin, one recording) = they are here: 5b 7 14 18 27, alone in the black. Clappers = somebody could
help: 17 outside, 30a they fall. Haru's voice: L25 / L48 / L248 behind closed skin = muff(). HARU'S TUNE = 7 koto notes
A Bb D | A G Eb D (TUNE): 7 the first three, 16 whole, 19 wrong, 21 a lullaby that stops, 25 broken, 29 whole + slow, 31-32
borrowed by the couple, the last note never comes. Shamisen = haste: 4-5, 14-15, 30b. Low strings = the thing. Brass only in 10.
SILENCES: 9 (all but the hand and one drop), 20a, 22, under L13, under L30.
--raw: sources and notes come from the downloads (out/nb/src/fs, out/nb/inst) and are written to assets/sfx/noppera/ again."""
import sys, json, subprocess, os, re, glob
import numpy as np
D="storyboards/series/legend/noppera"; ar=[x for x in sys.argv[1:] if x[:2]!="--"]; OUT=ar[0] if ar else "out/nb/mix.wav"; VO="out/nb/vo"; SR=48000; RAW="--raw" in sys.argv
AS="assets/sfx/noppera"; FS="out/nb/src/fs"; os.makedirs(AS+"/notes",exist_ok=True); os.makedirs(os.path.dirname(OUT) or ".",exist_ok=True)
TM=json.load(open(f"{D}/timing.json")); C=TM["cues"]; L=TM["lines"]; END=C["black"]; DUR=TM["end"]; N=int(round(DUR*SR)); S={s["shot"]:s["t0"] for s in TM["shots"]}; Z={s["shot"]:s["t1"] for s in TM["shots"]}
a=lambda k:L[k]["at"]; e=lambda k:L[k]["voEnd"]; wd=lambda k,i,j=1:L[k]["words"][i][j]
# ---- sources: name -> freesound id, title, author, licence, cuts {take: (start, seconds)}
SRC={
"furin":(501168,"Furin japanese wind chime","ayustat2001","CC0",[(.425,3.85)]),
"koto":(365242,"Japan_Koto_Improv_Amateur_Session_3","RutgerMuller","CC0",[(214.17,3.45),(193.87,2.5),(301.80,3.95),(285.26,.88),(25.82,.99),(21.47,.95),(297.54,.77),(47.66,3.1),(46.11,1.54),(32.95,1.31),(218.41,.71),(66.20,1.37),(154.04,.63),(30.78,.91),(44.02,.82),(300.07,.86),(281.75,3.5)]),
"kotohit":(175672,"Koto Hit","Mondschein90","CC0",[(.21,3.4)]),
"sham":(195521,"Ueno Shamisen - Japan (a street player)","RTB45","CC BY 4.0",[(66.0,9.0),(144.0,12.0),(234.0,8.2),(36.0,8.0)]),
"shamnote":(365262,"Japan_Shamisen_Amateur_Improv","RutgerMuller","CC0",[(76.63,.76),(239.39,.74),(212.99,.66),(200.84,.55),(151.18,.65)]),
"clave":(792633,"Claves Multi-take","Sadiquecat","CC0",[(2.70,.40),(7.59,.09),(8.31,.45),(5.68,.36),(6.85,.45)]),
"slide":(671259,"Opening and closing paper sliding door 01","miduno","CC BY 4.0",[(1.1,3.4),(6.0,1.9),(8.0,2.4),(13.3,2.4)]),
"slidewood":(874658,"Japanese Wooden Sliding Door with Frosted Glass","KoimeMatsuchiya","CC0",[(2.6,1.7),(12.4,1.7)]),
"rip":(591527,"Cloth Rip Even Long","Rudmer_Rotteveel","CC0",[(0,2.95)]),
"leather":(734598,"Leather - Creak, soft","Vrymaa","CC0",[(.3,2.9),(4.3,2.4),(6.9,1.6),(13.0,2.4),(20.0,4.0)]),
"obi":(141575,"Obi_Creak (a kimono belt)","MHCerberus","CC BY 3.0",[(3.0,3.2),(10.8,2.4),(24.0,2.0)]),
"rope":(145721,"Mooring Rope","Rmutt","CC0",[(33.4,3.4),(55.2,2.0),(38.0,2.6)]),
"woodcreak":(130364,"Slow Creaking","harveyism","CC0",[(.2,2.4),(4.2,3.0),(12.0,2.0)]),
"wring":(518475,"wringing wet cloth into water","phonoflora","CC0",[(.3,5.2),(5.5,3.0)]),
"ragrub":(677290,"wetter_rag_rub","j1987","CC0",[(.3,2.6),(3.2,2.2),(10.4,1.2),(12.0,1.4),(15.6,1.8)]),
"gel":(575333,"squishing gel between hands","breadparticles","CC0",[(18.3,1.8),(20.0,2.6),(22.3,2.4)]),
"cream":(444803,"Putting On Face Cream","CUeckermann","CC BY 3.0",[(.2,1.6),(5.0,1.6)]),
"wetcloth":(846432,"Wet Cloth Hits Slapping","ChristopherJngs","CC0",[(.05,1.0),(1.6,1.2)]),
"tea":(439587,"FOLEY_Pouring tea into glass","WilliamJMeyer","CC0",[(1.8,1.2),(9.6,1.5)]),
"simmer":(730089,"Simmer","TravieDoodle","CC0",[(10.0,12.0)]),
"lap":(318064,"Water_Lapping_River","ceich93","CC0",[(5.0,20.0),(40.0,14.0)]),
"runbreath":(456037,"heavy breathing while running","florianreichelt","CC0",[(1.4,5.0),(25.2,4.0),(40.0,4.0)]),
"guy":(716947,"Guy_RunAndBreath1","vadersfear","CC0",[(0,4.8)]),
"gasp":(729308,"Surprise breath","Tegeirian","CC0",[(1.7,.7),(7.0,.6),(13.7,.6),(16.7,.7),(21.0,.5),(25.7,.55)]),
"papertear":(759323,"Tearing paper - 6","Valerie-Vivegnis","CC0",[(.7,.6),(3.4,2.0),(11.3,1.5),(54.0,1.2),(50.0,.5)]),
"ir":(465296,"Bedroom Impulse Response","Fission9","CC0",[(0,.45)])}
KM=[69.45,69.45,69.45,69.45,67.89,67.94,67.66,63.27,63.45,63.45,63.45,57.63,57.53,50.55,50.55,70.33,74.56]   # measured pitch of the koto cuts
def asset(n,take):
    i,_,_,_,cuts=SRC[n]; p=f"{AS}/{n}-{take+1:02d}.ogg"
    if RAW or not os.path.exists(p):
        q,d=cuts[take]; hp=30 if n in("ir",) else 45
        x=subprocess.run(["ffmpeg","-v","error","-ss",str(q),"-t",str(d),"-i",f"{FS}/{i}.ogg","-af",f"highpass=f={hp}","-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
        x=np.frombuffer(x,np.float32).reshape(-1,2).astype(float); x=x/np.abs(x).max()*.8; f=int(.003*SR); x[:f]*=np.linspace(0,1,f)[:,None]; x[-4*f:]*=np.linspace(1,0,4*f)[:,None]
        subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-ac","2" if n in("sham","lap") else "1","-c:a","libvorbis","-q:a","6",p],input=x.astype(np.float32).tobytes(),check=True)
    return p
# ---- helpers
CACHE={}
def load(p,r=1.,ch=1):
    k=(p,round(r,4),ch)
    if k not in CACHE:
        f=[f"aresample={SR}"]+([f"asetrate={int(SR*r)}",f"aresample={SR}"] if abs(r-1)>1e-4 else [])
        x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-af",",".join(f),"-ac",str(ch),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).astype(float); CACHE[k]=x if ch==1 else x.reshape(-1,2).T
    return CACHE[k].copy()
def fade(x,i=.004,o=.03):
    x=x.copy(); T=x.shape[-1]; n=min(int(i*SR),T); m=min(int(o*SR),T)
    if n: x[...,:n]*=np.linspace(0,1,n)
    if m: x[...,-m:]*=np.linspace(1,0,m)**1.5
    return x
def band(x,lo=0,hi=0,n=2):
    m=x.shape[-1]; f=np.fft.rfftfreq(m,1/SR); g=np.ones(len(f))
    if lo: g/=np.sqrt(1+(lo/np.maximum(f,1e-3))**(2*n))
    if hi: g/=np.sqrt(1+(f/hi)**(2*n))
    return np.fft.irfft(np.fft.rfft(x)*g,m)
def bump(x,fc,q,g): m=x.shape[-1]; f=np.fft.rfftfreq(m,1/SR); return np.fft.irfft(np.fft.rfft(x)*(1+g/(1+(q*(f/fc-fc/np.maximum(f,1)))**2)),m)
def kspec(m):                                                                                 # BS.1770 K-weighting as a curve
    w=np.exp(-2j*np.pi*np.fft.rfftfreq(m,1/SR)/SR); H=lambda b,c: (b[0]+b[1]*w+b[2]*w*w)/(1+c[0]*w+c[1]*w*w)
    return np.abs(H((1.53512485958697,-2.69169618940638,1.19839281085285),(-1.69065929318241,.73248077421585))*H((1,-2,1),(-1.99004745483398,.99007225036621)))
def kw(x): m=x.shape[-1]; return np.fft.irfft(np.fft.rfft(x)*kspec(m),m)
def lufs(x):                                                                                  # gated loudness of a mono line
    y=kw(x); h=int(.1*SR); n=max(1,len(y)//h); p=np.array([np.mean(y[i*h:(i+1)*h+3*h]**2) for i in range(n)]); p=p[p>1e-7]; p=p[p>p.mean()*.1]; return -.691+10*np.log10(p.mean()+1e-12)
def peakrms(x,w=.12):
    x=x if x.ndim==1 else x.mean(0); n=int(w*SR); c=np.cumsum(np.concatenate([[0],x**2])); return float(np.sqrt(max((c[n:]-c[:-n]).max() if len(c)>n else c[-1],1e-12)/n))
tt=np.arange(N)/SR; seg=lambda p,q,r=.02: np.clip((tt-p)/r,0,1)*np.clip((q-tt)/r,0,1)
def pan(x,p=0):
    g=(p+1)*np.pi/4; k=np.array([np.cos(g),np.sin(g)])*1.414; return x*k[:,None] if x.ndim==2 else np.stack([x*k[0],x*k[1]])
B={k:np.zeros((2,N)) for k in ("sfx","key","air","orch","koto","vox","vfx")}; LOG=[]; USED={}
def put(b,x,at,g=1.,p=0):
    i=int(round(at*SR)); x=x[...,max(0,-i):]; i=max(0,i); n=min(x.shape[-1],N-i)
    if n>0: B[b][:,i:i+n]+=pan(x[...,:n]*g,p)
def log(at,name,g,b,note,lic): LOG.append((round(at,2),name,round(20*np.log10(max(g,1e-3)),1),b,note,lic))
_sh=json.load(open("assets/sfx/horror-shelf.json")); SH={s["id"]:s for s in _sh["sounds"]}; SELK="assets/sfx/selkie/"
def src(i,take):
    if i in SRC: return asset(i,take%len(SRC[i][4])),0.,f"{i}-{take%len(SRC[i][4])+1:02d}","freesound %d %s, %s"%(SRC[i][0],SRC[i][2],SRC[i][3])
    if i.startswith("selkie/"): return SELK+i[7:]+".flac",0.,i,"assets/sfx/selkie/SOURCES.md, CC0"
    assert i not in _sh["banned"] and SH[i]["from"] in ("real","cues"), i+" is not a real recording"
    k=take%len(SH[i]["takes"]); t=SH[i]["takes"][k]; return t["file"],t["skip"],f"{i}-{k+1:02d}","assets/sfx/real FSD50K, CC0" if SH[i]["from"]=="real" else "own cue on VSCO 2 / VCSL notes, CC0"
def fx(i,at,g=.5,take=0,sl=None,r=1.,lo=0,hi=0,p=0,i_=.004,o=.08,b="sfx",on=True,rev=False,swell=0,note="",curve=None):
    """sl = (start, seconds) in the recording; on: its first strong attack falls on `at`; g 1 = its loudest 120 ms at -16 dB rms"""
    f,sk,nm,lic=src(i,take); x=load(f,r)
    if sl: x=x[int(sl[0]/r*SR):int((sl[0]+sl[1])/r*SR)]
    elif sk: x=x[int(sk/r*SR):]
    if lo or hi: x=band(x,lo,hi)
    if rev: x=x[::-1].copy()
    d=0
    if on: n=int(.005*SR); v=np.sqrt(np.convolve(x**2,np.ones(n)/n,"same")); d=int(np.argmax(v>.35*v.max()))/SR
    x=fade(x,i_,o)
    if swell: x*=np.linspace(0,1,len(x))**swell
    if curve is not None: x*=curve(np.arange(len(x))/SR)
    x*=.16/peakrms(x); x=np.where(np.abs(x)>.42,np.sign(x)*(.42+.22*np.tanh((np.abs(x)-.42)/.22)),x)      # crackles in a rub or a tear must not click
    put(b,x,at-d,g,p); log(at,nm,g,b,note,lic); return len(x)/SR-d
def air(i,p,q,g,take=0,i_=.4,o=.4,hi=0,lo=0,pn=0,skip=0,r=1.,note=""):                         # a bed, looped with cross-fades
    f,_,nm,lic=src(i,take); x=load(f,r,2); x=x[:,int((skip+.1)*SR):-int(.2*SR)]
    if lo or hi: x=band(x,lo,hi)
    n=int((q-p)*SR); w=int(.5*SR); y=x.copy()
    while y.shape[1]<n: y=np.concatenate([y[:,:-w],y[:,-w:]*np.sqrt(np.linspace(1,0,w))+x[:,:w]*np.sqrt(np.linspace(0,1,w)),x[:,w:]],1)
    y=y[:,:n]; y=y/np.sqrt(np.mean(y**2))*.16; y=np.where(np.abs(y)>.6,np.sign(y)*(.6+.5*np.tanh((np.abs(y)-.6)/.5)),y); put("air",fade(y,i_,o),p,g,pn); log(p,f"{nm} (to {q:.1f})",g,"air",note,lic)
# ---- the orchestra: single recorded notes (VSCO 2 CE, CC0). Strings and brass are named an octave low: +12
PC=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11); mid=lambda n: PC[n[0]]+(n[1]=="#")+12*(int(n[-1])+1)
VS="out/nb/inst/vsco/"; INST={"vcs":("Strings/Cello Section/susvib",r"_([A-G]#?\d)_v(\d)"),"vct":("Strings/Cello Section/trem",r"_([A-G]#?\d)_v(\d)"),"vcp":("Strings/Cello Section/spic",r"_([A-G]#?\d)_v(\d)_RR1"),
"cbs":("Strings/Solo Contrabass/SusNV",r"_([A-G]#?\d)_v(\d)"),"cbt":("Strings/Solo Contrabass/Trem",r"_([A-G]#?\d)_v(\d)"),"vas":("Strings/Viola Section/susvib",r"_([A-G]#?\d)_v(\d)"),"vat":("Strings/Viola Section/trem",r"_([A-G]#?\d)_v(\d)"),
"vns":("Strings/Violin Section/susVib",r"_([A-G]#?\d)_v(\d)"),"vnt":("Strings/Violin Section/Trem",r"_([A-G]#?\d)_v(\d)"),"tub":("Brass/Tuba/sus",r"_([A-G]#?\d)_v(\d)"),"tbn":("Brass/Tenor Trombone/sus",r"_([A-G]#?\d)_v(\d)"),"hrn":("Brass/F Horn/sus",r"_([A-G]#?\d)_v(\d)")}
HITS={"taiko":["VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_%s.wav"%q for q in("ff_1","f_1","mf_1","ff_2")],"sticks":["VSCO 1 Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_%s.wav"%q for q in("fff_1","f_1","f_2","mf_1","mf_2","mp_1")],"bdrum":["VSCO 1 Percussion/drums/bass/bdrum_%s.wav"%q for q in("fff_1","ff_1","mp_1","p_1")],
"gong":["VSCO 1 Percussion/varMetal/Gong/gong_hit_%s.wav"%q for q in("fff","mf","p")],"scrape":["VSCO 1 Percussion/varMetal/Gong/gong_scrape_%d.wav"%q for q in(1,2,3)],"timp":["Percussion/Timpani/Timpani%d_Hit_v3_rr1_Sum.wav"%q for q in(3,1,4)],"timproll":["Percussion/Timpani/Rolls/Timpani3_Roll_v5_rr1_Sum.wav"]}
NOTES={}
IDX=f"{AS}/notes/index.json"
if not RAW and os.path.exists(IDX): NOTES={k:[tuple(q) for q in v] for k,v in json.load(open(IDX)).items()}
else:
    for k,(d,pat) in INST.items():
        for f in sorted(glob.glob(VS+d+"/*.wav")):
            m=re.search(pat,os.path.basename(f))
            if m: NOTES.setdefault(k,[]).append((mid(m[1])+12,int(m[2]),f))
    for k,v in HITS.items(): NOTES[k]=[(0,i,VS+f) for i,f in enumerate(v)]
def nload(p,r,ch=2):
    USED[p]=1; x=load(p,r,ch); m=np.abs(x).max(0); k=max(0,int(np.argmax(m>.06*m.max()))-int(.006*SR)); return x[:,k:]
def nt(inst,n,t,dur,g=.5,att=.04,rel=.25,loud=False,gl=0.,sw=(1,1),p=0,lo=0,hi=0,b="orch",quiet=False):
    """one note: n midi number (60 = middle C) or 'D2'-like; gl = semitones it slides; sw = loudness from start to end"""
    m=mid(n) if isinstance(n,str) else n; c=NOTES[inst]; ls=sorted({q[1] for q in c}); lay=ls[-1] if loud else ls[0]; q=min(c,key=lambda z:(abs(z[0]-m)+(.4 if z[1]!=lay else 0))); r=2**((m-q[0])/12)
    x=nload(q[2],r); M=int(dur*SR); u=np.arange(M)/max(M,1)
    if gl: s=np.cumsum(2**(gl*u/12)); s-=s[0]
    else: s=np.arange(M).astype(float)
    T=x.shape[1]; a0,a1=int(.35*T),int(.8*T)                                                   # longer than the bow: go to and fro inside the steady middle, cross-faded
    if s[-1]>=a1:
        w=int(.25*SR); y=x[:,:a1].copy(); lp=x[:,a0:a1]
        while y.shape[1]<=s[-1]+2: y=np.concatenate([y[:,:-w],y[:,-w:]*np.sqrt(np.linspace(1,0,w))+lp[:,:w]*np.sqrt(np.linspace(0,1,w)),lp[:,w:]],1)
        x=y
    x=np.stack([np.interp(s,np.arange(x.shape[1]),c_) for c_ in x]); x*=.16/max(peakrms(x,.3),1e-6)
    if lo or hi: x=band(x,lo,hi)
    x*=(sw[0]+(sw[1]-sw[0])*u**1.4)*g; put(b,fade(x,att,rel),t,1,p)
def hit(inst,t,g=1.,take=0,r=1.,dur=None,o=.3,p=0,hi=0):
    x=nload(next(q for q in NOTES[inst] if q[1]==take)[2],r); x=x[:,:int(dur*SR)] if dur else x
    if hi: x=band(x,0,hi)
    put("orch",fade(x*.16/peakrms(x),.001,o),t-.006,g,p); log(t,f"VSCO2 {inst} {take+1}",g,"orch","drum" if inst!="gong" else "gong","VSCO 2 CE, CC0")
def chord(inst,ns,t,dur,g,note="",**k):
    for j,n in enumerate(ns): nt(inst,n,t+.012*j,dur,g/len(ns)**.5,p=(j-(len(ns)-1)/2)*.35,**k)
    log(t,f"VSCO2 {inst} "+"-".join(map(str,ns)),g,"orch",note,"VSCO 2 CE, CC0")
# ---- the koto: a real player's single notes, moved onto Haru's tune
def koto(m,t,g=.5,dur=None,bend=0.,p=-.08,hi=0,note="",b="koto",o=None,cut=None):
    """dur also picks a cut that rings long enough; bend = semitones it sinks after the pluck"""
    want=dur or .8; best=min(range(len(KM)),key=lambda k:abs(KM[k]-m)+1.6*max(0,want*.9-SRC["koto"][4][k][1]*2**((KM[k]-m)/12))+(1.5 if k in(2,11,16) else 0)); f=asset("koto",best); r=2**((m-KM[best])/12); x=load(f,r)
    if dur: x=x[:int(dur*SR)]
    if bend: M=len(x); u=np.arange(M)/SR; s=np.cumsum(2**(bend*np.clip((u-.12)/max(M/SR-.2,.1),0,1)**1.3/12)); x=np.interp(s,np.arange(M),x)
    if hi: x=band(x,0,hi)
    x=band(x,60); q=.16/peakrms(x); x=fade(x,.002,o or min(.35,len(x)/SR*.45)); v=int(.35*SR); y=np.concatenate([x,np.zeros(v)])    # the wooden body of the room carries the ring on
    for d,k in ((.031,.22),(.053,.17),(.089,.13),(.137,.09),(.211,.06)): z=int(d*SR); y[z:]+=band(np.concatenate([x,np.zeros(v)]),120,3500)[:-z]*k
    if cut: y=fade(y[:int(cut*SR)],0,.012)
    put(b,y*q,t-.004,g,p); log(t,f"koto-{best+1:02d} -> midi {m:g}"+(f" bends {bend:+g}" if bend else ""),g,b,note,"freesound 365242 RutgerMuller, CC0")
TUNE=[69,70,74,69,67,63,62]                                                                    # A Bb D | A G Eb D
def tune(t0,ts,g,note,idx=range(7),off=0.,durs=None,**k):
    for j,(i,t) in enumerate(zip(idx,ts)): koto(TUNE[i]+off,t0+t,g*(1.08 if i in(2,6) else 1),durs[j] if durs else None,note=note,**k)
def sham(take,p,q,g,skip=0,hi=0,o=.03,i_=.01,r=1.,pn=.1,note="",sw=None):                      # a real fast passage, cut on the beat
    x=load(asset("sham",take),r,2)[:,int(skip/r*SR):]; x=band(x[:,:int((q-p)*SR)],140,hi); x*=.16/peakrms(x,.4)
    if sw: x*=np.interp(np.arange(x.shape[1])/SR,*sw)
    put("koto",fade(x,i_,o),p,g,pn); log(p,f"sham-{take+1:02d} (to {q:.1f})",g,"koto",note,"freesound 195521 RTB45, CC BY 4.0")
def pluck(t,g=.5,k=0,r=1.,p=.1,note="shamisen, one note"): fx("shamnote",t,g,take=k,r=r,p=p,o=.12,b="koto",note=note)
# ---- the two signs
def furin(t,g=.4,r=1.,hi=0,p=0,dur=None,note="glass chime"): fx("furin",t,g,r=r,hi=hi,p=p,sl=(0,dur*r) if dur else None,o=.35 if dur else .2,b="key",note=note)
def clap(t,g=.6,k=0,hi=0,p=0,note="clappers"):                                                 # hard wood on hard wood, lower than claves
    fx("clave",t,g,take=(0,2,4)[k%3],r=.60,hi=hi,p=p,o=.1,b="key",note=note); fx("clave",t+.004,g*.6,take=(2,4,0)[k%3],r=.47,hi=hi,p=p,o=.1,b="key",note=note)
# ---- Haru behind closed skin: dull, big, a bit of throat
def muff(x,hi=700,ring=1.):
    y=band(x,95,hi,3); y=bump(y,310,3.,1.1*ring); y=bump(y,560,4.,.9*ring); y=y/peakrms(y)*.16; return np.tanh(y*2.2)/2.2*1.15
def vo(k): return band(load(f"{VO}/{k}.wav"),70)
def cry(k,at,g,sl=None,hi=700,p=0,note="",i_=.01,o=.12,b="vfx",env=None):
    x=vo(k); x=x[int(sl[0]*SR):int((sl[0]+sl[1])*SR)] if sl else x; x=muff(x,hi)
    if env is not None: x*=env(np.arange(len(x))/SR)
    put(b,fade(x,i_,o),at,g,p); log(at,f"vo {k} muffled {hi} Hz",g,b,note,"our own voice take")
def stretchskin(t,d,g,n=0,note="skin stretches",p=0):                                          # wet leather, slow, under the voice
    fx("leather",t,g,take=n%5,sl=(.1,d*.72),r=.72,lo=70,i_=.06,o=.15,on=False,p=p,note=note); fx(f"selkie/hide-peel-{1+n%3}",t+.04,g*.55,r=.8,i_=.04,o=.2,on=False,p=p,note=note)
def feet(ts,g,lo=60,hi=0,p=0,k0=0,note="bare feet",fallo=1.,take=2):                          # single steps of a real barefoot run
    CUT=[.32,.98,1.64,2.32,2.69,3.39,4.45]
    for k,t in enumerate(ts): fx("barefoot-run",t,g*fallo**k,take=take,sl=(CUT[(k+k0)%7]-.02,.26),r=1.+.03*((k*5)%3-1),lo=lo,hi=(hi or 9000)*fallo**(1.5*k),p=p+.12*(-1)**k,o=.09,note=note); fx("run-wet-grass",t+.01,g*.45*fallo**k,sl=(.20+.143*((k+k0)%10),.13),p=p,o=.05,note="wet ground")

# ==== AIR
air("lap",0,S["5a"]+.25,.085,0,i_=.01,o=.5,lo=90,note="night water"); fx("crickets-one",.03,.13,sl=(.77,.30),on=False,o=.02,b="air",p=.5,note="crickets: one last chirp, then they STOP")
air("wind-grass",S["5a"]-.2,S["6a"]+.1,.045,i_=.3,o=.3,lo=120,note="lane, night wind")
air("fire-crackle",S["6a"]-.6,S["9"]-.01,.19,0,i_=.8,o=.012,note="the stall: small charcoal fire"); air("simmer",S["6a"]-.4,S["9"]-.01,.085,i_=.7,o=.012,lo=120,note="the pot simmers")
air("wind-chimney",C["lampOut"]+.2,S["15"],.030,0,i_=1.,o=.4,hi=1800,note="night comes in through the roof")
air("wind-grass",S["15"],C["doorOpen"]+.2,.065,skip=2,i_=.05,o=.2,lo=100,note="wind in the hanging cloths")
air("fire-crackle",C["doorOpen"]+.1,S["18"],.13,1,i_=.3,o=.08,note="home"); air("wind-chimney",S["18"],S["19"],.045,1,i_=.06,o=.06,skip=3,note="outside the paper wall"); air("fire-crackle",S["18"],S["19"],.05,1,i_=.05,o=.05,hi=900,skip=5,note="the room, through paper")
air("fire-crackle",S["19"],S["20a"]+.3,.12,1,i_=.05,o=.5,skip=8,note="home, dying down")
air("lap",S["25"],Z["25"],.085,1,i_=.03,o=.05,lo=90,note="the water again")
air("wind-chimney",S["28a"],S["29a"],.055,0,i_=.05,o=.6,skip=4,note="night, after the door"); air("lap",S["29a"]-.4,S["30b"],.080,0,i_=.6,o=.15,skip=6,lo=90,note="water, calm"); air("crickets-one",S["29b"]+.35,C["clapFall"]-.35,.022,0,i_=.8,o=.05,pn=.4,note="the crickets come back, stop again")
air("wind-grass",S["30b"],S["32"]-.05,.050,skip=5,i_=.05,o=.12,lo=120,note="the lane of cloths")

# ==== 1-4 the woman by the water
fx("breath-slow",.02,.55,take=1,sl=(.10,1.0),hi=1100,on=False,i_=.01,o=.4,b="vfx",note="a wet breath behind skin"); fx("gurgle-throat",.10,.16,take=0,sl=(.3,.8),hi=900,on=False,o=.3,note="wet")
koto(38,.015,.95,dur=2.2,note="one low koto strike"); fx("kotohit",.015,.50,r=.5,lo=50,hi=1600,o=.8,b="koto",note="its body"); hit("bdrum",.02,.38,2,o=.5)
chord("cbt",[26,27],.25,3.3,.30,"low strings: something is wrong",att=.9,rel=.4,sw=(.6,1.2)); chord("vnt",[86,87],.9,1.65,.10,"thin violins",att=.8,rel=.1,sw=(.4,1.3))
for k,(t,d) in enumerate(((.34,.42),(.92,.36),(1.45,.40),(1.92,.24))): fx("ragrub",t,.17-.01*k,take=k,sl=(.05+.3*k,d),r=.85,on=False,i_=.05,o=.1,hi=5000,p=-.15,note="wet fingers search")
fx("gasp",1.72,.30,take=1,p=.25,note="he sees it")
for t,k in ((2.27,0),(2.48,1)): fx("steps-mud",t,.34,take=k,sl=(.3+.9*k,.35),o=.15,p=.2,note="he stumbles back")
fx("selkie/hide-slap-1",C["grab"],1.2,r=.9,o=.12,p=-.1,note="her wet hand closes on his sleeve"); fx("cloth-flap",C["grab"]-.02,.50,sl=(2.30,.35),r=1.15,lo=120,o=.1,note="sleeve")
chord("vcp",[38,39,44],C["grab"],.5,.75,"strings: grabbed",loud=True,att=.001,rel=.2); hit("taiko",C["grab"],.60,2,r=.9)
for k,t in enumerate((3.02,3.34)): fx("obi",t,.34,take=k,sl=(.4,.30),r=.95,lo=100,on=False,i_=.02,o=.08,note="he pulls, the cloth holds")
c25=lambda at,g,**k: cry("L25",at,g,**k)
for k,t in enumerate(C["cry"]): c25(t-.03,1.55,note="Haru screams behind the skin"); stretchskin(t-.12,1.0,.42,k,p=.05)
chord("vct",[38,39],S["3a"],3.2,.42,"low strings climb with the skin",att=.15,rel=.05,sw=(.5,1.5),gl=3.); chord("vat",[62,63],4.9,1.97,.22,"violas over it",att=.5,rel=.05,sw=(.3,1.6),gl=2.); hit("bdrum",S["3b"],.50,1,dur=1.2)
nt("vns",86,5.6,1.27,.12,att=.6,rel=.05,sw=(.3,1.5),gl=1.)
fx("obi",S["4a"]+.05,.50,take=0,sl=(1.0,.75),r=.9,lo=90,on=False,i_=.03,o=.05,note="the cloth goes tight")
for t in (7.32,7.52,7.66,7.76): fx("rip",t,.24,sl=(.1+(t-7.3),.07),r=1.1,o=.03,note="threads burst")
fx("cloth-tear",C["rip"],1.7,take=2,sl=(.24,.85),r=.92,o=.15,note="the sleeve RIPS"); fx("rip",C["rip"]-.03,1.8,sl=(0,.75),r=.95,on=False,o=.12,note="the sleeve RIPS"); fx("cloth-flap",C["rip"]+.18,.4,sl=(2.3,.4),lo=100,note="he falls free")
hit("taiko",C["rip"],1.0,0); hit("gong",C["rip"]+.01,.22,1,dur=2.2,o=1.2)
sham(1,S["4b"]+.02,10.02,.56,skip=.15,note="shamisen: run!",sw=([0,.5,1.5,2.0],[1,1,.9,.45]),o=.10)
for k,t in enumerate(np.arange(S["4b"]+.02,10.0,.545)): hit("sticks",t,.40-.05*k,1+k%2,r=.8,dur=.8,o=.4); hit("bdrum",t,.34-.03*k,2,dur=.8)
fx("selkie/hide-slap-2",8.10,.30,r=.8,hi=2500,note="her fist"); fx("obi",8.35,.30,take=2,sl=(.2,.6),r=.75,lo=80,on=False,i_=.1,o=.1,note="her fist closes tighter")
feet(S["4b"]-.02+np.arange(3)*.30,.50,p=.1,fallo=.70,note="he runs away")
feet(S["5a"]+.05+np.arange(6)*.31,.36,p=0,k0=2,fallo=1.03); feet(S["5a"]+.05+6*.31+np.arange(3)*.33,.26,k0=1,fallo=.9)
fx("runbreath",S["5a"]+.02,.24,take=1,sl=(.2,2.6),on=False,i_=.05,o=.3,p=-.1,note="his breath")
cry("L248",S["5a"]+.02,.42,sl=(0,1.9),hi=520,p=.55,o=.7,note="her sobbing, very far behind him")
furin(C["chime5"],.46,p=.2,note="glass chime, far and pretty"); furin(C["chime5"]+.62,.24,p=.24); furin(C["chime5"]+1.02,.15,p=.22)

# ==== 6-8 the stall
fx("body-fall",S["6a"]+.10,.42,take=2,r=1.1,p=.15,note="he falls against the counter"); fx("wood-clatter",S["6a"]+.11,.26,take=0,p=.1,note="counter"); fx("cups-clank",S["6a"]+.14,.30,p=-.1,note="bowls")
fx("guy",S["6a"]+.02,.18,sl=(.5,.36),on=False,i_=.03,o=.1,p=.2,note="out of breath"); fx("drip-bowl",13.02,.10,sl=(.9,.3),p=-.3,note="a drop in the pot"); fx("woodcreak",S["6b"]-.02,.13,take=2,sl=(.1,.5),r=1.2,on=False,i_=.05,note="the lamp comes nearer")
koto(62-12,wd("L06",4)-.05,.34,dur=1.6,note="one low note: blue")
fx("sigh-man",S["7"]+.02,.24,take=2,sl=(.92,.55),on=False,i_=.05,o=.2,p=.1,note="he breathes out")
tune(0,(15.22,16.36,17.68),.42,"Haru's tune: a first hint",idx=(0,1,2),durs=(1.0,1.1,1.0)); koto(67,18.62,.36,dur=.95,bend=-1.6,note="... and bends out of tune")
fx("hands-rub-real",C["stroke"]+.04,.12,take=1,sl=(1.3,.7),on=False,i_=.1,o=.2,p=.2,note="his thumb on the sleeve")
NG,ND=C["neckGo"],C["neckDone"]                                                                # the neck: wet leather, rope, old wood, slow, always under the voice
for k,(d,g,s,q,rr) in enumerate(((0,.30,"leather",0,.62),(.42,.24,"rope",0,.70),(.86,.32,"obi",0,.62),(1.28,.26,"woodcreak",1,.80),(1.62,.34,"leather",3,.58),(2.05,.34,"obi",1,.55),(2.30,.28,"rope",2,.62))):
    if NG+d<ND: fx(s,NG+d,g,take=q,sl=(.15,min(.62,ND-NG-d+.05)),r=rr,lo=70,hi=4200,on=False,i_=.07,o=.16,p=-.35+.12*k,note="the neck: slow wet creak")
fx("selkie/hide-peel-2",NG+1.1,.16,r=.7,on=False,i_=.1,o=.3,p=0,note="wet skin"); furin(ND-.62,.13,p=-.15,dur=1.2,note="the neck brushes the chime")
nt("vcs",38,NG+.1,ND-NG+.02,.17,att=.9,rel=.06,sw=(.4,1.4),gl=1.); nt("cbs",26,NG+.1,ND-NG+.02,.20,att=.9,rel=.06,sw=(.4,1.4),gl=1.); log(NG,"VSCO2 cello + bass D, sliding up",.2,"orch","low strings: the thing","VSCO 2 CE, CC0")
fx("woodcreak",S["8a"]+.95,.12,take=0,sl=(.3,.6),r=.7,hi=2500,on=False,i_=.1,o=.2,p=.3,note="it hangs there")
chord("vat",[50,51],S["8b"]-.2,S["9"]-S["8b"]+.12,.26,"low violas climb, cut dead",att=.7,rel=.012,sw=(.3,1.6),gl=4.); nt("cbt",26,S["8b"]+.2,S["9"]-S["8b"]-.28,.30,att=.8,rel=.012,sw=(.3,1.5))
fx("breath-scared",22.62,.30,take=1,sl=(1.5,.42),on=False,i_=.03,o=.12,p=.1,note="he can't say it"); fx("leather",S["8b"]+1.35,.28,take=4,sl=(.4,.75),r=.6,lo=70,hi=3500,on=False,i_=.12,o=.2,p=.4,note="the neck moves past behind him")
# ==== 9 SILENCE: the hand, one drop
W=C["wipe"]
fx("selkie/hide-slap-3",W-.02,.10,r=.75,hi=1800,o=.12,note="the palm lies down"); fx("gel",W+.02,.40,take=1,sl=(.05,1.02),r=.92,on=False,i_=.10,o=.10,hi=6500,note="the wet hand, forehead to chin"); fx("ragrub",W+.03,.34,take=0,sl=(.6,.80),r=.75,on=False,i_=.12,o=.12,hi=4500,note="the wet hand"); fx("cream",W+.10,.20,take=0,sl=(.1,.85),r=.9,lo=150,on=False,i_=.12,o=.15,note="wet skin")
fx("drip-bowl",26.55,.34,take=0,sl=(.90,.7),r=.92,o=.4,note="one drop")

# ==== 10 it stands up: the only brass of the film
fx("blow-out",C["lampOut"],.55,take=0,r=.9,o=.15,note="the lamp dies"); fx("sizzle",C["lampOut"]+.06,.12,sl=(0,.5),o=.3,note="wick"); nt("cbt",26,C["lampOut"]+.05,.62,.5,att=.3,rel=.02,sw=(.3,1.5),loud=True)
s1,s2,s3=C["stops"]
def stop(t,g,k,dur,low,brs,hrns):                                                               # one STOP: drum, brass that swells into silence, wood, wet neck
    hit("taiko",t,1.15*g,0,r=.72); hit("bdrum",t,.9*g,0,r=.8,dur=1.6); hit("timp",t,.7*g,0,dur=1.6,o=.8)
    chord("tub",low,t,dur,.95*g,"BRASS: it stands up",loud=True,att=.012,rel=.22,sw=(1,1.)); chord("tbn",brs,t,dur,1.05*g,"BRASS",loud=True,att=.012,rel=.22,sw=(.9,1.1)); chord("hrn",hrns,t+.01,dur,.75*g,"BRASS: horns",loud=True,att=.02,rel=.12,sw=(1,.85))
    chord("cbt",[26,27],t,dur+.1,.5*g,"basses",loud=True,att=.01,rel=.15)
    fx("wood-crack",t,.75*g,take=(1,0,0)[k],sl=((0,.8),(0,.3),(1.5,.6))[k],r=.62,o=.2,p=(.1,-.2,.2)[k],note="wood gives way"); fx(f"selkie/planks-{1+k}",t+.01,.55*g,r=.75,o=.3,p=.2,note="wood gives way"); fx("body-fall",t,.7*g,take=k,r=.55,note="its weight"); fx(("leather","obi","rope")[k],t+.05,.55*g,take=(1,1,0)[k],sl=(.2,.5),r=.5,lo=60,on=False,i_=.03,o=.15,note="its neck")
stop(s1,.80,0,.62,[26],[38,39],[50,51]); stop(s2,.92,1,.52,[26,27],[39,44],[51,57]); stop(s3,1.30,2,1.80,[26,33],[38,45,46],[57,58,63])
hit("gong",s3,.75,0,dur=4.2,o=2.4); chord("vnt",[74,75,80,81],s3,1.75,.60,"violins scream over it",loud=True,att=.01,rel=.25,sw=(1.1,.7)); hit("scrape",s2+.1,.20,0,dur=.65,o=.1)
fx("papertear",s3-.02,1.0,take=2,sl=(.35,.9),r=.62,o=.2,p=-.1,note="THROUGH the paper roof"); fx("papertear",s3+.12,.75,take=1,sl=(.9,1.),r=.8,o=.3,p=.25,note="paper tears"); fx("paper-crumple",s3+.75,.20,sl=(.2,1.2),r=1.1,on=False,i_=.15,o=.6,p=-.3,note="scraps rain down")
for k,d in enumerate((0,.20,.41,.62,.80)): fx("eat-slime",C["faces"]+d,.24+.03*k,take=0,sl=((.52,.2),(.61,.25),(1.64,.22),(1.82,.3),(2.12,.3))[k],r=.75,lo=80,hi=3500,p=.35*(-1)**k,note="faces press from inside")
# ==== 11 the head comes down; the hand waits; yes, yes, yes
CM=C["come"]
for k,(d,s,q,rr) in enumerate(((0,"obi",0,.55),(.40,"leather",3,.55),(.78,"rope",0,.6),(1.15,"leather",0,.7))): fx(s,CM+.05+d,.38-.05*k,take=q,sl=(.3,.5),r=rr,lo=60,on=False,i_=.08,o=.2,p=-.2+.15*k,note="the head comes down")
chord("cbs",[26,27],CM-.05,4.40,.46,"low strings held",att=.7,rel=.012,sw=(.8,1.25)); chord("vcs",[38,39],CM+.4,3.95,.34,"cellos rub D against Eb",att=.9,rel=.012,sw=(.6,1.5)); chord("vat",[63,64],32.6,2.50,.15,"violas tremble",att=1.2,rel=.012,sw=(.3,2.)); nt("vns",93,33.2,1.90,.09,att=.9,rel=.012,sw=(.3,2.),gl=.6); log(33.2,"VSCO2 violins A, sliding up",.09,"orch","one thin line","VSCO 2 CE, CC0")
hit("scrape",CM+.02,.34,1,r=.7,dur=1.5,o=.5); hit("bdrum",CM+.95,.70,2,dur=1.6); fx("selkie/hide-peel-1",C["hand"]+.05,.26,r=.7,on=False,i_=.08,o=.3,p=.35,note="its wide hand opens"); fx("leather",C["hand"]+.35,.22,take=2,sl=(.2,.6),r=.65,lo=80,on=False,i_=.08,o=.2,p=.35,note="its fingers")
fx("drip-bowl",32.86,.13,take=1,sl=(1.42,.3),r=.8,o=.2,p=-.2,note="something runs down"); hit("bdrum",32.55,.34,3,dur=1.4)
# ==== 12-13
stretchskin(S["12a"]-.02,.9,.28,2,"one big mouth presses through",p=-.1)
chord("vnt",[80,81,86],C["lips"]-.10,C["slap"]-C["lips"]+.10,.40,"violins: don't",att=.35,rel=.006,sw=(.25,2.)); chord("cbt",[26,32],C["lips"]-.05,C["slap"]-C["lips"]+.05,.42,"basses",att=.4,rel=.006,sw=(.3,1.6)); hit("timproll",C["lips"]-.02,.34,0,dur=C["slap"]-C["lips"]+.02,o=.006)
fx("breath-scared",C["lips"]+.12,.42,take=1,sl=(3.0,.80),on=False,i_=.08,o=.05,p=.05,note="his lips tremble")
SL=C["slap"]; fx("hand-pat",SL,1.7,take=1,r=.9,note="SLAP: his own hand"); fx("selkie/hide-slap-2",SL,1.35,r=1.1,o=.12,note="SLAP"); hit("taiko",SL,.55,2,r=.9)
fx("cloth-flap",SL+.28,.35,sl=(1.0,.6),lo=120,on=False,i_=.05,o=.2,p=-.1,note="he slides down")
for k,t in enumerate((38.12,38.50,38.86,39.20,39.52,39.82)): fx("steps-mud",t,.36*.88**k,take=k%2,sl=((.3,.3),(1.2,.3),(2.1,.3))[k%3],r=.9,lo=70,hi=5000*.9**k,p=-.15-.1*k,note="he crawls through under it"); fx("hands-rub-real",t+.05,.10,take=1,sl=(1.3,.25),p=-.15-.1*k,on=False,note="cloth on earth")
for k,t in enumerate((SL+.55,SL+1.30,SL+2.05)): hit("bdrum",t,.42-.05*k,2,r=.9,dur=.7); hit("bdrum",t+.20,.26-.04*k,3,r=.9,dur=.6)
nt("cbs",26,SL+.35,2.5,.24,att=.5,rel=.7,sw=(1,.4)); log(SL+.35,"VSCO2 bass D",.24,"orch","it lets go","VSCO 2 CE, CC0")
fx("leather",C["emptyHand"]-.10,.42,take=1,sl=(.2,.6),r=.6,lo=70,on=False,i_=.06,o=.15,p=.35,note="the white hand closes on nothing"); fx("selkie/hide-slap-3",C["emptyHand"]+.38,.22,r=.6,hi=1500,p=.35,note="empty")
# ==== 14 the chime, set upright
fx("furin",C["chime14"]-.72,.10,sl=(0,.10),r=1.,o=.05,b="key",note="it lifts the glass"); furin(C["chime14"],.62,note="glass chime, near");
for d,g in ((.55,.40),(.98,.30),(1.44,.24),(1.80,.14)): furin(C["chime14"]+d,g,p=.12*(-1)**int(d*10),note="it swings")
fx("obi",C["headTurn"]+.05,.30,take=1,sl=(.4,.7),r=.55,lo=70,on=False,i_=.12,o=.25,p=-.3,note="the smooth head turns"); nt("cbs",27,C["headTurn"],1.75,.34,att=.25,rel=.05,sw=(.6,1.5)); nt("vcs",38,C["headTurn"]+.1,1.65,.24,att=.3,rel=.05,sw=(.6,1.5)); log(C["headTurn"],"VSCO2 cello D, bass Eb",.3,"orch","it knows where he lives","VSCO 2 CE, CC0")
for k,t in enumerate((42.98,43.26,43.48,43.64,43.76)): pluck(t,.26+.06*k,0,1.,note="shamisen starts to hurry")
# ==== 15 his door
KN=C["knocks"]; DO=C["doorOpen"]
sham(0,S["15"],DO+.01,.52,skip=.10,o=.012,note="shamisen: is it there already?");
for k,t in enumerate(np.arange(S["15"],DO-.1,.43)): hit("sticks",t,.42,1+k%2,r=.8,dur=.6); hit("bdrum",t,.36,2,dur=.6)
for k,t in enumerate(KN): fx("knock-again",t,1.45+.06*k,take=2,sl=((.02,.16),(.35,.16),(.21,.13))[k%3],r=.92+.03*(k%2),o=.07,b="key",p=.05,note="his fists on the door"); fx("thump-wood",t,.9,take=k%2,r=.7,o=.1,b="key",note="the door shakes");
for k,t in enumerate(KN[1::2]): fx("wood-clatter",t+.01,.18,take=1,r=1.2,p=.1,note="the frame rattles")
fx("guy",S["15"]+.02,.22,sl=(1.0,.42),on=False,i_=.02,o=.08,note="his breath"); fx("cloth-flap",S["15"]+.05,.16,sl=(3.0,1.6),lo=90,hi=2500,on=False,i_=.1,o=.4,p=-.4,note="blue cloths in the wind")
# ==== 16-17 home
fx("slide",DO-.02,.62,take=1,sl=(.05,.75),r=1.5,on=False,i_=.02,o=.12,note="the door slides open"); fx("sigh-man",DO+.30,.22,take=0,sl=(.25,.6),on=False,i_=.05,o=.25,note="he can breathe")
tune(S["16"]+.22,(0,.30,.60,1.06,1.40,1.74,2.20),.46,"Haru's tune, whole, warm",durs=(.6,.6,.85,.7,.7,.8,1.7)); chord("vcs",[50,57],S["16"]+.20,2.75,.20,"warm cellos",att=.5,rel=.35); chord("vas",[62,66],S["16"]+1.1,1.80,.10,"warm violas",att=.6,rel=.3)
fx("hands-rub-real",C["reach"]+.10,.10,take=1,sl=(1.3,.4),on=False,i_=.05,note="his sleeves"); fx("cloth-flap",C["catch"],.34,sl=(2.32,.22),r=1.3,lo=150,o=.06,note="she catches his wrists through her sleeves"); fx("hand-pat",C["catch"]+.01,.30,take=0,r=.9,hi=2500,note="quick")
nt("cbs",27,C["catch"]+.05,1.5,.22,att=.3,rel=.4); log(C["catch"],"VSCO2 bass Eb",.22,"orch","something is not right","VSCO 2 CE, CC0")
W0,W1=C["watch"]
for k,(t,g) in enumerate(((W0,.62),(W0+.20,.66),(W0+.68,.46),(W0+.88,.48),(W0+1.52,.24),(W0+1.72,.24))): clap(t,g,k,hi=(7000,7000,4200,4200,2200,2200)[k],p=.55-.24*k,note="night watchman's clappers, outside, going away")
fx("slide",C["doorShut"]-.52,.42,take=2,sl=(.2,.75),r=1.45,on=False,i_=.05,o=.05,note="she pushes the door shut"); fx("slide",C["doorShut"],1.1,take=0,sl=(2.28,.5),r=.95,hi=6500,o=.15,b="key",note="shut"); fx("thump-wood",C["doorShut"],.4,r=.7,note="shut")
fx("selkie/tub-scrape",C["bolt"]-.26,.26,sl=(.3,.24),r=.9,on=False,i_=.03,o=.03,note="the bolt slides"); fx("wood-clatter",C["bolt"],.95,take=2,sl=(.22,.4),r=.9,o=.12,b="key",note="the bolt falls"); fx("thump-wood",C["bolt"],.5,take=1,r=.85,note="the bolt falls")
# ==== 18 two of them
BK=C["back"]
nt("vcs",39,52.35,C["chime18"]-52.38,.20,att=1.2,rel=.012,sw=(.4,1.8)); nt("cbs",27,52.35,C["chime18"]-52.38,.28,att=1.2,rel=.012,sw=(.4,1.8)); log(52.35,"VSCO2 cello + bass Eb",.28,"orch","low strings creep in","VSCO 2 CE, CC0")
hit("taiko",BK+.05,.55,2,r=.6); hit("gong",BK+.05,.30,2,r=.8,dur=2.,o=.9); chord("cbt",[26,27,32],BK,C["chime18"]-BK-.03,.60,"a big back moves into the picture",att=.35,rel=.012,sw=(.6,1.7)); chord("vnt",[80,81],BK+.35,C["chime18"]-BK-.38,.22,"violins",att=.5,rel=.012,sw=(.3,1.9)); hit("scrape",BK+.02,.26,2,r=.65,dur=1.2,o=.4)
fx("body-fall",BK+.04,.55,take=1,r=.5,hi=900,p=-.4,note="a heavy, slow step"); fx("steps-mud",BK+.08,.24,take=1,sl=(1.2,.4),r=.65,hi=2500,p=-.4,note="wet ground"); fx("body-fall",BK+.92,.45,take=1,r=.48,hi=900,p=-.25,note="and another"); fx("obi",BK+.35,.36,take=0,sl=(.5,.8),r=.5,lo=60,on=False,i_=.12,o=.25,p=-.4,note="its neck")
furin(C["chime18"],.62,hi=5200,p=-.1,note="glass chime: outside. nobody touched it in the house"); furin(C["chime18"]+.40,.28,hi=5200,p=-.05,dur=.5)
# ==== 19-20 her hands
fx("tea",C["pour"]-.03,.36,take=0,sl=(.10,.95),i_=.03,o=.12,p=.1,on=False,note="tea"); fx("cups-clank",57.25,.14,r=.9,p=.1,hi=5000,note="the cup")
koto(69,S["19"]+.05,.36,dur=1.,note="the tune ..."); koto(70,56.28,.32,dur=.8); koto(73,C["seesHand"]+.72,.36,dur=.9,bend=-.7,note="... goes wrong"); nt("vns",87,C["seesHand"],2.0,.085,att=.5,rel=.35,sw=(.5,1.4)); log(C["seesHand"],"VSCO2 violins Eb",.085,"orch","he sees her hand","VSCO 2 CE, CC0")
RB=C["rub"]
for k,(t,d,g) in enumerate(((RB[0],.24,.26),(RB[0]+.33,.20,.32),(RB[0]+.60,.16,.38),(RB[0]+.80,.13,.44),(RB[1]+.04,.13,.46))): fx("hands-rub-real",t,g,take=1,sl=(1.38+.14*(k%2),d),r=.80+.05*k,hi=5500,on=False,i_=.02,o=.04,p=.1,note="he rubs. it doesn't come off")
# ==== 21-22 the cloth
fx("wring",S["21"]-.16,.40,take=0,sl=(.5,.75),on=False,i_=.06,o=.2,p=-.2,note="wrung out of warm water"); fx("splash-small",S["21"]+.02,.16,take=1,r=.9,p=-.25,note="drops back")
for k,(t,d,g) in enumerate(((C["clothOn"],.60,.24),(62.50,.70,.17),(63.30,.75,.15))): fx("ragrub",t,g,take=k,sl=(.1,d*.8),r=.8,hi=4200,on=False,i_=.12,o=.2,p=.05,note="like a mother")
tune(0,(61.55,62.30,63.02,63.74),.24,"a lullaby, very low ...",idx=(0,1,2,3),off=-12,durs=(1.1,1.1,1.1,.46)); nt("vas",62,62.2,1.98,.085,att=.8,rel=.03); nt("vcs",50,62.2,1.98,.10,att=.8,rel=.03); log(62.2,"VSCO2 viola + cello D",.1,"orch","... that stops with the cloth","VSCO 2 CE, CC0")
fx("drip-bowl",65.02,.16,take=2,sl=(1.03,.4),r=1.05,p=-.2,note="one drop. DON'T ANSWER"); fx("sigh-man",65.36,.17,take=1,sl=(1.45,.5),on=False,i_=.08,o=.2,note="so tired")
# ==== 23 the mouth
TK,OF,EO=C["take"],C["off"],C["eyesOpen"]
fx("selkie/hide-slap-1",TK,.95,r=.75,o=.15,note="the wet cloth, on his mouth"); fx("wetcloth",TK+.01,.55,take=0,sl=(.05,.45),r=.8,o=.2,note="pressed"); hit("taiko",TK,.75,0,r=.8); chord("vcp",[38,39,45],TK,.4,.85,"strings: no!",loud=True,att=.001,rel=.12); chord("cbt",[26,27],TK,.30,.7,"basses, cut",loud=True,att=.003,rel=.02)
fx("ragrub",TK+.30,.24,take=4,sl=(.2,.42),r=.75,on=False,i_=.06,o=.06,hi=4000,note="presses"); fx("selkie/hide-peel-3",OF-.06,.62,r=.85,on=False,i_=.03,o=.25,p=.2,note="drawn away"); fx("wring",OF+.40,.12,take=1,sl=(.2,.5),on=False,o=.2,p=.4,note="it drips")
chord("vnt",[86,87,92],EO,C["note"][0]-EO-.03,.42,"violins: his eyes",loud=True,att=.05,rel=.006,sw=(.5,1.5),gl=1.); nt("cbt",26,EO,C["note"][0]-EO-.03,.42,att=.1,rel=.006,sw=(.5,1.4));
# ==== 24 three single notes
for k,(t,n) in enumerate(zip(C["note"],(57,51,50))): koto(n,t,.98,dur=(.82,.82,1.3)[k],note="single note: "+("the marks","her white hands","the prints round the door")[k]); koto(n-12,t,.40,dur=.8,hi=900); hit("bdrum",t,.50+.08*k,2,dur=1.,o=.5)
# ==== 25 the water again: it was her
RF,SC=C["realFace"],C["skinCloses"]
chord("vcs",[38,45],S["25"]+.02,3.28,.40,"cellos: it was her",att=.25,rel=.02,sw=(.8,1.5)); nt("vcs",50,S["25"]+.02,1.6,.30,att=.3,rel=.5); nt("vcs",51,S["25"]+1.5,1.80,.34,att=.3,rel=.02,sw=(.8,1.5)); chord("vas",[62,65],S["25"]+.9,2.40,.24,"violas",att=.7,rel=.02,sw=(.5,1.8)); chord("vns",[74,81],RF-.35,SC-RF+.36,.26,"violins open with her face",att=.35,rel=.02,sw=(.4,1.7)); nt("cbs",26,S["25"]+.02,3.28,.34,att=.2,rel=.02)
for i,t,n,bd in ((0,72.42,69,0),(1,73.02,70,0),(2,73.70,73.4,-.5)): koto(n,t,.40,dur=1.,bend=bd,note="the tune, broken")
stretchskin(RF-.12,.5,.26,1,"her face comes through"); fx("selkie/hide-peel-1",SC-.05,.85,r=.8,rev=True,sl=(0,.55),on=False,i_=.02,o=.05,note="the skin CLOSES"); fx("eat-slime",SC+.04,.38,sl=(.52,.3),r=.6,hi=2500,note="shut"); hit("bdrum",SC,.6,1,r=.8,dur=1.)
cry("L25",76.00,1.45,note="the same voice, behind skin again",o=.10); cry("L248",76.95,1.2,sl=(.92,.36),note="and she goes on",o=.05); stretchskin(76.0,.9,.34,0)
fx("cloth-tear",C["tearsAway"],.60,take=2,sl=(.26,.4),r=1.,o=.1,p=.2,note="he tears his arm away"); feet(C["tearsAway"]+.16+np.arange(3)*.27,.40,p=.45,k0=3,fallo=.75,note="and runs")
nt("vct",39,SC+.05,Z["25"]-SC-.06,.30,att=.2,rel=.01,sw=(.6,1.6)); nt("cbt",26,SC+.05,Z["25"]-SC-.06,.36,att=.2,rel=.01,sw=(.6,1.6))
# ==== 26-27 the cloth over us
CD,CO=C["clothDown"],C["clothOff"]
nt("cbs",26,S["26"]+.02,2.6,.34,att=.05,rel=.1); nt("cbs",27,S["26"]+.02,2.6,.30,att=.6,rel=.1); chord("vat",[62,63],S["26"]+.5,2.1,.14,"violas, sweet and wrong",att=1.,rel=.08,sw=(.4,1.6)); log(S["26"],"VSCO2 bass D + Eb",.34,"orch","it wears her face","VSCO 2 CE, CC0"); hit("bdrum",S["26"]+.02,.45,2,dur=1.2)
fx("hands-rub-real",S["26"]+.05,.10,take=0,sl=(3.0,.8),on=False,i_=.1,o=.3,note="she leans over us")
fx("wetcloth",CD+.02,1.05,take=1,sl=(.05,.62),r=.62,hi=6000,o=.25,b="key",note="the wet cloth comes down over us"); fx("bucket-splash",CD,.35,sl=(.15,.6),r=.7,hi=2500,o=.3,b="key",note="wet"); fx("cream",CD+.12,.5,take=1,r=.7,sl=(.1,.4),hi=2500,on=False,b="key",note="over the ear")
fx("selkie/hide-peel-3",CO-.04,.75,r=.9,hi=5000,on=False,i_=.04,o=.25,p=.25,note="drawn off"); fx("ragrub",CO+.02,.40,take=1,sl=(.1,.55),r=.85,hi=3500,on=False,i_=.05,o=.15,p=.3,note="drawn off")
TO=C["tryOn"]
for k,(t,g) in enumerate(((TO,.30),(TO+.62,.30),(TO+1.24,.36))): fx("leather",t,g,take=(2,1,3)[k],sl=(.15,.30),r=.7,lo=80,on=False,i_=.03,o=.08,p=(-.2,.2,0)[k],note="tries his smile"); fx("eat-slime",t+.03,g*.6,sl=((1.64,.2),(.61,.2),(2.12,.25))[k],r=.7,hi=3000,p=(-.2,.2,0)[k],note="wet"); nt("vcp",(44,45,51)[k],t,.35,.34,att=.001,rel=.15); nt("vcp",(38,39,39)[k],t,.35,.34,att=.001,rel=.15)
log(TO,"VSCO2 cello spiccato, three steps",.34,"orch","left corner, right, too wide","VSCO 2 CE, CC0"); nt("cbs",26,CO+.25,2.35,.28,att=.5,rel=.05,sw=(.7,1.2)); nt("vns",87,TO+.9,.95,.09,att=.5,rel=.02,sw=(.4,1.6))
furin(C["chime27"],.92,note="glass chime, right here")
# ==== 28 pushed out
PU=C["pushed"]; DS=C["doorShut28"]
fx("body-fall",PU,.70,take=2,r=.8,note="two hands push him"); fx("cloth-flap",PU+.02,.40,sl=(2.3,.4),lo=100,note="his coat"); hit("taiko",PU,.45,1,r=.9)
for k,t in enumerate((PU+.30,PU+.55,PU+.95)): fx("steps-mud",t,.40-.06*k,take=k%2,sl=((.3,.3),(1.2,.3),(2.1,.3))[k],p=-.1,note="he stumbles out")
fx("slide",DS-.50,.42,take=2,sl=(.2,.72),r=1.45,on=False,i_=.05,o=.04,p=.2,note="the door slides"); fx("slide",DS,1.45,take=0,sl=(2.28,.5),r=.88,hi=6500,o=.2,b="key",p=.15,note="SHUT"); fx("thump-wood",DS,1.0,r=.6,note="SHUT")
fx("runbreath",PU+.35,.62,take=0,sl=(1.4,1.6),hi=560,on=False,i_=.1,o=.4,b="vfx",note="his breath, behind skin now"); fx("runbreath",85.05,.40,take=2,sl=(.4,1.2),hi=560,on=False,i_=.1,o=.4,b="vfx",note="his breath, behind skin now")
cry("L48",C["sob28"]-.02,1.05,sl=(1.70,.62),hi=650,p=-.5,note="sobbing from the dark: it's her",o=.15); cry("L48",C["sob28"]+.70,.95,sl=(3.10,1.0),hi=650,p=-.45,note="sobbing",o=.35)
# ==== 29 the hand
T9=C["touch"]
fx("hands-rub-real",T9,.14,take=1,sl=(1.38,.35),on=False,i_=.06,o=.12,p=-.15,note="a hand finds the torn sleeve"); fx("cloth-flap",C["fits"],.14,sl=(.62,.25),r=.8,hi=2500,note="the strip fits"); fx("hands-rub-real",C["slide"],.16,take=0,sl=(3.0,.6),on=False,i_=.1,o=.2,note="slides into his hand"); fx("hand-pat",88.78,.24,take=2,r=.7,hi=1800,note="he holds it tight");
tune(0,(86.50,87.08,87.66,88.42,89.02,89.62,90.36),.50,"Haru's tune, whole, slow",durs=(1.,1.,1.3,1.1,1.,1.1,2.6))
chord("vcs",[43,50],86.75,2.3,.22,"warm cellos",att=.9,rel=.7); nt("vas",62,87.3,1.9,.13,att=.8,rel=.7); chord("vcs",[46,53],89.55,2.75,.27,"home: warm strings",att=.9,rel=.9); chord("vas",[62,65],89.75,2.55,.17,"warm violas",att=.9,rel=.9); nt("cbs",34,89.7,2.4,.20,att=.8,rel=.9); nt("vns",77,90.2,1.95,.07,att=.9,rel=.8)
fx("water-plop",89.75,.16,r=.8,p=.4,note="the lantern turns in the water"); fx("breath-slow",90.55,.16,take=1,sl=(1.15,.9),hi=600,on=False,i_=.1,o=.4,b="vfx",note="two breaths behind skin")
# ==== 30 not THAT house
CF=C["clapFall"]
fx("woodcreak",S["30a"]+.02,.16,take=2,sl=(.1,.5),r=1.3,on=False,i_=.05,p=.4,note="a lantern swings"); fx("steps-dry-grass",S["30a"]+.05,.24,sl=(1.25,1.0),on=False,o=.2,p=.4,note="somebody comes"); fx("gasp",CF-.34,.42,take=5,r=1.08,p=.2,note="his face falls apart")
clap(CF,.85,0,p=.15,note="the clappers slip: clack"); G1=CF+.45; clap(G1,.95,1,p=.15,hi=4000,note="and hit stone"); fx("body-fall",G1,.40,take=3,r=1.3,p=.15,note="wet earth"); clap(G1+.11,.34,2,p=.2,hi=3500,note="bounce"); fx("steps-mud",G1+.16,.38,take=0,sl=(.3,.4),p=.3,note="he stumbles back")
chord("vct",[38,39,45],CF-.30,Z["30a"]-CF+.29,.55,"strings: he sees their faces",loud=True,att=.25,rel=.01,sw=(.4,1.7)); chord("vnt",[80,81],CF,Z["30a"]-CF-.01,.30,"violins",loud=True,att=.02,rel=.01,sw=(.7,1.5)); hit("taiko",CF,.5,2)
sham(0,S["30b"],S["31"]-.01,.58,skip=3.10,o=.010,r=1.06,note="shamisen: not THAT house")
for k,t in enumerate(np.arange(S["30b"],S["31"]-.1,.405)): hit("sticks",t,.50,k%3,r=.8,dur=.6); hit("bdrum",t,.45,1,dur=.6)
feet(S["30b"]+.04+np.arange(5)*.25,.52,p=0,k0=1,fallo=.92,note="the watchman runs"); fx("cloth-flap",S["30b"]+.10,.26,sl=(.9,1.1),lo=100,on=False,i_=.05,o=.2,p=-.4,note="hanging cloths")
fx("runbreath",S["31"]-.55,.30,take=1,sl=(.8,.95),r=1.12,on=False,i_=.05,o=.08,note="out of breath")
# ==== 31-32 the same question
H1,H2=C["hands31"]
for t,p_ in ((H1,-.3),(H2,.3)): fx("hand-pat",t,.34,take=0,r=.7,hi=2200,p=p_,note="a white hand on his shoulder"); hit("bdrum",t,.34,3,r=.8,dur=.9)
tune(0,(94.72,95.32,95.92,96.62,97.18),.27,"HER tune, borrowed, a little flat",idx=(0,1,2,3,4),off=-.35,durs=(.9,.9,1.,.8,.5)); nt("cbs",27,95.4,2.15,.24,att=1.,rel=.10,sw=(.5,1.5)); nt("vat",63,96.2,1.35,.09,att=.6,rel=.08,sw=(.4,1.6)); log(95.4,"VSCO2 bass Eb",.24,"orch","don't tell them","VSCO 2 CE, CC0")
fx("runbreath",96.86,.26,take=2,sl=(1.0,.75),r=1.12,on=False,i_=.05,o=.2,p=.1,note="his breath")
LW=C["lastWipe"]
fx("gel",LW+.02,.42,take=1,sl=(.05,1.02),r=.92,on=False,i_=.10,o=.10,hi=6500,note="the wet hand, again"); fx("ragrub",LW+.03,.36,take=0,sl=(.6,.80),r=.75,on=False,i_=.12,o=.12,hi=4500,note="the wet hand, again"); fx("cream",LW+.10,.20,take=0,sl=(.1,.85),r=.9,lo=150,on=False,i_=.12,o=.15)
koto(TUNE[5]-.35,LW+.02,.40,dur=1.5,cut=END-LW-.03,note="the sixth note. the seventh never comes")
chord("vnt",[74,75],98.75,END-98.75,.20,"violins hold their breath",att=.9,rel=.004,sw=(.2,2.2)); nt("cbt",26,98.75,END-98.75,.34,att=.8,rel=.004,sw=(.3,1.8))
fx("gasp",C["breathIn"],.62,take=0,sl=(0,.62),r=.72,on=False,i_=.10,o=.02,note="he breathes in ... "); fx("furin",C["chime32"],.62,sl=(0,DUR-C["chime32"]),o=.06,b="key",note="the chime, alone in the black")

# ==== VOICES: dry, close, all equally loud
IR=load(asset("ir",0)); k0=int(np.argmax(np.abs(IR))); IR=IR[k0+int(.004*SR):]; IR/=np.sqrt((IR**2).sum())
def room(x,wet): n=len(x)+len(IR); m=1<<int(np.ceil(np.log2(n))); y=np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(IR,m),m)[:n]; y*=np.sqrt((x**2).sum()/((y**2).sum()+1e-9)); z=np.zeros(n); z[:len(x)]=x; return z+y*wet
def deess(x):                                                                                 # only where the s is louder than the voice allows
    s=band(x,5200,11000,3); w=int(.006*SR); E=lambda q: np.sqrt(np.convolve(q**2,np.ones(w)/w,"same"))+1e-6; r=E(s)/E(band(x,150,4000)); g=np.minimum(1,(.55/np.maximum(r,1e-3))**.6); g=np.convolve(g,np.hanning(480)/np.hanning(480).sum(),"same"); return x-s*(1-g)
def tempo(x,t,semi=0): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af",f"rubberband=tempo={t}:pitch={2**(semi/12):.5f}:formant=preserved" if not semi else f"rubberband=tempo={t}:pitch={2**(semi/12):.5f}","-f","f32le","-"],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).astype(float)
TARGET=-17.0; WET=dict(N=0,M=.07,W=.06,S=.06,D=0,Y=.07); WETL=dict(L19=.10,L30=.03,L16=.05,L26=.03,L20=.06,L13=0); act=np.zeros(N); LUF={}
for k,q in L.items():
    x=deess(vo(k)); x=fade(x,.004,.012); lv=lufs(x); x*=10**((TARGET-lv)/20)
    if k=="L13":                                                                              # the seller's own question under the big voice, and one lower, a few ms beside it
        y=np.zeros(len(x)+int(.2*SR)); y[:len(x)]=x; s=deess(vo("L10")); s*=10**((TARGET-lufs(s))/20); i=int(.08*SR); y[i:i+len(s)]+=s[:len(y)-i]*.62; w=tempo(x,1.,-5); i=int(.013*SR); y[i:i+len(w)]+=w[:len(y)-i]*.70; x=y*10**((TARGET-lufs(y))/20)
    if k=="L19": x=x-.45*band(x,3000); x*=10**((TARGET-lufs(x))/20)                            # through paper: a little duller, still every word
    if k=="L16": x=np.tanh(x*1.3)/1.3
    if k=="L22":                                                                              # the old man under "Is it better... like this?"
        s=deess(vo("L44")); s*=10**((TARGET-7.5-lufs(s))/20)
        for (p0,p1),anc,at_,tp in (((1.40,2.15),1.71,1.49,1.08),((2.62,3.30),2.71,2.32,1.05)): z=fade(s[int(p0*SR):int(p1*SR)],.01,.03); z=tempo(z,tp); i=int((at_-(anc-p0)/tp)*SR); y=np.zeros(max(len(x),i+len(z))); y[:len(x)]=x; y[i:i+len(z)]+=z; x=y
    if k=="L25":                                                                              # her clear voice; the skin closes over it within .2 s
        m_=muff(x)*1.5; u=np.arange(len(x))/SR+q["at"]; c=np.clip((u-SC)/.16,0,1); x=x*(1-c)+m_*c
    LUF[k]=lufs(x); y=room(x,WETL.get(k,WET[q["who"]])) if WETL.get(k,WET[q["who"]]) else x; put("vox",y,q["at"]); log(q["at"],f"vo {k} ({q['who']})",1,"vox",q["text"],"our own voice take")
    n=int(.02*SR); v=np.sqrt(np.convolve(x**2,np.ones(n)/n,"same")); on=(v>.012).astype(float); i=int(q["at"]*SR); on=on[:N-i]; act[i:i+len(on)]=np.maximum(act[i:i+len(on)],on)
# the crowd under the skin: real voices, their breath only
rng=np.random.default_rng(7)
def whisper(x):
    n=1024; h=256; w=np.hanning(n); x=np.pad(band(x,250),(n,n)); y=np.zeros(len(x)); z=rng.standard_normal(len(x))
    for i in range(0,len(x)-n,h):
        A=np.abs(np.fft.rfft(x[i:i+n]*w)); c=np.fft.irfft(np.log(A+1e-5)); c[60:-60]=0; env=np.exp(np.fft.rfft(c).real); P=np.fft.rfft(z[i:i+n]*w); y[i:i+n]+=np.fft.irfft(P/(np.abs(P).mean())*env)*w
    return band(y,350,9000)[n:-n]
WH=[("L41",0,.62,-.6),("L42",0,.60,.6),("L43",0,.70,0),("L41",2.40,.62,.75),("L42",2.75,.62,-.75),("L43",1.42,.70,.3),("L41",.98,.62,-.3),("L42",1.36,.60,.45),("L43",2.55,.60,-.5)]
for j,t in enumerate(C["whisper"]):
    for i in range(3):
        k,p0,d,pn=WH[3*j+i]; x=vo(k)[int(p0*SR):int((p0+d)*SR)]; w=whisper(x); w*=.16/peakrms(w); r=band(x,120,1500); r*=.16/peakrms(r); z=fade(w+.30*r,.01,.12); z*=10**((TARGET-7.-lufs(z))/20); put("vox",z*(.80 if i else 1.),t+(0,.035,.075)[i],1,pn)
    log(t,"vo L41 + L42 + L43, breath only",.6,"vox","yes ...","our own voice take")
# his own mouth: "No!" goes into the cloth and dies; then thin and tiny, out of the cloth
x=vo("L47")[:int(.36*SR)]; x*=10**((TARGET+.5-lufs(x))/20); u=np.arange(len(x))/SR+TK-.10; c=np.clip((u-TK)/.05,0,1); m_=muff(x,520); x=(x*(1-c)+m_*1.25*c)*np.clip((TK+.25-u)/.09,0,1); put("vox",fade(x,.005,.004),TK-.10); log(TK-.10,"vo L47",1,"vox","his cry, cut off by the cloth","our own voice take")
x=np.concatenate([vo("L247")[int(1.14*SR):int(1.90*SR)],np.zeros(int(.05*SR)),vo("L247")[int(.0*SR):int(.42*SR)]]); x=band(x,900,3400,3); x=x/peakrms(x)*.16; x=np.interp(np.arange(0,len(x),1.12),np.arange(len(x)),x); x=fade(x*np.linspace(1,.55,len(x)),.03,.15); put("vfx",x,OF+.16,.62,.45); log(OF+.16,"vo L247, thin and tiny",.62,"vfx","the cry, out of the cloth","our own voice take")

# ==== MIX
def smooth(on,pre,post,r): n=N//48; o=on[:n*48].reshape(n,48).max(1); w=int((pre+post)*1000); c=np.convolve(o,np.ones(w),"full")[int(pre*1000):][:n]>0; k=np.hanning(int(r*1000)+2); c=np.convolve(c.astype(float),k/k.sum(),"same"); return np.interp(np.arange(N)/48,np.arange(n),c)
sp=smooth(act,.10,.16,.14); D_=dict(orch=.31,koto=.36,air=.55,sfx=.58,key=.68,vfx=.42); LIFT=dict(orch=1.70,koto=1.50,air=1.1,sfx=1.15,key=1.1,vfx=1.)
sp*=1-seg(s2-.02,wd("L11",2)-.05,.025); R={k:B[k]*LIFT[k]*(1-(1-g)*sp) for k,g in D_.items()}                      # 10: the second stop falls between two sentences
def hush(p,q,g=0.,r=.03,ks=("orch","koto","air")):
    for k in ks: R[k]*=1-(1-g)*seg(p,q,r)
hush(S["9"]-.02,C["lampOut"]-.01,0,.012); hush(S["12a"]-.01,C["lips"]-.10,.10,.012); hush(S["20a"]+.35,S["21"]-.20,0,.15); hush(C["clothStops"],TK-.01,0,.012); hush(97.50,LW-.02,.0,.05)
hush(C["whisper"][0]-.06,S["12a"],.50,.08,("orch",)); hush(TK+.40,OF+.30,.0,.03,("orch",)); hush(END-.004,DUR+1,0,.004,("orch","koto","air","sfx","vfx"))
low=1-0*tt; g=np.clip((tt-CD-.03)/.10,0,1)*np.clip((CO+.22-tt)/.22,0,1)                       # the cloth over our own ears: the world goes dull, and opens again
for k in ("orch","koto","air","sfx","vfx"):
    i,j=int((CD-1)*SR),int((CO+1)*SR); d=band(R[k][:,i:j],0,330,3); R[k][:,i:j]=R[k][:,i:j]*(1-g[i:j])+d*g[i:j]*1.2
for k in ("sfx","key"): R[k]=np.where(np.abs(R[k])>.55,np.sign(R[k])*(.55+.35*np.tanh((np.abs(R[k])-.55)/.35)),R[k])
VX=B["vox"]; rest=sum(R.values()); lev=lambda x,p,q: 10*np.log10(np.mean(x[...,int(p*SR):int(q*SR)]**2)+1e-10); r4=lambda x: band(x,1000,4000)
vk=kw(VX.mean(0)); rk=kw(rest.mean(0)); v4=r4(VX.mean(0)); q4=r4(rest.mean(0)); trim=np.ones(N); WANT=8.0; LESS=dict(L04=6.1,L11=6.6,L16=6.6,L02=7.,L18=7.)
for k,q in L.items():
    p1=SC if k=="L25" else q["voEnd"]; i,j=int(q["at"]*SR),int(p1*SR); w=sp[i:j]>.6; z=lambda x: 10*np.log10(np.mean(x[i:j][w]**2)+1e-10)          # measured while he speaks, not in his pauses
    W_=LESS.get(k,WANT); d=min(z(vk)-z(rk)-W_,z(v4)-z(q4)-W_+1.2)
    if d<0: trim=np.minimum(trim,1-(1-10**(d/20))*sp*seg(q["at"]-.12,p1+.18,.02))
rest=rest*trim; mix=rest+VX; mix[:,-int(.02*SR):]*=np.linspace(1,0,int(.02*SR))
# ---- master: -14 LUFS, true peak <= -1 dB
raw=OUT+".f32"; pk=.9/np.abs(mix).max(); (mix*pk).T.astype(np.float32).tofile(raw); inp=["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",raw]
def meas(args): s=subprocess.run(args+["-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr.rsplit("Summary",1)[1]; return float(s.split("I:")[1].split("LUFS")[0]),float(s.split("Peak:")[1].split("dBFS")[0]),float(s.split("LRA:")[1].split("LU")[0])
gain=-14-meas(inp)[0]
for _ in range(5):
    subprocess.run(inp+["-v","error","-af",f"volume={gain:.3f}dB,aresample=192000,alimiter=limit=0.84:attack=3:release=70:level=false,aresample={SR}","-ar",str(SR),"-ac","2","-c:a","pcm_s16le",OUT],check=True); I,TP,LRA=meas(["ffmpeg","-hide_banner","-i",OUT])
    if abs(I+14)<.08: break
    gain+=-14-I
os.remove(raw); G=pk*10**(gain/20)
for nm,x in (("vo",VX),("fx",(R["sfx"]+R["key"]+R["air"]+R["vfx"])*trim),("music",(R["orch"]+R["koto"])*trim)):
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-c:a","pcm_s16le",OUT.replace(".wav",f"-{nm}.wav")],input=np.clip(x*G,-1,1).T.astype(np.float32).tobytes(),check=True)
full=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",OUT,"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).T.astype(float)
# ---- the notes that were played, kept in the repo
if RAW or not os.path.exists(IDX):
    idx={}; [os.remove(f) for f in glob.glob(AS+"/notes/*.ogg")]
    for k,v in NOTES.items():
        for m,l,f in v:
            if f in USED: o=f"{AS}/notes/{k}-{m}-{l}.ogg"; subprocess.run(["ffmpeg","-v","error","-y","-t","9","-i",f,"-ar",str(SR),"-ac","2","-c:a","libvorbis","-q:a","6",o],check=True); idx.setdefault(k,[]).append((m,l,o))
    json.dump(idx,open(IDX,"w"),indent=0)
# ---- what a deaf mixer can check
rk=kw(rest.mean(0)); q4=r4(rest.mean(0)); mm=kw(((R["orch"]+R["koto"])*trim).mean(0)); ff=kw(((R["sfx"]+R["key"]+R["air"]+R["vfx"])*trim).mean(0)); rows=[]; P=lambda p,q: round(lev(full,p,q),1)
for k,q in L.items(): p0,p1=q["at"],(SC if k=="L25" else q["voEnd"]); i0,i1=int(p0*SR),int(p1*SR); w=sp[i0:i1]>.6; z=lambda x: 10*np.log10(np.mean(x[i0:i1][w]**2)+1e-7); rows.append((k,q["who"],round(LUF[k]+20*np.log10(G),1),round(z(vk)-z(rk),1),round(z(v4)-z(q4),1),round(z(vk)-z(ff),1),round(z(vk)-z(mm),1),round(20*np.log10(trim[int((p0+p1)/2*SR)]),1)))
j=np.abs(np.diff(full,axis=1)).max(0); cl=[(round(float(i/SR),3),round(float(j[i]),2)) for i in np.argsort(j)[-60::10]]
h=int(.1*SR); lv=np.array([lev(full,i*.1,i*.1+.1) for i in range(int(DUR*10))]); quiet=[]; i=0
while i<len(lv):
    n=i
    while n<len(lv) and lv[n]<-42: n+=1
    if n-i>=3: quiet.append((round(i*.1,1),round(n*.1,1)))
    i=max(n,i+1)
rep=[f"Was it like this? sound mix. {OUT}: {I} LUFS, true peak {TP} dBTP, LRA {LRA} LU, {full.shape[1]/SR:.3f} s (timing.json end {DUR}), master gain {gain:.1f} dB","",
"VOICE OVER BED   line who | loudness LUFS | over everything (K dB) | 1-4 kHz dB | over effects | over music | extra trim of the bed"]+["  %-4s %s  %6.1f  %5.1f  %5.1f  %5.1f  %5.1f  %5.1f"%r for r in rows]+["worst margin %s, worst 1-4 kHz %s, line loudness spread %.1f..%.1f"%(min(rows,key=lambda r:r[3])[:4:3],min(rows,key=lambda r:r[4])[0:5:4],min(r[2] for r in rows),max(r[2] for r in rows)),"",
"LEVEL PER SHOT (dB rms)  "+" ".join(f"{s['shot']}:{P(s['t0'],s['t1'])}" for s in TM["shots"]),"quieter than -42 dB for .3 s+: "+str(quiet),"steepest samples at "+str(sorted(cl)),"",
"CREDIT LINES THE POST NEEDS"]+[f"  \"{v[1]}\" by {v[2]} (freesound.org/s/{v[0]}), {v[3]}" for k,v in SRC.items() if v[3]!="CC0" and any(q[1].startswith(k+"-") for q in LOG)]+["","SOURCES"]+[f"  {k}: \"{v[1]}\" by {v[2]}, https://freesound.org/s/{v[0]}/, {v[3]}" for k,v in SRC.items()]+["  assets/sfx/real: FSD50K, CC0 (manifest.json there); assets/sfx/selkie: freesound, CC0 (SOURCES.md there); orchestra: VSCO 2 Community Edition, CC0","","EVERY PLACED SOUND  film second | file | dB | bus | what | licence"]+["  %6.2f  %-34s %6.1f  %-5s %s  [%s]"%q for q in sorted(LOG,key=lambda q:q[0])]
open(OUT.replace(".wav","-report.txt"),"w").write("\n".join(rep)+"\n"); json.dump(dict(sounds=sorted(LOG,key=lambda q:q[0]),lines=rows,lufs=I,tp=TP),open(OUT.replace(".wav","-cues.json"),"w"),indent=0)
open(f"{AS}/SOURCES.md","w").write("# The Noppera-bo's own recordings (24 Dec 2026)\nCut by `storyboards/series/legend/noppera/noppera-mix.py` (table SRC) out of the high-quality previews of freesound.org; licence as shown on each page on 24 Dec 2026. `notes/` = single notes of VSCO 2 Community Edition (CC0, https://github.com/sgossner/VSCO-2-CE).\n\n| files | recording | author | source | licence |\n|---|---|---|---|---|\n"+"".join(f"| `{k}-*` | {v[1]} | {v[2]} | https://freesound.org/s/{v[0]}/ | {v[3]} |\n" for k,v in SRC.items()))
print("\n".join(rep[:rep.index("CREDIT LINES THE POST NEEDS")]))
