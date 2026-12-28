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

function eye(c,s,x,y,w,h,slant) {
  const {id,light,look,sign,small,a}=c, far=s>0
  const irisX = (look[0]*sign*49 + ss(28,85,a)*40)*s, irisY=look[1]*29
  const eyeId=id+(far?'f':'n')
  const socket='M-163 37 C-179 -48 -143 -154 -66 -174 C24 -201 127 -145 167 -69 C198 -12 153 89 74 105 C-1 122 -87 83 -123 74 Q-159 65 -163 37Z'
  const white='M-132 57 C-100 -68 31 -123 132 -22 C99 97 -24 71 -91 58 Q-117 55 -132 57Z'
  let m=path(socket,ref(id+'socket'))
  m+=path('M-151 29 C-146 -111 -40 -174 48 -148 Q157 -117 167 -21 C144 111 42 110 -48 82 Q-151 56 -151 29Z','#663f66',0,ink,.12)
  m+=path('M-119 -36 C-63 -145 48 -148 118 -78 C44 -134 -51 -137 -119 -36Z','#271831')
  m+=path('M-82 -69 Q-6 -127 87 -88 Q-9 -116 -82 -69Z','#f1b8b2',0,ink,.39)
  m+=path('M-75 74 Q68 124 133 18 C92 104 3 107 -75 74Z','#382339',0,ink,.63)
  m+=path('M-86 74 Q49 113 115 38 Q66 110 -86 74Z','#cc949e',0,ink,.63)
  let iris=oval(irisX,irisY,48,49,ref(id+'iris'),1-.72*light)
  if(!small)iris+=place(path('M-42 -9 A43 44 0 0 1 32 -29 Q-14 -66 -42 -9','#706277',0,ink,.23*(1-light)),irisX,irisY)
  iris+=oval(irisX,irisY,19,19,ref(id+'halo'))
  iris+=place(path('M-9 -1 Q-9 -7 -2 -10 Q4 -11 10 -3 Q12 4 4 9 Q-2 12 -9 5Z','#090916')+oval(9,-10,3.8,3.3,'#fff8ee',.42+.58*light),irisX,irisY)
  m+=path(white,ref(id+'white'))+clip(eyeId,white,iris+path('M-142 42 Q-34 -126 129 -4 L151 -81 L-140 -136Z','#4a3046',0,ink,.11))
  // Separate inky wedges keep both corners sharp even in profile.
  m+=path('M-134 59 C-122 -39 -16 -128 94 -71 Q119 -58 140 -41 Q159 -27 185 -36 Q161 -12 136 -10 L127 -14 C41 -112 -96 -58 -129 59Z')
  m+=path('M-134 59 C-99 39 78 115 126 -26 L147 -27 C107 121 -79 53 -134 61Z')
  m+=path('M63 -73 Q111 -60 139 -85 Q132 -67 111 -59 Q143 -53 165 -65 Q161 -51 134 -45 L109 -38Z')
  m+=path('M132 -3 Q145 7 162 0 Q150 11 124 8ZM110 19 Q129 32 141 31 Q127 40 103 29ZM93 44 Q99 55 112 61 Q98 60 81 49Z',ink,0,ink,1-.56*light)
  if(!small) m+=path('M65 56 L81 78 L54 62Z M23 66 L37 82 L16 68Z M93 -62 Q113 -68 117 -90 Q107 -72 82 -72Z',ink,0,ink,1-.7*light)
  return place(m,x,y,s*w,h,slant)
}

function lip(c,x,y,width,h) {
  const t=c.talk, g=t*55, d=3+g, q=ss(28,80,c.a), l=-125+q*19, r=125+q*9, peak=26*q
  let m=path('M'+l+' 0 C-75 7 -51 -43 '+peak+' -26 C'+(peak+39)+' -41 81 -4 '+r+' -1 Q36 19 '+l+' 0Z','#51202b',2.8,'#401725')
  m+=path('M-101 0 Q-38 -34 '+peak+' -21 C48 -36 84 -6 109 0 Q-9 13 -101 0','#813435')
  m+=path('M-76 -10 Q-36 -34 -8 -23 Q-36 -29 -76 -10 M8 -24 Q35 -35 58 -19 Q36 -30 8 -24','#bc665c',0,ink,.63)
  m+=path('M'+l+' 0 C-79 9 -76 '+(48+g)+' '+peak+' '+(43+g)+' C79 '+(47+g)+' 88 10 '+r+' 0 L0 0Z',ref(c.id+'lip'),2.2,'#591e26')
  m+=path('M'+l+' -4 C-72 0 -55 '+(-3-t*5)+' '+peak+' -3 Q78 -1 '+r+' -5 Q'+(r+8)+' 0 '+r+' 4 C73 4 68 '+(d*1.35)+' '+peak+' '+(d+4)+' C-55 '+(d+3)+' -71 5 '+l+' 4 Q'+(l-5)+' 0 '+l+' -4Z')
  if(t>.12) m+=path('M-51 2 Q-6 -1 56 3 Q46 '+(4+10*t)+' 13 '+(3+11*t)+' Q-44 '+(5+11*t)+' -51 2','#f8ddc8',0,ink,ss(.12,.34,t))
  m+=place(path('M-43 21 Q-24 26 0 23 Q-21 31 -43 21M6 22 L24 19 Q19 24 6 22','#ea8e7c',0,ink,.42),peak,g)
  m+=place(path('M-31 16 L-26 20 L-25 16 M-12 17 Q-6 28 -4 17 M11 20 L14 16 L19 18','#e49b86',0,ink,.45),peak,g)
  return place(m,x,y,width,h,-1.3)
}

