#!/usr/bin/env python3
"""Only in the mirror: the clock. Places the 30 takes in film order, shortens long pauses inside a take, writes the takes and timing.json (1x board seconds; posted = 1x / 1.08).
python3 storyboards/series/legend/balete-drive/make-timing.py <raw vo dir> <out dir (out/legend-balete-drive/vo)>"""
import sys, json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
# m:name = a mark, the number after it = the silence it opens; a line's number = the pause before it
SEQ=[("m:start",.12),("L01",0),("m:face",.38),("L02",0),("m:nose",.42),("L03",0),("m:street",.4),("L04",0),("m:cake",.42),("L05",0),("m:radio",.42),("L06",0),("m:road",.55),("L07",0),("m:wreck",.55),("L08",0),
("m:look",.5),("L09",0),("m:eye",.95),("L10",0),("m:towel",1.75),("m:calm",.5),("L11",0),("m:phone",2.0),("L12",0),("L13",.28),("m:who",.55),("L14",0),("m:she",1.25),("m:wave",.3),("L15",0),("m:turn",2.3),("m:cry",.4),("L16",0),("m:freeze",1.05),
("m:tree",.6),("L17",0),("m:door",3.0),("m:off",1.5),("L18",0),("L19",1.0),("m:lamp",.85),("L20",0),("m:dent",2.35),("m:shoe",.65),("L21",0),("m:past",.75),("L22",0),("m:bang",.95),("m:mirror",.85),("L23",0),("L24",.6),
("m:back",1.85),("L25",0),("m:pov",.75),("L26",0),("m:face2",.95),("L27",0),("m:hand",1.75),("L28",0),("m:shut",1.95),("m:wake",.7),("L29",0),("m:last",1.25),("L30",0),("m:out",.55),("m:end",.85)]
# pauses inside a take that are too long: line -> (word before the pause, seconds taken out of its middle)
SHRINK={"L02":(6,.3),"L07":(4,.4),"L09":(2,.25),"L12":(0,.15),"L14":(0,.15)}
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
L={}; M={}; t=0
for k,g in SEQ:
    if k.startswith("m:"): M[k[2:]]=t; t+=g; continue
    t+=g; w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    ws=[list(q) for q in json.load(open(f"{SRC}/{k}.words.json"))]
    toks=rows[k][2].split(); assert len(toks)==len(ws),(k,toks,ws)
    if k in SHRINK:
        i,cut=SHRINK[k]; a,b=ws[i][2],ws[i+1][1]; mid=(a+b)/2; assert b-a>cut+.2,(k,b-a)
        p,q=int((mid-cut/2)*SR),int((mid+cut/2)*SR); n=int(.02*SR); f=np.linspace(0,1,n); y=np.concatenate([x[:p],x[p:p+n]*(1-f)+x[q:q+n]*f,x[q+n:]]); x=y
        for j in range(i+1,len(ws)): ws[j][1]-=cut; ws[j][2]-=cut
    h=int(.02*SR); en=lambda y: np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1))
    head=max(0,int(np.nonzero(en(x)>.008)[0][0])*h-int(.04*SR)); x=x[head:]; ws=[[wd,max(0,a-head/SR),max(0,b-head/SR)] for wd,a,b in ws]
    x=x[:min(len(x),(int(np.nonzero(en(x)>.004)[0][-1])+1)*h+int(.08*SR))].copy(); f=int(.006*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    W=[[tk,round(t+a,3),round(t+b,3)] for tk,(_,a,b) in zip(toks,ws)]
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    vo=(int(np.nonzero(en(x)>.012)[0][-1])+1)*h/SR
    L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(len(x)/SR,3),voEnd=round(t+vo,3),words=W); t+=vo+.02
