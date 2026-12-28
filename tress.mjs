import { ink,clamp,mix,ss,color,path } from './ink.mjs'

// A ribbon of hair carries a width at each knot. All the inner cuts share
// its moving normal frame, including the fine strokes at the bends.
function sample(nodes,steps) {
  const p=[]
  nodes=nodes.map((q,i)=>{
    if(!i||i===nodes.length-1)return q
    const a=nodes[i-1], b=nodes[i+1]
    const len=Math.hypot(a[0]-q[0],a[1]-q[1]), r=Math.hypot(b[0]-q[0],b[1]-q[1])
    const t=len/(len+r||1)
    return q.map((x,h)=>mix(x,mix(a[h],b[h],t),h===2?.14:.18))
  })
  for(let i=0;i<nodes.length-1;i++){
    const a=nodes[Math.max(0,i-1)], b=nodes[i], c=nodes[i+1], d=nodes[Math.min(i+2,nodes.length-1)]
    const dist=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1])
    const l=dist(b,c), u=l/(dist(a,b)+l||1), v=l/(l+dist(c,d)||1)
    for(let j=0;j<steps;j++){
      const t=j/steps, q=1-t
      p.push(b.map((x,h)=>x+(c[h]-x)*t*t*(3-2*t)+q*t*(q*u*(c[h]-a[h])-t*v*(d[h]-x))))
    }
  }
  p.push(nodes.at(-1))
  return p.map(([x,y,w],i)=>{
    const l=p[Math.max(0,i-1)],r=p[Math.min(i+1,p.length-1)]
    let dx=r[0]-l[0],dy=r[1]-l[1],len=Math.hypot(dx,dy)||1
    let bend=0
    if(i>0 && i<p.length-1){
      let ax=x-l[0],ay=y-l[1],bx=r[0]-x,by=r[1]-y
      bend=2*(ax*by-ay*bx)/(len*Math.hypot(ax,ay)*Math.hypot(bx,by)||1)
    }
    let half=Math.max(0,w*.5)*(1-.135*Math.min(1,Math.abs(bend*w)))
    return {x,y,u:dy/len,v:-dx/len,left:Math.min(half,.91/Math.max(.0001,bend)),right:Math.min(half,.91/Math.max(.0001,-bend))}
  })
}

