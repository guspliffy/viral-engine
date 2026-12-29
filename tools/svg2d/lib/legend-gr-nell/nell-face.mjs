import { ink,rad,clamp,ss,mix,color,n,xy,path,place,oval,grad,ref,clip,spline,nib } from './ink.mjs'

// A half turn. The changing silhouette includes the brow, bridge, tip of
// the nose, lips and chin. Depth is used for the nod as well as the turn.
const planes = [0, 35, 80, 110, 150]
const outline = [
  [[-385,-45],[-392,-51],[-408,-62],[-415,-62],[-410,-60]],
  [[-354,-240],[-348,-237],[-362,-254],[-372,-245],[-368,-249]],
  [[-216,-409],[-201,-404],[-242,-415],[-251,-410],[-252,-404]],
  [[-10,-472],[19,-473],[-67,-476],[-82,-474],[-50,-470]],
  [[191,-427],[218,-420],[176,-428],[135,-419],[150,-413]],
  [[318,-308],[338,-302],[331,-295],[290,-294],[283,-290]],
  [[374,-174],[388,-173],[375,-167],[345,-155],[329,-140]],
  [[384,-88],[394,-83],[367,-89],[331,-78],[338,-71]],
  [[383,-19],[391,-20],[362,-49],[329,-52],[344,-22]],
  [[378,65],[389,58],[399,62],[359,69],[334,72]],
  [[374,105],[394,109],[438,127],[381,124],[327,116]],
  [[370,137],[390,139],[433,149],[378,140],[316,140]],
  [[366,163],[380,163],[379,172],[333,166],[302,159]],
  [[360,189],[372,187],[373,193],[325,194],[296,196]],
  [[348,230],[365,224],[378,219],[322,223],[285,225]],
  [[339,251],[359,249],[391,247],[334,251],[281,250]],
  [[329,270],[354,266],[373,266],[328,268],[276,269]],
  [[318,292],[346,289],[382,290],[333,295],[270,288]],
  [[304,314],[338,311],[367,314],[324,315],[264,304]],
  [[284,340],[330,336],[345,345],[303,340],[249,325]],
  [[246,381],[317,383],[347,397],[304,385],[222,358]],
  [[165,439],[286,448],[335,460],[287,449],[196,411]],
  [[72,486],[240,489],[296,492],[248,480],[152,453]],
  [[0,500],[191,499],[252,495],[201,480],[103,458]],
  [[-84,483],[111,484],[159,469],[111,456],[36,443]],
  [[-219,406],[-67,424],[-55,365],[-72,367],[-111,385]],
  [[-310,306],[-227,313],[-265,272],[-279,266],[-270,270]],
  [[-366,155],[-343,150],[-383,147],[-391,152],[-390,143]]
]
function sample(a,keys) {
  let i=0
  while(i<planes.length-2 && a>planes[i+1]) i++
  let u=clamp((a-planes[i])/(planes[i+1]-planes[i]))
  return keys[i].map((v,j)=>mix(v,keys[i+1][j],u))
}

