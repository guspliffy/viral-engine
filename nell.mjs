import {road,bride,neckScrap} from './nell-wedding.mjs'
import {ink,clamp,rad,nib,mix,ss,path,place} from './ink.mjs'
import {knot} from './ribbon.mjs'
import {rig,add,sub,sides,rot,unit,len} from './nell-rig.mjs'
import {colours,blouse,dress} from './nell-dress.mjs'
import {armArt} from './nell-arms.mjs'
import {nellHead} from './nell-head.mjs'
import {lastPose} from './nell-last.mjs'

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
  if(mode==='held')return {x:h.x,y:h.y,roll:h.roll??0}
  if(mode==='side'&&(o.ribbon?.drop!=null||c.bend||c.walk))return suspended(c)
  const on=mode==='on', here=screen(at.neck)
  const dir=c.kneel?-1:1
  const track=s=>{
    const r=s===t||!o.past?c:rig(o.past(t-s))
    return r.screen(r.at.neck)
  }
  const motion=on?{x:here[0],y:here[1],roll:0}:swing(track,t)
  const k=o.k
  const roll=h.roll??(on?0:dir*49+motion.roll)
  const x=h.x??(motion.x+k*(on?(c.info.L.pose==='cheek'||c.info.R.pose==='cheek'?.39*Math.sin(roll*rad):0):c.pulling?-.618:c.kneel?-.632:1.16))
  const y=h.y??(motion.y+k*(on?-.402-.18*ss(.8,1,c.turn):c.pulling?1.224:c.kneel?1.242:.802))
  return {x,y,roll}
}
// Use the bow as the pendulum bob. The head turns about that point,
// so the ribbon never has to jump from one side of the face to the other.
function suspended(c){
  const {o,neck,at,screen}=c, h=o.head, b=c.b||0
  const length=Math.max(0,o.ribbon?.drop??(c.bend?.46:2.1))
  const fall=ss(.36,1.77,length), under=ss(.03,.93,b)
  const delay=.16+.18*Math.sqrt(length)
  const lag=s=>{
    if(!o.past)return 0
    const r=rig(o.past(s))
    return (r.screen(r.neck)[0]-screen(neck)[0])*1000/o.k
  }
  const swing=(lag(delay)-.37*lag(delay*2)+.18*lag(delay*3))*(.36+.56*length)
  const stride=c.walk&&o.past?-124*Math.sin((o.past(delay).step||0)*2*Math.PI):0
  const dx=Math.tanh((swing+stride)/333)*Math.min(490,length*240)
  const roll=h.roll??mix(c.bend?116+48*fall:49+126*fall,158,under)+dx*.021
  const anchor=add(neck,[mix((c.bend?434:681)+320*fall,37,under)+dx,
    Math.sqrt(Math.max(0,(length*1000)**2-dx**2))+mix(104-193*fall,0,under)])
  const radius=c.walk?569:623
  const centre=screen(add(anchor,rot([0,-radius],roll*rad)))
  return {x:h.x??centre[0],y:h.y??centre[1],roll,anchor}
}
function silk(points,width){
  const line=(w,col,offset=0)=>nib(points.map((p,i)=>{
    const v=unit(sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]))
    return [...add(p,[v[1],-v[0]],offset*width),w*width]
  }),col)
  return line(1,ink)+line(.81,'#133034')+line(.45,'#265449',.1)+line(.09,'#69926d',.25)
}
function suspension(c,p,face){
  const {neck,at,local,b=0}=c, t=ss(.03,.93,b), a=p.anchor
  const end=local(face.at.neck)
  const bow=c.o.head.x!=null||c.o.head.y!=null?add(end,rot([0,88],p.roll*rad)):a
  const over=(x,y)=>add(neck,[x*(1-t),y*(1-t)])
  const ledge=over(c.bend?456:624,248), line=sub(bow,ledge)
  // Over the shoulder in one soft bend, then a long line that bows out a little against the swing.
  const side=len(line)?[line[1]/len(line),-line[0]/len(line)]:[1,0], belly=c.bend?0:.035*len(line)*(1-t)
  const hang=(u,v)=>add(add(ledge,line,u),side,v*belly)
  const fall=silk(c.bend?[add(ledge,line,-.018),add(ledge,line,.25),add(ledge,line,.65),bow]:
    [hang(.03,.3),hang(.09,.9),hang(.2,1.25),hang(.42,1),hang(.72,.35),bow],87)
  const shoulder=c.bend?silk([neck,over(82,92),over(234,123),over(389,173),ledge,add(ledge,line,.035)],81):
    silk([at.collar,over(170,112),over(330,112),over(480,140),over(585,196),hang(.03,.3),hang(.09,.9)],80)
  const clasp=place(knot(c,true),...bow,.96,.93,-7)
  return {fall,shoulder:t===1?'':shoulder,clasp,join:silk([bow,add(bow,sub(end,bow),2.18)],79)}
}
function tails(){
  const tail=path('M-29 0 Q-88 276 -43 542 L-6 508 L38 548 Q-12 254 38 3Z','#265449',10)
    +path('M-17 19 Q-67 227 -32 472 Q-33 195 19 10 M31 514 Q-12 342 2 225 Q-3 424 31 514','#133034')
    +path('M-33 153 Q-60 349 -25 483 Q-49 270 -33 153','#67906b')
  return place(tail,-133,536,1,1.01,12)+place(tail,-44,547,.95,1.06,2)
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
function strap(c,to,slack){
  const {neck,at,kneel}=c, shoulder=at.shoulderL
  // The silk turns over the top of the sleeve before taking the load.
  // Over the chair it hangs from the low side of the bow.
  const ledge=kneel?add(at.collar,[-44,110]):add(shoulder,[193,-23])
  const run=kneel?[at.collar,add(at.collar,[-32,49])]:
    [add(neck,[167,61]),add(neck,[326,96]),add(shoulder,[10,-143]),add(shoulder,[101,-124]),add(shoulder,[168,-79])]
  const drop=sub(to,ledge)
  const points=[...run,ledge,...[.19,.6,1].map(t=>{
    const p=add(ledge,drop,t)
    return add([ledge[0]+drop[0]*t**3,p[1]],[125*slack,300*slack],Math.sin(t*Math.PI))
  })]
  const strip=(offset,width,col)=>nib(points.map((p,i)=>{
    const u=unit(sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]))
    return [...add(p,[-u[1],u[0]],offset),width*(i<run.length?.86:1)]
  }),col)
  return strip(0,77,ink)+strip(0,57,'#133034')+strip(8,24,'#265449')+strip(19,5,'#568462')
}
export function nell(o){
  if(o.pose==='road')return road(o)
  if(o.pose==='portrait'||o.dress==='satin'&&(!o.pose||o.pose==='stand'))return bride(o)
  if(o.pose==='lunge'||o.pose==='slump')return lastPose(o)
  const c=colours(rig(o)), h=o.head||{}, mode=h.mode||'off', on=mode==='on'
  const {screen,local,info}=c
  const at=Object.fromEntries(Object.entries(c.at).map(([key,p])=>[key,screen(p)]))
  const wrap=s=>s?'<g stroke-linecap="round" stroke-linejoin="round" transform="translate('+o.x+' '+o.y+') scale('+o.k/1000+')">'+s+'</g>':''
  c.sway=o.past&&!c.pulling?(c.waist[0]-rig(o.past(.21)).waist[0])*.19+((o.past(.17).lean||0)-(o.lean||0))*2:0
  const held=mode==='held'
  const bare=o.ribbon?.none||o.ribbon?.scrap!=null
  const trunk=blouse(c,on,mode!=='off'&&!held&&!bare)
  if(o.ribbon?.scrap!=null)trunk.bow=neckScrap(c,sides.map(s=>info[s]),c.neck,4.4*c.size)
  let rear='',near='',hands='',head='',behind='',cup=''
  for(const s of (c.sn>0?['L','R']:sides)){
    const a=info[s], {upper,lower,hand}=armArt(c,a)
    if(on&&(a.pose==='clasp'||a.pose==='cheek')){near+=upper; cup+=lower+hand; continue}
    if(c.hug){near+=upper; hands+=lower+hand; continue}
    if(a.behind){rear+=upper+lower; hands+=hand; continue}
    if(c.lift)rear+=upper
    else if(a.far)rear+=upper
    else near+=upper
    if(a.far&&!a.manual)rear+=lower
    else if(a.manual||c.bend)hands+=lower
    else near+=lower
    if(a.pose==='cup'&&on)cup+=hand
    else hands+=hand
  }
  if(mode!=='off'){
    const p=pendant(c), {x,y,roll}=p, yaw=h.yaw??(on?((o.yaw||0)+540)%360-180:held?180:p.anchor?19:2)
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
    const underJaw=c.bend&&p.anchor&&!h.behind
    const face=nellHead({...h,...p,wet:o.wet??h.wet,veil:o.veil??h.veil,k:o.k*(c.walk?.926:1),yaw,pitch:h.pitch||0,talk:h.talk||0,look,light:o.light,t:o.t,past,hair:held?'held':h.hair??'hang',bodyView:true,ribbon:on||held||p.anchor||bare?'joined':'none',cascade:c.bend?c.b:0},underJaw?wrap(hands):'')
    for(const key of ['chin','mouth','eyeL','eyeR'])at[key]=face.at[key]
    if(held){
      head=wrap(place(tails(),...local([x,y])))+face.back+face.front+wrap(hands)
      hands=''
    }else if(p.anchor){
      const r=suspension(c,p,face)
      const carried=wrap(r.fall)+face.back+wrap(r.join)+face.front+wrap(r.clasp)
      if(h.behind)behind=carried
      else {head=carried; if(underJaw)hands=''}
      near+=r.shoulder+trunk.bow
    }else if(on&&c.cs>0)behind=face.back
    else {
      if(!on&&!bare)head+=wrap(strap(c,add(local(face.at.neck),[c.kneel?98:0,-75]),clamp(o.ribbon?.slack??0))+trunk.bow)
      head+=face.back
    }
    if(!held&&!p.anchor){
      head+=face.front+wrap(cup)
      if(h.behind&&!on){behind=head; head=''; near+=trunk.bow}
    }
  }
  const skirt=dress(c)
  let back=behind+wrap('<defs>'+c.defs+'</defs>'+(c.bend?skirt:'')+rear)
  const front=wrap((c.bend?'':skirt)+trunk.s+near+(on?trunk.bow:''))
  const fore=wrap(hands)
  const size=back.length+front.length+fore.length+head.length
  if(size>299000){head=pack(head); back=pack(back)}
  return {back,front,hands:fore,head,miss:c.miss,at}
}

