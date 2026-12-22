# Black-Eyed Children: shorten long silences INSIDE takes (never a voice), pad ends, fit the word times to the voice. python3 -I vo-edit.py
# in: project files vo/ ; out: project files vo-cut/ + out/legend-black-eyed/vo (what board and mix read)
import wave,array,json,glob,math,os
P='/mnt/project-files/videos/folklore-legend/black-eyed/'; OUT=[P+'vo-cut/', os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../out/legend-black-eyed/vo/')]
KEEP={'L03':[.45],'L06':[.42],'L12':[.2],'L19':[.45,.35],'L18':[None,.45,.5],'L22':[.5],'L23':[.5,None]}   # new length of each silence > .18 s (None = as is)
END={}
for d in OUT: os.makedirs(d,exist_ok=True)
for f in sorted(glob.glob(P+'vo/L*.wav')):
    id=os.path.basename(f)[:3]; w=wave.open(f); sr=w.getframerate(); a=array.array('h',w.readframes(w.getnframes())); assert w.getnchannels()==1
    h=sr//100; e=[math.sqrt(sum(x*x for x in a[i:i+h])/h) for i in range(0,len(a)-h,h)]; mx=max(e); v=[i for i,x in enumerate(e) if x>.05*mx]
    gaps=[(p/100,q/100) for p,q in zip(v,v[1:]) if q-p>18]; cuts=[]
    for g,k in zip(gaps,KEEP.get(id,[])):
        if k and g[1]-g[0]>k: m=(g[0]+g[1])/2; r=(g[1]-g[0]-k)/2; cuts.append((m-r,m+r))
    ve=v[-1]/100+.01; end=min(len(a)/sr,ve+.18); words=json.load(open(f[:-4]+'.words.json'))
    last=max(x[2] for x in words); sc=ve/last if last>ve+.05 or last<ve-.35 else 1      # word times that run past the voice (or stop short) are scaled onto it
    def mp(t): return t-sum(min(max(t-c0,0),c1-c0) for c0,c1 in cuts)
    ws=[[x[0],round(mp(x[1]*sc),3),round(mp(x[2]*sc),3)] for x in words]
    out=array.array('h'); pos=0; F=int(.012*sr)
    for c0,c1 in cuts+[(end,end)]:
        s=a[int(pos*sr):int(c0*sr)]
        for i in range(min(F,len(s))):
            if pos: s[i]=int(s[i]*i/F)
            s[-1-i]=int(s[-1-i]*i/F)
        out+=s; pos=c1
    for d in OUT:
        o=wave.open(d+id+'.wav','wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(out.tobytes()); o.close(); json.dump(ws,open(d+id+'.words.json','w'))
    END[id]=round(mp(ve),2)
print(json.dumps(END))
