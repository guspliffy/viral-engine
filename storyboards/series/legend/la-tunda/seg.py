import sys,numpy as np,soundfile as sf
def segs(p,th=.08,gap=.1):
    x,r=sf.read(p); x=x.mean(1) if x.ndim>1 else x; n=int(.02*r); e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]); on=e>e.max()*th; S=[];s=None;q=0
    for i,o in enumerate(on):
        if o: s=i if s is None else s; q=0
        elif s is not None:
            q+=1
            if q*.02>=gap: S.append((round(s*.02,2),round((i-q+1)*.02,2))); s=None
    if s is not None:S.append((round(s*.02,2),round(len(on)*.02,2)))
    return [a for a in S if a[1]-a[0]>.08]
if __name__=='__main__':
    for p in sys.argv[1:]: print(p,segs(p))
