#!/usr/bin/env python3
"""Count the brothers: the clock. Places the 26 takes in film order, shortens long pauses inside a line, puts quiet INTO L19 (the cry) and L24 (so the viewer can count along; only at places that are silent anyway), writes the takes and timing.json (1x board seconds; posted = 1x / 1.08). From After you's make-timing.py.
python3 storyboards/series/legend/lobizon/make-timing.py /mnt/project-files/videos/folklore-legend/lobizon/vo out/lb/vo"""
import sys, json, os, wave, subprocess
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); SRC,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True)
SEQ=[("L01",.35),("m:take",.3),("L02",.5),("m:shut",.4),("L03",2.35),("m:dogs",.5),("m:hill",1.7),("m:morn",2.5),("L04",.35),("L05",.45),("m:out",.6),("L06",.8),("L07",1.0),("L08",.6),("m:slip",.35),("L09",1.9),("L10",1.2),("L11",.45),
("L12",.8),("m:bars",.15),("m:inside",1.7),("L13",.3),("L14",.85),("L15",.5),("L16",.8),("m:shadow",.9),("m:donkey",1.95),("L17",1.45),("L18",.55),("L19",1.65),("m:hand",1.2),("m:look",3.1),("m:cross",1.1),("m:lips",.95),("m:run",1.3),
("L20",3.45),("L21",1.0),("m:shutd",.2),("L22",1.8),("L23",1.1),("m:turn",.8),("L24",1.3),("m:dark",.85),("L25",2.8),("m:boys",.25),("L26",2.4),("m:wait",.45),("m:end",2.3)]   # (line or marker, quiet before it)
KEEP={"L19":.7,"L23":.6,"L24":1.0,"L15":.9,"L25":.7,"L16":.5,"L08":.5}; MAXP=.45   # longest pause left inside a line (s)
INS={"L19":[(1.2,.85)],"L24":[(.32,.5),(.8,.2),(1.545,.16),(2.05,.2),(2.45,.25)]}   # quiet put in: (second of the take, length)
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
L={}; M={}; t=0
for k,g in SEQ:
    if k.startswith("m:"): t+=g; M[k[2:]]=t; continue
    t+=g; w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    ws=json.load(open(f"{SRC}/{k}.words.json")); ws=ws if isinstance(ws,list) else ws["words"]
    h=int(.01*SR); en=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1)); on=en>.006
    nz=np.nonzero(on)[0]; a0,z0=int(nz[0]),int(nz[-1])+1; lim=KEEP.get(k,MAXP); ed=[]; i=a0   # ed = (frame a, frame b, quiet put in s)
    while i<z0:
        if on[i]: i+=1; continue
        j=i
        while j<z0 and not on[j]: j+=1
        ln=(j-i)*.01
        if ln>lim: mid=(i+j)/2; half=(ln-lim)/.02; ed.append((int(mid-half),int(mid+half),0))
        i=j
    for s,d in INS.get(k,[]): ed.append((int(s/.01),int(s/.01),d))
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
END=t; a=lambda k:L[k]["at"]; z=lambda k:L[k]["voEnd"]; F=lambda v: round(round(v*30)/30,4)
def wd(k,s,n=0):   # board time of the n-th word that starts with s
    q=[w for w in L[k]["words"] if w[0].lower().strip('"').startswith(s)]
    if len(q)<=n: raise SystemExit(f"{k}: no word {s} #{n} in {[w[0] for w in L[k]['words']]}")
    return q[n][1]
