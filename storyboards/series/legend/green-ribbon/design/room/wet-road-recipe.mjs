// RECIPE, tried out against k8-road-v2: glint() = one lamp mirrored on wet asphalt, wet() = the wet road itself. Copy both functions into legend-gr-set-road.mjs (this file is not loaded by the film).
const h=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const g=(a,b)=>(h(a,b)+h(a,b+.31)+h(a,b+.57)+h(a,b+.83)-2)/1.15; // about -1..1, dense in the middle
const n1=(y,s)=>{const i=Math.floor(y),f=y-i,u=f*f*(3-2*f);return h(i,s)*(1-u)+h(i+1,s)*u};
// one lamp on wet asphalt. a = [x,y] below the lamp, b = [x,y] end towards us, w0/w1 half width there
export function glint({a,b,w0,w1,seed=1,t=0,hot="#fff0cc",mid="#e2ab66",low="#8a6242",k=1}){
  const P={hot:["","",""],mid:["","",""],low:["","",""]};let y=a[1],i=0;
  while(y<b[1]){const u=(y-a[1])/(b[1]-a[1]),w=w0+(w1-w0)*u,step=(2.6+3.2*u)*1.0;
    const cl=n1(y/(26+34*u),seed),cl2=n1(y/(9+9*u),seed+5);      // clumps along the way: bright islands, dark gaps
    const str=Math.max(0,cl*.75+cl2*.55-.28)*(1-.35*u);
    const cx=a[0]+(b[0]-a[0])*u+(n1(y/70,seed+9)-.5)*w*.9, m=2+Math.round(7*str);
    for(let j=0;j<m;j++){const r=g(i*7+j,seed),d=Math.abs(r),x=cx+r*w*(1.15+.5*(1-str)),L=w*(.12+.55*h(i,j+seed)*(1-.6*d))*(.5+str);
      const c=d<.34&&str>.34?"hot":d<.7&&str>.2?"mid":"low";
      P[c][(i+j)%3]+=`M${(x-L/2).toFixed(0)} ${(y+h(j,i)*step).toFixed(1)}h${Math.max(2,L).toFixed(0)}`;}
    y+=step;i++;}
  const sw=2.2*k,op=q=>(.82+.18*Math.sin(t*(3.1+q*1.7)+q*2.1+seed)).toFixed(3);let s="";
  const mx=(a[0]+b[0])/2,id="gw"+seed;
  s+=`<radialGradient id="${id}"><stop offset="0" stop-color="${mid}" stop-opacity=".30"/><stop offset="1" stop-color="${mid}" stop-opacity="0"/></radialGradient><ellipse cx="0" cy="0" rx="1" ry="1" fill="url(#${id})" transform="translate(${mx} ${(a[1]+b[1])/2}) skewX(${(-Math.atan2(b[0]-a[0],b[1]-a[1])*-57.3).toFixed(1)}) scale(${(w0+w1)*1.3} ${(b[1]-a[1])*.56})"/>`;
  for(const [c,col,o,z] of [["low",low,.55,1],["mid",mid,.8,1.1],["hot",hot,.95,1.35]])for(let q=0;q<3;q++)if(P[c][q])s+=`<path d="${P[c][q]}" stroke="${col}" stroke-width="${(sw*z).toFixed(1)}" stroke-linecap="round" fill="none" opacity="${(o*op(q)).toFixed(3)}"/>`;
  return s;}
// the wet road itself between y0 and y1
export function wet({y0,y1,x0=0,x1=1080,seed=3}){
  let d=["","","",""],v="";for(let y=y0,i=0;y<y1;i++){const u=(y-y0)/(y1-y0);for(let j=0;j<7;j++){const L=14+90*h(i,j)*(.5+u);d[(i*3+j)%4]+=`M${(x0+(x1-x0)*h(i,j+40)).toFixed(0)} ${(y+6*h(j,i)).toFixed(0)}h${L.toFixed(0)}`;}y+=5+6*u;}
  for(let i=0;i<150;i++){const x=x0+(x1-x0)*h(i,seed),y=y0+(y1-y0)*h(i,seed+1);v+=`M${x.toFixed(0)} ${y.toFixed(0)}v${(18+60*h(i,seed+2)).toFixed(0)}`;}
  return [["#2b3452",.75,2],["#07080f",.8,3],["#4a4a5c",.4,1.4],["#05060c",.7,2.4]].map(([c,o,w],q)=>`<path d="${d[q]}" stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none" stroke-linecap="round"/>`).join("")+`<path d="${v}" stroke="#05060c" stroke-width="2" opacity=".5" fill="none"/>`;}
