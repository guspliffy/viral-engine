import json,os
H=os.path.dirname(os.path.abspath(__file__))+'/..'
d=json.load(open(H+'/lines.json'));L={l[0]:l for l in d['lines']}
n3='''L01 L02 L05 L06 L07 L08 L09 L10 L11 L12 L13 L16 L17 L18 L19 L20 L21 L22 L24 L25 L26 L27 L28 L29'''.split()
out=[]
def add(k,i,t=None): out.append([f"L{k}{i[1:]}",L[i][1],t or L[i][2],""])
for i in L:
    for k in range(1,4): add(k,i)
for i in 'L01 L02 L24 L28 L30 L13 L10'.split(): add(4,i)
# short lines inside a longer sentence (cut out later), 5..
S={'L03':["Where to, Grandma? Where are we going? Where to?","Oh. Where to? I want to know."],
'L14':["She took your brother. And you? What did you do?","I'm sorry, Grandma. And you?"],
'L15':["I was seven years old. I bent my knees. And I stayed very small.","What could I do? I bent my knees."],
'L23':["Let me see, darling. You've shrunk. How strange.","My, my. You've shrunk."],
'L30':["You want somebody tall? Then measure me. I'm not afraid of you.","Leave the boy alone. Then measure me."],
'L24':["Um... I didn't eat my rice. I'm sorry."],
'L19':["Listen to me. Stay small, darling. Stay very small."],
'L21':["There you are. Stand up straight, darling. Let me measure you."]}
for i,v in S.items():
    for q,t in enumerate(v): add(5+q,i,t); add(7+q,i,t)
T=L['L12'][2]
for k,n in ((4,'Hachi-shaku-sama'),(5,'Hah-chee-shah-koo-sah-mah'),(6,'Hatchi Shaku Sama'),(7,'Hachishaku-sama')): add(k,'L12',T.replace('Hachishakusama',n).replace('2008','two thousand eight'))
json.dump({"_about":"voice run 1: L<take><line>; 5-8 = the short line inside a longer sentence","voices":d['voices'],"lines":out},open(H+'/takes-1.json','w'),indent=1,ensure_ascii=False)
print(len(out))
