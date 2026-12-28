import {clamp, mix, ss, rad} from './ink.mjs'

export const add=([x,y],[u,v],k=1)=>[x+u*k,y+v*k]
export const sub=(p,q)=>add(p,q,-1)
export const len=p=>Math.hypot(...p)
export const unit=p=>len(p)?p.map(v=>v/len(p)):[0,1]
export const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
export const sides=['R','L'], sign=s=>s==='L'?1:-1
const limit=(a,l,h)=>Math.max(l,Math.min(h,a))
export function rig(o){
  const k=o.k, origin=[o.x,o.y], local=p=>sub(p,origin).map(v=>v*1000/k)
  const screen=p=>add(origin,p,k/1000)
  const angle=(o.yaw||0)*rad, sn=Math.sin(angle), cs=Math.cos(angle)
  const kneel=o.pose==='kneelPull', hands=sides.map(s=>o['hand'+s])
  const targets=hands.filter(h=>h?.at).map(h=>local(h.at))
  const mean=targets.reduce((p,q)=>add(p,q,1/targets.length),[0,0])
  const pulling=kneel&&hands.every(h=>h?.pose==='pull'&&h.at)
  const rise=pulling?1:kneel&&targets.length?ss(-2440,-1740,mean[1]):0
  const size=1+.205*rise, lean=(o.lean||0)*rad
  const effort=Math.sin(lean)/Math.sin(9*rad)
  const turn=Math.abs(sn), side=mean[0]<0?-1:1
  const squat=!kneel&&targets.length?400*ss(-2200,-1550,mean[1]):0
  const waist=[kneel?-181*sn*(1-rise):0,kneel?-2000-1050*rise:-4230+squat]
  const tilt=(kneel&&targets.length?limit((mean[0]-waist[0])/5800,-.34,.26):0)+side*Math.sin(lean)
  const neck=add(waist,[tilt*1200*size,(-1080-(kneel?121:0)+70*rise+145*Math.abs(tilt)+340*Math.sin(lean))*size])
  if(pulling){
    neck[0]=waist[0]-579-126*effort
    neck[1]=waist[1]-1173+134*effort
  }
  const tiltY=pulling?.075:sn*(kneel&&targets.length?.176:0)+rise*.169
  // Horizontal slices have their own centre, so a lean can coexist with
  // a level shoulder girdle. The belt stays on the pelvis.
  function body(u,v){
    const t=clamp(v/1080)
    if(pulling){
      // The rib cage tilts forward above a belt fixed to the pelvis.
      const axis=ss(0,1150,v)
      return [mix(neck[0],waist[0],axis)+u*size,
        mix(neck[1],waist[1],t)+u*size*mix(tiltY,-.14,ss(440,1010,v))+(v-1080*t)*size]
    }
    return [mix(neck[0],waist[0],t)+u*size, mix(neck[1],waist[1],t)+u*size*tiltY*(1-.5*t)+(v-1080*t)*size]
  }
  const span=475*cs, shoulder=s=>pulling?add(neck,s==='R'?[-609,158]:[764,257]):body(sign(s)*span,287+sign(s)*sn*27+
    (kneel&&targets.length?Math.max(0,-sign(s)*sn)*65*(1-rise):0))
  const at={waist,neck}
  const info={}
  for(const s of sides){
    const d=sign(s), h=o['hand'+s], S=shoulder(s)
    const pose=h?.pose||'limp', manual=!!h?.at, g=manual?local(h.at):add(S,[d*cs*195+sn*60,2605])
    const [dx,dy]=sub(g,S), r=len([dx,dy])
    // Forward is down in the palm drawing. Supplied directions use the
    // usual screen convention, zero to the right, clockwise in degrees.
    let a=Math.atan2(-dx,dy)
    const facing=cs>=0?1:-1
    if(pose==='pull')a=d>0?.57:0
    else if(pose==='cup')a=d*2.08
    else if(pose==='limp')a=manual?d*facing*.67:d*facing*.085
    else if(dy<120&&Math.abs(dx)<540)a=d*facing*2.8
    else if(kneel&&Math.abs(dx)>900)a=-Math.sign(dx)*1.71
    else if(r<1570)a+=d*facing*.44
    if(h?.dir!=null)a=(h.dir-90)*rad
    const reach=pose==='cup'?258:pose==='open'?272:209
    const offset=rot(pose==='pull'?(d<0?[257,433]:[24,260]):[0,reach],a), W=sub(g,offset)
    info[s]={d,pose,manual,g,a,offset,W,behind:!!h?.behind}
  }
  // Move both shoulders together before limiting either arm. A change
  // of reach is paid for at the waist, never in the lower body.
  const upper=pulling?1440:1300,lower=pulling?1240:1210
  for(let i=0;i<8;i++){
    let move=[0,0]
    for(const s of sides){
      const delta=sub(info[s].W,shoulder(s)), over=len(delta)-upper-lower+18
      if(over>0)move=add(move,unit(delta),over*.8)
    }
    const proposed=add(neck,move), diff=sub(proposed,waist)
    neck[0]=waist[0]+limit(diff[0],-980,980)
    neck[1]=waist[1]+limit(diff[1],-1370,-490)
  }
  let miss={L:0,R:0}
  for(const s of sides){
    const arm=info[s], {d,pose,manual,offset}=arm
    const S=shoulder(s), v=sub(arm.W,S), dist=Math.min(len(v),upper+lower), u=unit(v)
    const W=add(S,u,dist), grip=add(W,offset)
    miss[s]=Math.max(0,len(v)-dist)*k/1000
    // A bend pole in the image plane, with depth taking up the unused
    // length of each bone. Intersect the two projected reach discs.
    const facing=cs>=0?1:-1, outward=d*facing
    const base=limit((dist*dist+upper*upper-lower*lower)/(2*(dist||1)),0,upper)
    const normal=[u[1],-u[0]]
    let pole=[outward*(330-210*turn)-sn*238,920]
    if(!manual)pole=[d*cs*228-sn*132,1260]
    else if(pulling)pole=d>0?[-319+245*effort,1394-158*effort]:[-632+7*effort,1122-180*effort]
    else if(pose==='pull')pole=d>0?[-165,1208]:[-767,1090]
    else if(pose==='cup')pole=[outward*364,1010]
    else if(pose==='limp')pole=[outward*73,941]
    else if((v[1]<-90||dist<360)&&Math.abs(v[0])<520)pole=[outward*835,500]
    else if(turn>.6)pole=d*sn>0?[sn*685,24]:[sn*(kneel?710:448),kneel?626:538]
    const dot=p=>p[0]*pole[0]+p[1]*pole[1]
    let along=limit(dot(u),dist-lower,upper)
    const maxB=Math.sqrt(Math.max(0,upper**2-base**2))
    const bend=limit(dot(normal),-maxB,maxB)
    const depth=Math.sqrt(Math.max(0,lower**2-bend**2))
    along=limit(along,dist-depth,Math.sqrt(Math.max(0,upper**2-bend**2)))
    const E=add(add(S,u,along),normal,bend)
    Object.assign(arm,{S,E,W,grip,far:pulling?d<0:d*sn>.02,depth:d*sn})
    for(const [key,p] of Object.entries({shoulder:S,elbow:E,wrist:W,grip,hip:[waist[0]+d*cs*305,waist[1]+497],
      knee:[d*cs*190+sn*(kneel?854:12),kneel?-280:-1470],
      ankle:[d*cs*(kneel?111:134)-sn*(kneel?817:0),kneel?-395:-400+d*sn*27]}))at[key+s]=p
  }
  at.collar=body(pulling?-91:sn*211-62*rise,216)
  return {o,screen,local,at,info,body,sn,cs,angle,turn,size,tiltY,rise,kneel,pulling,waist,neck,miss:miss.L||miss.R?miss:null}
}

