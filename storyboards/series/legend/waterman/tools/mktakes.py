import json,os
H=os.path.dirname(os.path.abspath(__file__))+'/..'
d=json.load(open(H+'/lines.json'));L={l[0]:l for l in d['lines']};out=[]
SAY={'L12':"Toh-mahs took the red one!",'L14':"Toh-mahs! Two knocks for yes, one for no. Like at home.",'L18':"Toh-mahs... do you want to come home?",'L19':"No? Toh-mahs, please!"}
HAVE=('L01','L02','L03','L04','L05','L06','L08')   # takes from the previews
def add(k,i,t=None): out.append([f"{k}{i[1:]}",L[i][1],t or SAY.get(i) or L[i][2],""])
for i in L:
    if i in HAVE: continue
    for k in (1,2,3): add(f'L{k}',i)
for i in SAY:                       # the name as it is written, to compare
    for k in (1,2): add(f'S{k}',i,L[i][2])
S={'L10':["No, no, little one. It isn't finished yet. Not quite."],
'L15':["Please, listen to me. Are you here? Can you hear me?","Are you here? Please, are you here?"],
'L19':["What? No? Toh-mahs, please! Please come home with me!"],
'L21':["But what if I stay... then you can go home.","If I stay... if I stay here, then he goes home."],
'L22':["If I stay, then they all go! All of them!","Then they all go! All of them go home!"],
'L23':["Stop! No! Not all of them! Not all of them!","No! No! Not all of them! Put them back!"],
'L24':["There, there, little one. They may go. And one stays."],
'L25':["Where are you? Anna? Where are you, Anna?","It's so cold. Anna? Are you there?"],
'L27':["Look! Look there! Her ribbon! It's Anna's!","Her ribbon! That's her ribbon!"],
'L09':["Wait. Who is that one for? It's new."]}
for i,v in S.items():
    for q,t in enumerate(v): add(f'L{5+q}',i,t); add(f'L{7+q}',i,t)
json.dump({"_about":"voice run 1: L<take><line>; 5-8 = the short line inside a longer sentence; S = the name as written","voices":d['voices'],"lines":out},open(H+'/takes-1.json','w'),indent=1,ensure_ascii=False); print(len(out))
