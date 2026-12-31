#!/usr/bin/env python3
"""After you: the clock. Places the 37 takes in film order, shortens long pauses inside a line, writes the takes and timing.json (1x board seconds; posted = 1x / 1.08). From La Lechuza's make-timing.py.
python3 storyboards/series/legend/betobeto/make-timing.py out/bt/vo-raw out/bt/vo"""
import sys, json, os, wave
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); SRC,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True)
SEQ=[("m:step",.25),("L01",0),("L02",.22),("m:half",.55),("m:gust",.25),("L03",.1),("m:redraw",.55),("L04",.1),("L05",.3),("m:bow",.6),("L06",0),("m:comes",.95),("L07",.05),("L08",.4),("m:letgo",.55),("m:rise",.4),("L09",.05),("m:palm",1.15),
("L10",.12),("L11",.4),("L12",.4),("L13",.3),("L14",.25),("m:row",.6),("L15",.1),("m:dog",.75),("L16",0),("m:bark",.7),("L17",.12),("m:shadow",.65),("m:grab",.25),("L18",0),("m:over",1.35),("L19",.12),("m:man",.75),("L20",.15),("L21",.5),("m:hands",2.1),
("m:door",.45),("L22",0),("L23",.3),("L24",.3),("m:shout",.45),("L25",0),("L26",.6),("L27",.4),("m:still",.7),("L28",0),("m:aside",.9),("L29",0),("L30",.5),("L31",.45),("m:stamp",.85),("m:chase",1.9),("m:ring",.95),("L32",.15),("L33",.45),
("m:roar",.6),("L34",0),("m:roarB",.95),("m:slam",.95),("L35",0),("m:quiet",1.25),("L36",.1),("m:drop",.8),("m:goes",2.7),("m:eyes",.95),("L37",.35),("m:last",1.2),("m:end",.4)]
KEEP={"L23":.62,"L19":.5,"L30":.42,"L20":.45,"L05":.45}; MAXP=.36   # longest pause left inside a line (s)
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
L={}; M={}; t=0
for k,g in SEQ:
    if k.startswith("m:"): M[k[2:]]=t; t+=g; continue
    t+=g; w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    ws=json.load(open(f"{SRC}/{k}.words.json")); ws=ws if isinstance(ws,list) else ws["words"]
    h=int(.01*SR); en=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1)); on=en>.006
    # quiet runs between the first and the last sound that are longer than allowed: cut their middle out
    nz=np.nonzero(on)[0]; a0,z0=int(nz[0]),int(nz[-1])+1; lim=KEEP.get(k,MAXP); cut=[]; i=a0
    while i<z0:
        if on[i]: i+=1; continue
        j=i
        while j<z0 and not on[j]: j+=1
        ln=(j-i)*.01
        if ln>lim: mid=(i+j)/2; half=(ln-lim)/.02; cut.append((int(mid-half),int(mid+half)))
        i=j
    lead=max(0,a0-2); parts=[]; p=lead; f=int(.004*SR)
    for a,b in cut: parts.append(x[p*h:a*h].copy()); p=b
    parts.append(x[p*h:min(len(x),(z0+6)*h)].copy())
    for q in parts: q[:f]*=np.linspace(0,1,f); q[-f:]*=np.linspace(1,0,f)
    y=np.concatenate(parts); sh=lambda s: s-lead*.01-sum((min(max(s/.01-a,0),b-a))*.01 for a,b in cut)
    W=[[wd,round(t+max(0,sh(a)),3),round(t+max(.03,sh(b)),3)] for wd,a,b in ws]
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    d=len(y)/SR; L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(d,3),voEnd=round(t+d-.06,3),words=W); t+=d
END=M["end"]; a=lambda k:L[k]["at"]; z=lambda k:L[k]["voEnd"]; F=lambda v: round(round(v*30)/30,4)
def wd(k,s,n=0):   # board time of the n-th word that starts with s
    q=[w for w in L[k]["words"] if w[0].lower().strip('"').startswith(s)]
    if len(q)<=n: raise SystemExit(f"{k}: no word {s} #{n} in {[w[0] for w in L[k]['words']]}")
    return q[n][1]
