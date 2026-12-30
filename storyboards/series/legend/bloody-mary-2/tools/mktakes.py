import json,os
H=os.path.dirname(os.path.abspath(__file__))+'/..'
d=json.load(open(H+'/lines.json'));L={l[0]:l for l in d['lines']}
V=dict(d['voices']);V['J']={"cast":"girl"};V['K']={"cast":"little-girl"}
out=[]
def add(k,i,t=None,v=None): out.append([f"L{k}{i[1:]}",v or L[i][1],t or L[i][2],""])
for i in L:
    if i=='L29': continue
    for k in range(1,4): add(k,i)
for i in 'L01 L25 L17 L08'.split(): add(4,i)
for i in 'L02 L06 L16 L18'.split(): add(4,i,None,'K'); add(5,i,None,'K')
S={'L02':[("Um, okay. Bloody Mary. Is that right?",None),("I say it now. Bloody Mary. I said it.",'K')],
'L03':[("She said it again. That was two. Only one more to go.",None)],
'L04':[("Oh, that was good, sweetie. So close. Just one more.",None),("You are nearly there. So close.",None)],
'L18':[("Mama! It's Bloody Mary! She's in the mirror!",None),("Mama! It's Bloody Mary! She's in the mirror!",'K')],
'L24':[("We waited in the dark. Nothing happened. Not a sound.",None)],
'L25':[("It's late now. Come to bed, sweetie. It's all right.",None)],
'L21':[("Monkeys! It was really her.",None)],
'L15':[("Would you like to look, sweetie? Want to see yours?",None)]}
for i,v in S.items():
    for q,(t,vo) in enumerate(v): add(6+q,i,t,vo); add(8+q,i,t,vo)
json.dump({"_about":"voice run 1: L<take><line>; 4-5 = little-girl for J; 6-9 = short line inside a longer sentence","voices":V,"lines":out},open(H+'/takes-1.json','w'),indent=1,ensure_ascii=False)
print(len(out), len({o[0] for o in out}))