VIEWS=json.loads(subprocess.check_output(["node","-e",f'import("{HERE}/../../../../tools/svg2d/lib/legend-lb-plan.mjs").then(m=>console.log(JSON.stringify(Object.fromEntries(Object.entries(m.VIEWS).map(([k,v])=>[k,v.capY])))))']))
S=[("1",0,"night","BARN"),("2",M["take"],"night","KEYF"),("3",M["shut"],"night","GAP"),("4a",a("L03")-.15,"moon","GLIDE"),("4b",wd("L03","and")-.12,"moon","EMPTY"),("5",M["dogs"],"night","DOGS"),("6",M["hill"],"night","HILL"),
("7a",M["morn"],"morn","LOCK"),("7b",a("L05")-.12,"morn","DEAD"),("8",M["out"],"morn","DOORN"),("9a",a("L07")-.2,"day","TABLE"),("9b",wd("L07","and")-.1,"day","TABLE"),("10a",a("L08")-.2,"day","FORE"),("10b",M["slip"],"day","FOOT"),("10c",a("L09")-.45,"day","FORE"),
("11a",a("L10")-.5,"day","CROSS"),("11b",a("L11")-.25,"day","CROSS"),("12a",a("L12")-.2,"dusk","PATHOUT"),("12b",M["bars"],"dusk","BARS"),("13a",M["inside"],"lamp","INSHUT"),("13b",wd("L13","i'm")-.1,"lamp","NECK"),("14a",a("L14")-.5,"lamp","STRAW"),("14b",a("L15")-.1,"lamp","PALMS"),
("15a",a("L16")-.3,"lamp","LAMPL"),("15b",wd("L16","half")-.1,"room","HOLD"),("15c",wd("L16","midnight")-.12,"lamp","MOONF"),("16",M["shadow"],"lamp","MOONF"),("17",M["donkey"],"lamp","STRAW"),("18",a("L17")-.15,"lamp","STRAW"),("19",a("L18")-.1,"lamp","STRAW"),
("20a",a("L19")-.35,"lamp","SLIT"),("20b",wd("L19","it",1)-.15,"night","PEEK"),("21",M["hand"],"room","HOLD"),("22a",M["look"],"room","LOOKS"),("22b",M["cross"],"night","CROSSN"),("22c",M["lips"],"room","LOOKS"),("23",M["run"],"night","RUN"),
("24a",a("L20")-.15,"night","OVER"),("24b",wd("L20","from")-.1,"night","BOLTS"),("25a",a("L21")-.3,"night","OVER"),("25b",M["shutd"],"cold","SHUT"),("26",a("L22")-.1,"cold","SHUT"),("27",a("L23")-.4,"cold","EAR"),("28a",M["turn"],"cold","CROSSN"),("28b",wd("L24","two")-.3,"moon","GLIDE"),
("29",M["dark"],"cold","SHUT"),("30a",a("L25")-.4,"morn","PATHIN"),("30b",M["boys"],"morn","SIT"),("31a",a("L26")-1.0,"morn","UNDER"),("31b",M["wait"],"morn","WAIT")]
S.sort(key=lambda s:s[1])
shots=[dict(shot=s[0],t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+.4),mood=s[2],view=s[3],capY=VIEWS[s[3]]) for i,s in enumerate(S)]
T={s["shot"]:s["t0"] for s in shots}; T1={s["shot"]:s["t1"] for s in shots}
bed=lambda n:wd("L24",["two","three","four","five","six","seven"][n-1])
G4=[T["4a"]+.12+(T1["4a"]-T["4a"]-.3)*i/6 for i in range(7)]
cues=dict(pushKey=.35,takeKey=M["take"]+.75,doorFalls=T["3"]+.12,klack1=T["3"]+.62,klack2=T["3"]+1.1,fingers=T["3"]+1.45,pluck4=G4,emptyPluck=T["4b"]+.1,bark=T["5"]+.05,heads=T["6"]+.55,howlFar=T["6"]+.75,lockTug=T["7a"]+.45,push=wd("L07","it"),spoonsStop=T["9b"],slip=T["10b"]+.35,ribTie=T["10c"]+.7,flower=T["11a"]+.5,
 klackA=wd("L13","wolves")+.42,klackB=wd("L13","i'm")-.12,handIn=a("L15")+.55,moonOn=T["15c"]+.35,ears=T["16"]+.25,earsMove=T["16"]+1.05,letGo=T["16"]+1.45,snort=T["17"]+.35,wake=T["18"]+.1,laugh=z("L18")+.1,stop=T["20a"]+.05,cry=wd("L19","heard")+.62,back=T["20b"]+1.0,grow=T["21"]+.45,tight=T["21"]+1.45,close=T["21"]+2.3,
 unfold=[T["23"]+q for q in (.3,.72,1.02,1.24,1.5,1.86)],howl=T["23"]+2.35,breath=T["24a"]+.5,boltsSeen=T["24b"]+.25,smile=T["25a"]+.1,doorShut=M["shutd"]+.4,klack3=M["shutd"]+.85,klack4=M["shutd"]+1.35,fists=[T["26"]+.15+.27*i for i in range(9) if T["26"]+.15+.27*i<T1["26"]-.1],shoulder=T["26"]+1.0,turnHead=T["28a"]+.25,one=wd("L24","one"),
 beds=[bed(i) for i in range(1,7)],eyes=wd("L24","mateo")+.15,howlLast=T["29"]+.05,lightOut=T["29"]+.85,fingersOut=T["31a"]+.55,black=END)
cues={k:[round(q,3) for q in v] if isinstance(v,list) else round(v,3) for k,v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end.",end=round(F(END+.4),4),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],round(s["t0"],2),round(s["t1"]-s["t0"],2),s["view"],[k for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+.4),"posted",round((END+.4)/1.08,2)); print([(w[0],w[1],w[2]) for w in L["L24"]["words"]]); print(json.dumps(cues))
