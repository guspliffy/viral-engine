// Drawing units are thousandths of crown-to-chin height.
export const ink = '#0b0918', rad = Math.PI/180
export const clamp = x => Math.max(0,Math.min(1,x))
export const mix = (a,b,t) => a+(b-a)*t
export const ss = (a,b,x) => { let t=clamp((x-a)/(b-a)); return t*t*(3-2*t) }
export const color = (a,b,t) => '#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),clamp(t))).toString(16).padStart(2,'0')).join('')
export const n = x => Math.round(x*10)/10
export const xy = p => n(p[0])+','+n(p[1])
export const path = (d,fill=ink,w=0,stroke=ink,op=1) => '<path d="'+d+'" fill="'+fill+'"'+(w?' stroke="'+stroke+'" stroke-width="'+n(w)+'"':'')+(op<1?' opacity="'+n3(op)+'"':'')+'/>'
const n3 = x => Math.round(x*1000)/1000
export const group = (s,transform,op=1) => '<g transform="'+transform+'"'+(op<1?' opacity="'+n3(op)+'"':'')+'>'+s+'</g>'
export const place = (s,x,y,sx=1,sy=1,angle=0) => group(s,'translate('+xy([x,y])+') rotate('+n(angle)+') scale('+n3(sx)+' '+n3(sy)+')')
export const oval = (x,y,w,h,fill,op=1) => '<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(w)+'" ry="'+n(h)+'" fill="'+fill+'" opacity="'+n3(op)+'"/>'
export const grad = (id,stops,attr='',tag='radialGradient') => '<'+tag+' id="'+id+'" '+attr+'>'+stops.map(([p,c,a=1])=>'<stop offset="'+p+'" stop-color="'+c+'" stop-opacity="'+a+'"/>').join('')+'</'+tag+'>'
export const ref = id => 'url(#'+id+')'
export const clip = (id,d,s) => '<clipPath id="'+id+'"><path d="'+d+'"/></clipPath><g clip-path="'+ref(id)+'">'+s+'</g>'
export function spline(p,closed=false,tension=1){
  const len=p.length, point=i=>closed?p[(i+len)%len]:p[Math.min(len-1,Math.max(0,i))]
  let d='M'+xy(p[0])+'C'
  for(let i=0;i<len-(closed?0:1);i++){
    let a=point(i-1),b=p[i],c=point(i+1),e=point(i+2)
    const dist=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1])
    let l=dist(b,c), t=l*tension/3
    const handle=(a,b,c,k)=>xy([b[0]+(c[0]-a[0])*k,b[1]+(c[1]-a[1])*k])
    d+=handle(a,b,c,t/(dist(a,b)+l||1))+' '+handle(b,c,e,-t/(l+dist(c,e)||1))+' '+xy(c)+' '
  }
  return d+(closed?'Z':'')
}
export function nib(pts,col=ink,op=1) {
  let a=[],b=[]
  pts.forEach(([x,y,w],i)=>{
    let [u,v]=pts[Math.max(0,i-1)], [r,s]=pts[Math.min(pts.length-1,i+1)]
    let k=.5*w/(Math.hypot(s-v,r-u)||1)
    a.push([x+(s-v)*k,y-(r-u)*k]); b.unshift([x-(s-v)*k,y+(r-u)*k])
  })
  return path(spline(a)+spline(b).replace('M','L')+'Z',col,0,ink,op)
}
