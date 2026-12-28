import {path,clip,place,nib,oval,xy,ss,rad,mix,ink} from './ink.mjs'
import {add,sub,unit,len} from './nell-rig.mjs'

const between=(a,b,t)=>add(a,sub(b,a),t)
const normal=([x,y])=>[y,-x]
const depth=y=>.6+.4*Math.max(0,Math.min(1,(y-1130)/200))
const joints=[[520,1378],[612,1413],[708,1436],[798,1435],[882,1427]]
const closed=[[586,1368],[638,1407],[699,1419],[756,1411],[811,1382]]
const flat=[[557,1423],[600,1453],[647,1468],[694,1469],[751,1463]]
// Each row carries the corner and the pad in the three hand shapes.
const digits=[
  [[473,1484],[465,1575],[592,1441],[624,1464],[515,1470],[484,1509]],
  [[607,1484],[578,1655],[653,1465],[677,1482],[553,1510],[504,1552]],
  [[786,1492],[775,1612],[720,1460],[733,1477],[611,1527],[559,1570]],
  [[899,1506],[872,1580],[783,1444],[786,1457],[677,1522],[622,1560]],
  [[545,1310],[505,1400],[589,1347],[587,1416],[538,1410],[490,1456]]
]
function weddingBand(p,v,r){
  const band=path('M-29 9 C-37 -25 32 -30 30 6 L28 19 C21 -11 -21 -7 -28 22Z','#cd8741',2.8)
    +path('M-25 4 Q-14 -17 13 -11 Q-10 -13 -25 12 M-20 6 Q-9 -7 18 -5 Q-8 -10 -20 6','#ffdb83')
    +oval(-6,-9,6,3,'#fff6ca')
  return place(band,...p,r/25,r/25,Math.atan2(-v[0],v[1])/rad)
}
export function walkingHand(c,C,H){
  const {o}=c, scale=depth(H[1]), miss=o.miss||0
  const curl=ss(.35,.7,miss), flop=ss(.7,1,miss), strain=ss(0,.35,miss)*(1-curl)
  const cycle=o.crawl||0, phase=cycle-Math.floor(cycle)
  const anchor=[720,1330]
  const local=(p,at=H)=>add(at,sub(p,anchor),depth(at[1]))
  const pose=(p,q,r)=>local(between(between(p,q,curl),r,flop))
  const roots=joints.map((p,i)=>pose(p,closed[i],flat[i]))
  const W=pose([700,1260],[702,1268],[697,1357])
  const axis=unit(sub(W,C)), N=normal(axis), wrist=65*scale
  const point=(t,w)=>add(between(C,W,t),N,w)
  const left=point(1,-wrist),right=point(1,wrist)
  let d='M'+xy(point(0,-47))+' C'+[point(.32,-49),point(.74,-54*scale),left].map(xy).join(' ')
    +' Q'+xy(add(left,[-18,67],scale))+' '+xy(roots[0])
  let light='',shadow='',ring='',thumb='',pads=''
  // The supporting pads use the hand's position and depth at touchdown.
  // crawlBy is the displacement per cycle in the shot's design pixels.
  const before=add(H,o.crawlBy??[15,60],-phase),after=add(before,o.crawlBy??[15,60])
  for(let i=0;i<5;i++){
    const [joint,end,fold,held,loose,rest]=digits[i]
    const t=ss(0,1,(phase-i*.2)/.2), lift=Math.sin(t*Math.PI)
    const contact=between(local(end,before),local(end,after),t)
    const step=add(contact,[(i-2)*9,-[77,91,74,57,51][i]],lift*scale)
    const reach=i<2?strain:0
    const tip=add(between(step,pose(end,held,rest),Math.max(curl,strain)),[i?-9:-40,i?67:82],reach*scale)
    const bend=add(add(pose(joint,fold,loose),sub(step,local(end)),.52*(1-curl)),[i?-16:-28,42],reach*scale)
    const r=[25,29,27,22,21][i]*scale*(1-.12*curl), v=unit(sub(tip,bend)), n=normal(v)
    const base=pose([636,1289],[631,1305],[629,1363])
    const start=i===4?base:roots[i]
    const stop=i===4?pose([627,1379],[649,1389],[646,1425]):roots[i+1]
    const middle=between(start,stop,.5)
    const u=unit(sub(bend,middle)), cross=normal(unit(add(u,v)))
    // Two tangent quarter arcs meet at the planted point itself.
    const tipScale=mix(mix(depth(before[1]),depth(after[1]),t),scale,ss(0,.35,miss))
    const radius=r*.89*tipScale/scale, height=Math.min(radius,len(sub(tip,bend))*.68)
    const pad=add(tip,v,-height)
    const contour=(side,root)=>{
      const corner=add(bend,cross,side*r), dist=len(sub(corner,root))
      const q=add(corner,u,-Math.min(dist*.42,r*.95)),z=add(corner,v,Math.min(len(sub(pad,bend))*.39,r*.76))
      const edge=add(pad,n,side*radius)
      const handle=add(root,u,dist*.32)
      return [handle,q,corner,z,edge,add(edge,v,height*.552),add(tip,n,side*radius*.552)]
    }
    const [a,b,f,g,j,k,p]=contour(-1,start),[l,m,h,y,z,x,q]=contour(1,stop)
    const cap=' C'+[k,p,tip,q,x,z].map(xy).join(' ')
    if(i===4){
      const shape='M'+xy(base)+' C'+[add(base,[-47,16],scale),add(b,[0,-6],scale),g].map(xy).join(' ')
        +' L'+xy(j)+cap+' Q'+xy(add(h,[7,-3],scale))+' '+xy(stop)+'Z'
      thumb=path(shape,c.skin,3.8)+path(shape,c.shade,0,ink,.44)
      continue
    }
    // Turn the contour smoothly around the soft web between adjacent fingers.
    const web=scale*mix(21,8,curl)
    const outer=add(start,[web,0],i===0?0:1),inner=add(stop,[-web,0],i===3?0:1)
    d+=' C'+[outer,a,b].map(xy).join(' ')+' Q'+xy(f)+' '+xy(g)+' L'+xy(j)+cap+' L'+xy(y)+' Q'+xy(h)+' '+xy(m)+' C'+[l,inner,stop].map(xy).join(' ')
    shadow+=nib([[a,0],[b,9],[g,10],[j,2]].map(([p,w])=>[...add(p,n,4*scale),w*scale*1.6]),c.shade,.72)
    light+=nib([[l,0],[m,8],[y,6],[z,0]].map(([p,w])=>[...add(p,n,-3*scale),w*scale]),c.rim,.7)
    if(i===2)ring=weddingBand(between(middle,bend,.5),u,r)
    if(curl>flop){
      const under=add(bend,[4,6],scale)
      pads+=place(path('M-24 0 Q-16 25 7 22 Q23 19 24 6 Q3 20 -24 0',c.shade,0,ink,.94)
        +path('M-21 -12 Q-24 5 -11 10 Q-20 4 -21 -12',ink),...under,scale,scale,4-i*5)
    }
  }
  d+=' Q'+xy(add(right,[24,90],scale))+' '+xy(right)
    +' C'+[point(.77,56*scale),point(.32,53),point(0,47),add(point(0,47),axis,-45),add(point(0,-47),axis,-45),point(0,-47)].map(xy).join(' ')+'Z'
  const gleam=nib([[.01,42,1],[.24,46,9],[.69,50*scale,8],[1,wrist-4,9]].map(([t,w,r])=>[...point(t,w),r]),c.rim)
    +nib([[add(right,N,-4),9],[add(right,[29,82],scale),11],[roots[4],1]].map(([p,w])=>[...p,w*scale]),c.rim)
    +nib([[.01,-44,1],[.34,-41,18],[.74,-47*scale,17],[1,-wrist,7]].map(([t,w,r])=>[...point(t,w),r]),c.shade,.68)
    +nib([[...left,6],[...between(left,roots[0],.55),14],[...roots[0],0]],c.shade,.52)
  const arm=thumb+path(d,c.skin,4)+clip(c.id+'spider',d,gleam+shadow+light+'<g opacity="'+(curl-flop)+'">'+pads+'</g>')+ring
  return {arm,W}
}
