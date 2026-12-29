import {mix,ss,rad,place,path,spline,nib,clip,xy} from './ink.mjs'
import {crest,temple,outer,inside,nape,centre,floorGuides,pose} from './flow.mjs'
import {lock} from './tress.mjs'
import {photoHair} from './nell-photo.mjs'
import {face} from './nell-face.mjs'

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
  // At rest the two banks curl past the temples. The inner lengths
  // slide across first, the outer lengths following on the carpet.
  const amt=c.o.hairOver??0, g=c.ground
  const root=([x,y])=>c.rotate([x,y],c.roll+48)
  // The lower her temple lies, the less height there is for the hanging lengths and the flatter the pool in front.
  const low=ss(600,321,g), sink=y=>y>0?y*mix(1,.42,low):y
  let m=''
  for(let i=0;i<7;i++){
    const u=ss(.14+i*.066,.5+i*.071,amt)
    const lane=-440+132*i, rest=-706+i*54, phase=i*.77
    const x=mix(rest,lane,u)
    const wave=j=>Math.sin(phase+j*1.52)*56
    const a=root([-116-i*11,-496+i*9])
    const b=root([-504+i*26,-358-i*13])
    const w=91+84*u, aside=-290*low*(1-u)
    const points=[
      [a[0],a[1],3],[mix(b[0],lane*.67-160,u),mix(b[1],-407+wave(1)*.5,u),w*.82],
      [x+wave(2),-266,w],[x+wave(3),-115,w*1.13],
      [x+wave(4),sink(35),w*1.06],[x+wave(5)-30*u,sink(187),w],
      [x+wave(6)-15,sink(308),w*.89],[x+wave(7)-53+aside*.6,g-mix(136,96,low)-i*10,w*.77],
      [x+45+aside,g-57-i*12,98],[x+178+aside,g-78+wave(2)-i*9,83],
      [x+337+aside,g-62-i*11,66],[x+424+aside,g-7-i*13,36],[x+483+aside,g-25-i*10,1]
    ]
    m+=lock(c,points,72+i,[2.19,2.77,2.03,2.83,2.32,2.71,2.89][i],i%2?1:-1)
  }
  const bank=[[-355,-301,1],[-263,-443,94],[-97,-461,121],[68,-394,137],[255,-376,129],
    [357,-278,126],[389,-127,105],[496,-8,87],[523,131,69],[437,258,55],[444,341,39],[553,369,19],[607,421,1]]
  m+=spread(c,bank.map(([x,y,w],i)=>{
    const [X,Y]=root([x,y]), t=ss(2,9,i)
    return [mix(X,x,t),mix(Y,y,t)+(g-550)*t,w]
  }),7,2.88)
  // Pool the longest ends in front of the jaw.
  const ends=[
    [[-580,-536,1],[-604,-362,91],[-522,-246,125],[-331,-209,133],[-171,-256,110],[-39,-212,106],[81,-114,95],[273,-111,85],[423,-57,58],[548,-95,49],[686,-75,29],[734,-8,1]],
    [[-817,-143,1],[-660,-210,72],[-483,-166,102],[-341,-105,114],[-167,-151,110],[-42,-115,90],[54,-56,86],[213,-63,78],[340,12,65],[497,15,37],[573,68,24],[571,114,1]],
    [[-627,83,1],[-601,20,45],[-505,-14,78],[-394,-6,77],[-216,-69,98],[-77,-36,101],[42,29,79],[183,4,50],[290,53,24],[334,100,1]]
  ]
  ends.forEach((v,i)=>{m+=lock(c,v.map(([x,y,w])=>[x,g+mix(y,y*.38+66,low),w*mix(1,.8,low)]),90+i,[2.82,2.38,2.78][i])})
  return m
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

