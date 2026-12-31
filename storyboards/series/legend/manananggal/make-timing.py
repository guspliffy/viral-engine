#!/usr/bin/env python3
"""Manananggal: the clock. Places the 26 takes in film order, writes the trimmed takes and timing.json (1x board seconds; posted = 1x / 1.08).
python3 storyboards/series/legend/manananggal/make-timing.py <raw vo dir> <out dir (out/mn/vo)>"""
import sys, json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
# gap before each line; m:<name> = a marker (cue) and the seconds it takes
SEQ=[("m:start",.35),("L01",0),("L02",.55),("L03",.55),("m:foot",.45),("L04",.1),("m:toes",1.05),("m:mother",.45),("L05",0),("m:fold",.3),("L06",.15),("L07",.4),("m:hem",.75),("L08",.1),("L09",.75),("m:falls",.55),("L10",.45),
("m:salt",.45),("L11",.15),("L12",.65),("m:tip",.75),("m:climb",2.7),("m:pour",3.3),("m:turned",.35),("L13",0),("L14",.35),("m:lie",.25),("m:lied",.45),("m:shadow",2.1),("m:sinks",1.0),("L15",0),("m:hug",.8),("L16",.75),("m:saltrun",1.25),("m:crow2",.6),("L17",.5),("m:drift",.65),
("m:rim",.85),("L18",.1),("m:burn",1.45),("m:ash",.75),("L19",.3),("m:ting",.75),("L20",.35),("m:hand",.55),("L21",.3),("m:wait",.45),("m:fish",.55),("L22",0),("m:anklet",1.15),("L23",.05),("m:no",.35),("L24",.2),("m:eye",1.7),("m:kiss",2.5),("m:wall",2.45),
("L25",.45),("m:push",.7),("m:pushed",2.6),("m:run",.75),("m:crow3",1.75),("m:wing",2.4),("m:feet",1.1),("L26",0),("m:joy",1.35),("m:move",3.3),("m:end",1.0)]
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
# word starts set by hand where the speech tool was off (last number = end)
HAND={"L24":[.0,1.24,1.38,1.74,2.0,2.2,2.6]}
L={}; M={}; t=0
for k,g in SEQ:
    if k.startswith("m:"): M[k[2:]]=t; t+=g; continue
    t+=g; w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    ws=json.load(open(f"{SRC}/{k}.words.json"))
    if k in HAND: H=HAND[k]; assert len(H)==len(ws)+1,k; ws=[[w_[0],H[i],H[i+1]] for i,w_ in enumerate(ws)]
    h=int(.02*SR); en=lambda y: np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1))
    x=x[:min(len(x),(int(np.nonzero(en(x)>.004)[0][-1])+1)*h+int(.08*SR))].copy(); f=int(.006*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    e=np.nonzero(en(x)>.012)[0]; d=(int(e[-1])+1)*h/SR   # the clock runs on the VOICE end, the wav's quiet tail may lie under the next picture
    L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(len(x)/SR,3),voEnd=round(t+d,3),words=[[a,round(t+b,3),round(t+c,3)] for a,b,c in ws]); t+=d
END=M["end"]; a=lambda k:L[k]["at"]; z=lambda k:L[k]["voEnd"]; F=lambda v: round(round(v*30)/30,4)
#   shot, t0, moodA, moodB, view, capY
S=[(1,0,"lamp","LEGS",215),(2,a("L02")-.25,"lamp","TFACE",1640),(3,a("L03")-.2,"lamp","HIM",1500),(4,M["foot"],"lamp","LEGS",330),(5,M["mother"],"lamp","LADDER",230),(6,M["fold"],"lamp","BACKUP",1530),(7,a("L07")-.12,"lamp","BACKUP",1530),(8,a("L08")-.15,"lamp","FOOT",330),(9,a("L09")-.35,"lamp","NFACE",1560),(10,a("L10")-.3,"lamp","FEET2",400),
 (11,M["salt"],"lamp","SALT",330),(12,a("L12")-.3,"lamp","SLEEVE",260),(13,M["climb"],"lamp","FOOTMOVE",330),(14,M["pour"],"lamp","RIM",330),(15,M["turned"],"lamp","TURNED",1560),(16,M["lied"],"lamp","SHADOW",330),(17,M["sinks"],"lamp","BLANKET",1580),(18,M["hug"],"lamp","HUG",230),(19,M["crow2"]-.1,"deep","FLOAT",260),(20,M["rim"],"deep","RIM",260),
 (21,M["ash"],"deep","ASH",260),(22,a("L20")-.3,"deep","TFACE",1640),(23,M["hand"],"grey","HAND",330),(24,M["fish"],"grey","MATEO",1580),(25,a("L23")-.12,"grey","NFACE",1560),(26,M["no"],"grey","THROAT",230),(27,M["kiss"],"grey","KISS",1580),(28,M["wall"],"grey","WALL",330),(29,a("L25")-.4,"pale","WIDE",1010),(30,M["pushed"],"pale","WIDE",1010),
 (31,M["run"],"pale","LADDER",230),(32,M["wing"],"sun","NFACE",1560),(33,M["feet"]-.1,"sun","LOWFEET",260),(34,M["move"],"sun","FOOTMOVE",330)]
shots=[dict(shot=s[0],t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+1.0),mood=s[2],view=s[3],capY=s[4]) for i,s in enumerate(S)]
W=lambda k,i:L[k]["words"][i][1]
# peeps of the thing in the throat, crows, the sun: sound AND picture read these
cues={k:round(v,3) for k,v in M.items()}
cues.update(black=round(END,3),thirdCrow=round(W("L11",10),3),sun=round(M["crow3"]+.25,3),toesGrip=round(M["toes"]+.1,3),landed13=round(M["climb"]+1.55,3),landed34=round(M["move"]+1.35,3),smoke=round(z("L18")-.25,3),loose=round(M["burn"]+.55,3))
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end.",end=round(F(END+1.0),4),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[k for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+1),"posted",round((END+1)/1.08,2)); print(cues)