export function face(c) {
  const {id,sign,a,sp,cp,light,dir,small}=c, profile=ss(37,80,a), side=ss(0,76,a)
  const proj=(x,y,z)=>[x,y*cp+sp*z]
  const pts=outline.map((row,i)=>{
    const [x,y]=sample(a,row), chin=ss(18,23,i)*(1-ss(23,27,i))
    return proj(x,y,mix(18,306,chin)*(1-side)+48*side)
  })
  const edge=spline(pts,true,.98)
  const tone=(warm,cold)=>color(warm,cold,light)
  const defs=grad(id+'face',[[0,tone('#ebc4b8','#cfb1b4')],[.69,tone('#ddb4ac','#bc9fa7')],[1,tone('#b9828f','#867086')]],'cx="55%" cy="48%" r="68%"')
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
  const shade=c.floor?.55:.29+.2*light
  f+=path('M-422 -110 Q-302 -463 -2 -475 C-218 -478 -316 -283 -339 -176 Q-371 -63 -413 -31Z','#623553',0,ink,shade)
  f+=path('M197 -459 C308 -374 307 -252 389 -148 L433 -432Z','#4e2f4d',0,ink,shade)
  f+=path('M-359 122 Q-307 335 -130 458 Q-352 372 -359 122Z','#a45a6d',0,ink,.21)
  for(let s of [1,-1]){
    let far=s>0
    const e=sample(a,far?[[373,112,1],[336,89,0],[260,68,0],[149,78,0],[32,122,0]]:[[-371,113,1],[-344,101,1.1],[-124,83,1.2],[32,96,.86],[220,80,.1]])
    const tuck=ss(16,54,Math.abs(c.roll))*(1-side)
    ears+=place(path('M-32 -54 C16 -148 98 -108 79 -14 Q62 94 2 103 Q-41 109 -32 49Z','#c49194',10)+path('M-19 68 C68 124 99 -98 42 -87 Q4 -62 12 -40 Q68 -23 14 29Z',tone('#e6b5a8','#ac909f'))+path('M3 42 C42 24 62 -2 32 -31 Q13 -48 44 -67 C-4 -61 -5 -24 6 -13 Q36 4 3 42','#603b53',4),e[0]-s*tuck*23,e[1]*cp-72*sp,s*e[2]*(1-.29*tuck),e[2])
    let [x,y,w,h,slant]=sample(a,far?[[221,-44,1,1,0],[330,-44,.53,.98,-6],[377,-50,0,.8,-9],[334,-50,0,1,0],[260,-50,0,1,0]]:[[-221,-44,1,1,0],[-8,-43,1.03,1,1],[243,-47,.69,.94,4],[314,-50,.19,.9,6],[272,-50,0,.9,0]])
    const z=far?310*c.cy-200*c.sy:310*c.cy+200*c.sy
    y=y*cp+sp*z
    at[s*sign>0?'eyeR':'eyeL']=align([x,y])
    if(w<.015)continue
    f+=oval(x-24*s,y+155,193*w,127,ref(id+'blush'))
    f+=eye(c,s,x,y,w*(1+.067*light),cp*h*(1+.09*light+.043*ss(90,160,Math.abs(c.roll))),slant-s*sp*31)
    let [bx,by]=proj(x-107*s*w,-252,z+20)
    let brow=path('M-4 -2 C44 -28 176 -15 237 73 C169 6 54 12 0 3 Q-7 2 -4 -2Z','#21121d',3)
    if(!small)brow+=path('M5 -1 Q84 -19 159 14 Q69 -7 5 -1Z','#74423b')
    f+=place(brow,bx,by,s*w,cp,slant-s*sp*29)
  }
  const [nx,ny]=proj(442*c.sy,155,432*c.cy)
  const noseW=1-.58*profile
  f+=place(path('M-48 4 Q-21 4 9 -14 Q53 -33 32 5 Q6 27 -48 4','#7e465e',0,ink,.34)
    +path('M-41 2 Q-34 -10 -21 -6 Q-9 0 -18 6 Q-35 7 -41 2Z')
    +path('M16 4 Q18 -7 31 -9 L39 -1 Q29 7 16 4Z',ink,0,ink,1-profile)
    +path('M-39 -16 Q-16 -23 -6 -20 Q-25 -17 -39 -16','#ffdbc4',0,ink,.48),nx-12*profile,ny,noseW,1)
  if(a>12) f+=place(path('M-41 -158 Q-33 -119 -5 -71 C28 -22 15 -9 -18 -3 Q8 -15 4 -33 Q-40 -114 -41 -158Z','#69394b',0,ink,ss(12,65,a)*.84),nx,ny)
  const [mx,my]=proj(375*c.sy,277+7*c.talk,365*c.cy)
  at.mouth=align([mx,my+22*c.talk])
  f+=lip(c,mx-36*profile,my,1-.44*side+.056*ss(120,165,Math.abs(c.roll)),cp)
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
  else rim+=nib(pts.slice(12,25).map(([x,y,d,u,v],i)=>[x-u*9,y-v*9,10*Math.sin(i*Math.PI/12)]),'#ffdfc8',.8)
  const head=path(edge,ref(id+'face'),12)+clip(id+'skull',edge,f+rim)
  return {svg:'<defs>'+defs+'</defs>'+place(head,0,0,sign,1),ears:place(ears,0,0,sign,1),at}
}
