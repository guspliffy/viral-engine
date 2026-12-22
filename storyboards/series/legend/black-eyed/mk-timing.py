import json,sys
ve=json.load(open('/tmp/ve.json'))
sh=[0,2.15,4.35,8.3,10.6,14.5,15.6,19.1,21.7,24.7,26.9,28.3,29.7,31.65,35.1,38.1,40.9,43.9,45.3,49.0,52.7,56.1,58.7,60.9,62.45,66.05,68.6,71.0,74.2,77.6,80.6,83.0,86.0,88.0,91.6,95.0,99.55]
D=.5
sh=[x+D if x>=68.6 else x for x in sh]
cuts={3:[6.45,7.5],5:[12.95],14:[33.1],19:[47.0],20:[51.1],25:[64.2],28:[74.15]}
lines=[['L01',.15],['L02',2.3],['L03',4.5],['L04',8.9],['L05',10.7],['L06',16.2],['L07',19.2],['L08',22.9],['L09',24.95],['L10',30.2],['L11',33.2],['L12',38.25],['L13',41.1],['L14',46.6],['L15',49.95],['L16',53.2],['L17',56.9],['L18',58.9],['L19',62.5],['L20',66.35],['L21',71.1],['L22',74.6],['L23',77.7],['L24',80.65],['L25',83.15],['L26',88.6],['L27',91.9],['L28',97.53]]
lines=[[a,b+D if b>=68.6 else b] for a,b in lines]
who={r[0]:r[1] for r in json.load(open('lines.json'))['lines']}
prev=0
for id,at in lines:
    assert at>=prev-.001,(id,at,prev); prev=at+ve[id]
cues={'black':[98.98],'palm_lands':[8.55],'slam':[14.75,52.25],'bolt':[15.05,53.0,67.65],'chain':[53.35,68.05],'clap_mouth':[18.4],'knock_door':[21.8,22.05],'knock_window':[22.45,22.7],'back_handle':[23.95],'scream':[24.78,26.8],'handprints':[24.8,25.05,25.3,25.55],'self_clap':[27.2],'footsteps_away':[28.6,29.2],
 'blanket_drops':[37.0],'chain_off':[44.05],'door_opens':[44.35],'hand_closes':[47.15],'boots_stop':[49.75],'hand_opens':[51.42],'fall_back':[51.7],'ring':[56.15,57.4],'pick_up':[58.75],'sam_reaches':[64.3],'door_wide':[68.7],'lamps_out':[69.4,69.95,72.35],'hand_in_hand':[72.95],'closet_shut':[73.95],'squeeze':[77.1],'shadow_stops':[78.0],'slats_shake':[83.2,83.8,84.6],'fingers_in':[84.1],'white_hand':[86.2],'steps_away':[87.0],
 'breath_one':[88.25],'look_back':[94.0],'eyes_down':[95.3],'girl_eyes_up':[97.3],'music_out':[[44.0,45.3],[52.3,52.7],[65.9,68.6],[86.0,91.6]]}
cues['bolt'][2]=67.75; cues['chain'][1]=68.1
R=lambda x:[R(y) for y in x] if isinstance(x,list) else round(x+D,2) if x>=67.7 else x
cues={k:R(v) for k,v in cues.items()}
sh=[round(x,2) for x in sh]; lines=[[a,round(b,2)] for a,b in lines]
d={'_about':'Black-Eyed Children timing at 1x (board clock); posted = 1x / 1.08. Voices = out/legend-black-eyed/vo (vo-edit.py: long silences inside takes shortened, word times fitted). voEnd = last voiced moment of each take. shots[].cuts = further framings inside the shot (A, B, C). Black from cues.black to END.',
 'end':sh[-1],'posted':round(sh[-1]/1.08,2),'shots':[dict({'shot':i+1,'t0':sh[i],'t1':sh[i+1],'dur':round(sh[i+1]-sh[i],2)},**({'cuts':cuts[i+1]} if i+1 in cuts else {})) for i in range(36)],'lines':lines,'who':who,
 'onScreen':{'L01':1,'L04':4,'L06':7,'L09':10,'L12':16,'L13':17,'L15':20,'L16':21,'L17':22,'L18':24,'L19':25,'L21':28,'L22':29,'L24':31,'L26':34,'L28':36},'voEnd':ve,'cues':cues}
json.dump(d,open('timing.json','w'),indent=1); print(d['posted'])
