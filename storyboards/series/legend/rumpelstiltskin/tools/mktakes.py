import json,os
H=os.path.dirname(os.path.abspath(__file__))+'/..'
d=json.load(open(H+'/lines.json'));L={l[0]:l for l in d['lines']};out=[]
def add(k,i,t=None): out.append([f"L{k}{i[1:]}",L[i][1],t or L[i][2],""])
for i in L:
    if i=='L16': continue            # his copy of her voice = her own take, lower and slower (mkvo.py)
    for k in (1,2,3): add(k,i)
for i in 'L01 L04 L11 L13 L14 L15 L20 L34 L35 L39'.split(): add(4,i)
S={'L05':["You poor thing. Then give me your first child."],
'L06':["What do you mean? I have no child!"],
'L07':["No child? No. Not yet.","You have no child, my dear. Not yet."],
'L08':["Please, he's coming! Yes! Just spin!"],
'L17':["Oh, don't be frightened. I'm practising. Found my name yet?"],
'L18':["Is it Caspar? Melchior?","Kaspar? Melkior?"],
'L19':["Balthazar? No. Two days left."],
'L21':["Come here, my darling. You're so cold."],
'L22':["Oh, my dear. That's my hand.","No, no. That's my hand."],
'L23':["Where is he? Where's my baby?"],
'L27':["That is funny. What else did he sing?"],
'L30':["Good evening. What's my name, my queen?"],
'L32':["Of course, my dear. Be quick.","Very well. Be quick."],
'L33':["Your name is Rumpelstiltskin.","I know who you are. Rumpelstiltskin."],
'L37':["Are you there? Rumpelstiltskin?","Hello? Rumpelstiltskin?"],
'L38':["Please, come back! Rumpelstiltskin, please!"]}
for i,v in S.items():
    for q,t in enumerate(v): add(5+2*q,i,t); add(6+2*q,i,t)
V={'L33':["Rumple-stilt-skin."],'L37':["Rumple-stilt-skin?"],'L38':["Rumple-stilt-skin, please!"],'L18':["Kasspar? Mell-kee-or?"]}
for i,v in V.items():
    for t in v: add(9,i,t)
ids=[o[0] for o in out]; assert len(set(ids))==len(ids)
json.dump({"_about":"voice run 1: L<take><line>; 1-3 plain, 4 one more, 5-8 the short line inside a longer sentence, 9 = spelled by ear","voices":d['voices'],"lines":out},open(H+'/takes-1.json','w'),indent=1,ensure_ascii=False)
print(len(out))