import subprocess
VIEWS=json.loads(subprocess.check_output(["node","-e",f'import("{HERE}/../../../../tools/svg2d/lib/legend-bt-plan.mjs").then(m=>console.log(JSON.stringify(Object.fromEntries(Object.entries(m.VIEWS).map(([k,v])=>[k,v.capY])))))']))
S=[("1",0,"lantern","HOOK"),("2",a("L02")-.12,"lantern","FEET"),("3",M["gust"],"lantern","HOOK"),("4",a("L04")-.1,"lantern","EARF"),("5a",a("L05")-.15,"lantern","EARF"),("5b",wd("L05","but")-.1,"lantern","STEP"),("5c",wd("L05","if")-.1,"lantern","MASKS"),("6",M["bow"],"lantern","ROAD"),
("7",M["comes"]-.0,"lantern","MASKS"),("8",a("L08")-.15,"lantern","STICK"),("9a",M["rise"],"night","RISE"),("9b",M["palm"],"night","PALM"),("10",a("L10")-.1,"night","LONG"),("11",a("L11")-.15,"night","CORNER"),("12a",wd("L12","he")-.1,"night","BELLB"),("12b",a("L12")-.15,"home","WINDOW"),
("13a",a("L13")-.12,"night","KNOWS"),("13b",wd("L13","mio")-.08,"night","AFTER"),("14a",a("L14")-.12,"night","ABOVE"),("14b",wd("L14","she")-.05,"night","BACK"),("15",M["row"],"night","ROW"),("16",M["dog"],"night","FENCE"),("17",a("L17")-.12,"door","FRONTH"),("18",M["grab"],"door","GRAB"),
("19a",a("L19")-.12,"door","BREAK"),("19b",wd("L19","inside")-.15,"door","BREAK"),("20",a("L20")-.15,"door","MANF"),("21",a("L21")-.3,"door","HOOKL"),("22",M["hands"],"door","HANDS"),("23",M["door"],"door","OPEN"),("24",a("L23")-.15,"door","SNOWF"),("25a",a("L24")-.15,"door","OPEN"),("25b",wd("L24","and")-.1,"door","LUMP"),
("26",M["shout"],"door","SHOUT"),("27",a("L26")-.15,"door","THROUGH"),("28",a("L27")-.2,"storm","WHIRL"),("29",M["still"],"storm","BEHIND"),("30",M["aside"],"storm","ASIDE"),("31a",a("L30")-.2,"storm","HIGH"),("31b",wd("L30","then")-.1,"storm","FREE"),("31c",wd("L30","and")-.1,"storm","NEXT"),("32",a("L31")-.2,"storm","STAMP"),
("33",M["chase"],"storm","CHASE"),("34a",M["ring"],"storm","RING"),("34b",a("L32")-.2,"storm","BEHIND"),("35a",a("L33")-.15,"storm","FIST"),("35b",wd("L33","he'll")-.05,"storm","SHAKE"),("36",M["roar"],"storm","ROAR"),("37",M["slam"],"home","BOLT"),("38",M["quiet"],"half","CUT"),("39",M["goes"],"door","GOES"),("40a",M["eyes"],"home","EYES"),("40b",a("L37")-.15,"home","LAST")]
# 12: the room first (her brother, waiting for her light), the bell on "bell": the bell insert comes back into the room for the light in the glass
i12=[i for i,s in enumerate(S) if s[0] in("12a","12b")]
S[i12[0]:i12[1]+1]=[("12a",a("L12")-.15,"home","WINDOW"),("12b",wd("L12","bell")-.45,"night","BELLB")]
S.sort(key=lambda s:s[1])
shots=[dict(shot=s[0],t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+.4),mood=s[2],view=s[3],capY=VIEWS[s[3]]) for i,s in enumerate(S)]
T={s["shot"]:s["t0"] for s in shots}; T1={s["shot"]:s["t1"] for s in shots}
walk=[a("L02")+.05+.42*i for i in range(40) if a("L02")+.05+.42*i<wd("L02","stops",0)-.55]; half=wd("L02","it",1)-.05
cues=dict(stepHit=0,steps=walk+[half-.2],halfPress=half,gust=M["gust"],redraw=T["3"]+1.15,eyesRoll=wd("L05","home"),bow=M["bow"],headDown=T["7"],claws=T["8"]+.4,letgo=M["letgo"],palm=M["palm"]+.25,lightStops=a("L11")-.02,lightTurns=wd("L11","turns"),bells=[T["12b"]+.3,T["12b"]+.75],runBells=[T["13b"]+.1+.36*i for i in range(12) if T["13b"]+.1+.36*i<T1["14b"]-.1],
 row=T["15"],dogJump=T["16"]+.05,dogBark=wd("L16","barks")-.15,lightHangs=T["17"],shadowJump=M["shadow"]-.35,grab=T["18"]+.2,iceOver=M["over"]-.15,turn=T["19a"]+.05,crack=wd("L19","the")-.05,fall=wd("L19","breaks")-.05,breathMan=M["man"],hands=M["hands"],doorOpen=M["door"],lump=T["25b"]+.35,through=T["27"]+1.35,dark=T["28"]+.35,
 behindStep=T["29"]+.35,aside=M["aside"]+.1,free=wd("L30","free"),next=wd("L30","next"),bootBack=T["32"]+.3,stamp=M["stamp"]+.1,stamps=[M["chase"]+d for d in(.2,.72,1.2,1.62)],ring=M["ring"]+.4,fist=T["35a"]+.2,decide=z("L33")-.2,roar=M["roar"]+.1,slam=M["slam"]+.5,clack=M["slam"]+.85,cheek=T["38"]+.55,drop=M["drop"]+.15,fistCrack=M["goes"]+1.35,lastBell=M["goes"]+1.8,eyesOpen=M["eyes"]+.2,bolt=M["last"]+.25,black=END)
cues={k:[round(q,3) for q in v] if isinstance(v,list) else round(v,3) for k,v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end.",end=round(F(END+.4),4),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[k for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+.4),"posted",round((END+.4)/1.08,2)); print(json.dumps(cues))
