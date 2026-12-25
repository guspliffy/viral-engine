#!/usr/bin/env python3
"""Lock it twice: the clock. Places the 25 takes in film order, shortens long pauses inside a line, puts quiet into L21, writes the takes and timing.json (1x board seconds; posted = 1x / 1.08). From Count the brothers' make-timing.py. A take that isn't there yet gets an estimated length.
python3 storyboards/series/legend/lock-it-twice/make-timing.py /mnt/project-files/videos/folklore-legend/lobizon-redo/vo out/l2/vo"""
import sys, json, os, re, wave, subprocess
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); SRC,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True)
SEQ=[("L01",.15),("m:take",.12),("L02",.4),("m:swing",.22),("L03",.2),("m:lock",.12),("L04",1.32),("L05",.4),("L06",.35),("L07",.3),("m:vigil",.3),("L08",.45),("m:gap",1.55),("L09",.75),("L10",.45),("L11",.3),("m:arm",.12),("L12",1.15),("L13",.8),("L14",.4),("m:snap",1.35),
("m:bed",1.0),("L15",.35),("m:stripe",.15),("m:mem",1.55),("m:nico",1.9),("L16",.3),("m:grow",.25),("m:run",2.55),("m:over",3.0),("L17",.45),("m:grip",.3),("L18",2.75),("L19",.35),("m:fall",.85),("L20",.55),("m:lockin",.02),("L21",2.25),("m:light",1.1),("L22",1.6),("L23",.85),("m:turn",.35),("m:crack",1.7),("m:moon",.95),("m:grab",1.15),("m:claws",1.35),("L25",.7),("m:out",1.45),("m:end",.4)]   # (line or marker, quiet before it)
KEEP={"L03":.3,"L04":.4,"L09":.45,"L10":.3,"L12":.35,"L23":.55,"L14":.6}; MAXP=.4   # longest pause left inside a line (s)
INS={"L21":1.15,"L18":.8}   # quiet put into the longest pause of the take (s)
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
L={}; M={}; t=0; EST=[]
for k,g in SEQ:
    t+=g
    if k.startswith("m:"): M[k[2:]]=t; continue
    if not os.path.exists(f"{SRC}/{k}.wav"):
        EST.append(k); W=[]; q=t+.02
        for w in rows[k][2].split():
            d=.13+.045*len(w); W.append([w,round(q,3),round(q+d,3)]); q+=d+(.28 if re.search(r"[.!?]$",w) else .03)
            if k in INS and w in("hours.","him."): q+=INS[k]
        d=W[-1][2]+.08-t; L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(d,3),voEnd=round(t+d-.06,3),words=W); t+=d; continue
    w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    ws=json.load(open(f"{SRC}/{k}.words.json")); ws=ws if isinstance(ws,list) else ws["words"]
    h=int(.01*SR); en=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1)); on=en>.006
    nz=np.nonzero(on)[0]; a0,z0=int(nz[0]),int(nz[-1])+1; lim=KEEP.get(k,MAXP); ed=[]; i=a0; best=(0,0)   # ed = (frame a, frame b, quiet put in s)
    while i<z0:
        if on[i]: i+=1; continue
        j=i
        while j<z0 and not on[j]: j+=1
        ln=(j-i)*.01; best=max(best,(ln,(i+j)//2))
        if ln>lim: mid=(i+j)/2; half=(ln-lim)/.02; ed.append((int(mid-half),int(mid+half),0))
        i=j
    if k in INS:
        if best[0]<.05: raise SystemExit(f"{k}: no pause to stretch")
        ed=[e for e in ed if not e[0]<=best[1]<=e[1]]; ed.append((best[1],best[1],INS[k]))
    ed.sort(); lead=max(0,a0-2); parts=[]; p=lead; f=int(.004*SR)
    def add(q):
        q=q.copy(); q[:f]*=np.linspace(0,1,f); q[-f:]*=np.linspace(1,0,f); parts.append(q)
    for a,b,d in ed:
        add(x[p*h:a*h]); p=b
        if d: parts.append(np.zeros(int(d*SR)))
    add(x[p*h:min(len(x),(z0+6)*h)]); y=np.concatenate(parts)
    sh=lambda s: s-lead*.01-sum(min(max(s/.01-a,0),b-a)*.01 for a,b,d in ed)+sum(d for a,b,d in ed if d and s/.01>=a-.5)
    W=[[wd,round(t+max(0,sh(a)),3),round(t+max(.03,sh(b-.021)+.021),3)] for wd,a,b in ws]
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    d=len(y)/SR; L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(d,3),voEnd=round(t+d-.06,3),words=W); t+=d
a=lambda k:L[k]["at"]; z=lambda k:L[k]["voEnd"]; F=lambda v: round(round(v*30)/30,4)
def wd(k,s,n=0):   # board time of the n-th word that starts with s
    q=[w for w in L[k]["words"] if w[0].lower().strip('"').startswith(s)]
    if len(q)<=n: raise SystemExit(f"{k}: no word {s} #{n} in {[w[0] for w in L[k]['words']]}")
    return q[n][1]
END=M["end"]
VIEWS=json.loads(subprocess.check_output(["node","-e",f'import("{HERE}/../../../../tools/svg2d/lib/legend-l2-plan.mjs").then(m=>console.log(JSON.stringify(Object.fromEntries(Object.entries(m.VIEWS).map(([k,v])=>[k,v.capY])))))']))
S=[("1",0,"night","BARN"),("1b",wd("L01","they")-.12,"night","BARN"),("2",M["take"],"night","KEYF"),("3a",M["swing"],"night","SWING"),("3w",wd("L03","and")-.1,"night","SWING"),("3b",M["lock"],"night","LOCKB"),("4a",a("L04")-.22,"night","MAMAKEY"),("4b",wd("L04","in")-.12,"night","MAMAC"),("4d",wd("L04","papa")-.12,"night","BARN"),("4c",a("L05")-.12,"night","BRUNOC"),
("5",a("L06")-.15,"moon","GLIDE"),("6a",a("L07")-.12,"lamp","TWINB"),("6b",wd("L07","mateo")-.1,"room","TWINH"),("6b2",wd("L07","he's")-.12,"room","TWINH"),("7",M["vigil"],"night","VIGIL"),("8",M["gap"],"night","GAPB"),("8b",wd("L09","and")-.1,"night","GAPB"),("9a",a("L10")-.25,"night","BEND"),("9a2",wd("L10","we")-.08,"night","BEND"),("9a3",a("L11")-.2,"night","BEND"),("9a4",wd("L11","show")-.1,"night","GAPB"),("9b",M["arm"],"night","ARM"),("10",a("L12")-.12,"night","ARM"),
("11",a("L13")-.45,"night","KEYCH"),("12",wd("L14","dogs")-.2,"night","DOGS"),("13a",M["bed"],"room","FORE"),("13b",M["stripe"],"room","HOLD"),("13c",M["mem"],"lamp","TWINB"),("14a",M["nico"],"room","LOOKS"),("14b",M["grow"],"room","HOLD"),("15",M["run"],"night","RUN"),("16a",M["over"],"night","OVER"),("16b",M["grip"],"night","GRIP"),
("17a",a("L18")-.35,"night","YARD"),("17b",wd("L18","ever")-.05,"night","YARD"),("18",wd("L18","until")-.2,"night","KEYMISS"),("18b",wd("L18","opened")-.2,"night","LOCKB"),("18c",wd("L18","opened")+.85,"night","KEYMISS"),("19a",M["fall"],"lamp","FALLIN"),("19b",M["lockin"],"lamp","LOCKIN"),("20a",a("L21")-.2,"lamp","GAPIN"),("20b",wd("L21","then")-.15,"lamp","HUDDLE"),
("21a",M["light"],"lamp","GAPIN"),("21b",a("L22")-.45,"lamp","HUDDLE"),("22a",a("L23")-.3,"lamp","HUDDLE"),("22a2",wd("L23","i'm")-.08,"lamp","HUDDLE"),("22b",M["turn"],"lamp","LOCKIN"),("23a",M["crack"],"lamp","CRACK"),("23b",M["moon"],"night","MOON"),("23d",M["grab"],"lamp","CRACK"),("23c",M["claws"],"night","LANT"),("24",z("L25")+.1,"lamp","LASTK")]
S.sort(key=lambda s:s[1])
shots=[dict(shot=s[0],t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+.5),mood=s[2],view=s[3],capY=VIEWS[s[3]]) for i,s in enumerate(S)]
T={s["shot"]:s["t0"] for s in shots}; T1={s["shot"]:s["t1"] for s in shots}
cues=dict(pushKey=.3,takeKey=M["take"]+.6,swing=T["3a"]+.1,wolfFace=wd("L03","becomes")-.25,slam=T["3b"]-.16,klack1=T["3b"]+.22,klack2=T["3b"]+.7,cordOver=T["4a"]+.25,bump=wd("L05","not")-.14,cheek=T["4c"]+.2,beds=[T["5"]+.08+(T1["5"]-T["5"]-.3)*i/4 for i in range(5)],wristUp=T["6a"]+.05,blanket=T["6b"]+.1,kiss=T["6b2"]+.12,
 fingers=T["8"]+.3,eyesOpen=T["8"]+.62,bend=T["9a"]+.05,armOut=T["9b"]+.08,jumpBack=T["9b"]+.72,give=T["13c"]+.45,pull=wd("L12","me")-.1,knot=wd("L12","swore")-.1,drop=wd("L12","swore")+.45,keyChest=T["11"]+.1,stepBack=T["11"]+.55,turn=a("L14")+.1,snap=M["snap"],dogsGone=M["snap"]+.75,
 sleeve=T["13b"]+.3,grow=T["14b"]+.25,close=T["14b"]+1.55,unfold=[T["15"]+q for q in (.1,.4,.68,.9,1.15,1.5)],grabArm=T["15"]+1.55,clawOpen=[T["16b"]+.3,T["16b"]+.85],tear=T["16b"]+1.5,crackFrame=[T["17a"]+.25,T["17a"]+.7],stride=T["17b"]+.35,strideDown=T["17b"]+1.1,
 keyIn=T["18"]+.3,klackO1=wd("L18","opened")+.05,klackO2=T["19a"]-.4,doorShutIn=T["19b"]-.12,klack3=T["19b"]+.4,klack4=T["19b"]+.85,lanternFalls=T["19b"]+1.05,lanternDrag=T["19b"]+1.4,clawsIn=T["20a"]+.1,clawsOut=T["20b"]-.75,lightGrow=T["21a"]+.35,headSinks=z("L22")-.1,
 laughCry=z("L23")-.5,hand=T["22b"]+.1,klack5=T["22b"]+.95,toCrack=T["23a"]+.05,palmUp=T["8b"]+.15,moon=T["23b"],clawsSeen=T["23c"],lastLine=a("L25"),grab=T["23d"]+.1,lastTurn=T["24"]+.2,lightOut=M["out"],black=END)
cues={k:[round(q,3) for q in v] if isinstance(v,list) else round(v,3) for k,v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end."+(f" ESTIMATED: {EST}" if EST else ""),end=round(F(END+.5),4),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],round(s["t0"],2),round(s["t1"]-s["t0"],2),s["view"],[k for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+.5),"posted",round((END+.5)/1.08,2),"estimated:",EST)