// The same landmarks drive the iris, the two edges of the lash and
// the meniscus. Coordinates run from the nose towards the temple.
const expressions={
  // arch, sill, iris radius, pupil, tears, glazed, inner brow y, end y, brow reach, pull
  // lip half width, corner, aperture, top lip, bottom lip, tremble, teeth
  tender:[[0,0,48,1,0,0,-252,-179,237,0],[125,0,3,26,40,0,0]],
  plead: [[-84,62,55,.77,1,0,-318,-210,209,8],[80,25,30,25,26,0,1]],
  fear:  [[-97,80,45,.64,0,0,-339,-194,225,38],[65,24,69,21,24,0,1]],
  cry:   [[-78,48,50,.65,1,0,-330,-210,213,22],[95,21,0,14,17,1,0]],
  tired: [[-23,65,50,.8,0,0,-235,-215,235,0],[85,-21,0,17,21,0,0]],
  dead:  [[-67,65,50,.63,0,1,-233,-228,230,0],[64,10,19,14,19,0,0]]
}
function expression(o) {
  const v=o.face||'tender', key=k=>expressions[k]||expressions.tender
  const a=key(v.from??v), b=key(v.to??v)
  const part=(i,t)=>{
    t=clamp(t??0)
    return [...a[i].map((x,j)=>mix(x,b[i][j],t)),mix(+(a!==expressions.tender),+(b!==expressions.tender),t)]
  }
  return {eyes:part(0,v.eyes),mouth:part(1,v.mouth),shut:clamp(o.lids??0)}
}
// Interpolate corresponding controls, including the original pen contours.
function tween(a,b,t){
  if(!t)return a
  if(t===1)return b
  const re=/-?\d+(?:\.\d+)?/g, end=b.match(re)
  let i=0
  return a.replace(re,x=>n(mix(+x,+end[i++],t)))
}
function laughingEye(c,s,x,y,w,h,slant){
  const shut=c.acting.shut
  const bottom='C76 52 -33 30 -130 42'
  const arch=tween('M-130 42 C-84 -74 36 -108 132 -26','M-130 42 C-33 42 76 64 132 -26',shut)
  const white=arch+bottom+'Z'
  const iris=oval(0,0,70,72,'#30242b')+oval(0,0,61,63,'#8f9195')
    +path('M-53 16 Q-6 69 55 14 Q18 104 -53 16','#c8bcac',0,ink,.74)
    +oval(0,-5,24,24,ink)+oval(-23*s*c.sign,-27,11,11,'#fffae7')
  let m=path('M-114 -35 C-64 -143 66 -144 122 -71 C61 -130 -61 -131 -114 -35','#945337')
  if(shut<1)m+=path(white,'#fff2d6')+clip(c.id+'laugh'+s,white,
    place(iris,(-7+35*c.look[0]*c.sign*s),-14+22*c.look[1])
    +path(arch+' L140 -180 H-160Z','#713638',34,'#713638',.16))
  m+=path('M132 -26 '+bottom+' Q80 70 136 -21Z')
    +path(arch,'none',10)
    +path(tween('M-130 42 C-90 -58 44 -129 129 -52 Q157 -32 185 -50 Q171 -23 129 -17 C47 -97 -74 -69 -130 42',
      'M-130 42 C-49 32 75 54 129 -47 Q157 -32 185 -50 Q171 -23 129 -17 C59 71 -44 52 -130 42',shut))
    +path('M92 -56 Q123 -53 147 -87 Q143 -66 122 -53 Q145 -53 166 -72 Q157 -51 134 -42Z M117 -5 Q132 5 152 -1 Q137 11 109 5 M96 13 Q105 26 126 26 L88 22Z')
    +nib([[-76,67,0],[4,65,6],[82,42,0]],'#b96d50')
  return place(m,x,y,s*w,h,slant)
}
function eye(c,s,x,y,w,h,slant) {
  if(c.alive)return laughingEye(c,s,x,y,w,h,slant)
  const {id,light,look,sign,small,a,acting}=c, far=s>0
  const [arch,sill,r,p,wet,dead,,,,,change]=acting.eyes, blink=acting.shut
  const profile=ss(53,88,a)*ss(123,94,a), gaze=(1-dead)
  const irisX = mix((look[0]*sign*49*gaze+ss(28,85,a)*40)*s,-76,profile)
  const irisY=look[1]*29*gaze-5*wet+9*profile
  const eyeId=id+(far?'f':'n')
  const socket='M-163 37 C-179 -48 -143 -154 -66 -174 C24 -201 127 -145 167 -69 C198 -12 153 89 74 105 C-1 122 -87 83 -123 74 Q-159 65 -163 37Z'
  const A=mix(-67,arch,change), B=mix(64,sill,change)
  const I=57-change*27, O=-22+change*9
  const high=(A-(I+O)/8)/.75, low=(B-(I+O)/8)/.75
  const topEdge=tween('M-132 57 C-100 -68 31 -123 132 -22',`M-132 ${I} C-87 ${high+13} 47 ${high-13} 132 ${O}`,change)
  const sillEdge=tween('C99 97 -24 71 -91 58 Q-117 55 -132 57',`C74 ${low+17} -21 ${low-3} -91 ${I+12} Q-117 ${I+3} -132 ${I}`,change)
  const inner=tween(topEdge,'M-132 -37 C-50 -86 32 -39 132 -14',profile)
  const bottom=tween(sillEdge,'C82 45 -14 77 -91 63 Q-123 33 -132 -37',profile)
  const fold=`M-132 ${I} C-70 ${low-10} 62 ${low+18} 132 ${O}`
  const white=tween(inner,fold,blink)+tween(bottom,`C62 ${low+18} -70 ${low-10} -132 ${I} Q-132 ${I} -132 ${I}`,blink)+'Z'
  let m=path(socket,ref(id+'socket'))
  m+=path('M-151 29 C-146 -111 -40 -174 48 -148 Q157 -117 167 -21 C144 111 42 110 -48 82 Q-151 56 -151 29Z','#663f66',0,ink,.12)
  const crease=path('M-119 -36 C-63 -145 48 -148 118 -78 C44 -134 -51 -137 -119 -36Z','#271831')
    +path('M-82 -69 Q-6 -127 87 -88 Q-9 -116 -82 -69Z','#f1b8b2',0,ink,.39)
  m+=place(crease,0,(A+67)*.71+blink*30,1,1)
  m+=place(path('M-75 74 Q68 124 133 18 C92 104 3 107 -75 74Z','#382339',0,ink,.63)
    +path('M-86 74 Q49 113 115 38 Q66 110 -86 74Z','#cc949e',0,ink,.63),0,B-64)
  let iris=oval(0,0,48,49,ref(id+'iris'),1-.72*light)
  if(!small)iris+=path('M-42 -9 A43 44 0 0 1 32 -29 Q-14 -66 -42 -9','#706277',0,ink,.23*(1-light))
  if(wet)iris+=oval(0,0,48,49,'#64576c',.3*wet)
  if(dead)iris+=oval(0,0,48,49,'#918692',.66*dead)
  iris+=oval(0,0,19,19,ref(id+'halo'),(1-dead)*(1-.64*wet))
  iris+=place(path('M-9 -1 Q-9 -7 -2 -10 Q4 -11 10 -3 Q12 4 4 9 Q-2 12 -9 5Z'),0,0,p,p)
    +oval(9,-10,3.8,3.3,'#fff8ee',(.42+.58*light)*(1-dead))
  if(wet)iris+=oval(-14,-18,14,12,'#fff7eb',.92*wet)+oval(15,9,6,6,'#fff9ef',wet)
  iris=place(iris,irisX,irisY,r/48*(1-.39*profile),r/48)
  if(c.o.wet)iris+=oval(irisX-14*s*sign,irisY-15,10,9,'#fff8ed',clamp(c.o.wet)*(1-dead))
  const shadow=tween('M-142 42 Q-34 -126 129 -4 L151 -81 L-140 -136Z',`M-142 ${I+24} Q-34 ${2*A+28} 129 ${O+18} L151 -163 L-140 -172Z`,change)
  if(blink<1)m+=path(white,ref(id+'white'))+clip(eyeId,white,iris+place(path(shadow,'#4a3046',0,ink,.11),0,blink*(B-A)))
  const upper=tween('M-134 59 C-122 -39 -16 -128 94 -71 Q119 -58 140 -41 Q159 -27 185 -36 Q161 -12 136 -10 L127 -14 C41 -112 -96 -58 -129 59Z',
    `M-134 ${I+2} C-107 ${high+10} 0 ${high-28} 94 ${.68*high-18} Q119 ${.4*high-22} 140 ${O-16} Q159 ${O-5} 185 ${O-14} Q161 ${O+10} 136 ${O+12} L127 ${O+8} C47 ${high-6} -87 ${high+17} -129 ${I+2}Z`,change)
  const lower=tween('M-134 59 C-99 39 78 115 126 -26 L147 -27 C107 121 -79 53 -134 61Z',
    `M-134 ${I} C-72 ${low-14} 63 ${low+8} 126 ${O-4} L147 ${O-5} C69 ${low+29} -80 ${low-5} -134 ${I+4}Z`,change)
  const closed=`M-134 ${I} C-82 ${low-24} 23 ${low+4} 96 ${.55*low} Q119 ${.29*low} 140 ${O-16} Q159 ${O-5} 185 ${O-14} Q164 ${O+16} 136 ${O+16} L127 ${O+18} C62 ${low+40} -70 ${low-5} -129 ${I+4}Z`
  const lid=tween(upper,'M-134 -37 C-85 -84 -17 -80 94 -41 Q119 -32 140 -32 Q159 -24 185 -43 Q161 -7 136 -4 L127 -8 C47 -25 -44 -70 -134 -34Z',profile)
  const line=tween(lower,'M-103 61 C-45 54 78 35 126 -21 L147 -19 C110 41 -58 73 -103 64Z',profile)
  m+=path(tween(lid,closed,blink))+path(line)
  if(c.o.wet)m+=place(nib([[-106,55,0],[-45,61,6],[24,56,4],[99,20,0]],'#fff9ef',clamp(c.o.wet)*(1-blink)*(1-ss(0,.3,wet))),0,B-64)
  const lashes=path('M63 -73 Q111 -60 139 -85 Q132 -67 111 -59 Q143 -53 165 -65 Q161 -51 134 -45 L109 -38Z')
    +(!small?path('M93 -62 Q113 -68 117 -90 Q107 -72 82 -72Z',ink,0,ink,1-.7*light):'')
  // The upper lashes ride on the lid: they swing out over the corner as it closes.
  m+=place(place(lashes,-132,22),132,O,1,1,blink*62-(A+67)*.39*(1-blink))
  m+=place(path('M132 -3 Q145 7 162 0 Q150 11 124 8ZM110 19 Q129 32 141 31 Q127 40 103 29ZM93 44 Q99 55 112 61 Q98 60 81 49Z',ink,0,ink,1-.56*light)
    +(!small?path('M65 56 L81 78 L54 62Z M23 66 L37 82 L16 68Z',ink,0,ink,1-.7*light):''),0,O+22,1,(B-O)/86)
  if(wet){
    const water=path('M-130 28 C-93 12 -48 39 4 29 C61 22 107 -9 130 -7 C160 -4 150 40 108 54 Q14 88 -85 56 Q-127 46 -130 28Z','#6a4b64',4,'#422a46',.79)
      +path('M-126 29 C-99 15 -47 41 6 31 C66 22 108 -11 132 -4 C148 2 146 29 121 41 C84 63 48 53 24 61 Q-56 70 -126 29Z','#efdad5',0,ink,.66)
      +path('M-125 30 Q-111 16 -64 29 Q-111 25 -125 38 M-55 33 Q26 42 92 6 Q17 51 -55 33 M111 3 Q152 -14 134 20 Q134 5 111 10 M68 54 Q117 43 122 31 Q115 52 68 54','#fff6e8')
      +oval(104,21,14,7,'#fff9ee',.93)+oval(-75,37,8,4,'#fff7e9')
    // The meniscus rises from the lower lid instead of fading in across the eye.
    const rise=(B-I+30)/62*(.3+.7*wet)
    m+='<g opacity="'+ss(0,.3,wet)+'">'+place(water,0,B-62*rise,1,rise)+'</g>'
  }
  return place(m,x,y,s*w,h,slant)
}

