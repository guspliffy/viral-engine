import {rad,clamp,place} from './ink.mjs'
import {face} from './nell-face.mjs'
import {hair} from './nell-hair.mjs'
import {collar} from './ribbon.mjs'
import {bridalVeil} from './nell-satin.mjs'

export function nellHead(o,underJaw=''){
  const {x,y,k,yaw=0,pitch=0,look=[0,0]}=o
  const roll=(((o.roll||0)+180)%360+360)%360-180
  const a=Math.abs(yaw), sign=yaw<0?-1:1
  const rotate=([u,v],r=roll)=>{
    const C=Math.cos(r*rad), S=Math.sin(r*rad)
    return [C*u-S*v,S*u+C*v]
  }
  const screen=([u,v])=>[x+u*k/1000,y+v*k/1000]
  const light=o.face==='alive'?0:clamp(o.light?.a??0), [dx,dy]=o.light?.from??[1,0]
  const d=Math.hypot(dx,dy)||1, screenLight=[dx/d,dy/d]
  const c={o,rotate,roll,a,sign,look,light,dir:rotate(screenLight,-roll),screenLight,
    cy:Math.cos(a*rad),sy:Math.sin(a*rad),cp:Math.cos(pitch*rad),sp:Math.sin(pitch*rad),
    small:k<275,talk:clamp(o.talk??0),floor:o.hair==='floor',ground:((o.ground??y+.36*k)-y)*1000/k,
    id:'nell'+[x,y,k,yaw,pitch,roll,light].join('_').replaceAll('.','d')+'-'}
  const bare=o.ribbon?.none||o.face==='alive'&&!o.ribbon
  const skull=face(c), ribbon=collar(bare?{...c,o:{...o,ribbon:'joined'}}:c)
  let locks=hair(c)
  // Complex backlit turns can expose both banks of engraved hair.
  // Drop the finest cuts in those frames before the SVG budget is hit.
  if(locks.back.length+locks.front.length+locks.middle.length>307000)
    locks=hair({...c,compact:true})
  const at={neck:screen(ribbon.neck)}
  for(const [name,point] of Object.entries(skull.at))at[name]=screen(rotate(point))
  const wrap=s=>'<g stroke-linecap="round" stroke-linejoin="round" transform="translate('+x+' '+y+') scale('+k/1000+')">'+s+'</g>'
  const skin=a<145?place(skull.svg,0,0,1,1,roll):''
  const ears=a<128?place(skull.ears,0,0,1,1,roll):''
  // In the bend the forearms pass in front of the long hair, under the jaw.
  const nape=ribbon.body+ears+locks.middle, portrait=skin+locks.front+ribbon.over
  const front=underJaw?wrap(nape)+underJaw+wrap(portrait):wrap(nape+portrait)
  const net=o.veil&&!o.wedding?place(bridalVeil({o,H:[0,0],wet:clamp(o.wet??0),id:c.id}),0,0,1000/245,1000/245):''
  return {back:wrap(net+locks.back+ribbon.back),front,at}
}
