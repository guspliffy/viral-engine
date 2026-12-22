# The final girl's voice (22 Dec 2026) is a little faster than the first read. The picture is finished on timing.json's shots and cues, so THEY STAY; only the lines move.
#   python3 storyboards/series/legend/doppelganger/retime-lines.py      (after new voices; make-timing.py would re-cut the shots: don't run it any more)
import json
D='storyboards/series/legend/doppelganger/timing.json'; V='/mnt/project-files/videos/folklore-legend/doppelganger/vo/'
AT={'L02':3.5,'L03':9.3,'L04':16.3,'L05':20.15,'L06':26.65,'L11':41.6,'L13':47.3,'L15':54.0,'L16':57.0,'L18':65.2,'L22':77.85,'L26':93.2}   # start on the board; the rest stay where they were
T=json.load(open(D)); sh=T['shots']
for k,l in T['lines'].items():
    w=json.load(open(V+k+'.words.json')); at=AT.get(k,l['at'])
    ws=[[a,round(at+b,3),round(at+c,3)] for a,b,c in w]
    s=next(q for q in sh if q['t0']<=at<q['t1']); end=ws[-1][2]
    assert end<=s['t1']-0.05,(k,end,s)
    l.update(at=at,voEnd=end,dur=round(end-at,3),words=ws); print(k,'S%d'%s['shot'],at,end,s['t1'])
json.dump(T,open(D,'w'),ensure_ascii=False,indent=1)
