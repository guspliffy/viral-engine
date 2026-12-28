import {clamp, mix, ss, rad} from './ink.mjs'

export const add=([x,y],[u,v],k=1)=>[x+u*k,y+v*k]
export const sub=(p,q)=>add(p,q,-1)
export const len=p=>Math.hypot(...p)
export const unit=p=>len(p)?p.map(v=>v/len(p)):[0,1]
export const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
export const sides=['R','L'], sign=s=>s==='L'?1:-1
const limit=(a,l,h)=>Math.max(l,Math.min(h,a))

const between=(a,b,t)=>add(a,sub(b,a),t)
// Find the closest elbow to the acting pose inside BOTH projected bone
// lengths. The intersections are continuous even at full extension.
export function hinge(S,W,pole,u,l){
  const project=(c,r)=>add(c,unit(sub(pole,c)),Math.min(len(sub(pole,c)),r))
  const a=project(S,u), b=project(W,l)
  if(len(sub(a,W))<=l)return a
  if(len(sub(b,S))<=u)return b
  const v=sub(W,S), axis=unit(v), normal=[axis[1],-axis[0]]
  const x=(len(v)**2+u*u-l*l)/(2*len(v))
  const y=Math.sqrt(Math.max(0,u*u-x*x))
  return add(add(S,axis,x),normal,sub(pole,S).reduce((s,z,i)=>s+z*normal[i],0)<0?-y:y)
}

// Each leg has half a cycle of support. Re-sample the ground at contact
// in screen space, so camera advance and the changing scale cancel out.
function stride(c,d){
  const {o,local}=c
  const phase=(o.step||0)+(d>0?.5:0), u=phase-Math.floor(phase)
  const last=t=>o.past?o.past(1.2*t):{...o,y:o.y-1.10*o.k*t}
  const contact=t=>{
    const p=last(t)
    return local([p.x+d*.108*p.k,p.y])
  }
  const swing=clamp(2*u-1), lift=Math.sin(swing*Math.PI)
  const toe=between(contact(u),contact(0),ss(0,1,swing))
  toe[0]+=d*lift*117
  toe[1]-=lift*179
  const depth=.5-.5*Math.cos(Math.PI*2*u)
  const ankle=add(toe,[d*(-29+depth*63),-331-128*depth])
  const knee=[d*(163+35*depth)+c.waist[0]*.68,-1550-136*lift]
  return {toe,ankle,knee,depth,lift}
}

