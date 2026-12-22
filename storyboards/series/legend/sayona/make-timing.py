#!/usr/bin/env python3
"""La Sayona: the clock. Places the 26 takes in film order (pauses = the listening version Jonny got), writes the tightened takes and timing.json (1x board seconds; posted = 1x / 1.08).
python3 storyboards/series/legend/sayona/make-timing.py <raw vo dir> <out dir (out/legend-sayona/vo)>"""
import sys, json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
SEQ=[("m:start",.35),("L03",0),("m:ask",.3),("L01",0),("m:ring",.45),("L02",0),("m:lie1",1.75),("L04",0),("m:under",.4),("L05",.25),("m:turn",.55),("L06",0),("m:lie2",.95),("L07",.7),("m:shh",.5),("L08",.35),
("m:kiss",2.1),("m:phone",1.7),("L09",.25),("L10",.4),("m:lie3",1.0),("m:fog",2.0),("L11",.1),("m:smile",.8),("L12",.2),("L13",.7),("m:lie4",1.0),("m:tear",2.4),("m:sees",1.1),("m:hit",1.3),("m:brake",2.7),
("L14",0),("L15",.35),("m:true1",.9),("L16",.25),("m:true2",.7),("m:calm",.9),("L17",.2),("L18",.8),("m:wait",1.3),("L19",0),("m:jaw",1.3),("L20",.2),("m:saw",.7),("L21",.2),("m:harp",.7),("m:gone",2.0),("L22",0),
("m:lid",1.5),("L23",.1),("m:door",1.3),("L24",.4),("m:kitchen",2.4),("m:pot",1.5),("L25",0),("m:no",1.6),("L26",.5),("m:end",1.0)]
SPREAD={"L16":.5,"L19":.6,"L21":.55}
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
# the speech tool stretches a line's first word over the pause: word starts set by hand from the loudness curve (last number = end)
HAND={"L05":[.02,.26,.68],"L06":[0,.74,.98,1.48],"L11":[.02,.96,1.28,1.62],"L12":[0,.26,1.24,1.5,2.1],"L13":[.04,1.02,1.27,1.48,1.92],"L14":[0,.96,1.16,1.48,2.0],"L17":[0,.2,.44,.62,.98,1.28,1.4,1.66],"L18":[0,.48,.80,.96,1.11,1.24,1.36,1.74],
"L22":[0,.25,.46,.66,.98],"L23":[0,.56,.82,1.14],"L24":[0,.36,.75,1.1,1.28,1.52],"L25":[0,1.08,1.34,1.47,1.6,1.82]}
L={}; M={}; SENT={}; t=0
for k,g in SEQ:
    if k.startswith("m:"): M[k[2:]]=t; t+=g; continue
    t+=g; w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    ws=json.load(open(f"{SRC}/{k}.words.json"));
    if k in HAND: H=HAND[k]; assert len(H)==len(ws)+1,k; ws=[[w_[0],H[i],H[i+1]] for i,w_ in enumerate(ws)]
    h=int(.02*SR); en=lambda y: np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1))
    x=x[:min(len(x),(int(np.nonzero(en(x)>.004)[0][-1])+1)*h+int(.08*SR))]; f=int(.006*SR); x=x.copy(); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    cuts=[]
    if k in SPREAD:
        for i in [i for i in range(1,len(ws)) if ws[i-1][0][-1] in ".!?"]:
            a,b=int(max(0,ws[i-1][2]-.1)*SR),int((ws[i][1]+.12)*SR); n=int(.02*SR); q=np.convolve(x[a:b]**2,np.ones(n)/n,"same"); cuts.append(a+int(np.argmin(q)))
        parts=np.split(x,cuts); gap=np.zeros(int(SPREAD[k]*SR)); y=[]; pos=0; SENT[k]=[]
        for j,p in enumerate(parts):
            e=np.nonzero(en(p)>.012)[0]; SENT[k].append(round(t+(pos+(int(e[-1])+1)*h)/SR,3)); y+=[p]+([gap] if j<len(parts)-1 else []); pos+=len(p)+(len(gap) if j<len(parts)-1 else 0)
        x=np.concatenate(y)
    W=[]
    for wd,a,b in ws:
        s=sum(1 for c in cuts if a>=c/SR-.12)*SPREAD.get(k,0); W.append([wd,round(t+a+s,3),round(t+b+s,3)])
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    e=np.nonzero(en(x)>.012)[0]; d=len(x)/SR
    L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(d,3),voEnd=round(t+(int(e[-1])+1)*h/SR,3),words=W); t+=d
