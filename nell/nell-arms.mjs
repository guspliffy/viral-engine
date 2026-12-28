import {ink,rad,n,xy,oval,path,place} from './ink.mjs'
import {add,sub,unit,len,rot} from './nell-rig.mjs'
const seam='#49293b', fold='#70454c', shine='#da8c83'
const band=d=>path(d,'#d39b50',6,'#261323')
function palm(c,b){
  const {shade,rim,skin}=c
  const ring=b.d===1
  let d='',s=''
  if(b.pose==='pull'){
    // The thumb closes behind the tie. A tapered pad at the base of
    // each finger turns into the next, with the contact inside the fist.
    if(ring){
      d='C-92 82 -186 136 -186 231 L-181 351 Q-176 418 -113 425 Q-89 432 -70 417 Q-40 451 4 421 Q45 447 80 411 Q131 419 145 363 C145 294 207 244 182 133 Q155 49 92 0'
      s=path('M-178 344 Q-147 428 -75 396 Q-48 428 0 399 Q46 420 75 391 Q123 401 143 341 Q144 418 80 406 Q42 444 4 415 Q-37 446 -70 411 Q-164 442 -178 344',shade)
        +path('M-77 421 Q-106 325 -98 207 Q-80 354 -63 420 M-3 423 Q-23 316 -18 223 L10 422 M74 413 Q54 305 62 250 L87 410',ink)
        +path('M91 13 C188 82 195 179 167 237 Q174 91 91 13 M-166 190 Q-101 92 -91 48 Q-80 109 -166 190',rim)
        +band('M-5 343 Q29 355 71 337 L76 365 Q43 383 0 371Z')+path('M2 350 Q32 363 65 346 L66 356 Q42 371 4 361','#fff4c2')+oval(33,359,9,7,'#fffada')
    }else{
      d='C-39 99 -39 161 -104 237 Q-201 347 -170 428 Q-141 471 -82 452 Q-41 499 5 471 Q49 499 88 466 Q155 496 187 408 C207 355 241 274 227 187 C224 78 205 23 92 0'
      s=path('M-171 373 Q-152 457 -77 428 Q-43 475 2 450 Q44 478 81 446 Q139 479 181 405 Q151 501 88 460 Q45 495 5 466 Q-50 495 -82 446 Q-175 471 -171 373',shade)
        +path('M-91 455 Q-98 368 -77 260 Q-80 390 -76 460 M-3 475 Q-6 388 9 306 L11 477 M82 468 Q71 378 78 321 L96 467',ink)
        +path('M-105 248 Q-49 186 -37 125 Q-36 192 -105 248 M211 168 Q244 248 185 368 Q220 245 211 168',rim,0,ink,.61)
    }
  }else if(b.pose==='cup'){
    d='C-91 74 -172 114 -170 203 Q-163 226 -143 209 L-107 162 Q-116 211 -150 289 C-159 317 -136 329 -116 306 Q-136 351 -99 353 Q-79 355 -55 322 Q-70 360 -34 362 Q8 360 44 309 Q44 331 70 321 Q138 267 126 163 C121 82 90 69 92 0'
    s=path('M-119 306 Q-70 236 -66 204 Q-78 269 -110 311 M-61 326 Q-9 254 -9 224 Q-10 278 -49 326 M39 316 Q81 244 81 207 Q83 281 50 315 M-113 170 Q-60 131 -42 142 Q-83 143 -108 184',ink)
      +path('M-149 288 Q-125 295 -94 251 Q-111 291 -141 308 M49 314 Q110 259 108 164 Q151 242 68 317',shade)
    if(ring)s+=band('M-16 266 Q19 285 59 274 L50 292 Q8 300 -27 282Z')
  }else{
    const open=b.pose==='open'
    d=open?'C-99 64 -131 78 -171 126 C-194 154 -223 219 -206 233 Q-193 246 -175 225 L-115 164 Q-117 223 -141 325 C-149 365 -121 376 -103 339 L-71 258 L-87 373 C-91 408 -55 406 -45 378 L-12 263 L-18 385 C-17 420 23 412 28 377 L42 268 L48 350 Q54 393 81 359 C122 283 130 210 116 147 Q90 67 92 0':
      'C-103 61 -164 110 -155 211 Q-147 248 -118 224 L-105 198 L-105 318 C-100 346 -72 346 -56 320 L-46 357 Q-26 389 1 358 Q17 392 43 361 L57 327 Q79 347 99 314 C129 226 119 139 110 112 Q93 70 92 0'
    s=open?path('M-113 167 L-85 133 Q-106 179 -122 226 M-95 315 L-60 214 L-70 276 M-37 351 L-6 210 L-10 285 M30 354 L45 226 L47 291',ink)
      +path('M-115 165 Q-91 177 -35 157 Q-59 179 -117 181 M114 169 Q133 279 72 363 Q106 290 80 239Z',shade,0,ink,.62):
      path('M-115 226 Q-103 153 -96 143 L-100 221 M-62 328 L-58 175 Q-49 199 -51 330 M-5 365 L3 190 Q13 275 6 363 M52 332 L65 183 Q69 273 62 336',ink)
      +path('M-146 206 Q-134 228 -113 182 L-119 225 Q-145 242 -146 206 M101 116 Q131 237 88 318 Q112 215 87 169',shade)
    if(ring)s+=open?band('M-9 255 Q13 265 41 257 L39 276 Q12 285 -12 274Z')+oval(18,267,7,6,'#fffdd1'):
      band('M6 247 Q31 254 62 243 L60 265 Q31 273 5 267Z')+oval(35,257,8,6,'#fffdd1')
  }
  return {d,s}
}
function lowerArm(c,b){
  const {E,W,d,a,pose}=b, {rim,shade,skin}=c
  const flip=c.kneel&&pose==="open"?-Math.sign(c.sn||1):d*(c.cs<0&&!b.manual?-1:1)
  const [x,y]=rot(sub(E,W),-a), e=[x*flip,y], f=unit(e), N=[-f[1],f[0]], l=len(e)
  const q=(t,w)=>xy(add(add([0,0],f,t*l),N,w))
  const z=Math.min(.48,140/(l||1))
  const hand=palm(c,b)
  const inside=pose==='pull'&&d<0?' C'+q(z*.6,-96)+' -128 -55 -92 0 ':' C'+q(z*.38,-91)+' -92 -41 -92 0 '
  const shape='M'+q(1,-133)+' C'+q(.72,-160)+' '+q(.48,-107)+' '+q(z,-96)+inside+hand.d+' C'+(pose==='pull'&&d<0?'31 -25 ':'92 -41 ')+q(z*.48,92)+' '+q(z,96)+' C'+q(.46,105)+' '+q(.76,151)+' '+q(1,133)+' Q'+q(1.16,0)+' '+q(1,-133)+'Z'
  const inner=(N[0]*flip*Math.cos(a)-N[1]*Math.sin(a)) * c.lightSide >=0?1:-1
  const w=-inner
  let s=path(shape,skin,12)
  s+=path('M'+q(.995,128*w)+' C'+q(.72,154*w)+' '+q(.46,100*w)+' '+q(z,89*w)+' Q'+q(.46,65*w)+' '+q(.72,96*w)+' L'+q(.51,65*w)+' Q'+q(.76,90*w)+' '+q(.99,105*w)+'Z',shade,0,ink,.65)
    +path('M'+q(.99,126*inner)+' C'+q(.76,146*inner)+' '+q(.45,98*inner)+' '+q(z,90*inner)+' Q'+q(.52,84*inner)+' '+q(.58,88*inner)+' Q'+q(.82,114*inner)+' '+q(.99,116*inner)+'Z',rim)
    +path('M'+q(1,-123)+' Q'+q(.945,-18)+' '+q(.987,124)+' Q'+q(.91,45)+' '+q(.955,-124)+'Z',shade,0,ink,.48)
  s+=hand.s
  if(c.big)s+=path('M'+q(.85,88*inner)+' Q'+q(.76,115*inner)+' '+q(.48,86*inner)+' Q'+q(.74,109*inner)+' '+q(.85,88*inner),rim,0,ink,.68)
  return place(s,...W,flip,1,a/rad)
}
export function armArt(c,b){
  const {S,E,W,d,far}=b, u=sub(E,S), v=sub(W,E), r=len(u)
  const angle=Math.atan2(-u[0],u[1]), turn=Math.atan2(-v[0],v[1])
  const dir=d*(c.cs<0?-1:1), lit=dir*Math.cos(angle)*c.lightSide>0
  const col=far?c.roseDark:c.rose
  const width=c.size*(1-.065*Math.abs(b.depth))
  const cap=138*width
  // The sleeve cap keeps its volume when the arm points at the lens.
  const p=(x,t)=>n(x*width)+' '+n(t*r)
  const top='M'+p(-137,.15)+' C'+p(-126,.02)+' -99 '+n(-cap*.87)+' 4 '+n(-cap)+' C142 '+n(-cap*1.08)+' '+p(184,.04)+' '+p(185,.22)+' C'+p(186,.54)+' '+p(140,.66)+' '+p(196,.81)+' Q'+p(219,.93)+' '+p(136,1.035)+' Q'+p(24,1.11)+' '+p(-156,1.02)+' C'+p(-243,.88)+' '+p(-158,.76)+' '+p(-165,.57)+' Q'+p(-166,.35)+' '+p(-137,.15)+'Z'
  let s=path(top,col,12)
  const dark=far?'#41263a':'#5f3546'
  s+=path('M'+p(-126,.18)+' Q'+p(-166,.39)+' '+p(-158,.71)+' L'+p(-180,.84)+' Q'+p(-114,.72)+' '+p(-32,.39)+' L'+p(-126,.59)+' Q'+p(-88,.46)+' '+p(-126,.18),dark,0,ink,.68)
    +path('M'+p(-167,.8)+' Q'+p(-41,.68)+' '+p(73,.32)+' Q'+p(18,.66)+' '+p(-167,.8),fold)
    +path('M'+p(-165,.85)+' C'+p(-90,.71)+' '+p(157,.68)+' '+p(173,.92)+' Q'+p(69,.735)+' '+p(-165,.85),dark)
    +path('M'+p(-161,.85)+' Q'+p(24,.744)+' '+p(116,.855)+' Q'+p(-14,.786)+' '+p(-161,.87),ink)
    +path('M'+p(160,.735)+' Q'+p(136,.565)+' '+p(164,.37)+' Q'+p(117,.56)+' '+p(135,.665),shine,0,ink,.57)
    +path('M3 '+n(-cap+6)+' C121 '+n(-cap*1.1)+' '+p(181,.04)+' '+p(178,.27)+' Q'+p(174,.55)+' '+p(154,.57)+' C'+p(185,.22)+' '+p(153,.18)+' '+p(130,.045)+' Q'+p(140,.117)+' '+p(85,.24)+' Q'+p(160,.02)+' 3 '+n(-cap+6),lit?c.rim:'#cd8482',0,ink,lit?.85:.57)
  if(c.big)s+=path('M'+p(-121,.29)+' Q'+p(-111,.58)+' '+p(-160,.697)+' Q'+p(-133,.57)+' '+p(-121,.29)+' M'+p(-122,.77)+' Q'+p(18,.704)+' '+p(90,.52)+' Q'+p(20,.73)+' '+p(-122,.77),seam)
  if(c.big) s+=path('M'+p(-133,.17)+' C'+p(-81,.023)+' '+p(46,-.08)+' '+p(146,.072)+' C'+p(56,-.11)+' '+p(-95,.009)+' '+p(-133,.17),seam)
    +path('M'+p(-133,.195)+' Q'+p(-30,.032)+' '+p(62,.016)+' Q'+p(-34,.006)+' '+p(-133,.195),shine)
  const upper=place(s,...S,dir,1,angle/rad)
  // Rolled cloth seen from the bore. The top lip overlaps the forearm.
  const bore='M-185 -106 C-168 -221 81 -252 162 -140 Q236 -47 190 63 C143 171 -83 157 -155 97 Q-221 39 -185 -106Z'
  let roll=path(bore,col,12)
    +path('M-187 -74 Q-132 -228 93 -179 Q-115 -204 -187 -36Z',shine)
    +path('M-174 56 C-204 -81 -4 -168 146 -67 Q5 -148 -142 -15Z',fold)
    +path('M-154 89 C-207 -13 -93 -103 29 -94 C142 -93 210 -9 174 76 Q132 146 -26 133 Q-111 125 -154 89Z',seam,9)
    +path('M-147 79 C-177 6 -97 -76 24 -71 Q152 -63 162 44 Q95 120 -31 118 Q-128 113 -147 79Z',ink)
    +path('M163 -125 Q247 16 145 100 Q189 48 183 -21 L177 11 Q185 -56 163 -125',lit?c.rim:shine)
    +path('M-181 -81 Q-214 18 -160 79 Q-189 5 -155 -71Z',lit?fold:c.rim)
  const rollScale=Math.min(width,1.04)
  const cuff=place(roll,...E,dir*rollScale,rollScale,turn/rad)
  const lip=place(path('M-160 66 C-207 -12 -107 -112 16 -103 C140 -98 196 -29 169 68 C156 -28 107 -79 8 -78 Q-142 -73 -160 66Z',col,8)
    +path('M-125 -40 Q-84 -111 73 -87 Q-51 -95 -125 -40',shine),...E,dir*rollScale,rollScale,turn/rad)
  return {upper,lower:cuff+lowerArm(c,b)+lip}
}
