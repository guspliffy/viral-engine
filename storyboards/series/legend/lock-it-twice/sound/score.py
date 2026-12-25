#!/usr/bin/env python3
"""Lock it twice: the music, on recorded instruments (25 Dec 2026). lock-mix.py calls build(timing) on every run, so a new clock needs no extra step: numpy + ffmpeg only.
Every time comes from timing.json; every note is a real recording out of sound/instr/ (index.json; cut from the big libraries once by --pull). 3w: one wrong chord, cut dead by the slam; the bolts of 3b stand alone. No synth, no standing drone: whatever holds, bends or swells.
THE TUNE = a lullaby of seven notes in D minor: A3 D4 F4 / E4 F4 C#4 / D4. The last note is home, and it never comes in the dark: 6a the first three. 13: six, and the stripe stands where the seventh belongs.
15-19: the same notes low and fast under the orchestra. 21-22: in D MAJOR: the music itself believes in the morning, and gets all seven. 10m: one single guitar note. 23a: it starts once more and breaks off in the middle of a note (cue `moon`).
Instruments, all CC0: strings, brass, timpani, big drums = VSCO 2 CE (github.com/sgossner/VSCO-2-CE); frame drum = VCSL (github.com/sgossner/VCSL); nylon guitar and accordion = freesound recordings, CC0, numbers in GTR and ACC (as in Count the brothers).
  python3 score.py                                   -> /tmp/l2-score-*.wav and a level print
  python3 score.py --pull <folder with vsco/ vcsl/ src/<number>.mp3>     only when a NEW instrument or pitch is wanted: cuts what the score uses into sound/instr/"""
import sys, os, json, re, subprocess, hashlib
import numpy as np
H=os.path.dirname(os.path.abspath(__file__)); I=H+"/instr"; SR=48000
PC=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11); midi=lambda n: n if not isinstance(n,str) else PC[n[0]]+(n[1]=="#")-(n[1]=="b")+12*(int(n[-1])+1)
P1="vsco/VSCO 1 Percussion/"
INST=dict(vln=("vsco/Strings/Violin Section/Trem","v1","v2"),vla=("vsco/Strings/Viola Section/trem","v1","v2"),vc=("vsco/Strings/Cello Section/trem","v1","v2"),cb=("vsco/Strings/Solo Contrabass/Trem","v1","v2"),
 vns=("vsco/Strings/Violin Section/susVib","v1","v3"),vas=("vsco/Strings/Viola Section/susvib","v1","v3"),vcs=("vsco/Strings/Cello Section/susvib","v1","v3"),cbs=("vsco/Strings/Solo Contrabass/SusVib","v1","v3"),vs=("vsco/Strings/Solo Violin/Arco Vib","p","f"),
 spv=("vsco/Strings/Violin Section/Spic","v1","v2"),spa=("vsco/Strings/Viola Section/spic","v1","v2"),spc=("vsco/Strings/Cello Section/spic","v1","v2"),spb=("vsco/Strings/Solo Contrabass/Spic","v1","v3"),
 trb=("vsco/Brass/Tenor Trombone/sus","v1","v3"),tba=("vsco/Brass/Tuba/sus","v1","v3"),hrn=("vsco/Brass/F Horn/sus","v1","v3"),gtr=("","",""),acc=("","",""))
GTR=((361576,110),(361573,131),(8389,147),(361580,155.5),(8402,196),(8391,440),(361584,523)); ACC=((333714,57),(333711,60),(333716,61),(333720,64),(333723,66),(333724,68),(333712,70),(333718,72),(333715,74),(333719,76),(333721,77),(333725,79),(333713,81),(333717,84),(333722,88))
PLUCK={"spv","spa","spc","spb","gtr"}                                          # ring out, never looped
DR=dict(frame="vcsl/Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v2_rr1_Sum.wav",frame2="vcsl/Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v2_rr2_Sum.wav",frameF="vcsl/Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v3_rr1_Sum.wav",
 bdp=P1+"drums/bass/bdrum_mp_1.wav",bdf=P1+"drums/bass/bdrum_f_1.wav",bdF=P1+"drums/bass/bdrum_fff_1.wav",gim=P1+"drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_mf_1.wav",gif=P1+"drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_f_1.wav",gig=P1+"drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav",
 cym=P1+"varMetal/Cymbals/susp/susp_hit_softmall_roll2_cresc.wav",timp1="vsco/Percussion/Timpani/Timpani1_Hit_v3_rr1_Sum.wav",timp3="vsco/Percussion/Timpani/Timpani3_Hit_v3_rr1_Sum.wav",timp4="vsco/Percussion/Timpani/Timpani4_Hit_v4_rr1_Sum.wav",roll1="vsco/Percussion/Timpani/Rolls/Timpani1_Roll_v5_rr1_Sum.wav",roll3="vsco/Percussion/Timpani/Rolls/Timpani3_Roll_v5_rr1_Sum.wav")
