#!/usr/bin/env python3
"""What time is it?: the clock. Places the 26 takes in film order, shortens long pauses inside a line, writes the takes and timing.json (1x board seconds; posted = 1x / 1.08). From After you's make-timing.py.
python3 storyboards/series/legend/black-volga/make-timing.py /mnt/project-files/videos/folklore-legend/black-volga/vo out/bv/vo"""
import sys, json, os, wave
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); SRC,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True)
SEQ=[("m:s1",.3),("L01",0),("m:s2",.4),("L02",.3),("m:lay",.95),("m:s3",.0),("L03",.12),("m:letgo",.45),("m:s4",0),("L04",.15),("m:bell",.8),("m:s5",.0),("L05",.35),("m:s6",.3),("L06",.45),("m:s7",.1),("L07",.12),
("m:s8",.35),("L08",.4),("m:squeezed",.9),("m:s9",1.35),("L09",.0),("m:release",.85),("m:s10",0),("L10",.7),("m:s11",.25),("L11",.2),("m:s12",.45),("m:tear",.45),("L12",0),("m:s13",.7),("m:sink",1.3),("L13",0),("m:s14",.75),("L14",.3),("m:lights",.75),
("m:s15",0),("L15",.3),("m:climb",1.3),("m:s16",0),("m:shoe1",.75),("m:shoe2",.7),("m:s17",.75),("L16",.3),("m:jump",.35),("m:hold",.9),("m:s18",0),("L17",.35),("m:back",2.5),("m:s19",0),("L18",.55),("m:s20",.4),("m:s21",2.1),("L19",.15),("m:s22",.55),
("m:s23",2.5),("m:s24",2.2),("L20",.1),("m:s25",.85),("m:feel",.95),("m:tap",.65),("m:gone",1.35),("m:s26",0),("L21",.5),("m:s27",.6),("L22",.4),("m:s28",1.35),("L23",.25),("m:tick",.45),("m:s29",.95),("L24",.95),("m:s30",1.35),("L25",.45),
("m:s31",.75),("m:down",.35),("m:mouth",2.5),("L26",0),("m:looks",.12),("m:end",1.45)]
KEEP={"L08":.55,"L11":.42,"L18":.45,"L22":.6}; MAXP=.34
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
L={}; M={}; t=0
for k,g in SEQ:
    if k.startswith("m:"): M["s1"]=0; t+=g; M[k[2:]]=t; continue
    t+=g; w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    ws=json.load(open(f"{SRC}/{k}.words.json")); h=int(.01*SR); en=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1)); on=en>.006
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
    y=np.concatenate(parts); d=len(y)/SR
    # whisper's times: the first word starts with the sound; clamp the last one to the sound's end
    sh=lambda s: min(d-.03,max(0,s-sum((min(max((s+lead*.01)/.01-a,0),b-a))*.01 for a,b in cut)))
    W=[[wd,round(t+sh(a),3),round(t+max(sh(a)+.05,sh(b)),3)] for wd,a,b in ws]; W[-1][2]=round(max(W[-1][1]+.08,min(W[-1][2],t+d-.04)),3)
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(d,3),voEnd=round(t+d-.06,3),words=W); t+=d
F=lambda v: round(round(v*30)/30,4)
def wd(k,s,n=0):
    q=[w for w in L[k]["words"] if w[0].lower().strip('"').startswith(s)]
    if len(q)<=n: raise SystemExit(f"{k}: no word {s} #{n} in {[w[0] for w in L[k]['words']]}")
    return q[n][1]
