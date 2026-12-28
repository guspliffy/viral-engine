import {rad,ink,clamp,mix,path,place,nib,oval,xy} from './ink.mjs'
import {add,sub,len,unit,rot,hinge,sign,sides} from './nell-rig.mjs'
import {colours} from './nell-dress.mjs'
import {nellHead} from './nell-head.mjs'
import {satin,sleeve,roadBody,roadVeil,train} from './nell-satin.mjs'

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
    light:o.light,wet:c.wet,t:o.t,bodyView:true,ribbon:'joined'})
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
  if(cheek)pole=add(W,[d*48,288])
  const E=hinge(S,W,pole,k*1.448,k*1.298)
  points(c,{shoulder:S,elbow:E,wrist:W,grip},s)
  return {...sleeve(c,{S,E,W,d,a,pose,scale}),cheek,grip,E}
}

function finish(c,back,front,hands,face,cup){
  const {wrap,at,miss}=c
  return {back:wrap('<defs>'+c.defs+'</defs>')+back,front:wrap(front),hands:wrap(hands),
    head:face.front+wrap(cup),at,miss:miss.L||miss.R?miss:null}
}
export function road(o){
  const c=frame({...o,wet:o.wet??1},[760,1660],240)
  const held=sides.some(s=>o['hand'+s]?.pose==='cheek')
  const face=head(c,held?[780,493]:[610,622],held?-20:-4,held?-8:-48)
  const R=arm(c,'R',[655,786],[605,1074],[450,1040],174)
  const L=arm(c,'L',[972,753],[846,1074],[467,1115],189)
  points(c,{neck:[800,600],collar:[800,782],waist:[757,1088],hipL:[952,1300],hipR:[688,1252],
    kneeL:[533,1339],kneeR:[440,1430],ankleL:[1020,1550],ankleR:[912,1610]})
  const veil=o.veil===false?'':roadVeil(c,c.H)
  const front=train(c)+R.upper+roadBody(c)+L.upper
  const arms=[R,L], lower=cheek=>arms.filter(a=>a.cheek===cheek).map(a=>a.lower).join('')
  return finish(c,c.wrap(veil)+face.back,front,lower(false),face,lower(true))
}
