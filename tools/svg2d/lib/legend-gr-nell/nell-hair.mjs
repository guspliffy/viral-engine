import {mix,ss,rad,place,oval,clip,xy} from './ink.mjs'
import {crest,temple,outer,inside,floorGuides,pose} from './flow.mjs'
import {lock} from './tress.mjs'

const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
function trail(c,p,seed) {
  if(!c.o.past || c.floor) return p
  const {o}=c, t=o.t||0, f=1000/o.k
  // Measure delay along the fibre, including the little hook at the end.
  // Rotate each rest tangent by the change in lag over this span. The
  // lengths stay fixed and the last few short spans can still curl back.
  const q=[p[0]],lengths=p.map((v,i)=>i?len(v,p[i-1]):0)
  const total=lengths.reduce((sum,d)=>sum+d,0)||1
  let distance=0,lastX=0,lastY=0
  for(let i=1;i<p.length;i++){
    const ds=lengths[i]
    distance+=ds
    const u=distance/total
    const [x,y,w]=p[i], [a,b]=q[i-1]
    const earlier=o.past(t-(.22+.031*Math.sin(seed))*u**1.25)
    const r=((earlier?.roll??c.roll)-c.roll)*rad
    const weight=ss(.08,.99,u)
    const shiftX=((earlier?.x??o.x)-o.x)*f, shiftY=((earlier?.y??o.y)-o.y)*f
    const lagX=weight*(shiftX*.87-Math.sin(r)*259)
    const lagY=weight*shiftY*.41
    const theta=.79*Math.atan2(lagX-lastX,Math.max(ds*.65,ds+lagY-lastY))
    const co=Math.cos(theta),si=Math.sin(theta)
    const dx=x-p[i-1][0],dy=y-p[i-1][1]
    q.push([a+co*dx+si*dy,b+co*dy-si*dx,w])
    lastX=lagX
    lastY=lagY
  }
  return q
}
const shapes=[crest,temple,outer,inside]
function comb(c,index,s) {
  let signed=c.roll*s
  const tilt=ss(100,151,Math.abs(signed))
  const bendAngle=mix(signed,Math.sign(signed)*180,tilt)
  const p=pose(shapes[index],bendAngle)
  const {a,sy,cy,sign,sp,floor}=c
  const near=ss(0,90,-s*sign*a),turn=ss(0,105,a),far=ss(0,60,s*sign*a)
  const inv=ss(100,162,Math.abs(signed))
  const f=floorGuides[index][s===-1?0:1]
  const templeTurn=ss(30,82,a)*ss(140,90,a)
  const sweep=ss(12,48,Math.abs(signed))*ss(92,56,Math.abs(signed))
  const part=c.rotate([(92+38*sweep)*cy+(306-91*templeTurn)*sy*sign,(-450-10*sweep+70*templeTurn)*c.cp+201*sp*cy])
  const seed=1.6*index+5*s
  return p.map(([x,y,w],i)=>{
    const u=i/(p.length-1),free=ss(.1,.75,u)
    if(floor) {
      x=f[i*2];y=f[i*2+1]+(c.ground-340)*ss(140,365,f[i*2+1])
      w*=.84
    }
    let X=x*s,Y=y
    if(floor) {
      // Only the roots follow a turn once the ends have settled.
      const t=ss(.59,.04,u)
      const fixed=c.rotate([X,Y],c.roll+67)
      X=mix(X,fixed[0]+c.sy*sign*100,t)
      Y=mix(Y,fixed[1]+sp*150,t)
    }
    if(!floor && tilt){
      const rock=(c.roll-Math.sign(c.roll)*180)*tilt
      const lifted=c.rotate([X,Y],rock*(1-ss(.03,.52,u)))
      X=lifted[0]
      Y=lifted[1]
    }
    const upper=1-ss(.12,.56,u)
    if(!floor) {
      // The centre of the mantle follows the skull. The unsupported
      // lengths stay closer to vertical when her head is on its side.
      const bend=(12+23*free)*Math.sin(i*1.35+seed)*ss(1,.75,u)*(1-.73*inv)
      X+=bend*ss(0,.35,u)
      Y-=s*((index%2?-1:1)*27+26*Math.sin(i+seed))*(1-.82*inv)*ss(.03,.4,u)
      const profile=1-ss(93,169,a)
      const retreat=ss(24,86,a)*far
      const yawOffset=c.rotate([sign*(near*(index===0?387:index===1?310:26)+far*95-690*retreat-90*turn)*profile,sp*130])
      X+=yawOffset[0]*mix(1,.73,free)
      Y+=yawOffset[1]*(1-free*.8)
      if(index===0 && i<3){
        const t=[1,.52,.11][i]
        const start=c.rotate([p[0][0]*s,p[0][1]],(c.roll-Math.sign(c.roll)*180)*tilt)
        X+=(part[0]-start[0]-yawOffset[0])*t
        Y+=(part[1]-start[1]-yawOffset[1])*t
      }
      if(index===0 && i===0){ X=part[0];Y=part[1] }
      if(index===0 || index===1)w*=1+profile*(.23*near-.37*far)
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
      if(index===0){
        X+=s*upright*(s<0?1:.64)*[0,26,37,8,-14,18,28,-48,42,38,-42,-26,21,24][i]
        Y+=upright*(s<0?1:.5)*[0,-5,0,-13,-23,14,41,17,28,10,-20,-24,-48,-46][i]
        X+=s*top*[0,20,19,12,31,-13,-22,-55,-21,0,-32,-17,-38,-33][i]
        if(i>2)X+=s*low*[0,0,0,-47,0,18,2,31,20,9,-28,18,-15,-24][i]
        X+=s*inv*Math.sin(i*1.43+s)*30*ss(1,4,i)
      }
      if(index===1){
        X+=s*upright*[0,8,-14,-13,-32,-20,42,28,15,-52,-20,-35,-42][i]
        Y-=upright*ss(.55,1,u)*42
        X+=s*inv*(s===1?52:30)*ss(3,8,i)
        Y-=inv*ss(5,1,i)*103
        X-=s*inv*ss(5,1,i)*38
      }
      if(index===2 || index===3)X*=1-inv*ss(.46,.93,u)*.15
      if(index===0 && i>=5){
        // Let the two longest points uncurl on opposite sides.
        const tail=s>0
          ? [[-103,928],[-203,1037],[-255,1134],[-223,1231],[-154,1332],[-137,1432],[-183,1518],[-195,1566],[-169,1610]]
          : [[144,929],[84,1038],[82,1132],[151,1239],[226,1321],[208,1423],[131,1497],[74,1561],[68,1610]]
        const amount=inv*ss(4,7,i)
        const [tx,ty]=tail[i-5]
        X=mix(X,tx+yawOffset[0]*.63,amount)
        Y=mix(Y,ty,amount)
      }
      if(i>=2)Y+=low*ss(3,10,i)*58
      if(i>=3) {
        const trail=ss(.25,.85,u)
        X-=s*low*trail*(index===0?102:index===2?64:32)
        if(index===0){
          X+=s*low*[0,0,0,-15,2,-45,-11,52,-56,-81,1,-17,27,-26][i]
          Y+=low*ss(7,13,i)*45
          X+=s*top*ss(6,10,i)*(-54+32*Math.sin(i*1.52))
        }
      }
      if(index===0 && i>0 && i<6) {
        const [u,v]=c.rotate([X,Y],-c.roll)
        const R=Math.hypot(u/436,v/512)
        const lift=ss(61,95,Math.abs(signed))*ss(152,118,Math.abs(signed))
        const push=mix(1,Math.max(1,1/Math.max(.5,R)),lift)
        X*=push
        Y*=push
      }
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
function carpetFront(c,draw) {
  const fall=c.ground-340
  const drape=(p,id,tone)=>{
    const q=p.map(([x,y,w],i)=>{
      const u=ss(0,7,i), rotate=c.rotate([x,y],c.roll+67)
      return [mix(rotate[0]+c.sy*c.sign*110,x,u),mix(rotate[1],y,u)+fall*ss(220,425,y),w]
    })
    return draw(q,id,tone)
  }
  // The lifted bank of curls under the crown folds onto the carpet.
  return drape([[-176,-454,2],[-366,-447,99],[-520,-322,145],[-606,-136,154],[-687,54,151],[-853,142,107],[-1003,152,91],[-1133,217,55],[-1183,310,25],[-1167,346,1]],51,1.9)
    +drape([[-226,-451,3],[-408,-343,99],[-439,-113,125],[-578,59,126],[-811,194,131],[-874,326,108],[-826,418,45],[-747,420,1]],54,2.52)
    +drape([[-101,-524,5],[-315,-524,85],[-509,-362,100],[-561,-164,83],[-661,6,40],[-755,98,1]],52,2.63)
    +drape([[-377,-363,1],[-219,-548,109],[31,-606,127],[243,-540,133],[431,-485,94],[568,-343,61],[598,-204,12],[594,-193,1]],53,2.39)
    +drape([[-317,-437,2],[-180,-535,79],[11,-502,92],[190,-456,86],[370,-470,69],[528,-399,19],[534,-386,1]],55,2.72)
    +drape([[-334,-403,2],[-445,-234,103],[-372,-43,91],[-419,119,87],[-470,273,95],[-382,383,77],[-276,428,37],[-217,483,1]],56,2.62)
    +drape([[-536,248,3],[-663,349,115],[-847,368,98],[-948,434,73],[-1016,519,54],[-1139,547,24],[-1163,588,1]],57,2.51)
    +drape([[-1032,451,1],[-928,365,81],[-738,326,100],[-567,403,84],[-393,434,74],[-214,365,83],[-109,367,69],[29,457,55],[202,428,45],[317,479,32],[415,461,2]],58,2.57)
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
  return pass([[-442,-172,6],[-436,-321,67],[-323,-476,96],[-154,-444,117],[-209,-192,111],[-151,-42,83],[46,58,66],[130,189,63],[86,325,42],[82,390,21],[135,427,1]],4)
    +pass([[90,-362,2],[205,-311,71],[245,-127,79],[395,-13,68],[464,105,63],[395,261,53],[385,368,41],[472,402,32],[601,412,23],[648,465,9],[631,485,1]],7)
}
// End each of the wide lengths with a bent point. Interpolate the
// tangent rather than offsetting the tip sideways as a rigid triangle.
function curl(p,s,seed,amount){
  const [a,b]=p.slice(-2)
  const r=Math.hypot(b[0]-a[0],b[1]-a[1])||1
  const dx=(b[0]-a[0])/r,dy=(b[1]-a[1])/r
  const reach=amount*(40+18*Math.cos(seed*9.1))
  const P=(u,v,w)=>[b[0]+reach*(u*dx+s*v*dy),b[1]+reach*(u*dy-s*v*dx),w]
  return [...p.slice(0,-1),[b[0],b[1],Math.min(a[2]*.74,28)],P(.67,.14,15),P(1,.58,7),P(.96,1.19,.7)]
}
// Nape and temple locks pass around the back of the skull. In a swing
// the arc at the neck follows the cut, while the length hangs freely.
function nape(c,s,draw) {
  const turn=Math.abs(c.roll), u=ss(14,86,turn), inv=ss(84,148,turn)
  const angle=c.roll-Math.sign(c.roll)*180
  const p=[
    [49,548,11],[213,501,82],[332,451,100],[391,349,109],[442,226,87],
    [552,107,103],[585,-12,117],[526,-169,105],[533,-311,94],
    [594,-463,85],[570,-604,68],[497,-726,45],[488,-837,29],[532,-901,14],[574,-896,1]
  ].map(([x,y,w],i)=>{
    const v=i/14,phi=i*1.04+s*1.15
    const [X,Y]=c.rotate([-s*(x+28*Math.sin(i*1.41+1.9*s)*ss(0,4,i)),-y],angle*(1-ss(1,8,i)))
    const lane=mix(229*s,-Math.sin(c.roll*rad)*262+92*s,u)
    const regular=lane+Math.sin(phi)*42
    const length=mix(799,1150,u)
    const x0=regular*(.45+.55*ss(0,.27,v))
    const y0=mix(18,length,v)+v*47*s
    return [mix(x0,X,inv)+s*13*Math.sin(i),mix(y0,Y,inv),w*(.87+.13*u)]
  })
  const q=p.map(([x,y,w],i)=>{
    let v=ss(0,4,i)
    return [x+v*(s*80*Math.cos(c.roll*rad)+29*Math.sin(i*1.13)),y-53*v,w*1.22]
  })
  let hair=draw(q,31,.18+1.23*inv)+draw(p,30,.24+u*1.03+inv*1.36)
  if(inv>.01){
    const l=p.slice(2,12).map(([x,y,w],i)=>{
      const h=Math.sin(i*Math.PI/9)
      return [x-s*119*h-91*s*Math.sin(1.37*i)*h,y-39*h,w*.32*h*inv]
    })
    hair+=draw(l,32,2.77,.62*inv,true)
  }
  return hair
}
function fall(c,draw) {
  const t=ss(12,52,Math.abs(c.roll)), up=ss(50,148,Math.abs(c.roll))
  const s=Math.sin(c.roll*rad)
  let result=''
  for(let i=0;i<4;i++){
    const g=i-1.5,seed=i+23
    const lane=g*122+s*43
    let p=[]
    for(let j=0;j<=13;j++){
      const v=j/13, phase=j*1.2+i*.72
      const x=lane+Math.sin(phase)*mix(48,72,v)+v*38*Math.cos(i)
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
  const spread=ss(39,141,a)
  if(spread===0)return ''
  let mat=''
  const x0=mix(-506,506,spread)
  const width=x0+506
  const rise=ss(0,.15,spread)
  const profile=ss(45,82,a)*ss(140,90,a)
  const high=ss(48,142,Math.abs(c.roll))
  const count=6
  for(let i=0;i<count;i++){
    const f=(sign>0?i:count-1-i)/(count-1), q=mix(-454,x0-52,f),seed=44+i
    const g=2*f-1
    let nodes=[]
    const wave=(53+21*Math.sin(i*3))*ss(.01,.38,spread)
    const lane=q*sign
    for(let j=0;j<=12;j++){
      const u=j/12, fan=ss(0,4.4,j)
      const rootX=mix(-506+width*(.5+.096*g)+181*profile,q,Math.sin(Math.PI*.5*fan))
      const rootY=-484+43*Math.abs(g)-170*Math.sin(j*.83)*ss(4,1,j)+j*104
      const root=c.rotate([rootX*sign,rootY])
      const sway=ss(.5,5.5,j)
      const dx=wave*Math.sin(j*1.36+i*.86)*ss(0,3,j)
      const yy=-522+u*(1405+400*high-116*Math.abs(g))+88*u*Math.cos(i)
      let x=mix(root[0],lane*(1-.18*high)*Math.cos(c.roll*rad),sway)+dx
      let y=mix(root[1],yy,sway)
      if(c.floor)y=Math.min(y,c.ground+49*Math.sin(i))
      const w=(1-u**3.8)*(1+.12*Math.sin(i*2+j))*(.04+.96*ss(0,2,j))*Math.max(236,width)*.233
      nodes.push([x,y,w])
    }
    const p=curl(nodes,i%2?1:-1,seed,.97*rise).map(([x,y,w])=>[x,y,w*rise])
    mat=lock(c,trail(c,p,seed),seed,[2.45,1.56,2.1,1.45,1.9,2.33][i],rise)+mat
  }
  const base=place(oval((x0-506)*.5,-12,width*.39,392,'#23111c'),0,0,sign,1,c.roll)
  return base+mat
}
// The long second layer shows between the combed wave and the neck.
// Raise the high side at the temple and let the other side run out.
function cascade(c,s,draw){
  const turn=c.roll*s, side=ss(0,51,Math.abs(turn))
  const strength=ss(112,66,Math.abs(turn))*ss(71,33,c.a)
  if(!strength)return ''
  const straight=s<0?
    [[308,-254],[399,-109],[452,62],[384,221],[333,358],[375,475],
      [531,519],[597,636],[535,748],[434,801],[406,878],[444,908]]:
    [[278,-308],[373,-157],[493,-31],[520,107],[414,247],[377,379],
      [457,465],[556,534],[567,648],[512,710],[451,719],[394,685]]
  const leaning=turn>0?
    [[470,-288],[427,-106],[413,104],[333,211],[142,267],[7,423],
      [63,546],[140,689],[78,862],[139,974],[89,1111],[96,1209]]:
    [[66,-454],[231,-348],[412,-289],[491,-112],[569,31],[571,194],
      [461,322],[458,476],[394,602],[292,681],[285,785],[341,828]]
  const widths=[3,70,95,96,131,109,91,97,83,61,24,1]
  const retreat=ss(25,65,c.a*s*c.sign)
  const p=straight.map(([x,y],i)=>[
    s*(mix(x,leaning[i][0],side)-301*retreat),mix(y,leaning[i][1],side),
    widths[i]*strength*(s>0?1:.9)])
  return draw(p,64,2.4,.91*strength)
}
export function hair(c) {
  const {a,roll,sign,sy,floor,id}=c
  const inverted=ss(78,163,Math.abs(roll))
  const prof=ss(28,78,a)*ss(139,91,a)
  const center=c.rotate([-(60*sy+89*prof)*sign,-88])
  const cap=place(oval(0,0,363+19*sy,378,'#190f19')+oval(0,-32,332,336,'#38191e'),...center,1,1,roll)
  const plain=(p,seed,tone)=>lock(c,trail(c,p,seed),seed,tone)
  let under=floor?carpet(c,plain):fall(c,plain), back='',middle='',front=''
  for(const s of [-1,1]){
    const [A,B,C,D]=shapes.map((_,j)=>{
      const p=comb(c,j,s)
      const hook=(j%2?-s:s)*(j===0?1-2*inverted:1)
      return floor?p:curl(p,hook,j*3+s,j===0?1.27:.77)
    })
    const h=s>0?12:0
    const draw=(p,id,tone,edge=1,thin=false)=>{
      if(c.o.bodyView&&!floor){
        // Keep the engraved cuts within their parent lock.
        if(thin)return ''
        p=p.map(([x,y,w],i)=>[x,y,i?Math.max(w,13):w])
      }
      return lock(c,trail(c,p,id+h),id+h,tone,edge,thin)
    }
    const near=-s*sign,side=ss(10,85,a*near)
    const outside=s*(1-2*inverted)
    const between=layerBetween(D,C,.45,1.33,h+2)
    const depth=ss(64,27,a)
    const bury=p=>p.map(([x,y,w])=>[x,y,w*depth])
    if(!floor&&depth)under+=draw(bury(between),6,.37,.9*depth)
    back+=draw(D,8,.64+inverted*1.16+side*.31)
    if(!floor) back+=draw(split(C,1,outside,98-79*ss(13,52,Math.abs(roll))*ss(121,85,Math.abs(roll)),.19,2+s),7,2.41,.78,true)
    if(!floor && a<47){
      const rest=ss(46,8,Math.abs(roll))*ss(47,12,a)
      if(rest>.001){
        const spring=[[364,-298,2],[436,-188,22],[637,-53,21],[742,92,18],
          [718,235,15],[636,336,13],[654,444,14],[752,510,18],[792,598,17],
          [761,693,14],[693,711,10],[658,682,7],[665,647,1]]
        const spiral=spring.map(([x,y,w],i)=>[s*(x-49*(s>0?1:0)),y-(s<0?111:29)*ss(0,7,i),w*rest])
        back+=draw(spiral,26,2.68,.7*rest,true)
      }
    }
    back+=draw(C,4,1.79+side*.12)
    if(!floor){
      if(depth)back+=draw(bury(layerBetween(D,C,.44,.74,h+7)),5,1.34,depth)
      back+=draw(layerBetween(B,D,.6,1.22,5),10,1.11+inverted*.6)
    }
    middle+=draw(B,2,2.37)
    if(!floor){
      back+=nape(c,s,draw)
      middle+=cascade(c,s,draw)
      const shoulder=ss(19,46,s*roll)*ss(91,58,s*roll)*ss(45,18,a)
      if(shoulder>.001){
        const loose=[[376,-411,2],[556,-283,74],[509,-89,108],[512,80,89],
          [376,231,96],[261,332,91],[206,511,79],[273,686,74],[267,842,61],
          [193,977,63],[228,1104,46],[270,1192,18],[231,1260,7],[176,1247,1]]
        const shape=loose.map(([x,y,w])=>[x*s,y,w*shoulder])
        middle+=draw(shape,36,1.9,.92*shoulder)
      }
    }
    if(!floor)middle+=draw(split(A,3,s*(1-2*inverted),73,.192,.6+s),1,2.71,.69,true)
    const lockID=id+'crest'+h
    middle+='<g id="'+lockID+'">'+draw(A,3,2.71)+'</g>'
    // The part is in front at the forehead. As the hair falls past her
    // temples, the skull occludes the roots and the eyes stay exposed.
    const tuck=ss(56,94,Math.abs(roll))
    const far=ss(11,54,-near*a)
    const margin=mix(-650,540,Math.max(far,tuck))
    const mask=[[-740,-680],[970,-680],[970,1220],[-740,1220]].map(([x,y])=>c.rotate([s*(x===-740?margin:x),y]))
    if(!floor && a<52){
      const turn=-s*roll, show=ss(14,47,turn)*ss(91,52,turn)*ss(52,13,a)
      if(show>.001){
        // A shorter, loose curl trails down the high cheek.
        const drop=[[163,-406,1],[212,-321,61],[312,-241,74],[318,-69,76],
          [342,51,61],[474,142,54],[515,239,43],[448,346,35],[438,453,23],
          [495,519,14],[522,589,6],[489,622,1]]
        const strand=drop.map(([x,y,w],i)=>{
          const q=c.rotate([s*x,y],s*(50-turn)*ss(10,1,i))
          return [q[0]+s*(1-show)*117,q[1],w*show]
        })
        front+=draw(strand,21,2.52,.85*show)
      }
    }
    if(!floor)front+=clip(lockID+'c','M'+mask.map(xy).join('L')+'Z','<use href="#'+lockID+'"/>')
  }
  if(floor)front+=carpetFront(c,plain)+cheek(c)
  // Seen from the side the rear curtain is entirely behind the jaw.
  const behind=place(under+cap+back,...c.rotate([-192*prof*sign,0]),1-.25*prof,1)
  return {back:behind,middle,front:front+mantle(c)}
}
