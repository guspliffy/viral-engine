#!/usr/bin/env python3
"""One drop, one coin: the clock. Every shot = lead + its line(s) + tail (1x board seconds; posted = 1x / 1.08). Writes timing.json and the placed takes.
python3 storyboards/series/legend/toyol/make-timing.py <raw vo dir> <out dir (out/ty/vo)>"""
import sys, json, os, wave
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); SRC,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True)
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
# line -> [(word index where a pause is put in front, seconds)]
SPLIT={"L10":[(4,.35)],"L19":[(6,1.75)],"L26":[(3,.8)]}
#  shot, view, mood, lead, line, tail   (line None: tail = length)       a tuple view "=" keeps the line running from the shot before: (word index at which the cut falls, offset)
S=[("1","BED","lamp",.12,"L01",.42),("2","FACE","lamp",.1,"L02",1.15),("3","FLOOR","lamp",.55,"L03",.4),("4","MAMA","lamp",.5,"L04",.4),("5","SIDE","lamp",.15,"L05",.55),
("6","JAR","lamp",.12,"L06",1.75),("7a","MORN","morning",0,None,1.45),("7b","FOOT","morning",0,None,.95),("8","HAND","lamp",.3,"L07",.45),("9","BED","cold",.1,"L08",1.05),("10","TABLE","morning",.5,"L09",.95),
("11","BED","cold",.35,"L10",1.7),("12","HANDS","cold",.75,"L11",.55),("13","WALL","cold",.3,"L12",.65),("14","FOOT","cold",.2,"L13",1.0),("15","JARW","sun",0,None,2.6),("16","JARW","soft",.65,"L14",1.45),
("17a","JARW","moon",0,None,1.8),("17b","EYES","moon",0,None,1.15),("18a","EYES","moon",0,None,.75),("18b","JARW","moon",.12,"L15",.95),("19","SIDE","moon",.5,"L16",1.0),("20","SIDE","moon",.65,"L17",.95),
("21","TENT","moon",0,None,4.0),("22a","TENT","moon",0,None,.95),("22b","NECK","moon",0,None,1.35),("23","FLOOR","moon",.5,"L18",.6),("24","FLICK","moon",.15,"L19",1.0),
("25a","JETTY","sea",.1,"L20",1.05),("25b","DEEP","sea",0,None,1.75),("26","TABLE","rain",.65,"L21",.85),("27","CRACK","rain",.75,"L22",.8),("28","SIDE","moon",.3,"L23",1.3),("29","PILLOW","moon",0,None,2.7),
("30","EDGE","moon",2.15,"L24",1.35),("31","CLOTH","moon",.3,"L25",.9),("32","TABLE","soft",.35,"L26",1.35),("33","TABLE","soft",.45,"L27",1.0),("34","BED","lamp",.35,"L28",2.05),("34+","BED","lamp",0,"L29",1.25)]
def load(k):
    w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    h=int(.02*SR); en=lambda y: np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1))
    ws=json.load(open(f"{SRC}/{k}.words.json")); x=x[:min(len(x),(int(np.nonzero(en(x)>.004)[0][-1])+1)*h+int(.08*SR))].copy(); f=int(.01*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    W=[list(q) for q in ws]
    for i,gap in reversed(SPLIT.get(k,[])):
        a,b=int(max(0,ws[i-1][2]-.12)*SR),int((ws[i][1]+.08)*SR); m=int(.02*SR); q=np.convolve(x[a:b]**2,np.ones(m)/m,"same"); c=a+int(np.argmin(q)); r=int(.012*SR)
        L,R=x[:c].copy(),x[c:].copy(); L[-r:]*=np.linspace(1,0,r); R[:r]*=np.linspace(0,1,r); x=np.concatenate([L,np.zeros(int(gap*SR)),R])
        for j in range(i,len(W)): W[j][1]+=gap; W[j][2]+=gap
    return SR,x,W,en,h
F=lambda v: round(round(v*30)/30,4)
L={}; shots=[]; t=0; SPOK={}
CY=dict(BED=225,FACE=235,FLOOR=235,MAMA=260,SIDE=330,JAR=260,MORN=240,HAND=235,TABLE=260,HANDS=250,WALL=1130,FOOT=250,JARW=235,EYES=260,TENT=235,NECK=1650,FLICK=250,CRACK=260,PILLOW=235,EDGE=260,CLOTH=260,BOWLS=260,JETTY=240,DEEP=240)
for sh,view,mood,lead,k,tail in S:
    t0=t; t+=lead
    if k:
        SR,x,W,en,h=load(k); e=np.nonzero(en(x)>.012)[0]; end=(int(e[-1])+1)*h/SR
        w=wave.open(f"{OUT}/{k}.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); w.close()
        L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(len(x)/SR,3),voEnd=round(t+end,3),words=[[a,round(t+b,3),round(t+c,3)] for a,b,c in W]); t+=end
    t+=tail
    if sh=="34+": shots[-1]["t1"]=F(t); continue
    shots.append(dict(shot=sh,t0=F(t0),t1=F(t),mood=mood,view=view,capY=CY[view]))
T={s["shot"]:s for s in shots}; wd=lambda k,i:L[k]["words"][i][1]; we=lambda k,i:L[k]["words"][i][2]
def cut(sh,parts):
    """splits one shot into framings that are their own shots: [(name, view, start time | None, mood)]"""
    i=shots.index(T[sh]); s=shots.pop(i); new=[]
    for j,(n,v,a,m) in enumerate(parts): new.append(dict(shot=n,t0=s["t0"] if a is None else F(a),t1=s["t1"],mood=m or s["mood"],view=v,capY=CY[v]))
    for a,b in zip(new,new[1:]): a["t1"]=b["t0"]
    shots[i:i]=new
    for q in new: T[q["shot"]]=q
cut("24",[("24a","FLICK",None,None),("24b","FLOOR",we("L19",5)+.42,None),("24c","FLICK",wd("L19",6)-.12,None)])
cut("32",[("32a","TABLE",None,None),("32b","BOWLS",we("L26",2)+.22,None)])
T["32b"]["capY"]=1560
cut("2",[("2","FACE",None,None),("2b","FACE",L["L02"]["voEnd"]+.03,None)])   # the coin falls: closer (no picture over 2.5 s in the first ten)
T["3"]["t1"]=T["4"]["t0"]=F(T["4"]["t0"]-.17)
END=shots[-1]["t1"]; s0=lambda k:T[k]["t0"]; z=lambda k:L[k]["voEnd"]
cues=dict(coin1=z("L02")+.45, toks3=[s0("3")+.14,s0("3")+.42,s0("3")+.62,s0("3")+.74], look3=wd("L03",5) if len(L["L03"]["words"])>5 else z("L03")-.4, hush=s0("4")+.52,
 string=s0("6")+.25, stringOff=wd("L06",5)-.1, out0=z("L06")-1.3, dot7=s0("7b"), f1=s0("8")+.35, f2=wd("L07",6), three=[s0("9")+.2,s0("9")+.45,s0("9")+.7], coins9=[z("L08")+.12,z("L08")+.4,z("L08")+.68],
 stop=wd("L10",0), it=wd("L10",4)-.35, pull=z("L10")+.05, four=z("L10")+.9, crackEyes=wd("L11",7) if len(L["L11"]["words"])>7 else z("L11")-.4, fifth=wd("L13",5), coin5=z("L13")+.4, sunHit=s0("15")+.35, foldIn=[s0("15")+.6,s0("15")+1.75], lidOn=s0("15")+1.95,
 wind=[s0("16")+.1,s0("16")+1.3], stoneOn=z("L14")+.75, shake=[s0("17a")+.15,s0("17a")+1.3], quiet=s0("17a")+1.32, breatheOut=s0("17b")+.25, eyesOpen=s0("18a")+.3, click18=z("L15")+.45,
 footDown=[s0("19"),wd("L16",4)-.5], pat=wd("L16",4)-.4, headTurn=wd("L16",4)-.02, step19=z("L16")+.15, reach=s0("20")+.2,
 lift21=[s0("21")+.25,s0("21")+1.35], face21=s0("21")+1.1, taps=[], jaw22=s0("22a")+.1, fist=s0("22b")+.2, tear=s0("22b")+.5, tok22=s0("22b")+.95,
 snap23=s0("23")+.12, push23=[wd("L18",5) if len(L["L18"]["words"])>5 else s0("23")+1.6, z("L18")+.1], flicks=[], lastRoll=[s0("24b"),s0("24c")], sun24=s0("24c")+.12, rooster2=wd("L19",8), fold24=[s0("24c")+.45,s0("24c")+1.5],
 splash=s0("25a")+.35, hug=z("L20")-.1, lastBubble=T["25b"]["t1"]-.62, push26=s0("26")+.4, cough27=z("L22")+.15, scrape=[s0("27")+.1,wd("L22",0)-.1], roll28=[wd("L23",2),z("L23")+.25], stop28=z("L23")+.3, drip28=z("L23")+.85,
 red29=s0("29")+.4, glint29=s0("29")+.75, moon29=s0("29")+1.15, one29=s0("29")+1.7, out30=[s0("30")+.3,s0("30")+.8], back30=s0("30")+1.0, cough30=s0("30")+1.45, out30b=[wd("L24",0),z("L24")+.1], take30=z("L24")+.45,
 slip=wd("L25",3) if len(L["L25"]["words"])>3 else z("L25")-.6, smooth=z("L25")+.2, hers32=s0("32b")+.18, his32=wd("L26",7), look33=s0("33")+.2, away33=z("L27")+.3, pull34=[z("L28")+.2,z("L28")+1.8], each=wd("L29",1), jaw34=z("L29")+.2, black=END)
a,g=s0("21")+1.75,.33
while a<T["21"]["t1"]-.05: cues["taps"].append(a); a+=g; g=max(.1,g*.86)
a,g=s0("24a")+.3,.52
while a<T["24a"]["t1"]-.35: cues["flicks"].append(a); a+=g; g*=.9
rnd=lambda v:[round(q,3) for q in v] if isinstance(v,list) else round(v,3)
cues={k:rnd(v) for k,v in cues.items()}
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end.",end=round(F(END+.4),4),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[k for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+.4),"posted",round((END+.4)/1.08,2))
