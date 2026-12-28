import {ink,clamp,rad,nib} from './ink.mjs'
import {rig,add,sub,sides,rot,unit,len} from './nell-rig.mjs'
import {colours,blouse,dress} from './nell-dress.mjs'
import {armArt} from './nell-arms.mjs'
import {nellHead} from './nell-head.mjs'

// A delayed step response, sampled on the source motion. The alternating
// lobes return to zero without leaving a drift on a stationary track.
export function swing(track,t){
  const at=s=>track(t-s)
  const lobe=s=>add(add(at(s),at(s-.064),.5),at(s+.064),.5).map(x=>x*.5)
  const rest=lobe(.328), p=at(0)
  let q=rest
  for(const [s,w] of [[.59,-.57],[.86,.31],[1.13,-.14],[1.4,.045]])q=add(q,sub(lobe(s),rest),w)
  return {x:q[0],y:q[1],roll:24*Math.tanh((q[0]-p[0])/114)}
}
function pendant(c){
  const {o,screen,at}=c, h=o.head||{}, mode=h.mode||'off', t=o.t||0
  const on=mode==='on', here=screen(at.neck)
  const dir=c.kneel?-1:1
  const track=s=>{
    const r=s===t||!o.past?c:rig(o.past(t-s))
    return r.screen(r.at.neck)
  }
  const motion=on?{x:here[0],y:here[1],roll:0}:swing(track,t)
  const k=o.k
  const roll=h.roll??(on?0:dir*49+motion.roll)
  const x=h.x??(motion.x+k*(on?0:c.kneel?-.632:.985))
  const y=h.y??(motion.y+k*(on?-.402:c.kneel?1.242:.79))
  return {x,y,roll}
}
// Store long quadratic hair contours as relative spans. Coordinates are
// already integer thousandths in these paths, so the cuts stay identical.
function pack(svg){
  return svg.replace(/([ML])(-?\d+),(-?\d+)Q([\d, -]+)/g,(all,command,x,y,body)=>{
    let a=+x,b=+y,p=body.trim().split(/[ ,]+/).map(Number),s=command+x+','+y+'q'
    if(p.length%4)return all
    for(let i=0;i<p.length;i+=4){
      s+=[p[i]-a,p[i+1]-b,p[i+2]-a,p[i+3]-b].join(' ')+' '
      a=p[i+2]; b=p[i+3]
    }
    return s.trimEnd().replaceAll(' -','-')
  }).replace(/ d="([^"]+)"/g,(_,d)=>' d="'+d.replace(/[ ,]-/g,'-').replace(/ +([A-Za-z])/g,'$1')+'"')
}
function strap(from,to,slack){
  const D=sub(to,from), v=unit(D), u=[-v[1],v[0]]
  const pts=(w)=>[0,.25,.5,.75,1].map(t=>{
    const p=add(add(from,D,t),[125*slack,300*slack],Math.sin(t*Math.PI))
    return [...add(p,u,w),w===0?78:60]
  })
  return nib(pts(0),ink)+nib(pts(1),'#133034')+nib(pts(9).map(([x,y],i)=>[x,y,20-i*2]),'#265449')+nib(pts(21).map(([x,y],i)=>[x,y,6-i]),'#568462')
}
export function nell(o){
  const c=colours(rig(o)), h=o.head||{}, mode=h.mode||'off', on=mode==='on'
  const {screen,local,info}=c
  const at=Object.fromEntries(Object.entries(c.at).map(([key,p])=>[key,screen(p)]))
  const wrap=s=>s?'<g stroke-linecap="round" stroke-linejoin="round" transform="translate('+o.x+' '+o.y+') scale('+o.k/1000+')">'+s+'</g>':''
  c.sway=o.past?(c.waist[0]-rig(o.past(.21)).waist[0])*.19+((o.past(.17).lean||0)-(o.lean||0))*2:0
  const trunk=blouse(c,on,mode!=='off')
  let rear='',near='',hands='',head='',behind=''
  for(const s of (c.sn>0?['L','R']:sides)){
    const a=info[s], {upper,lower}=armArt(c,a)
    if(a.far)rear+=upper
    else near+=upper
    if(a.far&&!a.manual)rear+=lower
    else if(a.manual)hands+=lower
    else near+=lower
  }
  if(mode!=='off'){
    const p=pendant(c), {x,y,roll}=p, yaw=h.yaw??(on?((o.yaw||0)+540)%360-180:2)
    const v=h.look?rot(sub(h.look,[x,y]),-roll*rad):[0,0]
    const look=v.map(a=>a/Math.max(len(v),o.k*1.65))
    // Adjacent fibres share a history sampled at twice the film rate.
    const cache=new Map()
    const sample=i=>{
      if(!cache.has(i)){
        const past=s=>o.past(i/60+s)
        cache.set(i,pendant(rig({...past(0),past})))
      }
      return cache.get(i)
    }
    const past=o.past?(time=>{
      const f=((o.t||0)-time)*60, i=Math.floor(f), left=sample(i), right=sample(i+1)
      const lerp=k=>left[k]+(right[k]-left[k])*(f-i)
      return {x:lerp('x'),y:lerp('y'),roll:lerp('roll')}
    }):undefined
    const face=nellHead({...p,k:o.k,yaw,pitch:h.pitch||0,talk:h.talk||0,look,light:o.light,t:o.t,past,hair:'hang',ribbon:on?'joined':'none'})
    for(const key of ['chin','mouth','eyeL','eyeR'])at[key]=face.at[key]
    if(on&&c.cs>0)behind=face.back
    else {
      if(!on)head+=wrap(strap(c.at.collar,add(local(face.at.neck),[c.kneel?98:0,-75]),clamp(o.ribbon?.slack??0))+trunk.bow)
      head+=face.back
    }
    head+=face.front
  }
  let back=behind+wrap('<defs>'+c.defs+'</defs>'+rear)
  const front=wrap(dress(c)+trunk.s+near+(on?trunk.bow:''))
  const fore=wrap(hands)
  const size=back.length+front.length+fore.length+head.length
  if(size>299000){head=pack(head); back=pack(back)}
  return {back,front,hands:fore,head,miss:c.miss,at}
}
