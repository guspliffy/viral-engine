#!/usr/bin/env python3
"""Teke Teke, "Take hers.": the clock. Places the 27 takes in film order, trims them, writes timing.json (1x board seconds; posted = 1x / 1.08).
python3 storyboards/series/legend/teke-teke/make-timing.py <raw vo dir> <out dir (out/legend-teke-teke/vo)>"""
import sys, json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
# m:name = a mark, the number after it = the silence it opens; a line's number = the pause before it
SEQ=[("m:start",.12),("L01",0),("m:face",.42),("L02",0),("m:turn",.45),("L03",0),("m:taps",.62),("m:idea",.85),("L04",0),("m:hana",.42),("L05",0),("m:ankle",.95),("L06",0),("m:over",.95),
("m:run",2.15),("m:train",.35),("L07",0),("m:empty",1.75),("m:morning",.15),("L08",0),("L09",.35),("m:cut",2.45),("m:knock",2.6),("m:ask",.45),("L10",0),("L11",.4),("m:collar",.6),("L12",0),("L13",.35),("m:race",2.3),
("m:hall",.4),("L14",0),("m:gran",.75),("L15",0),("L16",.75),("m:two",.6),("L17",0),("m:rise",.95),("m:bolt",2.9),("m:room",2.7),("m:under",2.3),("m:bulge",1.25),("L18",0),("m:scared",.75),("L19",0),("L20",.55),("m:scarf",1.5),
("m:touch",1.15),("L21",0),("m:frost",.75),("L22",0),("m:jaw",1.35),("L23",0),("L24",.95),("m:shut",.6),("L25",0),("m:open",2.75),("m:alone",3.0),("m:my",.5),("L26",0),("m:climb",5.4),("m:last",.75),("L27",0),("m:breath",1.0),("m:end",.8)]
# word starts per line, set from the loudness of the take (the speech tool stretches words over pauses); last number = end
HAND={"L01":[0,.2,.45,.62,1.44,1.62,1.8,2.05,2.46],"L02":[0,.2,.38,.68,.88,1.32],"L03":[0,.34,.7,1.12,1.74],"L04":[.02,.34,.78],"L05":[0,.74],"L06":[0,.24,.46],"L07":[.06,.14,.42,.68,.84,1.68,2.12,2.4,2.76],"L08":[0,.3,.76],"L09":[.02,.6,.76,.98,1.4],
"L10":[0,.12,.36,.54,.98],"L11":[0,.76],"L12":[0,.18,.46,.72,.92,1.44],"L13":[.04,.24,.92,1.1,1.36,1.64],"L14":[0,.4,.86,1.12,1.4,1.58,1.7,1.88,2.14],"L15":[0,.42,.76,.88,1.8,2.05,2.4],"L16":[0,.28],"L17":[0,1.22,1.4,1.6,1.8,1.92,2.18],
"L18":[0,.2,.56,.94],"L19":[0,.24,.42,1.08],"L20":[0,.42,1.0],"L21":[0,.3,1.1,1.26,1.54,1.8,2.38],"L22":[0,.18,.36,.64,.82,1.2],"L23":[0,1.3,1.52,1.66,1.86,2.24],"L24":[0,.58],"L25":[0,.68,.8,1.06,1.52,1.64,1.9,2.2],"L26":[0,.28,.72],"L27":[0,.2,.36,.62,.8,1.06,1.26,1.62]}
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
L={}; M={}; t=0
for k,g in SEQ:
    if k.startswith("m:"): M[k[2:]]=t; t+=g; continue
    t+=g; w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    h=int(.02*SR); en=lambda y: np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1))
    x=x[:min(len(x),(int(np.nonzero(en(x)>.004)[0][-1])+1)*h+int(.08*SR))]; f=int(.006*SR); x=x.copy(); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    ws=rows[k][2].split(); H=HAND[k]; assert len(H)==len(ws)+1,(k,len(H),len(ws)+1)
    W=[[wd,round(t+H[i],3),round(t+H[i+1],3)] for i,wd in enumerate(ws)]
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    e=np.nonzero(en(x)>.012)[0]; vo=(int(e[-1])+1)*h/SR
    L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(len(x)/SR,3),voEnd=round(t+vo,3),words=W); t+=vo+.02
END=M["end"]; a=lambda k:L[k]["at"]; z=lambda k:L[k]["voEnd"]; F=lambda v: round(round(v*30)/30,4)
#  shot, t0, mood, view, capY
S=[(1,0,"night","LOW",205),(2,M["face"]+.1,"night","FACE_M",330),(3,a("L03")-.25,"night","FACE_T",250),(4,M["idea"]-.05,"night","FACE_M",330),(5,M["hana"]+.12,"night","FACE_H",330),(6,M["ankle"]+.2,"night","ANKLE",330),(7,M["run"],"night","STEPS",330),
(8,M["train"],"night","TRAIN",1500),(9,M["empty"]+.1,"night","EMPTY",330),(10,M["morning"],"morning","OUT",330),(11,M["cut"]+.2,"morning","CUT",230),(12,M["knock"],"morning","CUT",230),(13,M["ask"],"morning","HUG",300),(14,a("L12")-.35,"morning","OUT",300),(15,M["race"]+.15,"morning","RUN",330),
(16,M["hall"],"hall","HALL",250),(17,M["gran"]+.45,"hall","HALL2",300),(18,M["two"]+.4,"hall","DOOR",250),(19,M["bolt"],"hall","BOLT",330),(20,M["room"],"room","ROOM",330),(21,M["under"],"under","UNDER",330),(22,M["bulge"],"room","ROOM",300),(23,M["scared"]+.35,"room","TWO",300),(24,M["touch"],"room","TWO",300),
(25,a("L22")-.3,"under","UNDER",330),(26,a("L23")-.12,"room","SHADOW",330),(27,M["shut"]+.35,"room","SHADOW",330),(28,M["open"]+.35,"under","UNDER",330),(29,M["alone"],"room","ALONE",330),(30,M["my"],"room","ALONE",300),(31,z("L26")+.95,"room","CLIMB",330),(32,M["last"],"room","WALL",205)]
shots=[dict(shot=s[0],t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+.8),mood=s[2],view=s[3],capY=s[4]) for i,s in enumerate(S)]
cues={k:round(v,3) for k,v in M.items()}; cues["black"]=round(END,3)
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end.",end=F(END+.8),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[(k,round(L[k]["at"]-s["t0"],2)) for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+.8),"posted",round((END+.8)/1.08,2))