function lip(c,x,y,width,h) {
  if(c.alive){
    const grin='M-146 -45 C-80 -8 48 -9 145 -53 Q69 80 0 74 Q-71 77 -146 -45Z'
    const rose=path('M-151 -52 C-75 -25 -37 -48 1 -34 Q59 -54 150 -59 C105 6 76 98 0 95 Q-74 97 -151 -52','#c4655a',4,'#833832')
    const smile=path(grin,'#441820',8,'#451a1e')+clip(c.id+'laugh',grin,
      path('M-122 -79 H130 L102 -3 Q-3 36 -101 1Z','#fff2d9')+
      path('M-82 89 Q-38 15 13 44 Q52 34 71 75Z','#b64d4d'))
      +path('M-140 -39 Q-158 -43 -163 -64 Q-153 -55 -132 -51 M135 -53 Q158 -59 164 -77 Q164 -56 140 -44','#612524')
      +nib([[-51,74,0],[-8,84,8],[42,76,0]],'#f9977b')
    return place(rose+smile,x,y,width,h*(.87+.34*c.talk))
  }
  if(c.o.wedding&&!c.acting.mouth[7]){
    const t=c.talk
    const smile=path('M-128 -25 C-74 5 -51 -37 0 -18 C38 -40 78 2 126 -33 Q60 24 0 15 Q-64 19 -128 -25','#773034',3,'#451826')
      +place(path('M-123 -23 C-60 12 50 9 124 -31 Q69 41 4 46 Q-62 49 -123 -23',ref(c.id+'lip'),3,'#49202b')
        +path('M-132 -29 Q-38 12 35 -5 Q109 -16 134 -39 C89 15 -43 42 -132 -29')
        +nib([[-49,24,0],[-12,35,5],[29,32,0]],'#ed9480'),0,0,1,1+t)
      +path('M-81 -9 Q-5 9 84 -16 Q23 19 -81 -9','#f8ddc8',0,ink,t)
    return place(smile,x,y,width,h,-1.3)
  }
  const t=c.talk, g=t*55, d=3+g, q=ss(28,80,c.a), l=-125+q*19, r=125+q*9, peak=26*q
  const [radius,D,gap,top,base,wave,tooth,f]=c.acting.mouth
  const L=-radius+q*10,R=radius+q*6, P=q*radius*.21
  const T=-top-.28*gap-t*7, H=gap*.72+g*(1-.38*ss(30,67,gap)), U=-.28*gap-t*6
  const trem=wave*6, w=radius, open=ss(16,65,gap+g)*f
  const curve=(a,b)=>tween(a,b,f)
  const upper=curve(`M${l} 0 C-75 7 -51 -43 ${peak} -26 C${peak+39} -41 81 -4 ${r} -1 Q36 19 ${l} 0Z`,
    `M${L} ${D} C${-.69*w} ${D-4+trem} ${-.55*w} ${T-13-trem} ${P} ${T} C${.42*w} ${T-12+trem} ${.67*w} ${D-5-trem} ${R} ${D} Q0 ${U-D+15} ${L} ${D}Z`)
  let m=path(upper,'#51202b',2.8,'#401725')
  m+=path(curve(`M-101 0 Q-38 -34 ${peak} -21 C48 -36 84 -6 109 0 Q-9 13 -101 0`,
    `M${-.86*w} ${D} Q${-.46*w} ${T-9} ${P} ${T+5} C${.33*w} ${T-7} ${.62*w} ${D-6} ${.88*w} ${D} Q0 ${U-D+8} ${-.86*w} ${D}`),'#813435',0,ink,1-.42*wave)
  m+=place(path('M-76 -10 Q-36 -34 -8 -23 Q-36 -29 -76 -10 M8 -24 Q35 -35 58 -19 Q36 -30 8 -24','#bc665c',0,ink,.63*(1-wave)),0,f*(T+26),w/125,1)
  m+=path(curve(`M${l} 0 C-79 9 -76 ${48+g} ${peak} ${43+g} C79 ${47+g} 88 10 ${r} 0 L0 0Z`,
    `M${L} ${D} C${-.68*w} ${D+6} ${-.62*w} ${H+base+6+trem} ${P} ${H+base} C${.59*w} ${H+base-trem} ${.76*w} ${D+9+trem} ${R} ${D} L0 ${U-4}Z`),ref(c.id+'lip'),2.2,'#591e26')
  const line=curve(`M${l} -4 C-72 0 -55 ${-3-t*5} ${peak} -3 Q78 -1 ${r} -5 Q${r+8} 0 ${r} 4 C73 4 68 ${d*1.35} ${peak} ${d+4} C-55 ${d+3} -71 5 ${l} 4 Q${l-5} 0 ${l} -4Z`,
    `M${L} ${D-4} C${-.64*w} ${D-4+trem} ${-.68*w} ${U-5-trem} ${P} ${U-4} Q${.59*w} ${U-5+trem} ${R} ${D-5} Q${R+8} ${D} ${R} ${D+4} C${.71*w} ${D+5-trem} ${.57*w} ${H+4+trem} ${P} ${H+4} C${-.63*w} ${H+4-trem} ${-.59*w} ${D+5+trem} ${L} ${D+4} Q${L-6} ${D} ${L} ${D-4}Z`)
  // Rounded opening as the jaw drops. Keep both lip corners inside the contour.
  const gapWidth=w*(1-.16*ss(32,68,gap))
  const seam=tween(line,`M${-.86*gapWidth} ${D-4} C${-.88*gapWidth} ${U+5} ${-.51*gapWidth} ${U-4} ${P} ${U-4} Q${.86*gapWidth} ${U-4} ${.86*gapWidth} ${D-4} Q${.86*gapWidth} ${D} ${.85*gapWidth} ${D+4} C${.8*gapWidth} ${H-4} ${.55*gapWidth} ${H+3} ${P} ${H+3} C${-.59*gapWidth} ${H+3} ${-.84*gapWidth} ${H-3} ${-.86*gapWidth} ${D+4} Q${-.87*gapWidth} ${D} ${-.86*gapWidth} ${D-4}Z`,open)
  m+=path(seam)
  if(wave)m+=path('M-97 22 C-73 26 -68 -8 -34 -3 Q-8 7 11 0 Q34 -13 59 7 Q78 24 97 19','none',11,ink,wave*(1-t))
  const teeth=Math.max(tooth,ss(.12,.34,t))
  if(teeth){
    const edge=path(curve(`M-51 2 Q-6 -1 56 3 Q46 ${4+10*t} 13 ${3+11*t} Q-44 ${5+11*t} -51 2`,
      `M${-.62*w} ${U+8} Q0 ${U-5} ${.64*w} ${U+8} Q${.49*w} ${U+14+9*t} 8 ${U+12+9*t} Q${-.48*w} ${U+13+9*t} ${-.62*w} ${U+8}`),'#f8ddc8',0,ink,teeth)
    m+=f?clip(c.id+'teeth',seam,edge):edge
  }
  m+=place(path('M-43 21 Q-24 26 0 23 Q-21 31 -43 21M6 22 L24 19 Q19 24 6 22','#ea8e7c',0,ink,.42)
    +path('M-31 16 L-26 20 L-25 16 M-12 17 Q-6 28 -4 17 M11 20 L14 16 L19 18','#e49b86',0,ink,.45),peak,mix(g,H,f),w/125,base/40)
  return place(m,x,y,width,h,-1.3)
}

