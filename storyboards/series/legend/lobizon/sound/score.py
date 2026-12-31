#!/usr/bin/env python3
"""Count the brothers: the music, on recorded instruments (24 Dec 2026) -> sound/tune.ogg, folk.ogg, orch.ogg (each as long as the film, from 0.00; every time comes from timing.json).
THE TUNE = seven notes in A minor, one a bed: A3 C4 E4 / D4 C4 B3 / A2. 4: six, and the last string is damped. 19: six, cut off where the seventh belongs. 22c: she counts, low strings, and the seventh is the blow of 23.
28: all seven, and the last is B flat, half a step off. The same B flat sounds under the red earth in 10b.
Instruments, all CC0: nylon guitar (freesound: SpeedY 8389 8391 8402, j_e_f_f_g 361573 361576 361580 361584), accordion (freesound: hammondman 333711-333725); strings, brass, timpani, big drum = VSCO 2 CE; frame drum = VCSL.
  python3 storyboards/series/legend/lobizon/sound/score.py <folder with vsco/ vcsl/ (see tools/sound/horror-cues.py) and src/<id>.mp3 (freesound previews)>     numpy + scipy + ffmpeg"""
import sys, os, json, subprocess, importlib.util
import numpy as np
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(H,"../../../../.."); V=os.path.abspath(sys.argv[1])
sp=importlib.util.spec_from_file_location("hc",R+"/tools/sound/horror-cues.py"); hc=importlib.util.module_from_spec(sp); sp.loader.exec_module(hc); SR=hc.SR
hc.INST={k:v for k,v in hc.INST.items() if not v[0].startswith(hc.V2)}
hc.INST.update(trb=("Brass/Tenor Trombone/sus",r"_([A-G]#?\d)_(v\d)","v1","v3",12),tba=("Brass/Tuba/sus",r"_([A-G]#?\d)_(v\d)","v1","v3",12),hrn=("Brass/F Horn/sus",r"_([A-G]#?\d)_(v\d)","v1","v3",12),spb=("Strings/Solo Contrabass/Spic",r"_([A-G]#?\d)_(v\d)","v1","v3",12))
hc.PLUCK=hc.PLUCK|{"gtr","spb"}; B=hc.Bank(V+"/vsco"); hz=lambda f: 69+12*np.log2(f/440)
os.makedirs(V+"/wav",exist_ok=True)
def add(inst,i,m):
    p=f"{V}/wav/{i}.wav"
    if not os.path.exists(p): subprocess.run(["ffmpeg","-v","error","-y","-i",f"{V}/src/{i}.mp3","-t","6","-ar",str(SR),"-ac","1",p],check=True)
    B.notes.setdefault(inst,[]).append((m,"",f"../wav/{i}.wav")); hc.INST[inst]=("","","","",0)
def f0(i,guess):                                                              # exact pitch of a guitar note: strongest partial near the guess
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"{V}/src/{i}.mp3","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32).astype(float)[2400:21600]
    S=np.abs(np.fft.rfft(x*np.hanning(len(x)),1<<19)); f=np.fft.rfftfreq(1<<19,1/16000); k=np.abs(f-guess)<guess*.05; return float(f[k][np.argmax(S[k])])
