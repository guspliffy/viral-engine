# helper: crop a view box of the paper-recoloured B3 x4, draw a 100 px grid (x4 crop px), save <=1200 long edge. python3 grid.py name x0 y0 x1 y1 out
import cv2,sys
n,x0,y0,x1,y1,out=sys.argv[1],*map(int,sys.argv[2:6]),sys.argv[6]
im=cv2.imread('/mnt/project-files/base-folklore/sheets/kelpie/prep/B3-x4-paper.png')[y0*4:y1*4,x0*4:x1*4].copy()
for x in range(0,im.shape[1],100):
    cv2.line(im,(x,0),(x,im.shape[0]),(0,0,255) if x%500==0 else (200,160,255),1); cv2.putText(im,str(x),(x+2,14),0,0.5,(0,0,200),1)
for y in range(0,im.shape[0],100):
    cv2.line(im,(0,y),(im.shape[1],y),(0,0,255) if y%500==0 else (200,160,255),1); cv2.putText(im,str(y),(2,y-2),0,0.5,(0,0,200),1)
s=1200/max(im.shape[:2]); im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); cv2.imwrite(out,im); print(im.shape,s)
