# voice run 2 (30 Dec 2026): the clear rule and the new ending. L<take><line>
import json,os
H=os.path.dirname(os.path.abspath(__file__))+'/..'; d=json.load(open(H+'/lines.json')); out=[]
N={'12':('R',["{} All over Japan, people write about her online. Eight feet tall. She calls children in a voice they love."],1),
'31':('R',["She lost a child once, exactly as tall as that line. Now she takes every child who fits it."],4),
'32':('R',["I bent my knees. Stay small, and she can't take you."],4),
'16':('N',["So Grandma had stayed small. All her life."],3),
'17':('N',["She would find him wherever he slept. So that night, Grandma climbed the stairs. It took her an hour."],3),
'26':('G',["And you, darling? You never grew."],5),
'27':('N',["Every year, her back had bent a little lower. And now she was exactly as tall as the line."],3),
'28':('H',["Grandma! Stand up straight!","Oh no! Grandma! Stand up straight! Please!"],4),
'30':('R',["I'm not a child anymore. I grew up.","Look at me. I grew up.","I grew up. A long time ago."],2),
'33':('N',["And nobody ever measured Haru again."],3)}
for i,(w,T,n) in N.items():
    k=1
    for t in T:
        if i=='12':
            for nm in ('Hah-chee-shah-koo-sah-mah.','Hah-chee-shah-koo-sah-mah.','Hachi-shaku-sama.','Hachishaku-sama.','Hatchi Shaku Sama.','Hah-chee-shah-koo-sah-mah.'): out.append([f"L{k}{i}",w,t.format(nm),""]); k+=1
        else:
            for _ in range(n): out.append([f"L{k}{i}",w,t,""]); k+=1
json.dump({"_about":"voice run 2","voices":d['voices'],"lines":out},open(H+'/takes-2.json','w'),indent=1,ensure_ascii=False); print(len(out))
