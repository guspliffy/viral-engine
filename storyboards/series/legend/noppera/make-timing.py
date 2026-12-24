#!/usr/bin/env python3
"""Was it like this?: the clock. Places the picked takes in film order, cuts L09 / L23 / L29 after a word, shortens long pauses inside a line, writes the takes and timing.json (1x board seconds; posted = 1x / 1.08). From After you's make-timing.py; word times = forced alignment (align.json).
python3 storyboards/series/legend/noppera/make-timing.py <raw takes> <align.json> <out>"""
import sys, json, os, wave, re, subprocess
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); SRC,ALI,OUT=sys.argv[1:4]; os.makedirs(OUT,exist_ok=True); AL=json.load(open(ALI))
PICK=dict(L01="L101",L02="L102",L03="L203",L04="L04",L05="L205",L06="L106",L07="L207",L08="L108",L09="L109",L10="L110",L11="L111",L12="L212",L13="L113",L14="L14",L15="L15",L16="L216",L17="L117",L18="L118",L19="L119",L20="L220",L21="L121",L22="L22",L23="L123",L24="L124",L25="L225",L26="L126",L27="L227",L28="L228",L29="L29",L30="L130")
CUTW=dict(L09=6,L23=1,L29=8)   # keep only the first n words
KEEP={"L05":.42,"L22":.5,"L11":.45,"L19":.4,"L07":.34}; MAXP=.36   # longest pause left inside a line (s)
SEQ=[("L01",.18),("L02",.12),("m:cryA",.2),("L03",.55),("m:cryB",.7),("L04",0),("m:gone",.78),("L05",.0),("m:shake",.25),("L06",.1),("m:look",.35),("L07",.1),("m:hang",.65),("L08",.05),("L09",.3),("m:face",.4),("L10",.15),("m:wipe",2.1),
("m:out",.75),("L11",0),("m:come",.95),("L12",0),("m:whisper",1.15),("L13",.15),("m:lips",1.15),("m:slap",.25),("L14",0),("m:empty",.55),("m:chime",.45),("L15",0),("m:turned",.7),("m:knock",.45),("L16",0),("m:open",.5),("L17",0),("m:reach",.65),("L18",0),("m:watch",1.7),
("m:paper",.4),("L19",0),("m:back",1.9),("m:pour",.85),("L20",0),("m:pale",.35),("L21",.12),("m:smile",.75),("m:rub",1.35),("m:cloth",.6),("L22",0),("m:stare",.55),("m:tired",.45),("L23",0),("m:after",.6),("m:take",2.9),("m:three",2.5),
("m:again",.35),("L24",0),("m:real",.3),("L25",0),("m:closes",1.35),("m:lean",.25),("L26",0),("m:down",.55),("m:off",.8),("L27",0),("m:smile2",.75),("m:push",1.9),("m:alone",1.2),("m:find",2.2),("L28",0),("m:hold",1.5),("m:guard",1.6),("m:run",1.3),
("m:pant",.35),("L29",0),("m:look2",.55),("m:calm",.3),("L30",0),("m:last",1.75),("m:end",.5)]
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
L={}; M={}; t=0
for k,g in SEQ:
    if k.startswith("m:"): M[k[2:]]=t; t+=g; continue
    t+=g; src=PICK[k]; w=wave.open(f"{SRC}/{src}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    ws=[q[:3] for q in AL[src]]; h=int(.01*SR); en=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1))
    if k in CUTW:
        n=CUTW[k]; a,b=int((ws[n-1][2]-.02)*100),int((ws[n][1]+.02)*100); cut_at=a+int(np.argmin(en[a:max(a+1,b)])); print(k,"cut",cut_at/100,"level",round(float(en[cut_at]),4),ws[n-1],ws[n]); x=x[:cut_at*h]; en=en[:cut_at]; ws=ws[:n]
    disp=rows[k][2].split()
    if len(disp)!=len(ws): raise SystemExit(f"{k}: {len(disp)} words written, {len(ws)} spoken")
    on=en>.006; nz=np.nonzero(on)[0]; a0,z0=int(nz[0]),int(nz[-1])+1; lim=KEEP.get(k,MAXP); cut=[]; i=a0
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
    if k in CUTW: e=int(.03*SR); parts[-1][-e:]*=np.linspace(1,0,e)
    y=np.concatenate(parts); sh=lambda s: s-lead*.01-sum((min(max(s/.01-a,0),b-a))*.01 for a,b in cut)
    W=[[d,round(t+max(0,sh(q[1])),3),round(t+max(.03,sh(q[2])),3)] for d,q in zip(disp,ws)]
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    json.dump([[q[0],round(q[1]-t,3),round(q[2]-t,3)] for q in W],open(f"{OUT}/{k}.words.json","w"))
    d=len(y)/SR; L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(d,3),voEnd=round(t+d-.06,3),words=W); t+=d
END=M["end"]; a=lambda k:L[k]["at"]; z=lambda k:L[k]["voEnd"]; F=lambda v: round(round(v*30)/30,4)
def wd(k,s,n=0,end=False):   # board time of the n-th word that starts with s
    q=[w for w in L[k]["words"] if w[0].lower().strip('".').startswith(s)]
    if len(q)<=n: raise SystemExit(f"{k}: no word {s} #{n} in {[w[0] for w in L[k]['words']]}")
    return q[n][2 if end else 1]
