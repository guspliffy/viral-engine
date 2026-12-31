# list the unowned (magenta) regions of a trace debug png: centroid in x4 crop px, area.  python3 magenta.py dbg.png
import cv2,numpy as np,sys
im=cv2.imread(sys.argv[1]); m=((im[...,0]==255)&(im[...,1]==0)&(im[...,2]==255)).astype(np.uint8)
n,cc,st,ce=cv2.connectedComponentsWithStats(m,connectivity=4)
for i in range(1,n):
    if st[i,4]>400:
        ys,xs=np.nonzero(cc==i); k=len(xs)//2; o=np.argsort(ys*10000+xs)[k]
        print(st[i,4],"bbox",st[i,0],st[i,1],st[i,0]+st[i,2],st[i,1]+st[i,3],"pt",int(xs[o]),int(ys[o]))
