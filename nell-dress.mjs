import {ink,n,xy,spline,ss,rad,mix,color,grad,ref,path,place,nib,oval,clip} from './ink.mjs'
import {add,rot as rotate} from './nell-rig.mjs'
import {knot} from './ribbon.mjs'
const seam='#49293b', fold='#70454c', shine='#d1857c', deep='#312232'
export function colours(r){
  const {o}=r, a=o.light?.a??0, side=(o.light?.from?.[0]??-1)<0?-1:1
  const id='nB'+[o.x,o.y,o.k,o.yaw||0,a].map(n).join('_').replaceAll('.','d')
  const tone=(x,y)=>color(x,y,a)
  const rim=tone('#ffcab0','#9fc6ff'),shade=tone('#b57c85','#816781')
  let defs=''
  const paint=(name,stops,attr='cx="44%" cy="28%" r="80%"')=>{
    defs+=grad(id+name,stops,attr)
    return ref(id+name)
  }
  const skin=paint('skin',[[0,tone('#edc3b4','#d4b8bd')],[.67,tone('#dfb2a7','#bda2ae')],[1,tone('#c59295','#997f98')]])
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
  const {sn,cs,body:B,turn:t,rose,skin,shade,lightSide,rim,at,tiltY,size}=c
  const b=project(B), u=1-t*t*.33
  const p=project((x,y)=>B(x*u+sn*ss(290,720,y)*(y<750?43:20),y))
  
  let s=path(p('M-263 113 Q-480 102 -531 240 C-530 372 -378 669 -342 818 L-253 1040 Q0 1109 253 1040 L342 818 C378 669 530 372 531 240 Q480 102 263 113Z'),rose,12)
  for(const d of [-1,1]){
    const f=project((x,y)=>B(d*x*u+sn*ss(300,740,y)*42,y))
    s+=path(f('M507 265 Q403 670 267 1005 L222 1027 L287 772 L205 856 Q340 705 382 461 L413 545Z'),fold,0,ink,.88)
      +path(f('M342 660 Q308 880 227 1002 L195 1011 Q279 903 342 660 M177 1006 L226 809 L207 998Z'),seam)
      +path(f('M355 610 Q318 764 191 797 Q298 789 355 610Z'),fold)
      +path(f('M414 191 Q534 269 351 595 Q449 309 414 191'),d===lightSide?rim:shine,0,ink,.49)
    if(c.big)s+=path(f('M181 961 Q218 910 256 804 Q238 918 181 961 M244 692 Q332 631 348 564 Q339 632 244 692'),shine,0,ink,.6)
  }
  // The convex edge of the bust in profile.
  if(t>.42){
    const d=Math.sign(sn), f=project((x,y)=>B(d*x,y))
    const contour='M342 287 C316 422 488 505 420 669 Q398 743 315 808 L235 1010'
    s+=path(f(contour+' L150 991 L174 393Z'),rose,0,ink,ss(.42,.75,t))+path(f(contour),'none',11,ink,ss(.55,.88,t))
      +path(f('M430 580 Q427 737 259 783 L240 961 L318 794 Q436 703 430 580'),seam,0,ink,t*.65)
  }
  const placket=(v)=>B(sn*(195+148*Math.sin((v-315)*.0046))+70*cs-2*c.rise,v)
  if(cs>.13){
    const pts=[432,519,633,761,872,1020].map(placket)
    s+=path(spline(pts),'none',8,seam,ss(0,.27,cs))
    for(const y of [452+77*c.rise,674+11*c.rise,891-40*c.rise]){
      const [x,v]=placket(y)
      const sx=(.52+.48*cs)*size*(1-.25*c.rise)
      const btn=oval(0,9,48,49,seam)+oval(0,0,43,42,ink)+oval(-6,-8,32,31,'#151222')+path('M-31 -5 Q-17 -43 21 -27 Q-13 -32 -31 -5','#656079')
      s+=place(btn,x-57*cs*size,v,sx,size*(1-.25*c.rise),tiltY/rad)
    }
  }else if(cs<-.15)s+=path(spline([260,522,740,1010].map(v=>B(-sn*229,v))),'none',7,seam,.77)
  if(c.rise>0){
    // Cool occlusion beneath the bust, caught in the gather at the belt.
    s+=path(p('M-409 634 Q-164 948 304 927 L247 1007 Q-35 1040 -256 1000Z'),'#40263a',0,ink,.76*c.rise)
      +path(p('M-314 798 Q-114 970 203 957 Q-103 981 -251 912Z'),deep,0,ink,c.rise)
  }
  const round=project((x,y)=>B(x*(1-.29*t)+sn*96*ss(90,401,y)-c.rise*44*ss(90,410,y),y))
  const low=cs>0?371+78*c.rise:318
  const collar='M-468 143 Q-396 102 -229 89 L228 89 Q392 104 468 143 C412 217 368 '+(low-35)+' 132 '+low+' Q34 '+(low+29)+' 0 '+(low-27)+' Q-29 '+(low+24)+' -129 '+low+' C-365 '+(low-36)+' -400 230 -468 143Z'
  s+=path(round(collar),'#ac686c',11)
    +path(round('M-450 145 Q-346 252 3 322 Q-268 307 -450 145 M451 144 Q382 258 26 321 Q299 302 451 144'),fold)
    +path(round('M-442 163 Q-329 336 -182 372 Q-320 329 -442 163 M442 160 Q329 334 182 369 Q320 330 442 160'),shine)
  const rot=Math.atan(tiltY)/rad, tilt=sn*10+rot*.33-7*c.rise, rx=size*(1-.11*t-.17*c.rise)
  const lip=x=>xy(add(c.neck,rotate([x*rx,0],tilt*rad)))
  const throat='M'+lip(-184)+round(' Q-193 62 -242 79 L-446 135 Q-284 236 0 328 Q291 238 444 135 L242 79 Q184 61 ')+lip(184)+'Z'
  s+=path(throat,skin,10)
    +path(round('M-319 175 Q-191 231 -87 214 Q-190 209 -319 175 M294 171 Q151 218 74 203 Q158 246 294 171'),shade)
    +path(round('M-178 9 Q-130 78 141 66 Q-39 108 -180 61Z'),shade,0,ink,.63)
    +path(round(lightSide<0?'M-185 26 Q-200 79 -421 138 L-327 166 Q-336 146 -217 106Z':'M185 26 Q200 79 421 138 L327 166 Q336 146 217 106Z'),rim)
  if(on){
    s+=path(b('M-188 15 L-152 -396 L152 -396 L188 15 Q13 161 -188 15Z'),skin,10)
      +path(b('M-178 -299 L170 -299 L182 13 Q-29 122 -184 17Z'),'#654761')
  }else{
    s+=place(oval(0,0,198,66,ink)+oval(0,-2,192,60,'#edc0b5')+oval(0,0,184,54,'#681f30')+oval(0,-2,179,49,'#05040b')
      +path('M-185 -4 Q-185 -73 46 -57 Q-161 -65 -185 -4',rim),...c.neck,rx,size*(1-.19*c.rise),tilt)
  }
  let bow=''
  if(showTie){
    const band=project((x,y)=>B(x*(1-.1*c.rise)+(sn*184-62*c.rise)*ss(18,193,y),y))
    s+=path(band('M-189 24 Q-212 117 0 178 Q198 118 188 28 C249 132 140 198 0 222 C-126 201 -248 126 -189 24Z'),'#133034',11)
      +path(band('M-186 56 Q-163 142 0 186 Q-161 168 -186 56 M195 60 Q172 138 31 182 Q185 171 195 60'),'#437358')
    if(cs>0){
      const tail=path('M-8 7 Q48 111 53 234 L87 201 L123 220 Q105 92 19 -3Z','#265449',10)
        +path('M11 20 Q73 95 59 213 Q50 94 11 20','#11272a')
      bow=place(tail+(on?place(tail,0,0,-1,1):'')+knot(c,false),...at.collar,size*(1-.35*t)*.86,size*.89,rot)
    }
  }
  return {s,bow}
}
function belt(c){
  const {body:B,turn,rose,lightSide,rim}=c
  const f=project((x,y)=>B(x*(1-.13*turn),y))
  return path(f('M-257 995 Q-25 1026 257 995 L257 1125 Q31 1162 -257 1125Z'),rose,12)
    +path(f('M-251 1045 Q-213 1116 165 1102 L251 1006 L251 1121 Q-23 1154 -251 1120Z'),fold,0,ink,.5)
    +path(f(lightSide>0?'M249 1005 L249 1119 L217 1122 L224 1010Z':'M-249 1005 L-249 1119 L-217 1122 L-224 1010Z'),rim,0,ink,.67)
}
function foot(c,d){
  const {skin,rim,shade,sn,cs}=c, side=sn*d, t=Math.abs(side)
  const back=cs<0, front=d*(back?-1:1), fwd=sn<0?-1:1
  // Each contour runs from one calf edge round the heel and sole to
  // the other calf edge. Interpolate corresponding landmarks as she turns.
  const facing=back?
    [[-201,-1680],[-100,-827],[-75,-468],[-105,-262],[-120,-101],[-87,-32],[8,-13],[92,-28],[120,-79],[116,-162],[76,-339],[96,-580],[218,-1222],[225,-1680]]:
    [[-193,-1680],[-106,-851],[-74,-447],[-86,-213],[-96,-69],[-61,-11],[13,-16],[86,-19],[156,-35],[196,-77],[139,-190],[78,-469],[229,-1216],[231,-1680]]
  const profile=[[-182,-1680],[-151,-937],[-84,-435],[-110,-193],[-117,-87],[-69,-26],[91,-42],[244,-33],[444,-30],[492,-75],[353,-158],[119,-392],[217,-1230],[196,-1680]]
  const mirror=front===fwd?1:-1
  const sidePts=mirror===1?profile:[...profile].reverse()
  const pts=facing.map(([x,y],i)=>[mix(x*front,sidePts[i][0]*fwd,t*t),mix(y,sidePts[i][1],t*t)])
  const shape=spline(pts,false,.9)+'Z'
  const bright=c.lightSide===front?pts.slice(8,14).reverse():pts.slice(0,6)
  const shadow=path('M-410 -1880 H420 V-1103 Q100 -1296 -55 -1096 L-36 -1170 Q-145 -1162 -384 -1020Z',back?'#49344c':'#47314e',0,ink,.78)
    +nib(bright.map(([x,y],i)=>[x-c.lightSide*9,y,[18,40,36,22,17,0][i]]),rim)
    +path(spline(pts.slice(4,10))+'l0 32h-650Z',shade,0,ink,.42)
  let toes=''
  if(!back){
    toes=place(path('M-95 -55 Q-94 4 -46 2 Q-13 6 3 -22 Q32 9 62 -18 Q87 0 119 -26 Q154 -17 168 -45 Q192 -40 196 -79 L178 -103 L-80 -125Z',skin)
      +path('M-96 -57 Q-102 5 -46 7 Q-13 10 3 -16 Q34 17 64 -11 Q95 5 120 -20 Q151 -12 168 -39 Q199 -34 200 -80 L191 -83 Q187 -43 171 -49 Q170 -81 151 -106 L163 -45 Q148 -25 124 -31 Q126 -73 102 -116 Q115 -57 112 -29 Q91 -7 68 -22 Q68 -85 53 -116 L56 -22 Q32 -3 9 -26 Q8 -87 28 -126 Q-7 -94 -5 -24 Q-24 0 -52 -6 Q-92 -9 -96 -57',ink),fwd*355*t*t,0,front*(1-.59*t*t),1-.42*t*t)
  }else toes=place(path('M-94 -59 Q-10 -25 74 -80 Q16 -5 -94 -59',shade),0,0,front,1)
  if(t>.5)toes=place(path('M341 -136 Q383 -117 421 -104 Q394 -118 372 -116 M405 -121 Q440 -102 448 -75 Q410 -118 405 -121',ink),0,0,fwd*t*t,1)
  return place(path(shape,skin,13)+clip(c.id+'leg'+d,shape,shadow)+toes,d*134*cs,side*27,1,1)
}
function standing(c){
  const {angle,waist,body:B,skirt,lightSide,rim}=c, y=waist[1], h=-1440-y
  const drape=(a,t)=>{
    const x=Math.sin(a), z=Math.cos(a), wave=Math.sin(12*(a-angle)+.5)
    const w=247+795*(1-(1-t)**1.49)
    return [x*w*(1-.09*c.turn)+c.sway*t*t,y+18+h*t+(.54+.46*z)*t*(63*z+wave*22)]
  }
  let s=''
  for(const d of c.sn>0?[1,-1]:[-1,1])s+=foot(c,d)
  const hem=Array.from({length:35},(_,i)=>drape((i/34-.5)*Math.PI,1))
  const edge=[...hem,...[.68,.37,.17,0].map(t=>drape(Math.PI/2,t)),...[0,.17,.37,.68].map(t=>drape(-Math.PI/2,t))]
  const shape=spline(edge,true,.86)
  s+=path(spline([...hem.slice().reverse(),...hem.map(([x,v],i)=>[x*.99,v+76+25*Math.sin(i*1.6)])],true),deep,12)
  let cloth=''
  for(let i=-10;i<11;i++){
    const a=Math.atan2(Math.sin(angle),Math.cos(angle))+i*Math.PI/6+.19
    if(Math.cos(a)<-.25||Math.abs(a)>Math.PI+.3)continue
    const f=(t,j=0)=>drape(a+j,t)
    const center=Math.sin(a),d=center>0?1:-1
    const foldPath=[f(0),f(.22),f(.66),f(1),f(1,-d*.086),f(.78,-d*.046),f(.34,-d*.071)]
    cloth+=path(spline(foldPath,true,.65),Math.abs(center)>.6?'#502d40':'#774152')
      +path(spline([f(0),f(.23),f(.63),f(1)]),'none',12,deep)
      +path(spline([f(.16),f(.63,d*.025),f(.98,d*.019),f(.88,d*.05),f(.38,d*.04)],true),shine,0,ink,.44)
    if(c.big)cloth+=path(spline([f(.18),f(.61,-d*.033),f(.88,-d*.021)]),'none',4,fold)
  }
  const edgeAt=t=>drape(lightSide*1.571,t)
  cloth+=path(spline([edgeAt(.04),edgeAt(.38),edgeAt(.7),edgeAt(1),add(edgeAt(1),[-56*lightSide,0]),add(edgeAt(.42),[-29*lightSide,0])],true,.68),rim,0,ink,.73)
  return s+path(shape,skirt,13)+clip(c.id+'folds',shape,cloth)+belt(c)
}
function seated(c){
  const {sn,cs,turn:t,waist,skirt,rim,skin,rise,shade}=c
  const d=sn<0?-1:1, h=-waist[1], y=h/2000
  // At the side the apron spills over the knee while the train pools
  // over the ankle. Turn the front volume out of the apron at the back.
  const f=project((x,v)=>[x+t*ss(170,1170,v)*(x>0?x*.385:-x*.16)+c.sway*ss(0,1850,v)*d,mix(v*y,v+1050*rise,ss(490,1730,v))])
  let s=''
  if(t>.1){
    const foot=path('M-452 1423 Q-641 1542 -795 1334 Q-955 1229 -995 1456 C-999 1660 -1123 1649 -1106 1829 C-1103 1894 -1031 1919 -982 1873 Q-876 1792 -806 1633 L-498 1721Z',skin,13)
      +path('M-1074 1870 Q-972 1711 -889 1574 L-806 1631 L-980 1871Z',shade)
      +path('M-973 1454 Q-954 1262 -798 1364 Q-914 1313 -973 1454 M-1098 1817 Q-1082 1701 -1000 1604 Q-1064 1712 -1098 1817',rim)
      +path('M-1068 1895 Q-1079 1838 -1058 1791 Q-1065 1840 -1055 1894 M-1027 1890 Q-1040 1828 -1005 1797 L-1016 1894',ink)
    s+=place(foot,44,1050*rise,1.005*t,1)
  }
  const shape=f('M-244 18 C-479 190 -839 611 -866 926 Q-911 1307 -691 1470 C-853 1503 -1107 1662 -985 1828 L-826 1852 Q-853 1987 -545 1940 C-324 2052 -112 1913 100 1999 C397 2081 568 1927 877 1906 Q985 1851 968 1777 L1172 1694 C1106 1456 1128 1091 893 886 C684 679 481 655 374 440 L233 23Z')
  let folds=path(f('M-724 1450 Q-615 1519 -319 1376 Q-645 1655 -826 1852 L-985 1828 Q-1043 1710 -724 1450Z'),'#70404f',10)
    +path(f('M-209 37 C-709 517 -829 1175 -557 1455 Q-859 1314 -773 895 C-724 634 -516 254 -209 37 M-142 36 C-508 589 -624 1077 -49 1317 Q-531 1175 -497 765 Q-524 470 -142 36'),seam)
    +path(f('M-145 60 C-605 724 -561 1269 -351 1420 Q-521 1152 -443 913 Q-538 730 -145 60 M-482 1072 Q-320 1284 -101 1307 Q-298 1367 -482 1072'),fold)
    +path(f('M-837 1894 Q-691 1470 105 1111 Q-223 1336 -285 1576 Q-120 1284 342 1210 C195 1388 -134 1304 -252 1681 L-529 1856 Q-367 1511 -201 1373 Q-580 1568 -837 1894'),seam,9)
    +path(f('M-810 1860 Q-675 1498 35 1155 Q-432 1448 -501 1757 L-575 1878 Q-562 1666 -366 1474 Q-660 1697 -810 1860'),shine)
    +path(f('M-812 1882 Q-629 1691 -522 1705 L-658 1797 Q-681 1742 -812 1882 M-301 1947 Q-289 1761 63 1853 Q-260 1816 -199 1971'),fold)
    +path(f('M-53 34 Q-195 262 -175 624 C106 789 671 845 790 1296 L989 1842 Q910 1337 743 1127 C539 862 19 774 -139 591 Q-158 237 -53 34 M52 42 Q46 732 428 816 Q90 705 52 42 M155 24 Q258 539 556 721 L734 876 Q431 727 296 613 Q180 469 155 24'),seam)
    +path(f('M53 88 Q86 521 258 715 Q42 660 53 88 M163 28 Q240 491 469 636 Q266 559 163 28 M216 50 Q330 371 570 663 Q271 406 216 50 M808 1207 Q910 1409 1017 1720 L968 1763Z'),fold)
    +path(f('M-216 46 Q-790 541 -786 1120 Q-776 1351 -682 1454 Q-1140 1114 -216 46 M-799 1894 Q-773 1707 -459 1503 Q-685 1671 -799 1894 M499 620 Q1022 886 1087 1243 Q985 934 499 620'),rim,0,ink,.8)
  folds+=path(f('M-189 64 C-635 621 -731 1186 -445 1431 Q-814 1182 -189 64 M-58 52 Q-266 599 -127 655 Q233 824 379 849 Q-118 648 -140 617 Q-188 558 -58 52 M357 844 Q748 986 832 1406 Q711 975 357 844'),deep)
    +path(f('M-950 1764 Q-860 1610 -640 1522 Q-931 1617 -950 1764 M-572 1894 Q-380 1424 212 1257 Q-410 1441 -572 1894 M-188 1944 Q-163 1787 109 1913 Q-185 1815 -188 1944'),shine)
  // Match corresponding points along the waist, train and knee, so that
  // the skirt has one continuous outline all the way round the turn.
  const blend=ss(.23,.88,t), drift=v=>c.sway*d*ss(0,1850,v)
  const lap=project((x,v)=>[x+drift(v),v*y])
  const frontShape=lap('M-245 24 C-366 288 -713 617 -879 1118 Q-1025 1529 -1091 1844 C-1100 1938 -991 1938 -864 1902 L-784 1933 Q-716 1973 -545 1940 C-324 1952 -112 2020 100 1999 C397 1981 568 1927 779 1914 Q928 1974 1031 1931 L1118 1870 C1090 1434 1012 1265 893 1083 C668 574 487 345 302 133 L241 24Z')
  const nums=/-?[\d.]+/g, side=shape.match(nums)
  let index=0
  const outline=frontShape.replace(nums,v=>n(mix(+v,+side[index++],blend)))
  let front=''
  if(blend<1){
    for(let i=-4;i<=4;i++){
      const a=i/4.55+t*.14, dir=i<0?-1:1
      const line=[0,.18,.38,.68,1].map(v=>{
        const w=247+849*(1-(1-v)**1.46)
        return [a*w+62*Math.sin(v*3.1)*t+drift(v*2000),24+1986*v*y]
      })
      const shade=line.map(([x,v],j)=>[x+dir*[3,22,32,55,72][j]*(.55+Math.abs(a)),v])
      const light=line.map(([x,v],j)=>[x-dir*[1,11,14,23,29][j],v])
      front+=path(spline(line)+'L'+spline(shade.reverse()).slice(1)+'Z',Math.abs(a)>.6?'#502d40':'#70454c',0,ink,.8)
        +path(spline(line),'none',11,deep,.9)
        +nib(light.map(([x,v],j)=>[x,v,[1,7,9,15,0][j]]),shine,.53)
    }
    const edge=project((x,v)=>[x*d*c.lightSide+drift(v),v*y])
    front+=path(edge('M234 41 C467 354 943 920 983 1511 Q1073 1793 1108 1896 L1180 1828 Q998 778 234 41'),rim,0,ink,.75)
    if(rise) front+=path(lap('M-456 0 Q-44 245 374 0 L297 57 Q-169 321 -551 1148Z'),deep,0,ink,.44*rise)
  }
  const fade=(a,s)=>a<=0?'':a>=1?s:'<g opacity="'+Math.round(a*1000)/1000+'">'+s+'</g>'
  s+=path(outline,skirt,14)+clip(c.id+'pool',outline,fade(1-blend,front)+fade(blend,folds))
  return place(s,waist[0],waist[1],d,1)+belt(c)
}
export const dress=c=>c.kneel?seated(c):standing(c)
