import {rad,ink,clamp,mix,path,place,nib,oval,xy} from './ink.mjs'
import {add,sub,len,unit,rot,hinge,sign,sides} from './nell-rig.mjs'
import {colours} from './nell-dress.mjs'
import {nellHead} from './nell-head.mjs'
import {posy} from './nell-photo.mjs'
import {satin,sleeve,roadBody,roadVeil,train,bridalGown,bridalVeil} from './nell-satin.mjs'

function frame(o,origin,k){
  const scale=o.k/k, O=[o.x,o.y]
  const screen=p=>add(O,sub(p,origin),scale)
  const local=p=>add(origin,sub(p,O),1/scale)
  const wrap=s=>s?'<g stroke-linecap="round" stroke-linejoin="round" transform="translate('+O.join(' ')+') scale('+scale+') translate('+origin.map(x=>-x).join(' ')+')">'+s+'</g>':''
  return satin(colours({o,screen,local,wrap,scale,k,at:{},miss:{L:0,R:0}}))
}

function head(c,centre,yaw,roll){
  const {o,screen,local}=c,h=o.head||{}
  const [x,y]=screen(centre)
  c.H=local([h.x??x,h.y??y])
  c.roll=h.roll??roll
  const p=screen(c.H)
  const v=h.look?rot(sub(h.look,p),-c.roll*rad):[0,0]
  const look=v.map(a=>a/Math.max(len(v),o.k*1.65))
  if(h.mode==='off')return {back:'',front:''}
  const face=nellHead({...h,x:p[0],y:p[1],k:o.k,roll:c.roll,yaw:h.yaw??yaw,look,
    light:o.light,wet:c.wet,t:o.t,bodyView:true,wedding:true,portrait:o.pose==='portrait',ribbon:'joined'})
  for(const key of ['eyeL','eyeR','chin','mouth'])c.at[key]=face.at[key]
  return face
}
function points(c,fields,s=''){
  for(const [key,p] of Object.entries(fields))c.at[key+s]=c.screen(p)
}
function arm(c,s,S,pole,rest,dir){
  const {o,k,local}=c, d=sign(s), h=o['hand'+s], road=o.pose==='road'
  const pose=h?.pose||(road?'pull':'limp'), cheek=pose==='cheek'
  const scale=k*.001*(pose==='pull'?(road&&d===1?1.12:.9):1)
  let a=((h?.dir??dir)-90)*rad, g=h?.at?local(h.at):rest
  if(cheek){
    a=Math.PI+c.roll*rad*.55
    if(!h?.at)g=add(c.H,rot([d*.346*k,.169*k],c.roll*rad))
  }
  const offset=rot(cheek?[-d*205*scale,267*scale]:[0,(pose==='pull'?(road&&d>0?374:290):pose==='open'?328:219)*scale],a)
  const target=sub(g,offset), reach=sub(target,S), over=Math.max(0,len(reach)-2.745*k)
  const W=add(target,unit(reach),-over), grip=add(W,offset)
  c.miss[s]=over*c.scale
  if(cheek)pole=add(W,o.pose==='road'?[d*48,288]:[d*165,330])
  const E=hinge(S,W,pole,k*1.448,k*1.298)
  points(c,{shoulder:S,elbow:E,wrist:W,grip},s)
  return {...sleeve(c,{S,E,W,d,a,pose,scale}),cheek,grip,E}
}

function finish(c,back,front,hands,face,cup){
  const {wrap,at,miss}=c
  let bead=''
  if(c.wet&&at.chin){
    const [x,y]=c.local(at.chin)
    bead=place(path('M-1 -5 C1 4 -5 9 -2 13 Q1 17 2 12 C4 9 1 4 -1 -5','#f6dfcf',.8,'#84564e',.86)
      +oval(-.6,11,1,1.9,'#fffae9'),x,y,c.wet,c.wet)
  }
  return {back:wrap('<defs>'+c.defs+'</defs>')+back,front:wrap(front),hands:wrap(hands),
    head:face.front+wrap(bead+cup),at,miss:miss.L||miss.R?miss:null}
}
export function road(o){
  const c=frame({...o,wet:o.wet??1},[760,1660],240)
  const held=sides.some(s=>o['hand'+s]?.pose==='cheek')
  const face=head(c,held?[780,493]:[614,622],held?-20:0,held?-8:-48)
  const R=arm(c,'R',[655,786],[602,1074],[450,1040],165)
  const L=arm(c,'L',[972,753],[846,1074],[467,1115],189)
  points(c,{neck:[800,600],collar:[800,782],waist:[757,1088],hipL:[952,1300],hipR:[688,1252],
    kneeL:[533,1339],kneeR:[440,1430],ankleL:[1020,1550],ankleR:[912,1610]})
  const veil=o.veil===false?'':roadVeil(c,c.H)
  const front=train(c)+R.upper+roadBody(c)+neckScrap(c,[R,L],[823,647],1.08,-25)+L.upper
  const arms=[R,L], lower=cheek=>arms.filter(a=>a.cheek===cheek).map(a=>a.lower).join('')
  return finish(c,c.wrap(veil)+face.back,front,lower(false),face,lower(true))
}