END=M["end"]; a=lambda k:L[k]["at"]; z=lambda k:L[k]["voEnd"]; wd=lambda k,i:L[k]["words"][i][1]; F=lambda v: round(round(v*30)/30,4)
#  shot, t0, mood, view, capY
CY=dict(FRONT_IN=768,FACE=600,NOSE=330,OUT=560,SEAT=330,PROFILE=330,WRECK=330,MIRROR=380,PHONE=160,SMALL=330,REAR=330,SHOE=200,RACE=330,REVEAL=330,POV=330,TURN=260,HAND=250,DOOR=330)
S=[("1",0,"night","FRONT_IN"),("2",M["face"]+.12,"night","FACE"),("3",M["nose"]+.12,"road","NOSE"),("4a",M["street"]+.12,"night","OUT"),("4b",wd("L04",5)-.1,"night","OUT"),("5",M["cake"]+.12,"hope","SEAT"),("6",M["radio"]+.1,"night","PROFILE"),
("7",M["road"]+.15,"night","OUT"),("8",M["wreck"]+.15,"road","WRECK"),("9",M["look"]+.1,"night","MIRROR"),("10",M["eye"]+.12,"night","MIRROR"),("11",M["towel"],"night","FRONT_IN"),("12",M["calm"],"hope","FRONT_IN"),
("13",M["phone"]+.8,"hope","PHONE"),("14a",M["who"]+.2,"hope","PHONE"),("14b",M["she"]+.12,"wrong","SMALL"),("15a",M["wave"],"wrong","PHONE"),("15b",wd("L15",4)-.12,"wrong","SMALL"),("15c",wd("L15",6)-.1,"wrong","PHONE"),("16",M["turn"]+.15,"wrong","PROFILE"),
("17a",M["cry"],"wrong","PHONE"),("17b",wd("L16",3)-.2,"wrong","SMALL"),("17c",M["freeze"]+.25,"wrong","PHONE"),("18",M["tree"],"night","OUT"),("19",M["door"]+.55,"night","REAR"),("20",M["off"],"hope","FRONT_IN"),("21",M["lamp"]+.4,"road","NOSE"),
("22",M["shoe"],"road","SHOE"),("23a",M["past"]+.5,"past","RACE"),("23b",wd("L22",5)-.05,"past","RACE"),("23c",wd("L22",9)-.12,"past","RACE"),("24",M["mirror"],"past","MIRROR"),("25",M["back"]+.6,"road","REVEAL"),("26",M["pov"]+.35,"road","POV"),
("27",M["face2"]+.4,"road","TURN"),("28",M["hand"]+.75,"soft","HAND"),("29",M["shut"]+.65,"road","DOOR"),("30",M["wake"],"hope","PHONE"),("31",M["last"]+.4,"night","FRONT_IN")]
shots=[dict(shot=s[0],t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+.7),mood=s[2],view=s[3],capY=CY[s[3]]) for i,s in enumerate(S)]
T0={s["shot"]:s["t0"] for s in shots}
import math
stroke=.75; ws0=(math.floor((T0["10"]+.2)/stroke)+.5)*stroke
cues={k:round(v,3) for k,v in M.items()}
cues.update(flicker1=.25,wipeStop=round(ws0 if ws0>T0["10"]+.15 else ws0+stroke,3),towelOn=round(T0["11"]+1.04,3),press=round(wd("L11",3),3),ring=round(T0["13"]+.08,3),call=round(a("L12")-.35,3),flash1=round(wd("L07",7)-.05,3),flash2=round(T0["18"]+.12,3),brake=round(wd("L17",3),3),
 maskBlink=[round(T0["15b"]+.32,3),round(T0["15b"]+.42,3)],froze=round(T0["17c"]+.25,3),seatUp=round(T0["19"]+.25,3),backDoor=round(T0["19"]+1.1,3),towelOff=round(T0["20"]+.62,3),lampOut=round(wd("L20",5),3),dentFrom=round(M["dent"]+.05,3),dentTo=round(M["dent"]+2.05,3),
 dress=round(M["bang"]+.12,3),bang=round(M["bang"]+.25,3),away=round(wd("L23",9)+.25,3),part=round(T0["25"]+.05,3),light2=round(T0["25"]+.6,3),still=round(T0["27"],3),shutEyes=round(T0["27"]+.35,3),openEyes=round(z("L27")+.2,3),hold=round(a("L28")-.25,3),fall=round(T0["29"],3),backDoorShut=round(T0["29"]+.55,3),awake=round(T0["30"]+.12,3),lastOff=round(M["out"],3),black=round(END,3))
cues["dents"]=[round(cues["dentFrom"]+2.0*u,3) for u in(.04,.28,.52,.76)]
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end; also from cues.bang to shot 24.",end=F(END+.7),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[(k,round(L[k]["at"]-s["t0"],2)) for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+.7),"posted",round((END+.7)/1.08,2)); print(cues)
