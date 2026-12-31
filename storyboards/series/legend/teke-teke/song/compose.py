#!/usr/bin/env python3
"""Teke Teke: the friends' tune, own composition (22 Dec 2026). A duet: koto = Mika (plucked string model, below), shakuhachi = Hana (a real breath tone from the library, hs-shakuhachi, played as a sampler).
Its first four notes are the girls' knock: three and one. Alone the koto always sounds as if something is missing.
python3 storyboards/series/legend/teke-teke/song/compose.py <outdir>  -> koto.wav shaku.wav (the tune, 88 bpm, 4 bars) + koto-dark.wav shaku-dark.wav (half speed, sour scale) ; mono 48 kHz"""
import sys, subprocess, wave, os
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True); rng=np.random.default_rng(11)
N=lambda s:{"C":0,"D":2,"E":4,"F":5,"G":7,"A":9,"B":11}[s[0]]+(-1 if "b" in s else 1 if "#" in s else 0)+12*(int(s[-1])+1)
KOTO=[(0,.25,"A4"),(.25,.25,"A4"),(.5,.5,"A4"),(1,1,"D5"),(2,.5,"B4"),(2.5,.5,"A4"),(3,1,"G4"), (4,.5,"E4"),(4.5,.5,"G4"),(5,1.5,"A4"),(6.5,.5,"B4"),(7,1,"A4"),
 (8,.25,"A4"),(8.25,.25,"A4"),(8.5,.5,"A4"),(9,1,"E5"),(10,.5,"D5"),(10.5,.5,"B4"),(11,1,"A4"), (12,.5,"G4"),(12.5,.5,"A4"),(13,.5,"B4"),(13.5,.5,"A4"),(14,2,"D5")]
BASS=[(0,"D3"),(1,"A3"),(2,"G3"),(3,"E3"),(4,"E3"),(5,"A3"),(7,"D3"),(8,"D3"),(9,"A3"),(10,"G3"),(11,"A3"),(12,"E3"),(13,"A3"),(14,"D3")]
SHAKU=[(1,1.9,"A4"),(3,.9,"G4"),(4,.95,"E4"),(5,1.9,"D4"),(7,.9,"E4"),(9,.95,"G4"),(10,.95,"A4"),(11,1,"D4"),(12,.95,"B3"),(13,.9,"D4"),(14,2,"A4")]
DARK={"E":"Eb","B":"Bb"}; dk=lambda s: s if s[0] not in DARK else DARK[s[0]]+s[-1]
def pluck(m,dur,vel=1.):
    f=440*2**((m-69)/12); n=int(SR*min(dur+1.6,4)); P=SR/f; k=int(P); ex=rng.uniform(-1,1,k); ex=sosfilt(butter(1,min(9000,f*14),fs=SR,output="sos"),ex); pp=max(1,int(k*.12)); ex=ex-np.roll(ex,pp)
    y=np.zeros(n+k+2); y[:k]=ex; fr=P-k; dec=.9965 if m<62 else .9945
    for i in range(k+1,n+k): y[i]+=dec*((1-fr)*(.5*y[i-k]+.5*y[i-k-1])+fr*(.5*y[i-k-1]+.5*y[i-k-2 if i-k-2>=0 else 0]))
    y=y[:n]; nail=rng.normal(0,1,int(.006*SR))*np.linspace(1,0,int(.006*SR))**2; y[:len(nail)]+=.35*nail; e=np.ones(n); r=int(.25*SR); e[-r:]=np.linspace(1,0,r); return y*e*vel/np.max(np.abs(y))
raw=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","assets/music/ai/hs-shakuhachi/hs-shakuhachi-01.ogg","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32)[int(1.35*SR):int(5.3*SR)]
def blow(m,dur,vel=1.,bend=0.):
    n=int((dur+.25)*SR); t=np.arange(n)/SR; r=2**((m-64.75)/12)*(1+bend*np.exp(-t/.12))*(1+.006*np.clip((t-.35)/.5,0,1)*np.sin(2*np.pi*4.8*t)); p=np.cumsum(r)
    L=len(raw); lo,hi=int(.55*L),int(.92*L); p=np.where(p<hi,p,lo+np.abs((p-hi)%(2*(hi-lo))-(hi-lo))); y=np.interp(p,np.arange(L),raw); a=int(.05*SR); y[:a]*=np.linspace(0,1,a); q=int(.25*SR); y[-q:]*=np.linspace(1,0,q)**1.5
    return y*vel/np.sqrt(np.mean(y**2))*.12
ir=rng.normal(0,1,int(1.1*SR))*np.exp(-np.arange(int(1.1*SR))/SR/.28); ir=sosfilt(butter(2,[250,5200],"band",fs=SR,output="sos"),ir); ir/=np.sqrt(np.sum(ir**2))
def render(name,ev,beat,f):
    y=np.zeros(int((max(b+d for b,d,*_ in ev)*beat+3)*SR))
    for b,d,m,v in ev: x=f(m,d*beat,v); i=int(b*beat*SR); y[i:i+len(x)]+=x[:len(y)-i]
    y=y+.16*fftconvolve(y,ir)[:len(y)]; y/=np.max(np.abs(y))/.8; w=wave.open(f"{OUT}/{name}.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print(name,round(len(y)/SR,2),"s")
B=60/88
render("koto",[(b,d*1.3,N(s),.95) for b,d,s in KOTO]+[(b,1.6,N(s),.55) for b,s in BASS],B,pluck)
render("shaku",[(b,d,N(s),1.) for b,d,s in SHAKU],B,lambda m,d,v: blow(m,d,v,-.03))
render("koto-dark",[(b,d*1.6,N(dk(s))-12,.95) for b,d,s in KOTO]+[(b,2,N(dk(s))-12 if N(dk(s))>50 else N(dk(s)),.6) for b,s in BASS],B*1.6,pluck)
render("shaku-dark",[(b,d,N(dk(s)),1.) for b,d,s in SHAKU],B*1.6,lambda m,d,v: blow(m,d,v,-.09))
