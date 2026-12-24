#!/usr/bin/env python3
"""What time is it?: the chosen takes -> vo-raw. D (the driver) is slowed down a little (polite, slow). python3 pick-takes.py <raw takes dir> <out dir>"""
import sys, json, subprocess, os
PICK=dict(L01="L201",L02="L202",L03="L403",L04="L104",L05="L205",L06="L206",L07="L307",L08="L108",L09="L109",L10="L110",L11="L211",L12="L112",L13="L413",L14="L314",L15="L215",L16="L116",L17="L317",L18="L318",L19="L119",L20="L120",L21="L321",L22="L222",L23="L123",L24="L424",L25="L325",L26="L201")
SLOW=dict(L01=.84,L26=.8,L03=.95,L09=.88,L13=.9)
src,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True)
for k,p in PICK.items():
    s=SLOW.get(k,1); subprocess.run(["ffmpeg","-v","error","-y","-i",f"{src}/{p}.wav","-af",f"atempo={s},apad=pad_dur=0.05" if s!=1 else "anull","-ar","44100","-ac","1",f"{out}/{k}.wav"],check=True)
    w=json.load(open(f"{src}/{p}.words.json")); json.dump([[a,round(b/s,3),round(c/s,3)] for a,b,c in w],open(f"{out}/{k}.words.json","w"))
