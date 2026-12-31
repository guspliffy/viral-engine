import json,os
H=os.path.dirname(os.path.abspath(__file__))+'/..'
d=json.load(open(H+'/lines.json'));L={l[0]:l for l in d['lines']}
out=[];say={}
def add(k,i,t=None,who=None): out.append([f"{k}{i[1:]}",who or L[i][1],t or L[i][2],""])
for i in L:
    if i in('L23',): continue
    for k in (1,2,3): add(f'L{k}',i)
for i in ('L10','L19'):
    for k in (1,2,3): say[f'L{k}{i[1:]}']=L[i][2].replace('Elin','Ay-lin')
    add('L4',i)
S={'L01':["Look who's here. Come in, child. We kept your seat."],
'L04':["Nobody's! It's nobody's! Nobody's!","No! Nobody's!"],
'L05':["No, no. Nobody isn't a name. You know that."],
'L11':["Baker? Who named you? Tell me, please."],
'L18':["Oh no, no. Grandma isn't a name, darling. It isn't."],
'L20':["That's it! Alma! Your name is Alma! I found it!","It's Alma! Alma! Your name is Alma!"],
'L22':["There. And who sits in mine? Hm?"],
'L03':["No? Then whose is it, darling?"],
'L23':["Ay-lin? Where are you? Ay-lin? I'm cold.","I woke up and you were gone. Ay-lin?","It's so dark in here. Ay-lin? Are you there?"]}
for i,v in S.items():
    for q,t in enumerate(v): add(f'L{5+2*q if i!="L23" else 4+q}',i,t); add(f'L{6+2*q if i!="L23" else 7+q}',i,t)
for i in ('L12',):
    for k in (1,2): add(f'M{k}',i,None,'B2')
v=dict(d['voices']); v['B2']={"cast":"grandpa"}
json.dump({"_about":"voice run 1: L<take><line>; 5-9 = the line inside a longer sentence; M = the baker as grandpa","voices":v,"say":say,"lines":out},open(H+'/takes-1.json','w'),indent=1,ensure_ascii=False)
print(len(out)); assert len({o[0] for o in out})==len(out)