// Split each of the lengths lying on the carpet along its own bends.
function spread(c,p,seed,tone) {
  const count=c.small?1:tone<2?3:2
  let out=''
  for(let j=0;j<count;j++){
    const q=p.map(([x,y,w],i)=>{
      const a=p[i-1]||p[i],b=p[i+1]||p[i]
      const f=ss(0,2,i)*((j-(count-1)/2)*w*.48+j*(18*Math.sin(i*1.65+seed)+14))/(len(a,b)||1)
      return [x+f*(b[1]-a[1]),y-f*(b[0]-a[0]),Math.min(89,w*(c.small?.88:.63))]
    })
    out+=lock(c,q,seed+7*j,Math.max(0,tone-(count-1-j)*.76))
  }
  return out
}
function onFloor(c){
  let back='',middle='',front=''
  for(const s of [-1,1])for(let i=3;i>=0;i--){
    const a=floorGuides[i][s<0?0:1],p=[]
    for(let j=0;j<a.length;j+=2){
      const x=s*a[j],y=a[j+1]
      const w=[crest,temple,outer,inside][i][0][j/2][2]
      p.push([x,y+(c.ground-340)*ss(140,365,y),w])
    }
    back+=nib(p,'#211114')
    if(!c.small||i<2){
      const lockGroup=spread(c,p,13+i*5+s,[2.8,2.4,1.63,.88][i])
      if(s>0&&i===1)middle+=lockGroup
      else back+=lockGroup
    }
  }
  back+=carpet(c,(p,id,tone)=>nib(p,'#211114')+(c.small&&tone<2?'':spread(c,p,id,tone)))
  middle+=carpetFront(c,(p,id,tone)=>spread(c,p,id,tone))
  front+=cheek(c)
  return {back,middle,front}
}

// From the nape to the two banks above the brow. The order is also
// the paint order. Section, distance across section, width, colour,
// number of stations to leave off the end, curl direction, rim light.
const sections=[crest,temple,outer,inside,nape,centre]
const bank=[
  [5,-74,74,0,2,-1], [4,-54,73,.3,1,1], [3,67,78,.6,2,1],
  [5,51,78,.4,1,-1], [2,-77,73,.7,1,-1], [4,55,76,.8,2,-1], [3,-50,73,1,1,1],
  [5,-28,68,1.35,1,1], [4,-18,68,1.45,0,-1], [2,17,77,1.7,1,-1],
  [3,20,73,1.6,1,-1], [1,-65,66,1.85,2,1], [2,-39,70,2,2,1],
  [0,-65,74,1.85,1,1], [5,14,71,1.72,0,-1,1], [3,-17,64,2,0,1,1],
  [4,25,62,2.56,1,-1,1], [2,75,44,2.89,3,1], [2,42,58,2.64,1,1],
  [1,42,70,2.55,2,1], [2,-10,67,2.79,0,-1,1], [1,-32,68,2.65,0,1,1],
  [0,59,46,2.87,2,1], [1,7,72,2.93,1,-1], [0,-35,76,2.62,1,-1,1],
  [0,21,71,3,0,1,1]
]
const sin=Math.sin,cos=Math.cos
function section(c,s,g){
  const r=c.roll*s,inv=ss(100,151,Math.abs(r))
  const p=pose(sections[g],mix(r,Math.sign(r)*180,inv))
  const part=c.rotate([94*c.cy+304*c.sy*c.sign,-456*c.cp+82*c.sp*c.cy])
  const arch=ss(0,22,Math.abs(r))*ss(50,22,Math.abs(r))
  return p.map(([x,y],j)=>{
    const u=j/(p.length-1)
    let [X,Y]=c.rotate([s*x,y],(c.roll-Math.sign(c.roll)*180)*inv*ss(.52,0,u))
    const root=ss(3,0,j)*ss(85,48,Math.abs(r))
    if(g===0){
      X+=(part[0]-s*p[0][0])*root
      Y+=(part[1]-p[0][1])*root
      Y-=arch*ss(0,1,j)*ss(5,2,j)*43*ss(30,16,r)
    }
    if(g===0||g===1){
      X+=s*ss(0,3,j)*ss(7,4,j)*arch*47
    }
    // On the low side the lengths turn in under the cheek. The high
    // side rolls clear of the head, following the arc of the jaw.
    const low=ss(17,48,r)*ss(92,54,r)
    const high=ss(-20,-48,r)*ss(-96,-57,r)
    X-=s*(low*ss(3,9,j)*66+high*ss(425,660,x)*58)
    // It lies on the skull from the parting to the temple.
    const flat=ss(16,36,r)*ss(100,70,r)*[0,1,1,.62,.2][j]||0
    if(g<2){ Y+=flat*(g?26:58); X-=s*flat*(g?20:44) }
    if(g===0)Y-=high*ss(3,1,j)*23
    if(g===0&&s<0)X+=ss(0,2,j)*ss(5,2,j)*ss(50,0,Math.abs(r))*36
    return [X,Y]
  })
}