// Store short quadratic spans. The two sides of each pen stroke meet
// at a point instead of ending in a uniform SVG line cap.
const pt=(x,y)=>Math.round(x)+','+Math.round(y)
function curve(points,move) {
  points=points.map((p,i)=>!i||i===points.length-1?p:p.map((x,h)=>.68*x+.16*(points[i-1][h]+points[i+1][h])))
  let s=move+pt(...points[0])+'Q'
  for(let i=1;i<points.length-1;i++){
    const [x,y]=points[i], [u,v]=points[i+1]
    s+=pt(x,y)+' '+(i===points.length-2?pt(u,v):pt((x+u)/2,(y+v)/2))+' '
  }
  return s
}
const schemes=[
  ['#180f1a','#381b20','#0f0b17','#65291e','#2a141c'],
  ['#51201c','#88321d','#200f19','#a8411d','#39161a'],
  ['#9b371b','#c44b20','#39141b','#ee7131','#57201c'],
  ['#c74c1d','#df662b','#60201b','#ff9447','#812716']
]
export function lock(c,nodes,seed,tone,edge=1,thin=false) {
  const sin=Math.sin, {small,screenLight:light}=c
  const detail=tone>1.92&&!small&&!thin&&(!c.compact || seed===3 || seed===15)&&(c.a<47||seed>=44||seed===3||seed===15)
  const p=sample(nodes,detail?4:(tone<.78||small||thin?2:3)), end=p.length-1
  const lo=Math.min(2,Math.floor(tone)), pal=schemes[lo].map((v,i)=>color(v,schemes[lo+1][i],tone-lo))
  let [base,copper,umber,shine,sienna]=pal
  const phase=seed*2.39, hand=sin(seed*45)>.13?1:-1
  function paint(from,to,fill,sides,stroke=0,op=1){
    const j=Math.round(from*end), k=Math.round(to*end)
    if(k-j<2)return ''
    const a=[],b=[]
    for(let i=j;i<=k;i++){
      const {x,y,u,v,left,right}=p[i], [min,max]=sides((i-j)/(k-j),i/end,p[i])
      const spot=r=>{let d=mix(-left,right,r);return [x+u*d,y+v*d]}
      a.push(spot(min));b.push(spot(max))
    }
    return path(curve(a,'M')+curve(b.reverse(),'L')+'Z',fill,stroke,ink,op)
  }
  const pen=(start,finish,fill,center,width,op=1)=>paint(start,finish,fill,(t,g)=>{
    const z=typeof center==='function'?center(t,g):center, w=width*Math.pow(Math.sin(Math.PI*t),.78)*.5
    return [z-w,z+w]
  },0,op)
  const swell=t=>sin(t*12+phase)+.33*sin(t*19+phase*2)
  const seam=t=>.5+hand*(.16+.2*swell(t))
  let svg=paint(0,1,base,()=>[0,1],(thin?6:13)*edge)
  if(!thin){
    svg+=paint(0,1,umber,(t)=>hand>0?[seam(t),1]:[0,seam(t)])
    svg+=paint(.01,.995,copper,(t,g)=>{
      const h=ss(0,.15,t)*ss(1,.79,t), w=(.38+.15*sin(t*14+phase+1))*h
      const x=hand>0?.09:.91
      return [x,x+hand*w]
    })
    svg+=pen(0,.43+.14*sin(phase),ink,(t,g)=>seam(g)+hand*(.15-.14*t),.18,.92)
    svg+=pen(.33+.13*sin(phase),.98,ink,(t,g)=>seam(g)-hand*(.16*t-.05),.115,.9)
    if(!small && tone>.78 && (c.a<48 || tone>1.7) && (!c.compact || detail)){
      svg+=pen(.07,.67+.16*sin(seed),sienna,(t,g)=>.5-hand*(.16+.11*sin(g*12+phase+.7)),.045)
      svg+=pen(.39,.91,shine,(t,g)=>.5-hand*(.31+.087*sin(g*10+phase)),.066,.84)
      svg+=pen(.02,.31+.12*sin(phase),shine,(t)=>.5-hand*(.34-.18*t*t),.091)
      svg+=pen(.57,.98,sienna,(t,g)=>.5+hand*(.31-.093*swell(g)),.059,.95)
      if(detail){
        // Fine intaglio cuts sit alongside a broader dark channel.
        svg+=pen(.02,.48,ink,(t,g)=>.5-hand*(.23-.13*sin(9*g+phase)),.049,.77)
        svg+=pen(.19,.81,ink,(t,g)=>seam(g)+hand*(.02+.07*sin(8*t)),.053,.86)
        svg+=pen(.44,.94,umber,(t,g)=>.5-hand*(.08+.15*sin(g*13+phase)),.065)
        svg+=pen(.1,.38,copper,(t,g)=>.5+hand*(.31+.075*sin(10*g+phase)),.086,.86)
        svg+=pen(.56,.98,shine,(t,g)=>.5-hand*(.19+.13*sin(g*13+phase)),.034,.89)
        if(c.a<48){
          svg+=pen(.02,.24,shine,(t,g)=>.5-hand*(.21+.047*sin(g*21+phase)),.039,.98)
          svg+=pen(.26,.64,sienna,(t,g)=>.5+hand*(.025+.11*sin(g*13+phase)),.033,.94)
          svg+=pen(.64,.99,ink,(t,g)=>seam(g)+hand*(.13-.19*t),.072,.79)
        }
      }
    }
  } else svg+=pen(0,.94,copper,.36,.38)
  if(c.light && tone>.65) {
    for(let s of [-1,1]){
      const weight=p.map(({x,y,u,v},i)=>{
        let facing=(u*light[0]+v*light[1])*s
        let exposed=x*light[0]+y*light[1]
        return ss(.22,.91,facing)*ss(315,740,exposed)*ss(.21,.56,i/end)*ss(1,.88,i/end)
      })
      let i=0
      while(i<=end){
        let j=i
        while(i<=end&&weight[i]>.01)i++
        if(i-j>=3){
          const cut=(w,col,op)=>paint(j/end,(i-1)/end,col,(t,g,h)=>{
            let a=weight[Math.round(g*end)]*w/Math.max(h.left+h.right,34)
            return s>0?[1-a,1+a*.14]:[-a*.14,a]
          },0,op*c.light)
          svg+=cut(21,'#919de0',.74)+cut(10,'#b1d6ff',1)
        }
        i++
      }
    }
  }
  return svg
}