// Work in a gravity-aligned frame. Stop the bead just short of the
// first intersection with the jaw, even when the head is upside down.
function stream(c,source,pts){
  const down=[c.sign*Math.sin(c.roll*rad),Math.cos(c.roll*rad)]
  const along=([x,y])=>[(x-source[0])*down[1]-(y-source[1])*down[0],(x-source[0])*down[0]+(y-source[1])*down[1]]
  let extent=620
  const contour=pts.map(along)
  contour.forEach(([x,y],i)=>{
    const [u,v]=contour[(i+1)%contour.length]
    if(x*u>0||x===u)return
    const dist=mix(y,v,x/(x-u))
    if(dist>0)extent=Math.min(extent,dist)
  })
  const run=clamp(c.o.tear.run), end=run*Math.max(0,extent-27)
  if(end<1)return ''
  const bead=ss(0,37,end), z=Math.max(0,end-10*bead)
  const trace=(offset,width,col,alpha)=>nib(Array.from({length:10},(_,i)=>{
    const y=i*z/9
    return [offset+3.1*Math.sin(y/36)*ss(0,67,y),y,width*(1+.21*Math.cos(y/21)+.36*ss(.78,1,i/9))]
  }),col,alpha)
  const drop=path('M-7 -26 Q-7 -14 -15 0 C-23 27 16 31 16 6 Q7 -14 6 -26','#84586b',0,ink,.8)
    +path('M-5 -27 Q-5 -13 -11 1 C-17 19 9 25 12 6 Q6 -13 4 -27','#efd4ca')
    +path('M-4 -18 Q-3 -10 -9 3 Q-12 15 1 15 Q-6 12 -4 1 L0 -13','#fffbef')+oval(6,7,3,5,'#fff9ee')
  const wet=trace(0,21,'#77475c',.48)+trace(0,13,'#edcec3',.93)+trace(-3,4.6,'#fff8e9',.93)
    +place(drop,3*Math.sin(z/36),end,bead,bead)
  return place(wet,...source,1,1,-c.roll*c.sign)
}