// Comb round to the ear, then fan from successively lower roots on
// the rear parting. Distances are in the rotating skull's own frame.
function turn(c,s,g,j,phase,n){
  const near=s*c.sign<0
  const side=ss(11,83,c.a),rear=ss(84,173,c.a)
  const lane=[127,363,543,254,69,55][g]
  const wave=sin(j*1.36+g*1.22+1.18*s)*69+sin(j*1.75+phase)*18
  const root=ss(0,3.8,j)
  const u=j/(n-1)
  const swept=near&&g===0
  const start=[238,145,59,-43,-160,-99][g]
  const width=near?-lane-86:-lane*.59-94
  let x=c.sign*(mix(start,width,root)+wave*root)
  let y=-390-147*sin(Math.min(1,j/4)*Math.PI)+1250*Math.pow(u,1.43)
  if(swept){
    x=c.sign*([236,116,-8,-65,-29,26,10,-61,-78,-8,14,-24,-87,-135][j]+sin(j+phase)*9)
    y=[-330,-413,-404,-310,-196,-98,2,104,219,315,416,508,578,628][j]
  }
  // Keep the far arch out beyond the visible orbit on a three-quarter turn.
  if(!near)x+=c.sign*ss(81,41,c.a)*ss(0,4,j)*785
  const crown=[-536,-490,-440,-360,-196,-290][g]
  const rx=s*(lane*ss(0,4,j)+wave*root)
  const ry=mix(crown,762,Math.pow(u,1.32))-sin(Math.min(1,j/5)*Math.PI)*[52,103,143,98,19,49][g]
  const q=c.rotate([mix(x,rx,rear),mix(y,ry,rear)],c.roll*ss(.69,.06,u))
  return [q,side]
}

// Continue along the last tangent and turn it through an open arc.
// The radius stays independent of width as the brush lifts off.
function hook(p,hand,phase,soft=0){
  const [x,y,w]=p.at(-1),a=p.at(-2)
  const angle=Math.PI/2+.52*(a[0]-x)/(len(a,p.at(-1))||1),r=(73+12*sin(phase))*(1+1.1*soft)
  for(let i=1;i<=3;i++){
    const t=i/3,b=angle+hand*t*(2.26+.29*cos(phase))*(1-.68*soft)
    p.push([x+r*hand*(sin(b)-sin(angle)),y+r*hand*(cos(angle)-cos(b)),w*(1-t)**.92])
  }
  return p
}
// Long waves shared by all lengths of a head that hangs on its side. Twice as many stations as the guide, so that every wave stays round.
function drop(p,amount,low,phase){
  const q=[]
  p.forEach((b,i)=>{
    q.push(b)
    const d=p[i+1]
    if(!d)return
    const a=p[i-1]||b,e=p[i+2]||d
    q.push(b.map((x,k)=>(x+d[k])*.5625-(a[k]+e[k])*.0625))
  })
  return q.map(([x,y,w],i)=>{
    const j=i/2,f=amount*ss(3,6,j)
    return [x+f*(x*.2*Math.abs(low)+low*(95*ss(150,750,y)+95*ss(560,1000,y))+ss(3,5,j)*(48+34*(1-Math.abs(low))+13*sin(phase))*sin(y/82+x/230+.6*sin(phase))),
      y-f*ss(500,1100,y)*Math.abs(low)*(95+75*sin(phase*1.7)),w*(1-.5*f*ss(.55,1,i/(q.length-1)))]
  })
}
// This smaller wave falls forward of the long one at the high temple.
const cheekWave=[[-242,-442],[-93,-503],[47,-400],[201,-343],[307,-300],
  [343,-183],[311,-39],[331,47],[461,123],[514,236],[483,340],[416,423],[431,533]]
