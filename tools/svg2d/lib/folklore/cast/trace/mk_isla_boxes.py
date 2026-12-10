import json
B={"front":[200,15,385,410],"tq":[525,15,680,410],"profile":[830,15,985,410],"back":[1140,15,1305,410],
"clap":[285,410,450,740],"runA":[645,410,840,740],"runB":[1040,410,1225,740],
"p1":[170,735,405,1015],"p2":[485,735,710,1015],"p3":[795,735,1015,1015],"p4":[1100,735,1325,1015]}
d={"sheet":"/mnt/project-files/base-folklore/sheets/kelpie/B1-b.png","src":"/mnt/project-files/base-folklore/sheets/kelpie/prep/B1-b-x4-paper.png","srcScale":4,"views":{k:{"box":v,"seedScale":4,"seeds":{}} for k,v in B.items()}}
json.dump(d,open("isla-seeds.json","w"),indent=1)