def dec(p,ch=1,t=None): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p]+(["-t",str(t)] if t else [])+["-ar",str(SR),"-ac",str(ch),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).astype(float)
class Bank:
    def __init__(s,pull=None):
        s.v,s.mem,s.used,s.notes=pull,{},{},{}
        if not pull:
            j=json.load(open(I+"/index.json")); s.drums=j["drums"]
            for k,m,v,f in j["notes"]: s.notes.setdefault(k,[]).append((m,v,f"{I}/{f}"))
            return
        s.drums={k:f"{pull}/{p}" for k,p in DR.items()}
        for k,(d,q,l) in INST.items():
            if d:
                for f in sorted(os.listdir(f"{pull}/{d}")):
                    m=re.search(r"_([A-G]#?\d)_(v\d|f|p)(?:_|\.)",f)
                    if m and m[2] in (q,l) and not re.search("rr2",f,re.I): s.notes.setdefault(k,[]).append((midi(m[1])+(0 if k=="vs" else 12),m[2],f"{pull}/{d}/{f}"))
        for i,g in GTR:                                                        # exact pitch of a guitar note: its strongest partial near the guess
            x=dec(f"{pull}/src/{i}.mp3")[int(.15*SR):int(1.35*SR)]; F=np.abs(np.fft.rfft(x*np.hanning(len(x)),1<<20)); f=np.fft.rfftfreq(1<<20,1/SR); k=np.abs(f-g)<g*.05; s.notes.setdefault("gtr",[]).append((round(69+12*np.log2(float(f[k][np.argmax(F[k])])/440),3),"",f"{pull}/src/{i}.mp3"))
        for i,m in ACC: s.notes.setdefault("acc",[]).append((m,"",f"{pull}/src/{i}.mp3"))
    def load(s,p,even):
        if p not in s.mem:
            a=dec(p,1,7); e=np.abs(a); a=a[max(0,int(np.argmax(e>.05*e.max()))-int(.008*SR)):]
            s.mem[p]=a/(np.sqrt((a[int(.3*SR):int(1.5*SR)]**2).mean())+1e-9)*.08 if even else a/np.abs(a).max()*.6
        return s.mem[p]
    def drum(s,k): p=s.drums[k] if s.v else f"{I}/{s.drums[k]}"; s.used[p]=("drum",k); return s.load(p,False)
def ir(seed,sec=1.3):                                                          # a small room round everything
    n=int(sec*SR); f=np.fft.rfftfreq(n,1/SR); x=np.random.RandomState(seed).randn(n)*np.exp(-np.arange(n)/SR*4.5); x=np.fft.irfft(np.fft.rfft(x)/np.sqrt((1+(220/np.maximum(f,1))**4)*(1+(f/5000)**4)),n); return x/np.sqrt((x**2).sum())
