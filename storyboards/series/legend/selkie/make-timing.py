#!/usr/bin/env python3
"""The Selkie's skin: the clock. Places the 28 takes in film order and writes timing.json (1x board seconds; posted = 1x / 1.08). Takes are copied trimmed (6 ms fades).
python3 storyboards/series/legend/selkie/make-timing.py <raw vo dir, words already through wordcheck --fix> <out dir (out/legend-selkie/vo)>"""
import sys, json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
# m:<name>,<pause> = a picture beat that starts here and lasts <pause>; L.. , gap = the voice starts gap seconds after the last thing
SEQ=[("m:start",.25),("L01",0),("m:holes",.45),("L02",0),("m:drop1",.8),("L03",0),("m:mom",1.15),("L04",0),("m:eyes",2.15),("m:lie",.35),("L05",0),("m:taste",3.75),("m:lull",.35),("L06",0),("m:win",.6),("L07",0),
("m:dad",.65),("L08",0),("m:pass",1.35),("L09",0),("m:crack",.55),("L10",0),("m:tub",.6),("L11",0),("m:stump",.55),("L12",0),("m:under",1.25),("m:burst",.3),("L13",0),("m:tilt",.45),("L14",0),("m:glass",.65),("L15",0),("m:cry",.25),("m:answer",1.75),
("m:dry",.35),("L16",0),("m:still",.5),("m:up",2.0),("m:stand",.45),("L17",0),("m:look",1.05),("L18",0),("m:pour",3.1),("m:close",.4),("L19",0),("m:nose",.75),("L20",0),("m:sniff",2.0),("m:door",2.55),("m:nail",.45),("L21",0),
("m:nine",.5),("L22",0),("m:wake",2.35),("m:hood",.45),("L23",0),("m:wrist",.95),("m:glide",.35),("L24",0),("m:lips",1.15),("m:ring",.7),("L25",0),("m:deep",1.0),("L26",0),("m:small",.75),("m:over",.75),("L27",0),("m:breath",1.55),("m:moon",.45),("L28",0),("m:hold",.62)]
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
HAND={"L22":[["Nine",0,.40],["nights",.40,.70],["later,",.70,1.02],["something",1.5,1.95],["dripped",1.95,2.34],["on",2.34,2.45],["her.",2.45,2.6]],"L04":[["Inga",0,.309],["my",.309,.481],["love",.481,1.1],["have",1.98,2.16],["you",2.16,2.34],["seen",2.34,2.70],["my",2.70,2.92],["skin",2.92,3.32]],"L12":[["Three",.0,.40],["hundred.",.52,1.16]],"L11":[["Three...",0,.46],["four...",1.38,1.78]],"L28":[["One...",0,.42],["two...",1.08,1.6],["three...",2.3,2.9]]}
L={}; M={}; t=0
for k,g in SEQ:
    if k.startswith("m:"): M[k[2:]]=t; t+=g; continue
    t+=g; w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    ws=HAND.get(k) or json.load(open(f"{SRC}/{k}.words.json"))
    h=int(.02*SR); en=lambda y: np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1))
    x=x[:min(len(x),(int(np.nonzero(en(x)>.004)[0][-1])+1)*h+int(.08*SR))].copy(); f=int(.006*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    e=np.nonzero(en(x)>.012)[0]; z=t+(int(e[-1])+1)*h/SR
    L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(len(x)/SR,3),voEnd=round(z,3),words=[[a,round(t+b,3),round(t+c,3)] for a,b,c in ws]); t=z
