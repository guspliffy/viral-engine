import {mix,ss,rad,clamp,ink,path,group,place,spline,oval,nib} from './ink.mjs'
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
  const part=c.rotate([(84*cy+284*sy*sign),-447*c.cp+238*sp*cy])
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
      const bend=(19+29*free)*Math.sin(i*1.35+seed)
      X+=bend*ss(0,.35,u)
      Y+=(s===-1?1:-1)*((index%2?-1:1)*27+26*Math.sin(i+seed))*ss(.03,.4,u)
      const yawOffset=c.rotate([sign*(near*(index===0?423:index===1?334:132)+far*91-95*turn),sp*130])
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
      if(index===1 && i<3) X-=s*inv*upper*29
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
  return pass([[-275,-470,7],[-181,-381,93],[-209,-192,88],[-165,-58,78],[-21,66,73],[16,190,57],[-25,331,39],[39,416,10],[79,419,1]],4)
    +pass([[117,-341,8],[217,-219,81],[251,-64,70],[393,28,65],[464,133,57],[403,279,51],[384,368,41],[461,425,32],[601,440,22],[648,493,9],[631,515,1]],7)
}
function mantle(c) {
  let shade='',over=''
  const alpha=ss(58,122,c.a)
  if(alpha===0)return ''
  for(let s of [1,-1]){
    for(let i=0;i<4;i++){
      const gap=i*108,seed=i+(s>0?0:11)
      let nodes=[]
      for(let j=0;j<=12;j++){
        const u=j/12,d=.15+u*1.44
        const tip=ss(.65,1,u)
        let x=s*(gap+34)*ss(0,.36,u)+slide(j,seed,tip)*ss(0,.32,u)
        let y= -516+u*(1420-gap*.36)+Math.sin(seed*.5)*u*55+18*Math.sin(seed+j)
        const r=c.roll*rad*(1-ss(.03,.72,u))
        let [xx,yy]=c.rotate([x,y],r/rad)
        nodes.push([xx,yy,(j===12?1:174-37*tip)*(1-.9*tip)*(.46+.54*ss(0,.26,u))])
      }
      over=lock(c,trail(c,nodes,seed),seed,1.35+(i%3)*.65)+over
    }
  }
  return group(over,'translate(0 0)',alpha)
}
function slide(j,id,tip){return Math.sin(j*1.4+id*1.2)*(48+tip*24)+tip*42*Math.cos(id)}
export function hair(c) {
  let back='',front='',under='',cap='',sideLayers=[]
  const {a,roll,sign,sy,cy,floor}=c
  const inverted=ss(78,163,Math.abs(roll))
  const center=c.rotate([-60*sy*sign,-88])
  cap=place(oval(0,0,448+34*sy,462,'#1c101b')+oval(0,-32,427,417,'#47201f'),...center,1,1,roll)
  for(const s of [-1,1]){
    const [A,B,C,D]=shapes.map((_,j)=>comb(c,j,s))
    const h=s>0?12:0
    const draw=(p,id,tone,edge=1,thin=false)=>lock(c,trail(c,p,id+h),id+h,tone,edge,thin)
    const near=-s*sign,side=ss(10,85,a*near)
    const backTurn=ss(84,150,a)
    const vis=(1-backTurn)*(1-ss(9,43,-near*a))
    let outerHair='',fringe=''
    const outside=s*(1-2*inverted)
    const between=layerBetween(D,C,.45,1.33,h+2)
    const inset=D.map(([x,y,w],j)=>[x*.58+Math.sin(j*1.83+h)*29,y-(1-inverted)*35,w*1.3])
    under+=draw(inset,9,.12+.59*inverted,.9)+draw(between,6,.47,.9)
    outerHair+=draw(D,8,.59+inverted*1.16+side*.31)
    outerHair+=draw(split(C,1,outside,109,.26,2+s),7,2.37,.78,true)
    outerHair+=draw(C,4,1.63+side*.34)
    outerHair+=draw(layerBetween(D,C,.44,.74,h+7),5,1.3)
    outerHair+=draw(layerBetween(B,D,.6,1.22,5),10,1.28+inverted*.6)
    if(!c.small) outerHair+=draw(split(D,5,-outside,95,.52,s+6),11,1.03+inverted,.72)
    fringe+=draw(B,2,2.24)
    if(!floor) fringe+=draw(split(A,3,s*(1-2*inverted),104,.215,.6+s),1,2.75,.71,true)
    fringe+=draw(A,3,2.74)
    back+=outerHair
    if(vis<1)back+=fringe
    if(vis>0)sideLayers.push([near,group(fringe,'translate(0 0)',vis)])
  }
  front=sideLayers.sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join('')
  if(floor)front+=cheek(c)
  return {back:under+cap+back,front:front+mantle(c)}
}