VIEWS=json.loads(subprocess.check_output(["node","-e",f'import("{HERE}/../../../../tools/svg2d/lib/legend-nb-plan.mjs").then(m=>console.log(JSON.stringify(Object.fromEntries(Object.entries(m.VIEWS).map(([k,v])=>[k,v.capY])))))']))
S=[("1",0,"water","WATER1"),("2",a("L02")-.1,"water","SLEEVE"),("3a",M["cryA"]+.05,"water","MOUTH"),("3b",wd("L03","trying")-.05,"water","MOUTH"),("4a",a("L04")-.08,"water","SLEEVE"),("4b",wd("L04","loose",0,True)-.02,"water","FIST"),("5a",a("L05")-.36,"lane","LANEBACK"),("5b",wd("L05","a")-.12,"lane","LANEFWD"),
("6a",M["shake"],"stall","COUNTER"),("6b",wd("L06","and")-.12,"stall","MARKS"),("7",M["look"],"stall","NECK"),("8a",a("L08")-.1,"stall","NECK"),("8b",a("L09")-.18,"stall","HANDFACE"),("9",a("L10")-.15,"stall","WIPE"),("10",M["out"],"dark","RISE"),("11",M["come"],"dark","REACH"),("12a",a("L13")-.15,"dark","SPEAK"),("12b",M["lips"],"dark","LIPS"),("13",M["slap"],"dark","LEGS"),("14",M["chime"],"dark","CHIME"),
("15",M["knock"],"door","DOOR"),("16",M["open"],"door","DOOR"),("17",M["reach"],"home","ENTRY"),("18",M["paper"],"door","SHADOWS"),("19",M["pour"],"home","TEA"),("20a",a("L21")-.12,"pale","HER"),("20b",M["rub"],"pale","MARKS"),("21",M["cloth"],"pale","CLOTH"),("22",M["tired"],"low","YES"),("23",M["take"],"low","YES"),("24a",M["three"],"low","MARKS"),("24b",M["three"]+.83,"low","HANDS"),("24c",M["three"]+1.66,"door","PRINTS"),
("25",M["again"],"water","WATER1"),("26",M["lean"],"low","OVERUS"),("27",M["off"],"low","OVERUS"),("28a",M["push"],"door","PUSHOUT"),("28b",M["alone"],"door","DOOR"),("29a",M["find"],"water","HANDFIND"),("29b",a("L28")-.05,"water","BENCH"),("30a",M["guard"],"water","CLAPPERS"),("30b",M["run"],"door","CLOTHLANE"),("31",M["pant"],"door","COUPLE"),("32",M["calm"],"door","LAST")]
S.sort(key=lambda s:s[1])
shots=[dict(shot=s[0],t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+.4),mood=s[2],view=s[3],capY=VIEWS[s[3]]) for i,s in enumerate(S)]
T={s["shot"]:s["t0"] for s in shots}; T1={s["shot"]:s["t1"] for s in shots}
cues=dict(grab=T["2"]+.42,cry=[M["cryA"]+.12,M["cryB"]+.0],rip=wd("L04","loose")+.1,chime5=T["5b"]+.45,stroke=wd("L07","that's"),neckGo=wd("L07","dyes"),neckDone=T["8a"]-.32,wipe=M["wipe"]+.05,lampOut=T["10"],stops=[T["10"]+.55,T["10"]+1.5,wd("L11","no",1)-.1],faces=wd("L11","face"),come=T["11"],hand=T["11"]+.95,whisper=[M["whisper"]+.1,M["whisper"]+.45,M["whisper"]+.8],lips=M["lips"]+.15,slap=T["13"]+.12,emptyHand=M["empty"],chime14=wd("L15","it",1)-.35,headTurn=wd("L15","it",1),
 knocks=[T["15"]+.12,T["15"]+.38,T["15"]+.78,T["15"]+1.05,T["15"]+1.5,T["15"]+1.72],doorOpen=M["open"]+.02,reach=T["17"]+.2,catch=T["17"]+.72,watch=[M["watch"]-.5,M["watch"]+.75],doorShut=M["watch"]+.75,bolt=M["watch"]+1.35,back=M["back"]-.1,chime18=M["back"]+1.2,pour=T["19"]+.15,seesHand=a("L20")-.1,smileLate=M["smile"]+.1,rub=[T["20b"]+.15,T["20b"]+.95],clothOn=M["cloth"]+.35,clothStops=wd("L22","like")-.05,
 take=M["take"]+.1,off=M["take"]+1.0,eyesOpen=M["take"]+1.35,note=[T["24a"],T["24b"],T["24c"]],blue=T["25"],realFace=a("L25")-.12,skinCloses=wd("L25","me",0,True)-.1,tearsAway=M["closes"]+.45,clothDown=M["down"]-.05,clothOff=M["off"],tryOn=M["off"]+.75,chime27=M["smile2"]+.1,pushed=M["push"]+.1,doorShut28=M["push"]+1.15,sob28=M["alone"]+.25,touch=M["find"]+.45,fits=M["find"]+1.0,slide=M["find"]+1.6,
 clapFall=M["guard"]+1.05,hands31=[T["31"]+.9,T["31"]+1.5],lookOther=wd("L29","they"),lastWipe=M["last"]+.15,breathIn=M["last"]+.85,chime32=END+.05,black=END)
cues={k:[round(q,3) for q in v] if isinstance(v,list) else round(v,3) for k,v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end.",end=round(F(END+.4),4),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[k for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+.4),"posted",round((END+.4)/1.08,2))