class Cue:
    def __init__(s,b,sec): s.b,s.sec,s.x=b,sec,np.zeros((2,int((sec+4)*SR)))
    def put(s,y,t,g,pan=0.):
        i=int(max(0,t)*SR); n=min(len(y),s.x.shape[1]-i)
        if n>0: s.x[0,i:i+n]+=y[:n]*g*min(1,1-pan); s.x[1,i:i+n]+=y[:n]*g*min(1,1+pan)
    def note(s,inst,n,t,dur,g=.5,swell=(1,1),glide=0.,loud=False,att=.03,rel=.15,pan=0.):
        """glide = semitones the note slides over its length; swell = loudness from start to end."""
        if dur<=.03: return
        m=midi(n); q,l=INST[inst][1:]; c=[z for z in s.b.notes[inst] if z[1]==(l if loud else q)] or s.b.notes[inst]; k=min(c,key=lambda z:abs(z[0]-m)); s.b.used[k[2]]=("note",inst,k[0],k[1]); a=s.b.load(k[2],inst not in PLUCK); N=int(dur*SR); u=np.arange(N)/max(1,N)
        pos=np.cumsum(2**((m-k[0]+glide*u)/12)); L=len(a)-2; lo,hi=min(int(.6*SR),L//3),L-int(.3*SR)
        if inst not in PLUCK and pos[-1]>hi: o=pos>hi; z=(pos[o]-hi)%(2*(hi-lo)); pos[o]=np.where(z<hi-lo,hi-z,2*lo-hi+z)
        ok=pos<L; i=np.minimum(pos.astype(int),L); f=pos-i; y=(a[i]*(1-f)+a[i+1]*f)*ok; w=np.minimum(1,np.arange(N)/(att*SR))*np.minimum(1,(N-np.arange(N))/(min(rel,dur*.6)*SR))
        s.put(y*np.sin(np.clip(w,0,1)*np.pi/2)**1.5*np.geomspace(max(swell[0],.02),max(swell[1],.02),N),t,g,pan)
    def chord(s,inst,ns,*a,**k):
        for j,n in enumerate(ns): s.note(inst,n,*a,pan=(j-(len(ns)-1)/2)*.4,**k)
    def drum(s,k,t,g=.8,dur=4.,rate=1.,swell=None,fade=.4,pan=0.):
        a=s.b.drum(k); N=int(min(dur,len(a)/SR/rate-.02)*SR)
        if N<200: return
        pos=np.arange(N)*rate; i=pos.astype(int); f=pos-i; y=(a[i]*(1-f)+a[np.minimum(i+1,len(a)-1)]*f)*np.minimum(1,(N-np.arange(N))/(fade*SR)); s.put(y if swell is None else y*np.geomspace(*swell,N),t,g,pan)
    def done(s,wet=.17):
        M=s.x.shape[1]; n=int(1.3*SR); k=1<<int(np.ceil(np.log2(M+n))); f=np.fft.rfftfreq(k,1/SR); hp=1/np.sqrt(1+(34/np.maximum(f,1e-3))**4)
        return np.stack([np.fft.irfft(np.fft.rfft(s.x[c],k)*(1+wet*np.fft.rfft(ir(5+c),k))*hp,k)[:int(round(s.sec*SR))] for c in (0,1)])
def gate(x,spans):                                                             # (from, to, seconds the sound takes to die at `from`)
    t=np.arange(x.shape[1])/SR; g=np.ones(len(t))
    for p,q,f in spans: g=np.minimum(g,1-np.clip((t-p)/f+1,0,1)*np.clip((q-t)/.004,0,1))
    return x*g

TUNE=["A3","D4","F4","E4","F4","C#4","D4"]; TUNEM=["A3","D4","F#4","E4","F#4","C#4","D4"]
def score(TM,b):
    C=TM["cues"]; L=TM["lines"]; END=TM["end"]; S={s["shot"]:s["t0"] for s in TM["shots"]}; Z={s["shot"]:s["t1"] for s in TM["shots"]}
    a=lambda k:L[k]["at"]; e=lambda k:L[k]["voEnd"]; wd=lambda k,i:L[k]["words"][i][1]
    folk,held,orch=(Cue(b,END) for _ in range(3)); RN=np.random.RandomState(11)          # a hand, not a machine: every pluck a little early, late, soft
    def g_(n,t,g=.5,dur=2.4,pan=-.12,rel=.25): folk.note("gtr",n,t-.008+RN.uniform(-.005,.007),dur,g=g*RN.uniform(.93,1.05),att=.0005,rel=rel,pan=pan)
    def acc(ns,t,dur,g=.2,sw=(.35,1.),rel=.16):
        for j,n in enumerate(ns): folk.note("acc",n,t+.012*j,dur,g=g,swell=sw,att=.09,rel=rel,pan=.28+.05*j)
    def heart(t,g=.4,gap=.22,c=folk): c.drum("frame",t-.004,g*.85,1.2,rate=.66); c.drum("frame2",t+gap,g*.50,1.2,rate=.63)
    ch=orch.chord; nt=orch.note; dr=orch.drum
    def tutti(q,d,g=1.,top=("D5","Eb5","Ab5","A5"),low=("D2","Eb2"),sw=(1.4,.25),rel=.05):
        ch("vln",list(top),q,d,g=.60*g,swell=sw,loud=True,att=.004,rel=rel); ch("vla",["F4","G#4"],q,d,g=.58*g,swell=sw,loud=True,att=.004,rel=rel); ch("vc",[midi(n)+12 for n in low],q,d,g=.75*g,swell=sw,loud=True,att=.004,rel=rel); ch("cb",list(low),q,d,g=.85*g,swell=sw,loud=True,att=.004,rel=rel)
        ch("tba",list(low),q,d,g=.75*g,swell=sw,loud=True,att=.010,rel=rel); ch("trb",["A3","Eb4"],q,d,g=.62*g,swell=sw,loud=True,att=.010,rel=rel); ch("hrn",["D4","G#4"],q,d,g=.5*g,swell=sw,loud=True,att=.018,rel=rel); dr("bdF",q,1.*g,min(d+.6,2.2)); dr("timp1",q,.85*g,min(d+.6,2.)); dr("gig",q,.75*g,min(d+.4,1.5))
    # ==== 1-3 a pulse from the first frame: quick low strings and the drum, a guitar that keeps asking; the strokes hurry; then it is sucked away
    H=C["wolfFace"]; HO=H-.22; X=C["slam"]; t=.02; k=0; dr("bdp",.0,.45,1.); nt("cbs","D2",0,1.9,g=.40,swell=(1.,.4),att=.01,rel=.3)
    while t<HO-.04:
        u=t/HO; nt("spc",("D2","D3","A2","D2","Eb3","A2")[k%6],t,.3,g=(.66 if k%3==0 else .42)*(1+.55*u)*(.6 if S["2"]<t<e("L02") else 1),loud=u>.45,att=.002); k%6==0 and heart(t,.46+.25*u); u>.68 and nt("spa",("D4","Eb4")[k%2],t,.24,g=.34*u,loud=True,att=.002,pan=.3)
        t+=.36-.17*u**1.5; k+=1
    for q,n in ((.02,"D3"),(.74,"A3"),(1.46,"F4"),(S["2"]+.02,"E4"),(S["2"]+1.08,"C#4")): g_(n,q,.55 if q<.1 else .40,1.6)
    nt("vcs","D3",e("L02")-.1,HO-e("L02")+.1,g=.50,swell=(.12,1.2),glide=2,att=.2,rel=.03); ch("vla",["A4","Bb4"],S["3a"],HO-S["3a"],g=.30,swell=(.08,1.3),glide=2,loud=True,att=.2,rel=.03); ch("vln",["E5","F5"],C["swing"]+.3,HO-C["swing"]-.3,g=.22,swell=(.06,1.4),glide=2,loud=True,att=.2,rel=.03)
    # 3w THE FACE: the whole orchestra on one wrong chord; what is left of it climbs with the growl; the slam cuts it off in the middle. Then no music at all: the two bolts stand alone
    tutti(H,.42,.95,top=("D5","Eb5","G#5","A5"),sw=(1.5,.30),rel=.10); D=X-H-.14; q=H+.14
    ch("vln",["G#4","A4","Eb5"],q,D,g=.42,swell=(.12,1.7),glide=8,loud=True,att=.08,rel=.004); ch("vc",["D2","Eb2"],q,D,g=.75,swell=(.25,1.6),glide=1,loud=True,att=.08,rel=.004); ch("trb",["D3","G#3"],q,D,g=.45,swell=(.12,1.5),glide=2,loud=True,att=.08,rel=.004); dr("roll3",q,.8,D,swell=(.08,1.4),fade=.004)
    # ==== 4 a low string under Mama, a step down for every sentence; the bump stops it
    for n,q,z in (("D2",S["4a"]+.05,S["4b"]+.05),("C2",S["4b"]+.02,wd("L04",7)),("Bb1",wd("L04",7),C["bump"]-.03),("A1",C["bump"]+.35,S["5"]+.05)): nt("vcs",midi(n)+0,q,z-q,g=.62,swell=(.35,1.),att=.18,rel=.10); nt("cbs",midi(n)+0,q,z-q,g=.40,swell=(.35,1.),att=.18,rel=.10)
    nt("vas","F3",S["4a"]+.4,C["bump"]-S["4a"]-.43,g=.26,swell=(.2,1.),glide=-1,att=.4,rel=.02); heart(S["4a"]+.05,.34); heart(S["4b"]+.05,.38); heart(C["bump"]+.55,.40); heart(C["bump"]+1.25,.40); heart(C["bump"]+2.0,.40)
    nt("vns","A4",C["cheek"]+.1,S["5"]-C["cheek"]-.1,g=.16,swell=(.2,1.),glide=1,att=.4,rel=.06)
    # ==== 5-6 the guitar, sad and kind: one low string for every empty bed, a little figure over it; then the lullaby begins and is handed over with the boy's face
    for k,(q,n,f) in enumerate(zip(C["beds"],("D3","C3","Bb2","G2","A2"),(("A3","F4"),("G3","E4"),("F3","D4"),("G3","Bb3"),("E3","C#4")))): g_(n,q,.58,1.4); d=(C["beds"][1]-C["beds"][0])/3; g_(f[0],q+d,.32,1.); g_(f[1],q+2*d,.38,1.)
    acc(["F3","A3"],C["beds"][0],1.1,.13); acc(["D3","G3"],C["beds"][2],.95,.13); acc(["E3","A3"],C["beds"][4]-.05,.5,.12)
    w=(S["6b"]-S["6a"])/3
    for k,n in enumerate(TUNE[:3]): g_(n,S["6a"]+.05+k*w,.52,1.8)
    g_("D3",S["6a"]+.05,.42,1.6); w=(S["7"]-S["6b"])/4
    for k,n in enumerate(("Bb2","F4","D4","A3")): g_(n,S["6b"]+.04+k*w,.50 if k==0 else .40,1.6)      # the same notes under the other face, a warmer string below
    acc(["D3","F3"],S["6b"]+.05,1.35,.15)
    q=S["7"]+.02; M=a("L08")+.02; g_("A2",q,.44,.8); heart(q,.5,.20); nt("vla","E4",q-.4,M-q+.4,g=.26,swell=(.05,1.2),glide=1,att=.2,rel=.004)                    # and on "Midnight." it all stops
    # ==== 8-12 ONE held high string that slowly bends, always a step further; a heart under it that hurries; from the ribbon on low strings climb behind it
    ST=[(C["fingers"]+.05,"A5",.21),(wd("L09",1),"Bb5",.22),(S["8b"],"B5",.23),(a("L10"),"C6",.24),(S["9a2"],"C#6",.25),(a("L11"),"D6",.26),(S["10"],"Eb6",.27),(C["drop"]+.1,"E6",.29),(S["11"],"F6",.30),(C["turn"],"F#6",.32),(S["12"],"G6",.33)]; STOP=e("L14")
    for j,(q,n,g) in enumerate(ST): z=ST[j+1][0]+.10 if j+1<len(ST) else STOP; held.note("vs",midi(n)-5,q,z-q,g=g*1.35,swell=(.7,1.1),glide=.85 if j%2==0 else .6,loud=j>6,att=.16,rel=.12 if j+1<len(ST) else .012,pan=.12*(-1)**j); j>=1 and held.note("vln",midi(n)-10,q,z-q,g=g*1.0,swell=(.6,1.2),glide=.9,att=.25,rel=.12 if j+1<len(ST) else .012,pan=-.3*(-1)**j)
    t=C["eyesOpen"]+.05; g=.34
    while t<STOP-.3: u=(t-C["eyesOpen"])/(STOP-C["eyesOpen"]); heart(t,.34+.34*u,.22-.06*u,held); t+=1.12-.50*u
    BS=[(S["9a"],"D2"),(S["9a2"],"Eb2"),(a("L11"),"E2"),(S["10"],"F2"),(C["drop"]+.1,"F#2"),(S["11"],"G2"),(C["turn"],"Ab2"),(S["12"]-.1,"A2")]
    for j,(q,n) in enumerate(BS): z=BS[j+1][0]+.05 if j+1<len(BS) else STOP; held.note("vc",n,q,z-q,g=.26+.05*j,swell=(.45,1.2),glide=.5,loud=j>3,att=.25,rel=.08 if j+1<len(BS) else .012,pan=-.15); j>2 and held.note("cb",n,q,z-q,g=.26+.04*j,swell=(.45,1.2),loud=j>4,att=.25,rel=.08 if j+1<len(BS) else .012,pan=.15)
    g_("D4",C["give"]+.02,.42,S["10"]-C["give"]+.5,rel=.4)      # 10m: a memory, one soft note
    q=C["armOut"]; held.chord("spa",["E4","F4","Bb4"],q,.4,g=.75,loud=True,att=.002); held.drum("gim",q,.55,1.); q=C["knot"]; held.chord("spc",["D3","Eb3"],q,.3,g=.5,att=.002); q=C["stepBack"]; held.drum("gim",q,.35,.9)
    for j in range(int((STOP-C["turn"])/.17)): held.note("spc",("Ab2","A2")[j%2],C["turn"]+j*.17,.25,g=.22+.035*j,att=.002)       # quick low strokes as he turns his head
    q=C["snap"]; tutti(q,.75,.80,sw=(1.3,.10),rel=.2); dr("gif",q+.30,.42,.6,fade=.2); dr("gif",q+.52,.34,.6,fade=.2)
    # ==== 13 the lullaby; its last note belongs on the stripe and doesn't come
    X=C["sleeve"]; st=min(.47,(X-S["13a"]-.10)/6)
    for k,n in enumerate(TUNE[:6]): q=X-(6-k)*st; g_(n,q,.60,min(2.,X-q+.02),rel=.03); k in (0,3) and g_(("D3","A2")[k//3],q,.42,X-q+.02,rel=.03)
    acc(["D4","F4"],X-6*st,3*st,.09,(.4,.9)); acc(["C#4","E4"],X-3*st,3*st+.01,.09,(.5,1.),rel=.03)
    q=X+.30; nt("vcs","A2",q,S["14a"]-q+.15,g=.40,swell=(.12,1.1),glide=-1,att=.3,rel=.1); nt("cbs","E2",S["14a"],S["14b"]-S["14a"]+.1,g=.45,swell=(.2,1.),glide=-1,att=.3,rel=.1); nt("vs","G#5",S["14a"]+.05,S["14b"]-S["14a"],g=.16,swell=(.15,1.),glide=1,att=.4,rel=.05)
    # ==== 14b joints (the mix) over low strings: one cello sings the lullaby far down, a wall grows over it, note by note
    G0,CL,U=C["grow"],C["close"],C["unfold"]; w=(S["15"]-S["14b"])/6.2
    for k,n in enumerate(("A2","D3","F3","E3","F3","C#3")): nt("vcs",n,S["14b"]+.05+k*w,w+.10,g=.95,swell=(.7,1.),loud=True,att=.08,rel=.10)
    WL=(("cb","D2"),("vc","Eb3"),("vla","A3"),("vla","Bb3"),("vln","E4"),("vln","G#4"),("vln","C#5"))
    for k,(i,n) in enumerate(WL): q=G0+k*(S["15"]-G0-.45)/len(WL); nt(i,n,q,S["15"]-q-.015,g=.46,swell=(.10,1.3),glide=.6*(k%2),loud=True,att=.12,rel=.012,pan=(-1)**k*.45)
    dr("roll3",CL-.2,.7,S["15"]-CL+.18,swell=(.04,1.1),fade=.02)
    # ==== 15-19 THE ORCHESTRA, the only time it is all there. One engine runs through it (quick low strings, drums, the lullaby as a brass call); it steps up and hurries, and breaks off dead at klack4
    END_=C["klack4"]-.03
    def eng(p,q,st0,st1,root,lift=0,g=1.,bra=True):                             # strokes from p to q, st0 -> st1 seconds apart; the root climbs `lift` half steps on the way
        t=p; k=0
        while t<q-.03:
            u=(t-p)/(q-p); s_=st0+(st1-st0)*u; r=midi(root)+int(round(lift*u)); n=r+(0,12,3,12,1,12,7,12)[k%8]; hi=k%4==0; v=g*(.80 if hi else .55)
            nt("spc",n,t,.28,g=v,loud=True,att=.002,pan=-.2); nt("spb",r-12 if r-12>=26 else r,t,.28,g=v*.9,loud=True,att=.002) if k%2==0 else None; nt("spa",n+12,t,.26,g=v*.62,loud=True,att=.002,pan=.25); nt("spv",r+24+(0,3,1,0)[k%4],t,.24,g=v*.55*(.6+.6*u),loud=True,att=.002,pan=.35*(-1)**k)
            hi and dr("timp1" if k%8==0 else "timp3",t,.50*g,.6,fade=.2); k%8==0 and dr("bdf",t,.55*g,.7,fade=.3); k%8==6 and dr("gim",t,.38*g,.5,fade=.2); t+=s_; k+=1
    def call(ns,p,q,g=.5,up=0):                                                # the lullaby as a call of the low brass
        w=(q-p)/len(ns)
        for k,n in enumerate(ns): nt("trb",midi(n)-12+up,p+k*w,w*1.02,g=g,swell=(1.1,.8),loud=True,att=.02,rel=.05,pan=.15); nt("hrn",midi(n)+up,p+k*w,w*1.02,g=g*.8,swell=(1.1,.8),loud=True,att=.03,rel=.05,pan=-.25); nt("tba",midi(n)-24+up,p+k*w,w*1.02,g=g*.8,swell=(1.1,.8),loud=True,att=.02,rel=.05)
    # 15: a blow; then every joint of the wolf lifts the brass by a half step, and leaves one more thin note standing
    q=S["15"]; tutti(q,.32,.85,sw=(1.2,.5),rel=.04); eng(q+.30,S["16a"],.205,.185,"D2",3,.72)
    for k,t in enumerate(U): nt("trb",midi("D3")+k,t+.09,.24,g=.42+.07*k,swell=(1.2,.6),loud=True,att=.015,rel=.05); nt("tba",midi("D2")+k,t+.09,.26,g=.50+.07*k,swell=(1.2,.6),loud=True,att=.015,rel=.05); nt("vln",midi("A4")+k*1,t+.10,S["16a"]-t-.10,g=.12+.02*k,swell=(.15,1.8),loud=True,att=.12,rel=.05,pan=(-1)**k*.5)
    call(("A3","D4","F4","E4"),C["grabArm"],S["16a"],.62); dr("roll1",U[5]+.1,.7,S["16a"]-U[5]-.1,swell=(.05,1.2),fade=.02); tutti(S["16a"],.42,.72,sw=(1.2,.15),rel=.15)
    # 16a: she speaks as at bedtime: the engine only breathes under her, one cello sings; 16b: every claw that opens lifts it; the third holds; the sleeve tears
    q=S["16a"]+.35
    ch("vla",["A3","Bb3"],q,S["16b"]-q,g=.30,swell=(.35,1.1),glide=.5,att=.2,rel=.05); nt("cb","D2",q,S["16b"]-q,g=.55,swell=(.4,1.),att=.2,rel=.05); w=(e("L17")+.25-q)/4
    for k,n in enumerate(("F3","E3","F3","C#3")): nt("vcs",n,q+k*w,w+.08,g=.60,swell=(.8,1.),loud=True,att=.08,rel=.08)
    t=q
    while t<S["16b"]-.1: dr("bdp",t,.50,.7,fade=.3); dr("bdp",t+.19,.32,.6,fade=.3); t+=.60
    O,O2=C["clawOpen"]; TE=C["tear"]
    for k,t in enumerate((O,O2)): ch("spa",[midi("D4")+2*k,midi("Eb4")+2*k],t,.3,g=.85,loud=True,att=.002); ch("spv",[midi("A4")+2*k,midi("Bb4")+2*k],t,.3,g=.65,loud=True,att=.002); dr("gim",t,.55,.7,fade=.2)
    ch("vln",["D5","Eb5","F5"],O,TE-O-.012,g=.42,swell=(.10,1.5),glide=3,loud=True,att=.1,rel=.006); ch("vc",["D3","Eb3"],O,TE-O-.012,g=.60,swell=(.12,1.4),glide=2,loud=True,att=.1,rel=.006); dr("roll3",O2,.8,TE-O2-.01,swell=(.05,1.3),fade=.008)
    eng(TE+.02,S["17a"],.17,.165,"E2",0,.78); tutti(TE,.55,1.0,rel=.12)
    # 17: it breaks the house; the brass call; one stride: everything slides up with the leg, and the ground
    F1,F2=C["crackFrame"]; SD=C["strideDown"]; SS=C["stride"]
    eng(S["17a"],SS+.05,.165,.158,"F2",2,.92); call(TUNE[:4],F2,SS+.05,.60,3);
    for t in (F1,F2): dr("gig",t,.9,.9); ch("trb",["D3","G#3","C#4"],t,.35,g=.60,swell=(1.4,.4),loud=True,att=.008,rel=.08); dr("bdF",t,.7,.8)
    D=SD-SS; ch("vln",["A4","Bb4","E5"],SS,D-.01,g=.60,swell=(.15,1.6),glide=9,loud=True,att=.05,rel=.006); ch("vla",["D4","Eb4"],SS,D-.01,g=.60,swell=(.15,1.5),glide=7,loud=True,att=.05,rel=.006); ch("trb",["D3","G#3"],SS,D-.01,g=.7,swell=(.2,1.5),glide=2,loud=True,att=.05,rel=.006); dr("roll1",SS,.9,D,swell=(.08,1.3),fade=.006); dr("cym",SD-.9,.32,.9,fade=.01)
    tutti(SD,S["18"]-SD+.15,1.15,sw=(1.5,.35),rel=.08); dr("gig",SD+.02,.8,1.2,rate=.8)
    # 18: two bolts that cost time: the orchestra climbs over both of them, higher and faster, all the way to the door
    KI=C["keyIn"]; q=S["18"]; X=S["19a"]; eng(q,X,.156,.100,"F#2",11,1.0)
    for k in range(13): t=q+k*(X-q)/13; z=(X-q)/13; ch("vln",[midi("D5")+k,midi("Eb5")+k],t,z+.03,g=.40+.03*k,swell=(.9,1.1),loud=True,att=.03,rel=.03); ch("trb",[midi("F#3")+k//2,midi("C4")+k//2],t,z*.7,g=.42+.03*k,swell=(1.2,.6),loud=True,att=.012,rel=.04)
    for t in (C["klackO1"],C["klackO2"]): ch("trb",["D3","G#3","C#4"],t+.22,.40,g=.62,swell=(1.4,.5),loud=True,att=.008,rel=.08); dr("timp4",t+.22,.8,.7); dr("bdF",t+.22,.75,.8)      # it answers every bolt
    dr("bdF",KI,.9,.8); ch("tba",["D2","A2"],KI,X-KI,g=.6,swell=(.8,1.3),loud=True,att=.02,rel=.02); ch("hrn",["A3","D4","F4"],C["klackO2"],X-C["klackO2"],g=.62,swell=(.5,1.4),loud=True,att=.05,rel=.02); dr("roll1",X-2.45,.95,2.45,swell=(.08,1.3),fade=.01); dr("cym",X-1.0,.34,1.0,fade=.01)
    # 19: in; the door; then the whole orchestra on one rising scream, and off
    DS=C["doorShutIn"]; tutti(X,.55,1.05,sw=(1.4,.5),rel=.1); eng(X+.02,DS,.125,.112,"C3",3,1.0); call(("D4","F4","E4","F4","C#4"),X+.1,DS,.66,5); tutti(DS,.40,1.15,sw=(1.4,.5),rel=.06)
    q=DS+.18; D=END_-q; ch("vln",["A4","Bb4","E5","F5"],q,D,g=.72,swell=(.10,1.8),glide=7,loud=True,att=.06,rel=.004); ch("vla",["D4","Eb4"],q,D,g=.65,swell=(.10,1.7),glide=6,loud=True,att=.06,rel=.004); ch("vc",["D2","Eb2"],q,D,g=.85,swell=(.12,1.7),loud=True,att=.06,rel=.004); ch("trb",["A3","Eb4"],q,D,g=.75,swell=(.12,1.7),glide=2,loud=True,att=.05,rel=.004); ch("tba",["D2"],q,D,g=.8,swell=(.15,1.6),loud=True,att=.05,rel=.004)
    dr("roll1",q,1.,D,swell=(.08,1.4),fade=.004); dr("roll3",q,.7,D,swell=(.08,1.4),fade=.004); eng(q,END_,.105,.085,"D#3",2,.85)
    # ==== 21-22 D major: guitar, accordion; the lullaby comes home. 22b thins out to two strings, one KLACK and a hole. 23a: once more, and off in the middle of a note
    q=C["lightGrow"]; st=.36; T0=q+.05
    for k,n in enumerate(("D3","A3","D4","F#4")): g_(n,T0+k*.17,.46,2.6)
    acc(["D3","F#3","A3"],T0+.45,2.3,.17,(.2,1.)); q=S["21b"]+.10; HM=a("L23")-.05; w=(HM-q)/6                                            # it comes home on "Mama?"
    for k,n in enumerate(TUNEM): g_(n,q+k*w,.58,2.2); k%3==0 and g_(("G2","A2","D3")[k//3],q+k*w,.46,1.8)
    acc(["G3","B3","D4"],q+.02,w*3,.16,(.5,1.)); acc(["A3","C#4","E4"],q+w*3,w*3,.17,(.8,1.)); acc(["D3","A3","D4","F#4"],q+w*6,S["22a"]+1.6-HM,.17,(1.,.55),rel=.3); orch.note("vcs","D3",q,S["22a"]-q+.8,g=.26,swell=(.3,1.),att=.4,rel=.4)
    q=HM+.36; w=.31; pat=("G2","D3","B3","D4","B3","D3","D3","A3","D4","F#4","D4","A3"); t=q; k=0
    while t<S["22b"]-.05: g_(pat[k%12],t,.42 if k%6 else .50,1.5); t+=w; k+=1
    acc(["G3","B3"],S["22a2"]-.05,S["22b"]-S["22a2"],.13,(.5,1.),rel=.25); orch.chord("vas",["B3","D4"],wd("L23",1)-.1,S["22b"]-wd("L23",1)+.1,g=.16,swell=(.3,1.),att=.5,rel=.2)
    K5=C["klack5"]; g_("A2",S["22b"]+.05,.46,K5-S["22b"]-.12,rel=.1); g_("E3",S["22b"]+.38,.32,K5-S["22b"]-.45,rel=.1)
    M2=C["moon"]; q=S["23a"]+.02
    for k,n in enumerate(TUNEM[:3]): g_(n,q+.29*k,.56,2.,rel=.02)              # still warm; the third note is cut in the middle
    g_("D3",q,.44,2.); acc(["D3","F#3","A3"],q+.05,1.6,.18,(.6,1.2))
    # ---- where it is silent, it is dead silent
    SIL=[(HO,H-.012,.07),(C["slam"]+.004,S["4a"]+.02,.006),(e("L11")+.04,C["armOut"]-.01,.05),(M,C["fingers"],.02),(STOP+.03,C["snap"]-.02,.03),(X:=C["sleeve"],X+.28,.03),(END_+.004,C["lightGrow"]+.02,.004),(K5-.03,S["23a"],.05),(M2,END+4,.004)]
    return {k:gate(c.done(),SIL+([] if k=="folk" else [(S["10m"],S["10"]-.005,.02)]))[:,:int(round(END*SR))] for k,c in (("folk",folk),("held",held),("orch",orch))}
def build(TM): return score(TM,Bank())
if __name__=="__main__":
    TM=json.load(open(H+"/../timing.json")); pull=sys.argv[sys.argv.index("--pull")+1] if "--pull" in sys.argv else None; b=Bank(pull); out=score(TM,b)
    if pull:
        os.makedirs(I,exist_ok=True); [os.remove(f"{I}/{f}") for f in os.listdir(I)]; notes,drums=[],{}
        for p,u in sorted(b.used.items(),key=lambda q:str(q[1])):
            f=(f"drum-{u[1]}" if u[0]=="drum" else f"{u[1]}-{str(u[2]).replace('.','_')}{u[3]}")+".ogg"; x=dec(p,1,7); e=np.abs(x); x=x[max(0,int(np.argmax(e>.05*e.max()))-int(.01*SR)):]; sec=dict(gtr=3.2,acc=3.2,spv=.6,spa=.6,spc=.7,spb=.7).get(u[1],4.2 if u[0]=="note" else 2.6); x=x[:int(sec*SR)]; m=min(len(x),int(.02*SR)); x[-m:]*=np.linspace(1,0,m)
            subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-c:a","libvorbis","-q:a","5","-fflags","+bitexact","-flags:a","+bitexact",f"{I}/{f}"],input=(x/np.abs(x).max()*.8).astype(np.float32).tobytes(),check=True)
            if u[0]=="drum": drums[u[1]]=f
            else: notes.append([u[1],u[2],u[3],f])
        json.dump(dict(notes=notes,drums=drums),open(I+"/index.json","w"),indent=0); print(len(notes),"notes",len(drums),"drums")
    END=TM["end"]
    for k,x in out.items(): print(k,"peak",round(float(np.abs(x).max()),2),"| per second dB:"," ".join(str(int(20*np.log10(np.sqrt((x[:,i*SR:(i+1)*SR]**2).mean())+1e-6))) for i in range(int(END)))); subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-",f"/tmp/l2-score-{k}.wav"],input=(x/max(1,np.abs(x).max())).T.astype(np.float32).tobytes(),check=True)
