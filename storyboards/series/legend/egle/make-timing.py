#!/usr/bin/env python3
"""White foam, red foam: the clock. Places the 31 takes in film order, shortens long pauses inside a take, writes timing.json (1x board seconds; posted = 1x / 1.08). From The ladle's make-timing.py.
First: node tools/svg2d/wordcheck.mjs <raw vo dir> --fix
python3 storyboards/series/legend/egle/make-timing.py <raw vo dir | -> <out dir (out/legend-egle/vo)>      "-" or a missing take = a planned length (words evenly spread), so the shots can be built before the voices"""
import sys, json, os, re, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
# EP.WAVES (legend-eg-plan.mjs): wave one breaks at w0, stands at the hand at w0 + .7, wave two the same + 2.15. The voices count WHEN the wave stands.
PER = 2.15; STAND = .7
# m:name = a mark (= a cut), the number after it = the time BEFORE it; a line's number = the pause before it; w:x = the start clock w0 of call x; "@x+s" = not before w0 of x + s, exactly there
SEQ=[("m:start",0),("L01",.12),("m:hug",.42),("L02",.45),("m:eye",.75),("L03",.35),("m:roof",.7),("L04",.35),("m:orders",.45),("L05",.4),("m:longing",1.15),("L06",.2),("m:rise",.4),
("m:chin",2.7),("L07",.3),("m:feet",.5),("L08",.25),("m:call",1.05),("w:a",2.15),("m:waves","@a+.45"),("L09","@a+.68"),("L10","@a+2.83"),("m:leap","@a+3.95"),("m:dune",1.55),("L11",.35),("m:door",.6),
("L12",.55),("m:hugbro",.45),("L13",.4),("m:smile",.45),("L14",.3),("m:ears",.45),("m:passage",1.0),("L15",.35),("m:name",.85),("L16",.5),("m:third",1.1),("L17",.15),("m:little",1.0),("L18",.45),("m:bed",1.95),
("L19",1.15),("m:hooks",1.1),("L20",.3),("m:walk",.65),("m:kneel",2.45),("L21",.95),("w:b",.2),("L22","@b+.7"),("L23","@b+2.85"),("m:hill",.5),("m:fast",1.25),("m:sinks",1.15),("L24",.75),("m:eye2",.95),("m:morning",2.75),
("L25",.4),("m:hook",.45),("L26",.45),("m:drop",.75),("m:home",1.75),("L27",.35),("L28",.55),("m:knows",.1),("m:run",1.15),("m:calls",2.0),("L29",.55),("w:c",.2),("L30","@c+.7"),("m:second","@c+2.05"),("m:red","@c+3.85"),("m:wide","@c+4.6"),
("m:last",1.1),("L31",.7),("m:girl",.2),("m:end",1.55)]
PAUSE={"L08":.55,"L17":.75,"L14":.6,"L16":.4}; PMAX=.42
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
L={}; M={}; WC={}; t=0; planned=[]
def words_of(k):
    want=rows[k][2].split(); f=f"{SRC}/{k}.words.json"; q=[]
    for w in json.load(open(f)):
        wd,a,b=w[:3]
        if q and re.match(r"(leh|lay|le|lah|vee|nas|nus|vinas|vi)\b",wd.lower().strip("-'")) and re.match(r"(egg|eg|zhil|zil|jill|gil|zhilvee|zhil-vee)",q[-1][0].lower()): q[-1][0]+=wd; q[-1][2]=b
        else: q.append([wd,a,b])
    if len(q)!=len(want):       # the recogniser heard another number of words: spread by letters over the spoken time
        print("WORDS differ",k,[x[0] for x in q],want); a0,b0=q[0][1],q[-1][2]; n=[len(w)+2 for w in want]; s=0; o=[]
        for w,c in zip(want,n): o.append([w,a0+(b0-a0)*s/sum(n),a0+(b0-a0)*(s+c)/sum(n)]); s+=c
        return o
    return [[want[i],a,b] for i,(_,a,b) in enumerate(q)]
for k,g in SEQ:
    if isinstance(g,str): c,s=g[1:].split("+"); t=WC[c]+float(s)
    else: t+=g
    if k.startswith("m:"): M[k[2:]]=t; continue
    if k.startswith("w:"): WC[k[2:]]=t; continue
    mx=PAUSE.get(k,PMAX)
    if not os.path.exists(f"{SRC}/{k}.wav"):
        planned.append(k); u=0; W=[]
        for w in rows[k][2].split(): d=.1+.034*len(w); W.append([w,round(t+u,3),round(t+u+d,3)]); u+=d+(mx if w[-1] in ".?!" else .12 if w[-1]=="," else 0)
        vo=W[-1][2]-t; L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(vo+.08,3),voEnd=round(t+vo,3),words=W); t+=vo+.02; continue
    w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    q=words_of(k); h=int(.02*SR); en=lambda y: np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1)); e=en(x); lo=np.nonzero(e>.012)[0]
    cut=[]; lead=max(0,lo[0]*.02-.03)
    if lead>.03: cut.append((0,lead))
    for i in range(1,len(lo)):
        s=(lo[i]-lo[i-1]-1)*.02
        if s>mx+.04: cut.append(((lo[i-1]+1)*.02+mx/2,lo[i]*.02-mx/2))
    f=int(.006*SR); out=[]; p=0
    for a,b in cut+[(min(len(x)/SR,(int(np.nonzero(e>.004)[0][-1])+1)*.02+.08),None)]:
        if a>p/SR+.02: s=x[p:int(a*SR)].copy(); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); out.append(s)
        p=int(b*SR) if b else 0
    x=np.concatenate(out); sh=lambda v: max(0,v-sum(b-a for a,b in cut if v>=b-.02))
    W=[[wd,round(t+sh(a),3),round(t+sh(b),3)] for wd,a,b in q]
    # a sentence pause that is too SHORT for the picture (three doors in 18, the cuts in 9 and 14): widen it
    gap={"L17":.55,"L08":.42,"L14":.45}.get(k)
    if gap:
        for i in range(1,len(W)):
            if W[i-1][0][-1] in ".?!":
                a,b=W[i-1][2]-t,W[i][1]-t; mid=(a+b)/2; e2=en(x); m0=int(a/.02); m1=max(m0+1,int(b/.02)); sil=(m0+int(np.argmin(e2[m0:m1])))*.02 if b>a else mid
                quiet=int((e2[max(0,m0-3):m1+4]<.012).sum())*.02; add=gap-quiet
                if add>.03:
                    c=int(sil*SR); x=np.concatenate([x[:c],np.zeros(int(add*SR)),x[c:]])
                    for j in range(i,len(W)): W[j][1]=round(W[j][1]+add,3); W[j][2]=round(W[j][2]+add,3)
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    vo=(int(np.nonzero(en(x)>.012)[0][-1])+1)*.02
    L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(len(x)/SR,3),voEnd=round(t+vo,3),words=W); t+=vo+.02