END=M["end"]; a=lambda k:L[k]["at"]; z=lambda k:L[k]["voEnd"]; F=lambda v: round(round(v*30)/30,4)
#      shot, t0, mood, view, capY
S=[(1,0,"amber","BACK",1440),("1b",M["ask"],"amber","FRONT",330),(2,M["ring"]-.05,"amber","ASH",340),(3,M["lie1"]+.3,"amber","BACK",1440),(4,a("L04")-.1,"amber","REAR",330),(5,M["under"]+.3,"amber","FRONT",330),(6,M["turn"],"amber","BACK",1440),(7,z("L06")+.35,"amber","REAR",330),(8,a("L07")-.35,"amber","SIDE",330),
 (9,a("L08")-.35,"amber","ROAD",330),(10,M["kiss"],"amber","REAR",330),(11,M["phone"],"amber","PHONE",330),(12,a("L09")-.1,"amber","FRONT",505),(13,M["fog"],"amber","FOG",1440),(14,a("L11")-.08,"threat","FRONT",505),(15,a("L12")-.2,"threat","SIDE",330),(16,a("L13")-.35,"threat","FRONT",505),(17,M["tear"],"threat","BACK",1440),
 (18,M["sees"],"threat","OVER",1440),(19,M["brake"],"black","ABOVE",1440),(20,a("L14")-.1,"black","OVER",1530),(21,a("L15")-.15,"relief","FRONT",505),(22,a("L16")-.15,"relief","FRONT",505),(23,M["calm"],"relief","FRONT",330),(24,a("L18")-.4,"relief","FRONT",505),(25,a("L19")-.35,"black","FRONT",505),
 (26,M["jaw"],"black","JAW",1440),(27,a("L21")-.2,"relief","FRONT",505),(28,M["gone"]-.1,"dawn","FRONT",330),(29,M["lid"],"dawn","ASH",340),(30,M["door"],"dawn","DOOR",330),(31,M["kitchen"],"kitchen","KITCHEN",1440),(32,M["pot"],"kitchen","POT",1440),(33,a("L25")-.05,"kitchen","WIFE",330),(34,M["no"]+.1,"kitchen","WIFE",330)]
shots=[dict(shot=s[0],t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+1.0),mood=s[2],view=s[3],capY=s[4]) for i,s in enumerate(S)]
# every lie / truth: when its tooth starts to move (down 9 f, up 14 f); the shots read ONE counter from here (sayona.mjs teethAt)
teeth=[[M["lie1"]+.45,1],[z("L06")+.25,1],[z("L10")+.12,1],[z("L13")+.12,1],[z("L15")+.1,-1],[z("L16")+.05,-1]]+[[c+(.05 if i<2 else -.32),1] for i,c in enumerate(SENT["L19"])]+[[c+.08,-1] for c in SENT["L21"]]
bars=[[z("L02")-.02,-1],[z("L06"),-1],[z("L10"),-1],[z("L13"),-1],[z("L15"),1],[z("L16"),1]]+[[SENT["L19"][0],-1],[SENT["L19"][1],-1],[SENT["L19"][2]+.16,-1]]+[[SENT["L21"][0]+.1,1],[SENT["L21"][1]+.1,1],[SENT["L21"][2]+.25,1],[M["harp"]+.2,2]]
R=lambda v:[[round(p,3),q] for p,q in v]
cues={k:round(v,3) for k,v in M.items()}; cues.update(black=round(END,3),L19=SENT["L19"],L21=SENT["L21"],L16=SENT["L16"],teeth=R(teeth),bars=R(bars),lastTooth=round(END+.38,3),tooth34=round(END-.27,3))
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end (one creak at lastTooth). cues.teeth / bars = [time, +1 | -1]: the ONE counter.",end=round(F(END+1.0),4),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[k for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+1),"posted",round((END+1)/1.08,2))
