#!/usr/bin/env python3
"""La Lechuza (new version): the clock. Places the 21 takes in film order, writes the tightened takes and timing.json (1x board seconds; posted = 1x / 1.08). From La Sayona's make-timing.py.
python3 storyboards/series/legend/lechuza-redo/make-timing.py <raw vo dir> <out dir (out/lz/vo)>"""
import sys, json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
SEQ=[("m:start",.1),("L19",0),("m:face",.22),("L20",0),("m:slam",.22),("L21",0),("m:tiles",.85),("L04",.1),("m:cry",.62),("L22",.1),("m:panic",.45),("L01",.3),("L02",.15),("m:ear",.2),("L05",.12),("m:out",1.7),
("m:yard",3.3),("L06",.12),("m:gate",1.45),("m:sock",1.5),("L07",.25),("m:wind",.6),("L08",.25),("m:claw",1.0),("L09",.2),("m:bundle",.95),("m:catch",2.2),("L10",.15),("m:stare",1.1),
("L11",.3),("L12",.3),("m:which",1.3),("m:left",3.3),("m:right",1.8),("m:gasp",2.5),("m:arms",1.6),("m:foot",1.2),("m:free",1.6),("m:calm",3.5),("L13",.2),("L14",.4),("m:off",.45),("L15",.3),("m:ear2",1.9),
("m:breath",2.5),("m:threads",1.3),("m:over",1.9),("m:bar",.5),("L16",0),("m:laugh",1.2),("m:hear",2.1),("m:light",2.0),("L17",.12),("L18",.25),("m:turn",3.5),("m:latch",.75),("m:end",.4)]
SPREAD={"L05":.3,"L09":.22}
PIN={"L08":2.92,"L12":2.9}   # the narrator took these two over after the picture was timed: they keep the old length, so no cut moves
LEAD={"L08":.6,"L12":.6}; SLOT={}   # s of picture before he speaks
OVER={"L23":("over",.2)}   # spoken over a picture that already has its length: marker + s
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
CAP={"L09":["Four...","seven...","eleven..."],"L08":["Twelve"],"L10":["Twelve."]}   # the speech tool writes digits
L={}; M={}; SENT={}; t=0
for k,g in SEQ+[(k,None) for k in OVER]:
    keep=t
    if g is None: t,g=M[OVER[k][0]]+OVER[k][1],0
    if k.startswith("m:"): M[k[2:]]=t; t+=g; continue
    t+=g; w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    ws=json.load(open(f"{SRC}/{k}.words.json"))
    if k in LEAD: SLOT[k]=t; keep=t; t+=LEAD[k]
    for i,c in enumerate(CAP.get(k,[])): ws[i][0]=c
    if k in("L04",): ws=[["Nico?",0,.62]]
    h=int(.02*SR); en=lambda y: np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1))
    x=x[:min(len(x),(int(np.nonzero(en(x)>.004)[0][-1])+1)*h+int(.08*SR))]; f=int(.006*SR); x=x.copy(); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    cuts=[]
    if k in SPREAD:
        brk=[1,2] if k=="L09" else [5,7,11]      # L05: "Real babies stop to breathe | She doesn't | Every mother here knows | Nobody tells her"
        for i in brk:
            a,b=int(max(0,ws[i-1][2]-.15)*SR),int((ws[i][1]+.15)*SR); m=int(.02*SR); q=np.convolve(x[a:b]**2,np.ones(m)/m,"same"); cuts.append(a+int(np.argmin(q)))
        parts=np.split(x,cuts); gap=np.zeros(int(SPREAD[k]*SR)); y=[]; pos=0; SENT[k]=[]
        for j,p in enumerate(parts):
            e=np.nonzero(en(p)>.012)[0]; SENT[k].append([round(t+(pos+int(e[0])*h)/SR,3),round(t+(pos+(int(e[-1])+1)*h)/SR,3)]); y+=[p]+([gap] if j<len(parts)-1 else []); pos+=len(p)+(len(gap) if j<len(parts)-1 else 0)
        x=np.concatenate(y)
    W=[]
    for wd,a,b in ws:
        s=sum(1 for c in cuts if a>=c/SR-.12)*SPREAD.get(k,0); W.append([wd,round(t+a+s,3),round(t+b+s,3)])
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    e=np.nonzero(en(x)>.012)[0]; d=len(x)/SR
    L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(d,3),voEnd=round(t+(int(e[-1])+1)*h/SR,3),words=W); t=keep if k in OVER else keep+PIN[k] if k in PIN else t+d
    if k in PIN and d+LEAD[k]>PIN[k]+.25: raise SystemExit(f"{k}: the take is {d:.2f} s, its slot {PIN[k]} s")
