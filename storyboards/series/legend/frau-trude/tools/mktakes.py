import json,os
H=os.path.dirname(os.path.abspath(__file__))+'/..'
d=json.load(open(H+'/lines.json'));L={l[0]:l for l in d['lines']};say=d['say'];out=[]
def add(k,i,t=None): out.append([f"L{k}{i[1:]}",L[i][1],t or say.get(i) or L[i][2],""])
for i in L:
    for k in (1,2,3): add(k,i)
for i in 'L01 L11 L17 L25 L33 L28'.split(): add(4,i)
# short lines inside a longer sentence (cut out later); 5 and 6 = first wording twice, 7 and 8 = second
S={'L03':["Don't be afraid, darling. Only the coal man.","Oh, him. Only the coal man."],
'L06':["There was somebody else. A green one.","I don't know. A green one."],
'L07':["Don't be afraid, darling. Only the hunter.","Oh, him. Only the hunter."],
'L09':["There had been three doors. One was left."],
'L22':["I didn't see anything. Nothing.","I told you. Nothing."],
'L27':["No, darling. There are only three.","What do you mean? There are only three."],
'L29':["Wait. Who is that?","I don't know him. Who is that?"],
'L30':["He isn't real. I don't know. I made him up."],
'L26':["I saw somebody else. There was... one more man on your stairs."],
'L11':["Please don't! No! There's no red one!"],
'L13':["Let me go! I want to go home!"]}
for i,v in S.items():
    for q,t in enumerate(v): add(5+2*q,i,t); add(6+2*q,i,t)
V={'L04':["Frau Trude! How did he get in?","Frow Troodeh! How did he get in?"],'L20':["In the window, Frau Trude's head was on fire.","In the window, Frow Troodeh's head was on fire."],
'L08':["Whatever Lene said, came in. Now two of the three doors were blocked.","Whatever Lehna said, came in. Now two of the three doors were blocked."],'L24':["Frau Trude had turned her into firewood.","Frow Troodeh had turned her into firewood."],
'L15':["The drop hissed on Frau Trude's skin."],'L31':["He put Frau Trude out like a candle."],'L32':["But Lene forgot to make him kind."],'L21':["As long as Lene said nothing, she had to play the kind old lady."]}
for i,v in V.items():
    for q,t in enumerate(v): add(5+q,i,t)
ids=[o[0] for o in out]; assert len(set(ids))==len(ids),[i for i in ids if ids.count(i)>1]
json.dump({"_about":"voice run 1: L<take><line>; 1-3 plain, 4 one more, 5-8 the short line inside a longer sentence or the name spelled otherwise","voices":d['voices'],"lines":out},open(H+'/takes-1.json','w'),indent=1,ensure_ascii=False)
print(len(out))