for i,g in ((361576,110),(361573,131),(8389,147),(361580,155.5),(8402,196),(8391,440),(361584,523)): add("gtr",i,hz(f0(i,g)))
for i,m in ((333714,57),(333711,60),(333716,61),(333720,64),(333723,66),(333724,68),(333712,70),(333718,72),(333715,74),(333719,76),(333721,77),(333725,79),(333713,81),(333717,84),(333722,88)): add("acc",i,m)
TM=json.load(open(H+"/../timing.json")); C=TM["cues"]; L=TM["lines"]; END=TM["end"]; S={s["shot"]:s["t0"] for s in TM["shots"]}; Z={s["shot"]:s["t1"] for s in TM["shots"]}
a=lambda k:L[k]["at"]; e=lambda k:L[k]["voEnd"]; wd=lambda k,i:L[k]["words"][i][1]
tune,folk,orch=(hc.Cue(B,END) for _ in range(3)); m_=hc.midi
def g_(n,t,g=.5,dur=2.6,c=folk,pan=-.12,rel=.25): c.note("gtr",n,t-.008,dur,g=g,att=.0005,rel=min(rel,dur*.6),pan=pan)
def arp(t,ns,step,g=.42,n=None,c=folk):                                        # 6/8: the thumb a little louder
    for k in range(n or len(ns)): g_(ns[k%len(ns)],t+k*step+.006*(k%3),g*(1.15 if k%6==0 else .82 if k%2 else .95),c=c,pan=-.18+.05*(k%5))
RN=np.random.RandomState(7)                                                    # a hand, not a machine: every pluck a little early, late, soft
def play(t,bass,chord,beat,n=2,g=.44,c=folk):                                  # chamame: the thumb, then the fingers brush the chord, down and up; long holes
    g_(bass,t+RN.uniform(-.006,.010),g*1.15,1.9,c=c,pan=-.2)
    for k in range(1,n+1):
        q=t+k*beat+RN.uniform(-.010,.016); ns=chord if k%2 else chord[::-1][:2]
        for j,x in enumerate(ns): g_(x,q+j*(.017 if k%2 else .011)+RN.uniform(0,.004),g*(.62 if k%2 else .40)*RN.uniform(.82,1.08),1.5,c=c,pan=-.18+.04*j)
def acc(ns,t,dur,g=.2,sw=(.35,1.),c=folk,rel=.16):
    for j,n in enumerate(ns): c.note("acc",n,t+.012*j,dur,g=g,swell=sw,att=.09,rel=rel,pan=.28+.05*j)