END=M["end"]; a=lambda k:SLOT.get(k,L[k]["at"]); z=lambda k:L[k]["voEnd"]; wd=lambda k,i:L[k]["words"][i][1]; F=lambda v: round(round(v*30)/30,4); S5=SENT["L05"]; S9=SENT["L09"]
CY=dict(WIN=965,GDOOR=260,GAP=330,TILES=330,CRADLE=260,LFACE=260,BOLT=260,EAR=1560,DEEP=300,HOME=230,SLIT=1600,SHEETS=1810,JUMP=230,SOCK=300,ROOF=1330,KNOT=260,CLAW=330,FLY1=1560,FLY2=1600,FLY3=230,CATCH=260,FRONT=190,LEFTW=1750,RIGHTW=260,FEATH=260,WALL=300,LCLOSE=1690,FAR=420,BREATH=1760,WALLTOP=1640,ACROSS=1600,OURS=1560,NEIGH=1640)
#   shot, t0, mood, view
S=[("1",0,"candle","WIN"),("2",a("L20")-.1,"candle","GDOOR"),("3a",M["slam"]+.02,"candle","WIN"),("3b",wd("L21",2)-.1,"candle","GAP"),("3c",wd("L21",7)-.08,"candle","TILES"),("4a",a("L04")-.1,"candle","CRADLE"),("4b",M["cry"]+.3,"candle","LFACE"),
("5a",a("L01")-.15,"candle","BOLT"),("5b",a("L05")-.15,"candle","EAR"),("5c",S5[2][0]-.12,"candle","DEEP"),("6",M["yard"],"moon","SHEETS"),("7a",a("L06")-.12,"threat","JUMP"),("7b",M["sock"],"threat","SOCK"),("8",a("L07")-.25,"threat","ROOF"),
("9a",a("L08")-.2,"threat","KNOT"),("9b",M["claw"],"threat","CLAW"),("10a",S9[0][0]-.18,"threat","FLY1"),("10b",S9[1][0]-.16,"threat","FLY2"),("10c",S9[2][0]-.16,"threat","FLY3"),("10d",M["catch"],"threat","CATCH"),("11",a("L10")-.12,"threat","FRONT"),
("12a",a("L11")-.3,"threat","FRONT"),("12b",a("L12")-.2,"threat","KNOT"),("12c",M["which"],"threat","FRONT"),("13",M["left"],"threat","LEFTW"),("14a",M["right"],"threat","RIGHTW"),("14b",M["gasp"],"threat","FEATH"),("15a",M["arms"],"threat","RIGHTW"),("15b",M["foot"],"threat","FEATH"),("15c",M["free"],"threat","FRONT"),
("16",M["calm"],"warm","WALL"),("17",a("L13")-.15,"warm","LCLOSE"),("18a",a("L15")-.2,"cold","FAR"),("18b",M["ear2"],"cold","WALL"),("19a",M["breath"],"cold","BREATH"),("19b",M["threads"],"cold","KNOT"),("19c",M["over"],"cold","WALLTOP"),
("20",M["bar"],"home","HOME"),("21a",M["hear"],"lane","SLIT"),("21b",M["light"],"lane","ACROSS"),("22a",a("L17")-.12,"lane","OURS"),("22b",a("L18")-.2,"lane","NEIGH"),("23",M["turn"],"lane","NEIGH")]
shots=[dict(shot=s[0],t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+.4),mood=s[2],view=s[3],capY=CY[s[3]]) for i,s in enumerate(S)]
cues={k:round(v,3) for k,v in M.items()}
cues.update(smile=round(wd("L19",5),3),cryOut=round(M["cry"]+.12,3),cryStop=round(M["yard"],3),L05=S5,L09=S9,his=round(wd("L11",3),3),yours=round(wd("L11",7),3),gasp=round(M["gasp"]+1.45,3),breathIn=round(M["breath"]+.7,3),lie=round(a("L13"),3),turnHead=round(M["turn"]+.45,3),lastBreath=round(M["turn"]+2.2,3),latch=round(M["latch"],3),black=round(END,3),windowLit=round(M["light"]+.8,3),
 knots=[[round(S9[0][0],3),4],[round(S9[1][0],3),7],[round(S9[2][0],3),11],[round(a("L10"),3),12]],firstKnot=round(wd("L08",2)+.35,3),herCry=[[round(M["cry"]+.12,3),round(M["yard"],3)],[round(a("L07")-.25,3),round(M["claw"]+1,3)],[round(M["stare"],3),round(M["right"]+.9,3)]],nicoCry=[[round(a("L07")-.25,3),round(M["claw"]+1,3)],[round(M["stare"],3),round(M["right"]+.9,3)],[round(M["gasp"]+1.45,3),round(M["free"]+1.2,3)]],learned=[round(z("L16")+.5,3),round(M["turn"]+.3,3)])
# THE TELL: where she now stops and breathes in (cry silent for .48 s, chest up); the same list drives the sound mix
cues["breaths"]=[[round(t,3),round(t+.48,3)] for t in (M["hear"]+.85,M["light"]+1.15,M["over2"] if "over2" in M else a("L17")+1.1,a("L18")+.5,z("L18")-.35)]
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end.",end=round(F(END+.4),4),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[k for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+.4),"posted",round((END+.4)/1.08,2)); print(json.dumps(cues))