function strand(c,s,guide,row,index){
  const [g,offset,width,,trim,hand]=row
  const seed=index+(s<0?37:0),phase=2.39*seed
  const n=guide.length, last=n-2-trim
  const up=ss(47,4,Math.abs(c.roll))*ss(65,13,c.a)
  const rear=ss(83,161,c.a), profile=ss(24,78,c.a)*(1-rear)
  const high=ss(22,49,-s*c.roll)*ss(87,58,-s*c.roll)*ss(50,13,c.a)
  const vertical=ss(99,159,Math.abs(c.roll))
  // Head on its side, hanging: the lengths fall together in long waves that run through all of them, with soft ends.
  const fall=ss(24,44,Math.abs(c.roll))*ss(60,20,c.a), low=Math.sign(c.roll)*ss(112,76,Math.abs(c.roll))
  let nodes=guide.map(([x,y],j)=>{
    const [q,t]=turn(c,s,g,j,phase,n)
    if(index===23||index===21){
      const f=high*(index===23?1:.76)
      x=mix(x,s*cheekWave[j][0],f)
      y=mix(y,cheekWave[j][1],f)
    }
    return [mix(x,q[0],t),mix(y,q[1],t)]
  })
  if(fall)for(let pass=0;pass<3;pass++)nodes=nodes.map((q,j)=>{
    const a=nodes[j-1],b=nodes[j+1],f=fall*ss(3,6,j)*.5
    return a&&b?[mix(q[0],(a[0]+b[0])/2,f),mix(q[1],(a[1]+b[1])/2,f)]:q
  })
  const p=[]
  for(let j=0;j<=last;j++){
    let [x,y]=nodes[j]
    const u=j/last,a=nodes[j-1]||nodes[j],b=nodes[j+1]
    const d=len(a,b)||1
    const root=ss(0,g===0?2:3,j)
    const drift=(sin(j*1.34+phase)*39+sin(j*.8+phase*.49)*21)*ss(0,4,j)*(1-.8*fall)
    let z=s*root*(offset*(1-profile*.34)+drift*(1-.46*profile))
    if(g===2&&offset>30)z+=s*up*ss(2,5,j)*(9+35*sin(1.69*j+phase))
    const w=width*(1+.11*sin(1.53*j+phase)+.26*(g===0?ss(6,1,j):0))
    x+=z*((b[1]-a[1])/d*.73+.27)
    y-=z*(b[0]-a[0])/d*.8
    x+=s*up*ss(2,7,j)*(s<0?14:-32)
    // Break the symmetry of the two hanging lengths, including at the
    // 180 degree wrap. Their twist belongs to the lock, not the camera.
    x+=vertical*ss(1,5,j)*(1-.7*fall)*(sin(j*1.22+g)*64+(g===0?s*31:0))
    if(g===0&&s*c.sign<0){
      x-=c.sign*profile*root*(index===22?163:index===24?24:4)
    }
    y+=ss(4,last,j)*(54*sin(phase*.78)-up*((s>0?90:61)+(g>=3?86:0))-vertical*43+16*sin(j*1.43+phase))
    if(g===0&&s*c.sign<0)y+=profile*ss(4,last,j)*(index===22?22:index===24?-91:0)
    const side=ss(52,87,c.a)*ss(122,95,c.a)
    let scale=1
    if(g===0&&s*c.sign<0&&side){
      const loose=index===24||index===25, outer=index===24
      const track=outer?[257,223,135,102,79,31,16,73,102,72,26,70,111,147]:
        [265,228,162,150,108,90,64,126,180,158,121,160,197,173]
      const [X,Y]=c.rotate([c.sign*(loose?track[j]:-136+Math.sin(j)*54),[-406,-445,-464,-373,-256,-157,-37,58,151,248,339,428,519,608][j]],c.roll*ss(.69,.06,u))
      x=mix(x,X,side)
      y=mix(y,Y,side)
      scale=mix(1,loose?(outer?.54:.84):1,side)
    }
    p.push([x,y,w*scale*(1-.06*fall)*(.045+.955*ss(0,1.45,j))*(1-.36*ss(.72,1,u))])
  }
  let wave=hook(fall?drop(p,fall,low,phase):p,s*hand,phase,fall)
  if(c.o.hair==='held'){
    // The palms gather the long waves up from underneath the nape.
    wave=wave.map(([x,y,w])=>{
      const crown=ss(0,-521,y)
      return [.84*x*(1-.18*ss(133,684,y)+.095*crown)+29*sin(y/81),
        y*.88-47-87*ss(375,810,y)+crown*(.00038*x*x-66),w*1.22]
    })
  }else if(c.o.cascade){
    wave=wave.map(([x,y,w])=>{
      // The longer fall keeps its long waves.
      const Y=y+c.o.cascade*(ss(270,1500,y)*653+ss(944,1633,y)*(187+99*sin(phase)))
      return [x+c.o.cascade*(ss(110,998,y)*(201+57*sin(y/95)+.09*x)+ss(420,760,Y)*74*sin(Y/88+x/230+.6*sin(phase))),
        Y,w*(1+.14*c.o.cascade*ss(220,690,y))]
    })
  }
  if(c.o.wet){
    // Keep the part and the first crest. Gravity draws each lower
    // section into a separate taper, retaining a little of its wave.
    const wet=Math.min(1,c.o.wet), lean=ss(12,46,Math.abs(c.roll))
    const lowSide=s*c.roll>0, side=lowSide?1:-1
    const lane=[432,485,535,350,262,170][g]+offset*.86+44*sin(phase)
    const target=s*mix(lane,lowSide?lane+43:lane*.82,lean)
    const tip=1130+153*sin(phase*1.7)+lean*(lowSide?449:132)-trim*40
    wave=wave.map(([x,y,w],i)=>{
      const u=i/(wave.length-1), f=wet*ss(.24,.62,u)
      const fall=mix(-320,tip,Math.pow(u,1.08))
      const waveX=target+36*sin(13*u+g*.8)+24*sin(24*u+phase)+side*20*sin(phase*3)
      return [mix(x,waveX,.83*f),mix(y,fall,f),w*(1-f*(.22+.61*ss(.62,1,u)))]
    })
  }
  return trail(c,wave,seed)
}