FD=hc.FRAME; hc_d=lambda t,g,p="Hit_v2_rr1",r=.82,c=folk: c.drum(FD%p,t-.004,g,1.3,rate=r,fade=.4)
def heart(t,g=.4,c=folk,gap=.24): hc_d(t,g,c=c); hc_d(t+gap,g*.62,"Hit_v2_rr2",.78,c)
TUNE=["A3","C4","E4","D4","C4","B3"]
# ==== 1-4 a barn is a game; the count
g_("A2",.03,.62); g_("E3",1.18,.26); g_("A3",2.16,.34,.7)
for d,n in ((.08,"E4"),(.30,"A4"),(.56,"E4")): g_(n,C["fingers"]+d,.30,1.2)
for t,n in zip(C["pluck4"],TUNE): g_(n,t,.62,2.0,tune,0)
g_("A2",C["emptyPluck"],.40,.085,tune,0,.06)                                   # the seventh: a dead string
w=wd("L03",11); orch.note("cb","A1",w,S["5"]-w,g=.55,swell=(.12,1.1),att=.15,rel=.02); orch.note("vcs","Bb1",w+.25,S["5"]-w-.25,g=.5,swell=(.1,1.2),att=.2,rel=.02)
# ==== 5-6 dogs; the hill
for k,d in enumerate((0,.42,.84,1.26)): orch.drum(hc.BD%"f_1",S["5"]+d,.42+.05*k,.6,fade=.2); orch.chord("spc",["A1","Bb1"],S["5"]+d,.3,g=.55+.06*k,loud=True,att=.002)
orch.chord("cb",["E1","F1"],C["howlFar"],S["7a"]-C["howlFar"],g=.62,swell=(.12,1.2),att=.3,rel=.006); orch.note("vla","B4",C["howlFar"]+.35,S["7a"]-C["howlFar"]-.35,g=.32,swell=(.08,1),glide=1.,att=.3,rel=.006,pan=-.4); orch.note("vla","C5",C["howlFar"]+.55,S["7a"]-C["howlFar"]-.55,g=.30,swell=(.08,1),glide=-.6,att=.3,rel=.006,pan=.4)
# ==== 8-11 his hands; seven bowls; the foot; the cross
g_("E4",e("L06")+.10,.34,1.5); g_("B3",e("L06")+.42,.30,1.5)
play(S["9a"]+.02,"C3",["G3","C4","E4"],.33,2); play(S["9a"]+1.0,"G2",["G3","B3","D4"],.33,1); acc(["C4","E4","G4"],S["9a"]+.05,C["spoonsStop"]-S["9a"]-.05,.17)
acc(["A3"],S["9b"]+.42,1.75,.20,(.25,1)); acc(["E4"],S["9b"]+1.0,1.2,.15,(.25,1)); g_("A2",e("L07")+.05,.42,1.4)
play(S["10a"]+.03,"A2",["E3","A3","C4"],.42,2); play(S["10a"]+1.58,"F2",["C3","A3","C4"],.42,2); g_("C3",S["10a"]+2.95,.34,.5); acc(["A3","C4"],S["10a"]+1.5,1.9,.13)
g_("Bb2",C["slip"]+.10,.66,1.6,rel=.5); orch.note("vcs","Bb1",C["slip"]+.12,S["10c"]-C["slip"]-.12,g=.42,swell=(.2,1),att=.12,rel=.1); orch.note("vcs","B1",C["slip"]+.45,S["10c"]-C["slip"]-.45,g=.3,swell=(.1,1),att=.2,rel=.1)
arp(S["10c"]+.02,["C3","G3","C4"],.22,.36); g_("E4",C["ribTie"],.40); g_("A4",C["ribTie"]+.11,.34); arp(e("L09")+.05,["A2","E3","A3"],.2,.34)
g_("A3",a("L10")+.53,.46,2.4)                                                  # the cross: one note, the first of the seven
# ==== 12-15 the drum
t=S["12a"]+.05; k=0
while t<S["15a"]+.1: heart(t,.30 if t<S["13a"] else .36 if t<S["14b"] else .42); t+=.98 if t<S["14a"] else 1.02
play(S["12a"]+.05,"A2",["E3","A3","C4"],.49,1,.36); play(S["12a"]+2.01,"E2",["B2","E3","G3"],.49,1,.36); acc(["A3","E4"],S["12a"]+1.4,1.6,.13); acc(["F3","A3","C4"],S["12b"]+.02,1.55,.15); g_("F2",S["12b"]+.02,.40)
arp(e("L13")+.03,["A2","E3","A3"],.16,.36)
arp(e("L14")+.03,["F2","C3","F3"],.15,.30); play(S["14a"]+.02,"A2",["E3","A3"],.51,1,.34)
arp(C["handIn"]+.02,["G2","D3","G3"],.2,.34); arp(wd("L15",2)+.02,["C3","G3","C4","E4"],.055,.40); acc(["C4","E4"],C["handIn"]+.05,1.5,.14); acc(["G3"],wd("L15",2),.75,.13)
for q,g in ((S["15a"]+.62,.40),(S["15b"]+.06,.46),(S["15b"]+.78,.50),(S["15c"]+.42,.54),(S["15c"]+1.06,.58),(S["16"]+.10,.62)): heart(q,g,gap=.2)
# ==== 16 strings climb, stop
E0,E1=C["ears"],C["letGo"]+.24; D=E1-E0
orch.note("vln","E5",C["moonOn"]+.1,E0-C["moonOn"],g=.22,swell=(.06,.7),att=.4,rel=.1)
for j,(i,n,d,gl) in enumerate((("vla","E4",0,6),("vla","F4",.15,6),("vln","B4",.3,7),("vln","C5",.42,7),("vc","E2",0,5),("vc","F2",.1,5))): orch.note(i,n,E0+d,D-d,g=.62,swell=(.08,1.5),glide=gl,loud=True,att=.15,rel=.004,pan=(-.5,.5,-.3,.3,-.1,.1)[j])
q=E0; st=.24
while q<E1-.03: orch.drum(hc.BD%"f_1",q,.35+.5*(q-E0)/D,.4,fade=.1); q+=st; st*=.86
for d in (C["earsMove"],C["earsMove"]+.20): orch.chord("spc",["E3","F3"],d,.25,g=.8,loud=True,att=.002)
g_("C3",C["snort"]+.62,.42,1.); g_("G2",C["snort"]+.80,.42,1.)
# ==== 18-19 laughing; the tune, cut off where the seventh belongs
play(S["18"]+.02,"C3",["G3","C4","E4"],.30,2); play(S["18"]+1.02,"G2",["G3","B3","D4"],.30,2); acc(["C4","E4"],S["18"]+.02,1.1,.15); acc(["B3","D4"],S["18"]+1.18,1.1,.15)
play(S["19"]+.02,"A2",["E3","A3","C4"],.30,2); acc(["A3","C4"],S["19"]+.02,.95,.14)
for k,n in enumerate(TUNE): q=C["stop"]-(6-k)*.2; g_(n,q+(0,.008,-.005,.004,.010,-.004)[k],(.70,.56,.60,.68,.54,.60)[k],1.4,tune,0); k%3==0 and (hc_d(q,.5),g_(("A2","E2")[k//3],q+.004,.44,1.2,folk))
acc(["A3","E4"],C["stop"]-1.2,1.2,.15,(.4,1.2),rel=.01)
# ==== 20-25 THE ORCHESTRA. It is silent for the cry; it grows with the back, the hand, the run and the face; it breaks off at doorShut
ch=orch.chord; nt=orch.note; dr=orch.drum; BD,TI,RO,GI=hc.BD,hc.TIMP,hc.ROLL,hc.GIANT
c0=C["cry"]+.95; ch("cb",["A1","Bb1"],c0,S["21"]-c0,g=.7,swell=(.1,1.),loud=True,att=.25,rel=.12)
for k in range(5):                                                             # the back, knob after knob: low brass, each a half step higher, each a little louder
    q=C["back"]-.02+k*.31; ch("tba",[m_("A1")+k],q,.36,g=.75+.12*k,swell=(1.2,.6),loud=True,att=.02,rel=.06); ch("trb",[m_("A2")+k,m_("Eb3")+k],q,.36,g=.42+.10*k,swell=(1.2,.6),loud=k>1,att=.02,rel=.06); dr(GI%("mf_1" if k<2 else "f_1"),q,.45+.1*k,.8,fade=.3)
g0,ti,cl=C["grow"],C["tight"],C["close"]                                       # 21: horror and tenderness: one cello sings, a wall grows note by note over it
for q,n,d in ((S["21"]+.03,"A2",.75),(g0+.33,"C3",.55),(g0+.85,"B2",.65),(ti+.45,"D3",.45),(cl-.10,"C3",.95)): nt("vcs",n,q,d,g=.95,swell=(.6,1.),loud=True,att=.09,rel=.12)
for k,(i,n) in enumerate((("cb","E1"),("vc","F2"),("vla","B3"),("vla","C4"),("vln","F#4"),("vln","G4"),("vln","C#5"))): q=g0+k*.27; nt(i,n,q,cl-q,g=.50,swell=(.10,1.3),glide=.5*(k%2),loud=True,att=.12,rel=.02,pan=(-1)**k*.45)
dr(RO%(2,"v5"),ti,.7,cl-ti,swell=(.05,1.),fade=.02); dr(TI%(2,"v3"),cl,.8,1.6); ch("cb",["E1"],cl,S["22a"]-cl+.9,g=.8,swell=(1.1,.12),loud=True,att=.02,rel=.3)
nt("vln","B5",S["22a"]+.1,S["22c"]-S["22a"],g=.20,swell=(.2,.8),att=.4,rel=.1); nt("vln","C6",S["22b"],S["23"]-S["22b"]-.02,g=.20,swell=(.15,1.3),glide=.5,att=.4,rel=.01)
for k,n in enumerate(TUNE): q=S["23"]-(6-k)*.2; nt("spc",m_(n)-12,q,.30,g=.7+.09*k,loud=True,att=.002); nt("spb",m_(n)-24,q,.30,g=.6+.09*k,loud=True,att=.002); dr(TI%(3,"v3"),q,.22+.08*k,.3,fade=.12)   # she counts
def tutti(q,d,g=1.,top=("D5","Eb5","Ab5","A5"),low=("A1","Bb1"),sw=(1.4,.25),rel=.05):
    ch("vln",list(top),q,d,g=.62*g,swell=sw,loud=True,att=.004,rel=rel); ch("vla",["E4","F4"],q,d,g=.6*g,swell=sw,loud=True,att=.004,rel=rel); ch("vc",[m_(n)+12 for n in low],q,d,g=.8*g,swell=sw,loud=True,att=.004,rel=rel)
    ch("cb",list(low),q,d,g=.9*g,swell=sw,loud=True,att=.004,rel=rel); ch("tba",list(low),q,d,g=.8*g,swell=sw,loud=True,att=.012,rel=rel); ch("trb",["E3","Bb3"],q,d,g=.62*g,swell=sw,loud=True,att=.012,rel=rel); ch("hrn",["F3","B3"],q,d,g=.5*g,swell=sw,loud=True,att=.02,rel=rel)
    dr(BD%"fff_1",q,1.*g,min(d+.6,2.5)); dr(TI%(1,"v3"),q,.9*g,min(d+.6,2.)); dr(GI%"ff_1",q,.8*g,min(d+.4,1.6))
U=C["unfold"]; HO=C["howl"]
tutti(S["23"],U[0]-S["23"]-.05,.85,sw=(1.2,.8),rel=.03)                        # SEVEN = run. Then it holds its breath for the joints
for k,q in enumerate(U): nt("vln",m_("E5")+k,q+.10,HO-q-.12,g=.10+.012*k,swell=(.1,2.2),loud=k>2,att=.12,rel=.01,pan=(-1)**k*.5)   # each joint leaves one more thin note standing
dr(RO%(1,"v5"),U[4],.8,HO-U[4],swell=(.03,1.3),fade=.006); dr(hc.CYM%"hit_softmall_roll2_cresc",U[5]-.1,.35,HO-U[5]+.1,fade=.01)
tutti(HO,S["24a"]-HO+.55,1.15,sw=(1.5,.22),rel=.35)
for k,q in enumerate((.32,.54,.70,.84)): dr(GI%"f_1",HO+q,.6+.05*k,.5,fade=.2); ch("spc",["A1","Bb1","E2"],HO+q,.3,g=.9,loud=True,att=.002)
q=C["breath"]+.25; ch("cb",["E1","F1"],q,S["25a"]-q,g=.55,swell=(.3,.9),att=.3,rel=.2); ch("vla",["B3","C4"],q+.1,S["25a"]-q-.1,g=.26,swell=(.2,1),att=.4,rel=.2)
for k,q in enumerate((C["boltsSeen"],C["boltsSeen"]+.62,C["boltsSeen"]+1.10,S["25a"]-.05)): dr(BD%"mp_1",q,.55,1.); dr(BD%"mp_1",q+.2,.35,.8)
q=S["25a"]; X=C["doorShut"]                                                    # 25a: she smiles: for a moment it is almost a hymn; then everything at once, and off
ch("vcs",["A2","E3"],q,X-q,g=.42,swell=(.5,1.1),att=.2,rel=.004); nt("vcs","C4",q+.1,a("L21")+.80-q,g=.40,swell=(.4,.9),att=.2,rel=.1); nt("vcs","B3",a("L21")+.80,X-a("L21")-.80,g=.42,swell=(.8,1.3),att=.06,rel=.004)
q=e("L21")-.12; D=X-q
ch("vln",["A4","Bb4","E5","F5"],q,D,g=.70,swell=(.06,1.8),glide=5,loud=True,att=.1,rel=.004); ch("vla",["D4","Eb4"],q,D,g=.65,swell=(.06,1.7),glide=4,loud=True,att=.1,rel=.004); ch("vc",["A1","Bb1"],q,D,g=.9,swell=(.08,1.7),loud=True,att=.1,rel=.004); ch("tba",["A1"],q+.1,D-.1,g=.8,swell=(.08,1.7),loud=True,att=.08,rel=.004); ch("trb",["E3","Bb3"],q+.1,D-.1,g=.7,swell=(.08,1.7),glide=1,loud=True,att=.08,rel=.004)
dr(RO%(1,"v5"),q,1.,D,swell=(.06,1.4),fade=.004); dr(RO%(3,"v5"),q,.7,D,swell=(.06,1.4),fade=.004)
# ==== 28 the count: the same seven notes; the last is there, and it is wrong
W=[C["one"]]+C["beds"]
for k,n in enumerate(TUNE): g_(n,W[k]-.03,.66,min(2.4,W[6]-W[k]),tune,0,.10)
g_("Bb2",W[6]-.03,1.0,2.0,tune,0,.6); g_("Bb3",W[6]-.018,.45,1.6,tune,0,.6)
q=C["eyes"]-.25; ch("cb",["E1","F1"],q,S["29"]-q-.02,g=.62,swell=(.08,1.3),att=.25,rel=.006); nt("vla","B4",C["eyes"],S["29"]-C["eyes"]-.02,g=.3,swell=(.08,1.2),glide=1,att=.2,rel=.006)
# ==== 30 the flock is alive: two soft chords that don't come home
arp(S["30a"]+.06,["F2","C3","A3"],.18,.34); acc(["A3","C4","F4"],S["30a"]+.12,1.55,.14); arp(S["30a"]+1.72,["G2","D3","B3"],.18,.32); acc(["B3","D4"],S["30a"]+1.75,1.35,.13,(.6,.5),rel=.4)
# ---- a small room; then the stops
def gate(x,spans):
    t=np.arange(len(x))/SR; g=np.ones(len(x))
    for p,q,f in spans: g=np.minimum(g,1-np.clip((t-p)/f+1,0,1)*np.clip((q-t)/.004,0,1))
    return x*g[:,None]
STOP=(C["stop"],c0-.02,.012); SILENT=[(S["2"]+.05,S["3"]+1.2,.12),(S["7a"],e("L06")+.02,.01),(X,S["28a"],.008),(S["29"],S["30a"],.02),(S["30b"]+.25,END+4,.5)]
out={}
for k,c,sp_ in (("tune",tune,[STOP,(C["pluck4"][5]+.20,C["emptyPluck"]-.02,.05),(S["5"],C["stop"]-1.4,.1)]),("folk",folk,[(C["spoonsStop"],S["9b"]+.38,.05),(S["10b"],C["slip"]+.05,.12),(C["ears"]+.02,C["snort"]+.5,.1),STOP]+SILENT),("orch",orch,[(C["heads"]-.4,C["howlFar"]-.02,.1),(E1,C["cry"],.008),(U[0]-.05,U[0]+.02,.03)]+SILENT)):
    c.x[:,0],c.x[:,1]=c.x[:,0].copy(),c.x[:,1].copy(); x=gate(c.done(),sp_)
    if k=="tune": x[:int(6*SR)]=0
    out[k]=x
for k,x in out.items():
    pk=np.abs(x).max(); subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-c:a","libvorbis","-q:a","6","-fflags","+bitexact","-flags:a","+bitexact",f"{H}/{k}.ogg"],input=(x/pk*.85).astype(np.float32).tobytes(),check=True)
    print(k,"peak",round(pk,2),"secs",round(len(x)/SR,3),"| per second dB:"," ".join(f"{int(20*np.log10(np.sqrt((x[i*SR:(i+1)*SR]**2).mean())/pk*.85+1e-6))}" for i in range(int(END))))
