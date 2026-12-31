import json,os
H=os.path.dirname(os.path.abspath(__file__))+'/..'
d=json.load(open(H+'/lines.json'));L={l[0]:l for l in d['lines']}
out=[]
def add(k,i,t=None,who=None): out.append([f"{k}{i[1:]}",who or L[i][1],t or L[i][2],""])
for i in L:
    for k in (1,2,3): add(f'L{k}',i)
# short lines inside a longer sentence (cut out later), 5..8
S={'L01':["You're so quiet tonight. What are you thinking?","Hey. What are you thinking?"],
'L04':["Off the bridge? Push me? What does it mean?"],
'L06':["Hana! Don't listen to it! It's only a trick!"],
'L10':["While it eats me? You'd leave me here? Alone?"],
'L15':["My sister? My own sister?","Waiting for you? My sister?"],
'L16':["No! No, Hana, it's lying! It's lying to you!","It's lying! Look at me!"],
'L18':["Look out! The chestnuts! They'll burst!"],
'L19':["They will burst? When? Tell me, when?","When? Please, tell me. When?"],
'L21':["No! Nobody knew! Nobody knew that!","Nobody knew! Aaah! Nobody knew!"],
'L23':["Of course, my love. I know that."],
'L02':["Me? Nothing, my love. Nothing at all."],
'L29':["Me? Nothing, my love. Nothing at all."],
'L26':["Here we are. After you, my love."],
'L28':["Stop for a moment. What are you thinking?"],
'L30':["He's thinking: now. Now he will do it."]}
for i,v in S.items():
    for q,t in enumerate(v): add(f'L{5+q}',i,t); add(f'L{7+q}',i,t)
# the husband in a younger voice, the Satori as grandpa: only to compare
for i in ('L02','L06','L16','L18','L22','L26','L28'):
    for k in (1,2,3): add(f'M{k}',i,None,'M2')
for i in ('L03','L11'): add('G1',i,None,'S2')
for i in ('L08','L13','L27'): add('L9',i,L[i][2].replace('Satori','Sah-toh-ree'))
v=dict(d['voices']); v['M2']={"cast":"young-man"}; v['S2']={"cast":"grandpa"}
json.dump({"_about":"voice run 1: L<take><line>; 5-8 = the short line inside a longer sentence; 9 = the name by ear; M = husband as young-man; G = Satori as grandpa","voices":v,"lines":out},open(H+'/takes-1.json','w'),indent=1,ensure_ascii=False)
print(len(out))