function action(c){
  const {o,local,sn,cs}=c, walk=o.pose==='walk', hug=o.pose==='hug'
  const lift=o.head?.mode==='held', bend=o.pose==='bend', b=bend?clamp(o.bend??0):0
  const lean=hug?ss(0,8,Math.abs(o.yaw||0)):0
  const phase=2*Math.PI*(o.step||0), sway=Math.sin(phase), pass=Math.cos(phase)
  const bob=-61*sway*sway, shift=walk?-68*sway:0
  const waist=walk?[shift,-4160+bob]:hug?[55-25*lean,-3990-30*lean]:
    lift?[54,-4230]:[-152*b,-4230+1880*b-220*Math.sin(Math.PI*b)]
  const neck=walk?[shift*.68,-5346+bob]:hug?[90-100*lean,-5360+90*lean]:
    lift?[54,-5556]:[-105*Math.sin(Math.PI*b),-5310+2319*b]
  const tiltY=walk?.036*sway:hug?.135*lean:0
  const body=(x,y)=>{
    const t=clamp(y/1080)
    const w=hug?mix(1.31,1.1,t):walk?1.06:lift?1.17:1
    return [mix(neck[0],waist[0],t)+x*w-(hug?100*(1-lean)*Math.sin(t*Math.PI):0),
      mix(neck[1],waist[1],t)+x*tiltY*(1-t*1.52)+y-1080*t]
  }
  const at={neck,waist,collar:bend?add(neck,[0,180*(1-b)]):body(walk?30:0,walk?158:224)}
  const info={}, miss={L:0,R:0}
  Object.assign(c,{waist,neck,body,at,info,walk,hug,lift,bend,b,lean,tiltY,phase,
    turn:Math.abs(sn),rise:0,size:hug?1.03:1,legs:{}})
  for(const s of sides){
    const d=sign(s), h=o['hand'+s], side=d<0, out=lift?-d:d
    const pose=h?.pose||(lift?'cup':'limp')
    let S,P,a=0,offset,rest
    if(walk){
      S=add(neck,[d*495-13,321+d*22*sway])
      P=add(S,[d*187,1000+d*68*pass])
      rest=add(neck,[d*(812+48*sway)-54,2455+d*68*pass])
      a=d*.085+.115*pass
      offset=rot([0,202],a)
      c.legs[s]=stride(c,d)
    }else if(lift){
      S=add(neck,[out*415,616])
      P=add(neck,out<0?[-722,-73]:[873,59])
      rest=local([o.head.x+out*o.k*.46,o.head.y+o.k*.29])
      a=out*(Math.PI-.29)
      offset=rot([0,224],a)
    }else if(hug){
      S=between(side?[-684,-5121]:[647,-5121],side?[-677,-5103]:[510,-4943],lean)
      P=between(side?[-1000,-3963]:[790,-4037],side?[-1110,-3723]:[510,-3843],lean)
      rest=add(P,[-d*500,1190])
      if(pose==='grip'){
        const resting=side?150:200
        a=((h?.dir??resting)-resting)*rad
        offset=rot(side?[-169,366]:[-170,353],a)
      }else{
        a=d*(side?.65:.42)
        offset=rot([0,217],a)
      }
    }else{
      S=add(neck,between([d*475,287],side?[-1140,-430]:[747,-160],b))
      P=add(S,between([d*332,1208],side?[-578,1310]:[397,1380],b))
      rest=add(S,[d*55,2480])
      a=d*mix(.24,side?.985:1.034,b)
      offset=between(rot([0,258],d*.24),side?[453,598]:[-667,560],b)
    }
    if(h?.dir!=null&&pose!=='grip'){
      a=(h.dir-90)*rad
      offset=rot([0,len(offset)],a)
    }
    const g=h?.at?local(h.at):rest
    const upper=hug?1447:1300+b*145, lower=hug?1295:1210+b*85
    const v=sub(sub(g,offset),S), dist=Math.min(len(v),upper+lower)
    const W=add(S,unit(v),dist), grip=add(W,offset)
    miss[s]=(len(v)-dist)*o.k/1000
    const E=hinge(S,W,P,upper,lower)
    const cuff=bend?between(E,add(neck,side?[-1485,112]:[909,554]),b):E
    info[s]={d,pose,manual:!!h?.at||lift,g,a,offset,W,S,E,cuff,grip,far:false,behind:!!h?.behind,depth:0}
    const leg=c.legs[s]
    for(const [key,p] of Object.entries({shoulder:S,elbow:E,wrist:W,grip,
      hip:add(waist,[out*305,497]),knee:leg?.knee||[out*182,-1470],
      ankle:leg?.ankle||[out*134,-400]}))at[key+s]=p
  }
  c.miss=miss.L||miss.R?miss:null
  return c
}
export function rig(o){
  const k=o.k, origin=[o.x,o.y], local=p=>sub(p,origin).map(v=>v*1000/k)
  const screen=p=>add(origin,p,k/1000)
  const angle=(o.yaw||0)*rad, sn=Math.sin(angle), cs=Math.cos(angle)
  if(['walk','bend','hug'].includes(o.pose)||o.head?.mode==='held')
    return action({o,screen,local,sn,cs,angle})
  const kneel=o.pose==='kneelPull', hands=sides.map(s=>o['hand'+s])
  const targets=hands.filter(h=>h?.at).map(h=>local(h.at))
  const mean=targets.reduce((p,q)=>add(p,q,1/targets.length),[0,0])
  const pulling=kneel&&hands.every(h=>h?.pose==='pull'&&h.at)
  const rise=pulling?1:kneel&&targets.length?ss(-2440,-1740,mean[1]):0
  const size=1+.205*rise, lean=(o.lean||0)*rad
  const effort=Math.sin(lean)/Math.sin(9*rad)
  const turn=Math.abs(sn), side=mean[0]<0?-1:1
  // sink 0..1: from standing down onto her knees, seen from the front; the skirt settles on the floor and the hands fold in her lap.
  const sink=o.pose==='stand'?clamp(o.sink??0):0, lap=ss(.25,1,sink)
  const squat=sink?1900*sink:!kneel&&targets.length?400*ss(-2200,-1550,mean[1]):0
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
    const pose=h?.pose||'limp', nearFace=pose==='cheek'||pose==='clasp'
    const manual=!!h?.at||nearFace
    const roll=(o.head?.roll||0)*rad
    const g=h?.at?local(h.at):pose==='clasp'?add(neck,[d*135,339]):
      pose==='cheek'?add(neck,[d*372+Math.sin(roll)*191,-156+d*Math.sin(roll)*267]):
      between(add(S,[d*cs*195+sn*60,2605]),[waist[0]+d*52,waist[1]+930-d*20],lap)
    const [dx,dy]=sub(g,S), r=len([dx,dy])
    // Forward is down in the palm drawing. Supplied directions use the
    // usual screen convention, zero to the right, clockwise in degrees.
    let a=Math.atan2(-dx,dy)
    const facing=cs>=0?1:-1
    if(pose==='pull')a=d>0?.57:0
    else if(pose==='cup')a=d*2.08
    else if(pose==='limp')a=manual?d*facing*.67:d*facing*mix(.085,.72,lap)
    else if(dy<120&&Math.abs(dx)<540)a=d*facing*2.8
    else if(kneel&&Math.abs(dx)>900)a=-Math.sign(dx)*1.71
    else if(r<1570)a+=d*facing*.44
    if(nearFace)a=Math.PI
    if(h?.dir!=null)a=(h.dir-90)*rad
    const reach=pose==='grip'?330:pose==='cup'?258:pose==='open'?272:209
    const offset=rot(pose==='clasp'?[d*50,193]:pose==='cheek'?[-d*205,267]:pose==='pull'?(d<0?[257,433]:[24,260]):[0,reach],a), W=sub(g,offset)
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
    if(!manual)pole=[d*cs*mix(228,520,lap)-sn*132,1260]
    else if(pose==='clasp'||pose==='cheek')pole=[W[0]-S[0]+outward*(pose==='cheek'?185:235),W[1]-S[1]+1060]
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
    const E=pose==='cheek'||pose==='clasp'?hinge(S,W,add(S,pole),upper,lower):add(add(S,u,along),normal,bend)
    Object.assign(arm,{S,E,W,grip,far:pulling?d<0:o.sink==null&&d*sn>.02,depth:d*sn})
    for(const [key,p] of Object.entries({shoulder:S,elbow:E,wrist:W,grip,hip:[waist[0]+d*cs*305,waist[1]+497],
      knee:[d*cs*190+sn*(kneel?854:12),kneel?-280:-1470],
      ankle:[d*cs*(kneel?111:134)-sn*(kneel?817:0),kneel?-395:-400+d*sn*27]}))at[key+s]=p
  }
  at.collar=body(pulling?-91:sn*211-62*rise,216)
  return {o,screen,local,at,info,body,sn,cs,angle,turn,size,tiltY,rise,kneel,pulling,sink,waist,neck,miss:miss.L||miss.R?miss:null}
}

