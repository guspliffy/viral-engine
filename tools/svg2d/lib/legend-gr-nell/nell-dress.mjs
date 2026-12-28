import {ink,n,xy,spline,ss,rad,mix,color,grad,ref,path,place,nib,oval,clip} from './ink.mjs'
import {add,rot as rotate} from './nell-rig.mjs'
import {knot} from './ribbon.mjs'
const seam='#49293b', fold='#70454c', shine='#d1857c', deep='#312232'
export function colours(r){
  const {o}=r, a=o.light?.a??0, side=(o.light?.from?.[0]??-1)<0?-1:1
  const id='nB'+[o.x,o.y,o.k,o.yaw||0,a].map(n).join('_').replaceAll('.','d')
  const tone=(x,y)=>color(x,y,a)
  const rim=tone('#ffcab0','#9fc6ff'),shade=tone('#b57c85','#7f6274')
  let defs=''
  const paint=(name,stops,attr='cx="44%" cy="28%" r="80%"')=>{
    defs+=grad(id+name,stops,attr)
    return ref(id+name)
  }
  const skin=paint('skin',[[0,tone('#edc3b4','#cbabac')],[.67,tone('#dfb2a7','#b99899')],[1,tone('#c59295','#957780')]])
  const rose=paint('rose',[[0,tone('#bd7877','#a9676a')],[.62,tone('#a9676a','#995c61')],[1,tone('#8a505c','#70454c')]])
  const roseDark=paint('red',[[0,'#a9676a'],[.76,'#804955'],[1,'#563346']])
  const skirt=paint('skirt',[[0,tone('#ba7473','#a06069')],[.56,tone('#a9676a','#8e5561')],[1,tone('#824951','#59374a')]],'cx="50%" cy="42%" r="70%"')
  return {...r,id,defs,rim,shade,skin,rose,roseDark,skirt,lightSide:side,big:o.k>=275,a}
}
// Map the seams drawn on each horizontal section onto the leaning trunk.
function project(fn){
  return d=>d.replace(/(-?[\d.]+) +(-?[\d.]+)/g,(_,x,y)=>xy(fn(+x,+y)))
}
export function blouse(c,on,showTie){
  if(c.bend)return bridge(c)
  if(c.lift)showTie=false
  const {sn,cs,body:B,turn:t,rose,skin,shade,lightSide,rim,at,tiltY,size}=c
  const b=project(B), u=1-t*t*.33
  const p=project((x,y)=>B(x*u+sn*ss(290,720,y)*(y<750?43:20),y))
  
  const bodice=c.pulling?'M-254 92 Q-502 53 -576 164 Q-706 330 -872 548 C-958 690 -888 838 -716 868 C-574 896 -474 900 -392 958 Q-318 1010 -262 1064 Q0 1109 154 1040 L179 834 C256 624 506 375 622 244 Q541 105 244 96Z':'M-263 113 Q-480 102 -531 240 C-530 372 -378 669 -342 818 L-253 1040 Q0 1109 253 1040 L342 818 C378 669 530 372 531 240 Q480 102 263 113Z'
  const bodiceArt=path(p(bodice),rose,12)
  let s=''
  for(const d of [-1,1]){
    const f=project((x,y)=>B(d*x*u+sn*ss(300,740,y)*42,y))
    s+=path(f('M507 265 Q403 670 267 1005 L222 1027 L287 772 L205 856 Q340 705 382 461 L413 545Z'),fold,0,ink,.88)
      +path(f('M342 660 Q308 880 227 1002 L195 1011 Q279 903 342 660 M177 1006 L226 809 L207 998Z'),seam)
      +path(f('M355 610 Q318 764 191 797 Q298 789 355 610Z'),fold)
      +path(f('M414 191 Q534 269 351 595 Q449 309 414 191'),d===lightSide?rim:shine,0,ink,.49)
    s+=path(f('M438 395 Q350 841 178 995 Q268 886 337 646 L298 726 Q395 559 438 395 M354 628 Q310 908 230 1002 Q283 876 354 628'),seam,0,ink,.85)
      +path(f('M366 593 Q325 766 234 883 Q341 771 366 593 M260 788 Q223 866 192 971 Q234 884 260 788'),shine,0,ink,.72)
    if(c.big)s+=path(f('M181 961 Q218 910 256 804 Q238 918 181 961 M244 692 Q332 631 348 564 Q339 632 244 692'),shine,0,ink,.6)
  }
  // The convex edge of the bust in profile.
  if(t>.42){
    const d=Math.sign(sn), f=project((x,y)=>B(d*x,y))
    const contour='M342 287 C316 422 488 505 420 669 Q398 743 315 808 L235 1010'
    s+=path(f(contour+' L150 991 L174 393Z'),rose,0,ink,ss(.42,.75,t))+path(f(contour),'none',11,ink,ss(.55,.88,t))
      +path(f('M430 580 Q427 737 259 783 L240 961 L318 794 Q436 703 430 580'),seam,0,ink,t*.65)
  }
  if(cs>0&&!c.pulling)s+=path(p('M-373 607 Q-258 787 -36 714 Q-6 731 11 739 Q196 801 363 602 Q271 816 134 811 Q45 813 -13 780 Q-256 852 -373 607'),seam,0,ink,.48*cs)
    +path(p('M-344 684 Q-204 815 -52 753 Q-252 852 -344 684 M45 770 Q224 800 328 673 Q223 824 45 770'),fold)
  if(c.rise>0){
    // Cool occlusion beneath the bust, caught in the gather at the belt.
    s+=path(p('M-409 634 Q-164 948 304 927 L247 1007 Q-35 1040 -256 1000Z'),'#40263a',0,ink,.76*c.rise)
      +path(p('M-314 798 Q-114 970 203 957 Q-103 981 -251 912Z'),deep,0,ink,c.rise)
  }
  if(c.pulling){
    // Seen without the head in front of it: the bust hangs forward, its underside in shadow, the cloth gathered into the belt.
    s+=path(p('M-905 640 C-930 800 -850 850 -700 872 C-560 896 -470 896 -385 965 L-262 1064 L-120 1062 Q-300 900 -462 846 C-640 800 -820 800 -905 640Z'),'#4a2c40',0,ink,.82)
      +path(p('M-262 1052 Q-400 880 -610 800 Q-420 850 -262 1052 M-190 1058 Q-300 800 -520 640 Q-300 760 -190 1058 M-120 1056 Q-170 860 -330 700 Q-140 830 -120 1056'),seam)
      +path(p('M-700 420 Q-770 560 -735 690 Q-690 560 -700 420'),fold,0,ink,.8)
    s+=path(p('M-557 191 Q-612 364 -472 532 Q-648 365 -557 191 M-565 326 Q-532 510 -365 650 Q-530 552 -565 326'),seam)
  }
  // The cloth stretched between her side and the raised sleeve lies in shadow and ends high under the arm.
  let gusset=''
  if(c.hug&&c.lean){
    const fill='M-573 251 Q-461 147 -333 252 L-292 700 Q-428 548 -676 668 Q-662 440 -573 251Z'
    gusset=path(b(fill),'#7d4b58',10,ink,c.lean)+path(b('M-470 260 Q-452 420 -520 590 Q-498 420 -470 260 M-392 270 Q-352 430 -372 590 Q-372 420 -392 270'),seam,0,ink,c.lean)
  }
  s=gusset+bodiceArt+(c.pulling?clip(c.id+'bodice',p(bodice),s):s)
  const placket=v=>c.pulling?
    [c.neck[0]+187+(v-580)*.215+ss(930,1100,v)*95,mix(c.neck[1],c.waist[1],v/1080)]:
    B(sn*(195+148*Math.sin((v-315)*.0046))+70*cs-2*c.rise,v)
  if(cs>.13){
    const pts=[432,519,633,761,872,1020].map(placket)
    s+=path(spline(pts),'none',8,seam,ss(0,.27,cs))
    for(const y of c.pulling?[582,764,945]:[452+77*c.rise,674+11*c.rise,891-40*c.rise]){
      const [x,v]=placket(y)
      const sx=(.52+.48*cs)*size*(1-.25*c.rise)
      const btn=oval(0,9,48,49,seam)+oval(0,0,43,42,ink)+oval(-6,-8,32,31,'#151222')+path('M-31 -5 Q-17 -43 21 -27 Q-13 -32 -31 -5','#656079')
      s+=place(btn,x-57*cs*size,v,sx,size*(1-.25*c.rise),tiltY/rad)
    }
  }else if(cs<-.15)s+=path(spline([260,522,740,1010].map(v=>B(-sn*229,v))),'none',7,seam,.77)
  const round=project((x,y)=>B(x*(1-.29*t)+sn*96*ss(90,401,y)-c.rise*44*ss(90,410,y),y))
  const low=cs>0?371+78*c.rise:318
  const collar=c.pulling?'M-498 117 Q-391 59 -229 89 L228 89 Q441 58 509 144 C315 316 271 554 -140 532 Q-519 497 -498 117Z':'M-468 143 Q-396 102 -229 89 L228 89 Q392 104 468 143 C412 217 368 '+(low-35)+' 132 '+low+' Q34 '+(low+29)+' 0 '+(low-27)+' Q-29 '+(low+24)+' -129 '+low+' C-365 '+(low-36)+' -400 230 -468 143Z'
  s+=path(round(collar),'#ac686c',11)
    +path(round('M-450 145 Q-346 252 3 322 Q-268 307 -450 145 M451 144 Q382 258 26 321 Q299 302 451 144'),fold)
    +path(round('M-442 163 Q-329 336 -182 372 Q-320 329 -442 163 M442 160 Q329 334 182 369 Q320 330 442 160'),shine)
  if(c.lift){
    // Plain back neckline, cut in one piece with the bodice.
    s=path(b('M-425 181 Q-478 441 -413 603 C-352 766 -294 886 -249 1040 Q0 1090 249 1040 C294 886 352 766 413 603 Q478 441 425 181 Q-2 282 -425 181Z'),rose,11)
    for(const d of [-1,1]){
      const f=project((x,y)=>B(d*x,y))
      s+=path(f('M409 183 C495 297 345 748 169 1014 Q354 592 409 183 M329 563 Q263 787 110 1009 Q225 763 329 563'),fold)
        +path(f('M408 186 C478 319 362 656 178 1007 M330 565 L111 1004'),'none',7,seam)
        +path(f('M415 262 Q440 516 287 774 Q408 482 415 262'),shine)
    }
  }
  const rot=Math.atan(tiltY)/rad, tilt=c.hug?10*c.lean:c.pulling?-5:sn*10+rot*.33-7*c.rise, rx=c.walk?.83:c.hug?.84:c.lift?.93:c.pulling?.953:size*(1-.11*t-.17*c.rise)
  const lip=x=>xy(add(c.neck,rotate([x*rx,0],tilt*rad)))
  const throat='M'+lip(-184)+round(c.lift?' C-147 149 -183 182 -425 181 Q-15 394 425 181 C183 182 147 149 ':c.pulling?' Q-193 62 -242 79 L-443 126 C-500 280 -252 456 -93 450 C140 450 175 329 462 135 L242 79 Q184 61 ':' Q-193 62 -242 79 L-446 135 Q-284 236 0 328 Q291 238 444 135 L242 79 Q184 61 ')+lip(184)+'Z'
  s+=path(throat,skin,10)
  if(c.lift)s+=path(round('M-145 12 Q-105 159 -251 178 Q-30 131 149 175 Q121 100 145 12 Q-6 68 -145 12'),'#976e81',0,ink,.44)
    +path(round('M141 26 Q138 168 370 184 L308 203 Q119 172 141 26'),rim)
  else {
    const accents=path(round('M-319 175 Q-191 231 -87 214 Q-190 209 -319 175 M294 171 Q151 218 74 203 Q158 246 294 171'),shade)
      +path(round('M-178 9 Q-130 78 141 66 Q-39 108 -180 61Z'),shade,0,ink,.63)
      +path(round(lightSide<0?'M-185 26 Q-200 79 -421 138 L-327 166 Q-336 146 -217 106Z':'M185 26 Q200 79 421 138 L327 166 Q336 146 217 106Z'),rim)
    s+=c.hug||c.walk?clip(c.id+'throatEdge',throat,accents):accents
  }
  if(on){
    const extend=.18*ss(.8,1,t)
    if(extend){
      const throat=project((x,y)=>B(x+sn*64*ss(30,-410,y),y*(1+extend*2.7)))
      s+=path(throat('M-187 39 Q-184 -202 -152 -385 L152 -385 Q154 -137 188 17'),skin,10)
        +path(throat('M-165 -304 L153 -304 L163 -145 Q-2 -178 -174 -61Z'),'#654761')
    }else s+=path(b('M-188 15 L-152 -396 L152 -396 L188 15 Q13 161 -188 15Z'),skin,10)
      +path(b('M-178 -299 L170 -299 L182 13 Q-29 122 -184 17Z'),'#654761')
  }else{
    s+=place(oval(0,0,198,66,ink)+oval(0,-2,192,60,'#edc0b5')+oval(0,0,184,54,'#681f30')+oval(0,-2,179,49,'#05040b')
      +path('M-185 -4 Q-185 -73 46 -57 Q-161 -65 -185 -4',rim),...c.neck,rx,size*(1-.19*c.rise),tilt)
  }
  let bow=''
  if(showTie){
    if(on&&t>.8){
      const d=Math.sign(sn)
      const band=path('M-196 18 Q-143 56 194 127 L201 188 Q-96 132 -196 83Z','#173536',11)
        +path('M-178 36 Q-54 95 189 138 L189 154 Q-96 99 -178 36','#47735b')
      s+=place(band,c.neck[0],c.neck[1]-112,d,1)
      const tails=path('M-16 6 Q-9 129 84 310 L96 269 L122 284 Q51 129 12 3Z M-18 17 Q-49 167 10 268 L38 232 L59 245 Q21 140 10 23Z','#245348',10)
      bow=place(tails+knot(c,false),...B(d*196,48),d*.69,1,-d*23)
      return {s,bow}
    }
    const band=project((x,y)=>B(x*(1-.1*c.rise)+(sn*184-62*c.rise)*ss(18,193,y),y))
    s+=path(band('M-189 24 Q-212 117 0 178 Q198 118 188 28 C249 132 140 198 0 222 C-126 201 -248 126 -189 24Z'),'#133034',11)
      +path(band('M-186 56 Q-163 142 0 186 Q-161 168 -186 56 M195 60 Q172 138 31 182 Q185 171 195 60'),'#437358')
    if(cs>0){
      const tail=path('M-8 7 Q48 111 53 234 L87 201 L123 220 Q105 92 19 -3Z','#265449',10)
        +path('M11 20 Q73 95 59 213 Q50 94 11 20','#11272a')
      bow=place(tail+(on||c.walk?place(tail,0,0,-1,1):'')+knot(c,false),...at.collar,size*(1-.35*t)*.86,size*.89,rot)
    }
  }
  return {s,bow}
}
// The back rises behind the ribcage as the front turns under. Corresponding
// Bezier handles stay attached to the same seam throughout the turn.
function bridge(c){
  const {b,rose,skin,shade,rim}=c, arch=Math.sin(Math.PI*b)
  // The middle pose faces the camera. Its rounded seams need depth
  // even where the upright and inverted projections cancel out.
  const curve=(a,z,arc=0,mid)=>{
    const digits=/-?[\d.]+/g, end=z.match(digits)
    const target=mid?.match(digits)
    let i=0
    return a.replace(digits,x=>{
      const j=i++, y=mix(+x,+end[j],b)
      return n(target?y+(+target[j]-mix(+x,+end[j],.5))*arch:y+(j%2?arc*arch:0))
    })
  }
  const loin=curve('M-246 1056 Q-507 690 -526 260 Q-471 126 -321 128 Q-15 148 343 126 Q469 153 526 260 Q476 680 246 1056 Q0 1101 -246 1056Z',
    'M-1256 -557 Q-1299 -952 -1008 -1091 Q-842 -1210 -622 -1115 Q-365 -1194 235 -1128 Q665 -1119 786 -630 Q507 -367 93 -220 Q-676 -142 -1256 -557Z',-240)
  let art=path(loin,rose,13)
  const ridges=[
    'M-982 -1081 Q-648 -1002 -750 -551 Q-691 -971 -982 -1081',
    'M-764 -1110 Q-429 -953 -513 -605 Q-356 -950 -764 -1110',
    'M-581 -1113 Q-347 -1082 -231 -769 Q-324 -1109 -581 -1113',
    'M-278 -1141 Q-121 -1042 -118 -768 Q-89 -1063 -278 -1141',
    'M-65 -1150 Q26 -1033 -12 -740 Q86 -1029 -65 -1150',
    'M144 -1117 Q193 -1038 75 -715 Q251 -1036 144 -1117',
    'M412 -1044 Q318 -894 86 -710 Q212 -854 412 -1044']
  const pleats=ridges.map(d=>path(d,fold,0,ink,ss(.03,.52,b))+path(d.split(' Q')[0]+' Q'+d.split(' Q')[1],'none',7,seam,ss(.09,.6,b))).join('')
  art+=clip(c.id+'arch',loin,place(pleats,0,1260*(1-b)-240*arch,.58+.42*b,1))
  const chest=curve('M-498 249 C-342 147 302 145 499 249 Q460 621 247 1038 Q0 1082 -247 1038 Q-466 670 -498 249Z',
    'M-980 -362 C-452 -895 -95 -952 295 -635 Q508 -449 468 55 Q-426 -95 -723 -174 Q-873 -236 -980 -362Z',0,
    'M-793 -184 C-577 -571 237 -591 506 -256 Q627 -10 417 361 Q-112 538 -537 286 Q-795 92 -793 -184Z')
  art+=path(chest,rose,12)
  for(const d of [-1,1]){
    const crease=curve('M414 318 Q401 645 198 1015 L282 803 Q324 753 414 318',
      d>0?'M353 -419 Q405 -11 459 29 L406 -169 Q418 -195 353 -419':
        'M963 -362 Q793 -363 560 -572 L703 -406 Q795 -333 963 -362',-120)
    art+=place(path(crease,fold)+path(crease.split(' L')[0],'none',7,seam),0,0,d,1)
  }
  const placket=curve('M66 331 Q74 727 60 1050','M-65 -784 Q-65 -492 -53 -180',-88)
  art+=path(placket,'none',9,seam)
  for(let i=0;i<3;i++){
    const x=mix(7,21+i*12,b), y=mix(445+i*222,-703+i*173,b)-88*arch
    art+=place(oval(0,6,46,46,seam)+oval(0,0,43,42,ink)+oval(-2,-4,30,30,'#171423')+
      path('M-26 -9 Q-13 -37 18 -25 Q-9 -30 -26 -9','#594051'),x,y)
  }
  const flap=curve('M-485 151 Q-307 87 -167 102 Q3 132 183 94 Q346 97 484 151 Q272 384 132 378 Q42 380 0 339 Q-51 395 -167 373 Q-375 330 -485 151Z',
    'M-968 -355 Q-888 -268 -753 -315 Q-423 -527 -203 -412 Q35 -285 216 -244 Q408 -190 463 51 Q323 -58 47 -9 Q-202 95 -684 -155 Q-868 -208 -968 -355Z',0,
    'M-728 -186 Q-587 -248 -310 -191 Q-121 -183 179 -202 Q366 -234 469 -153 Q476 61 306 132 Q145 188 0 174 Q-183 237 -400 117 Q-637 22 -728 -186Z')
  art+=path(flap,rose,12)
  const inside=curve('M-419 138 Q-117 121 35 191 Q227 151 410 136 Q91 370 -419 138Z',
    'M-696 -188 Q-466 -348 -140 -211 Q21 -161 316 -53 Q40 142 -696 -188Z')
  art+=path(inside,'#5e3d52',11,ink,ss(.67,.96,b))
  const throat=curve('M-174 0 Q-172 92 -422 140 Q-181 266 0 308 Q232 233 422 140 Q198 100 174 0Z',
    'M-236 0 Q-251 -56 -290 -91 Q-185 -230 6 -160 Q154 -93 273 -65 Q244 -44 236 0Z',0,
    'M-207 0 Q-225 -80 -351 -118 Q-339 175 0 202 Q333 172 357 -118 Q220 -83 207 0Z')
  art+=path(throat,skin,11)
  const rx=mix(178,241,b), ry=mix(55,113,b)+60*arch
  art+=oval(0,0,rx+37,ry+29,skin,arch)
  art+=oval(0,1,rx+7,ry+8,ink)+oval(0,0,rx,ry,'#e1aea6')+
    oval(0,2,rx-12,ry-10,'#672634')+oval(0,3,rx-16,ry-15,'#07060e')
  return {s:place(art,...c.neck),bow:''}
}

