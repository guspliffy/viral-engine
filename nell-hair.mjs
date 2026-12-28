import {mix,ss,rad,place,oval,clip,xy} from './ink.mjs'
import {crest,temple,outer,inside,floorGuides,pose} from './flow.mjs'
import {lock} from './tress.mjs'

const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
function trail(c,p,seed) {
  if(!c.o.past || c.floor) return p
  const {o}=c, t=o.t||0, f=1000/o.k
  const q=[p[0]]
  for(let i=1;i<p.length;i++){
    const u=i/(p.length-1)
    const [x,y,w]=p[i], [a,b]=q[i-1]
    const earlier=o.past(t-(.22+.031*Math.sin(seed))*u**1.25)
    const r=((earlier?.roll??c.roll)-c.roll)*rad
    const weight=ss(.08,.99,u)
    const shiftX=((earlier?.x??o.x)-o.x)*f, shiftY=((earlier?.y??o.y)-o.y)*f
    const dx=x-a+weight*(shiftX*.78-Math.sin(r)*246)
    const dy=y-b+weight*(shiftY*.42+x*Math.sin(r)*.23)
    const scale=len(p[i],p[i-1])/(Math.hypot(dx,dy)||1)
    q.push([a+dx*scale,b+dy*scale,w])
  }
  return q
}
const shapes=[crest,temple,outer,inside]
function comb(c,index,s) {
  let signed=c.roll*s
  const p=pose(shapes[index],signed)
  const {a,sy,cy,sign,sp,floor}=c
  const near=ss(0,90,-s*sign*a),turn=ss(0,105,a),far=ss(0,60,s*sign*a)
  const inv=ss(100,162,Math.abs(signed))
  const f=floorGuides[index][s===-1?0:1]
  const part=c.rotate([(92*cy+306*sy*sign),-450*c.cp+201*sp*cy])
  const seed=1.6*index+5*s
  return p.map(([x,y,w],i)=>{
    const u=i/(p.length-1),free=ss(.1,.75,u)
    if(floor) {
      x=f[i*2];y=f[i*2+1]+(c.ground-340)*ss(140,365,f[i*2+1])
      w*=.84
    }
    let X=x*s,Y=y
    const upper=1-ss(.12,.56,u)
    if(!floor) {
      // The centre of the mantle follows the skull. The unsupported
      // lengths stay closer to vertical when her head is on its side.
      const bend=(12+23*free)*Math.sin(i*1.35+seed)*ss(1,.75,u)
      X+=bend*ss(0,.35,u)
      Y+=(s===-1?1:-1)*((index%2?-1:1)*27+26*Math.sin(i+seed))*ss(.03,.4,u)
      const profile=1-ss(93,169,a)
      const retreat=ss(24,86,a)*far
      const yawOffset=c.rotate([sign*(near*(index===0?387:index===1?310:26)+far*95-690*retreat-90*turn)*profile,sp*130])
      X+=yawOffset[0]*mix(1,.73,free)
      Y+=yawOffset[1]*(1-free*.8)
      if(index===0 && i<3){
        const t=[1,.52,.11][i]
        const base=pose(crest,signed)[0]
        X+=(part[0]-base[0]*s-yawOffset[0])*t
        Y+=(part[1]-base[1]-yawOffset[1])*t
      }
      if(index===0 && i===0){ X=part[0];Y=part[1] }
      if(index===0 || index===1)w*=1-.37*far+.23*near
      const top=ss(32,50,-signed)*ss(92,59,-signed)
      const low=ss(24,49,signed)*ss(85,55,signed)
      const upright=ss(36,9,Math.abs(signed))
      if(index===1){
        X+=s*(inv*upper*89+top*(i<9?88:21)+low*63)
      }
      if(index===0){
        X+=s*(top*48+low*39)*ss(1,4,i)*ss(8,5,i)
        X+=s*upright*ss(1,5,i)*ss(8,5,i)*34
        X+=s*upright*ss(2,5,i)*(-42*sign*sy)
        if(i>2)X-=s*inv*ss(2,7,i)*33
        w*=1-.15*low-.08*top
      }
      if(index===2)X+=s*(low*39-top*23)*ss(0,4,i)
      if(i>=2)Y+=low*ss(3,10,i)*58
      w*=(1-.08*inv)*(1-.24*retreat*profile)
    }
    w*=1+.09*Math.sin(seed+i*1.37)
    return [X,Y,w]
  })
}
function split(p,start,side,amount,w,phase) {
  return p.slice(start).map(([x,y,z],i,a)=>{
    let t=i/(a.length-1),v=Math.sin(t*Math.PI*.92)
    return [x+side*amount*(v+.46*t+.21*Math.sin(t*8+phase)*v),y+t*amount*.32*Math.sin(phase),z*w*ss(-.2,.36,t)]
  })
}
function layerBetween(p,q,t,w,phase) {
  return p.map(([x,y,z],i)=>{
    let point=q[Math.round(i/(p.length-1)*(q.length-1))]
    return [mix(x,point[0],t)+Math.sin(i*1.56+phase)*38,mix(y,point[1],t),z*w]
  })
}
function cheek(c) {
  const fall=c.ground-340, {rotate}=c
  const pass=(p,seed)=>{
    const P=p.map(([x,y,w],i)=>{
      const u=ss(0,6,i),sk=rotate([x,y],c.roll+67)
      return [mix(sk[0],x,u)+c.sy*c.sign*70*(1-u),mix(sk[1],y,u)+fall*ss(260,429,y),w]
    })
    return lock(c,P,seed,2.7,.84)
  }
  return pass([[-393,-290,5],[-306,-435,93],[-189,-387,103],[-212,-187,88],[-151,-37,78],[-17,65,68],[9,183,59],[-31,323,41],[26,419,19],[83,430,1]],4)
    +pass([[117,-341,8],[217,-219,81],[251,-64,70],[393,28,65],[464,133,57],[403,279,51],[384,368,41],[461,425,32],[601,440,22],[648,493,9],[631,515,1]],7)
}
// Shorter waves growing from the nape, seen between the long curtains.
// First four knots hug the skull. The unsupported length bends down
// screen, even when the head has gone right past the horizontal.
function nape(c,s,draw) {
  const turn=Math.abs(c.roll), u=ss(12,82,turn), inv=ss(84,158,turn)
  const high=ss(0,65,-s*c.roll)
  const p=[
    [48,535,9],[212,475,83],[343,391,100],[410,240,94],[508,108,119],
    [495,-42,102],[436,-185,103],[497,-348,105],[487,-511,90],
    [436,-662,81],[487,-793,49],[546,-892,26],[524,-978,1]
  ].map(([x,y,w],i)=>{
    const v=i/12
    const [X,Y]=c.rotate([s*x,y])
    const loosen=ss(2,7,i)
    const lane=mix(164+high*25,451,inv)
    const end=s*lane*Math.cos(c.roll*rad)+Math.sin(i*1.52+s*1.31)*65
    return [mix(X,end,loosen)+s*18*Math.sin(i),mix(Y,130+v*(860+87*s),loosen),w*(.57+.43*u)]
  })
  const q=p.map(([x,y,w],i)=>{
    let v=ss(0,4,i)
    return [x+v*(s*87*Math.cos(c.roll*rad)+34*Math.sin(i*1.8)),y-42*v,w*1.24]
  })
  return draw(q,31,1.31)+draw(p,30,1.32+inv*1.39)
}
function fall(c,draw) {
  const t=ss(12,52,Math.abs(c.roll)), up=ss(50,148,Math.abs(c.roll))
  const s=Math.sin(c.roll*rad)
  let result=''
  for(let i=0;i<4;i++){
    const g=i-1.5,seed=i+23
    const lane=g*111+s*85
    let p=[]
    for(let j=0;j<=13;j++){
      const v=j/13, phase=j*1.51+i*.72
      const x=lane+Math.sin(phase)*mix(49,77,v)+v*40*Math.cos(i)
      const bottom=mix(765,1197,t)+up*275-91*Math.abs(g)+75*Math.sin(i*5)
      const y=mix(24,bottom,v)+Math.sin(phase*.52)*16
      const w=(155+18*Math.cos(phase))*(1-v**4)
      p.push([x,y,w])
    }
    const l=p.at(-1),d=p.at(-2),b=Math.sign(l[0]-d[0])||1
    l[2]=30
    p.push([l[0]+b*13,l[1]+57,14],[l[0]-b*21,l[1]+88,1])
    result+=draw(p,seed,(i%2?.46:.76)+t*(.86+.4*(i%2)))
  }
  return result
}
function carpet(c,draw) {
  let m=''
  // Fan of locks underneath the crown, receding into the carpet.
  const bunch=[
    [[-252,-261,10],[-409,-266,126],[-563,-144,179],[-583,61,169],[-685,155,183],[-843,117,166],[-981,219,120],[-1047,344,87],[-1182,370,66],[-1267,309,29],[-1300,350,1]],
    [[-311,-338,15],[-482,-223,129],[-509,-63,155],[-568,141,133],[-695,275,141],[-875,272,111],[-1020,345,114],[-1194,306,81],[-1248,358,16],[-1270,414,1]],
    [[-126,-325,10],[-345,-321,104],[-444,-194,163],[-425,-5,172],[-465,131,152],[-629,252,131],[-671,391,116],[-823,393,101],[-941,345,63],[-1092,376,43],[-1122,465,1]],
    [[-313,-385,5],[-476,-379,87],[-531,-192,88],[-572,37,100],[-776,168,108],[-890,306,82],[-879,414,59],[-991,476,21],[-1079,453,1]],
    [[-435,278,1],[-652,383,79],[-841,372,104],[-939,466,96],[-1033,539,55],[-1124,535,31],[-1152,592,1]]
  ]
  bunch.forEach((g,i)=>{m+=draw(g.map(([x,y,w])=>[x,y+(c.ground-340)*ss(-160,340,y),w]),41+i,[.75,1.37,1.98,2.26,2.61][i])})
  return m
}
function mantle(c) {
  const {a,sign}=c
  const spread=ss(46,156,a)
  if(spread===0)return ''
  let mat='',cover=''
  const x0=mix(-452,506,spread)
  const width=x0+502
  const rx=c.rotate([sign*(x0-502)/2,-41])
  const h=ss(28,92,Math.abs(c.roll))
  const count=7
  for(let i=0;i<count;i++){
    const f=i/(count-1), q=mix(-496,x0,f),seed=44+i
    let nodes=[]
    const wave=30+20*Math.sin(i*3)
    const lane=q*sign
    for(let j=0;j<=13;j++){
      const u=j/13, arch=Math.sqrt(Math.max(0,1-(q/570)**2))
      const root=c.rotate([lane*(.37+.63*ss(0,4,j)),(-520+24*Math.sin(i*4.4))*mix(arch,1,.65)+j*104])
      const sway=ss(0,6,j)
      const dx=wave*Math.sin(j*1.41+i*.94)*ss(0,2,j)
      const yy= -503+u*(1450+350*h-160*(1-arch))+42*u*Math.cos(i)
      let x=mix(root[0],lane*(1-.18*h)*Math.cos(c.roll*rad),sway)+dx
      let y=mix(root[1],yy,sway)
      if(c.floor)y=Math.min(y,c.ground+49*Math.sin(i))
      const w=(1-u**4)*(1+.12*Math.sin(i*2+j))*(.4+.6*ss(0,2,j))*width*.224
      nodes.push([x,y,w])
    }
    mat=lock(c,trail(c,nodes,seed),seed,1.31+1.23*((i+1)%3)/2,ss(0,.23,spread))+mat
  }
  // An opaque, moving hairline. No cross-dissolve through the face.
  const base=place(oval((x0-502)*.5,-12,width*.485,463,'#23111c'),0,0,sign,1,c.roll)
  return base+mat
}
export function hair(c) {
  const {a,roll,sign,sy,floor,id}=c
  const inverted=ss(78,163,Math.abs(roll))
  const center=c.rotate([-60*sy*sign,-88])
  const cap=place(oval(0,0,448+34*sy,462,'#190f19')+oval(0,-32,427,417,'#38191e'),...center,1,1,roll)
  const plain=(p,seed,tone)=>lock(c,trail(c,p,seed),seed,tone)
  let under=floor?carpet(c,plain):fall(c,plain), back='',middle='',front=''
  for(const s of [-1,1]){
    const [A,B,C,D]=shapes.map((_,j)=>comb(c,j,s))
    const h=s>0?12:0
    const draw=(p,id,tone,edge=1,thin=false)=>lock(c,trail(c,p,id+h),id+h,tone,edge,thin)
    const near=-s*sign,side=ss(10,85,a*near)
    const outside=s*(1-2*inverted)
    const between=layerBetween(D,C,.45,1.33,h+2)
    if(!floor)under+=draw(between,6,.37,.9)
    back+=draw(D,8,.64+inverted*1.16+side*.31)
    if(!floor) back+=draw(split(C,1,outside,96,.23,2+s),7,2.41,.78,true)
    back+=draw(C,4,1.86+side*.22)
    if(!floor){
      back+=draw(layerBetween(D,C,.44,.74,h+7),5,1.34)
      back+=draw(layerBetween(B,D,.6,1.22,5),10,1.11+inverted*.6)
    }
    middle+=draw(B,2,2.28)
    if(!floor)back+=nape(c,s,draw)
    if(!floor)middle+=draw(split(A,3,s*(1-2*inverted),73,.192,.6+s),1,2.71,.69,true)
    const lockID=id+'crest'+h
    middle+='<g id="'+lockID+'">'+draw(A,3,2.71)+'</g>'
    // The part is in front at the forehead. As the hair falls past her
    // temples, the skull occludes the roots and the eyes stay exposed.
    const tuck=ss(61,131,Math.abs(roll))
    const far=ss(11,54,-near*a)
    const margin=mix(-650,540,Math.max(far,tuck))
    const mask=[[-740,-680],[970,-680],[970,1220],[-740,1220]].map(([x,y])=>c.rotate([s*(x===-740?margin:x),y]))
    if(!floor)front+=clip(lockID+'c','M'+mask.map(xy).join('L')+'Z','<use href="#'+lockID+'"/>')
  }
  if(floor)front+=cheek(c)
  return {back:under+cap+back,middle,front:front+mantle(c)}
}
