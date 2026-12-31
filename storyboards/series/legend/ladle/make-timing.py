#!/usr/bin/env python3
"""The ladle: the clock. Places the 28 takes in film order, shortens long pauses inside a take, writes timing.json (1x board seconds; posted = 1x / 1.08). From Teke Teke's make-timing.py.
First: node tools/svg2d/wordcheck.mjs <raw vo dir> --fix
python3 storyboards/series/legend/ladle/make-timing.py <raw vo dir> <out dir (out/legend-ladle/vo)>"""
import sys, json, os, re, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
# m:name = a mark (= a cut), the number after it = the time BEFORE it (the tail of the shot before); a line's number = the pause before it
SEQ=[("m:start",0),("L01",.12),("m:face",.75),("L02",.4),("m:askall",.95),("L03",.15),("m:search",.45),("L04",.15),("m:same",.5),("L05",.25),("m:papa",.45),("L06",.1),("m:three",1.5),("L07",.2),
("m:swim",.45),("L08",.3),("m:fall",.4),("m:crack",.95),("m:old",1.05),("L09",.15),("m:throw",.05),("m:scoop",1.05),("L10",.15),("m:hug",.95),("L11",.45),("m:toes",.95),("L12",.45),("m:tasks",1.15),("L13",.1),
("m:lift",.95),("L14",.2),("m:bend",.2),("m:palm",1.7),("L15",.6),("m:turn",.5),("L16",.3),("m:knock",.4),("m:no",2.4),("L17",.15),("m:give",.6),("L18",.6),("m:wait",1.0),("m:real",2.1),("L19",.35),
("m:crush",.95),("m:arc",1.5),("L20",.35),("m:nowthree",.6),("L21",.1),("m:pull",1.5),("L22",.15),("m:lights",.15),("m:row",1.1),("m:shore",1.25),("L23",.5),("m:hundred",1.15),("L24",.1),("m:nod",.2),
("m:back",1.4),("m:listen",2.1),("m:find",3.2),("m:himself",1.35),("L25",.2),("m:cord",.6),("m:off",1.9),("L26",.3),("m:stops",.35),("m:last",1.25),("L27",.45),("m:which",.6),("L28",.3),("m:end",1.7)]
PAUSE={"L03":.42,"L04":.42,"L26":.6,"L17":.45}; PMAX=.45     # the longest silence left inside a take
rows={r[0]:r for r in json.load(open(HERE+"/lines.json"))["lines"]}
L={}; M={}; t=0
for k,g in SEQ:
    if k.startswith("m:"): t+=g; M[k[2:]]=t; continue
    t+=g; w=wave.open(f"{SRC}/{k}.wav"); SR,ch=w.getframerate(),w.getnchannels(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1)/32768
    ws=json.load(open(f"{SRC}/{k}.words.json")); q=[]
    for wd,a,b in ws:      # the recogniser writes "nah me" for Nami
        if q and re.match(r"me\b",wd.lower()) and re.match(r"nah?$",q[-1][0].lower()): q[-1][2]=b
        else: q.append([wd,a,b])
    want=rows[k][2].split(); assert len(q)==len(want),(k,q,want)
    q=[[want[i],a,b] for i,(_,a,b) in enumerate(q)]
    h=int(.02*SR); en=lambda y: np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1)); e=en(x); lo=np.nonzero(e>.012)[0]
    keep=[]; pos=0; cut=[]; mx=PAUSE.get(k,PMAX)
    for i in range(1,len(lo)):
        s=(lo[i]-lo[i-1]-1)*.02
        if s>mx+.04: a=(lo[i-1]+1)*.02+mx/2; b=lo[i]*.02-mx/2; cut.append((a,b))
    f=int(.006*SR); out=[]; p=0
    for a,b in cut+[(min(len(x)/SR,(int(np.nonzero(e>.004)[0][-1])+1)*.02+.08),None)]:
        s=x[p:int(a*SR)].copy(); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); out.append(s); p=int(b*SR) if b else 0
    x=np.concatenate(out); sh=lambda v: v-sum(b-a for a,b in cut if v>=b-.02)
    W=[[wd,round(t+sh(a),3),round(t+sh(b),3)] for wd,a,b in q]
    o=wave.open(f"{OUT}/{k}.wav","wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    vo=(int(np.nonzero(en(x)>.012)[0][-1])+1)*.02
    L[k]=dict(who=rows[k][1],text=rows[k][2],at=round(t,3),dur=round(len(x)/SR,3),voEnd=round(t+vo,3),words=W); t+=vo+.02
END=M["end"]; a=lambda k:L[k]["at"]; z=lambda k:L[k]["voEnd"]; wd=lambda k,i:L[k]["words"][i][1]; F=lambda v: round(round(v*30)/30,4)
CY=dict(re.findall(r'^  (\w+): \{.*?capY: (\d+)',open("tools/svg2d/lib/legend-fy-plan.mjs").read(),re.M))
lt=(M["row"]-M["lights"])/3
#  shot, t0, mood, view
S=[("1",0,"lamp","ABOVE"),("2a",M["face"],"lamp","FACE_D"),("2b",wd("L02",8)-.08,"under","WELL"),("3a",M["askall"],"lamp","ABOVE"),("3b",wd("L03",6)-.12,"lamp","ABOVE"),("4a",M["search"],"lamp","FACE_N"),("4b",wd("L04",8)-.12,"lamp","CORD"),
("5",M["same"],"lamp","OVER"),("6",M["papa"],"lamp","RAIL"),("7",M["three"],"sea","RAIL"),("8",M["swim"],"sea","SWIM"),("9a",M["fall"],"lamp","RAIL"),("9b",M["crack"],"lamp","FLOOR"),("10a",M["old"],"lamp","OLD"),("10b",wd("L09",6)-.1,"lamp","HOLE"),("10c",M["throw"],"lamp","OLD"),
("11",M["scoop"],"lamp","SCOOP"),("12",M["hug"],"lamp","RAIL"),("13a",M["toes"],"lamp","FLOOR"),("13b",wd("L12",5)-.1,"lamp","FLOOR"),("14a",M["tasks"],"lamp","THREE"),("14b",wd("L13",6)-.1,"lamp","THREE"),("14c",wd("L13",10)-.1,"sea","THREE"),
("15a",M["lift"],"lamp","HEAR"),("15b",wd("L14",6)-.15,"sea","HEAR"),("15c",M["bend"],"under","TOWER"),("16",M["palm"],"lamp","PALMS"),("17",M["turn"],"lamp","PALMS"),("18",M["knock"],"lamp","PALMS"),("19a",M["no"],"lamp","FACE_G"),("19b",wd("L17",5)-.4,"sea","PALMS"),("19c",wd("L17",5)+.75,"lamp","FACE_G"),
("20",M["give"],"lamp","GIVE"),("21",M["wait"],"dark","WAIT"),("22a",M["real"],"dark","WAIT"),("22b",wd("L19",6)-.1,"sea","ABOVE"),("23",M["crush"],"sea","CRUSH"),("24",M["arc"],"lamp","ABOVE"),("25a",M["nowthree"],"lamp","THREE"),("25b",M["nowthree"]+.98,"lamp","THREE"),("25c",M["nowthree"]+1.72,"lamp","THREE"),
("26a",M["pull"],"sea","FATHER"),("26b",M["lights"],"sea","LIGHTS"),("26c",M["row"],"lamp","ROW"),("27",M["shore"],"lamp","SHORE"),("28a",M["hundred"],"sea","FATHER"),("28b",wd("L24",4)-.1,"lamp","SHORE"),("28c",M["nod"],"lamp","FACE_G"),("29",M["back"],"sea","SHORE"),("30",M["listen"],"dark","LISTEN"),
("31a",M["find"],"dawn","FIND"),("31b",M["himself"],"dawn","HOLE"),("32",M["cord"],"dawn","CORD2"),("33",M["off"],"dawn","HOLD"),("34",M["last"],"dawn","LAST"),("35",M["which"],"dawn","LAST")]
shots=[dict(shot=s[0],n=int(re.match(r"\d+",s[0])[0]),t0=F(s[1]),t1=F(S[i+1][1] if i+1<len(S) else END+.5),mood=s[2],view=s[3],capY=int(CY[s[3]])) for i,s in enumerate(S)]
cues={k:round(v,3) for k,v in M.items()}; cues["black"]=round(F(END),3)
cues["lights3"]=[F(M["lights"]+i*lt) for i in range(3)]
json.dump(dict(_about="1x board clock; posted = 1x / 1.08. Mouth closes at voEnd. Black from cues.black to end.",end=F(END+.5),shots=shots,cues=cues,lines=L),open(HERE+"/timing.json","w"),indent=1,ensure_ascii=False)
for s in shots: print(s["shot"],s["t0"],round(s["t1"]-s["t0"],2),s["view"],[(k,round(L[k]["at"]-s["t0"],2),round(L[k]["voEnd"]-s["t0"],2)) for k in L if s["t0"]-.01<=L[k]["at"]<s["t1"]])
print("end",F(END+.5),"posted",round((END+.5)/1.08,2))
