import json,os
H=os.path.dirname(os.path.abspath(__file__))+'/..'
d=json.load(open(H+'/lines.json'));L={l[0]:l for l in d['lines']};SAY=d['say'];out=[]
def add(k,i,t=None,who=None): out.append([f"{k}{i[1:]}",who or L[i][1],t or SAY.get(i) or L[i][2],""])
for i in L:
    for k in (1,2,3): add(f'L{k}',i)
# short lines inside a longer sentence (cut out later), 5..8
S={'L02':["Papa! Papa! Where are you?","I will call him. Papa! Can you hear me?"],
'L06':["Good girl. You are such a good girl.","That's right. Good girl. Very good."],
'L09':["No, Uncle. It's never red. Never ever."],
'L12':["Oh, a little bit. Not for long. Not for long at all."],
'L14':["No, no! Papa! Go back! Go away from here!","Papa! Go back! Please, Papa!"],
'L16':["No, no, no! Zhil-vee-nas! Go back! Go back!","Zhil-vee-nas! Zhil-vee-nas! Go back!"],
'L22':["Shh. It's all right. Papa swam home. He swam home."],
'L25':["I'm here, my love! Zhil-vee-nas! Come up, I'm here!","Zhil-vee-nas! Where are you?"],
'L26':["No. No, that can't be. It's red. The foam is red."],
'L29':["Mama. I said it. I said his name.","I'm sorry. I said it."],
'L33':["Oh no. I can't take it back. I can't."],
'L30':["You told him the name. You gave him away. Then tremble. Forever."],
'L35':["Shh. Don't be afraid, sweetheart. I'm here."]}
for i,v in S.items():
    for q,t in enumerate(v): add(f'L{5+q}',i,t); add(f'L{7+q}',i,t)
v=dict(d['voices']); v['G2']={"cast":"girl"}
for i in ('L04','L07','L16'):
    for k in (1,2): add(f'G{k}',i,None,'G2')
json.dump({"_about":"voice run 1: L<take><line>; 5-8 = the short line inside a longer sentence; G = the girl in the older girl's voice, to compare","voices":v,"lines":out},open(H+'/takes-1.json','w'),indent=1,ensure_ascii=False); print(len(out))