function ground(layers,roll){
  // Join neighbouring sections below the ink. Leave the hooks free.
  let fill=''
  const web=(a,b)=>{
    // Lengths that hang freely have twice the stations and open into single curls earlier.
    const cut=p=>p.slice(1,p.length>18?-Math.round(5+5*ss(24,60,roll)):-4)
    const A=cut(a),B=cut(b).reverse()
    return path(spline(A)+spline(B).replace('M','L')+'Z','#211114')
  }
  for(const p of layers){
    for(const [a,b] of [[20,23],[23,15],[15,14],[14,16],[20,25],[25,23],[16,15]])
      fill+=web(p[a],p[b])
    for(const i of [14,15,16,20,23,25])
      fill+=nib(p[i].slice(1,-3).map(([x,y,w],j,a)=>[x,y,Math.min(w*1.46,116)*ss(0,3,j)*ss(a.length-1,a.length-3,j)]),'#211114')
  }
  return fill+web(layers[0][14],layers[1][14])
}
// On the table the ends are free to travel sideways. Angles are measured
// on the table, while the two banks at the part stay on the skull.
function tableHair(c){
  const fall=1-(c.o.fan??1), unit=1000/230
  // Guides run out from underneath the skull, interleaving at the crests.
  // The short return at the end of each guide is the hook of the curl.
  const rays=[
    [389,1057,337,1065,305,1110,327,1155,291,1186,288,1215,314,1214,320,1194],
    [381,1041,340,1006,309,1038,304,1083,268,1099,272,1134,254,1161,236,1141],
    [381,1001,332,975,283,999,233,965,203,973,188,1004,209,1024,224,1007],
    [402,971,357,919,322,917,275,937,234,908,204,913,188,945,204,957],
    [446,977,405,925,419,885,395,842,351,836,337,813,356,794,382,800],
    [459,970,475,921,432,885,435,843,456,817,441,789,398,786,388,808,408,810],
    [486,983,516,933,492,891,506,840,542,817,582,834,604,814,601,796],
    [510,997,512,936,555,907,562,859,605,829,645,851,671,843,684,820],
    [518,990,572,944,625,949,675,926,700,888,748,888,762,915,751,931,735,920],
    [505,1005,558,967,621,984,673,958,693,920,735,921,759,947,787,939,787,916],
    [505,1040,571,997,624,1016,680,977,729,974,764,993,807,992,830,964,821,944],
    [497,1059,566,1034,601,1061,650,1039,708,1024,738,1056,777,1060,806,1036,794,1017],
    [506,1070,568,1074,601,1120,664,1127,696,1085,738,1080,768,1108,754,1129,738,1122],
    [479,1091,523,1126,572,1127,606,1162,660,1164,687,1142,719,1149,715,1177,700,1174],
    [453,1092,473,1145,536,1174,595,1167,624,1201,657,1219,680,1204,675,1187],
    [427,1101,445,1163,495,1202,562,1209,587,1244,564,1274,528,1274,523,1300,545,1306],
    [407,1105,399,1159,439,1202,492,1215,501,1254,479,1277,456,1268,456,1251],
    [394,1062,342,1112,354,1163,391,1197,377,1223,345,1215,344,1192]
  ]
  const rich={...c,small:false,compact:true}
  let back='',front=''
  const tracks=rays.map((ray,i)=>{
    const phase=i*2.39, track=[]
    for(let j=0;j<ray.length;j+=2){
      const t=j/(ray.length-2),x=ray[j]-451,y=ray[j+1]-1042
      const lane=(i-8.5)*12+21*sin(phase)
      const dx=lane+24*sin(phase+t*14)+13*cos(phase+t*21)
      const dy=-57+t*(307+74*sin(phase))+21*cos(phase+t*12)
      const w=(84+12*sin(phase+9*t))*(1-ss(.26,.96,t)*.97)
      track.push([mix(x,dx,fall)*unit,mix(y,dy,fall)*unit,w*unit])
    }
    return track
  })
  const pool=tracks.map(p=>p[Math.round((p.length-1)*.62)])
  back+=path(spline(pool,true),'#211114')
  for(const p of tracks)back+=nib(p.map(([x,y,w])=>[x,y,w*1.14]),'#211114')
  for(let i=0;i<tracks.length;i++){
    const p=tracks[i],phase=i*2.39
    for(const strand of [-1,1,0]){
      const q=p.map(([x,y,w],j)=>{
        const a=p[j-1]||p[j],b=p[j+1]||p[j]
        const off=(strand*w*.315+sin(phase+j*1.7+strand)*w*.096)/(len(a,b)||1)
        return [x+off*(b[1]-a[1]),y-off*(b[0]-a[0]),w*(strand?.48:.39)]
      })
      const tone=strand<0?1.14+.52*sin(phase):strand>0?2.12+.72*cos(phase):2.55+.45*sin(phase)
      back+=lock({...rich,compact:strand<0},q,i+strand*26,tone,i%2?1:-1,!strand)
    }
  }
  for(const side of [-1,1]){
    const arc=[[83,-426,1],[142,-467,74],[239,-436,119],[352,-336,143],
      [414,-209,133],[402,-88,116],[432,21,98],[489,112,83],[468,229,50],[398,321,1]]
    for(let j=0;j<4;j++){
      const p=arc.map(([x,y,w],i)=>{
        const shift=(j-1)*34, t=ss(0,3,i)
        const u=mix(85,side*(x+shift*t),ss(0,1.5,i))
        return [...c.rotate([u,y-shift*(1-t)+16*sin(i*1.51+j*.6+side)]),w*.74]
      })
      const wave=lock({...rich,compact:false},p,75+j+side*9,[2.64,1.83,2.88,2.2][j],side,true)
      if(j<2)front+=wave
      else back+=wave
    }
  }
  return {back,middle:'',front}
}
export function hair(c){
  if(c.o.portrait)return photoHair(c)
  if(c.o.hair==='spread')return tableHair(c)
  if(c.floor){
    if(c.roll<=0)return onFloor(c)
    const reflected=onFloor({...c,roll:-c.roll,sign:-c.sign})
    return Object.fromEntries(Object.entries(reflected).map(([k,v])=>[k,place(v,0,0,-1,1)]))
  }
  const {a,roll,sign,small,id}=c
  const sides=[-1,1]
  const layers=sides.map(s=>{
    const guides=sections.map((_,g)=>section(c,s,g))
    return bank.map((row,i)=>strand(c,s,guides[row[0]],row,i))
  })
  let back=ground(layers,Math.abs(roll)),front='',middle='',brows='',temples=''
  if(c.o.hair==='held')back=path('M-29 -577 C-296 -562 -394 -264 -478 -83 C-572 204 -422 461 -289 514 Q-46 595 273 485 C492 403 516 120 459 -127 Q318 -583 -29 -577','#281318',13)+back
  const profile=ss(41,76,a)*ss(123,97,a),rear=ss(94,138,a)
  const copy=key=>'<use href="#'+key+'"/>'
  const tag=(key,svg)=>'<g id="'+key+'">'+svg+'</g>'
  const plane=(s,points)=>'M'+points.map(([x,y])=>xy(c.rotate([s*x,y]))).join('L')+'Z'
  const hang=ss(13,49,Math.abs(roll))
  for(let i=c.o.hair==='held'?5:small?(c.o.wet?0:c.o.anchor?6:16):0;i<bank.length;i++)for(let k=0;k<2;k++){
    const s=sides[k], [g,,,tone,,,lit]=bank[i],seed=i+(s<0?37:0)
    const p=layers[k][i],near=s*sign<0
    const key=id+'h'+seed
    const color=tone+(g===4||g===5?(.48*hang-.46*(1-hang))*(1-rear):0)
      -(g===3?.65*(1-hang):0)
    // Keep detail and stacking order tied to the fibre as the colour changes.
    const rim=lit&&s*c.screenLight[0]>=0
    let hair=lock(c,p,seed,Math.min(3,Math.max(0,color)),i===24?s:-s,rim,tone)
    if(small&&c.o.wet&&i<(c.o.anchor?6:16)&&c.o.wet<1)
      hair='<g opacity="'+ss(0,.63,c.o.wet)+'">'+hair+'</g>'
    if((g===0&&i>=22)||i===23){
      middle+=tag(key,hair)
      // Tuck the far lengths round the temple without a transparent
      // double image of the face showing through the copper.
      const tucked=i===23?1-ss(22,49,-s*roll)*ss(87,58,-s*roll)*ss(50,13,a):
        Math.max(rear,ss(55,88,Math.abs(roll)),near?0:ss(11,33,a))
      const m=mix(-600,510,tucked)
      // Roll each lock into the temple by narrowing the visible end
      // along its own tangent. A straight clipping plane would sever it.
      let strand=''
      if(m<=-500)strand=copy(key)
      else if(m<485){
        const rolled=p.map(([x,y,w])=>{
          const u=c.rotate([x,y],-roll)[0]*s
          return [x,y,w*ss(m-142,m+108,u)]
        })
        strand=lock({...c,compact:true},rolled,seed,Math.min(3,Math.max(0,color)),i===24?s:-s,rim,tone)
      }
      if(profile&&near&&(i===22||i===23))strand='<g opacity="'+(1-profile)+'">'+strand+'</g>'
      if(i===22)temples+=strand
      else brows+=strand
    }else if(g===1||g===2||g===0)middle+=hair
    else back+=hair
  }
  // Wrap the same layers over the occiput. The edge follows the hairline
  // behind the ear, then travels past the face as the head turns away.
  if(a>33){
    back=tag(id+'depth',back)
    middle=tag(id+'crown',middle)
    const x=mix(-850,-134,ss(33,76,a))+ss(92,141,a)*800
    const hairline=[[-1600,-1100],[x+320,-1100],[x+320,-375],[x+133,-337],
      [x+28,-268],[x,-155],[x-34,-35],[x+14,105],[x-16,245],[x,480],[x,1900],[-1600,1900]]
    front=copy(id+'depth')+copy(id+'crown')
    if(a<141)front=clip(id+'scalp',plane(sign,hairline),front)
  }
  const side=ss(55,88,a)*ss(123,94,a)
  if(side){
    const sweep=[[313,-313,1],[315,-370,45],[279,-423,83],[176,-479,103],[68,-431,121],[-38,-292,128],[-212,-187,122],[-309,-79,94],[-365,104,50],[-428,163,1]]
    // A length behind the ear closes the cheek towards the back.
    const behind=[[-20,-370,1],[-120,-250,74],[-184,-95,104],[-168,60,100],[-203,205,96],[-160,345,88],[-214,485,60],[-176,610,1]]
    front+='<g opacity="'+side+'">'+lock(c,behind.map(([x,y,w])=>[...c.rotate([sign*x,y]),w]),78,2.1)+lock(c,sweep.map(([x,y,w])=>[...c.rotate([sign*x,y]),w]),77,2.77)+'</g>'
  }
  front+=temples
  if(profile)front+='<g opacity="'+profile.toFixed(3)+'">'+place(face(c).ears,0,0,1,1,roll)+'</g>'
  if(c.o.wet){
    // At a deep tilt the underside of the nape opens out under the jaw.
    // These inner lengths are behind the cheek but spill over the far sleeve.
    const lean=ss(17,45,Math.abs(roll))*ss(92,53,Math.abs(roll))
    if(lean){
      let lengths=''
      for(let i=0;i<11;i++){
        const x=-417+73*i, phase=i*1.745, sign=roll<0?1:-1
        const tip=1440+238*Math.cos(phase)-25*i
        const row=Array.from({length:15},(_,j)=>{
          const t=j/14, y=mix(125,tip,t)
          const u=x-55*Math.sin(t*5+phase)-31*Math.cos(t*14+.72*i)+24*Math.sin(t*23+phase)
          return [sign*(u+65*t),y,(103+29*Math.sin(phase))*ss(0,.1,t)*ss(1,.34,t)*(1+.12*Math.sin(j))]
        })
        lengths+=lock({...c,compact:true,small:i%3===0},row,38+i,1.56+.86*(i%3)*.65,sign)
      }
      middle='<g opacity="'+lean*c.o.wet+'">'+lengths+'</g>'+middle
    }
    const thin=[
      [[72,-475,7],[1,-439,28],[-74,-362,24],[-68,-239,18],[-96,-181,11],[-87,-117,0]],
      [[-273,-360,4],[-369,-227,22],[-337,-84,17],[-355,74,13],[-304,165,11],[-287,260,0]],
      [[345,-251,2],[379,-138,32],[349,3,28],[310,98,19],[318,232,13],[280,306,0]],
      [[385,31,9],[354,158,30],[311,267,21],[239,376,13],[260,521,9],[228,610,0]]
    ]
    let fly=''
    for(const row of thin){
      const p=row.map(([x,y,w])=>[...c.rotate([x+100*c.sy*c.sign,y]),w])
      fly+=nib(p,'#1c0c14')+nib(p.map(([x,y,w])=>[x,y,w*.55]),'#a04420')
    }
    brows+='<g opacity="'+Math.min(1,c.o.wet)+'">'+fly+'</g>'
  }
  return {back,middle,front:front+brows}
}
