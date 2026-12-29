import {ink,mix,ss,path,color} from './ink.mjs'

// A common moving frame for the outline and all the engraved strokes.
// Add a station half way round long bends to keep the inside edge smooth.
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function frames(nodes,dense) {
  const p=[]
  const n=nodes.map((b,i)=>{
    const a=nodes[i-1],d=nodes[i+1]
    if(!a||!d)return b
    const t=dist(a,b)/(dist(a,b)+dist(b,d)||1)
    return b.map((x,j)=>mix(x,mix(a[j],d[j],t),j===2?.1:.19))
  })
  for(let i=0;i<n.length-1;i++){
    const b=n[i],c=n[i+1],a=n[i-1]||b,d=n[i+2]||c
    p.push(b)
    if(dense){
      const l=dist(b,c), u=l/(dist(a,b)+l||1), v=l/(dist(c,d)+l||1)
      p.push(b.map((x,j)=>(x+c[j])/2+.125*(u*(c[j]-a[j])-v*(d[j]-x))))
    }
  }
  p.push(n.at(-1))
  return p.map(([x,y,w],i)=>{
    const a=p[i-1]||p[i],b=p[i+1]||p[i]
    const l=dist(a,b)||1, u=(b[1]-a[1])/l,v=(a[0]-b[0])/l
    const curvature=2*((x-a[0])*(b[1]-y)-(y-a[1])*(b[0]-x))/(l*dist(a,p[i])*dist(b,p[i])||1)
    const half=w*.5, border=Math.min(half*.32,7.9)
    return {x,y,u,v,half,border,k:curvature}
  })
}

// Relative smooth cubics use the reflection of the incoming handle.
// Round after offsetting so that a very thin cut closes at both ends.
function curve(points,move) {
  const [x,y]=points[0]
  let d=move+x+' '+y
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],c=points[i+1]||b
    let h=Math.min(dist(a,b),dist(b,c)||dist(a,b))*.35/(dist(a,c)||1)
    const dx=b[0]-a[0],dy=b[1]-a[1]
    if(i===1)d+='c'+Math.round(dx*.34)+' '+Math.round(dy*.34)+' '
    d+=Math.round(dx-h*(c[0]-a[0]))+' '+Math.round(dy-h*(c[1]-a[1]))+' '+dx+' '+dy+(i===1?'s':' ')
  }
  return d.trimEnd().replaceAll(' -','-')
}
const inks=[
  ['#401c18','#291419','#60291c','#190e16'],
  ['#6a2b1b','#401c18','#943b20','#261019'],
  ['#8a371d','#58231a','#bb4f23','#36141a'],
  ['#bb4f23','#9b3f1f','#e27137','#672119']
]
export function lock(c,nodes,seed,tone,edge=1,lit=false,grade=tone) {
  const {small,screenLight:light}=c, sin=Math.sin
  const depth=grade<1.46, rich=grade>=2.36
  const p=frames(nodes,!small&&!depth&&!c.compact), end=p.length-1
  const lo=Math.min(2,Math.floor(tone))
  const [body,lower,bright,brown]=inks[lo].map((x,i)=>{
    const copper=color(x,inks[lo+1][i],tone-lo)
    return c.o.wet?color(copper,'#100913',c.o.wet*(i===2?.18:.34)):copper
  })
  const phase=seed*2.39
  // Select the lit bank once per tress. The cuts drift across the
  // changing plane of the lock as it turns towards and away from us.
  const hand=edge<0?-1:1
  function strip(from,to,fill,sides,opacity=1,outer=false){
    const j=Math.round(from*end), k=Math.round(to*end)
    if(k-j<2)return ''
    const a=[],b=[]
    for(let i=j;i<=k;i++){
      const {x,y,u,v,half,border,k:bend}=p[i]
      const [l,r]=sides((i-j)/(k-j),i/end,p[i])
      const spot=z=>{
        let d=hand*(2*z-1)*(outer?half+border*.33:half-border*.68)
        if(d*bend<-.83)d=-.83/bend
        return [Math.round(x+u*d),Math.round(y+v*d)]
      }
      a.push(spot(l));b.push(spot(r))
    }
    return path(curve(a,'M')+curve(b.reverse(),'L')+'Z',fill,0,ink,opacity)
  }
  const pen=(start,finish,fill,z,width,op=1)=>strip(start,finish,fill,(t,g)=>{
    const x=z(t,g), w=width*Math.sin(Math.PI*t)**.73*.5
    return [x-w,x+w]
  },op)
  const wave=g=>sin(g*14+phase)+.26*sin(g*29+phase)
  let svg=strip(0,1,ink,()=>[0,1],1,true)+strip(0,1,body,()=>[0,1])
  if(small)return svg+pen(0,.96,brown,(t,g)=>.57+.17*wave(g),.115)
  svg+=strip(0,1,lower,(t,g)=>[.69+.14*wave(g),1])
  svg+=strip(0,.96,bright,(t,g)=>[0,(.22+.102*sin(g*19+phase))*ss(0,.1,t)*ss(1,.79,t)])
  svg+=pen(.03,.81+.1*sin(seed),brown,(t,g)=>.65+.139*wave(g),.102)
  svg+=pen(.34+.07*sin(phase),.98,ink,(t,g)=>.86-.21*t+.091*sin(g*18+phase),.079,.91)
  svg+=pen(.01,.56+.11*sin(seed),brown,(t,g)=>.29+.12*sin(g*15+phase+1),.073,.92)
  if(rich&&!c.compact){
    svg+=pen(.46,.93,brown,(t,g)=>.33+.108*sin(g*19+phase),.067,.93)
    svg+=pen(.06,.48,bright,(t,g)=>.4+.12*sin(g*14+phase+1),.057)
  }
  if(lit&&c.light)for(const s of [-1,1]){
    const weight=p.map(({x,y,u,v},i)=>ss(.07,.84,(u*light[0]+v*light[1])*s*hand)*
      ss(310,600,x*light[0]+y*light[1])*ss(.23,.48,i/end)*ss(.96,.72,i/end))
    let i=0
    while(i<=end){
      const j=i
      while(i<=end&&weight[i]>.01)i++
      if(i-j>=3)svg+=strip(j/end,(i-1)/end,'#accfff',(t,g,h)=>{
        const w=Math.min(.29,14/Math.max(1,2*h.half))*weight[Math.round(g*end)]*ss(0,.29,t)*ss(1,.71,t)
        return s>0?[1-w,1.02]:[-.02,w]
      },c.light)
      i++
    }
  }
  return svg
}