// Express moving grips in the frame of the neck, including the road tilt.
export function neckScrap(c,arms,centre,scale,angle=0){
  if(c.o.ribbon?.none||c.o.ribbon?.scrap==null)return ''
  const local=arms.map(a=>({grip:add([425,310],rot(sub(a.grip,centre),-angle*rad),1/scale)}))
  return place(place(scrap(c,local),-425,-310),...centre,scale,scale,angle)
}
function scrap(c,arms){
  const r=c.o.ribbon
  if(r?.none||r?.scrap==null)return ''
  const t=clamp(r.scrap),d=c.o.handR?.pose==='pull'?-1:1
  const p=arms[d>0?1:0].grip
  const knot=[425+d*(7+27*t),336-22*t], [x,y]=knot
  const silk=(pts)=>nib(pts.map(([u,v,w])=>[u,v,w+5]))+nib(pts,'#1f5543')
    +nib(pts.map(([u,v,w])=>[u-2,v-2,w*.25]),'#648b6a')
  let s=silk([[382,301+5*t,11],[394,319-8*t,14],[425,y+1,15],[453,319-8*t,14],[466,301+5*t,10]])
  s+=silk([knot.concat(11),[x-d*11,y+28,16],[x-d*24,y+53-13*t,11]])
  const end=[mix(x+d*21,p[0],t),mix(y+65,p[1],t)]
  s+=silk([[x,y,13],[(x+end[0])*.5+d*(9-3*t),(y+end[1])*.5+4*t,15-2*t],end.concat(13)])
  return s+place(path('M-10 -6 Q-2 -15 10 -6 L8 9 Q0 14 -8 8Z','#13372e',2.6)+path('M-7 5 Q-8 -10 8 -6 Q-3 -3 -7 5','#598666'),x,y,d,1,18*d)
}
export function bride(o){
  if(o.pose==='portrait')return portrait(o)
  const c=frame(o,[425,310+5.31*245],245)
  const turn=Math.sin((o.yaw||0)*rad)
  const face=head(c,[425+turn*27,159],o.yaw||0,0)
  const arms=sides.map(s=>{
    const d=sign(s),pull=o['hand'+s]?.pose==='pull'
    return arm(c,s,[420+d*(153-26*turn*turn),403],[420+201*d,662],[420+d*211,975],pull?(d>0?224:316):90)
  })
  const gown=bridalGown(c)
  points(c,{neck:[425,310],collar:[425,399],waist:[413,808]})
  const veil=o.veil===false?'':bridalVeil(c)
  const lower=cheek=>arms.filter(a=>a.cheek===cheek).map(a=>a.lower).join('')
  return finish(c,c.wrap(veil)+face.back,gown.base+arms.map(a=>a.upper).join('')+gown.body+scrap(c,arms),lower(false),face,lower(true))
}
function portrait(options){
  const h={face:'alive',roll:-6,yaw:-10,...options.head}
  const o={...options,head:h,yaw:0,wet:0}
  const c=frame(o,[425,310],245)
  const face=head(c,[425+Math.sin(rad*h.roll)*86,166],-10,-6)
  const gown=bridalGown(c)
  const arms=sides.map(s=>{
    const d=sign(s),S=[420+d*153,403],E=d>0?[625,660]:[193,660],W=d>0?[505,850]:[326,850]
    points(c,{shoulder:S,elbow:E,wrist:W,grip:[415+d*32,835]},s)
    return sleeve(c,{S,E,W,d,bouquet:true})
  })
  points(c,{neck:[425,310],collar:[425,399],waist:[413,808]})
  const bottom=c.at.chin?c.local(c.at.chin)[1]+4*c.k:1260
  const base='<clipPath id="'+c.id+'frame"><rect width="900" height="'+bottom+'"/></clipPath>'
  const crop=s=>'<g clip-path="url(#'+c.id+'frame)">'+s+'</g>'
  return finish(c,c.wrap(bridalVeil(c))+face.back,base+crop(gown.base)+arms.map(a=>a.upper).join('')+gown.body,
    arms.map(a=>a.lower).join('')+crop(posy()),face,'')
}