export function face(c) {
  c={...c,acting:expression(c.o),alive:c.o.face==='alive'}
  let source
  const [, , , , , , browY,browEnd,browWidth,pull,change]=c.acting.eyes
  const {id,sign,a,sp,cp,light,dir,small}=c, profile=ss(37,80,a), side=ss(0,76,a)
  const proj=(x,y,z)=>[x,y*cp+sp*z]
  const exact=ss(52,88,a)*ss(123,94,a)
  const silhouette=[[334,-300],[380,-175],[371,-102],[359,-46],[399,39],[462,102],[467,122],[423,164],[418,192],[430,229],[425,240],[410,257],[412,280],[394,306],[382,334],[377,408],[351,470],[303,482],[260,477],[153,449],[-63,363]]
  const pts=outline.map((row,i)=>{
    const [x,y]=sample(a,row), chin=ss(18,23,i)*(1-ss(23,27,i))
    const q=silhouette[i-5]||[x,y]
    return proj(mix(x,q[0],exact),mix(y,q[1],exact),mix(18,306,chin)*(1-side)+48*side)
  })
  const edge=spline(pts,true,.98)
  const tone=(warm,cold)=>color(warm,cold,light)
  const defs=c.alive?grad(id+'face',[[0,'#f2bd92'],[.7,'#e8b088'],[1,'#c98a68']],'cx="52%" cy="50%" r="65%"')
    +grad(id+'blush',[[0,'#d65645',.45],[1,'#dc6c4a',0]]):
    grad(id+'face',[[0,tone('#ebc4b8','#cfb1b4')],[.69,tone('#ddb4ac','#bc9fa7')],[1,tone('#b9828f','#867086')]],'cx="55%" cy="48%" r="68%"')
    +grad(id+'socket',[[0,tone('#603c59','#4b375c'),.85],[.78,tone('#795277','#59446f'),.55],[1,tone('#8a5c7a','#67517a'),.31]],'cx="55%" cy="38%" r="68%"')
    +grad(id+'white',[[0,tone('#f2d5c7','#e3d2c8')],[.74,tone('#e3c2b9','#bcabb5')],[1,tone('#b9969e','#998599')]],'cx="44%" cy="65%" r="72%"')
    +grad(id+'iris',[[0,'#e8cfc0'],[.56,tone('#c9b4b1','#c4b8b5')],[.91,tone('#a8989f','#aca0ab')],[1,'#655a75',.48]])
    +grad(id+'halo',[[0,'#fffce9'],[.53,'#ffefe1',.83],[1,'#ffefdf',0]])
    +grad(id+'lip',[[0,tone('#ac5050','#8c4949')],[1,'#63252c']],'cx="48%" cy="58%" r="58%"')
    +grad(id+'blush',[[0,'#b36373',.29],[1,'#ae5670',0]])
  const align=(p)=>[p[0]*sign,p[1]]
  const chin=pts[23], at={chin:align(chin)}
  let f='',ears=''
  // The cast shadow travels with the temple when Nell nods.
  const shade=c.alive?0:c.floor?.55:.29+.2*light
  f+=path('M-422 -110 Q-302 -463 -2 -475 C-218 -478 -316 -283 -339 -176 Q-371 -63 -413 -31Z','#623553',0,ink,shade)
  f+=path('M197 -459 C308 -374 307 -252 389 -148 L433 -432Z','#4e2f4d',0,ink,shade)
  f+=path('M-359 122 Q-307 335 -130 458 Q-352 372 -359 122Z','#a45a6d',0,ink,.21)
  for(let s of [1,-1]){
    let far=s>0
    const e=sample(a,far?[[373,112,1],[336,89,0],[260,68,0],[149,78,0],[32,122,0]]:[[-371,113,1],[-344,101,1.1],[-124,83,1.2],[32,96,.86],[220,80,.1]])
    if(!far){
      e[0]=mix(e[0],-95,exact)
      e[1]=mix(e[1],99,exact)
      e[2]=mix(e[2],1.02,exact)
    }
    const tuck=ss(16,54,Math.abs(c.roll))*(1-side)
    ears+=place(path(tween('M-32 -54 C16 -148 98 -108 79 -14 Q62 94 2 103 Q-41 109 -32 49Z','M-32 -54 C16 -148 98 -108 79 -14 Q62 94 2 103 Q-77 108 -32 -54Z',exact),'#c49194',10)+path('M-19 68 C68 124 99 -98 42 -87 Q4 -62 12 -40 Q68 -23 14 29Z',tone('#e6b5a8','#ac909f'))+path('M3 42 C42 24 62 -2 32 -31 Q13 -48 44 -67 C-4 -61 -5 -24 6 -13 Q36 4 3 42','#603b53',4),e[0]-s*tuck*23,e[1]*cp-72*sp,s*e[2]*(1-.29*tuck),e[2])
    let [x,y,w,h,slant]=sample(a,far?[[221,-44,1,1,0],[330,-44,.53,.98,-6],[377,-50,0,.8,-9],[334,-50,0,1,0],[260,-50,0,1,0]]:[[-221,-44,1,1,0],[-8,-43,1.03,1,1],[243,-47,.69,.94,4],[314,-50,.19,.9,6],[272,-50,0,.9,0]])
    if(!far){
      x=mix(x,230,exact)
      w=mix(w,.59,exact)
      h=mix(h,.97,exact)
      slant=mix(slant,0,exact)
    }
    const z=far?310*c.cy-200*c.sy:310*c.cy+200*c.sy
    y=y*cp+sp*z
    at[s*sign>0?'eyeR':'eyeL']=align([x,y])
    if(w<.015)continue
    f+=oval(x-24*s,y+155,193*w,127,ref(id+'blush'))
    const W=w*(1+.067*light), H=cp*h*(1+.09*light+.043*ss(90,160,Math.abs(c.roll))), angle=slant-s*sp*31
    f+=eye(c,s,x,y,W,H,angle)
    if(c.o.tear?.eye===(s*sign>0?'L':'R')){
      const dx=-s*111*W,dy=(58-change*24)*H
      source=[x+dx*Math.cos(angle*rad)-dy*Math.sin(angle*rad),y+dx*Math.sin(angle*rad)+dy*Math.cos(angle*rad)]
    }
    let [bx,by]=proj(x-(107+pull)*s*w,browY,z+20)
    const rise=browEnd-browY
    const shape=tween('M-4 -2 C44 -28 176 -15 237 73 C169 6 54 12 0 3 Q-7 2 -4 -2Z',
      `M-4 -2 C32 ${rise*.56-25} 145 ${rise-48} 237 ${rise} C156 ${rise-22} 43 ${rise*.53+12} 0 3 Q-7 2 -4 -2Z`,change)
    let brow=path(shape,'#21121d',3)
    if(!small)brow+=path('M5 -1 Q84 -19 159 14 Q69 -7 5 -1Z','#74423b',0,ink,1-change)
    if(c.alive){
      f+=place(path('M-5 5 C29 -65 175 -55 231 7 Q118 -39 7 9Z','#6b3524',4,'#391d1b'),x-99*s*w,y-136*cp,s*w,cp,angle)
      for(const [u,v,r] of [[-174,121,4],[-126,116,6],[-85,135,4],[-59,107,5],[-10,153,5],[18,116,4],[54,142,6]])
        f+=oval(x+u*s*w,y+(v+5*s*Math.cos(u))*cp,r*w,r,'#a25236',.58)
    }else f+=place(brow,bx,by,s*w*browWidth/237,cp,slant-s*sp*29+exact*14)
  }
  const [nx,ny]=proj(442*c.sy,155,432*c.cy)
  const noseW=1-.58*profile
  f+=place(path('M-48 4 Q-21 4 9 -14 Q53 -33 32 5 Q6 27 -48 4','#7e465e',0,ink,.34)
    +path('M-41 2 Q-34 -10 -21 -6 Q-9 0 -18 6 Q-35 7 -41 2Z')
    +path('M16 4 Q18 -7 31 -9 L39 -1 Q29 7 16 4Z',ink,0,ink,1-profile)
    +path('M-39 -16 Q-16 -23 -6 -20 Q-25 -17 -39 -16','#ffdbc4',0,ink,.48),nx-12*profile-36*exact,ny-10*exact,noseW,1)
  if(a>12) f+=place(path('M-41 -158 Q-33 -119 -5 -71 C28 -22 15 -9 -18 -3 Q8 -15 4 -33 Q-40 -114 -41 -158Z','#69394b',0,ink,ss(12,65,a)*.84*(1-exact)),nx,ny)
  const [mx,my]=proj(375*c.sy,277+7*c.talk,365*c.cy)
  at.mouth=align([mx,my+22*c.talk])
  f+=lip(c,mx-36*profile+45*exact,my-24*exact,1-.44*side-.02*exact+.056*ss(120,165,Math.abs(c.roll)),cp)
  if(source)f+=stream(c,source,pts)
  let rim=''
  const key=[dir[0]*sign,dir[1]]
  for(let i=0;i<pts.length;i++){
    let p=pts[i],l=pts[(i+pts.length-1)%pts.length],r=pts[(i+1)%pts.length]
    const du=r[1]-l[1],dv=l[0]-r[0],len=Math.hypot(du,dv)||1
    let amount=clamp((du*key[0]+dv*key[1])/len)
    p.push(amount,du/len,dv/len)
  }
  const contour=(offset,w,power,col,op)=>nib(pts.slice(3).concat(pts.slice(0,4)).map(([x,y,d,u,v])=>[x-u*offset,y-v*offset,w*d**power]),col,op)
  if(light) rim+=contour(12,52,2,'#888dd3',.31*light)+contour(7,19,3,'#9cc8ff',light)+contour(4,8,4,'#dbf5ff',light)
  else rim+=nib(pts.slice(12,25).map(([x,y,d,u,v],i)=>[x-u*9,y-v*9,10*Math.sin(i*Math.PI/12)*(1-exact)]),'#ffdfc8',.8)
  const head=path(edge,ref(id+'face'),12)+clip(id+'skull',edge,f+rim)
  if(c.alive)ears=ears.replaceAll('#c49194','#c98a68').replaceAll('#e6b5a8','#e8b088').replaceAll('#603b53','#8d4737')
  return {svg:'<defs>'+defs+'</defs>'+place(head,0,0,sign,1),ears:place(ears,0,0,sign,1),at}
}
