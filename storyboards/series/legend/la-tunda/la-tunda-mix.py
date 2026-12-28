"""La Tunda: the film's mix: voices + the counting song + horror beds + sound effects, all times from timing.json (shots, lines, cues: the pictures use the same table).
python3 storyboards/series/legend/la-tunda/la-tunda-mix.py [out.wav]     inputs in out/la-tunda/: vo/L*.wav, sound/{fx,beds,marimba}/, sound/tock.wav, drum.wav (copied from the project files' la-tunda/vo and sound)."""
import sys, os, json, glob, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
HERE=os.path.dirname(os.path.abspath(__file__)); O='out/la-tunda'; H=f'{O}/sound'; vo=f'{O}/vo'; FX=f'{H}/fx'; BD=f'{H}/beds'; LIB='assets/sfx/ai'; out=sys.argv[1] if len(sys.argv)>1 else f'{O}/mix.wav'
TJ=json.load(open(f'{HERE}/timing.json')); K=TJ['cues']; T={q['shot']:q['t0'] for q in TJ['shots']}; END=T[37]=TJ['end']; L={k:(v['at'],v['voEnd']) for k,v in TJ['lines'].items()}; S={k:[a for a,_ in v['pieces']] for k,v in TJ['lines'].items()}; SR=44100; N=int(END*SR); missing=set()
def rd(p,peak=True):
    x,r=sf.read(p,always_2d=True); x=np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2]
    if r!=SR: g=np.gcd(r,SR); x=resample_poly(x,SR//g,r//g,axis=0)
    return x/np.abs(x).max() if peak else x
def filt(x,k,f): return sosfilt(butter(2,f,k,fs=SR,output='sos'),x,axis=0)
V,M,F,A=[np.zeros((N,2)) for _ in range(4)]; rms=lambda x: np.sqrt((x**2).mean())
def put(b,t,x,g=1,pan=0):
    i=int(t*SR); x=x[max(0,-i):]; i=max(0,i); x=x[:N-i]; b[i:i+len(x)]+=x*g*np.array([min(1,1-pan),min(1,1+pan)])
C={}
def fx(id,t,g,pan=0,dur=None,skip=0,low=None,slow=1,fade=.08,bus=None):
    k=(id,low,slow)
    if k not in C:
        p=f'{FX}/{id}.wav'; q=sorted(glob.glob(f'{LIB}/{id}/*'))
        p=p if os.path.exists(p) else (q[0] if q else None)
        if not p: missing.add(id); return
        x=rd(p); x=resample_poly(x,int(slow*100),100,axis=0) if slow!=1 else x; C[k]=filt(x,'low',low) if low else x
    x=C[k][int(skip*SR):]; x=x[:int(dur*SR)].copy() if dur else x.copy(); n=min(len(x)//2,int(fade*SR)); x[-n:]*=np.linspace(1,0,n)[:,None]; m=min(len(x)//4,200); x[:m]*=np.linspace(0,1,m)[:,None]
    put(F if bus is None else bus,t,x,g,pan)
def note(t,n,g=.3,hard=False,dur=3.2):
    k=(n,hard)
    if k not in C:
        x=rd(f'{H}/marimba/{n}.wav')[:int(3.2*SR)]; x=filt(x,'low',9000 if hard else 2200); 
        if hard: x=filt(x,'high',260)*np.exp(-np.arange(len(x))/(.35*SR))[:,None]
        x/=np.abs(x).max(); C[k]=x
    x=C[k][:int(dur*SR)].copy(); m=int(.05*SR); x[-m:]*=np.linspace(1,0,m)[:,None]; put(M,t,x,g,.35 if hard else 0)
tock=rd(f'{H}/tock.wav')[:int(.6*SR)]; drum=rd(f'{H}/drum.wav')[:int(2.5*SR)]
def tk(t,g=.45): put(F,t,tock,g)
def dr(t,g=.45,low=None): put(M,t,filt(drum,'low',low) if low else drum,g)
def bed(id,t0,t1,pts,skip=0,fout=.4,fin=.15):
    """pts = [(second in film, level)] : level 1 = as loud as the voices"""
    p=f'{BD}/{id}.wav'
    if not os.path.exists(p): missing.add(id); return
    x=rd(p)[int(skip*SR):]; n=int((t1-t0)*SR)
    while len(x)<n: k=int(.6*SR); w=np.linspace(0,1,k)[:,None]; y=x[int(.3*SR):].copy(); x=np.concatenate([x[:-k],x[-k:]*(1-w)+y[:k]*w,y[k:]])
    x=x[:n].copy(); x*=.115/rms(x); tt=t0+np.arange(n)/SR; g=np.interp(tt,[a for a,_ in pts],[b for _,b in pts]); a=int(fin*SR); b=int(fout*SR); g[:a]*=np.linspace(0,1,a); 
    if b: g[-b:]*=np.linspace(1,0,b)
    put(M,t0,x,g[:,None])
def mama(t,step=.42,g=.3,notes=('E4','G4','D4','C4'),**k): [note(t+i*step,n,g,**k) for i,n in enumerate(notes) if n]
# voices
for l,(a,b) in L.items():
    x=rd(f'{vo}/{l}.wav',False); x=x*(.15/rms(x[np.abs(x).max(1)>.02])); x=np.clip(x,-.95,.95)
    if l=='L30': x=filt(filt(x,'low',1900),'high',350)*.36
    put(V,a,x*{'L13':1.15,'L18':1.15,'L24':1.15,'L11':1.08,'L21':1.06,'L25':1.06}.get(l,1))
# air: the swamp in every outside shot, dead when the film goes silent
for a,b,g in [(0,T[5],.10),(T[6],T[10],.09),(T[12],T[22],.10),(T[23],L['L25'][1],.09),(T[26],T[33],.10)]:
    t=a
    while t<b: fx('lt-mangrove-day',t,g,dur=min(7,b-t+.02),fade=.5 if b-t>7 else .03,bus=A); t+=6.6
# 1-4 the hook: the real song, somebody plays along too late, a third hand
q=S['L01']; h=K['hand_on_hair']-.05; leg=K['leg_turn']
[note(a,n,g) for a,n,g in [(.05,'E4',.34),(.62,'G4',.34),(1.19,'D4',.34),(1.76,'C4',.34)]]; note(1.36,'D4',.28,True); note(2.0,'C4',.24,True); fx('lt-whisk-mud',.1,.7,dur=leg+.2); tk(leg,.6); note(leg,'C2',.4); fx('lt-whisk-mud',leg+.25,.45,dur=.7,skip=.6); fx('lt-root-creak',leg-.04,.55,.1,dur=1.0)  # version 2: the scarier leg creaks as it turns
[note(T[2]+.05+i*.4,n,.28) for i,n in enumerate(['E4','G4','D4'])]; note(h+.05,'Db4',.34,True); fx('lt-hair',h,.6,.3,dur=1.6); bed('ltm-dread',h-.3,T[5],[(h-.3,.2),(h+.3,.7),(T[3],.6),(T[4],.85),(T[5],1.3)],fout=0,skip=7.5)
tk(T[3]+.55,.35); tk(T[3]+1.45,.45); fx('lt-seeds',T[3]+.2,.22,-.4); fx('lt-mud-fill',T[3]+.8,.3,.3,dur=1.4)
# 5 SILENCE 1. 6-9 her body, his choice, the way home drowns
fx('lt-root-creak',T[6]+.05,.8,.2); fx('lt-joints',T[6]+.7,.55,.2); fx('lt-joints',T[6]+1.0,.4,.2,slow=1.2)
bed('ltm-body',T[6],T[10],[(T[6],.9),(T[8],.7),(L['L08'][1],.8),(T[9],.8),(T[10],1.2)],fout=0)
fx('branch-snap',L['L07'][0]+.95,.5); mama(L['L08'][0],.55,.26,('E4','G4','D4')); fx('lt-chew',T[9]-1.15,.7,dur=1.1); note(T[9]-.05,'Db4',.42); note(T[9]-.05,'C2',.4)
for i in range(3): fx('lt-mud-fill',T[9]+.6+i*1.15,.42-.06*i,(-.4,0,.4)[i],dur=1.3,skip=.2*i)
# 10-11 home: warm, and the fourth beat is a wooden foot
fx('vl-m-morning',T[10],.10,dur=T[11]-T[10]+3,bus=A); fx('bs-cups',T[10]+.5,.12,.4)
for i,n in enumerate(['C3','G3','E3','G3']*2): note(T[10]+i*.62,n,.17)
mama(T[10]+.05,.62,.24); [dr(T[10]+i*1.24,.2) for i in range(4)]
u=S['L11']; bt=(u[2]-u[0])/2; [ (note(a,n,.36),dr(a,.3)) for a,n in zip(u,['E4','G4','D4'])]; tk(u[2]+bt,.7); fx('lt-chew',u[2]+bt+.08,.75,dur=1.1); M[int((u[2]+bt)*SR):int(T[12]*SR)]*=.25
# 12-14 the search, the sandals, the comb
[dr(T[12]+i*.23,.26+.02*(i%4==0)*5) for i in range(12)]; fx('lt-run-mud',T[12],.5,-.2,dur=2.6); tk(T[12]+1.7,.3); tk(T[12]+2.2,.4)
fx('lt-sandals',T[13]-.1,.85,-.2); fx('lt-sandals',T[13]+.9,.6,.4,skip=.5); bed('ltm-sandals',T[13]-.2,T[15]+.4,[(T[13],.8),(T[14],1.0),(T[15],.9)])
mama(T[14]+.2,.7,.2,('E4','G4','D4','A4')); [fx('lt-comb',T[14]+d,.45,.25,dur=1.2) for d in (.1,1.7,3.3)]
# 15-21 one pulse that only climbs
t=T[15]; k=0
while t<T[22]-.05:
    p=(t-T[15])/(T[22]-T[15]); dr(t,.22+.4*p); k+=1; t+=60/(72+88*p**1.2)*(1 if p<.8 else .5)
y=L['L20']; bed('ltm-climb',T[15],T[22],[(T[15],.4),(T[17],.55),(T[18],.8),(y[0],.6),(y[0]+.05,.12),(L['L21'][1],.18),(L['L21'][1]+.3,.9),(T[21]-.2,.85),(T[21]+.1,.4),(L['L22'][1],.42),(L['L22'][1]+.12,1.6),(T[22],2.0)],fout=0,skip=6.8)
u=S['L18']; note(u[0],'E4',.38); tk((u[0]+u[1])/2+.12,.6); note(u[1],'D4',.38); fx('lt-root-creak',u[1]+.6,.3,.3,dur=1.0)
r=L['L21'][1]+.15; note(r,'C2',.6); dr(r,.8); fx('lt-hair',L['L21'][0]+.2,.3)
fx('lt-shawl',T[21],.8); fx('lt-joints',T[21]+.3,.5,-.4); fx('lt-joints',T[21]+.9,.55,.4); fx('lt-joints',T[21]+1.4,.6,0); fx('lt-root-creak',T[21]+.8,.7)
# 22 SILENCE 2. 23-25 she learns
bed('ltm-hands',L['L24'][0],T[24]+.8,[(T[23],.12),(L['L24'][1],.25),(L['L24'][1]+1.2,.5),(T[24],.4)],fout=.7)
bed('wl-stabs',L['L24'][0]+.6,T[25]+1.2,[(T[23],.45),(L['L24'][1],.7),(L['L24'][1]+1.2,1.0),(T[24],.8),(T[24]+.6,.4),(T[25],.25)],fout=.8)
u=S['L24']; note(u[0],'E4',.36); tk((u[0]+u[1])/2+.1,.5); note(u[1],'D4',.36); tk(u[2],.5); note(u[3],'E4',.36,True)
t=u[2]+.75
for g,st in [(['E4','G4'],.26),(['E4','G4','D4'],.2)]:
    for n in g: note(t,n,.3,True); t+=st
    t+=.22
t=u[3]+.5
for g,st in [(['E4','G4','D4','Db4'],.17),(['E4','G4','D4','Db4'],.135),(['E4','G4','D4','D4','Db4'],.11),(['E4','G4','D4','Db4'],.09)]:
    for n in g: note(t,n,.32,True); t+=st
    tk(t,.4); t+=.12
fx('lt-taps',L['L24'][0]+.5,.6,dur=5); [fx('lt-joints',L['L24'][0]+1.2+i*.75,.3+.05*i,(-.5,.5)[i%2]) for i in range(7)]
fx('lt-run-mud',T[24],.45,dur=2); [dr(T[24]+.3+i*.52,.55,500) for i in range(4)]
u=S['L25']; [(note(a,n,.36),note(a+.07+.05*(2-i),n,.26,True),dr(a,.3)) for i,(a,n) in enumerate(zip(u,['E4','G4','D4']))]; fx('low-breath',u[1]+.5,.3,.2,dur=1.2)
# 26 home. 27 the same note, from her
c=L['L26'][0]; [note(c,n,g) for n,g in [('C4',.4),('C3',.2),('G3',.18),('E4',.18)]]; dr(c+.5,.35)
c=L['L27'][1]+.12; note(c,'C4',.5); fx('lt-shawl',L['L27'][0]-.25,.35,dur=.7); M[int((L['L27'][0]-.1)*SR):int(c*SR)]*=.1
# 28-30 the hunt, four strokes end it
bed('ltm-chase',T[28]-.1,T[30]+2.75,[(T[28],.9),(T[29],1.5),(T[30]+.3,1.5),(T[30]+.35,1.1),(T[30]+1.1,1.1),(T[30]+1.15,.7),(T[30]+1.9,.7),(T[30]+1.95,.35),(T[30]+2.7,.35)],fout=.03,skip=6)
bed('ltm-chase-low',T[28]-.1,T[30]+1.1,[(T[28],.8),(T[29],1.0)],fout=.05,skip=2)
fx('lt-tree-rise',T[28]-.25,.85); fx('lt-legs',T[28]+.6,.8); [tk(T[28]+.7+i*.5,.45+.1*i) for i in range(4)]
fx('lt-run-mud',T[29],.45,dur=3); fx('lt-poles',T[29],.8,.2,dur=T[30]+2.2-T[29]); fx('lt-leg-slam',T[29]+1.45,1.0); dr(T[29]+1.45,.8)
for i in range(4): dr(T[30]+.3+i*.8,.75+.12*i)
fx('lt-leg-slam',T[30]+2.72,.7,slow=1.2); fx('lt-mud-fill',T[30]+3.0,.45,dur=1.6); fx('lt-birds-off',T[30]+2.95,.4)
# 31-34 all is well: the whole song, a little too early at the end
for i,n in enumerate(['C3','G3','E3','G3']*3): note(T[31]+i*.62,n,.16)
[note(T[31]+a,n,.3) for a,n in [(.05,'E4'),(.67,'G4'),(1.29,'D4'),(1.76,'C4'),(2.5,'E4'),(3.12,'G4'),(3.74,'D4'),(4.36,'C4')]]
SW=T[32] if os.environ.get('OLD') else TJ['lines']['L28']['words'][1][1]+.12   # the wooden leg comes before the hug (28 Dec 2026, no false ending; board.mjs SWAP)
fx('lt-wade',T[31],.45,-.4); fx('kr-growl',L['L28'][1]+.1 if SW==T[32] else SW+T[33]-T[32]+.25,.26 if SW==T[32] else .4,.3,low=1200,dur=1.8 if SW==T[32] else 1.7); fx('lt-whisk-mud',SW,.5,dur=2.0); tk(SW+1.3,.25 if SW==T[32] else .5)
u=S['L29']; [note(a,n,.36) for a,n in zip(u,['E4','G4','D4','C4'])]; note(u[3],'C3',.22); fx('bs-cups',T[33]+.1,.14,.4); fx('lt-froth',L['L29'][1]+.15,.38,-.4,dur=T[34]-L['L29'][1]+.9); fx('vl-m-morning',T[33],.09,dur=T[35]-T[33],bus=A,fade=.02)
fx('lt-hair',T[34]+.2,.25,.3,dur=.8); fx('lt-chew',T[34]+1.0,.22,dur=.25); fx('fingertip-catch',T[34]+1.7,.3)
# hard silences: nothing survives, no tails (voices only)
def cut(a,b): 
    for q in (M,F,A): q[int(a*SR):int(b*SR)]=0
e=K['last_turn']-.15
def rev(x):
    rng=np.random.default_rng(7); k=int(.9*SR); ir=rng.standard_normal((k,2))*np.exp(-np.arange(k)/(.2*SR))[:,None]; ir=filt(ir,'band',[300,3500]); ir/=np.sqrt((ir**2).sum(0)); z=N+k
    return np.fft.irfft(np.fft.rfft(x,z,axis=0)*np.fft.rfft(ir,z,axis=0),z,axis=0)[:N]
M+=.13*rev(M); F+=.1*rev(F)
cut(T[5],T[6]); cut(T[22],L['L24'][0]-.02); cut(L['L25'][1]+.12,L['L26'][0]-.01); cut(T[35],END); fx('lt-froth',e-.35,.12,dur=.35,bus=F); tk(e+.15,.75)
# the voices come first: everything else steps back 0.12 s before a line starts (less under the counted numbers, there the notes ARE the scene)
tt=np.arange(N)/SR; dm=np.zeros(N); df=np.zeros(N)
for l,(a,b) in L.items():
    d=np.interp(tt,[a-.22,a-.06,b+.05,b+.3],[0,1,1,0]); dm=np.maximum(dm,d*(.66 if l in('L11','L18','L24','L25','L29') else .85 if l=='L22' else .7)); df=np.maximum(df,d*(.82 if l=='L22' else .66))
F*=1.4; M*=(1-dm)[:,None]; F*=(1-df)[:,None]; A*=(1-.4*df)[:,None]
print({k:round(20*np.log10(rms(q)+1e-9),1) for k,q in dict(V=V,M=M,F=F,A=A).items()})
y=V+M+F+A; y=np.tanh(y*1.15)/1.15; y*=.89/np.abs(y).max(); pre=out.replace('.wav','-pre.wav'); sf.write(pre,y,SR,subtype='PCM_16')
import subprocess
m=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',pre,'-af','loudnorm=I=-14:TP=-1.5:print_format=json','-f','null','-'],capture_output=True,text=True).stderr; m=json.loads(m[m.rindex('{'):])
subprocess.run(['ffmpeg','-v','error','-y','-i',pre,'-af',f"volume={-14-float(m['input_i']):.2f}dB,alimiter=limit=0.74:attack=3:release=60:level=false",'-ar','48000',out],check=True); print('loudness before',m['input_i'],m['input_tp'])
bk=int(.5*SR); 
def lv(q,a,b): return round(20*np.log10(rms(q[int(a*SR):int(b*SR)])+1e-9),1)
for l,(a,b) in L.items(): 
    d=lv(V,a,b)-max(lv(M+F+A,a,b),-90)
    if d<7: print('voice margin',l,round(d,1))
for n in range(1,37): print(n,round(T[n],1),'M',lv(M,T[n],T[n+1]),'F',lv(F,T[n],T[n+1]),end=' | ')
print('\nmissing',sorted(missing),'len',round(END,1))
