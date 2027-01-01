import json,os
H=os.path.dirname(os.path.abspath(__file__))+'/..'
d=json.load(open(H+'/lines.json'));L={l[0]:l for l in d['lines']}
out=[]
def add(k,i,t=None): out.append([f"{k}{i[1:]}",L[i][1],t or d['say'].get(i,L[i][2]),""])
for i in L:
    if i!='L21':
        for k in (1,2,3): add(f'L{k}',i)
# a short line inside a longer sentence (cut out later), 5..8
S={'L01':["Are you there, Nina? Come out to me, darling. Come."],
'L09':["Is that so? Then don't give him yours, Nina. Not yet."],
'L11':["It's nothing, darling. I only came in. That's all."],
'L12':["Then show me. Show me your feet. Please."],
'L13':["Give me your hand first. Then we'll see.","Yes, darling. Give me your hand first."],
'L16':["Here, take it. Can you undo this for me? Please?"],
'L17':["Not now. It's late, darling. Go to bed."],
'L19':["What are you doing? Where are you going, Nina? Nina?"],
'L20':["I'm going out. To get you more knots. Wait here."],
'L21':["Nine knots. Six. Three. And then none.","Only three were left. Three. Then two."],
'L22':["Quick! Run, Nina! Run to me! Run!"],
'L23':["Stop! Show me your feet! Show me!"],
'L24':["I can't hear you. Come closer, and look. Come."],
'L25':["Help! Papa! Papa, help me!","Papa! Papa! He's coming!"],
'L26':["Yes. There. You gave me your hand. Good girl."],
'L27':["She saw it now. His footprints were backwards, too."]}
for i,v in S.items():
    for q,t in enumerate(v): add(f'L{5+q}',i,t); add(f'L{7+q}',i,t)
json.dump({"_about":"voice run 1: L<take><line>; 5-8 = the short line inside a longer sentence, cut out by mkvo.py","voices":d['voices'],"lines":out},open(H+'/takes-1.json','w'),indent=1,ensure_ascii=False)
print(len(out))