import subprocess
VIEWS=json.loads(subprocess.check_output(["node","-e",f'import("{HERE}/../../../../tools/svg2d/lib/legend-bv-plan.mjs").then(m=>console.log(JSON.stringify(Object.fromEntries(Object.entries(m.VIEWS).map(([k,v])=>[k,v.capY])))))']))
S=[("1",0,"eve","HOOK"),("2",M["s2"],"eve","WATCH"),("3a",M["s3"],"eve","GAP"),("3b",wd("L03","at")-.06,"eve","WRIST"),("4",M["s4"],"eve","PASS"),("5a",M["s5"],"morning","INCAR"),("5b",wd("L05","outside")-.1,"morning","SCHOOL"),("6",M["s6"],"morning","ARM"),("7",M["s7"],"morning","ARMBIG"),
("8a",M["s8"],"eve","DOORWAY"),("8b",wd("L08","he")-.12,"eve","SQUEEZE"),("9",M["squeezed"],"eve","SLEEVE"),("10",M["s10"],"warm","KITCHEN"),("11",M["s11"],"warm","TELL"),("12",M["s12"],"eve","SHOUT"),("13a",M["s13"],"eve","SHOUT"),("13b",M["sink"]-.45,"eve","GAP"),("14",M["s14"],"warm","HALL"),
("15",M["s15"],"stair","STAIRS"),("16",M["s16"],"stair","SHOES"),("17",M["s17"],"warm","CLOCKHUG"),("18",M["s18"],"warm","FLOOR"),("19",M["s19"],"warm","SLOW"),("20",M["s20"],"cold","TWO"),("21",M["s21"],"eve","HOOK"),("22",M["s22"],"cold","HALL"),("23",M["s23"],"cold","WATCH"),("24",M["s24"],"cold","WATCH"),("25",M["s25"],"cold","THROAT"),
("26",M["s26"],"day","TIN"),("27a",M["s27"],"day","YARDDAY"),("27b",wd("L22","and")-.15,"day","MITTEN"),("28",M["s28"],"old","FIXED"),("28b",M["tick"]-.35,"old","WATCH"),("29",M["s29"],"old","OLD"),("30",M["s30"],"dusk","DUSK"),("31",M["s31"],"dusk","HOOK")]
S.sort(key=lambda s:s[1]); END=M["end"]
shots=[dict(shot=s[0],t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+1.0),mood=s[2],view=s[3],capY=VIEWS[s[3]]) for i,s in enumerate(S)]
T={s["shot"]:s["t0"] for s in shots}
cues=dict(unroll=.35,lay=L["L02"]["voEnd"]+.05,ring=[T["3b"]+.15+.16*i for i in range(5)],letgo=M["letgo"]-.1,bell=T["5a"]-.72,taps=[T["5a"]+.5+.14*i+(.5 if i>3 else 0) for i in range(8)],turnHead=T["5b"]-.9,armOut=T["6"],slip=wd("L06","watches")-.25,push=T["7"]+.3,stop=T["8a"]+.75,squeeze=T["8b"],grip=T["9"]+.25,sleeveUp=T["9"]+.6,release=M["release"]-.45,
 beam=T["10"]+.15,shadowOpens=wd("L11","say",1)-.1,tear=M["tear"]-.25,silence=T["13a"],sink=[T["13a"]+.15,T["13a"]+.95],pushDone=wd("L14","watched")-.1,lightsOut=M["lights"]-.45,lift=[T["15"],M["climb"]],shoe1=M["shoe1"],shoe2=M["shoe2"],jump=M["jump"],pullBack=[T["18"]+.5,T["18"]+2.6],looksUp=wd("L18","your"),smileGoes=wd("L18","slow"),up=[T["21"]+.1,T["21"]+1.5],bell2=wd("L19","ten") if any(w[0].lower().startswith("ten") for w in L["L19"]["words"]) else wd("L19","10"),
 slide=[T["22"]+.1,T["22"]+1.25],fingers=T["22"]+1.35,sec50=T["23"],wheel=wd("L20","stopped")-.02,still=T["25"],feel=M["feel"],taps2=[M["tap"],M["tap"]+.35],back=M["tap"]+.7,layIn=T["26"]+.2,lidShut=T["26"]+1.35,keyTurn=T["26"]+2.2,tick=M["tick"],fingersDoor=T["29"]+1.5,kitchenOut=T["30"]+1.1,down=[M["down"],M["mouth"]-.25],looks=M["looks"]+.1,black=END,lastTick=END+.35)
cues={k:[round(q,3) for q in v] if isinstance(v,list) else round(v,3) for k,v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end.",end=F(END+1.0),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[k for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+1),"posted",round((END+1)/1.08,2))