function receding(c){
  const {b,waist}=c, seamY=c.neck[1]+1060-1360*b-238*Math.sin(Math.PI*b), top=seamY-127
  const f=(u,t)=>[waist[0]+u*(260+705*(1-(1-t)**1.68)),top*(1-t)]
  const edge=[0,.18,.4,.7,1]
  const shape=spline(edge.map(t=>f(-1,t)))+' Q-70 27 '+xy(f(1,1))+
    spline(edge.slice().reverse().map(t=>f(1,t))).replace('M','L')+'Z'
  let s=path(shape,c.skirt,13)
  for(let j=-4;j<=4;j++){
    const line=edge.map(t=>f(j/4.75,t))
    s+=nib(line.map(([x,y],i)=>[x,y,8+i*12]),fold)+path(spline(line),'none',9,deep)
  }
  return s+path(shape,'#0e0919',0,ink,.12+.81*ss(0,.92,b))
    +place(path('M-268 -84 Q0 -53 268 -84 L268 50 Q0 92 -268 50Z',c.rose,11,ink,1-ss(.03,.24,b)),waist[0],seamY)
}
function belt(c){
  const {body:B,turn,rose,lightSide,rim}=c
  if(c.pulling){
    return place(path('M-350 -4 Q-58 17 330 -98 L340 -4 Q5 96 -334 71Z',rose,12)
      +path('M-340 8 Q-154 59 296 -76 Q-78 83 -330 61Z',fold),...c.waist)
  }
  const f=project((x,y)=>B(x*(1-.13*turn),y))
  return path(f('M-257 995 Q-25 1026 257 995 L257 1125 Q31 1162 -257 1125Z'),rose,12)
    +path(f('M-251 1045 Q-213 1116 165 1102 L251 1006 L251 1121 Q-23 1154 -251 1120Z'),fold,0,ink,.5)
    +path(f(lightSide>0?'M251 1006 Q227 1055 249 1118 L235 1119 Q210 1058 251 1006Z':'M-251 1006 Q-227 1055 -249 1118 L-235 1119 Q-210 1058 -251 1006Z'),rim,0,ink,.67)
}
function foot(c,d){
  const {skin,rim,shade,sn,cs}=c, side=sn*d, t=Math.abs(side)
  const back=cs<0, front=d*(back?-1:1), fwd=sn<0?-1:1
  // Each contour runs from one calf edge round the heel and sole to
  // the other calf edge. Interpolate corresponding landmarks as she turns.
  const facing=back?
    [[-201,-1680],[-104,-827],[-77,-471],[-98,-297],[-90,-217],[-106,-79],[3,-14],[102,-61],[107,-153],[94,-214],[114,-290],[89,-545],[218,-1222],[225,-1680]]:
    [[-193,-1680],[-106,-851],[-74,-447],[-86,-213],[-96,-69],[-61,-11],[13,-16],[86,-19],[156,-35],[196,-77],[139,-190],[78,-469],[229,-1216],[231,-1680]]
  const profile=[[-182,-1680],[-151,-937],[-84,-435],[-110,-193],[-117,-87],[-69,-26],[91,-42],[244,-33],[444,-30],[492,-75],[353,-158],[119,-392],[217,-1230],[196,-1680]]
  const mirror=front===fwd?1:-1
  const sidePts=mirror===1?profile:[...profile].reverse()
  const pts=facing.map(([x,y],i)=>[mix(x*front,sidePts[i][0]*fwd,t*t),mix(y,sidePts[i][1],t*t)])
  const shape=spline(pts,false,.9)+'Z'
  const bright=c.lightSide===front?pts.slice(8,14).reverse():pts.slice(0,6)
  const shadow=path('M-410 -1880 H420 V-1195 Q0 -1111 -410 -1195Z',back?'#49344c':'#47314e',0,ink,.78)
    +nib(bright.map(([x,y],i)=>[x-c.lightSide*9,y,[18,40,36,22,17,0][i]]),rim)

  let toes=''
  if(!back){
    toes=place(path('M-95 -55 Q-94 4 -46 2 Q-13 6 3 -22 Q32 9 62 -18 Q87 0 119 -26 Q154 -17 168 -45 Q192 -40 196 -79 L178 -103 L-80 -125Z',skin)
      +path('M-96 -57 Q-102 5 -46 7 Q-13 10 3 -16 Q34 17 64 -11 Q95 5 120 -20 Q151 -12 168 -39 Q199 -34 200 -80 L191 -83 Q187 -43 171 -49 Q170 -81 151 -106 L163 -45 Q148 -25 124 -31 Q126 -73 102 -116 Q115 -57 112 -29 Q91 -7 68 -22 Q68 -85 53 -116 L56 -22 Q32 -3 9 -26 Q8 -87 28 -126 Q-7 -94 -5 -24 Q-24 0 -52 -6 Q-92 -9 -96 -57',ink),fwd*355*t*t,0,front*(1-.59*t*t),1-.42*t*t)
  }else toes=place(path('M-83 -621 Q-30 -331 -51 -238 Q-83 -179 -88 -123 Q-36 -216 -16 -201 Q-20 -352 -83 -621 M66 -508 Q40 -308 90 -255 Q78 -300 66 -508',shade)
    +path('M-87 -145 Q-67 -14 89 -104 Q-10 48 -87 -145 M-17 -261 Q17 -202 68 -219 Q22 -192 -17 -261',shade,0,ink,.69)
    +path('M-12 -486 Q28 -228 20 -250 Q-7 -322 -12 -486',rim),0,0,front,1)
  if(t>.5)toes=place(path('M341 -136 Q383 -117 421 -104 Q394 -118 372 -116 M405 -121 Q440 -102 448 -75 Q410 -118 405 -121',ink),0,0,fwd*t*t,1)
  return place(path(shape,skin,13)+clip(c.id+'leg'+d,shape,shadow)+toes,d*134*cs,side*27*(1-ss(.7,1,t)),1,1)
}
function walkingLeg(c,d){
  const {toe,ankle,knee,depth,lift}=c.legs[d<0?'R':'L']
  const {skin,rim,shade}=c
  const [x,y]=toe, a=(ankle[0]-x)*d, h=ankle[1]-y
  const k=(knee[0]-x)*d, v=knee[1]-y
  const p=(u,w)=>xy([u,w])
  const m=mix(a,k,.55)+depth*64
  const calf='M'+p(k-178,v-380)+' C'+p(k-215,v+420)+' '+p(a-48,h-341)+' '+p(a-81,h)+
    ' Q'+p(a-110,h+67)+' -102 -62 Q-80 23 71 -16 Q177 -17 174 -81 C156 -149 '+p(a+72,h+124)+' '+p(a+78,h)+
    ' C'+p(a+92,h-315)+' '+p(m+218,v+378)+' '+p(k+177,v-380)+'Z'
  const toes='M-102 -68 Q-105 1 -59 0 Q-28 4 -14 -19 Q21 7 45 -16 Q73 4 95 -22 Q130 -10 137 -36 Q172 -28 174 -81'
  let s=path(calf,skin,12)+path(toes+' L140 -121 L-88 -122Z',skin)+path(toes,'none',12)
    +path('M-19 -16 Q-23 -65 -5 -104 L-11 -15 M40 -15 Q39 -73 46 -103 L51 -15 M89 -20 L81 -105 Q98 -72 100 -20 M131 -31 L119 -103 Q141 -59 141 -31',ink)
  s+=clip(c.id+'calf'+d,calf,
    path('M-520 -2350H552V'+n(-1460-y)+' Q-44 '+n(-1200-y)+' -520 '+n(-1410-y)+'Z','#38223e',0,ink,.56)
    +path('M'+p(k+164,v-157)+' Q'+p(m+186,v+512)+' '+p(a+54,h)+' Q'+p(m+122,v+448)+' '+p(k+164,v-157),d>0?rim:shade)
    +path('M'+p(a-81,h-190)+' Q'+p(a-21,h+92)+' -102 -65 Q'+p(a-112,h)+' '+p(a-81,h-190),d<0?rim:shade)
    +path(calf,'#35203b',0,ink,.49*depth+.1*lift))
  return place(s,x,y,d*(1-.18*depth),1)
}
function standing(c){
  const {angle,waist,skirt,lightSide,rim}=c, y=waist[1]
  const width=c.hug?mix(1830,1400,c.lean):c.walk?932:c.lift?936:c.sink?mix(1042,1330,ss(.35,1,c.sink)):1042
  const centre=c.hug?mix(-475,-540,c.lean):c.lift?-44:0
  const bottom=c.hug?mix(-1570,-1230,c.lean):c.lift?-1415:c.walk?-1510:c.sink?mix(-1440,-95,ss(0,.92,c.sink)):-1440
  const drape=(a,t)=>{
    const x=Math.sin(a), z=Math.cos(a), wave=Math.cos(26*(a-angle-.08))
    const root=c.hug?272:c.lift?281:247
    const w=root+(width-root)*(1-(1-t)**(c.hug?2.16:c.lift?1.97:c.sink?mix(1.49,1.9,c.sink):1.49))
    const step=c.walk?Math.sin(c.phase-.77)*57*t*t:0
    // Bent over him, the cloth breaks into two soft folds at the outline.
    const broken=c.hug?x**9*Math.sin(t*(x<0?14.5:12)+(x<0?.6:1.4))*58*ss(.12,.4,t)*ss(1.04,.86,t):0
    return [waist[0]+broken+x*w*(1-.09*c.turn)+c.sway*t*t+centre*(c.hug?1-(1-t)**2:t*t)+step,
      y+18+(bottom-y)*t+(.54+.46*z)*t*(63*z+wave*13)
      +t*t*(c.walk?x*47*Math.cos(c.phase-.48):c.hug?112*z-92*x:0)]
  }
  let s=''
  if(c.walk)for(const d of Math.cos(c.phase)>0?[1,-1]:[-1,1])s+=walkingLeg(c,d)
  else if(!c.hug&&!(c.sink>.8))for(const d of c.sn>0?[1,-1]:[-1,1])
    s+=c.lift?place(foot(c,d),-1+d*19,12):foot(c,d)
  const hem=Array.from({length:53},(_,i)=>drape((i/52-.5)*Math.PI,1))
  const down=c.hug?[0,.1,.2,.3,.4,.5,.6,.7,.8,.9]:[0,.17,.37,.68]
  const edge=[...hem,...[...down].reverse().map(t=>drape(Math.PI/2,t)),...down.map(t=>drape(-Math.PI/2,t))]
  const shape=spline(edge,true,.86)
  const lining='M'+xy(hem[0])+' Q'+xy([centre+c.sway,bottom+307])+' '+xy(hem.at(-1))+' L'+xy([centre+c.sway,bottom-380])+'Z'
  s+=path(lining,deep,12)
  let cloth=''
  for(let i=0;i<26;i++){
    const a=angle+i*Math.PI/13+.08
    if(Math.cos(a)<=0)continue
    const f=(t,j=0)=>drape(a+j,t)
    const line=[0,.21,.56,.81,1].map(t=>f(t))
    const z=Math.cos(a), w=ss(0,.27,z)
    const edge=line.map(([x,v],j)=>[x-z*[3,17,29,44,65][j],v])
    cloth+=path(spline(line)+'L'+spline(edge.reverse()).slice(1)+'Z',z<.6?'#502d40':'#704050')
      +path(spline(line),'none',9*w,deep)
      +nib(line.map(([x,v],j)=>[x+z*[1,11,15,20,19][j],v,[0,8,13,16,3][j]*w]),shine,.63)
  }
  const edgeAt=t=>drape(lightSide*Math.PI/2,t)
  for(const [a,b,width] of [[.055,.425,31],[.423,.763,33],[.761,1,39]]){
    const points=[0,.26,.7,1].map((u,i)=>{
      const p=edgeAt(mix(a,b,u)), w=[0,width*.86,width,b===1?27:0][i]
      return [...add(p,[-lightSide*(w*.44+3),0]),w]
    })
    cloth+=nib(points,rim,.8)
  }
  return s+path(shape,skirt,13)+clip(c.id+'folds',shape,cloth)+belt(c)
}
// In the chair shot the train recedes behind the chair arm. The waist,
// knees and hem stay in this plane throughout both tugs.
function chairSkirt(c){
  const outline='M-319 31 C-530 343 -481 827 -528 1498 Q-543 1970 -513 2971 Q302 3228 1320 2907 C1216 1601 813 371 332 -41Z'
  let folds=path('M-325 53 Q-536 559 -527 1802 L-512 2972 Q-480 411 -161 38Z','#503143')
  for(let i=0;i<10;i++){
    const u=i/9,x=-289+601*u
    const l=[[x,30-60*u],[x-132+u*305,438],[x-196+u*594,1103],[x-195+u*894,1998],[x-208+u*1274,3144]]
    folds+=nib(l.map(([x,y],j)=>[x-j*6,y,[4,34,52,63,88][j]]),fold)
      +path(spline(l),'none',11,deep)
      +nib(l.map(([x,y],j)=>[x+14,y,[0,14,18,24,0][j]]),shine,.45)
  }
  return place(path(outline,c.skirt,14)+clip(c.id+'chair',outline,folds),...c.waist)+belt(c)
}

