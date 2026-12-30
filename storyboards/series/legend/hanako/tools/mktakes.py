import json,os
H=os.path.dirname(os.path.abspath(__file__))+'/..'
d=json.load(open(H+'/lines.json'));L={l[0]:l for l in d['lines']}
out=[]
def add(k,i,t=None,who=None): out.append([f"L{k}{i[1:]}",who or L[i][1],t or L[i][2],""])
for i in L:
    for k in range(1,4): add(k,i)
for i in 'L12 L20 L10'.split(): add(4,i)
# short lines inside a longer sentence (cut out later), 5..
S={'L01':["Hello! What shall we play?","I'm Hanako. What shall we play?"],
'L25':["Oh, how lovely. What shall we play at your house?"],
'L02':["Oh! I know, I know! Statues! Let's do that one!","Statues! Ha ha, look at me!"],
'L05':["I don't know. I don't know! Hide and seek! Please."],
'L07':["That was fun. And you, Mio? What do you want to play?"],
'L15':["It's dark in here, Mio. Mio? I don't want to hide anymore."],
'L16':["I can't see you. Mio? Are you still there?"],
'L21':["Come on! Run! Run! Don't stop!","The door is open! Run!"],
'L22':["Wait. Everybody? Do you mean me too?","Everybody? Really everybody?"],
'L17':["She opened her mouth. Mio couldn't say yes. Not one word."]}
for i,v in S.items():
    for q,t in enumerate(v): add(5+q,i,t); add(7+q,i,t)
# Aiko: the second voice (girl, raised)
for i in ('L05','L15','L16'):
    for k in (1,2,3): out.append([f"B{k}{i[1:]}","A2",L[i][2],""])
# names written by ear
for i in ('L08','L14','L23'): add(9,i,L[i][2].replace('Hanako','Hah-nah-ko'))
for i in ('L10','L17','L15'): add(9,i,L[i][2].replace('Mio','Mee-oh'))
v=dict(d['voices']); v['A2']={"cast":"girl","pitch":2}
json.dump({"_about":"voice run 1: L<take><line>; 5-8 = the short line inside a longer sentence; 9 = names by ear; B = Aiko, second voice","voices":v,"lines":out},open(H+'/takes-1.json','w'),indent=1,ensure_ascii=False)
print(len(out))
