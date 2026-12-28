import {ink,rad,n,xy,oval,path,place,clip,mix,nib} from './ink.mjs'
import {add,sub,unit,len,rot} from './nell-rig.mjs'
const seam='#49293b', fold='#70454c', shine='#da8c83'
const band=d=>path(d,'#d39b50',6,'#261323')
export function palm(c,b){
  const {shade,rim,skin}=c
  const ring=b.d===1
  let d='',s=''
  if(b.pose==='clasp'){
    d='C-90 75 -123 199 -83 253 Q-41 308 29 346 Q82 372 89 317 Q138 317 146 258 Q184 245 170 184 Q196 144 153 108 Q102 82 92 0'
    s=path('M-54 226 Q46 324 92 324 L97 311 Q60 323 -54 226 M-7 193 Q83 260 148 265 L153 252 Q102 264 -7 193 M27 143 Q118 201 171 191 L175 178 Q127 191 27 143 M114 68 Q113 103 151 118 Q125 97 120 79',ink)
      +path('M91 7 Q79 90 139 121 Q177 145 163 186 Q177 248 141 255 Q136 311 81 313 Q114 297 122 250 Q157 231 145 188 Q159 145 113 128 Q76 104 91 7',shade)
      +path('M-93 51 Q-112 267 -47 277 Q-96 232 -93 51',rim)
    if(ring)s+=band('M79 170 Q90 202 72 237 L92 245 Q114 207 99 178Z')+oval(94,206,5,11,'#ffecbd')
  }else if(b.pose==='cheek'){
    d='C-118 74 -229 107 -279 202 Q-317 302 -320 392 C-321 438 -286 436 -275 402 C-281 461 -234 469 -224 421 C-220 447 -188 440 -183 399 L-164 308 Q-123 250 -74 233 C35 199 105 120 92 0'
    s=path('M-282 406 Q-276 292 -248 226 Q-211 176 -172 151 Q-211 190 -237 233 Q-268 292 -269 405 M-230 427 Q-224 313 -196 263 Q-169 223 -123 208 Q-169 239 -185 268 Q-213 333 -217 424 M-166 312 Q-157 274 -153 250 Q-145 279 -166 312',ink)
      +path('M-318 393 Q-306 321 -275 238 Q-244 180 -167 126 Q-257 210 -264 252 Q-292 334 -318 393 M-163 299 Q-137 246 -68 223 Q38 189 78 90 Q46 191 -67 235 Q-124 251 -163 299',shade)
      +path('M-216 344 Q-212 278 -164 247 Q-200 284 -216 344',rim)
    if(ring)s+=band('M-261 272 Q-243 257 -208 271 L-216 294 Q-247 281 -267 293Z')
  }else if(b.pose==='grip'){
    // The thumb hooks round the far edge. The pads overlap one another
    // as the fingers close on the near side of the other forearm.
    d='C-100 61 -179 109 -196 203 Q-214 263 -166 314 L-166 440 Q-150 513 -80 527 Q-39 565 25 542 Q78 551 119 498 Q193 452 184 332 Q179 242 143 163 Q111 106 92 0'
    s=path('M-191 222 Q-177 283 -121 271 L-107 398 Q-142 341 -156 329 Q-199 294 -191 222 M-162 417 Q-125 510 -76 498 Q-27 540 16 514 Q104 519 169 390 Q142 480 116 491 Q85 551 24 537 Q-39 559 -77 521 Q-152 502 -162 417',shade)
      +path('M-170 312 C-143 254 -114 237 -113 173 Q-85 236 -160 325 M-86 527 Q-111 389 -79 262 Q-94 405 -72 534 M19 543 Q-4 393 16 259 Q13 387 32 544 M112 501 Q89 391 105 273 Q108 419 125 498',ink)
      +path('M97 46 C131 152 215 301 161 411 Q188 299 135 205 M-186 219 Q-179 153 -113 107 Q-171 165 -186 219',rim)
    if(ring)s+=band('M13 388 Q46 400 103 377 L106 411 Q67 433 17 422Z')+path('M24 396 Q47 407 95 388 L96 400 Q61 417 23 409','#fff4ba')+oval(57,405,9,7,'#fffada')
  }else if(c.walk&&b.pose==='limp'){
    d='C-100 71 -174 100 -177 243 Q-175 296 -143 272 L-97 185 L-92 351 Q-83 424 -43 390 Q-19 471 16 418 Q50 462 77 395 Q112 395 117 318 C134 147 91 136 92 0'
    s=path('M-97 184 L-76 142 L-92 263 M-49 399 Q-65 290 -44 206 L-37 399 M9 417 Q-2 331 13 218 L21 420 M70 398 L67 236 Q88 303 81 399',ink)
      +path('M-163 269 Q-131 239 -96 163 L-102 193 Q-133 277 -163 269 M99 120 Q146 329 85 384 Q113 316 99 120',shade)
    if(ring)s+=band('M14 285 L71 279 L72 299 L15 306Z')
  }else if(c.lift&&b.pose==='cup'){
    d='C-94 43 -140 82 -179 145 Q-234 238 -203 256 Q-184 268 -152 232 L-108 185 Q-114 270 -119 365 Q-120 420 -84 409 L-63 390 Q-50 463 -12 433 Q16 463 43 402 Q69 422 89 366 C145 191 93 98 92 0'
    s=path('M-113 190 Q-99 139 -83 128 L-104 207 M-67 396 Q-59 251 -37 179 L-57 398 M-16 435 Q1 235 25 185 Q1 314 -6 433 M39 412 Q61 294 64 222 Q70 308 50 406',ink)
      +path('M79 55 Q150 221 82 371 Q115 204 79 55 M-202 237 Q-194 190 -138 129 Q-185 196 -202 237',shade)
      +path('M-109 208 Q-91 169 -84 166 L-108 355Z',rim)
    if(ring)s+=band('M-2 273 L53 275 L50 296 L-5 293Z')
  }else if(c.hug&&b.pose==='pull'){
    d='C-108 68 -171 82 -175 176 Q-177 214 -153 239 L-143 317 Q-141 390 -77 373 Q-30 418 4 380 Q64 402 79 357 Q129 373 145 315 Q183 204 140 118 Q94 61 92 0'
    s=path('M-153 237 Q-137 187 -110 160 Q-131 211 -143 277 M-82 375 Q-97 311 -83 142 L-67 381 M-3 385 Q-18 302 -4 150 L10 389 M72 362 L66 168 Q86 226 84 359',ink)
      +path('M-142 316 Q-114 368 -73 349 Q-33 389 7 362 Q47 375 74 339 Q111 359 149 291 Q131 374 79 351 Q54 400 4 373 Q-24 414 -76 367 Q-138 381 -142 316',shade)
      +path('M99 48 Q173 124 157 270 Q155 143 99 48',rim)
    if(ring)s+=band('M1 250 Q29 260 70 245 L72 271 Q41 284 2 275Z')+oval(42,262,10,7,'#fff3c1')
  }else if(b.pose==='pull'){
    // The thumb closes behind the tie. A tapered pad at the base of
    // each finger turns into the next, with the contact inside the fist.
    if(ring){
      d='C-92 82 -186 136 -186 231 L-181 351 Q-176 418 -113 425 Q-89 432 -70 417 Q-40 451 4 421 Q45 447 80 411 Q131 419 145 363 C145 294 207 244 182 133 Q155 49 92 0'
      s=path('M-178 344 Q-147 428 -75 396 Q-48 428 0 399 Q46 420 75 391 Q123 401 143 341 Q144 418 80 406 Q42 444 4 415 Q-37 446 -70 411 Q-164 442 -178 344',shade)
        +path('M-77 421 Q-106 325 -98 207 Q-80 354 -63 420 M-3 423 Q-23 316 -18 223 L10 422 M74 413 Q54 305 62 250 L87 410',ink)
        +path('M91 13 C188 82 195 179 167 237 Q174 91 91 13 M-166 190 Q-101 92 -91 48 Q-80 109 -166 190',rim)
        +band('M-5 343 Q29 355 71 337 L76 365 Q43 383 0 371Z')+path('M2 350 Q32 363 65 346 L66 356 Q42 371 4 361','#fff4c2')+oval(33,359,9,7,'#fffada')
    }else{
      d='C-110 93 -169 157 -249 245 Q-327 320 -337 402 Q-347 470 -286 489 Q-284 541 -216 536 Q-179 587 -106 561 Q-43 624 20 565 Q130 483 150 359 C175 226 110 103 110 0'
      s=path('M-333 389 Q-329 463 -273 465 Q-261 516 -199 517 Q-157 554 -99 534 Q-25 598 64 510 Q-36 629 -106 555 Q-177 582 -216 529 Q-279 536 -286 483 Q-345 464 -333 389',shade)
        +path('M-293 486 Q-277 392 -192 270 Q-258 389 -278 500 M-225 535 Q-200 434 -120 334 Q-186 447 -209 543 M-115 562 Q-90 482 -43 420 L-100 567',ink)
        +path('M-316 342 Q-264 252 -189 191 Q-246 254 -316 342 M116 108 Q195 355 68 509 Q165 339 116 108',rim,0,ink,.68)
    }
  }else if(b.pose==='cup'){
    // Draw the thumb and three separate pads in the plane of the jaw.
    const jaw=v=>v.replace(/(-?[0-9]+) (-?[0-9]+)/g,(_,x,y)=>xy([.488*(+x)+.873*y,.873*x-.488*y]))
    d=jaw('C-59 -148 -11 -190 4 -253 C14 -291 51 -286 58 -247 Q65 -213 45 -156 Q89 -115 190 -118 C273 -121 328 -167 381 -214 C407 -235 437 -214 414 -183 Q364 -118 296 -90 Q364 -107 428 -165 C455 -188 480 -157 453 -127 Q397 -65 312 -33 Q376 -42 420 -81 C452 -102 466 -69 441 -43 C383 14 306 38 216 44 Q119 50 45 80')
    s=path(jaw('M296 -90 Q237 -71 184 -78 Q247 -61 327 -98 M312 -33 Q245 -20 192 -24 Q248 -7 344 -40 M45 -156 Q22 -124 40 -90 Q34 -124 66 -141'),ink)
      +path(jaw('M45 75 Q110 36 208 32 Q364 28 439 -50 Q363 42 221 43 Q114 51 45 75'),shade)
    if(ring)s+=band(jaw('M314 -32 L336 -39 L355 7 L332 17Z'))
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
// Draw through the wrist to the four bent fingers on the near side.
// In this frame x runs outwards, with the held wrist through the origin.
function grasp(c,b){
  const {E,W,grip,d,a}=b
  const local=p=>{const [x,y]=rot(sub(p,grip),-a); return [x*d,y]}
  const e=local(E), w=local(W), v=sub(w,e), axis=unit(v)
  const point=(t,r)=>xy(add(add(e,v,t),[axis[1],-axis[0]],r))
  const start='M'+point(-.04,-133)+' C'+point(.32,-148)+' '+point(.74,-94)+' '+point(1,-91)
  const outside=' C'+point(.74,95)+' '+point(.29,152)+' '+point(-.04,133)
  const thumb=d<0?' C-250 -404 -352 -392 -372 -300 C-386 -232 -318 -204 -300 -262 C-288 -304 -240 -308 -204 -284 C-138 -236 -148 -176 -159 -129':
    ' Q54 -257 -88 -231 C-184 -226 -236 -127 -184 -122 L-159 -129'
  const fingers=' C-241 -92 -221 -18 -176 -15 C-220 9 -209 79 -148 82 Q-164 146 -91 161 Q-79 209 -13 203 C63 184 179 110 182 27'
  const palm=d<0?' C201 -143 -91 -210 ':' Q179 -137 218 -214 Q242 -254 '
  const outline=start+thumb+fingers+palm+point(1,91)+outside
  let s=path(outline,c.skin,13)
  const pad=path('M-159 -129 Q-91 -158 -53 -111 Q-99 -136 -159 -129 M-190 -13 Q-113 -33 32 -127 Q-75 -25 -181 -6 M-158 82 Q-39 42 79 -55 Q-6 44 -153 94 M-99 159 Q-13 139 103 41 Q30 124 -90 170',ink)
    +path('M-208 -76 Q-184 -18 -144 -37 Q-177 5 -208 -41 M-192 28 Q-164 97 -31 16 Q-118 91 -164 73 Q-191 59 -192 28 M-144 97 Q-121 185 50 71 Q-55 163 -94 154 Q-143 144 -144 97 M-82 168 Q-30 226 153 85 Q-17 273 -82 168',c.shade)
    +path('M-192 -85 Q-156 -138 -87 -121 Q-164 -111 -192 -85 M-180 17 L-88 -24 Q-133 8 -180 17',c.rim,0,ink,.55)
  const stripe=(side,col)=>nib([[0,119,5],[.31,122,21],[.75,93,13],[1,81,1]].map(([t,r,k])=>[...add(add(e,v,t),[axis[1],-axis[0]],r*side),k]),col)
  s+=clip(c.id+'hold'+d,outline+'Z',stripe(d,c.rim)+stripe(-d,c.shade)+pad)
  if(d>0)s+=band('M-29 21 Q-23 60 15 91 L42 70 Q8 45 1 1Z')+path('M-15 18 L-2 9 Q11 47 27 58 Q3 49 -15 18','#fff4ba')+oval(7,49,10,7,'#fffada')
  return {arm:place(s,...grip,d,1,a/rad),hand:''}
}
function lowerArm(c,b){
  const {E,W,d,a,pose}=b, {rim,shade,skin}=c
  const flip=c.kneel&&pose==="open"?-Math.sign(c.sn||1):d*(c.cs<0&&!b.manual?-1:1)
  const [x,y]=rot(sub(E,W),-a), e=[x*flip,y], f=unit(e), N=[-f[1],f[0]], l=len(e)
  const q=(t,w)=>xy(add(add([0,0],f,t*l),N,w))
  const z=Math.min(.48,140/(l||1))
  const hand=palm(c,b)
  const broad=pose==='pull'&&d<0, wrist=broad?110:92
  const root=1+Math.min(.35,47/(l||1))
  const start='M'+q(root,-133)+' C'+q(.72,-160)+' '+q(.48,-107)+' '+q(z,-wrist)
    +' C'+q(z*.5,-wrist)+' '+(-wrist)+' -38 '+(-wrist)+' 0 '
  const end=' C'+wrist+' -38 '+q(z*.5,wrist)+' '+q(z,wrist)
    +' C'+q(.46,109)+' '+q(.76,151)+' '+q(root,133)
  const shape=start+hand.d+end
  const split=b.behind||pose==='cup'&&!c.lift
  // The far fist comes out from behind his collar: its back closes round instead of ending in a step.
  const tucked=b.behind&&broad
  // Both layers use the same gradient and silhouette. Carry the forearm
  // fill into the flaring palm, leaving only the outside edges inked.
  const fore=start+(tucked?'H'+wrist:pose==='pull'?'h-44v50H'+(wrist+44)+'v-50h-44':'v4H'+wrist+'v-4')+end
  const fist='M'+(-wrist)+' 0 '+(tucked?hand.d.replace('C175 226 110 103 110 0','C172 240 164 110 104 22 C70 -30 14 -52 -34 -50 C-82 -46 -108 -22 -110 0'):hand.d)
  const part=(outline,key,edge=outline)=>clip(c.id+key+d,outline+'Z',path(shape,skin))+path(edge,'none',12)
  const back=tucked?path(fist+'Z',skin,12)+clip(c.id+'tuck'+d,fist+'Z',path('M-150 -160H180V120Q86 0 -20 0 Q-80 2 -150 60Z',shade,0,ink,.6)):''
  const wrap=s=>place(s,...W,flip,1,a/rad)
  const inner=(N[0]*flip*Math.cos(a)-N[1]*Math.sin(a)) * c.lightSide >=0?1:-1
  const w=-inner
  let s=split?part(fore,'fore',start+'M'+wrist+' 0'+end):path(shape,skin,12)
  s+=path('M'+q(.995,128*w)+' C'+q(.72,154*w)+' '+q(.46,100*w)+' '+q(z,89*w)+' Q'+q(.46,65*w)+' '+q(.72,96*w)+' L'+q(.51,65*w)+' Q'+q(.76,90*w)+' '+q(.99,105*w)+'Z',shade,0,ink,.65)
    +path('M'+q(.99,126*inner)+' C'+q(.76,146*inner)+' '+q(.45,98*inner)+' '+q(z,90*inner)+' Q'+q(.52,84*inner)+' '+q(.58,88*inner)+' Q'+q(.82,114*inner)+' '+q(.99,116*inner)+'Z',rim)
  // What shows of the wrist behind his collar lies in the shadow of his head.
  if(tucked)s+=clip(c.id+'dusk'+d,fore+'Z',path('M'+q(-.2,-300)+' L'+q(.62,-300)+' L'+q(.62,300)+' L'+q(-.2,300)+'Z','#1d1220',0,ink,.86))
  if(!split)s+=hand.s
  if(c.big)s+=path('M'+q(.85,88*inner)+' Q'+q(.76,115*inner)+' '+q(.48,86*inner)+' Q'+q(.74,109*inner)+' '+q(.85,88*inner),rim,0,ink,.68)
  return {arm:wrap(s),hand:split?wrap((back||part(fist,'palm'))+hand.s):''}
}
// Perspective carries the rolled sleeve up the arm, exposing the elbow.
// The two edges round the very same hinge. At zero bend the cuff covers it.
function reaching(c,b){
  const {W,E,cuff:C,d,a}=b, q=c.b
  const closed=b.pose==='pull'
  const base=add(W,rot([0,(closed?445:423)*q],a))
  const axis=unit(sub(E,C)), run=unit(sub(base,E))
  const along=unit(add(run,axis,q)), normal=v=>[v[1],-v[0]]
  const local=(x,y)=>add(base,rot([x*d,y],a))
  const from=unit(add(run,sub(axis,run),q))
  const p=(u,v,w)=>xy(add(u,normal(v),w*d))
  const l=len(sub(base,E)), m=len(sub(E,C)), hand=closed?{
    d:'C-139 63 -191 85 -203 167 Q-216 241 -264 302 Q-280 343 -235 344 Q-177 337 -132 236 L-125 379 Q-124 476 -56 469 Q-19 520 45 483 Q108 498 133 430 Q188 425 188 343 C207 201 171 99 111 0',
    s:path('M-135 238 Q-117 180 -83 130 Q-107 203 -123 291 M-63 469 Q-86 329 -48 169 Q-62 368 -49 475 M39 484 Q12 344 47 211 Q30 340 53 484 M127 434 Q109 324 129 244 Q123 351 141 433',ink)
      +path('M-124 391 Q-98 463 -50 442 Q-21 492 42 462 Q103 471 127 407 Q168 402 185 339 Q181 416 131 423 Q109 488 45 477 Q-16 513 -57 463 Q-115 466 -124 391',c.shade)
      +path('M-188 160 Q-175 100 -101 41 Q-170 118 -188 160 M156 128 Q201 216 181 304 Q179 210 156 128',c.rim)
      +(d>0?band('M36 345 Q79 351 121 336 L125 369 Q72 384 38 376Z')+oval(92,358,11,7,'#fff4bf'):'')
  }:palm(c,b)
  const wrist=closed?111:92
  const edge=(side,reverse)=>{
    const w=side*(130+63*q), e=side*(128+54*q), r=wrist*side
    const dist=Math.min(l*.32,254)
    const A=p(add(C,from,-39),from,w), B=p(E,along,e), D=xy(local(r,0))
    const ab=[p(add(C,from,m*.45),from,w*1.04),p(add(E,along,-m*.24),along,e)]
    const bd=[p(add(E,along,dist),along,e),xy(local(r,-dist))]
    return reverse?' C'+bd.reverse().join(' ')+' '+B+' C'+ab.reverse().join(' ')+' '+A:
      'M'+A+' C'+ab.join(' ')+' '+B+' C'+bd.join(' ')+' '+D
  }
  const outline=edge(-1,false)+hand.d.replace(/(-?\d+) (-?\d+)/g,(_,x,y)=>xy(local(+x,+y)))+edge(1,true)
  let s=''
  for(const side of [-1,1]){
    const stroke=[[C,from,111+60*q,3],[E,along,113+49*q,31],[add(E,run,l*.5),run,96+32*q,24],[base,rot([0,1],a),83,0]]
    s+=nib(stroke.map(([p,v,w,r])=>[...add(p,normal(v),w*side),r]),side===c.lightSide?c.rim:c.shade,.72)
  }
  return {arm:path(outline,c.skin,13)+clip(c.id+'reach'+d,outline+'Z',s)+place(hand.s,...base,d,1,a/rad),hand:''}
}
// The shoulder seam runs down the back. The sleeve grows from its
// outside edge up to the cuff, which is higher on her left.
function raised(c,E,dir){
  const [x,y]=sub(E,c.neck), X=x*dir
  const p=(u,v)=>xy([X+u,y+v])
  const shape='M393 261 C485 196 '+p(-226,113)+' '+p(-149,-39)+
    ' Q'+p(21,-138)+' '+p(171,16)+' C'+p(174,227)+' 714 412 480 773 L329 535Z'
  const crease='M459 678 Q'+p(54,256)+' '+p(95,124)+' Q'+p(37,267)+' 459 678'+
    ' M466 570 Q'+p(-89,169)+' '+p(-39,112)+' Q'+p(-125,166)+' 466 570'
  return place(path(shape,c.rose,12)+path(crease,fold)+
    path('M467 653 Q'+p(22,199)+' '+p(97,152)+' Q'+p(-32,249)+' 467 653',seam)+
    path('M491 562 Q'+p(-81,243)+' '+p(23,105)+' Q'+p(-63,259)+' 491 562',shine)+
    path('M486 222 Q'+p(-132,141)+' '+p(-136,-22)+' Q'+p(-157,153)+' 486 222',dir===c.lightSide?c.rim:shine),
    ...c.neck,dir,1)
}
export function armArt(c,b){
  const {W,d,far}=b, E=b.cuff||b.E
  const S=c.bend?add(b.S,d<0?[95,-430]:[-90,-486],c.b):b.S
  const u=sub(E,S), v=c.bend?add(sub(W,E),sub(b.E,W),c.b):sub(W,E), r=len(u)
  const angle=Math.atan2(-u[0],u[1]), turn=Math.atan2(-v[0],v[1])
  const dir=d*(c.cs<0?-1:1), lit=dir*Math.cos(angle)*c.lightSide>0
  const col=far?c.roseDark:c.rose
  const width=c.size*(1-.065*Math.abs(b.depth))*(c.lift?1.14:c.hug?1.085:1+(c.b||0)*.62)
  const cap=(c.pulling?57:c.hug?d<0?55:82:138)*width
  // The sleeve cap keeps its volume when the arm points at the lens.
  const p=(x,t)=>n(x*width)+' '+n(t*r)
  const top='M'+p(-137,.15)+' C'+p(-126,.02)+' -99 '+n(-cap*.87)+' 4 '+n(-cap)+' C142 '+n(-cap*1.08)+' '+p(184,.04)+' '+p(185,.22)+' C'+p(186,.54)+' '+p(140,.66)+' '+p(196,.81)+' Q'+p(219,.93)+' '+p(136,1.035)+' Q'+p(24,1.11)+' '+p(-156,1.02)+' C'+p(-243,.88)+' '+p(-158,.76)+' '+p(-165,.57)+' Q'+p(-166,.35)+' '+p(-137,.15)+'Z'
  // Only the outside silhouette is inked at full weight.
  let s=path(top,col)+path(top.slice(0,top.lastIndexOf(' Q')),'none',6,seam)
    +path('M'+p(185,.22)+top.slice(top.indexOf(' C'+p(186,.54)),top.lastIndexOf(' Q')),'none',12)
    +path('M'+p(-157,.315)+' Q'+p(-150,.222)+' '+p(-137,.15),'none',6,seam)
  const dark=far?'#41263a':'#5f3546'
  s+=path('M'+p(-126,.18)+' Q'+p(-166,.39)+' '+p(-158,.66)+' L'+p(-176,.768)+' Q'+p(-113,.656)+' '+p(-32,.35)+' L'+p(-126,.59)+' Q'+p(-88,.46)+' '+p(-126,.18),dark,0,ink,.68)
    +path('M'+p(-165,.85)+' C'+p(-90,.71)+' '+p(157,.68)+' '+p(173,.92)+' Q'+p(69,.735)+' '+p(-165,.85),dark)
    +path('M'+p(-161,.85)+' Q'+p(24,.744)+' '+p(116,.855)+' Q'+p(-14,.786)+' '+p(-161,.87),ink)
    +path('M'+p(160,.735)+' Q'+p(136,.565)+' '+p(164,.37)+' Q'+p(117,.56)+' '+p(135,.665),shine,0,ink,.57)
    +path('M3 '+n(-cap+6)+' C121 '+n(-cap*1.1)+' '+p(181,.04)+' '+p(178,.27)+' Q'+p(174,.55)+' '+p(154,.57)+' C'+p(185,.22)+' '+p(153,.18)+' '+p(130,.045)+' Q'+p(140,.117)+' '+p(85,.24)+' Q'+p(160,.02)+' 3 '+n(-cap+6),lit?c.rim:'#cd8482',0,ink,lit?.85:.57)
  for(let i=0;i<4;i++){
    const t=.748+i*.021, x=-169+12*i
    s+=path('M'+p(x,t)+' Q'+p(-65+i*10,.62+i*.036)+' '+p(55+i*26,.36+i*.111)
      +' Q'+p(-29+i*10,.619+i*.036)+' '+p(x,t),i===3?seam:fold)
  }
  s+=path('M'+p(-155,.27)+' Q'+p(-95,.17)+' '+p(53,.13)+' Q'+p(-81,.18)+' '+p(-144,.31),fold)
  if(c.big) s+=path('M'+p(-133,.17)+' C'+p(-81,.023)+' '+p(46,-.08)+' '+p(146,.072)+' C'+p(56,-.11)+' '+p(-95,.009)+' '+p(-133,.17),seam)
    +path('M'+p(-133,.195)+' Q'+p(-30,.032)+' '+p(62,.016)+' Q'+p(-34,.006)+' '+p(-133,.195),shine)
  const upper=c.lift?raised(c,E,dir):place(s,...S,dir,1,angle/rad)
  // Rolled cloth seen from the bore. The top lip overlaps the forearm.
  const bore='M-185 -106 C-168 -221 81 -252 162 -140 Q236 -47 190 63 C143 171 -83 157 -155 97 Q-221 39 -185 -106Z'
  let roll=path(bore,col,12)
    +path('M-187 -74 Q-132 -228 93 -179 Q-115 -204 -187 -36Z',shine)
    +path('M-174 56 C-204 -81 -4 -168 146 -67 Q5 -148 -142 -15Z',fold)
    +path('M-154 89 C-207 -13 -93 -103 29 -94 C142 -93 210 -9 174 76 Q132 146 -26 133 Q-111 125 -154 89Z',seam,9)
    +path('M-147 79 C-177 6 -97 -76 24 -71 Q152 -63 162 44 Q95 120 -31 118 Q-128 113 -147 79Z',ink)
    +path('M163 -125 Q247 16 145 100 Q189 48 183 -21 L177 11 Q185 -56 163 -125',lit?c.rim:shine)
    +path('M-181 -81 Q-214 18 -160 79 Q-189 5 -155 -71Z',lit?fold:c.rim)
  const rollScale=c.bend?1+.39*c.b:Math.min(width,1.04)
  const cuff=place(roll,...E,dir*rollScale,rollScale,turn/rad)
  const lip=place(path('M-171 52 C-206 -62 -90 -139 20 -129 Q170 -123 180 38 Q161 6 140 -4 C82 -52 -77 -58 -141 1 Q-163 20 -171 52Z',col)
    +path('M-174 52 C-155 -75 131 -71 180 38 Q146 -51 -3 -52 Q-155 -53 -174 52',ink)
    +path('M-169 14 Q-124 -115 76 -91 Q-93 -92 -169 14',shine)
    +path('M-177 25 Q-156 -129 -8 -131 Q-162 -113 -177 25',fold),...E,dir*rollScale,rollScale,turn/rad)
  const {arm,hand}=c.bend?reaching(c,b):c.hug&&b.pose==='grip'?grasp(c,b):lowerArm(c,b)
  return {upper,lower:cuff+arm+lip,hand}
}