// Each row describes the same folds in projection. The rear hem rides
// higher over the soles, the profile runs out over the bent knees.
const apron=[
  [-244,20],[-523,437],[-873,1052],[-1033,1568],[-1091,1870],[-986,1932],
  [-754,1925],[-546,1959],[-289,1984],[0,2002],[289,1984],[546,1959],
  [754,1925],[986,1932],[1091,1870],[1033,1568],[873,1052],[523,437],[244,20]]
const train=[
  [-244,20],[-694,440],[-980,959],[-1108,1515],[-1134,1810],[-1050,1878],
  [-798,1843],[-582,1658],[-315,1430],[0,1560],[315,1430],[582,1658],
  [798,1843],[1050,1878],[1134,1810],[1108,1515],[980,959],[694,440],[244,20]]
const profile=[
  [-239,20],[-581,441],[-704,988],[-522,1450],[-781,1620],[-821,1816],
  [-672,1857],[-651,1939],[-385,1921],[33,2001],[510,1984],[980,1904],
  [1288,1841],[1337,1758],[1604,1684],[1518,1272],[1315,936],[491,407],[235,20]]
function seated(c){
  if(c.pulling)return chairSkirt(c)
  const {sn,cs,turn:t,waist,skirt,rim,skin,shade}=c
  const d=sn<0?-1:1, h=-waist[1]/2000, rear=ss(.07,-.82,cs)
  const side=ss(.035,.951,t)*(1-.84*ss(0,-.83,cs)), back=cs<0
  const point=([x,y])=>[x+c.sway*d*ss(0,1850,y),y*h]
  const projectPoint=(a,b)=>point([mix(a[0],b[0],side),mix(a[1],b[1],side)])
  const edge=(back?train:apron).map((p,i)=>projectPoint(p,profile[i]))
  const outline=spline(edge,false,.89)+'Z'
  let s=''
  // A foreshortened instep connects the high heel to the shin. The
  // toes fold under, leaving the ball and heel visible from behind.
  for(const foot of [1,-1]){
    const near=foot<0
    const x=mix(foot*298,near?-812:-485,side)
    const y=mix(1615-287*(1-rear),near?1505:1340,side)
    const turn=near?side:0
    const sole=path('M-115 -70 C-131 -161 -95 -237 -16 -239 Q69 -243 99 -169 C122 -96 71 -16 74 68 C78 142 154 200 147 281 Q140 355 96 365 C34 392 -75 386 -120 334 C-155 286 -145 218 -126 160 Q-87 53 -115 -70Z',skin,13)
      +path('M-109 -110 C-98 -24 -34 -19 13 -46 C-35 42 -35 112 31 162 Q-22 136 -70 177 Q-112 203 -131 251 C-127 171 -74 83 -109 -110 M-131 292 Q-42 359 139 283 Q109 389 -21 369 Q-111 355 -131 292',shade,0,ink,.76)
      +path('M-110 -139 Q-70 -280 47 -200 Q-53 -235 -110 -139 M-132 255 Q-113 163 -22 172 Q-95 186 -132 255 M64 90 Q158 230 130 272 Q139 208 64 90',rim)
      +path('M-64 -51 Q-3 -17 40 -66 Q10 -9 -64 -51 M-82 182 Q-43 139 24 171 Q-43 151 -82 182 M-111 306 Q-55 342 52 307 Q-31 352 -111 306 M-63 116 Q-59 83 -38 53 Q-51 88 -63 116',fold)
    if(near&&side>0)s+=path(spline([[48,-114],[169,-105],[438,-76],[397,162],[37,127],[-22,36]].map(([u,v])=>[x+u*side,(y+v)*h]),true),skin,12)
    s+=place(sole,x,y*h,(near?1:-1)*(1-.25*turn),h,turn*25+foot*5*rear)
  }
  // Following the same seams from the belt to the floor avoids a
  // second set showing through as the skirt turns away.
  const pleats=[
    [[-211,38],[-504,406],[-648,954],[-594,1305],[-481,1488]],
    [[-162,40],[-386,450],[-489,883],[-377,1254],[-227,1375]],
    [[-100,40],[-301,453],[-283,913],[-139,1154],[40,1270]],
    [[-41,42],[-168,539],[11,970],[329,1429],[388,2015]],
    [[9,40],[-26,608],[315,1026],[638,1484],[739,1988]],
    [[55,38],[109,625],[613,981],[976,1401],[1086,1915]],
    [[100,36],[242,609],[914,958],[1215,1348],[1360,1810]],
    [[145,34],[339,531],[1074,934],[1371,1288],[1513,1739]],
    [[188,32],[432,433],[1169,904],[1464,1288],[1589,1700]],
    [[217,30],[479,408],[1237,897],[1501,1277],[1623,1698]]]
  let cloth=''
  for(let i=0;i<pleats.length;i++){
    const u=(i-4.5)/5.05, dir=i<5?-1:1
    const line=pleats[i].map((p,j)=>{
      const v=[0,.225,.48,.765,1][j]
      const w=247+(back?910:849)*(1-(1-v)**1.44)
      return projectPoint([u*w,22+2005*v],p)
    })
    const width=j=>[1,29,53,62,81][j]*(1-.47*side+(i<3||i>6?.24:0))*(i<3&&j===4?1-side:1)
    const dark=line.map(([x,y],j)=>[x+dir*width(j),y])
    cloth+=path(spline(line)+'L'+spline(dark.reverse()).slice(1)+'Z',i<3||i>6?'#5c3546':fold)
      +path(spline(line),'none',10,seam)
      +nib(line.map(([x,y],j)=>[x-dir*16,y,[0,11,16,19,1][j]]),shine,.68)
  }
  if(side>0){
    // Short, nested folds turn back over the heel. They grow out
    // of the hem itself as the knee comes into view.
    const tuck=(points,w,col)=>nib(points.map(([x,y],i)=>{
      const v=mix(1930-145*rear,y,side)
      return [...point([mix(-610,x,side),v]),w[i]*side]
    }),col)
    cloth+=tuck([[-827,1825],[-658,1594],[-368,1460],[-148,1351]],[38,92,55,0],fold)
      +tuck([[-665,1903],[-530,1657],[-277,1446],[78,1276]],[22,76,51,0],seam)
      +tuck([[-436,1920],[-311,1650],[-72,1461],[207,1357]],[32,86,57,0],fold)
      +tuck([[-789,1848],[-616,1631],[-429,1511],[-164,1396]],[0,29,16,0],shine)
      +tuck([[-593,1936],[-441,1669],[-180,1481],[79,1349]],[0,38,19,0],shine)
  }
  const left=d*c.lightSide<0
  const lit=left?edge.slice(0,4):edge.slice(-5).reverse()
  cloth+=nib(lit.map(([x,y],i)=>[x+(left?1:-1)*15,y,[0,30,35,18,0][i]]),rim,.78)
  s+=path(outline,skirt,14)+clip(c.id+'pool',outline,cloth)
  return place(s,waist[0],waist[1],d,1)+belt(c)
}
export const dress=c=>c.bend?receding(c):c.kneel?seated(c):standing(c)