END=t; a=lambda k:L[k]["at"]; z=lambda k:L[k]["voEnd"]; F=lambda v: round(round(v*30)/30,4)
#   shot, t0, mood, view, capY          a shot number with a letter = a cut inside the story's shot
S=[(1,0,"lamp","BED",1500),(2,z("L01")+.2,"lamp","HOLES",1530),(3,z("L02")+.25,"lamp","PILLOWFACE",1500),(4,a("L04")-.45,"lamp","MOM",1560),("5a",z("L04")+.2,"lamp","EYES",1500),("5b",z("L04")+1.1,"lamp","DADDARK",1500),
 (6,a("L05")-.35,"lamp","BED",1500),(7,M["taste"],"lamp","BED",1500),(8,a("L06")-.35,"lamp","LULL",1590),("9a",a("L07")-.4,"hearth","DOORWIN",330),("9b",L["L07"]["words"][8][1]-.12,"hearth","WINDOW",330),(10,a("L08")-.5,"hearth","DADBED",330),(11,a("L10")-.45,"hearth","CHEEK",330),
 ("12a",a("L11")-.45,"hearth","TUB",330),("12b",a("L12")-.3,"hearth","TUB",330),("13a",M["under"]+.12,"hearth","UNDER",330),("13b",M["burst"]-.12,"hearth","RIM",330),("14a",a("L15")-.45,"hearth","GLASS",330),("14b",M["answer"]-.05,"hearth","ANSWER",330),(15,a("L16")-.5,"hearth","TUB",215),(16,M["up"]+.15,"hearth","LOOKUP",1500),
 ("17a",a("L17")-.4,"hearth","ROOM",330),("17b",M["look"]+.1,"moon","PULL",330),("18a",z("L18")+.05,"moon","PULL",330),("18b",M["pour"]+1.35,"moon","RIM",330),(19,M["close"],"moon","FACE",330),(20,a("L20")-.45,"moon","NOSE",330),("21a",M["door"],"moon","ROOM",330),("21b",M["door"]+1.7,"moon","SURF",330),
 (22,a("L21")-.4,"blue","NAIL",330),(23,a("L22")-.45,"blue","BED",1500),(24,M["wake"],"blue","BED",1500),(25,M["hood"],"blue","BED",1500),("25b",M["wrist"]-.35,"blue","WRIST",1500),("26a",a("L24")-.4,"blue","GLIDE",330),(27,a("L25")-.55,"bay","RING",1620),(28,a("L26")-.75,"bay","DEEP",1620),(29,a("L27")-.7,"bay","HEAD",1620),(30,a("L28")-.45,"under","MOON",330)]
shots=[dict(shot=s[0],t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END),mood=s[2],view=s[3],capY=s[4]) for i,s in enumerate(S)]
W=lambda k,i:L[k]["words"][i][1]
# the drip = the clock of the skin: [time, strength 0..1, where]. Slower from shot 14, the last one in 16, none until "dripped on me" in 23
drips=[.12,1.55,M["drop1"]+.28,M["mom"]+.3,a("L04")+1.45,M["eyes"]+1.6,M["lie"]+.2,M["taste"]+2.3,a("L06")+.9,a("L06")+2.3,a("L06")+3.6,a("L07")+1.6,a("L07")+3.4,a("L08")-.2,a("L09")-.5,a("L10")+1.2,a("L10")+3.2,a("L15")-.2,a("L16")-.25,a("L16")+1.55,M["up"]+1.0,W("L22",4)+.05,M["wake"]+.9,M["wrist"]+.1,z("L24")+.35]
cues={k:round(v,3) for k,v in M.items()}
cues.update(end=round(END,3),drips=[round(d,3) for d in drips],candleCut=F(a("L12")-.3),headsTurn=round(W("L07",8),3),lampOut=round(M["look"]-.12,3),pull=round(z("L18"),3),eyesOpen=round(W("L19",5),3),gasp=round(a("L13")-.32,3),jawOpen=round(M["hood"]+.05,3),handOnHead1=round(M["under"]+.45,3),handOnHead2=round(a("L27")+.35,3),waterOver=round(M["breath"]+.85,3))
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Hard cut to the end at cues.end, in the middle of the count.",end=F(END),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[k for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END),"posted",round(END/1.08,2))