END=M["end"]; a=lambda k:L[k]["at"]; z=lambda k:L[k]["voEnd"]; wd=lambda k,i:L[k]["words"][i][1]; F=lambda v: round(round(v*30)/30,4); wa,wb,wc=WC["a"],WC["b"],WC["c"]
CY=dict(re.findall(r'^  (\w+): \{.*?capY: (\d+)',open("tools/svg2d/lib/legend-eg-plan.mjs").read(),re.M))
#  shot, t0, mood, view
S=[("1",0,"hall","NEST"),("2",M["hug"],"hall","HUG"),("3",M["eye"],"hall","EYE"),("4",M["roof"],"hall","ROOF"),("5",M["orders"],"hall","ORDERS"),("6",M["longing"],"hall","LONGING"),("7",M["rise"],"gold","RISE"),("8",M["chin"],"gold","CHIN"),
("9a",M["feet"],"gold","FEET"),("9b",wd("L08",5)-.12,"gold","SAYS"),("9c",wd("L08",9)-.12,"gold","DUNE"),("10",M["call"],"gold","CALL"),("11a",M["waves"],"gold","CALL"),("11b",z("L10")+.1,"gold","CALL"),("11c",M["leap"]-.05,"gold","CALL"),("12a",M["dune"],"gold","DUNE"),("12b",wd("L11",6)-.15,"gold","DUNE"),
("13",M["door"],"warm","TABLE"),("14",M["hugbro"],"warm","EMBRACE"),("15a",M["smile"],"warm","EMBRACE"),("15b",M["ears"],"warm","EMBRACE"),("16a",M["passage"],"night","PASSAGE"),("16b",wd("L15",12)-.2,"night","PASSAGE"),("17",M["name"],"night","TABLE"),
("18a",M["third"],"night","TABLE"),("18b",wd("L17",5)-.1,"night","TABLE"),("18c",wd("L17",7)-.1,"night","TABLE"),("19a",M["little"],"night","THRESHOLD"),("19b",wd("L18",4)-.2,"night","THRESHOLD"),("20a",M["bed"],"moon","BED"),("20b",wd("L19",2)-.1,"moon","BED"),("20c",wd("L19",4)-.12,"moon","BED"),
("21",M["hooks"],"night","HOOKS"),("22",M["walk"],"mist","WALK"),("23",M["kneel"],"mist","CALL"),("24a",wb+.35,"mist","CALL"),("24b",wb+PER+.1,"mist","HAND"),("24c",M["hill"],"mist","CALL"),("25a",M["fast"],"mist","CALL"),("25b",M["sinks"],"mist","CHIN"),("26",M["eye2"],"mist","EYE"),
("27",M["morning"],"sun","BREAKFAST"),("28a",M["hook"],"sun","HOOKS"),("28b",M["drop"],"sun","BREAKFAST"),("29a",M["home"],"sun","BREAKFAST"),("29b",a("L28")-.15,"sun","BREAKFAST"),("29c",M["knows"],"sun","BREAKFAST"),("30",M["run"],"flat","RUN"),
("31",M["calls"],"flat","CALL"),("32",wc+.35,"flat","CALL"),("33a",M["second"],"flat","CALL"),("33b",wc+PER+.55,"flat","HAND"),("33c",M["wide"],"red","CALL"),("34a",M["last"],"red","LAST"),("34b",M["girl"],"red","LAST")]
shots=[dict(shot=s[0],n=int(re.match(r"\d+",s[0])[0]),t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+.5),mood=s[2],view=s[3],capY=int(CY[s[3]])) for i,s in enumerate(S)]
cues={k:round(v,3) for k,v in M.items()}; cues["black"]=round(F(END),3); cues["w0"]=dict(a=round(wa,3),b=round(wb,3),c=round(wc,3))
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. cues.w0 = the counted calls (10-11 a, 23-24 b, 31-33 c): wave one breaks at w0, wave two at w0 + 2.15. cues.leap 11c, cues.red = the first red. Black from cues.black to end."+(f" PLANNED (no take yet): {' '.join(planned)}" if planned else ""),end=F(END+.5),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[(k,round(L[k]["at"]-s["t0"],2),round(L[k]["voEnd"]-s["t0"],2)) for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+.5),"posted",round((END+.5)/1.08,2),"planned:",planned)
